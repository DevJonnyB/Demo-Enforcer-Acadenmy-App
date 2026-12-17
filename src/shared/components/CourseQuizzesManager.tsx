// CourseQuizzesManager.tsx - Componente para gestionar quizzes del curso
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  X,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Clock,
  Award,
  HelpCircle,
  Save,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import {
  quizzesService,
  CourseQuiz,
  QuizQuestion,
  QuestionOption,
  CreateQuizInput,
  CreateQuestionInput,
} from '../../services/quizzesService';

interface CourseQuizzesManagerProps {
  courseId: string;
  isReadOnly?: boolean;
}

export const CourseQuizzesManager: React.FC<CourseQuizzesManagerProps> = ({
  courseId,
  isReadOnly = false,
}) => {
  const [quizzes, setQuizzes] = useState<CourseQuiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState<CourseQuiz | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<QuizQuestion | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Quiz form
  const [quizForm, setQuizForm] = useState<Partial<CreateQuizInput>>({
    intentos_maximos: 3,
    nota_minima_aprobacion: 70,
    publicado: false,
  });

  // Question form
  const [questionForm, setQuestionForm] = useState<Partial<CreateQuestionInput>>({
    tipo: 'multiple',
    puntos: 1,
    opciones: [
      { opcion: '', es_correcta: false },
      { opcion: '', es_correcta: false },
    ],
  });

  useEffect(() => {
    loadQuizzes();
  }, [courseId]);

  const loadQuizzes = async () => {
    try {
      setLoading(true);
      const data = await quizzesService.getQuizzesByCourse(courseId);
      setQuizzes(data);
    } catch (err) {
      console.error('Error loading quizzes:', err);
      setError('Error al cargar quizzes');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateQuiz = async () => {
    if (!quizForm.titulo) {
      setError('El título es obligatorio');
      return;
    }

    try {
      setError(null);
      const input: CreateQuizInput = {
        course_id: courseId,
        titulo: quizForm.titulo,
        descripcion: quizForm.descripcion,
        tiempo_limite_minutos: quizForm.tiempo_limite_minutos,
        intentos_maximos: quizForm.intentos_maximos,
        nota_minima_aprobacion: quizForm.nota_minima_aprobacion,
        publicado: quizForm.publicado,
      };

      await quizzesService.createQuiz(input);
      await loadQuizzes();
      setShowQuizModal(false);
      resetQuizForm();
      setSuccess('Quiz creado exitosamente');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error('Error creating quiz:', err);
      setError('Error al crear quiz');
    }
  };

  const handleDeleteQuiz = async (quizId: string) => {
    if (!confirm('¿Eliminar este quiz? Se eliminarán todas sus preguntas.')) return;

    try {
      await quizzesService.deleteQuiz(quizId);
      await loadQuizzes();
      setSuccess('Quiz eliminado');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error('Error deleting quiz:', err);
      setError('Error al eliminar quiz');
    }
  };

  const handleTogglePublish = async (quiz: CourseQuiz) => {
    try {
      await quizzesService.updateQuiz(quiz.id, {
        publicado: !quiz.publicado,
      });
      await loadQuizzes();
    } catch (err) {
      console.error('Error toggling publish:', err);
      setError('Error al actualizar quiz');
    }
  };

  const handleAddQuestion = async () => {
    if (!selectedQuiz || !questionForm.pregunta) {
      setError('La pregunta es obligatoria');
      return;
    }

    try {
      setError(null);
      const input: CreateQuestionInput = {
        quiz_id: selectedQuiz.id,
        pregunta: questionForm.pregunta,
        tipo: questionForm.tipo!,
        puntos: questionForm.puntos,
        explicacion: questionForm.explicacion,
        opciones: questionForm.opciones?.filter((o) => o.opcion.trim() !== ''),
      };

      await quizzesService.createQuestion(input);
      setShowQuestionModal(false);
      resetQuestionForm();
      setSuccess('Pregunta agregada');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error('Error adding question:', err);
      setError('Error al agregar pregunta');
    }
  };

  const resetQuizForm = () => {
    setQuizForm({
      intentos_maximos: 3,
      nota_minima_aprobacion: 70,
      publicado: false,
    });
  };

  const resetQuestionForm = () => {
    setQuestionForm({
      tipo: 'multiple',
      puntos: 1,
      opciones: [
        { opcion: '', es_correcta: false },
        { opcion: '', es_correcta: false },
      ],
    });
    setEditingQuestion(null);
  };

  const addOption = () => {
    setQuestionForm((prev) => ({
      ...prev,
      opciones: [...(prev.opciones || []), { opcion: '', es_correcta: false }],
    }));
  };

  const removeOption = (index: number) => {
    setQuestionForm((prev) => ({
      ...prev,
      opciones: prev.opciones?.filter((_, i) => i !== index),
    }));
  };

  const updateOption = (index: number, field: keyof QuestionOption, value: any) => {
    setQuestionForm((prev) => ({
      ...prev,
      opciones: prev.opciones?.map((opt, i) =>
        i === index ? { ...opt, [field]: value } : opt
      ),
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Quizzes del Curso
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {quizzes.length} quiz{quizzes.length !== 1 ? 'zes' : ''}
          </p>
        </div>

        {!isReadOnly && (
          <button
            onClick={() => setShowQuizModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Crear Quiz</span>
          </button>
        )}
      </div>

      {/* Messages */}
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {success && (
        <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-green-600 dark:text-green-400">{success}</p>
        </div>
      )}

      {/* Quizzes List */}
      <div className="space-y-3">
        {quizzes.length === 0 ? (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            <HelpCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No hay quizzes creados</p>
          </div>
        ) : (
          quizzes.map((quiz) => (
            <QuizCard
              key={quiz.id}
              quiz={quiz}
              onDelete={handleDeleteQuiz}
              onTogglePublish={handleTogglePublish}
              onAddQuestion={(q) => {
                setSelectedQuiz(q);
                setShowQuestionModal(true);
              }}
              isReadOnly={isReadOnly}
            />
          ))
        )}
      </div>

      {/* Create Quiz Modal */}
      <AnimatePresence>
        {showQuizModal && (
          <QuizFormModal
            form={quizForm}
            setForm={setQuizForm}
            onSave={handleCreateQuiz}
            onCancel={() => {
              setShowQuizModal(false);
              resetQuizForm();
            }}
          />
        )}
      </AnimatePresence>

      {/* Add Question Modal */}
      <AnimatePresence>
        {showQuestionModal && (
          <QuestionFormModal
            form={questionForm}
            setForm={setQuestionForm}
            onSave={handleAddQuestion}
            onCancel={() => {
              setShowQuestionModal(false);
              resetQuestionForm();
            }}
            addOption={addOption}
            removeOption={removeOption}
            updateOption={updateOption}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

// QuizCard Component
const QuizCard: React.FC<{
  quiz: CourseQuiz;
  onDelete: (id: string) => void;
  onTogglePublish: (quiz: CourseQuiz) => void;
  onAddQuestion: (quiz: CourseQuiz) => void;
  isReadOnly: boolean;
}> = ({ quiz, onDelete, onTogglePublish, onAddQuestion, isReadOnly }) => {
  const [expanded, setExpanded] = useState(false);
  const [questions, setQuestions] = useState<(QuizQuestion & { opciones: QuestionOption[] })[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  const loadQuestions = async () => {
    if (expanded) return;
    
    try {
      setLoadingQuestions(true);
      const data = await quizzesService.getQuizWithQuestions(quiz.id);
      setQuestions(data.questions);
      setExpanded(true);
    } catch (err) {
      console.error('Error loading questions:', err);
    } finally {
      setLoadingQuestions(false);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
    >
      {/* Quiz Header */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
              {quiz.titulo}
            </h4>
            {quiz.descripcion && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                {quiz.descripcion}
              </p>
            )}
            
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
              {quiz.tiempo_limite_minutos && (
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>{quiz.tiempo_limite_minutos} min</span>
                </div>
              )}
              <div className="flex items-center gap-1">
                <Award className="w-4 h-4" />
                <span>{quiz.nota_minima_aprobacion}% para aprobar</span>
              </div>
              <div className="flex items-center gap-1">
                <HelpCircle className="w-4 h-4" />
                <span>{quiz.intentos_maximos} intentos</span>
              </div>
              <span
                className={`px-2 py-0.5 rounded text-xs ${
                  quiz.publicado
                    ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                }`}
              >
                {quiz.publicado ? 'Publicado' : 'Borrador'}
              </span>
            </div>
          </div>

          {/* Actions */}
          {!isReadOnly && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onTogglePublish(quiz)}
                className="p-2 text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                title={quiz.publicado ? 'Ocultar' : 'Publicar'}
              >
                {quiz.publicado ? (
                  <Eye className="w-4 h-4" />
                ) : (
                  <EyeOff className="w-4 h-4" />
                )}
              </button>

              <button
                onClick={() => onDelete(quiz.id)}
                className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                title="Eliminar"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* View Questions Button */}
        <div className="mt-4 flex gap-2">
          <button
            onClick={loadQuestions}
            disabled={loadingQuestions}
            className="px-4 py-2 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            {loadingQuestions ? 'Cargando...' : expanded ? 'Ocultar Preguntas' : 'Ver Preguntas'}
          </button>
          
          {!isReadOnly && (
            <button
              onClick={() => onAddQuestion(quiz)}
              className="px-4 py-2 text-sm bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Agregar Pregunta</span>
            </button>
          )}
        </div>
      </div>

      {/* Questions List */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50"
          >
            <div className="p-4 space-y-3">
              {questions.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                  No hay preguntas agregadas
                </p>
              ) : (
                questions.map((question, index) => (
                  <div
                    key={question.id}
                    className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-orange-100 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 rounded-full flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </span>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                          {question.pregunta}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 mb-2">
                          <span className="capitalize">{question.tipo}</span>
                          <span>{question.puntos} pts</span>
                        </div>
                        
                        {/* Opciones */}
                        {question.tipo !== 'abierta' && question.opciones && (
                          <div className="space-y-1 mt-2">
                            {question.opciones.map((opcion) => (
                              <div
                                key={opcion.id}
                                className={`text-sm px-3 py-2 rounded ${
                                  opcion.es_correcta
                                    ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800'
                                    : 'bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                                }`}
                              >
                                {opcion.es_correcta && '✓ '}
                                {opcion.opcion}
                              </div>
                            ))}
                          </div>
                        )}
                        
                        {question.explicacion && (
                          <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded text-xs text-blue-700 dark:text-blue-400">
                            <strong>Explicación:</strong> {question.explicacion}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// Quiz Form Modal Component (continued in next file part due to size)
const QuizFormModal: React.FC<{
  form: Partial<CreateQuizInput>;
  setForm: (form: Partial<CreateQuizInput>) => void;
  onSave: () => void;
  onCancel: () => void;
}> = ({ form, setForm, onSave, onCancel }) => (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
    >
      <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Crear Quiz</h3>
        <button onClick={onCancel} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Título *
          </label>
          <input
            type="text"
            value={form.titulo || ''}
            onChange={(e) => setForm({ ...form, titulo: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            placeholder="Ej: Evaluación Módulo 1"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Descripción
          </label>
          <textarea
            value={form.descripcion || ''}
            onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            placeholder="Descripción del quiz"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Tiempo Límite (min)
            </label>
            <input
              type="number"
              value={form.tiempo_limite_minutos || ''}
              onChange={(e) => setForm({ ...form, tiempo_limite_minutos: parseInt(e.target.value) || undefined })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="Sin límite"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Intentos Máximos
            </label>
            <input
              type="number"
              value={form.intentos_maximos || 3}
              onChange={(e) => setForm({ ...form, intentos_maximos: parseInt(e.target.value) || 3 })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nota Mínima (%)
            </label>
            <input
              type="number"
              value={form.nota_minima_aprobacion || 70}
              onChange={(e) => setForm({ ...form, nota_minima_aprobacion: parseFloat(e.target.value) || 70 })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="publicado"
            checked={form.publicado ?? false}
            onChange={(e) => setForm({ ...form, publicado: e.target.checked })}
            className="w-4 h-4 text-orange-500 rounded"
          />
          <label htmlFor="publicado" className="text-sm text-gray-700 dark:text-gray-300">
            Publicar inmediatamente
          </label>
        </div>
      </div>

      <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex gap-3 justify-end">
        <button
          onClick={onCancel}
          className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          Cancelar
        </button>
        <button
          onClick={onSave}
          className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>Crear Quiz</span>
        </button>
      </div>
    </motion.div>
  </div>
);

// Question Form Modal Component
const QuestionFormModal: React.FC<{
  form: Partial<CreateQuestionInput>;
  setForm: (form: Partial<CreateQuestionInput>) => void;
  onSave: () => void;
  onCancel: () => void;
  addOption: () => void;
  removeOption: (index: number) => void;
  updateOption: (index: number, field: keyof QuestionOption, value: any) => void;
}> = ({ form, setForm, onSave, onCancel, addOption, removeOption, updateOption }) => (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
    >
      <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Agregar Pregunta</h3>
        <button onClick={onCancel} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Tipo de Pregunta *
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['multiple', 'verdadero_falso', 'abierta'] as const).map((tipo) => (
              <button
                key={tipo}
                onClick={() => setForm({ ...form, tipo })}
                className={`p-3 rounded-lg border-2 transition-all ${
                  form.tipo === tipo
                    ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="text-sm capitalize">{tipo.replace('_', ' ')}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Pregunta *
          </label>
          <textarea
            value={form.pregunta || ''}
            onChange={(e) => setForm({ ...form, pregunta: e.target.value })}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            placeholder="Escribe la pregunta aquí"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Puntos
            </label>
            <input
              type="number"
              value={form.puntos || 1}
              onChange={(e) => setForm({ ...form, puntos: parseFloat(e.target.value) || 1 })}
              step="0.5"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
        </div>

        {/* Opciones (solo para multiple y verdadero_falso) */}
        {form.tipo !== 'abierta' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Opciones de Respuesta *
            </label>
            <div className="space-y-2">
              {form.opciones?.map((opcion, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={opcion.es_correcta}
                    onChange={(e) => updateOption(index, 'es_correcta', e.target.checked)}
                    className="w-4 h-4 text-orange-500 rounded"
                    title="Correcta"
                  />
                  <input
                    type="text"
                    value={opcion.opcion}
                    onChange={(e) => updateOption(index, 'opcion', e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder={`Opción ${index + 1}`}
                  />
                  {form.opciones && form.opciones.length > 2 && (
                    <button
                      onClick={() => removeOption(index)}
                      className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button
              onClick={addOption}
              className="mt-2 px-4 py-2 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Agregar Opción</span>
            </button>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Explicación (opcional)
          </label>
          <textarea
            value={form.explicacion || ''}
            onChange={(e) => setForm({ ...form, explicacion: e.target.value })}
            rows={2}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            placeholder="Explicación de la respuesta correcta"
          />
        </div>
      </div>

      <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex gap-3 justify-end">
        <button
          onClick={onCancel}
          className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          Cancelar
        </button>
        <button
          onClick={onSave}
          className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>Agregar Pregunta</span>
        </button>
      </div>
    </motion.div>
  </div>
);
