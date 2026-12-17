// src/contexts/CoursesContext.tsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Course } from '../data/coursesData';
import { coursesService, CourseUpdate } from '../services/coursesService';

interface CoursesContextType {
  courses: Course[];
  updateCourse: (id: number, updates: CourseUpdate) => void;
  getCourseById: (id: number) => Course | undefined;
  getCoursesByInstructor: (instructorId: number) => Course[];
  createCourse: (payload: Partial<Course>) => Course;
  deleteCourse: (id: number) => boolean;
  isLoading: boolean;
}

const CoursesContext = createContext<CoursesContextType | undefined>(undefined);

export const CoursesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Inicializa el servicio en el primer render
  useEffect(() => {
    // Importar coursesData aquí para evitar circular dependency
    import('../data/coursesData').then(module => {
      coursesService.init(module.coursesData);
      setCourses(coursesService.getCourses());
      setIsLoading(false);

      // Subscribe a cambios
      const unsubscribe = coursesService.subscribe((updatedCourses) => {
        setCourses(updatedCourses);
      });

      return unsubscribe;
    });
  }, []);

  const handleUpdateCourse = (id: number, updates: CourseUpdate) => {
    coursesService.updateCourse(id, updates);
  };

  const handleCreateCourse = (payload: Partial<Course>) => {
    const created = coursesService.createCourse(payload);
    setCourses(coursesService.getCourses());
    return created;
  };

  const handleDeleteCourse = (id: number) => {
    const result = coursesService.deleteCourse(id);
    if (result) {
      setCourses(coursesService.getCourses());
    }
    return result;
  };

  const handleGetCourseById = (id: number) => {
    return coursesService.getCourseById(id);
  };

  const handleGetCoursesByInstructor = (instructorId: number) => {
    return coursesService.getCoursesByInstructor(instructorId);
  };

  return (
    <CoursesContext.Provider
      value={{
        courses,
        updateCourse: handleUpdateCourse,
        getCourseById: handleGetCourseById,
        getCoursesByInstructor: handleGetCoursesByInstructor,
        createCourse: handleCreateCourse,
        deleteCourse: handleDeleteCourse,
        isLoading,
      }}
    >
      {children}
    </CoursesContext.Provider>
  );
};

export const useCourses = () => {
  const ctx = useContext(CoursesContext);
  if (!ctx) {
    throw new Error('useCourses must be used inside CoursesProvider');
  }
  return ctx;
};
