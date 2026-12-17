// src/services/courseSyncService.ts
import { mongo } from '../lib/mongo';
import { coursesData } from '../data/coursesData';

interface CourseInsertData {
  titulo: string;
  descripcion: string;
  instructor_id?: string | null;
  imagen_url: string;
  categoria: string;
  nivel: string;
  duracion: string;
  precio: number;
  calificacion_promedio: number;
  total_estudiantes: number;
  publicado: boolean;
  tags?: string[];
  objetivos?: string[];
  requisitos?: string[];
  beneficios?: string[];
  entregables?: string[];
  video_intro_url?: string | null;
  tiene_simulacion?: boolean;
  puntos_reward?: number;
}

/**
 * 🔄 Sincroniza cursos de coursesData.ts con Mongo
 * - Verifica cursos existentes
 * - Inserta solo los cursos nuevos
 * - Retorna estadísticas de la operación
 */
export async function syncCoursesToMongo() {
  try {
    console.log('🔍 Verificando cursos en Mongo...');

    // 1. Obtener cursos existentes
    const { data: existingCourses, error: fetchError } = await mongo
      .from('courses')
      .select('id, titulo, categoria, instructor_id');

    if (fetchError) {
      throw new Error(`Error al obtener cursos: ${fetchError.message}`);
    }

    const existingTitles = new Set(
      (existingCourses || []).map(c => c.titulo.toLowerCase())
    );

    // 2. Filtrar cursos nuevos
    const newCourses = coursesData.filter(
      course => !existingTitles.has(course.title.toLowerCase())
    );

    if (newCourses.length === 0) {
      return {
        success: true,
        message: 'Todos los cursos ya existen en Mongo',
        existing: existingCourses?.length || 0,
        inserted: 0,
        total: coursesData.length
      };
    }

    // 3. Preparar datos para inserción
    const coursesToInsert: CourseInsertData[] = newCourses.map(course => ({
      titulo: course.title,
      descripcion: course.description,
      instructor_id: null, // Se asignará manualmente después
      imagen_url: course.image,
      categoria: course.category,
      nivel: course.level,
      duracion: course.duration,
      precio: parseFloat(course.price.replace(/[$,]/g, '')),
      calificacion_promedio: course.rating,
      total_estudiantes: course.students,
      publicado: course.published !== false,
      tags: course.tags || [],
      objetivos: course.objectives || [],
      requisitos: course.requirements || [],
      beneficios: course.benefits || [],
      entregables: course.deliverables || [],
      video_intro_url: course.videoUrl || null,
      tiene_simulacion: course.hasSimulation || false,
      puntos_reward: course.points || 0
    }));

    // 4. Insertar cursos en Mongo
    const { data: insertedCourses, error: insertError } = await mongo
      .from('courses')
      .insert(coursesToInsert)
      .select('id, titulo, categoria');

    if (insertError) {
      throw new Error(`Error al insertar cursos: ${insertError.message}`);
    }

    return {
      success: true,
      message: `Se insertaron ${insertedCourses?.length || 0} cursos nuevos`,
      existing: existingCourses?.length || 0,
      inserted: insertedCourses?.length || 0,
      total: coursesData.length,
      insertedCourses: insertedCourses
    };

  } catch (error: any) {
    console.error('❌ Error en syncCoursesToMongo:', error);
    return {
      success: false,
      message: error.message || 'Error desconocido',
      existing: 0,
      inserted: 0,
      total: coursesData.length
    };
  }
}

/**
 * 📊 Obtiene estadísticas de cursos en Mongo vs coursesData
 */
export async function getCoursesSyncStats() {
  try {
    const { data: mongoCourses, error } = await mongo
      .from('courses')
      .select('id, titulo, categoria, publicado');

    if (error) throw error;

    return {
      mongoTotal: mongoCourses?.length || 0,
      coursesDataTotal: coursesData.length,
      published: mongoCourses?.filter(c => c.publicado).length || 0,
      draft: mongoCourses?.filter(c => !c.publicado).length || 0,
      needsSync: coursesData.length - (mongoCourses?.length || 0)
    };
  } catch (error: any) {
    console.error('Error al obtener estadísticas:', error);
    return {
      mongoTotal: 0,
      coursesDataTotal: coursesData.length,
      published: 0,
      draft: 0,
      needsSync: coursesData.length
    };
  }
}
