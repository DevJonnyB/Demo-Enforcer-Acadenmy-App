import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Users, Award, Clock, BookOpen, TrendingDown } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useCourses } from '../../../contexts/CoursesContext';

interface CourseAnalytics {
  name: string;
  students: number;
  averageProgress: number;
  completionRate: number;
  averageScore: number;
  sessionCount: number;
  totalHours: number;
}

export const InstructorAnalyticaMejoradoTab: React.FC = () => {
  const { user } = useAuth();
  const { getCoursesByInstructor } = useCourses();
  const instructorId = useMemo(() => parseInt(user?.user_metadata?.id || '0', 10), [user?.user_metadata?.id]);

  // Obtener cursos del instructor
  const instructorCourses = useMemo(() => {
    return getCoursesByInstructor(instructorId);
  }, [instructorId, getCoursesByInstructor]);

  // Generar analytics basados en cursos reales del instructor (ANTES del early return)
  const COURSE_ANALYTICS: CourseAnalytics[] = useMemo(() => {
    if (!instructorCourses || instructorCourses.length === 0) {
      return [];
    }
    return instructorCourses.map((course) => {
    // Generar datos simulados pero basados en datos reales del curso
    const baseProgress = Math.round((course.rating / 5) * 100);
    const progressVariation = Math.floor(Math.random() * 20) - 10;
    const averageProgress = Math.max(20, Math.min(95, baseProgress + progressVariation));
    const completionRate = Math.max(50, Math.min(95, averageProgress + Math.floor(Math.random() * 15)));
    const averageScore = Math.max(70, Math.min(98, course.rating * 18 + Math.random() * 8));
    const sessionCount = Math.floor(course.students * 0.6);
    const parsedDuration = parseFloat(course.duration.replace(/[^0-9.]/g, '')) || 4;
    const totalHours = Math.floor(course.students * parsedDuration * 0.8);

    return {
      name: course.title,
      students: course.students,
      averageProgress,
      completionRate,
      averageScore: Math.round(averageScore * 10) / 10,
      sessionCount,
      totalHours,
    };
    });
  }, [instructorCourses]);

  const totalStats = useMemo(() => {
    if (COURSE_ANALYTICS.length === 0) {
      return {
        totalStudents: 0,
        averageProgress: 0,
        averageCompletion: 0,
        totalSessions: 0,
        totalHours: 0,
        averageScore: 0,
      };
    }
    return {
    totalStudents: COURSE_ANALYTICS.reduce((acc, c) => acc + c.students, 0),
    averageProgress: Math.round(
      COURSE_ANALYTICS.reduce((acc, c) => acc + c.averageProgress, 0) / COURSE_ANALYTICS.length
    ),
    averageCompletion: Math.round(
      COURSE_ANALYTICS.reduce((acc, c) => acc + c.completionRate, 0) / COURSE_ANALYTICS.length
    ),
    totalSessions: COURSE_ANALYTICS.reduce((acc, c) => acc + c.sessionCount, 0),
    totalHours: COURSE_ANALYTICS.reduce((acc, c) => acc + c.totalHours, 0),
    averageScore: Math.round(
      COURSE_ANALYTICS.reduce((acc, c) => acc + c.averageScore, 0) / COURSE_ANALYTICS.length
    ),
    };
  }, [COURSE_ANALYTICS]);

  // Si no tiene cursos asignados, mostrar mensaje amigable
  if (!instructorCourses || instructorCourses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="max-w-md"
        >
          <div className="mb-6">
            <div className="relative inline-block">
              <BarChart3 className="w-24 h-24 text-gray-300 dark:text-gray-600 mb-4 mx-auto" />
              <TrendingDown className="w-8 h-8 text-orange-400 absolute -bottom-2 -right-2" />
            </div>
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
            Sin Estadísticas Disponibles
          </h2>
          
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Por el momento no tienes estadísticas de tus estudiantes porque aún no tienes cursos asignados.
          </p>
          
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 text-left">
            <div className="flex items-start gap-3">
              <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
                  ¿Cómo Obtener Analíticas?
                </h3>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  Una vez que crees tus primeros cursos y los estudiantes comiencen a inscribirse, 
                  las estadísticas se sincronizarán automáticamente aquí. Podrás ver métricas de 
                  progreso, finalización, calificaciones y más.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Global Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0 }}
          className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 dark:from-blue-500/20 dark:to-blue-600/10 rounded-lg p-6 border border-blue-200 dark:border-blue-800"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Estudiantes</p>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{totalStats.totalStudents}</p>
            </div>
            <Users className="w-12 h-12 text-blue-200 dark:text-blue-800" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 dark:from-orange-500/20 dark:to-orange-600/10 rounded-lg p-6 border border-orange-200 dark:border-orange-800"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Progreso Promedio</p>
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">{totalStats.averageProgress}%</p>
            </div>
            <TrendingUp className="w-12 h-12 text-orange-200 dark:text-orange-800" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-green-500/10 to-green-600/5 dark:from-green-500/20 dark:to-green-600/10 rounded-lg p-6 border border-green-200 dark:border-green-800"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Score Promedio</p>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">{totalStats.averageScore}%</p>
            </div>
            <Award className="w-12 h-12 text-green-200 dark:text-green-800" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 dark:from-purple-500/20 dark:to-purple-600/10 rounded-lg p-6 border border-purple-200 dark:border-purple-800"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Tasa Finalización</p>
              <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">{totalStats.averageCompletion}%</p>
            </div>
            <BarChart3 className="w-12 h-12 text-purple-200 dark:text-purple-800" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-cyan-500/10 to-cyan-600/5 dark:from-cyan-500/20 dark:to-cyan-600/10 rounded-lg p-6 border border-cyan-200 dark:border-cyan-800"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Sesiones Realizadas</p>
              <p className="text-3xl font-bold text-cyan-600 dark:text-cyan-400">{totalStats.totalSessions}</p>
            </div>
            <Clock className="w-12 h-12 text-cyan-200 dark:text-cyan-800" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-gradient-to-br from-pink-500/10 to-pink-600/5 dark:from-pink-500/20 dark:to-pink-600/10 rounded-lg p-6 border border-pink-200 dark:border-pink-800"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Horas Enseñadas</p>
              <p className="text-3xl font-bold text-pink-600 dark:text-pink-400">{totalStats.totalHours}h</p>
            </div>
            <Clock className="w-12 h-12 text-pink-200 dark:text-pink-800" />
          </div>
        </motion.div>
      </div>

      {/* Course-by-course Analytics */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-orange-500" />
          Analítica por Curso
        </h3>

        {COURSE_ANALYTICS.map((course, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white text-lg">{course.name}</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">{course.students} estudiantes</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{course.averageScore}%</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">Score promedio</p>
              </div>
            </div>

            {/* Progress Bars */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 pb-6 border-b border-gray-200 dark:border-gray-700">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Progreso Promedio</span>
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">{course.averageProgress}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${course.averageProgress}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="h-full bg-gradient-to-r from-orange-500 to-orange-600"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Tasa Finalización</span>
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">{course.completionRate}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${course.completionRate}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="h-full bg-gradient-to-r from-green-500 to-green-600"
                  />
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Estudiantes</p>
                <p className="font-semibold text-gray-900 dark:text-white">{course.students}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Sesiones</p>
                <p className="font-semibold text-gray-900 dark:text-white">{course.sessionCount}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Horas Totales</p>
                <p className="font-semibold text-gray-900 dark:text-white">{course.totalHours}h</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Horas/Estudiante</p>
                <p className="font-semibold text-gray-900 dark:text-white">{(course.totalHours / course.students).toFixed(1)}h</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
