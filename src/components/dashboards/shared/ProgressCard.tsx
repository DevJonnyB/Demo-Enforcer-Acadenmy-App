// ===============================================
// ENFORCER ACADEMY - ProgressCard.tsx (versión final corregida)
// ===============================================
import React from "react";
import { motion } from "framer-motion";
import {
  Play,
  CheckCircle,
  Clock,
  User,
  BookOpen,
  Star,
} from "lucide-react";

interface Course {
  id: number;
  title: string;
  instructor: string;
  progress: number;
  image: string;
  nextLesson: string;
  totalLessons: number;
  completedLessons: number;
  lastAccessed: string;
  estimatedCompletion: string;
  rating?: number;
  category?: string;
  difficulty?: string;
  duration?: string;
  studyTime?: number;
}

interface ProgressCardProps {
  course: Course;
  index: number;
  onContinue: () => void;
}

const ProgressCard: React.FC<ProgressCardProps> = ({
  course,
  index,
  onContinue,
}) => {
  const getDifficultyColor = (difficulty: string = "Básico") => {
    switch (difficulty.toLowerCase()) {
      case "avanzado":
        return "bg-red-100 text-red-800 border-red-200";
      case "intermedio":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default:
        return "bg-green-100 text-green-800 border-green-200";
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress === 100) return "from-green-500 to-emerald-500";
    if (progress >= 75) return "from-blue-500 to-cyan-500";
    if (progress >= 50) return "from-[#E05A2A] to-orange-500";
    return "from-yellow-500 to-amber-500";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: index * 0.1,
        type: "spring",
        stiffness: 200,
        damping: 20,
      }}
      whileHover={{
        scale: 1.02,
        y: -8,
        transition: { duration: 0.2 },
      }}
      className="bg-white dark:bg-[#141414] rounded-xl md:rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 dark:border-gray-800 group"
    >
      {/* Imagen del curso */}
      <div className="relative h-32 md:h-40 overflow-hidden">
        <motion.img
          src={course.image}
          alt={course.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          whileHover={{ scale: 1.05 }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Porcentaje de progreso */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: index * 0.1 + 0.3 }}
          className="absolute top-3 md:top-4 right-3 md:right-4"
        >
          <div
            className={`px-2 md:px-3 py-1 rounded-full text-xs md:text-sm font-bold shadow-lg ${
              course.progress === 100
                ? "bg-green-500 text-white"
                : "bg-white/90 text-gray-900"
            }`}
          >
            {course.progress}%
          </div>
        </motion.div>

        {/* Categoría y Dificultad */}
        <div className="absolute top-3 md:top-4 left-3 md:left-4 space-y-2">
          {course.category && (
            <motion.span
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 + 0.4 }}
              className="px-2 md:px-3 py-1 bg-[#E05A2A] text-white rounded-full text-xs font-semibold"
            >
              {course.category}
            </motion.span>
          )}
          {course.difficulty && (
            <motion.span
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 + 0.5 }}
              className={`px-2 md:px-3 py-1 rounded-full text-xs font-semibold border ${getDifficultyColor(
                course.difficulty
              )}`}
            >
              {course.difficulty}
            </motion.span>
          )}
        </div>

        {/* Título */}
        <div className="absolute bottom-3 md:bottom-4 left-3 md:left-4 right-3 md:right-4">
          <motion.h3
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 + 0.2 }}
            className="text-white font-bold text-base md:text-lg leading-tight line-clamp-2"
          >
            {course.title}
          </motion.h3>
        </div>
      </div>

      {/* Contenido */}
      <div className="p-4 md:p-6">
        {/* Instructor y Rating */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: index * 0.1 + 0.5 }}
          className="flex items-center justify-between mb-4"
        >
          <div className="flex items-center space-x-2 flex-1 min-w-0">
            <User className="w-3 h-3 md:w-4 md:h-4 text-gray-400" />
            <p className="text-xs md:text-sm text-gray-600 dark:text-gray-300 font-medium truncate">
              {course.instructor}
            </p>
          </div>
          {course.rating && (
            <div className="flex items-center space-x-1">
              <Star className="w-3 h-3 md:w-4 md:h-4 text-yellow-500 fill-current" />
              <span className="text-xs md:text-sm font-medium text-gray-700 dark:text-gray-300">
                {course.rating}
              </span>
            </div>
          )}
        </motion.div>

        {/* Estadísticas */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="text-center p-2 md:p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="text-sm md:text-base font-bold text-blue-600 dark:text-blue-400">
              {course.studyTime || 0}h
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              Estudiadas
            </div>
          </div>
          <div className="text-center p-2 md:p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="text-sm md:text-base font-bold text-green-600 dark:text-green-400">
              {course.completedLessons}/{course.totalLessons}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              Lecciones
            </div>
          </div>
        </div>

        {/* Barra de Progreso */}
        <div className="mb-4 md:mb-6">
          <div className="flex justify-between items-center mb-2 md:mb-3">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Progreso del Curso
            </span>
            <span className="text-sm font-bold text-[#E05A2A]">
              {course.progress}%
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 md:h-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${course.progress}%` }}
              transition={{
                delay: index * 0.1 + 0.8,
                duration: 1.2,
                ease: "easeOut",
              }}
              className={`bg-gradient-to-r ${getProgressColor(
                course.progress
              )} h-full rounded-full relative`}
            >
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12"
                initial={{ x: "-100%" }}
                animate={{ x: "200%" }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: index * 0.1 + 2,
                  repeatDelay: 5,
                }}
              />
            </motion.div>
          </div>
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-2">
            <span>{course.estimatedCompletion}</span>
            <span>{course.duration || "4h"}</span>
          </div>
        </div>

        {/* Próxima lección */}
        <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-900/30 rounded-lg border border-gray-100 dark:border-gray-700">
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 md:w-8 md:h-8 bg-[#E05A2A]/10 rounded-lg flex items-center justify-center">
              <BookOpen className="w-3 h-3 md:w-4 md:h-4 text-[#E05A2A]" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-medium text-gray-500 uppercase mb-1">
                {course.progress === 100
                  ? "Curso Completado"
                  : "Siguiente Lección"}
              </p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-200 line-clamp-2">
                {course.nextLesson}
              </p>
            </div>
          </div>
        </div>

        {/* Botón principal */}
        <motion.button
          onClick={onContinue}
          whileHover={{
            scale: 1.02,
            boxShadow: "0 10px 25px rgba(224, 90, 42, 0.15)",
          }}
          whileTap={{ scale: 0.98 }}
          className="w-full flex items-center justify-center space-x-2 py-3 bg-gradient-to-r from-[#E05A2A] to-orange-500 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all"
        >
          {course.progress === 100 ? (
            <>
              <CheckCircle className="w-5 h-5" />
              <span>Revisar Curso</span>
            </>
          ) : (
            <>
              <Play className="w-5 h-5" />
              <span>Continuar Aprendiendo</span>
            </>
          )}
        </motion.button>

        {/* Último acceso */}
        <div className="mt-3 flex items-center justify-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
          <Clock className="w-3 h-3" />
          <span>
            Último acceso:{" "}
            {new Date(course.lastAccessed).toLocaleDateString("es-MX")}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default ProgressCard;
