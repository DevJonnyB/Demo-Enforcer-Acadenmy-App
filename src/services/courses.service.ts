/**
 * Servicio de Cursos
 * Proporciona acceso a la información de cursos para ofertas y gestión
 */

import { coursesData, Course } from '../data/coursesData';
import { instructorsData, Instructor } from '../data/instructors';

export interface CourseOption {
  id: number;
  title: string;
  category: string;
  duration: string;
  level: string;
  price: string;
  instructor: string;
}

export class CourseService {
  /**
   * Obtiene todos los cursos
   */
  static getAllCourses(): Course[] {
    return coursesData;
  }

  /**
   * Obtiene cursos como opciones simples para ofertas
   */
  static getCoursesAsOptions(): CourseOption[] {
    return coursesData.map(course => {
      const instructor = instructorsData.find(i => i.id === course.instructorId);
      return {
        id: course.id,
        title: course.title,
        category: course.category,
        duration: course.duration,
        level: course.level,
        price: course.price,
        instructor: instructor?.name || 'Instructor no asignado'
      };
    });
  }

  /**
   * Busca cursos por término
   */
  static searchCourses(term: string): CourseOption[] {
    const lowerTerm = term.toLowerCase();
    return this.getCoursesAsOptions().filter(course =>
      course.title.toLowerCase().includes(lowerTerm) ||
      course.category.toLowerCase().includes(lowerTerm) ||
      course.instructor.toLowerCase().includes(lowerTerm)
    );
  }

  /**
   * Obtiene cursos por categoría
   */
  static getCoursesByCategory(category: string): CourseOption[] {
    return this.getCoursesAsOptions().filter(course => course.category === category);
  }

  /**
   * Obtiene todas las categorías únicas
   */
  static getCategories(): string[] {
    const categories = new Set(coursesData.map(c => c.category));
    return Array.from(categories).sort();
  }

  /**
   * Obtiene curso por ID
   */
  static getCourseById(id: number): Course | undefined {
    return coursesData.find(c => c.id === id);
  }

  /**
   * Obtiene títulos de cursos por IDs (para mostrar en ofertas)
   */
  static getCoursesTitlesByIds(ids: string[]): string[] {
    return ids.map(id => {
      const course = coursesData.find(c => c.id === parseInt(id));
      return course?.title || `Curso ID: ${id}`;
    });
  }

  /**
   * Valida que un array de IDs de cursos existan
   */
  static validateCourseIds(ids: string[]): { valid: boolean; invalidIds: string[] } {
    const invalidIds = ids.filter(id => {
      const numId = parseInt(id);
      return !coursesData.some(c => c.id === numId);
    });

    return {
      valid: invalidIds.length === 0,
      invalidIds
    };
  }

  /**
   * Obtiene estadísticas de cursos
   */
  static getCourseStats() {
    return {
      total: coursesData.length,
      byLevel: {
        basico: coursesData.filter(c => c.level === 'Básico').length,
        intermedio: coursesData.filter(c => c.level === 'Intermedio').length,
        avanzado: coursesData.filter(c => c.level === 'Avanzado').length
      },
      byCategory: this.getCategories().map(cat => ({
        category: cat,
        count: coursesData.filter(c => c.category === cat).length
      })),
      totalStudents: coursesData.reduce((sum, c) => sum + c.students, 0),
      averageRating: (coursesData.reduce((sum, c) => sum + c.rating, 0) / coursesData.length).toFixed(1)
    };
  }
}

export class InstructorService {
  /**
   * Obtiene todos los instructores
   */
  static getAllInstructors(): Instructor[] {
    return instructorsData;
  }

  /**
   * Obtiene instructor por ID
   */
  static getInstructorById(id: number): Instructor | undefined {
    return instructorsData.find(i => i.id === id);
  }

  /**
   * Busca instructores por término
   */
  static searchInstructors(term: string): Instructor[] {
    const lowerTerm = term.toLowerCase();
    return instructorsData.filter(instructor =>
      instructor.name.toLowerCase().includes(lowerTerm) ||
      instructor.title.toLowerCase().includes(lowerTerm) ||
      instructor.especializacion.toLowerCase().includes(lowerTerm)
    );
  }

  /**
   * Obtiene cursos asignados a un instructor
   */
  static getInstructorCourses(instructorId: number): Course[] {
    return coursesData.filter(c => c.instructorId === instructorId);
  }

  /**
   * Obtiene estadísticas de instructores
   */
  static getInstructorStats() {
    return {
      total: instructorsData.length,
      coursesPerInstructor: instructorsData.map(instructor => ({
        name: instructor.name,
        courses: coursesData.filter(c => c.instructorId === instructor.id).length
      })),
      totalExperience: instructorsData.reduce((sum, i) => {
        const years = parseInt(i.experiencia.match(/\d+/)?.[0] || '0');
        return sum + years;
      }, 0)
    };
  }

  /**
   * Convierte instructores a formato de usuarios para AdminDashboard
   */
  static instructorsAsUsers() {
    return instructorsData.map((instructor, index) => ({
      id: `inst_${instructor.id}`,
      name: instructor.name,
      email: `${instructor.name.toLowerCase().replace(/\s+/g, '.')}@enforcer.academy`,
      role: 'instructor' as const,
      company: undefined,
      phone: '+52 81 5555 ' + String(1111 + index).padStart(4, '0'),
      createdAt: '2024-01-01',
      status: 'activo' as const,
      coursesEnrolled: coursesData.filter(c => c.instructorId === instructor.id).length,
      lastLogin: new Date().toISOString().split('T')[0],
      // Datos adicionales de instructor
      instructorData: {
        title: instructor.title,
        experiencia: instructor.experiencia,
        especializacion: instructor.especializacion,
        companias: instructor.companias,
        bio: instructor.bio
      }
    }));
  }
}
