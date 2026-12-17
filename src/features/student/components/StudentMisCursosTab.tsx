import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, Play, CheckCircle, Clock, AlertCircle, Search, Filter, Download, Plus
} from 'lucide-react';
import { coursesData } from '../../../data/coursesData';
import { useAuth } from '../../../contexts/AuthContext';
import { useCourses } from '../../../contexts/CoursesContext';
import { CourseCreationPanel } from '../../instructor/components/CourseCreationPanel';

interface StudentCourse {
  id: number;
  title: string;
  image: string;
  instructorId: number;
  progress: number;
  status: 'en_progreso' | 'completado' | 'pausado';
  lessonsCompleted: number;
  lessonsTotal: number;
  nextLesson: string;
  estimatedCompletion: string;
  certificate?: boolean;
}

interface CourseFilters {
  search: string;
  status: 'todos' | 'en_progreso' | 'completado' | 'pausado';
}

export const StudentMisCursosTab: React.FC = () => {
  const { user } = useAuth();
  const { createCourse } = useCourses();
  const [filters, setFilters] = useState<CourseFilters>({
    search: '',
    status: 'todos'
  });
  const [showCreateModal, setShowCreateModal] = useState(false);

  const userId = useMemo(() => parseInt(user?.user_metadata?.id || '0', 10), [user?.user_metadata?.id]);

  const STUDENT_COURSES: StudentCourse[] = useMemo(() => {
    return coursesData.slice(0, 5).map((course) => {
      const lessonsTotal = Math.floor(Math.random() * 15) + 8;
      const lessonsCompleted = Math.floor(Math.random() * lessonsTotal);
      const progress = Math.round((lessonsCompleted / lessonsTotal) * 100);

      return {
        id: course.id,
        title: course.title,
        image: course.image,
        instructorId: course.instructorId,
        progress,
        status: progress === 100 ? 'completado' : progress < 20 ? 'pausado' : 'en_progreso',
        lessonsCompleted,
        lessonsTotal,
        nextLesson: `Lección ${lessonsCompleted + 1}`,
        estimatedCompletion: new Date(Date.now() + Math.random() * 60 * 24 * 60 * 60 * 1000).toLocaleDateString('es-MX'),
        certificate: progress === 100
      };
    });
  }, []);

  const filteredCourses = useMemo(() => {
    let result = [...STUDENT_COURSES];

    if (filters.search) {
      result = result.filter(c =>
        c.title.toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    if (filters.status !== 'todos') {
      result = result.filter(c => c.status === filters.status);
    }

    return result;
  }, [filters]);

  const stats = useMemo(() => ({
    total: STUDENT_COURSES.length,
    activos: STUDENT_COURSES.filter(c => c.status === 'en_progreso').length,
    completados: STUDENT_COURSES.filter(c => c.status === 'completado').length,
    progresoPromedio: Math.round(STUDENT_COURSES.reduce((acc, c) => acc + c.progress, 0) / STUDENT_COURSES.length)
  }), []);

  const handleCreateCourse = (courseData: Partial<any>) => {
    // Guardar curso como borrador automáticamente
    createCourse({
      ...courseData,
      instructorId: userId,
      published: false, // Siempre guardar como borrador
    });
    setShowCreateModal(false);
  };

  const getStatusConfig = (status: string) => {
    const config = {
      en_progreso: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-400', label: 'En Progreso', icon: Play },
      completado: { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', label: 'Completado', icon: CheckCircle },
      pausado: { bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-700 dark:text-gray-400', label: 'Pausado', icon: Clock }
    };
    return config[status as keyof typeof config] || config.en_progreso;
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Mis Cursos</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Continúa aprendiendo con tus cursos inscritos</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition"
        >
          <Plus className="w-5 h-5" />
          Crear curso
        </motion.button>
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: BookOpen, label: 'Cursos Inscritos', value: stats.total, color: 'bg-blue-100 dark:bg-blue-900/30' },
          { icon: Play, label: 'En Progreso', value: stats.activos, color: 'bg-yellow-100 dark:bg-yellow-900/30' },
          { icon: CheckCircle, label: 'Completados', value: stats.completados, color: 'bg-green-100 dark:bg-green-900/30' },
          { icon: TrendingUp, label: 'Progreso Promedio', value: `${stats.progresoPromedio}%`, color: 'bg-purple-100 dark:bg-purple-900/30' }
        ].map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className={`${stat.color} rounded-lg p-4 border border-gray-200 dark:border-gray-700`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stat.value}</p>
              </div>
              <stat.icon className="w-8 h-8 text-gray-400 dark:text-gray-600" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* FILTERS */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por título o instructor..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E05A2A]"
              />
            </div>
          </div>
        </div>

        {/* Status Filter */}
        <div className="flex items-center space-x-2 flex-wrap">
          <Filter className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          {['todos', 'en_progreso', 'completado', 'pausado'].map((status) => (
            <motion.button
              key={status}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setFilters({ ...filters, status: status as any })}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition ${
                filters.status === status
                  ? 'bg-[#E05A2A] text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {status === 'en_progreso' ? 'En Progreso' : status.charAt(0).toUpperCase() + status.slice(1)}
            </motion.button>
          ))}
        </div>
      </div>

      {/* COURSES GRID */}
      {filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredCourses.map((course, idx) => {
            const statusConfig = getStatusConfig(course.status);
            const StatusIcon = statusConfig.icon;

            return (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow"
              >
                <div className="flex flex-col md:flex-row">
                  {/* Image */}
                  <div className="relative w-full md:w-1/3 h-48 md:h-auto overflow-hidden bg-gray-200 dark:bg-gray-700 group">
                    <img
                      src={course.image}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="p-3 bg-white/90 text-[#E05A2A] rounded-full hover:bg-white transition"
                        title="Continuar estudiando"
                      >
                        <Play className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 p-4 md:p-6 flex flex-col justify-between">
                    {/* Title & Status */}
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-bold text-gray-900 dark:text-white text-lg line-clamp-2">{course.title}</h3>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap flex items-center space-x-1 ${statusConfig.bg} ${statusConfig.text}`}>
                          <StatusIcon className="w-3 h-3" />
                          <span>{statusConfig.label}</span>
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{course.instructorId}</p>

                      {/* Progress */}
                      <div className="mb-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs text-gray-600 dark:text-gray-400">Progreso</span>
                          <span className="text-xs font-semibold text-gray-900 dark:text-white">{course.progress}%</span>
                        </div>
                        <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${course.progress}%` }}
                            transition={{ duration: 1, ease: 'easeOut' }}
                            className="h-full bg-gradient-to-r from-[#E05A2A] to-[#FFD700] rounded-full"
                          />
                        </div>
                      </div>

                      {/* Lessons */}
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                        {course.lessonsCompleted} de {course.lessonsTotal} lecciones completadas
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="space-y-2">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full px-4 py-2 bg-[#E05A2A] text-white rounded-lg hover:bg-[#E05A2A]/90 transition font-medium flex items-center justify-center space-x-2"
                      >
                        <Play className="w-4 h-4" />
                        <span>{course.progress === 100 ? 'Revisar' : 'Continuar'}</span>
                      </motion.button>

                      {course.certificate && (
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="w-full px-4 py-2 border border-[#E05A2A] text-[#E05A2A] dark:text-[#FFD700] dark:border-[#FFD700] rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/20 transition font-medium flex items-center justify-center space-x-2"
                        >
                          <Download className="w-4 h-4" />
                          <span>Descargar Certificado</span>
                        </motion.button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-64 text-center bg-white dark:bg-gray-800 rounded-lg">
          <AlertCircle className="w-16 h-16 text-gray-400 dark:text-gray-600 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No hay cursos</h3>
          <p className="text-gray-600 dark:text-gray-400">Intenta cambiar los filtros de búsqueda</p>
        </div>
      )}

      {/* Create Course Modal - Guarda automáticamente como borrador */}
      <AnimatePresence>
        {showCreateModal && (
          <CourseCreationPanel
            onClose={() => setShowCreateModal(false)}
            onSave={handleCreateCourse}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

// Fallback imports
const TrendingUp = BookOpen;
