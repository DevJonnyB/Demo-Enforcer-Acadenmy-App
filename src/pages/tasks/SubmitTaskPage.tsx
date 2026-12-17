import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeftIcon,
  CalendarIcon,
  LinkIcon,
  PaperClipIcon,
  CheckIcon,
  XMarkIcon,
  CloudArrowUpIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

const SubmitTaskPage: React.FC = () => {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [submission, setSubmission] = useState({
    files: [] as File[],
    urls: [''],
    comments: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Mock task data
  const task = {
    id: Number(taskId),
    title: 'Análisis de Cuenca Sedimentaria',
    course: 'Geología del Petróleo',
    description: 'Realizar un análisis completo de una cuenca sedimentaria utilizando los conceptos aprendidos en el módulo. Incluir interpretación de registros sísmicos y evaluación de potencial petrolero.',
    dueDate: '2024-01-25T23:59:00',
    maxScore: 100,
    requirements: [
      'Documento en formato PDF (máximo 10 páginas)',
      'Incluir mapas y diagramas explicativos',
      'Referencias bibliográficas actualizadas',
      'Conclusiones y recomendaciones'
    ],
    submissionTypes: ['file', 'url'],
    allowedFormats: ['.pdf', '.doc', '.docx'],
    maxFileSize: '10MB'
  };

  useEffect(() => {
    if (!user) {
      navigate('/auth/login');
      return;
    }
  }, [user, navigate]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter(file => {
      const isValidType = task.allowedFormats.some(format => 
        file.name.toLowerCase().endsWith(format.toLowerCase())
      );
      const isValidSize = file.size <= 10 * 1024 * 1024; // 10MB
      return isValidType && isValidSize;
    });

    if (validFiles.length !== files.length) {
      toast.error('Algunos archivos no cumplen con los requisitos');
    }

    setSubmission(prev => ({
      ...prev,
      files: [...prev.files, ...validFiles]
    }));
  };

  const removeFile = (index: number) => {
    setSubmission(prev => ({
      ...prev,
      files: prev.files.filter((_, i) => i !== index)
    }));
  };

  const addUrlField = () => {
    setSubmission(prev => ({
      ...prev,
      urls: [...prev.urls, '']
    }));
  };

  const updateUrl = (index: number, value: string) => {
    setSubmission(prev => ({
      ...prev,
      urls: prev.urls.map((url, i) => i === index ? value : url)
    }));
  };

  const removeUrl = (index: number) => {
    setSubmission(prev => ({
      ...prev,
      urls: prev.urls.filter((_, i) => i !== index)
    }));
  };

  const simulateUpload = async () => {
    setUploadProgress(0);
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 100));
      setUploadProgress(i);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (submission.files.length === 0 && submission.urls.filter(url => url.trim()).length === 0) {
      toast.error('Debes subir al menos un archivo o proporcionar una URL');
      return;
    }

    setIsSubmitting(true);
    setShowUploadModal(true);

    try {
      // Simulate file upload with progress
      await simulateUpload();
      
      // Mock submission to Mongo
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setIsSubmitted(true);
      toast.success('¡Tarea entregada exitosamente!');
      
      // Redirect after success
      setTimeout(() => {
        navigate(`/tareas/${taskId}`);
      }, 2000);
    } catch (error) {
      toast.error('Error al entregar la tarea');
    } finally {
      setIsSubmitting(false);
      setShowUploadModal(false);
    }
  };

  const isOverdue = new Date() > new Date(task.dueDate);
  const timeLeft = new Date(task.dueDate).getTime() - new Date().getTime();
  const daysLeft = Math.ceil(timeLeft / (1000 * 60 * 60 * 24));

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

        <div className="max-w-4xl mx-auto">
          {/* Task Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-dark-800 rounded-xl p-6 shadow-lg mb-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-dark-900 dark:text-white mb-2">
                  {task.title}
                </h1>
                <p className="text-primary-orange font-medium">{task.course}</p>
              </div>
              
              <div className={`px-4 py-2 rounded-lg text-sm font-semibold ${
                isOverdue 
                  ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100'
                  : daysLeft <= 1
                  ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100'
                  : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
              }`}>
                {isOverdue ? 'Vencida' : daysLeft <= 1 ? 'Urgente' : `${daysLeft} días restantes`}
              </div>
            </div>

            <div className="flex items-center space-x-6 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center space-x-2">
                <CalendarIcon className="w-4 h-4" />
                <span>
                  Fecha límite: {new Date(task.dueDate).toLocaleDateString('es-MX', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <span>📊</span>
                <span>Puntuación máxima: {task.maxScore} puntos</span>
              </div>
            </div>
          </motion.div>

          {/* Task Description */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-dark-800 rounded-xl p-6 shadow-lg mb-6"
          >
            <h2 className="text-xl font-bold text-dark-900 dark:text-white mb-4">
              Descripción de la Tarea
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">
              {task.description}
            </p>

            <h3 className="font-semibold text-dark-900 dark:text-white mb-3">
              Requisitos:
            </h3>
            <ul className="space-y-2">
              {task.requirements.map((req, index) => (
                <li key={index} className="flex items-start space-x-2">
                  <CheckIcon className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-600 dark:text-gray-400 text-sm">{req}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Submission Form */}
          {!isSubmitted ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white dark:bg-dark-800 rounded-xl p-6 shadow-lg"
            >
              <h2 className="text-xl font-bold text-dark-900 dark:text-white mb-6">
                Entregar Tarea
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* File Upload */}
                <div>
                  <label className="block text-sm font-medium text-dark-900 dark:text-white mb-2">
                    Subir Archivos
                  </label>
                  <div className="border-2 border-dashed border-light-300 dark:border-dark-700 rounded-lg p-6 hover:border-primary-orange transition-colors">
                    <input
                      type="file"
                      multiple
                      accept={task.allowedFormats.join(',')}
                      onChange={handleFileChange}
                      className="hidden"
                      id="file-upload"
                    />
                    <label
                      htmlFor="file-upload"
                      className="flex flex-col items-center cursor-pointer"
                    >
                      <CloudArrowUpIcon className="w-12 h-12 text-gray-400 mb-2" />
                      <span className="text-dark-900 dark:text-white font-medium">
                        Seleccionar archivos o arrastrar aquí
                      </span>
                      <span className="text-gray-500 text-sm">
                        {task.allowedFormats.join(', ')} - Máximo {task.maxFileSize}
                      </span>
                    </label>
                  </div>

                  {/* File List */}
                  {submission.files.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {submission.files.map((file, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="flex items-center justify-between p-3 bg-light-100 dark:bg-dark-900 rounded-lg"
                        >
                          <div className="flex items-center space-x-2">
                            <PaperClipIcon className="w-4 h-4 text-gray-500" />
                            <span className="text-dark-900 dark:text-white text-sm">{file.name}</span>
                            <span className="text-gray-500 text-xs">
                              ({(file.size / 1024 / 1024).toFixed(1)} MB)
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile(index)}
                            className="text-red-500 hover:text-red-700 transition-colors"
                          >
                            <XMarkIcon className="w-4 h-4" />
                          </button>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>

                {/* URL Links */}
                <div>
                  <label className="block text-sm font-medium text-dark-900 dark:text-white mb-2">
                    Enlaces (opcional)
                  </label>
                  <div className="space-y-3">
                    {submission.urls.map((url, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <div className="flex-1 relative">
                          <LinkIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input
                            type="url"
                            value={url}
                            onChange={(e) => updateUrl(index, e.target.value)}
                            placeholder="https://ejemplo.com/mi-trabajo"
                            className="w-full pl-10 pr-4 py-3 bg-light-100 dark:bg-dark-900 border border-light-300 dark:border-dark-700 rounded-lg focus:ring-2 focus:ring-primary-orange focus:border-transparent text-dark-900 dark:text-white"
                          />
                        </div>
                        {submission.urls.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeUrl(index)}
                            className="p-2 text-red-500 hover:text-red-700 transition-colors"
                          >
                            <XMarkIcon className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                    
                    <button
                      type="button"
                      onClick={addUrlField}
                      className="text-primary-orange hover:text-primary-orange/80 text-sm font-medium transition-colors"
                    >
                      + Agregar otro enlace
                    </button>
                  </div>
                </div>

                {/* Comments */}
                <div>
                  <label className="block text-sm font-medium text-dark-900 dark:text-white mb-2">
                    Comentarios adicionales
                  </label>
                  <textarea
                    value={submission.comments}
                    onChange={(e) => setSubmission(prev => ({ ...prev, comments: e.target.value }))}
                    rows={4}
                    placeholder="Explica tu enfoque, dificultades encontradas, o cualquier información adicional..."
                    className="w-full px-4 py-3 bg-light-100 dark:bg-dark-900 border border-light-300 dark:border-dark-700 rounded-lg focus:ring-2 focus:ring-primary-orange focus:border-transparent text-dark-900 dark:text-white resize-none"
                  />
                </div>

                {/* Submit Button */}
                <div className="flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => navigate('/alumno')}
                    className="px-6 py-3 border border-light-300 dark:border-dark-700 text-dark-900 dark:text-white rounded-lg hover:bg-light-100 dark:hover:bg-dark-700 transition-colors"
                  >
                    Cancelar
                  </button>
                  
                  <motion.button
                    type="submit"
                    disabled={isSubmitting || isOverdue}
                    whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                    whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                    className="px-6 py-3 bg-gradient-to-r from-primary-orange to-primary-amber text-white rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <div className="flex items-center space-x-2">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Entregando...</span>
                      </div>
                    ) : isOverdue ? (
                      'Fecha límite vencida'
                    ) : (
                      'Cargar Tarea'
                    )}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          ) : (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white dark:bg-dark-800 rounded-xl p-8 shadow-lg text-center"
            >
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckIcon className="w-8 h-8 text-green-500" />
              </div>
              <h2 className="text-xl font-bold text-dark-900 dark:text-white mb-2">
                ¡Tarea Entregada!
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Tu entrega ha sido enviada exitosamente. El instructor la revisará y te proporcionará retroalimentación.
              </p>
              <button
                onClick={() => navigate(`/tareas/${taskId}`)}
                className="px-6 py-3 bg-primary-orange text-white rounded-lg hover:bg-primary-orange/90 transition-colors"
              >
                Ver Detalles de la Tarea
              </button>
            </motion.div>
          )}

          {/* Upload Progress Modal */}
          <AnimatePresence>
            {showUploadModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  className="bg-white dark:bg-dark-800 rounded-xl p-8 max-w-md w-full text-center"
                >
                  <div className="w-16 h-16 bg-primary-orange/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CloudArrowUpIcon className="w-8 h-8 text-primary-orange" />
                  </div>
                  
                  <h3 className="text-xl font-bold text-dark-900 dark:text-white mb-4">
                    Subiendo Tarea
                  </h3>
                  
                  <div className="mb-4">
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${uploadProgress}%` }}
                        className="bg-gradient-to-r from-primary-orange to-primary-amber h-3 rounded-full"
                      ></motion.div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                      {uploadProgress}% completado
                    </p>
                  </div>
                  
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    Procesando archivos y guardando en el sistema...
                  </p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default SubmitTaskPage;