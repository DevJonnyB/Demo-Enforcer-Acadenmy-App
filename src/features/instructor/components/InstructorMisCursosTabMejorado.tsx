// src/features/instructor/components/InstructorMisCursosTabMejorado.tsx
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Edit, Eye, MoreVertical, BookOpen, Users, BarChart3, Plus, CheckCircle } from 'lucide-react';
import { Course } from '../../../data/coursesData';
import { useCourses } from '../../../contexts/CoursesContext';
import { useAuth } from '../../../contexts/AuthContext';
import { CourseEditModal } from '../../../components/CourseEditModal';
import { CourseCreationPanel } from './CourseCreationPanel';
import { InstructorCoursePreviewModal } from './InstructorCoursePreviewModal';
import { InstructorCourseStudentsDrawer } from './InstructorCourseStudentsDrawer';
import { InstructorCoursePerformanceModal } from './InstructorCoursePerformanceModal';
import {
  buildCoursePerformanceDataset,
  buildCoursePerformanceLookup
} from '../data/coursePerformanceMock';
import { CourseModulesManager } from './CourseModulesManager';

export const InstructorMisCursosTabMejorado: React.FC = () => {
  const { user } = useAuth();
  const { courses, getCoursesByInstructor, updateCourse, createCourse } = useCourses();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<number | null>(null);
  const [previewCourse, setPreviewCourse] = useState<Course | null>(null);
  const [studentsCourse, setStudentsCourse] = useState<Course | null>(null);
  const [performanceCourse, setPerformanceCourse] = useState<Course | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [modulesCourse, setModulesCourse] = useState<Course | null>(null);

  const instructorId = parseInt(user?.user_metadata?.id || '0');

  // Obtener cursos del instructor
  const instructorCourses = useMemo(() => {
    return getCoursesByInstructor(instructorId);
  }, [instructorId, courses]);

  const coursePerformanceDataset = useMemo(() => {
    return buildCoursePerformanceDataset(instructorCourses);
  }, [instructorCourses]);

  const coursePerformanceLookup = useMemo(() => {
    return buildCoursePerformanceLookup(coursePerformanceDataset);
  }, [coursePerformanceDataset]);

  // Filtrar por búsqueda
  const filteredCourses = useMemo(() => {
    if (!searchTerm.trim()) return instructorCourses;

    return instructorCourses.filter(
      course =>
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.level.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [instructorCourses, searchTerm]);

  const handleEditClick = (course: Course) => {
    setSelectedCourse(course);
    setIsEditModalOpen(true);
    setActiveMenu(null);
  };

  const handlePreviewClick = (course: Course) => {
    setPreviewCourse(course);
    setActiveMenu(null);
  };

  const handleStudentsClick = (course: Course) => {
    setStudentsCourse(course);
    setActiveMenu(null);
  };

  const handlePerformanceClick = (course: Course) => {
    setPerformanceCourse(course);
    setActiveMenu(null);
  };

  const handleModulesClick = (course: Course) => {
    setModulesCourse(course);
    setActiveMenu(null);
  };

  const handleSaveEdit = (updates: Partial<Course>) => {
    if (selectedCourse) {
      updateCourse(selectedCourse.id, updates);
      setSelectedCourse(null);
      setIsEditModalOpen(false);
    }
  };

  const handleCreateCourse = (courseData: Partial<Course>) => {
    createCourse({
      ...courseData,
      instructorId: instructorId,
    });
    setShowCreateModal(false);
  };

  // Especificación 3.3: Handler para toggle publish
  const handleTogglePublish = (courseId: number, newPublishState: boolean) => {
    updateCourse(courseId, { published: newPublishState });
    console.log(`📊 Analytics: course_${newPublishState ? 'published' : 'unpublished'}_id_${courseId}`);
  };

  // Especificación 3.4: Handler para eliminar curso
  const handleDeleteCourse = (courseId: number) => {
    // En implementación real, esto ejecutaría DELETE en cascada:
    // - Eliminar materiales (course_materials)
    // - Eliminar inscripciones (enrollments)
    // - Eliminar certificados (certificates)
    // - Eliminar sesiones (sessions)
    // - Eliminar el curso (courses)
    
    // Mock: marcar como despublicado (simula eliminación lógica)
    updateCourse(courseId, { published: false, status: 'finalizado' });
    console.log(`📊 Analytics: course_deleted_id_${courseId}`);
    alert('✅ Curso eliminado exitosamente (mock)\n\nEn producción se ejecutaría DELETE en cascada.');
  };

  // Stats
  const stats = useMemo(
    () => [
      {
        label: 'Cursos Totales',
        value: instructorCourses.length,
        icon: <BookOpen className="w-5 h-5" />,
        color: 'from-blue-500 to-blue-600',
      },
      {
        label: 'Estudiantes Totales',
        value: instructorCourses.reduce((sum, c) => sum + c.students, 0),
        icon: <Users className="w-5 h-5" />,
        color: 'from-purple-500 to-purple-600',
      },
      {
        label: 'Rating Promedio',
        value: (
          instructorCourses.reduce((sum, c) => sum + c.rating, 0) /
          (instructorCourses.length || 1)
        ).toFixed(1),
        icon: <BarChart3 className="w-5 h-5" />,
        color: 'from-orange-500 to-orange-600',
      },
    ],
    [instructorCourses]
  );

  return (
    <div className="space-y-6">
      {/* Header with Create Button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Mis Cursos</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Gestiona y crea tus cursos</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition"
        >
          <Plus className="w-5 h-5" />
          Nuevo Curso
        </motion.button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className={`bg-gradient-to-br ${stat.color} rounded-lg p-4 text-white`}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium opacity-90">{stat.label}</p>
                <p className="text-3xl font-bold mt-2">{stat.value}</p>
              </div>
              <div className="p-3 bg-white/20 rounded-lg">{stat.icon}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Search */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative"
      >
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
        <input
          type="text"
          placeholder="Buscar cursos..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-white dark:bg-dark-200 border border-gray-300 dark:border-dark-300 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
        />
      </motion.div>

      {/* Cursos Grid */}
      {filteredCourses.length > 0 ? (
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence>
            {filteredCourses.map((course, idx) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: idx * 0.05 }}
                className="group relative bg-white dark:bg-dark-200 rounded-lg overflow-hidden hover:shadow-xl hover:shadow-orange-500/20 transition-all duration-300 border border-gray-200 dark:border-dark-300 hover:border-orange-500/50"
              >
                {/* Imagen */}
                <div className="relative overflow-hidden h-40">
                  <img
                    src={course.image}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/60 transition-colors duration-300" />

                  {/* Acciones rápidas */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 1 }}
                    className="absolute inset-0 flex items-center justify-center gap-2"
                  >
                    <button
                      onClick={() => handleModulesClick(course)}
                      className="p-2 bg-purple-500 hover:bg-purple-600 rounded-full transition-colors"
                      title="Gestionar Módulos"
                    >
                      <BookOpen className="w-5 h-5 text-white" />
                    </button>
                    <button
                      onClick={() => handlePreviewClick(course)}
                      className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors backdrop-blur-sm"
                      title="Vista Previa"
                    >
                      <Eye className="w-5 h-5 text-white" />
                    </button>
                    <button
                      onClick={() => handleEditClick(course)}
                      className="p-2 bg-orange-500 hover:bg-orange-600 rounded-full transition-colors"
                      title="Editar Curso"
                    >
                      <Edit className="w-5 h-5 text-white" />
                    </button>
                    <button
                      onClick={() => handleTogglePublish(course.id, !course.published)}
                      className={`p-2 rounded-full transition-colors ${
                        course.published
                          ? 'bg-yellow-500 hover:bg-yellow-600'
                          : 'bg-green-500 hover:bg-green-600'
                      }`}
                      title={course.published ? 'Dejar en Borrador' : 'Publicar Curso'}
                    >
                      <CheckCircle className="w-5 h-5 text-white" />
                    </button>
                  </motion.div>

                  {/* Badges */}
                  <div className="absolute top-2 right-2 flex gap-2">
                    <span className="inline-block px-3 py-1 bg-orange-500 text-white text-xs font-semibold rounded-full">
                      {course.level}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 text-white text-xs font-semibold rounded-full ${
                        course.published
                          ? 'bg-green-500'
                          : 'bg-gray-500'
                      }`}
                    >
                      <CheckCircle className="w-3 h-3" />
                      {course.published ? 'Publicado' : 'Borrador'}
                    </span>
                  </div>
                </div>

                {/* Contenido */}
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 mb-2">
                    {course.title}
                  </h3>

                  {/* Category */}
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">{course.category}</p>

                  {/* Stats */}
                  <div className="flex items-center justify-between mb-4 text-sm">
                    <div className="flex items-center gap-1 text-gray-700 dark:text-gray-300">
                      <Users className="w-4 h-4" />
                      <span>{course.students} estudiantes</span>
                    </div>
                    <div className="flex items-center gap-1 text-yellow-500 dark:text-yellow-400">
                      <span>★</span>
                      <span className="font-semibold">{course.rating}</span>
                    </div>
                  </div>

                  {/* Duracion */}
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">{course.duration}</p>

                  {/* Precio */}
                  <div className="border-t border-gray-200 dark:border-dark-300 pt-3 flex justify-between items-center">
                    <span className="text-lg font-bold text-orange-500">
                      {typeof course.price === 'string' ? course.price : (course.price === 0 ? 'Gratis' : `$${course.price}`)}
                    </span>
                    <div className="relative">
                      <button
                        onClick={() =>
                          setActiveMenu(activeMenu === course.id ? null : course.id)
                        }
                        className="p-2 hover:bg-dark-300 rounded-lg transition-colors"
                      >
                        <MoreVertical className="w-4 h-4 text-gray-400" />
                      </button>

                      {/* Menu Desplegable */}
                      <AnimatePresence>
                        {activeMenu === course.id && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: -10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -10 }}
                            className="absolute right-0 mt-1 w-40 bg-white dark:bg-dark-200 border border-gray-200 dark:border-dark-300 rounded-lg shadow-lg z-20"
                          >
                            <button
                              onClick={() => handleEditClick(course)}
                              className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-dark-300 transition-colors flex items-center gap-2"
                            >
                              <Edit className="w-4 h-4" />
                              Editar
                            </button>
                            <button
                              onClick={() => {
                                handleTogglePublish(course.id, !course.published);
                                setActiveMenu(null);
                              }}
                              className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-dark-300 transition-colors flex items-center gap-2 border-t border-gray-200 dark:border-dark-300 ${
                                course.published ? 'text-yellow-600 dark:text-yellow-400' : 'text-green-600 dark:text-green-400'
                              }`}
                            >
                              <CheckCircle className="w-4 h-4" />
                              {course.published ? 'Dejar en Borrador' : 'Publicar Curso'}
                            </button>
                            <button
                              onClick={() => handleStudentsClick(course)}
                              className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-dark-300 transition-colors flex items-center gap-2 border-t border-gray-200 dark:border-dark-300"
                            >
                              <Users className="w-4 h-4" />
                              Ver Estudiantes
                            </button>
                            <button
                              onClick={() => handlePerformanceClick(course)}
                              className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-dark-300 transition-colors flex items-center gap-2 border-t border-gray-200 dark:border-dark-300"
                            >
                              <BarChart3 className="w-4 h-4" />
                              Desempeño
                            </button>
                            <button
                              onClick={() => handleModulesClick(course)}
                              className="w-full px-4 py-2 text-left text-sm text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors flex items-center gap-2 border-t border-gray-200 dark:border-dark-300 font-medium"
                            >
                              <BookOpen className="w-4 h-4" />
                              Gestionar Módulos
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-12"
        >
          {/* Lógica 2.2: Si Cursos_Asignados_Activos_Count = 0, mostrar mensaje específico */}
          {instructorCourses.length === 0 ? (
            <div className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 dark:from-orange-500/20 dark:to-orange-600/10 rounded-2xl p-8 max-w-md mx-auto border border-orange-200 dark:border-orange-800">
              <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="h-8 w-8 text-orange-500" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                Sin Cursos Asignados
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-3">
                Actualmente no tienes cursos activos ni asignados.
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-500">
                Contacta al administrador para que te asigne cursos y puedas comenzar a impartir clases.
              </p>
            </div>
          ) : (
            <div>
              <BookOpen className="w-12 h-12 text-gray-500 mx-auto mb-3" />
              <p className="text-gray-400">No se encontraron cursos con esos filtros</p>
            </div>
          )}
        </motion.div>
      )}

      {/* Edit Modal */}
      <AnimatePresence>
        {isEditModalOpen && selectedCourse && (
          <CourseEditModal
            key={selectedCourse.id}
            course={selectedCourse}
            isOpen={isEditModalOpen}
            onClose={() => {
              setIsEditModalOpen(false);
              setSelectedCourse(null);
            }}
            onSave={handleSaveEdit}
            onDelete={handleDeleteCourse}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {previewCourse && (
          <InstructorCoursePreviewModal
            key={`preview-${previewCourse.id}`}
            course={previewCourse}
            onClose={() => setPreviewCourse(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {studentsCourse && (
          <InstructorCourseStudentsDrawer
            key={`students-${studentsCourse.id}`}
            course={studentsCourse}
            onClose={() => setStudentsCourse(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {performanceCourse && (
          <InstructorCoursePerformanceModal
            key={`performance-${performanceCourse.id}`}
            course={performanceCourse}
            performance={coursePerformanceLookup.get(performanceCourse.id) ?? buildCoursePerformanceDataset([performanceCourse])[0]}
            onClose={() => setPerformanceCourse(null)}
          />
        )}
      </AnimatePresence>

      {/* Modules Manager Modal */}
      <AnimatePresence>
        {modulesCourse && (
          <CourseModulesManager
            key={`modules-${modulesCourse.id}`}
            course={modulesCourse}
            onClose={() => setModulesCourse(null)}
            onSave={(modules) => {
              console.log('Guardando módulos:', modules);
              // Aquí se integraría con el backend para guardar los módulos
              alert('✅ Módulos guardados exitosamente');
            }}
          />
        )}
      </AnimatePresence>

      {/* Create Course Modal */}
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
