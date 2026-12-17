// src/services/adapters/mapInstructors.ts
import { instructors as instructorsData } from '../../data/instructors';
import { coursesData } from '../../data/coursesData';

export const mapInstructors = () => {
  return instructorsData.map(instructor => ({
    ...instructor,
    coursesCount: coursesData.filter(c => c.instructorId === instructor.id).length,
    totalStudents: coursesData
      .filter(c => c.instructorId === instructor.id)
      .reduce((sum, course) => sum + course.students, 0),
    avgRating: coursesData
      .filter(c => c.instructorId === instructor.id)
      .reduce((sum, course, _, arr) => sum + course.rating / arr.length, 0),
  }));
};

export const getInstructorById = (id: number) => {
  const instructor = instructorsData.find(i => i.id === id);
  if (!instructor) return null;

  const instructorCourses = coursesData.filter(c => c.instructorId === id);

  return {
    ...instructor,
    coursesCount: instructorCourses.length,
    totalStudents: instructorCourses.reduce((sum, course) => sum + course.students, 0),
    avgRating: instructorCourses.reduce((sum, course, _, arr) => sum + course.rating / arr.length, 0),
    courses: instructorCourses,
  };
};

export const getAvailableInstructors = () => {
  // Mock: retorna instructores con disponibilidad
  return instructorsData.map(instructor => ({
    ...instructor,
    availability: ['Lunes', 'Miércoles', 'Viernes'], // Mock
    hoursAvailable: 20, // Mock
  }));
};

export type InstructorWithStats = ReturnType<typeof mapInstructors>[0];
export type InstructorDetail = NonNullable<ReturnType<typeof getInstructorById>>;
