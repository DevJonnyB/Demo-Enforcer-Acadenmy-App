import type { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Course } from '../models/Course.js';
import { getCollectionModel } from '../models/dynamicModel.js';

export const getCoursesWithInstructors = async (_req: Request, res: Response) => {
  try {
    const courses = getCollectionModel('courses');
    const instructors = getCollectionModel('instructores');

    const courseRecords = await courses.find({});
    const instructorRecords = await instructors.find({});
    const instructorMap = new Map<string, any>();
    instructorRecords.forEach((instructor: any) => {
      const jsonInstructor = instructor.toJSON();
      instructorMap.set(jsonInstructor.id, jsonInstructor);
      instructorMap.set(jsonInstructor.user_id, jsonInstructor);
    });

    const data = courseRecords.map((course: any) => {
      const jsonCourse = course.toJSON();
      const instructor = instructorMap.get(jsonCourse.instructor_id) ?? null;
      return {
        ...jsonCourse,
        instructor,
      };
    });

    res.json({ data, error: null });
  } catch (error: any) {
    res.status(500).json({ data: null, error: error.message });
  }
};

// Crear nuevo curso
export const createCourse = async (req: Request, res: Response) => {
  try {
    const {
      titulo,
      descripcion,
      categoria,
      nivel,
      modalidad,
      duracion,
      precio,
      imagen_url,
      video_url,
      instructor_id,
      etiquetas,
      objetivos,
      requisitos,
      beneficios,
      publicado,
    } = req.body;

    // Validaciones básicas
    if (!titulo || !descripcion || !categoria || !instructor_id) {
      return res.status(400).json({
        data: null,
        error: 'Campos requeridos: titulo, descripcion, categoria, instructor_id',
      });
    }

    const newCourse = new Course({
      id: uuidv4(),
      titulo,
      descripcion,
      categoria,
      nivel: nivel || 'Principiante',
      modalidad: modalidad || 'Online',
      duracion,
      precio: precio || 0,
      imagen_url,
      video_url,
      instructor_id,
      etiquetas: etiquetas || [],
      objetivos: objetivos || [],
      requisitos: requisitos || [],
      beneficios: beneficios || [],
      publicado: publicado || false,
      calificacion_promedio: 0,
      num_estudiantes: 0,
      contenido_modulos: [],
    });

    await newCourse.save();

    res.status(201).json({ data: newCourse, error: null });
  } catch (error: any) {
    res.status(500).json({ data: null, error: error.message });
  }
};

// Actualizar curso existente
export const updateCourse = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // No permitir cambiar el id o timestamps manualmente
    delete updates.id;
    delete updates.created_at;

    const updatedCourse = await Course.findOneAndUpdate(
      { id },
      { $set: updates, updated_at: new Date() },
      { new: true, runValidators: true },
    );

    if (!updatedCourse) {
      return res.status(404).json({ data: null, error: 'Curso no encontrado' });
    }

    res.json({ data: updatedCourse, error: null });
  } catch (error: any) {
    res.status(500).json({ data: null, error: error.message });
  }
};

// Eliminar curso
export const deleteCourse = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const deletedCourse = await Course.findOneAndDelete({ id });

    if (!deletedCourse) {
      return res.status(404).json({ data: null, error: 'Curso no encontrado' });
    }

    res.json({ data: { message: 'Curso eliminado exitosamente' }, error: null });
  } catch (error: any) {
    res.status(500).json({ data: null, error: error.message });
  }
};

// Publicar/Despublicar curso
export const togglePublishCourse = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const course = await Course.findOne({ id });

    if (!course) {
      return res.status(404).json({ data: null, error: 'Curso no encontrado' });
    }

    course.publicado = !course.publicado;
    course.updated_at = new Date();
    await course.save();

    res.json({ data: course, error: null });
  } catch (error: any) {
    res.status(500).json({ data: null, error: error.message });
  }
};

// Obtener un curso por ID
export const getCourseById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const course = await Course.findOne({ id });

    if (!course) {
      return res.status(404).json({ data: null, error: 'Curso no encontrado' });
    }

    // Obtener información del instructor
    const instructors = getCollectionModel('instructores');
    const instructor = await instructors.findOne({ id: course.instructor_id });

    const data = {
      ...course.toJSON(),
      instructor: instructor ? instructor.toJSON() : null,
    };

    res.json({ data, error: null });
  } catch (error: any) {
    res.status(500).json({ data: null, error: error.message });
  }
};

