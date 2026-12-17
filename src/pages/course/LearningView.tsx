import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  PlayIcon,
  CheckCircleIcon,
  ClockIcon,
  ArrowLeftIcon,
  BookOpenIcon,
  DocumentTextIcon,
  AcademicCapIcon
} from '@heroicons/react/24/outline';
import { coursesData } from '../../data/coursesData';
import { instructors as instructorsData } from '../../data/instructors';
import { useAuth } from '../../contexts/AuthContext';

const LearningView: React.FC = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  // El progreso real se calculará desde el currículum; eliminamos estado simulado

  const course = coursesData.find(c => c.id === Number(courseId));
  const instructor = course ? instructorsData.find(i => i.id === course.instructorId) : null;

  useEffect(() => {
    if (!user) {
      navigate('/auth/login');
      return;
    }
    if (!course) {
      navigate('/catalogo');
      return;
    }
  }, [user, course, navigate]);

  if (!course || !instructor) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-100 dark:bg-dark-900">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-500 mb-4">Curso no encontrado</h1>
          <button
            onClick={() => navigate('/catalogo')}
            className="text-primary-orange hover:underline"
          >
            Volver al catálogo
          </button>
        </div>
      </div>
    );
  }

  // Mock curriculum data
  const curriculum = [
    {
      module: 'Módulo 1: Fundamentos',
      lessons: [
        { id: 1, title: 'Introducción al curso', duration: '15 min', completed: true, type: 'video' },
        { id: 2, title: 'Conceptos básicos', duration: '30 min', completed: true, type: 'video' },
        { id: 3, title: 'Evaluación inicial', duration: '20 min', completed: false, type: 'quiz' }
      ]
    },
    {
      module: 'Módulo 2: Desarrollo',
      lessons: [
        { id: 4, title: 'Técnicas avanzadas', duration: '45 min', completed: false, type: 'video' },
        { id: 5, title: 'Casos prácticos', duration: '60 min', completed: false, type: 'document' },
        { id: 6, title: 'Tarea práctica', duration: '90 min', completed: false, type: 'assignment' }
      ]
    },
    {
      module: 'Módulo 3: Aplicación',
      lessons: [
        { id: 7, title: 'Proyecto final', duration: '120 min', completed: false, type: 'assignment' },
        { id: 8, title: 'Evaluación final', duration: '60 min', completed: false, type: 'quiz' }
      ]
    }
  ];

  const totalLessons = curriculum.reduce((sum, module) => sum + module.lessons.length, 0);
  const completedLessons = curriculum.reduce(
    (sum, module) => sum + module.lessons.filter(lesson => lesson.completed).length, 
    0
  );

  const getNextLesson = () => {
    for (const module of curriculum) {
      for (const lesson of module.lessons) {
        if (!lesson.completed) {
          return { module: module.module, lesson };
        }
      }
    }
    return null;
  };

  const nextLesson = getNextLesson();

  const getLessonIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <PlayIcon className="w-4 h-4" />;
      case 'document':
        return <DocumentTextIcon className="w-4 h-4" />;
      case 'quiz':
        return <AcademicCapIcon className="w-4 h-4" />;
      case 'assignment':
        return <BookOpenIcon className="w-4 h-4" />;
      default:
        return <DocumentTextIcon className="w-4 h-4" />;
    }
  };

  const handleResumeLesson = () => {
    if (nextLesson) {
      // Mock navigation to lesson
      console.log('Navegando a lección:', nextLesson.lesson.title);
      // navigate(`/curso/${courseId}/leccion/${nextLesson.lesson.id}`);
    }
  };

  return (
    <div className="min-h-screen bg-light-100 dark:bg-dark-900 py-8">
      <div className="container mx-auto px-4">
        {/* Back Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/student')}
          className="flex items-center space-x-2 mb-6 px-4 py-2 bg-white dark:bg-dark-800 rounded-lg shadow-lg hover:shadow-xl transition-all"
        >
          <ArrowLeftIcon className="w-5 h-5 text-primary-orange" />
          <span className="text-dark-900 dark:text-white font-medium">Volver a Mi Panel</span>
        </motion.button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Course Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-dark-800 rounded-xl p-6 shadow-lg"
            >
              <div className="flex items-start space-x-4">
                <img
                  src={course.image}
                  alt={course.title}
                  className="w-20 h-20 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <h1 className="text-2xl font-bold text-dark-900 dark:text-white mb-2">
                    {course.title}
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 mb-2">
                    por {instructor.name}
                  </p>
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span>{course.duration}</span>
                    <span>•</span>
                    <span>{course.level}</span>
                    <span>•</span>
                    <span>{totalLessons} lecciones</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Progress Overview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-dark-800 rounded-xl p-6 shadow-lg"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-dark-900 dark:text-white">
                  Tu Progreso
                </h2>
                <span className="text-2xl font-bold text-primary-orange">
                  {Math.round((completedLessons / totalLessons) * 100)}%
                </span>
              </div>
              
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mb-4">
                <div 
                  className="bg-gradient-to-r from-primary-orange to-primary-amber h-3 rounded-full transition-all duration-300" 
                  style={{ width: `${(completedLessons / totalLessons) * 100}%` }}
                ></div>
              </div>
              
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>{completedLessons} de {totalLessons} lecciones completadas</span>
                <span>Tiempo estimado restante: 4h 30min</span>
              </div>

              {nextLesson && (
                <div className="mt-6 p-4 bg-primary-orange/10 rounded-lg">
                  <h3 className="font-semibold text-dark-900 dark:text-white mb-2">
                    Siguiente Lección:
                  </h3>
                  <p className="text-primary-orange font-medium mb-3">
                    {nextLesson.lesson.title}
                  </p>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleResumeLesson}
                    className="flex items-center space-x-2 px-6 py-3 bg-primary-orange text-white rounded-lg font-semibold hover:bg-primary-orange/90 transition-all"
                  >
                    <PlayIcon className="w-5 h-5" />
                    <span>Reanudar Lección</span>
                  </motion.button>
                </div>
              )}
            </motion.div>

            {/* Curriculum */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white dark:bg-dark-800 rounded-xl p-6 shadow-lg"
            >
              <h2 className="text-xl font-bold text-dark-900 dark:text-white mb-6">
                Contenido del Curso
              </h2>
              
              <div className="space-y-4">
                {curriculum.map((module, moduleIndex) => (
                  <div key={moduleIndex} className="border border-light-300 dark:border-dark-700 rounded-lg">
                    <div className="p-4 bg-light-100 dark:bg-dark-900">
                      <h3 className="font-semibold text-dark-900 dark:text-white">
                        {module.module}
                      </h3>
                    </div>
                    
                    <div className="divide-y divide-light-300 dark:divide-dark-700">
                      {module.lessons.map((lesson) => (
                        <div
                          key={lesson.id}
                          className="p-4 flex items-center justify-between hover:bg-light-50 dark:hover:bg-dark-700 transition-colors"
                        >
                          <div className="flex items-center space-x-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              lesson.completed 
                                ? 'bg-green-500 text-white' 
                                : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
                            }`}>
                              {lesson.completed ? (
                                <CheckCircleIcon className="w-5 h-5" />
                              ) : (
                                getLessonIcon(lesson.type)
                              )}
                            </div>
                            
                            <div>
                              <h4 className={`font-medium ${
                                lesson.completed 
                                  ? 'text-dark-900 dark:text-white' 
                                  : 'text-gray-600 dark:text-gray-400'
                              }`}>
                                {lesson.title}
                              </h4>
                              <div className="flex items-center space-x-2 text-xs text-gray-500">
                                <ClockIcon className="w-3 h-3" />
                                <span>{lesson.duration}</span>
                                <span>•</span>
                                <span className="capitalize">{lesson.type}</span>
                              </div>
                            </div>
                          </div>
                          
                          <button
                            onClick={() => {
                              if (lesson.type === 'assignment') {
                                navigate(`/tareas/${lesson.id}`);
                              } else {
                                console.log('Abrir lección:', lesson.title);
                              }
                            }}
                            className={`px-4 py-2 rounded-lg font-medium transition-all ${
                              lesson.completed
                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
                                : 'bg-primary-orange text-white hover:bg-primary-orange/90'
                            }`}
                          >
                            {lesson.completed ? 'Completada' : 'Iniciar'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Course Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white dark:bg-dark-800 rounded-xl p-6 shadow-lg sticky top-8"
            >
              <h3 className="font-bold text-dark-900 dark:text-white mb-4">
                Información del Curso
              </h3>
              
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Duración:</span>
                  <span className="text-dark-900 dark:text-white">{course.duration}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Nivel:</span>
                  <span className="text-dark-900 dark:text-white">{course.level}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Lecciones:</span>
                  <span className="text-dark-900 dark:text-white">{totalLessons}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Completadas:</span>
                  <span className="text-green-600">{completedLessons}</span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-light-300 dark:border-dark-700">
                <h4 className="font-semibold text-dark-900 dark:text-white mb-2">
                  Instructor
                </h4>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary-orange rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">
                      {instructor.name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-dark-900 dark:text-white">
                      {instructor.name}
                    </p>
                    <p className="text-xs text-gray-500">{instructor.title}</p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => navigate(`/courses/${courseId}`)}
                className="w-full mt-6 py-2 bg-light-100 dark:bg-dark-900 text-dark-900 dark:text-white rounded-lg hover:bg-light-200 dark:hover:bg-dark-700 transition-colors"
              >
                Ver Información del Curso
              </button>
            </motion.div>

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-dark-800 rounded-xl p-6 shadow-lg"
            >
              <h3 className="font-bold text-dark-900 dark:text-white mb-4">
                Acciones Rápidas
              </h3>
              
              <div className="space-y-3">
                <button
                  onClick={() => navigate('/community')}
                  className="w-full flex items-center space-x-2 px-4 py-3 bg-light-100 dark:bg-dark-900 rounded-lg hover:bg-light-200 dark:hover:bg-dark-700 transition-colors"
                >
                  <span>💬</span>
                  <span className="text-dark-900 dark:text-white">Ir al Foro</span>
                </button>
                
                <button
                  onClick={() => navigate('/student')}
                  className="w-full flex items-center space-x-2 px-4 py-3 bg-light-100 dark:bg-dark-900 rounded-lg hover:bg-light-200 dark:hover:bg-dark-700 transition-colors"
                >
                  <span>📊</span>
                  <span className="text-dark-900 dark:text-white">Ver Progreso General</span>
                </button>
                
                <button
                  onClick={() => navigate('/contact')}
                  className="w-full flex items-center space-x-2 px-4 py-3 bg-light-100 dark:bg-dark-900 rounded-lg hover:bg-light-200 dark:hover:bg-dark-700 transition-colors"
                >
                  <span>❓</span>
                  <span className="text-dark-900 dark:text-white">Soporte</span>
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearningView;