// ================================================
// ENFORCER ACADEMY - InstructorCatalogoTab.tsx
// Catálogo de cursos para instructores
// Los instructores pueden ver todos los cursos pero solo editar los suyos
// ================================================

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Edit2,
  Eye,
  BookOpen,
  Users,
  Star,
  Clock,
  Award,
  Tag,
  TrendingUp,
  Lock,
  X,
  Trash2,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { instructorsData } from '../../../data/instructorsData';
import { useAuth } from '../../../contexts/AuthContext';
import { useCourses } from '../../../contexts/CoursesContext';
import { CourseEditModal } from '../../../components/CourseEditModal';
import { CourseCreationPanel } from './CourseCreationPanel';

// ====================================================================
// INTERFACES
// ====================================================================

interface Course {
  id: number;
  title: string;
  description?: string;
  image: string;
  price?: string;
  rating: number;
  students: number;
  level: 'Básico' | 'Intermedio' | 'Avanzado';
  category: string;
  duration: string;
  instructorId: number;
  publicado?: boolean;
}

// ====================================================================
// COMPONENTE PRINCIPAL
// ====================================================================

const InstructorCatalogoTab: React.FC = () => {
  const { user } = useAuth();
  const { courses, updateCourse, createCourse, deleteCourse } = useCourses();
  const instructorId = useMemo(() => parseInt(user?.user_metadata?.id || '0', 10), [user?.user_metadata?.id]);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('todas');
  const [filterLevel, setFilterLevel] = useState<string>('todos');
  const [filterMyCourses, setFilterMyCourses] = useState<'todos' | 'mis-cursos' | 'otros'>(
    'todos'
  );
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // Obtener categorías únicas
  const categories = useMemo(() => {
    const cats = new Set(courses.map((c) => c.category));
    return ['todas', ...Array.from(cats)];
  }, [courses]);

  // Verificar si el instructor puede editar un curso
  const canEditCourse = (course: Course) => {
    return course.instructorId === instructorId;
  };

  // Filtrado
  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchesSearch =
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        filterCategory === 'todas' || course.category === filterCategory;
      const matchesLevel = filterLevel === 'todos' || course.level === filterLevel;
      const matchesMyCourses =
        filterMyCourses === 'todos' ||
        (filterMyCourses === 'mis-cursos' && course.instructorId === instructorId) ||
        (filterMyCourses === 'otros' && course.instructorId !== instructorId);
      return matchesSearch && matchesCategory && matchesLevel && matchesMyCourses;
    });
  }, [courses, searchTerm, filterCategory, filterLevel, filterMyCourses, instructorId]);

  // Stats
  const stats = useMemo(() => {
    const myCourses = courses.filter((c) => c.instructorId === instructorId);
    return {
      total: courses.length,
      misCursos: myCourses.length,
      otrosCursos: courses.length - myCourses.length,
      misEstudiantes: myCourses.reduce((sum, c) => sum + c.students, 0),
      totalEstudiantes: courses.reduce((sum, c) => sum + c.students, 0),
    };
  }, [courses, instructorId]);

  const handlePreview = (course: Course) => {
    setSelectedCourse(course);
    setShowPreview(true);
  };

  const handleEdit = (course: Course) => {
    if (canEditCourse(course)) {
      setSelectedCourse(course);
      setShowEditModal(true);
    } else {
      alert('No tienes permisos para editar este curso.\nSolo puedes editar cursos asignados a ti.');
    }
  };

  const handleSaveEdit = (updates: Partial<Course>) => {
    if (selectedCourse) {
      updateCourse(selectedCourse.id, updates);
      setShowEditModal(false);
      setSelectedCourse(null);
    }
  };

  const handleCreateCourse = (courseData: Partial<Course>) => {
    createCourse({
      ...courseData,
      instructorId: instructorId,
    });
    setShowCreateModal(false);
  };

  const handleTogglePublish = (id: number) => {
    const course = courses.find((c) => c.id === id);
    if (course && canEditCourse(course)) {
      updateCourse(id, { published: !course.published });
    } else {
      alert('Solo puedes publicar/despublicar tus propios cursos.');
    }
  };

  const handleDeleteCourse = (id: number) => {
    const course = courses.find((c) => c.id === id);
    if (!course) return;
    
    if (!canEditCourse(course)) {
      alert('Solo puedes eliminar tus propios cursos.');
      return;
    }
    
    if (window.confirm(`¿Estás seguro de eliminar "${course.title}"?\n\nEsta acción no se puede deshacer.`)) {
      deleteCourse(id);
    }
  };

  const getInstructor = (instructorId: number) => {
    return instructorsData.find((i) => i.id === instructorId);
  };

  const getLevelLabel = (level: string) => {
    switch (level) {
      case 'beginner':
        return 'Principiante';
      case 'intermediate':
        return 'Intermedio';
      case 'advanced':
        return 'Avanzado';
      default:
        return level;
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'beginner':
        return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'intermediate':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'advanced':
        return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400';
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 dark:from-blue-500/20 dark:to-blue-600/10 rounded-xl p-6 border border-blue-200 dark:border-blue-800"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Total Catálogo
              </p>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                {stats.total}
              </p>
            </div>
            <BookOpen className="w-12 h-12 text-blue-500 opacity-20" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 dark:from-orange-500/20 dark:to-orange-600/10 rounded-xl p-6 border border-orange-200 dark:border-orange-800"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Mis Cursos
              </p>
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                {stats.misCursos}
              </p>
            </div>
            <Award className="w-12 h-12 text-orange-500 opacity-20" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-gray-500/10 to-gray-600/5 dark:from-gray-500/20 dark:to-gray-600/10 rounded-xl p-6 border border-gray-200 dark:border-gray-800"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Otros Cursos
              </p>
              <p className="text-3xl font-bold text-gray-600 dark:text-gray-400">
                {stats.otrosCursos}
              </p>
            </div>
            <Lock className="w-12 h-12 text-gray-500 opacity-20" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 dark:from-purple-500/20 dark:to-purple-600/10 rounded-xl p-6 border border-purple-200 dark:border-purple-800"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Mis Estudiantes
              </p>
              <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                {stats.misEstudiantes}
              </p>
            </div>
            <Users className="w-12 h-12 text-purple-500 opacity-20" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-green-500/10 to-green-600/5 dark:from-green-500/20 dark:to-green-600/10 rounded-xl p-6 border border-green-200 dark:border-green-800"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Total Estudiantes
              </p>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                {stats.totalEstudiantes}
              </p>
            </div>
            <TrendingUp className="w-12 h-12 text-green-500 opacity-20" />
          </div>
        </motion.div>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <Award className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
              Catálogo Completo
            </h3>
            <p className="text-sm text-blue-700 dark:text-blue-300">
              Puedes ver todos los cursos del catálogo. Solo podrás editar los cursos asignados a ti ({stats.misCursos} cursos).
            </p>
          </div>
        </div>
      </div>

      {/* Filters + Actions */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border dark:border-gray-700">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar cursos en el catálogo..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
            />
          </div>

          {/* Filters */}
          <select
            value={filterMyCourses}
            onChange={(e) =>
              setFilterMyCourses(e.target.value as typeof filterMyCourses)
            }
            className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition font-semibold"
          >
            <option value="todos">Todos los Cursos</option>
            <option value="mis-cursos">Mis Cursos</option>
            <option value="otros">Otros Cursos</option>
          </select>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'todas' ? 'Todas las Categorías' : cat}
              </option>
            ))}
          </select>

          <select
            value={filterLevel}
            onChange={(e) => setFilterLevel(e.target.value)}
            className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
          >
            <option value="todos">Todos los Niveles</option>
            <option value="beginner">Principiante</option>
            <option value="intermediate">Intermedio</option>
            <option value="advanced">Avanzado</option>
          </select>

          {/* View Toggle */}
          <div className="flex gap-2 bg-gray-100 dark:bg-gray-700 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-4 py-2 rounded-lg transition ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-gray-800 text-[#E05A2A] shadow-sm'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              Grid
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-4 py-2 rounded-lg transition ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-gray-800 text-[#E05A2A] shadow-sm'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              Lista
            </button>
          </div>
        </div>
      </div>

      {/* Courses Display */}
      <AnimatePresence mode="wait">
        {viewMode === 'grid' ? (
          /* Grid View */
          <motion.div
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {filteredCourses.map((course) => {
              const instructor = getInstructor(course.instructorId);
              const isMyCourseProp = canEditCourse(course);
              return (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ y: -8 }}
                  className={`bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden border group ${
                    isMyCourseProp
                      ? 'border-orange-200 dark:border-orange-800'
                      : 'dark:border-gray-700'
                  }`}
                >
                  {/* Image */}
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={course.image}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://via.placeholder.com/400x300?text=Curso';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    
                    {/* My Course Badge */}
                    {isMyCourseProp && (
                      <div className="absolute top-3 left-3">
                        <span className="px-3 py-1 rounded-full text-xs font-bold shadow-lg bg-orange-500 text-white flex items-center gap-1">
                          <Award className="w-3 h-3" />
                          Mi Curso
                        </span>
                      </div>
                    )}

                    {/* Status Badge */}
                    <div className="absolute top-3 right-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold shadow-lg ${
                          course.published
                            ? 'bg-green-500 text-white'
                            : 'bg-yellow-500 text-white'
                        }`}
                      >
                        {course.published ? 'Publicado' : 'Borrador'}
                      </span>
                    </div>

                    {/* Quick Stats */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-sm">
                      <div className="flex items-center gap-2">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-semibold">{course.rating}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        <span>{course.students}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        <span className="text-xs">{course.duration}</span>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 space-y-3">
                    <div>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${getLevelColor(
                          course.level
                        )}`}
                      >
                        {getLevelLabel(course.level)}
                      </span>
                    </div>

                    <h3 className="font-bold text-lg text-gray-900 dark:text-white line-clamp-2 min-h-[3.5rem]">
                      {course.title}
                    </h3>

                    {instructor && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Por {instructor.name}
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t dark:border-gray-700">
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Precio
                        </p>
                        <p className="text-xl font-bold text-[#E05A2A]">
                          {typeof course.price === 'number' ? `$${course.price.toLocaleString()}` : course.price || 'N/A'}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handlePreview(course)}
                          className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition"
                          title="Vista Previa"
                        >
                          <Eye className="w-4 h-4" />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleEdit(course)}
                          className={`p-2 rounded-lg transition ${
                            isMyCourseProp
                              ? 'text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20'
                              : 'text-gray-400 cursor-not-allowed'
                          }`}
                          title={isMyCourseProp ? 'Editar Curso' : 'Solo puedes editar tus cursos'}
                          disabled={!isMyCourseProp}
                        >
                          {isMyCourseProp ? (
                            <Edit2 className="w-4 h-4" />
                          ) : (
                            <Lock className="w-4 h-4" />
                          )}
                        </motion.button>
                        {isMyCourseProp && (
                          <>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleTogglePublish(course.id)}
                              className={`p-2 rounded-lg transition ${
                                course.published
                                  ? 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20'
                                  : 'text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                              }`}
                              title={course.published ? 'Despublicar' : 'Publicar'}
                            >
                              {course.published ? (
                                <ToggleRight className="w-4 h-4" />
                              ) : (
                                <ToggleLeft className="w-4 h-4" />
                              )}
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleDeleteCourse(course.id)}
                              className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                              title="Eliminar"
                            >
                              <Trash2 className="w-4 h-4" />
                            </motion.button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        ) : (
          /* List View */
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700 border-b dark:border-gray-600">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                      Curso
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                      Instructor
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                      Estadísticas
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                      Precio
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredCourses.map((course) => {
                    const instructor = getInstructor(course.instructorId);
                    const isMyCourseProp = canEditCourse(course);
                    return (
                      <tr
                        key={course.id}
                        className={`hover:bg-gray-50 dark:hover:bg-gray-700/50 transition ${
                          isMyCourseProp ? 'bg-orange-50/30 dark:bg-orange-900/5' : ''
                        }`}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <img
                              src={course.image}
                              alt={course.title}
                              className="w-16 h-16 rounded-lg object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src =
                                  'https://via.placeholder.com/64x64?text=Curso';
                              }}
                            />
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-semibold text-gray-900 dark:text-white">
                                  {course.title}
                                </p>
                                {isMyCourseProp && (
                                  <Award className="w-4 h-4 text-orange-500" />
                                )}
                              </div>
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                {course.category}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-gray-900 dark:text-white">
                            {instructor?.name || 'N/A'}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {instructor?.title}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-sm">
                              <Star className="w-4 h-4 text-yellow-500" />
                              <span className="text-gray-900 dark:text-white">
                                {course.rating}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Users className="w-4 h-4 text-blue-500" />
                              <span className="text-gray-900 dark:text-white">
                                {course.students}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-lg font-bold text-[#E05A2A]">
                            {typeof course.price === 'number' ? `$${course.price.toLocaleString()}` : course.price || 'N/A'}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              course.published
                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                            }`}
                          >
                            {course.published ? 'Publicado' : 'Borrador'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handlePreview(course)}
                              className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition"
                              title="Vista Previa"
                            >
                              <Eye className="w-4 h-4" />
                            </motion.button>
                            <motion.button
                              whileHover={isMyCourseProp ? { scale: 1.1 } : {}}
                              whileTap={isMyCourseProp ? { scale: 0.9 } : {}}
                              onClick={() => handleEdit(course)}
                              className={`p-2 rounded-lg transition ${
                                isMyCourseProp
                                  ? 'text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20'
                                  : 'text-gray-400 cursor-not-allowed'
                              }`}
                              title={isMyCourseProp ? 'Editar Curso' : 'Solo puedes editar tus cursos'}
                              disabled={!isMyCourseProp}
                            >
                              {isMyCourseProp ? (
                                <Edit2 className="w-4 h-4" />
                              ) : (
                                <Lock className="w-4 h-4" />
                              )}
                            </motion.button>
                            {isMyCourseProp && (
                              <>
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={() => handleTogglePublish(course.id)}
                                  className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition"
                                  title={course.published ? 'Despublicar' : 'Publicar'}
                                >
                                  {course.published ? (
                                    <ToggleRight className="w-4 h-4" />
                                  ) : (
                                    <ToggleLeft className="w-4 h-4" />
                                  )}
                                </motion.button>
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={() => handleDeleteCourse(course.id)}
                                  className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                                  title="Eliminar"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </motion.button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {filteredCourses.length === 0 && (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl">
          <BookOpen className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            No se encontraron cursos
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Intenta ajustar los filtros de búsqueda
          </p>
        </div>
      )}

      {/* Preview Modal */}
      <AnimatePresence>
        {showPreview && selectedCourse && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-45 p-4 backdrop-blur-sm"
            onClick={() => setShowPreview(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white dark:bg-gray-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="relative h-64 overflow-hidden">
                <img
                  src={selectedCourse.image}
                  alt={selectedCourse.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <button
                  onClick={() => setShowPreview(false)}
                  className="absolute top-4 right-4 p-2 bg-white/10 backdrop-blur-sm rounded-full hover:bg-white/20 transition"
                >
                  <X className="w-6 h-6 text-white" />
                </button>
                <div className="absolute bottom-4 left-6 text-white">
                  <div className="flex items-center gap-2 mb-2">
                    <h2 className="text-3xl font-bold">
                      {selectedCourse.title}
                    </h2>
                    {canEditCourse(selectedCourse) && (
                      <span className="px-3 py-1 bg-orange-500 rounded-full text-xs font-bold flex items-center gap-1">
                        <Award className="w-3 h-3" />
                        Mi Curso
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                      <span className="font-semibold">
                        {selectedCourse.rating}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-5 h-5" />
                      <span>{selectedCourse.students} estudiantes</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-5 h-5" />
                      <span>{selectedCourse.duration}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-8">
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="md:col-span-2 space-y-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                        Descripción
                      </h3>
                      <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                        {selectedCourse.description ||
                          'Este curso proporciona una formación completa en el área, con contenido actualizado y casos prácticos del sector petrolero.'}
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                        Detalles del Curso
                      </h3>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Tag className="w-5 h-5 text-[#E05A2A]" />
                          <span className="text-gray-700 dark:text-gray-300">
                            Categoría: {selectedCourse.category}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <TrendingUp className="w-5 h-5 text-[#E05A2A]" />
                          <span className="text-gray-700 dark:text-gray-300">
                            Nivel: {getLevelLabel(selectedCourse.level)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {canEditCourse(selectedCourse) && (
                      <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl p-4">
                        <div className="flex items-start gap-3">
                          <Award className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
                          <div>
                            <h4 className="font-semibold text-orange-900 dark:text-orange-100 mb-1">
                              Curso Asignado
                            </h4>
                            <p className="text-sm text-orange-700 dark:text-orange-300">
                              Tienes permisos completos para editar este curso. Usa el botón de edición para modificar el contenido.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="bg-gradient-to-br from-[#E05A2A]/10 to-transparent p-6 rounded-xl border border-[#E05A2A]/20">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        Precio del Curso
                      </p>
                      <p className="text-4xl font-bold text-[#E05A2A] mb-4">
                        ${selectedCourse.price?.toLocaleString() || 'N/A'}
                      </p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-400">
                            Calificación
                          </span>
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            <span className="font-semibold">
                              {selectedCourse.rating}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-400">
                            Estudiantes
                          </span>
                          <span className="font-semibold">
                            {selectedCourse.students}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-400">
                            Duración
                          </span>
                          <span className="font-semibold">
                            {selectedCourse.duration}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-xl">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                        Instructor
                      </p>
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        {getInstructor(selectedCourse.instructorId)?.name ||
                          'N/A'}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {getInstructor(selectedCourse.instructorId)?.title}
                      </p>
                    </div>

                    {canEditCourse(selectedCourse) && (
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleEdit(selectedCourse)}
                        className="w-full px-6 py-3 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] text-white rounded-xl font-bold hover:shadow-lg transition flex items-center justify-center gap-2"
                      >
                        <Edit2 className="w-5 h-5" />
                        Editar Curso
                      </motion.button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal de Creación de Curso */}
      {showCreateModal && (
        <CourseCreationPanel
          onClose={() => setShowCreateModal(false)}
          onSave={handleCreateCourse}
        />
      )}

      {/* Modal de Edición de Curso */}
      {selectedCourse && showEditModal && (
        <CourseEditModal
          course={selectedCourse as any}
          isOpen={showEditModal}
          onClose={() => {
            setShowEditModal(false);
            setSelectedCourse(null);
          }}
          onSave={handleSaveEdit}
        />
      )}
    </div>
  );
};

export default InstructorCatalogoTab;
