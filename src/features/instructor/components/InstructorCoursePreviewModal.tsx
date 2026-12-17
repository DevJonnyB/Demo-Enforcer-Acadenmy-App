import React from 'react';
import { motion } from 'framer-motion';
import { X, Star, Users, Clock, Tag } from 'lucide-react';
import type { Course } from '../../../data/coursesData';

interface InstructorCoursePreviewModalProps {
  course: Course;
  onClose: () => void;
}

export const InstructorCoursePreviewModal: React.FC<InstructorCoursePreviewModalProps> = ({ course, onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ type: 'spring', stiffness: 210, damping: 24 }}
        className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-900"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full bg-black/50 p-2 text-white transition hover:bg-black/70"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="relative h-56 w-full overflow-hidden">
          <img src={course.image} alt={course.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute bottom-4 left-5 right-5 flex flex-col gap-2 text-white">
            <h2 className="text-2xl font-bold leading-tight md:text-3xl">{course.title}</h2>
            <div className="flex flex-wrap items-center gap-3 text-sm font-medium">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 backdrop-blur-sm">
                <Star className="h-4 w-4 text-yellow-300" />
                {course.rating.toFixed(1)}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 backdrop-blur-sm">
                <Users className="h-4 w-4" />
                {course.students} estudiantes
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 backdrop-blur-sm">
                <Clock className="h-4 w-4" />
                {course.duration}
              </span>
            </div>
          </div>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-[2fr,1fr]">
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Descripción</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                {course.description}
              </p>
            </div>

            {course.objectives?.length ? (
              <div>
                <h4 className="text-sm font-semibold uppercase tracking-wide text-orange-600 dark:text-orange-400">
                  Objetivos clave
                </h4>
                <ul className="mt-2 space-y-2 text-sm text-gray-600 dark:text-gray-300">
                  {course.objectives.slice(0, 4).map((objective, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="mt-1 h-2.5 w-2.5 flex-shrink-0 rounded-full bg-orange-500" />
                      <span>{objective}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700 dark:bg-gray-800">
              <h4 className="text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Información del curso
              </h4>
              <dl className="mt-3 space-y-3 text-sm text-gray-600 dark:text-gray-300">
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-gray-500 dark:text-gray-400">Nivel</dt>
                  <dd className="font-semibold text-gray-900 dark:text-white">{course.level}</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-gray-500 dark:text-gray-400">Categoría</dt>
                  <dd className="font-semibold text-gray-900 dark:text-white">{course.category}</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-gray-500 dark:text-gray-400">Precio actual</dt>
                  <dd className="font-semibold text-orange-600 dark:text-orange-400">{course.price}</dd>
                </div>
                {course.originalPrice ? (
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-gray-500 dark:text-gray-400">Precio lista</dt>
                    <dd className="text-sm text-gray-500 line-through dark:text-gray-500">{course.originalPrice}</dd>
                  </div>
                ) : null}
                {course.points ? (
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-gray-500 dark:text-gray-400">Puntos Enforcer</dt>
                    <dd className="font-semibold text-gray-900 dark:text-white">{course.points}</dd>
                  </div>
                ) : null}
              </dl>
            </div>

            {course.tags?.length ? (
              <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700 dark:bg-gray-800">
                <h4 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  <Tag className="h-4 w-4" />
                  Temáticas
                </h4>
                <div className="mt-3 flex flex-wrap gap-2">
                  {course.tags.slice(0, 6).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600 dark:bg-orange-500/10 dark:text-orange-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
