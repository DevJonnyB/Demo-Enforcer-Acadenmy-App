import React from 'react';
import { motion } from 'framer-motion';
import { Star, Users, DollarSign, CreditCard as Edit, Eye, BarChart3, Clock, BookOpen, TrendingUp } from 'lucide-react';
import AnimatedCounter from './AnimatedCounter';

interface Course {
  id: number;
  title: string;
  students: number;
  rating: number;
  revenue: number;
  status: string;
  lastUpdated: string;
  modules: number;
  lessons: number;
  completionRate: number;
  image: string;
  category?: string;
}

interface CourseManagementCardProps {
  course: Course;
  index: number;
  onEdit: () => void;
  onView: () => void;
}

const CourseManagementCard: React.FC<CourseManagementCardProps> = ({
  course,
  index,
  onEdit,
  onView
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        delay: index * 0.1,
        type: "spring",
        stiffness: 200,
        damping: 20
      }}
      whileHover={{ 
        scale: 1.02, 
        y: -8,
        transition: { duration: 0.2 }
      }}
      className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 group"
    >
      {/* Course Header */}
      <div className="relative h-48 overflow-hidden">
        <motion.img
          src={course.image}
          alt={course.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        
        {/* Status Badge */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: index * 0.1 + 0.3 }}
          className="absolute top-4 right-4"
        >
          <span className={`px-3 py-1 rounded-full text-xs font-bold shadow-lg ${
            course.status === 'Publicado' 
              ? 'bg-green-500 text-white'
              : 'bg-yellow-500 text-white'
          }`}>
            {course.status}
          </span>
        </motion.div>

        {/* Category Badge */}
        {course.category && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 + 0.4 }}
            className="absolute top-4 left-4"
          >
            <span className="px-3 py-1 bg-[#E05A2A] text-white rounded-full text-xs font-semibold">
              {course.category}
            </span>
          </motion.div>
        )}

        {/* Course Title */}
        <div className="absolute bottom-4 left-4 right-4">
          <motion.h3
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 + 0.2 }}
            className="text-white font-bold text-lg leading-tight line-clamp-2"
          >
            {course.title}
          </motion.h3>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-6">
        {/* Key Metrics Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: index * 0.1 + 0.5 }}
          className="grid grid-cols-2 gap-4 mb-6"
        >
          <div className="text-center p-3 bg-blue-50 rounded-xl border border-blue-100">
            <div className="flex items-center justify-center space-x-2 mb-1">
              <Users className="w-4 h-4 text-blue-600" />
              <span className="font-bold text-blue-600 text-lg">
                <AnimatedCounter value={course.students} />
              </span>
            </div>
            <div className="text-xs text-gray-600 font-medium">Estudiantes</div>
          </div>
          
          <div className="text-center p-3 bg-yellow-50 rounded-xl border border-yellow-100">
            <div className="flex items-center justify-center space-x-2 mb-1">
              <Star className="w-4 h-4 text-yellow-600 fill-current" />
              <span className="font-bold text-yellow-600 text-lg">
                <AnimatedCounter value={course.rating} decimals={1} />
              </span>
            </div>
            <div className="text-xs text-gray-600 font-medium">Calificación</div>
          </div>
        </motion.div>

        {/* Revenue Section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 + 0.6 }}
          className="mb-6 p-4 bg-green-50 rounded-xl border border-green-100"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <DollarSign className="w-5 h-5 text-green-600" />
              <span className="text-sm font-medium text-gray-700">Ingresos Generados</span>
            </div>
            <span className="font-bold text-green-600 text-lg">
              $<AnimatedCounter value={course.revenue} />
            </span>
          </div>
        </motion.div>

        {/* Course Details */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: index * 0.1 + 0.7 }}
          className="space-y-3 mb-6"
        >
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600 flex items-center space-x-2">
              <BookOpen className="w-4 h-4" />
              <span>Módulos:</span>
            </span>
            <span className="font-semibold text-gray-900">
              <AnimatedCounter value={course.modules} />
            </span>
          </div>
          
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600 flex items-center space-x-2">
              <Clock className="w-4 h-4" />
              <span>Lecciones:</span>
            </span>
            <span className="font-semibold text-gray-900">
              <AnimatedCounter value={course.lessons} />
            </span>
          </div>
          
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600 flex items-center space-x-2">
              <TrendingUp className="w-4 h-4" />
              <span>Finalización:</span>
            </span>
            <span className="font-semibold text-gray-900">
              <AnimatedCounter value={course.completionRate} suffix="%" />
            </span>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 + 0.8 }}
          className="flex space-x-3"
        >
          <motion.button
            whileHover={{ 
              scale: 1.02,
              boxShadow: "0 8px 20px rgba(224, 90, 42, 0.15)"
            }}
            whileTap={{ scale: 0.98 }}
            onClick={onEdit}
            className="flex-1 flex items-center justify-center space-x-2 py-3 bg-gradient-to-r from-[#E05A2A] to-orange-500 text-white rounded-xl font-semibold shadow-md hover:shadow-lg transition-all duration-300"
          >
            <Edit className="w-4 h-4" />
            <span>Editar</span>
          </motion.button>
          
          <motion.button
            whileHover={{ 
              scale: 1.02,
              backgroundColor: '#F3F4F6'
            }}
            whileTap={{ scale: 0.98 }}
            onClick={onView}
            className="flex items-center justify-center p-3 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 transition-all duration-300"
          >
            <Eye className="w-5 h-5" />
          </motion.button>
          
          <motion.button
            whileHover={{ 
              scale: 1.02,
              backgroundColor: '#F3F4F6'
            }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center justify-center p-3 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 transition-all duration-300"
          >
            <BarChart3 className="w-5 h-5" />
          </motion.button>
        </motion.div>

        {/* Last Updated */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: index * 0.1 + 0.9 }}
          className="mt-4 text-center"
        >
          <p className="text-xs text-gray-500 font-medium">
            Actualizado: {new Date(course.lastUpdated).toLocaleDateString('es-MX')}
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default CourseManagementCard;