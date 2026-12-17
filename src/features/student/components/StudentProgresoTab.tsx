import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp, BookOpen, CheckCircle2, Zap, Target
} from 'lucide-react';
import { useStudentLearning } from '../context/StudentLearningContext';

interface CourseProgress {
  id: number;
  title: string;
  instructor: string;
  progress: number;
  lessonsCompleted: number;
  lessonsTotal: number;
  hoursSpent: number;
  estimatedCompletion: string;
  difficulty: 'basico' | 'intermedio' | 'avanzado';
}

export const StudentProgresoTab: React.FC = () => {
  const { hasCourses, loading } = useStudentLearning();
  const COURSE_PROGRESS: CourseProgress[] = useMemo(() => [
    {
      id: 1,
      title: 'RIGPASS Nivel I',
      instructor: 'Dr. Carlos Mendoza',
      progress: 75,
      lessonsCompleted: 15,
      lessonsTotal: 20,
      hoursSpent: 42.5,
      estimatedCompletion: '2025-01-15',
      difficulty: 'basico'
    },
    {
      id: 2,
      title: 'H2S Safety Awareness',
      instructor: 'Ing. María García',
      progress: 100,
      lessonsCompleted: 18,
      lessonsTotal: 18,
      hoursSpent: 56.0,
      estimatedCompletion: '2024-10-19',
      difficulty: 'intermedio'
    },
    {
      id: 3,
      title: 'Geología Petrolera',
      instructor: 'Dr. Roberto López',
      progress: 45,
      lessonsCompleted: 9,
      lessonsTotal: 20,
      hoursSpent: 28.5,
      estimatedCompletion: '2025-02-28',
      difficulty: 'avanzado'
    },
    {
      id: 4,
      title: 'Perforación Direccional',
      instructor: 'Ing. Juan Pérez',
      progress: 30,
      lessonsCompleted: 6,
      lessonsTotal: 20,
      hoursSpent: 15.0,
      estimatedCompletion: '2025-03-15',
      difficulty: 'avanzado'
    },
  ], []);

  const totalStats = useMemo(() => {
    if (!hasCourses) {
      return {
        totalCourses: 0,
        completedCourses: 0,
        averageProgress: 0,
        totalHours: 0,
        lessonsCompleted: 0,
        lessonsTotal: 0,
      };
    }
    return {
      totalCourses: COURSE_PROGRESS.length,
      completedCourses: COURSE_PROGRESS.filter(c => c.progress === 100).length,
      averageProgress: Math.round(COURSE_PROGRESS.reduce((acc, c) => acc + c.progress, 0) / COURSE_PROGRESS.length),
      totalHours: COURSE_PROGRESS.reduce((acc, c) => acc + c.hoursSpent, 0),
      lessonsCompleted: COURSE_PROGRESS.reduce((acc, c) => acc + c.lessonsCompleted, 0),
      lessonsTotal: COURSE_PROGRESS.reduce((acc, c) => acc + c.lessonsTotal, 0),
    };
  }, [hasCourses]);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'basico': return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300';
      case 'intermedio': return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300';
      case 'avanzado': return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress === 100) return 'bg-green-500';
    if (progress >= 75) return 'bg-blue-500';
    if (progress >= 50) return 'bg-yellow-500';
    return 'bg-orange-500';
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center text-gray-500">
        Cargando tu progreso...
      </div>
    );
  }

  if (!hasCourses) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-600 p-10 text-center">
        <Target className="w-12 h-12 text-orange-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Sin cursos activos aún</h3>
        <p className="text-gray-500 dark:text-gray-400">Cuando te inscribas en tus primeros cursos verás aquí tus métricas y progreso detallado.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0 }}
          className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 dark:from-orange-500/20 dark:to-orange-600/10 rounded-lg p-6 border border-orange-200 dark:border-orange-800"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Progreso Promedio</p>
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">{totalStats.averageProgress}%</p>
            </div>
            <TrendingUp className="w-10 h-10 text-orange-500/30" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 dark:from-blue-500/20 dark:to-blue-600/10 rounded-lg p-6 border border-blue-200 dark:border-blue-800"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Cursos Activos</p>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{totalStats.completedCourses}/{totalStats.totalCourses}</p>
            </div>
            <BookOpen className="w-10 h-10 text-blue-500/30" />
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
              <p className="text-sm text-gray-600 dark:text-gray-400">Lecciones Completadas</p>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">{totalStats.lessonsCompleted}/{totalStats.lessonsTotal}</p>
            </div>
            <CheckCircle2 className="w-10 h-10 text-green-500/30" />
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
              <p className="text-sm text-gray-600 dark:text-gray-400">Horas de Aprendizaje</p>
              <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">{totalStats.totalHours.toFixed(1)}h</p>
            </div>
            <Zap className="w-10 h-10 text-purple-500/30" />
          </div>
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
                <p className="text-sm text-gray-500 dark:text-gray-400">{course.instructor}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(course.difficulty)}`}>
                {course.difficulty.charAt(0).toUpperCase() + course.difficulty.slice(1)}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Progreso General</span>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">{course.progress}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${course.progress}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className={`h-full ${getProgressColor(course.progress)}`}
                />
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Lecciones</p>
                <p className="font-semibold text-gray-900 dark:text-white">{course.lessonsCompleted}/{course.lessonsTotal}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Horas Invertidas</p>
                <p className="font-semibold text-gray-900 dark:text-white">{course.hoursSpent}h</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Tiempo Promedio</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {(course.hoursSpent / course.lessonsCompleted).toFixed(1)}h/lec
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Fecha Estimada</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {new Date(course.estimatedCompletion).toLocaleDateString('es-MX', { month: 'short', day: 'numeric' })}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
