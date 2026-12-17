import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Clock, TrendingUp } from 'lucide-react';
import { enrollmentsService } from '../../../services/mock/enrollments.service';

interface LearningCourse {
  id: number;
  courseName: string;
  progress: number;
  nextSession: string;
  completedModules: number;
  totalModules: number;
}

export const MyLearning: React.FC = () => {
  const [courses, setCourses] = useState<LearningCourse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // En un escenario real, obtendríamos el studentId del usuario autenticado
    const studentId = 1;
    
    enrollmentsService.getByStudent(studentId).then((enrollments) => {
      const learningCourses = enrollments.map((enrollment) => ({
        id: enrollment.courseId,
        courseName: enrollment.courseName,
        progress: enrollment.progress,
        nextSession: enrollment.nextClass,
        completedModules: Math.floor((enrollment.progress / 100) * 8),
        totalModules: 8,
      }));
      setCourses(learningCourses);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-8">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#E05A2A]"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {courses.map((course, index) => (
        <motion.div
          key={course.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow"
        >
          {/* Course Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                {course.courseName}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {course.completedModules} de {course.totalModules} módulos completados
              </p>
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <TrendingUp className={`w-4 h-4 ${course.progress >= 70 ? 'text-green-500' : 'text-yellow-500'}`} />
              <span className="font-medium text-gray-900 dark:text-white">{course.progress}%</span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-4">
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-[#E05A2A] to-[#FFD700] h-3 rounded-full transition-all duration-500"
                style={{ width: `${course.progress}%` }}
              />
            </div>
          </div>

          {/* Next Session Info */}
          <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
            <Clock className="w-4 h-4" />
            <span>
              Próxima clase:{' '}
              {new Date(course.nextSession).toLocaleDateString('es-MX', {
                weekday: 'long',
                day: '2-digit',
                month: 'short',
              })}
            </span>
          </div>

          {/* Action Buttons */}
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 flex space-x-3">
            <button className="flex-1 px-4 py-2 bg-[#E05A2A] hover:bg-[#C04A1A] text-white rounded-lg font-medium transition-colors">
              Continuar Aprendiendo
            </button>
            <button className="px-4 py-2 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium transition-colors">
              <BookOpen className="w-5 h-5" />
            </button>
          </div>
        </motion.div>
      ))}

      {courses.length === 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center">
          <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-50" />
          <p className="text-gray-500 dark:text-gray-400">
            No estás inscrito en ningún curso actualmente
          </p>
          <button className="mt-4 px-6 py-2 bg-[#E05A2A] hover:bg-[#C04A1A] text-white rounded-lg font-medium transition-colors">
            Explorar Cursos
          </button>
        </div>
      )}
    </div>
  );
};
