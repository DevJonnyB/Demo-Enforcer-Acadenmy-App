import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeftIcon,
  CalendarIcon,
  DocumentTextIcon,
  ClockIcon,
  StarIcon,
  DocumentArrowDownIcon,
  EyeIcon,
  ChatBubbleLeftRightIcon,
  PencilSquareIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

const TaskDetailPage: React.FC = () => {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Mock task data
  const task = {
    id: Number(taskId),
    title: 'Análisis de Cuenca Sedimentaria',
    course: 'Geología del Petróleo',
    instructor: 'Dr. Rafael Rodríguez',
    description: 'Realizar un análisis completo de una cuenca sedimentaria utilizando los conceptos aprendidos en el módulo. Incluir interpretación de registros sísmicos y evaluación de potencial petrolero.',
    dueDate: '2024-01-25T23:59:00',
    maxScore: 100,
    submittedAt: '2024-01-20T14:30:00',
    status: 'graded', // 'pending', 'submitted', 'graded', 'overdue'
    score: 85,
    feedback: 'Excelente análisis de la cuenca. La interpretación sísmica es muy acertada y las conclusiones están bien fundamentadas. Para mejorar: incluir más detalles sobre la migración de hidrocarburos y considerar factores de riesgo geológico.',
    rubric: [
      { criteria: 'Análisis técnico', maxPoints: 30, earnedPoints: 28, feedback: 'Muy completo y preciso' },
      { criteria: 'Interpretación sísmica', maxPoints: 25, earnedPoints: 23, feedback: 'Buena interpretación, falta detalle en algunas secciones' },
      { criteria: 'Conclusiones', maxPoints: 20, earnedPoints: 18, feedback: 'Conclusiones sólidas y bien argumentadas' },
      { criteria: 'Presentación', maxPoints: 15, earnedPoints: 12, feedback: 'Buena presentación, mejorar formato de referencias' },
      { criteria: 'Originalidad', maxPoints: 10, earnedPoints: 4, feedback: 'Enfoque estándar, podría ser más innovador' }
    ],
    submissions: [
      {
        id: 1,
        type: 'file',
        name: 'Analisis_Cuenca_Burgos.pdf',
        size: '2.5 MB',
        submittedAt: '2024-01-20T14:30:00',
        url: '#'
      },
      {
        id: 2,
        type: 'url',
        name: 'Presentación interactiva',
        url: 'https://ejemplo.com/presentacion',
        submittedAt: '2024-01-20T14:30:00'
      }
    ],
    instructorComments: [
      {
        id: 1,
        author: 'Dr. Rafael Rodríguez',
        content: 'Excelente trabajo en general. La metodología aplicada es correcta y los resultados son coherentes.',
        time: '2024-01-22T10:00:00',
        isInstructor: true
      }
    ]
  };

  useEffect(() => {
    if (!user) {
      navigate('/auth/login');
      return;
    }
  }, [user, navigate]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'graded':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100';
      case 'submitted':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100';
      case 'overdue':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'graded':
        return 'Calificada';
      case 'submitted':
        return 'Entregada';
      case 'pending':
        return 'Pendiente';
      case 'overdue':
        return 'Vencida';
      default:
        return 'Sin entregar';
    }
  };

  const getScoreColor = (score: number, maxScore: number) => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 80) return 'text-yellow-600';
    if (percentage >= 70) return 'text-orange-600';
    return 'text-red-600';
  };

  return (
    <div className="min-h-screen bg-light-100 dark:bg-dark-900 py-8">
      <div className="container mx-auto px-4">
        {/* Back Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/alumno')}
          className="flex items-center space-x-2 mb-6 px-4 py-2 bg-white dark:bg-dark-800 rounded-lg shadow-lg hover:shadow-xl transition-all"
        >
          <ArrowLeftIcon className="w-5 h-5 text-primary-orange" />
          <span className="text-dark-900 dark:text-white font-medium">Volver a Mis Tareas</span>
        </motion.button>

        <div className="max-w-4xl mx-auto space-y-6">
          {/* Task Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-dark-800 rounded-xl p-6 shadow-lg"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-dark-900 dark:text-white mb-2">
                  {task.title}
                </h1>
                <p className="text-primary-orange font-medium mb-1">{task.course}</p>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  Instructor: {task.instructor}
                </p>
              </div>
              
              <span className={`px-4 py-2 rounded-lg text-sm font-semibold ${getStatusColor(task.status)}`}>
                {getStatusText(task.status)}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                <CalendarIcon className="w-4 h-4" />
                <span>
                  Fecha límite: {new Date(task.dueDate).toLocaleDateString('es-MX')}
                </span>
              </div>
              
              {task.submittedAt && (
                <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                  <ClockIcon className="w-4 h-4" />
                  <span>
                    Entregada: {new Date(task.submittedAt).toLocaleDateString('es-MX')}
                  </span>
                </div>
              )}
              
              <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                <span>📊</span>
                <span>Puntuación máxima: {task.maxScore} puntos</span>
              </div>
            </div>
          </motion.div>

          {/* Score Card */}
          {task.status === 'graded' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-dark-800 rounded-xl p-6 shadow-lg"
            >
              <div className="text-center mb-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 10 }}
                  className={`text-4xl font-bold mb-2 ${getScoreColor(task.score, task.maxScore)}`}
                >
                  {task.score}/{task.maxScore}
                </motion.div>
                <div className="flex items-center justify-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <StarIcon
                      key={i}
                      className={`w-5 h-5 ${
                        i < Math.floor((task.score / task.maxScore) * 5)
                          ? 'text-primary-gold fill-current'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                  {Math.round((task.score / task.maxScore) * 100)}% - 
                  {task.score >= 90 ? ' Excelente' : 
                   task.score >= 80 ? ' Muy Bueno' : 
                   task.score >= 70 ? ' Bueno' : ' Necesita Mejorar'}
                </p>
              </div>

              {/* Feedback */}
              <div className="bg-light-100 dark:bg-dark-900 rounded-lg p-4">
                <h3 className="font-semibold text-dark-900 dark:text-white mb-2 flex items-center space-x-2">
                  <ChatBubbleLeftRightIcon className="w-5 h-5 text-primary-orange" />
                  <span>Retroalimentación del Instructor:</span>
                </h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                  {task.feedback}
                </p>
              </div>
            </motion.div>
          )}

          {/* Rubric */}
          {task.status === 'graded' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white dark:bg-dark-800 rounded-xl p-6 shadow-lg"
            >
              <h2 className="text-xl font-bold text-dark-900 dark:text-white mb-6">
                Criterios de Evaluación Detallados
              </h2>
              
              <div className="space-y-4">
                {task.rubric.map((criteria, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="border border-light-300 dark:border-dark-700 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-dark-900 dark:text-white">
                        {criteria.criteria}
                      </h3>
                      <span className={`font-bold ${getScoreColor(criteria.earnedPoints, criteria.maxPoints)}`}>
                        {criteria.earnedPoints}/{criteria.maxPoints}
                      </span>
                    </div>
                    
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-2">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(criteria.earnedPoints / criteria.maxPoints) * 100}%` }}
                        transition={{ duration: 1, delay: index * 0.2 }}
                        className="bg-gradient-to-r from-primary-orange to-primary-amber h-2 rounded-full"
                      ></motion.div>
                    </div>
                    
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      {criteria.feedback}
                    </p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Submissions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-dark-800 rounded-xl p-6 shadow-lg"
          >
            <h2 className="text-xl font-bold text-dark-900 dark:text-white mb-6">
              Archivos Entregados
            </h2>
            
            {task.submissions.length > 0 ? (
              <div className="space-y-3">
                {task.submissions.map((submission) => (
                  <motion.div
                    key={submission.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    whileHover={{ scale: 1.01 }}
                    className="flex items-center justify-between p-4 bg-light-100 dark:bg-dark-900 rounded-lg hover:shadow-md transition-all"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-primary-orange/20 rounded-lg flex items-center justify-center">
                        {submission.type === 'file' ? (
                          <DocumentTextIcon className="w-5 h-5 text-primary-orange" />
                        ) : (
                          <EyeIcon className="w-5 h-5 text-primary-orange" />
                        )}
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-dark-900 dark:text-white">
                          {submission.name}
                        </h4>
                        <div className="flex items-center space-x-2 text-xs text-gray-500">
                          <span>
                            Entregado: {new Date(submission.submittedAt).toLocaleDateString('es-MX')}
                          </span>
                          {submission.size && (
                            <>
                              <span>•</span>
                              <span>{submission.size}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      {submission.type === 'file' ? (
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => {
                            console.log('Descargando:', submission.name);
                            toast.success('Descargando archivo...');
                          }}
                          className="flex items-center space-x-1 px-3 py-2 bg-primary-orange text-white rounded-lg hover:bg-primary-orange/90 transition-colors"
                        >
                          <DocumentArrowDownIcon className="w-4 h-4" />
                          <span>Descargar</span>
                        </motion.button>
                      ) : (
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => window.open(submission.url, '_blank')}
                          className="flex items-center space-x-1 px-3 py-2 bg-primary-orange text-white rounded-lg hover:bg-primary-orange/90 transition-colors"
                        >
                          <EyeIcon className="w-4 h-4" />
                          <span>Ver</span>
                        </motion.button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <DocumentTextIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-dark-900 dark:text-white mb-2">
                  No hay entregas
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Aún no has entregado esta tarea
                </p>
                <button
                  onClick={() => navigate(`/tareas/${taskId}/entregar`)}
                  className="px-6 py-3 bg-primary-orange text-white rounded-lg hover:bg-primary-orange/90 transition-colors"
                >
                  Entregar Tarea
                </button>
              </div>
            )}
          </motion.div>

          {/* Instructor Comments */}
          {task.instructorComments.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white dark:bg-dark-800 rounded-xl p-6 shadow-lg"
            >
              <h2 className="text-xl font-bold text-dark-900 dark:text-white mb-6 flex items-center space-x-2">
                <ChatBubbleLeftRightIcon className="w-6 h-6 text-primary-orange" />
                <span>Comentarios del Instructor</span>
              </h2>
              
              <div className="space-y-4">
                {task.instructorComments.map((comment) => (
                  <motion.div
                    key={comment.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-start space-x-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800"
                  >
                    <div className="w-10 h-10 bg-primary-orange rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">
                        {comment.author.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="font-semibold text-dark-900 dark:text-white">
                          {comment.author}
                        </span>
                        <span className="px-2 py-1 bg-primary-orange/10 text-primary-orange rounded text-xs">
                          Instructor
                        </span>
                        <span className="text-gray-500 text-xs">
                          {new Date(comment.time).toLocaleDateString('es-MX')}
                        </span>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400">
                        {comment.content}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex justify-center space-x-4"
          >
            {task.status === 'pending' && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate(`/tareas/${taskId}/entregar`)}
                className="flex items-center space-x-2 px-6 py-3 bg-primary-orange text-white rounded-lg hover:bg-primary-orange/90 transition-colors font-semibold"
              >
                <PencilSquareIcon className="w-5 h-5" />
                <span>Entregar Tarea</span>
              </motion.button>
            )}
            
            <button
              onClick={() => navigate(`/curso/${task.course}/aprender`)}
              className="px-6 py-3 border border-light-300 dark:border-dark-700 text-dark-900 dark:text-white rounded-lg hover:bg-light-100 dark:hover:bg-dark-700 transition-colors"
            >
              Volver al Curso
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetailPage;