import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Star, TrendingUp } from 'lucide-react';
import { coursesService, CourseWithInstructor } from '../../../services/mock/courses.service';
import { useAuth } from '../../../contexts/AuthContext';

interface MyCoursesProps {
  onCourseSelect?: (courseId: number) => void;
}

export const MyCourses: React.FC<MyCoursesProps> = ({ onCourseSelect }) => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<CourseWithInstructor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // En un escenario real, obtendríamos el instructorId del usuario autenticado
    const instructorId = 1; // Mock instructor ID
    
    coursesService.getByInstructor(instructorId).then((data) => {
      setCourses(data);
      setLoading(false);
    });
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#E05A2A]"></div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {courses.map((course, index) => (
        <motion.div
          key={course.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          onClick={() => onCourseSelect?.(course.id)}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
        >
          {/* Course Image */}
          <div className="h-40 bg-gradient-to-br from-[#E05A2A] to-[#FFD700] flex items-center justify-center">
            <span className="text-white text-4xl font-bold opacity-50">
              {course.title.charAt(0)}
            </span>
          </div>

          {/* Course Info */}
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              {course.title}
            </h3>
            
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
              {course.description}
            </p>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="flex items-center justify-center space-x-1 text-gray-900 dark:text-white">
                  <Users className="w-4 h-4" />
                  <span className="font-bold">{course.enrolledStudents || 0}</span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Alumnos</p>
              </div>
              
              <div className="text-center">
                <div className="flex items-center justify-center space-x-1 text-gray-900 dark:text-white">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span className="font-bold">{course.rating}</span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Rating</p>
              </div>
              
              <div className="text-center">
                <div className="flex items-center justify-center space-x-1 text-gray-900 dark:text-white">
                  <TrendingUp className="w-4 h-4 text-green-500" />
                  <span className="font-bold">{course.duration}h</span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Horas</p>
              </div>
            </div>

            {/* Status Badge */}
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200">
                Activo
              </span>
            </div>
          </div>
        </motion.div>
      ))}

      {courses.length === 0 && (
        <div className="col-span-full text-center py-12 text-gray-500 dark:text-gray-400">
          <p>No tienes cursos asignados actualmente</p>
        </div>
      )}
    </div>
  );
};
