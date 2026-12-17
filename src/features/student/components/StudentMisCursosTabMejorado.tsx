// src/features/student/components/StudentMisCursosTabMejorado.tsx
import React, { useState, useMemo } from 'react';
import { X, CheckCircle, FileText, Video, BookOpen as BookIcon } from 'lucide-react';
type LessonStatus = 'no-iniciado' | 'en-progreso' | 'completado';
interface LessonProgress {
  [lessonId: string]: LessonStatus;
}
const getInitialLessonProgress = (course: Course) => {
  const progress: LessonProgress = {};
  course.curriculum?.forEach((mod, mIdx) => {
    mod.lessons.forEach((lesson, lIdx) => {
      // Simula que la primera lección está en progreso, el resto no iniciado
      progress[`${course.id}-${mIdx}-${lIdx}`] = mIdx === 0 && lIdx === 0 ? 'en-progreso' : 'no-iniciado';
    });
  });
  return progress;
};
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Play, BookOpen, Users, Clock, Star, MoreVertical } from 'lucide-react';
import { Course, coursesData } from '../../../data/coursesData';
import { useStudentLearning } from '../context/StudentLearningContext';

type StudentCourse = Omit<Course, 'status'> & {
  progress: number;
  status: 'en-progreso' | 'completado' | 'no-iniciado';
  enrolledDate: string;
  completedDate?: string;
};

export const StudentMisCursosTabMejorado: React.FC = () => {
    const [openCourse, setOpenCourse] = useState<Course | null>(null);
    const [lessonProgress, setLessonProgress] = useState<LessonProgress>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | 'en-progreso' | 'completado' | 'no-iniciado'>('todos');
  const [activeMenu, setActiveMenu] = useState<number | null>(null);
  const { hasCourses, loading } = useStudentLearning();

  // Simulamos cursos del estudiante basado en coursesData
  const studentCourses = useMemo(() => {
    if (!hasCourses) return [] as StudentCourse[];
    return coursesData.slice(0, 8).map((course, idx): StudentCourse => ({
      ...course,
      progress: Math.floor(Math.random() * 100),
      status: ['en-progreso', 'completado', 'no-iniciado'][idx % 3] as any,
      enrolledDate: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      completedDate: idx % 3 === 1 ? new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : undefined,
    }));
  }, [hasCourses]);
  // Abrir modal de módulos y lecciones
  const handleOpenCourse = (course: Course) => {
    setOpenCourse(course);
    setLessonProgress(getInitialLessonProgress(course));
  };

  // Marcar lección como completada
  const handleCompleteLesson = (lessonKey: string) => {
    setLessonProgress((prev) => ({ ...prev, [lessonKey]: 'completado' }));
  };

  // Filtrar cursos
  const filteredCourses = useMemo(() => {
    let result = studentCourses;

    // Filtro de búsqueda
    if (searchTerm.trim()) {
      result = result.filter(
        course =>
          course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          course.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filtro de estado
    if (statusFilter !== 'todos') {
      result = result.filter(course => course.status === statusFilter);
    }

    return result;
  }, [studentCourses, searchTerm, statusFilter]);

  // Stats
  const stats = useMemo(() => {
    const enrolled = studentCourses.length;
    const completed = studentCourses.filter(c => c.status === 'completado').length;
    const inProgress = studentCourses.filter(c => c.status === 'en-progreso').length;
    const avgProgress = studentCourses.reduce((sum, c) => sum + c.progress, 0) / (enrolled || 1);

    return [
      {
        label: 'Cursos Inscritos',
        value: enrolled,
        icon: <BookOpen className="w-5 h-5" />,
        color: 'from-blue-500 to-blue-600',
      },
      {
        label: 'Completados',
        value: completed,
        icon: <Star className="w-5 h-5" />,
        color: 'from-green-500 to-green-600',
      },
      {
        label: 'En Progreso',
        value: inProgress,
        icon: <Clock className="w-5 h-5" />,
        color: 'from-orange-500 to-orange-600',
      },
      {
        label: 'Progreso Promedio',
        value: Math.round(avgProgress) + '%',
        icon: <Users className="w-5 h-5" />,
        color: 'from-purple-500 to-purple-600',
      },
    ];
  }, [studentCourses]);

  const getStatusColor = (status: StudentCourse['status']) => {
    switch (status) {
      case 'completado':
        return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300';
      case 'en-progreso':
        return 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300';
      default:
        return 'bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-300';
    }
  };

  const getStatusLabel = (status: StudentCourse['status']) => {
    const labels = {
      'completado': 'Completado',
      'en-progreso': 'En Progreso',
      'no-iniciado': 'No Iniciado',
    };
    return labels[status];
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 text-center text-gray-500">
        Cargando tus cursos...
      </div>
    );
  }

  if (!hasCourses) {
    return (
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 border border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-10 text-center"
        >
          <BookOpen className="w-12 h-12 text-orange-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Aún no te has inscrito en cursos</h3>
          <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            Cuando te inscribas en tu primer curso aparecerá aquí tu progreso, actividades y accesos rápidos.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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

      {/* Filtros y Búsqueda */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative flex-1"
        >
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar cursos..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-dark-200 border border-dark-300 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
          />
        </motion.div>

        {/* Status Filter */}
        <div className="flex gap-2 flex-wrap">
          {(['todos', 'en-progreso', 'completado', 'no-iniciado'] as const).map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium transition-all text-sm ${
                statusFilter === status
                  ? 'bg-orange-500 text-white'
                  : 'bg-dark-200 text-gray-300 hover:bg-dark-300'
              }`}
            >
              {status === 'todos' ? 'Todos' : status === 'en-progreso' ? 'En Progreso' : status === 'completado' ? 'Completados' : 'No Iniciados'}
            </button>
          ))}
        </div>
      </div>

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
                className="group relative bg-dark-200 rounded-lg overflow-hidden hover:shadow-xl hover:shadow-orange-500/20 transition-all duration-300 border border-dark-300 hover:border-orange-500/50"
              >
                {/* Imagen */}
                <div className="relative overflow-hidden h-40">
                  <img
                    src={course.image}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/60 transition-colors duration-300" />

                  {/* Botón Play */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 1 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <button className="p-3 bg-orange-500 hover:bg-orange-600 rounded-full transition-colors">
                      <Play className="w-6 h-6 text-white fill-white" />
                    </button>
                  </motion.div>

                  {/* Status Badge */}
                  <div className="absolute top-2 right-2">
                    <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(course.status)}`}>
                      {getStatusLabel(course.status)}
                    </span>
                  </div>

                  {/* Level Badge */}
                  <div className="absolute top-2 left-2">
                    <span className="inline-block px-3 py-1 bg-blue-600 text-white text-xs font-semibold rounded-full">
                      {course.level}
                    </span>
                  </div>
                </div>

                {/* Contenido */}
                <div className="p-4">
                  <h3 className="font-semibold text-white line-clamp-2 mb-2">
                    {course.title}
                  </h3>

                  {/* Category */}
                  <p className="text-xs text-gray-400 mb-3">{course.category}</p>

                  {/* Progress Bar */}
                  <div className="mb-3">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-gray-400">Progreso</span>
                      <span className="text-xs font-semibold text-orange-400">{course.progress}%</span>
                    </div>
                    <div className="w-full h-2 bg-dark-300 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${course.progress}%` }}
                        transition={{ duration: 1 }}
                        className="h-full bg-gradient-to-r from-orange-500 to-orange-600"
                      />
                    </div>
                  </div>

                  {/* Info Row */}
                  <div className="flex items-center justify-between text-sm mb-3 pb-3 border-b border-dark-300">
                    <div className="flex items-center gap-1 text-gray-400">
                      <Clock className="w-4 h-4" />
                      <span>{course.duration}</span>
                    </div>
                    <div className="flex items-center gap-1 text-yellow-400">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="font-semibold">{course.rating}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      className="flex-1 px-3 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors text-sm font-medium flex items-center justify-center gap-2"
                      onClick={() => handleOpenCourse(course)}
                    >
                      <Play className="w-4 h-4 fill-current" />
                      Continuar
                    </button>
                          {/* Modal de módulos y lecciones */}
                          <AnimatePresence>
                            {openCourse && (
                              <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
                                onClick={() => setOpenCourse(null)}
                              >
                                <motion.div
                                  initial={{ scale: 0.97, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  exit={{ scale: 0.97, opacity: 0 }}
                                  onClick={e => e.stopPropagation()}
                                  className="bg-white dark:bg-gray-900 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-orange-200 dark:border-orange-700"
                                >
                                  <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                                    <div>
                                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">{openCourse.title}</h3>
                                      <p className="text-xs text-gray-500 dark:text-gray-400">Módulos y lecciones</p>
                                    </div>
                                    <button onClick={() => setOpenCourse(null)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                                      <X className="w-6 h-6" />
                                    </button>
                                  </div>
                                  <div className="p-6 space-y-6">
                                    {openCourse.curriculum && openCourse.curriculum.length > 0 ? (
                                      openCourse.curriculum.map((mod, mIdx) => (
                                        <div key={mIdx} className="mb-6">
                                          <h4 className="font-semibold text-orange-600 mb-2 flex items-center gap-2">
                                            <BookIcon className="w-5 h-5" />
                                            {mod.module}
                                          </h4>
                                          <div className="space-y-2 ml-4">
                                            {mod.lessons.map((lesson, lIdx) => {
                                              const lessonKey = `${openCourse.id}-${mIdx}-${lIdx}`;
                                              const status = lessonProgress[lessonKey] || 'no-iniciado';
                                              return (
                                                <div key={lessonKey} className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                                                  {lesson.hasSimulation ? <Video className="w-5 h-5 text-purple-500" /> : <FileText className="w-5 h-5 text-blue-500" />}
                                                  <div className="flex-1">
                                                    <p className="font-medium text-gray-900 dark:text-white text-sm">{lesson.title}</p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400">Duración: {lesson.duration}</p>
                                                  </div>
                                                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                                                    status === 'completado' ? 'bg-green-100 text-green-700' : status === 'en-progreso' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-500'
                                                  }`}>
                                                    {status === 'completado' ? 'Completado' : status === 'en-progreso' ? 'En Progreso' : 'No iniciado'}
                                                  </span>
                                                  {status !== 'completado' && (
                                                    <button
                                                      className="ml-2 px-3 py-1 bg-green-500 hover:bg-green-600 text-white rounded-lg text-xs font-medium"
                                                      onClick={() => handleCompleteLesson(lessonKey)}
                                                    >
                                                      Marcar como completado
                                                    </button>
                                                  )}
                                                  {status === 'completado' && <CheckCircle className="w-5 h-5 text-green-500 ml-2" />}
                                                </div>
                                              );
                                            })}
                                          </div>
                                        </div>
                                      ))
                                    ) : (
                                      <div className="text-center text-gray-500 dark:text-gray-400">Este curso aún no tiene módulos definidos.</div>
                                    )}
                                  </div>
                                </motion.div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                    <button
                      onClick={() => setActiveMenu(activeMenu === course.id ? null : course.id)}
                      className="px-3 py-2 bg-dark-300 hover:bg-dark-400 text-white rounded-lg transition-colors"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>

                    {/* Menu Desplegable */}
                    <AnimatePresence>
                      {activeMenu === course.id && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95, y: -10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: -10 }}
                          className="absolute bottom-12 right-0 w-40 bg-dark-200 border border-dark-300 rounded-lg shadow-lg z-20"
                        >
                          <button className="w-full px-4 py-2 text-left text-sm text-white hover:bg-dark-300 transition-colors flex items-center gap-2">
                            <Play className="w-4 h-4" />
                            Ir al Curso
                          </button>
                          <button className="w-full px-4 py-2 text-left text-sm text-white hover:bg-dark-300 transition-colors flex items-center gap-2 border-t border-dark-300">
                            <BookOpen className="w-4 h-4" />
                            Ver Materiales
                          </button>
                          <button className="w-full px-4 py-2 text-left text-sm text-white hover:bg-dark-300 transition-colors flex items-center gap-2 border-t border-dark-300">
                            <Users className="w-4 h-4" />
                            Foro
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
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
          <BookOpen className="w-12 h-12 text-gray-500 mx-auto mb-3" />
          <p className="text-gray-400">
            {studentCourses.length === 0
              ? 'Aún no estás inscrito en ningún curso'
              : 'No se encontraron cursos'}
          </p>
        </motion.div>
      )}
    </div>
  );
};
