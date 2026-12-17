import React from 'react';
import { motion } from 'framer-motion';
import { X, BarChart3, TrendingUp, Users, Clock, Star, CheckCircle } from 'lucide-react';
import type { Course } from '../../../data/coursesData';
import type { CoursePerformance } from '../data/coursePerformanceMock';

interface InstructorCoursePerformanceModalProps {
  course: Course;
  performance: CoursePerformance;
  onClose: () => void;
}

export const InstructorCoursePerformanceModal: React.FC<InstructorCoursePerformanceModalProps> = ({
  course,
  performance,
  onClose,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ type: 'spring', stiffness: 210, damping: 26 }}
        className="w-full max-w-3xl rounded-2xl bg-white shadow-2xl dark:bg-gray-900"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-4 border-b border-gray-200 p-6 dark:border-gray-800">
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
              <BarChart3 className="h-4 w-4" />
              Indicadores de desempeño
            </p>
            <h2 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">{course.title}</h2>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Datos generados con los avances declarados del grupo en los últimos 30 días.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full border border-gray-200 p-2 text-gray-500 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <section className="grid gap-4 border-b border-gray-200 p-6 dark:border-gray-800 sm:grid-cols-2">
          <div className="rounded-xl bg-gradient-to-br from-blue-500/10 to-blue-500/20 p-5 dark:from-blue-500/10 dark:to-blue-600/20">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-200">Progreso promedio</p>
            <p className="mt-3 text-3xl font-bold text-blue-700 dark:text-blue-200">{performance.averageProgress}%</p>
            <p className="mt-1 text-xs text-blue-700/80 dark:text-blue-200/70">Incluye autoestudio y sesiones síncronas.</p>
          </div>
          <div className="rounded-xl bg-gradient-to-br from-green-500/10 to-green-500/20 p-5 dark:from-green-500/10 dark:to-green-600/20">
            <p className="text-xs font-semibold uppercase tracking-wide text-green-700 dark:text-green-200">Tasa de finalización</p>
            <p className="mt-3 text-3xl font-bold text-green-700 dark:text-green-200">{performance.completionRate}%</p>
            <p className="mt-1 text-xs text-green-700/80 dark:text-green-200/70">Basado en entregables marcados como aprobados.</p>
          </div>
        </section>

        <section className="grid gap-4 border-b border-gray-200 p-6 dark:border-gray-800 sm:grid-cols-2 lg:grid-cols-3">
          <article className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Estudiantes activos</p>
            <div className="mt-2 flex items-center gap-3">
              <div className="rounded-full bg-orange-100 p-3 text-orange-600 dark:bg-orange-500/10 dark:text-orange-300">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-bold text-gray-900 dark:text-white">{performance.activeStudents}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">de {performance.students} inscritos</p>
              </div>
            </div>
          </article>

          <article className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Horas impartidas</p>
            <div className="mt-2 flex items-center gap-3">
              <div className="rounded-full bg-sky-100 p-3 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-bold text-gray-900 dark:text-white">{performance.hoursDelivered}h</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Sesiones registradas en la plataforma</p>
              </div>
            </div>
          </article>

          <article className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Calidad percibida</p>
            <div className="mt-2 flex items-center gap-3">
              <div className="rounded-full bg-yellow-100 p-3 text-yellow-600 dark:bg-yellow-500/10 dark:text-yellow-300">
                <Star className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-bold text-gray-900 dark:text-white">{performance.rating} ★</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{performance.reviews} reseñas</p>
              </div>
            </div>
          </article>
        </section>

        <section className="p-6">
          <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
            <TrendingUp className="h-4 w-4" />
            Highlights operativos
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-gray-600 dark:text-gray-300">
            <li className="flex items-start gap-3">
              <CheckCircle className="mt-1 h-4 w-4 text-green-500" />
              <span>Sesiones planificadas: {performance.sessionsHeld} bloques completados con evidencia subida.</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle className="mt-1 h-4 w-4 text-green-500" />
              <span>Índice de satisfacción promedio de {performance.rating} con {performance.reviews} retroalimentaciones verificadas.</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle className="mt-1 h-4 w-4 text-green-500" />
              <span>Progreso promedio del {performance.averageProgress}%: sugerimos reforzar con cápsulas asincrónicas para elevar completitud.</span>
            </li>
          </ul>
        </section>
      </motion.div>
    </motion.div>
  );
};
