import type { Course } from '../../../data/coursesData';

export interface CoursePerformance {
  id: number;
  title: string;
  students: number;
  activeStudents: number;
  averageProgress: number;
  averageScore: number;
  rating: number;
  reviews: number;
  completionRate: number;
  hoursDelivered: number;
  sessionsHeld: number;
}

const clamp = (value: number, min: number, max: number) => {
  return Math.min(Math.max(value, min), max);
};

const seeded = (seed: number): number => {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};

const parseHours = (duration: string): number => {
  const match = duration.match(/(\d+(?:[.,]\d+)?)/);
  if (!match) {
    return 8;
  }
  return Math.round(parseFloat(match[1].replace(',', '.')));
};

export const buildCoursePerformanceDataset = (courses: Course[]): CoursePerformance[] => {
  return courses.map((course) => {
    const randomA = seeded(course.id * 3.17);
    const randomB = seeded(course.id * 5.31);
    const randomC = seeded(course.id * 7.89);

    // Números REALISTAS reducidos: 5-18 estudiantes por curso
    const students = Math.max(Math.round(5 + randomA * 13), 5);
    const activeStudents = Math.max(Math.round(students * (0.50 + randomA * 0.30)), 3);
    const completionRate = clamp(Math.round(25 + randomB * 50), 20, 85);
    const averageProgress = clamp(Math.round(30 + randomC * 45), 25, 75);

    const averageScore = clamp(Math.round(75 + randomB * 20), 60, 99);
    const rating = clamp(parseFloat((course.rating + randomA * 0.4 - 0.2).toFixed(1)), 3.6, 5);
    const reviews = Math.max(Math.round(activeStudents * (0.15 + randomC * 0.15)), 2);
    // Horas REALISTAS reducidas: 3-8 horas impartidas por curso
    const hoursDelivered = clamp(Math.round(3 + randomB * 5), 3, 8);
    const sessionsHeld = clamp(Math.round(hoursDelivered / (1.5 + randomA * 1)), 2, 5);

    return {
      id: course.id,
      title: course.title,
      students,
      activeStudents,
      averageProgress,
      averageScore,
      rating,
      reviews,
      completionRate,
      hoursDelivered,
      sessionsHeld,
    };
  });
};

export const buildCoursePerformanceLookup = (dataset: CoursePerformance[]): Map<number, CoursePerformance> => {
  return new Map(dataset.map((entry) => [entry.id, entry]));
};

export const computeCoursePerformanceTotals = (dataset: CoursePerformance[]) => {
  if (!dataset.length) {
    return {
      totalCourses: 0,
      totalStudents: 0,
      activeStudents: 0,
      averageProgress: 0,
      averageRating: '0.0',
      totalHours: 0,
      totalSessions: 0,
    };
  }

  const totalCourses = dataset.length;
  const totalStudents = dataset.reduce((acc, item) => acc + item.students, 0);
  const activeStudents = dataset.reduce((acc, item) => acc + item.activeStudents, 0);
  const averageProgress = Math.round(dataset.reduce((acc, item) => acc + item.averageProgress, 0) / totalCourses);
  const averageRating = (dataset.reduce((acc, item) => acc + item.rating, 0) / totalCourses).toFixed(1);
  const totalHours = Math.round(dataset.reduce((acc, item) => acc + item.hoursDelivered, 0));
  const totalSessions = dataset.reduce((acc, item) => acc + item.sessionsHeld, 0);

  return {
    totalCourses,
    totalStudents,
    activeStudents,
    averageProgress,
    averageRating,
    totalHours,
    totalSessions,
  };
};
