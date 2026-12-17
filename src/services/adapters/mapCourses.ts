// src/services/adapters/mapCourses.ts
import { coursesData, Course } from '../../data/coursesData';
import { instructors as instructorsData } from '../../data/instructors';

// Adapter para transformar coursesData al formato necesario
export const mapCourses = () => {
  return coursesData.map(course => ({
    ...course,
    instructor: instructorsData.find(i => i.id === course.instructorId),
  }));
};

export const getCourseById = (id: number) => {
  const course = coursesData.find(c => c.id === id);
  if (!course) return null;
  
  return {
    ...course,
    instructor: instructorsData.find(i => i.id === course.instructorId),
  };
};

export const getCoursesByCategory = (category: string) => {
  return coursesData
    .filter(c => c.category === category)
    .map(course => ({
      ...course,
      instructor: instructorsData.find(i => i.id === course.instructorId),
    }));
};

export const getCoursesByInstructor = (instructorId: number) => {
  return coursesData
    .filter(c => c.instructorId === instructorId)
    .map(course => ({
      ...course,
      instructor: instructorsData.find(i => i.id === course.instructorId),
    }));
};

export type CourseWithInstructor = Course & {
  instructor?: typeof instructorsData[0];
};
