// quizzesService.ts - Servicio para gestión de quizzes
import { mongo } from '../lib/mongo';

export interface CourseQuiz {
  id: string;
  course_id: string;
  titulo: string;
  descripcion?: string;
  tiempo_limite_minutos?: number;
  intentos_maximos: number;
  nota_minima_aprobacion: number;
  orden: number;
  publicado: boolean;
  created_at: string;
  updated_at: string;
  created_by?: string;
}

export interface QuizQuestion {
  id: string;
  quiz_id: string;
  pregunta: string;
  tipo: 'multiple' | 'verdadero_falso' | 'abierta';
  puntos: number;
  orden: number;
  explicacion?: string;
  created_at: string;
  updated_at: string;
}

export interface QuestionOption {
  id: string;
  question_id: string;
  opcion: string;
  es_correcta: boolean;
  orden: number;
  created_at: string;
}

export interface QuizAttempt {
  id: string;
  quiz_id: string;
  user_id: string;
  intento_numero: number;
  calificacion?: number;
  aprobado?: boolean;
  tiempo_usado_minutos?: number;
  fecha_inicio: string;
  fecha_fin?: string;
}

export interface QuizAnswer {
  id: string;
  attempt_id: string;
  question_id: string;
  selected_option_id?: string;
  respuesta_abierta?: string;
  es_correcta?: boolean;
  puntos_obtenidos: number;
  created_at: string;
}

export interface CreateQuizInput {
  course_id: string;
  titulo: string;
  descripcion?: string;
  tiempo_limite_minutos?: number;
  intentos_maximos?: number;
  nota_minima_aprobacion?: number;
  publicado?: boolean;
}

export interface CreateQuestionInput {
  quiz_id: string;
  pregunta: string;
  tipo: 'multiple' | 'verdadero_falso' | 'abierta';
  puntos?: number;
  explicacion?: string;
  opciones?: Array<{ opcion: string; es_correcta: boolean }>;
}

class QuizzesService {
  /* ===========================
     QUIZZES
  =========================== */

  /**
   * Obtener quizzes de un curso
   */
  async getQuizzesByCourse(courseId: string): Promise<CourseQuiz[]> {
    try {
      const { data, error } = await mongo
        .from('course_quizzes')
        .select('*')
        .eq('course_id', courseId)
        .order('orden', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching quizzes:', error);
      throw error;
    }
  }

  /**
   * Obtener quiz con preguntas y opciones
   */
  async getQuizWithQuestions(quizId: string): Promise<{
    quiz: CourseQuiz;
    questions: Array<QuizQuestion & { opciones: QuestionOption[] }>;
  }> {
    try {
      const { data: quiz, error: quizError } = await mongo
        .from('course_quizzes')
        .select('*')
        .eq('id', quizId)
        .single();

      if (quizError) throw quizError;

      const { data: questions, error: questionsError } = await mongo
        .from('quiz_questions')
        .select(`
          *,
          opciones:question_options(*)
        `)
        .eq('quiz_id', quizId)
        .order('orden', { ascending: true });

      if (questionsError) throw questionsError;

      return {
        quiz,
        questions: questions || [],
      };
    } catch (error) {
      console.error('Error fetching quiz with questions:', error);
      throw error;
    }
  }

  /**
   * Crear quiz
   */
  async createQuiz(input: CreateQuizInput): Promise<CourseQuiz> {
    try {
      const quizData = {
        course_id: input.course_id,
        titulo: input.titulo,
        descripcion: input.descripcion,
        tiempo_limite_minutos: input.tiempo_limite_minutos,
        intentos_maximos: input.intentos_maximos ?? 3,
        nota_minima_aprobacion: input.nota_minima_aprobacion ?? 70,
        publicado: input.publicado ?? false,
      };

      const { data, error } = await mongo
        .from('course_quizzes')
        .insert(quizData)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating quiz:', error);
      throw error;
    }
  }

  /**
   * Actualizar quiz
   */
  async updateQuiz(
    quizId: string,
    updates: Partial<CreateQuizInput>
  ): Promise<CourseQuiz> {
    try {
      const { data, error } = await mongo
        .from('course_quizzes')
        .update(updates)
        .eq('id', quizId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating quiz:', error);
      throw error;
    }
  }

  /**
   * Eliminar quiz
   */
  async deleteQuiz(quizId: string): Promise<void> {
    try {
      const { error } = await mongo
        .from('course_quizzes')
        .delete()
        .eq('id', quizId);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting quiz:', error);
      throw error;
    }
  }

  /* ===========================
     PREGUNTAS
  =========================== */

  /**
   * Crear pregunta con opciones
   */
  async createQuestion(input: CreateQuestionInput): Promise<QuizQuestion> {
    try {
      const questionData = {
        quiz_id: input.quiz_id,
        pregunta: input.pregunta,
        tipo: input.tipo,
        puntos: input.puntos ?? 1,
        explicacion: input.explicacion,
      };

      const { data: question, error: questionError } = await mongo
        .from('quiz_questions')
        .insert(questionData)
        .select()
        .single();

      if (questionError) throw questionError;

      // Si es tipo multiple o verdadero_falso, crear opciones
      if (input.opciones && input.opciones.length > 0) {
        const optionsData = input.opciones.map((opt, index) => ({
          question_id: question.id,
          opcion: opt.opcion,
          es_correcta: opt.es_correcta,
          orden: index,
        }));

        const { error: optionsError } = await mongo
          .from('question_options')
          .insert(optionsData);

        if (optionsError) throw optionsError;
      }

      return question;
    } catch (error) {
      console.error('Error creating question:', error);
      throw error;
    }
  }

  /**
   * Actualizar pregunta
   */
  async updateQuestion(
    questionId: string,
    updates: {
      pregunta?: string;
      puntos?: number;
      explicacion?: string;
      opciones?: Array<{ id?: string; opcion: string; es_correcta: boolean }>;
    }
  ): Promise<QuizQuestion> {
    try {
      const questionUpdates = {
        pregunta: updates.pregunta,
        puntos: updates.puntos,
        explicacion: updates.explicacion,
      };

      const { data: question, error: questionError } = await mongo
        .from('quiz_questions')
        .update(questionUpdates)
        .eq('id', questionId)
        .select()
        .single();

      if (questionError) throw questionError;

      // Actualizar opciones si se proporcionan
      if (updates.opciones) {
        // Eliminar opciones existentes
        await mongo
          .from('question_options')
          .delete()
          .eq('question_id', questionId);

        // Crear nuevas opciones
        const optionsData = updates.opciones.map((opt, index) => ({
          question_id: questionId,
          opcion: opt.opcion,
          es_correcta: opt.es_correcta,
          orden: index,
        }));

        await mongo.from('question_options').insert(optionsData);
      }

      return question;
    } catch (error) {
      console.error('Error updating question:', error);
      throw error;
    }
  }

  /**
   * Eliminar pregunta
   */
  async deleteQuestion(questionId: string): Promise<void> {
    try {
      const { error } = await mongo
        .from('quiz_questions')
        .delete()
        .eq('id', questionId);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting question:', error);
      throw error;
    }
  }

  /* ===========================
     INTENTOS Y RESPUESTAS
  =========================== */

  /**
   * Iniciar intento de quiz
   */
  async startAttempt(quizId: string, userId: string): Promise<QuizAttempt> {
    try {
      // Contar intentos previos
      const { count } = await mongo
        .from('quiz_attempts')
        .select('*', { count: 'exact', head: true })
        .eq('quiz_id', quizId)
        .eq('user_id', userId);

      const attemptData = {
        quiz_id: quizId,
        user_id: userId,
        intento_numero: (count || 0) + 1,
      };

      const { data, error } = await mongo
        .from('quiz_attempts')
        .insert(attemptData)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error starting quiz attempt:', error);
      throw error;
    }
  }

  /**
   * Registrar respuesta
   */
  async submitAnswer(
    attemptId: string,
    questionId: string,
    answer: {
      selected_option_id?: string;
      respuesta_abierta?: string;
    }
  ): Promise<QuizAnswer> {
    try {
      // Verificar si es correcta (solo para multiple/verdadero_falso)
      let es_correcta: boolean | undefined;
      let puntos_obtenidos = 0;

      if (answer.selected_option_id) {
        const { data: option } = await mongo
          .from('question_options')
          .select('es_correcta')
          .eq('id', answer.selected_option_id)
          .single();

        es_correcta = option?.es_correcta;

        if (es_correcta) {
          const { data: question } = await mongo
            .from('quiz_questions')
            .select('puntos')
            .eq('id', questionId)
            .single();

          puntos_obtenidos = question?.puntos || 0;
        }
      }

      const answerData = {
        attempt_id: attemptId,
        question_id: questionId,
        selected_option_id: answer.selected_option_id,
        respuesta_abierta: answer.respuesta_abierta,
        es_correcta,
        puntos_obtenidos,
      };

      const { data, error } = await mongo
        .from('quiz_answers')
        .insert(answerData)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error submitting answer:', error);
      throw error;
    }
  }

  /**
   * Finalizar intento y calcular calificación
   */
  async finishAttempt(attemptId: string): Promise<QuizAttempt> {
    try {
      // Obtener respuestas del intento
      const { data: answers } = await mongo
        .from('quiz_answers')
        .select('puntos_obtenidos')
        .eq('attempt_id', attemptId);

      const totalPuntos = answers?.reduce(
        (sum, ans) => sum + ans.puntos_obtenidos,
        0
      ) || 0;

      // Obtener total de puntos posibles
      const { data: attempt } = await mongo
        .from('quiz_attempts')
        .select('quiz_id')
        .eq('id', attemptId)
        .single();

      const { data: questions } = await mongo
        .from('quiz_questions')
        .select('puntos')
        .eq('quiz_id', attempt?.quiz_id);

      const totalPosibles = questions?.reduce(
        (sum, q) => sum + q.puntos,
        0
      ) || 1;

      const calificacion = (totalPuntos / totalPosibles) * 100;

      // Obtener nota mínima
      const { data: quiz } = await mongo
        .from('course_quizzes')
        .select('nota_minima_aprobacion')
        .eq('id', attempt?.quiz_id)
        .single();

      const aprobado = calificacion >= (quiz?.nota_minima_aprobacion || 70);

      // Actualizar intento
      const { data, error } = await mongo
        .from('quiz_attempts')
        .update({
          calificacion,
          aprobado,
          fecha_fin: new Date().toISOString(),
        })
        .eq('id', attemptId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error finishing attempt:', error);
      throw error;
    }
  }

  /**
   * Obtener intentos del usuario en un quiz
   */
  async getUserAttempts(
    quizId: string,
    userId: string
  ): Promise<QuizAttempt[]> {
    try {
      const { data, error } = await mongo
        .from('quiz_attempts')
        .select('*')
        .eq('quiz_id', quizId)
        .eq('user_id', userId)
        .order('intento_numero', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching user attempts:', error);
      throw error;
    }
  }

  /**
   * Obtener estadísticas de quiz
   */
  async getQuizStats(quizId: string): Promise<{
    total_intentos: number;
    promedio_calificacion: number;
    tasa_aprobacion: number;
    mejor_calificacion: number;
  }> {
    try {
      const { data: attempts } = await mongo
        .from('quiz_attempts')
        .select('calificacion, aprobado')
        .eq('quiz_id', quizId)
        .not('calificacion', 'is', null);

      if (!attempts || attempts.length === 0) {
        return {
          total_intentos: 0,
          promedio_calificacion: 0,
          tasa_aprobacion: 0,
          mejor_calificacion: 0,
        };
      }

      const calificaciones = attempts.map((a) => a.calificacion || 0);
      const aprobados = attempts.filter((a) => a.aprobado).length;

      return {
        total_intentos: attempts.length,
        promedio_calificacion:
          calificaciones.reduce((a, b) => a + b, 0) / calificaciones.length,
        tasa_aprobacion: (aprobados / attempts.length) * 100,
        mejor_calificacion: Math.max(...calificaciones),
      };
    } catch (error) {
      console.error('Error fetching quiz stats:', error);
      throw error;
    }
  }
}

export const quizzesService = new QuizzesService();
