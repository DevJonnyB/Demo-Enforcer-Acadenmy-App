// src/services/mock/courses.service.ts
import { mapCourses, getCourseById, getCoursesByCategory, getCoursesByInstructor, CourseWithInstructor } from '../adapters/mapCourses';

export type { CourseWithInstructor };

export const coursesService = {
  getAll: (): Promise<CourseWithInstructor[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(mapCourses());
      }, 300);
    });
  },

  getById: (id: number): Promise<CourseWithInstructor | null> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(getCourseById(id));
      }, 200);
    });
  },

  getByCategory: (category: string): Promise<CourseWithInstructor[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(getCoursesByCategory(category));
      }, 250);
    });
  },

  getByInstructor: (instructorId: number): Promise<CourseWithInstructor[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(getCoursesByInstructor(instructorId));
      }, 250);
    });
  },

  // Mock: sesiones por curso
  getSessionsByCourse: (courseId: number) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([
          {
            id: `s-${courseId}-1`,
            courseId,
            fecha: '2025-11-15',
            horario: '09:00 - 13:00',
            modalidad: 'Presencial' as const,
            ubicacion: 'Villahermosa, Tabasco',
            capacidad: 20,
            inscritos: 15,
            estado: 'programada' as const,
          },
          {
            id: `s-${courseId}-2`,
            courseId,
            fecha: '2025-11-22',
            horario: '14:00 - 18:00',
            modalidad: 'Virtual' as const,
            ubicacion: 'Zoom',
            capacidad: 30,
            inscritos: 28,
            estado: 'programada' as const,
          },
        ]);
      }, 200);
    });
  },
};
