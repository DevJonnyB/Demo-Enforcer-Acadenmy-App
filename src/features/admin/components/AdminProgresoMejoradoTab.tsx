import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2, AlertCircle, Target
} from 'lucide-react';

interface CourseProgress {
  id: number;
  title: string;
  instructor: string;
  students: number;
  averageProgress: number;
  completionRate: number;
  averageScore: number;
  rating: number;
  issuesCount: number;
}

export const AdminProgresoMejoradoTab: React.FC = () => {
  const COURSE_PROGRESS: CourseProgress[] = useMemo(() => [
    {
      id: 1,
      title: 'RIGPASS Nivel I',
      instructor: 'Dr. Carlos Mendoza',
      students: 40,
      averageProgress: 62,
      completionRate: 80,
      averageScore: 87.5,
      rating: 4.8,
      issuesCount: 2
    },
    {
      id: 2,
      title: 'H2S Safety',
      instructor: 'Ing. María García',
      students: 35,
      averageProgress: 75,
      completionRate: 85,
      averageScore: 92.1,
      rating: 4.9,
      issuesCount: 0
    },
    {
      id: 3,
      title: 'Geología Petrolera',
      instructor: 'Dr. Roberto López',
      students: 25,
      averageProgress: 45,
      completionRate: 60,
      averageScore: 78.3,
      rating: 4.6,
      issuesCount: 5
    },
    {
      id: 4,
      title: 'Perforación Direccional',
      instructor: 'Ing. Juan Pérez',
      students: 20,
      averageProgress: 38,
      completionRate: 55,
      averageScore: 81.7,
      rating: 4.7,
      issuesCount: 3
    },
  ], []);

  const totalStats = useMemo(() => ({
    totalCourses: COURSE_PROGRESS.length,
    totalStudents: COURSE_PROGRESS.reduce((acc, c) => acc + c.students, 0),
    averageProgress: Math.round(
      COURSE_PROGRESS.reduce((acc, c) => acc + c.averageProgress, 0) / COURSE_PROGRESS.length
    ),
    averageCompletion: Math.round(
      COURSE_PROGRESS.reduce((acc, c) => acc + c.completionRate, 0) / COURSE_PROGRESS.length
    ),
    issuesTotal: COURSE_PROGRESS.reduce((acc, c) => acc + c.issuesCount, 0),
  }), []);

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0 }}
          className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 dark:from-blue-500/20 dark:to-blue-600/10 rounded-lg p-6 border border-blue-200 dark:border-blue-800"
        >
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Estudiantes</p>
          <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{totalStats.totalStudents}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 dark:from-orange-500/20 dark:to-orange-600/10 rounded-lg p-6 border border-orange-200 dark:border-orange-800"
        >
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Progreso Promedio</p>
          <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">{totalStats.averageProgress}%</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-green-500/10 to-green-600/5 dark:from-green-500/20 dark:to-green-600/10 rounded-lg p-6 border border-green-200 dark:border-green-800"
        >
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Tasa Finalización</p>
          <p className="text-3xl font-bold text-green-600 dark:text-green-400">{totalStats.averageCompletion}%</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 dark:from-yellow-500/20 dark:to-yellow-600/10 rounded-lg p-6 border border-yellow-200 dark:border-yellow-800"
        >
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Problemas Activos</p>
          <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">{totalStats.issuesTotal}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 dark:from-purple-500/20 dark:to-purple-600/10 rounded-lg p-6 border border-purple-200 dark:border-purple-800"
        >
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Cursos Activos</p>
          <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">{totalStats.totalCourses}</p>
        </motion.div>
      </div>

      {/* Course Progress Cards */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Target className="w-5 h-5 text-orange-500" />
          Progreso por Curso
        </h3>

        {COURSE_PROGRESS.map((course, idx) => (
          <motion.div
            key={course.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg dark:hover:shadow-gray-900/50 transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white text-lg">{course.title}</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400">Instructor: {course.instructor}</p>
              </div>
              {course.issuesCount > 0 && (
                <span className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-full text-xs font-medium flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {course.issuesCount} problemas
                </span>
              )}
            </div>

            {/* Progress Bars */}
            <div className="space-y-4 mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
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
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Estudiantes</p>
                <p className="font-semibold text-gray-900 dark:text-white">{course.students}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Score</p>
                <p className="font-semibold text-gray-900 dark:text-white">{course.averageScore}%</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Rating</p>
                <p className="font-semibold text-yellow-600 dark:text-yellow-400">★ {course.rating}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Status</p>
                <p className="font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                  <CheckCircle2 className={`w-4 h-4 ${course.issuesCount > 0 ? 'text-yellow-500' : 'text-green-500'}`} />
                  {course.issuesCount > 0 ? 'Atención' : 'OK'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Acciones</p>
                <button className="text-orange-600 dark:text-orange-400 text-sm font-medium hover:underline">
                  Ver detalles
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
