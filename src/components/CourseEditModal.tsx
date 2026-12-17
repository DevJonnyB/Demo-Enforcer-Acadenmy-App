// src/components/CourseEditModal.tsx
import React, { useState } from 'react';
import { X, Save, AlertCircle, BookOpen, DollarSign, Clock, Tag, Image as ImageIcon, Layers, Trash2, Upload, Link as LinkIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Course } from '../data/coursesData';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface CourseEditModalProps {
  course: Course;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updates: Partial<Course>) => void;
  onDelete?: (courseId: number) => void;
}

export const CourseEditModal: React.FC<CourseEditModalProps> = ({
  course,
  isOpen,
  onClose,
  onSave,
  onDelete,
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState<Partial<Course>>(course);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [imageSource, setImageSource] = useState<'url' | 'file'>('url');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(course.image);

  // Validar permisos: admin puede editar todo, instructor solo sus cursos
  const isAdmin = user?.user_metadata?.role === 'admin';
  const isInstructor = user?.user_metadata?.role === 'instructor';
  const isOwnCourse = course.instructorId === parseInt(user?.user_metadata?.id || '0');
  const canEdit = isAdmin || (isInstructor && isOwnCourse);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' || name === 'students' ? parseInt(value) : value,
    }));
    setError(null);
  };

  const handleImageUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Por favor selecciona un archivo de imagen válido');
      return;
    }

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      setError('La imagen no debe superar los 5MB');
      return;
    }

    setImageFile(file);
    const preview = URL.createObjectURL(file);
    setImagePreview(preview);
    setFormData(prev => ({
      ...prev,
      image: preview, // En producción, esto sería la URL después de subir al servidor
    }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!canEdit) {
      setError('No tienes permisos para editar este curso');
      return;
    }

    // Validaciones básicas
    if (!formData.title?.trim()) {
      setError('El título es requerido');
      return;
    }

    if (!formData.description?.trim()) {
      setError('La descripción es requerida');
      return;
    }

    if (!formData.image?.trim() && !imageFile) {
      setError('La imagen es requerida');
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      await new Promise(resolve => setTimeout(resolve, 500)); // Simular guardado
      onSave(formData);
      onClose();
    } catch (err) {
      setError('Error al guardar los cambios');
    } finally {
      setIsSaving(false);
    }
  };

  // Especificación 3.4: Eliminar con confirmación doble
  const handleDelete = async () => {
    if (!onDelete) return;
    if (deleteConfirmText !== 'ELIMINAR CURSO') {
      setError('Debes escribir "ELIMINAR CURSO" para confirmar');
      return;
    }

    setIsDeleting(true);
    setError(null);

    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      onDelete(course.id);
      console.log('📊 Analytics: course_deleted');
      setShowDeleteConfirm(false);
      onClose();
      navigate('/instructor#mis-cursos');
    } catch (err) {
      setError('Error al eliminar el curso');
    } finally {
      setIsDeleting(false);
    }
  };

  if (!canEdit) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-dark-200 rounded-lg p-6 max-w-md w-full"
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-center gap-3 text-red-400 mb-4">
            <AlertCircle className="w-6 h-6" />
            <h3 className="text-lg font-semibold">Acceso Denegado</h3>
          </div>
          <p className="text-gray-400 mb-6">
            No tienes permisos para editar este curso. 
            {isInstructor && ' Solo puedes editar tus propios cursos.'}
          </p>
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-dark-300 hover:bg-dark-400 text-white rounded-lg transition-colors"
          >
            Cerrar
          </button>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 40 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 40 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-3xl w-full my-8 border border-gray-200 dark:border-gray-800"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-8 py-6 border-b border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-[#E05A2A] to-amber-600 rounded-xl">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Editar Curso</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">Actualiza la información del curso</p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
            >
              <X className="w-6 h-6 text-gray-500 dark:text-gray-400" />
            </motion.button>
          </div>

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-8 mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-center gap-3"
            >
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
              <p className="text-red-700 dark:text-red-300 text-sm font-medium">{error}</p>
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="px-8 py-6 space-y-6">
            {/* Información básica */}
            <div className="space-y-5">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#E05A2A]" />
                Información Básica
              </h3>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Título del Curso *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title || ''}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition-all"
                  placeholder="Ej: Perforación Direccional Avanzada"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Descripción *
                </label>
                <textarea
                  name="description"
                  value={formData.description || ''}
                  onChange={handleChange}
                  rows={4}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition-all resize-none"
                  placeholder="Describe el contenido y objetivos del curso..."
                />
              </div>

              {/* Image Upload/URL */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-gray-500" />
                  Imagen de Portada *
                </label>
                
                {/* Toggle buttons */}
                <div className="flex gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => setImageSource('url')}
                    className={`flex-1 px-4 py-2 text-sm rounded-lg transition-colors flex items-center justify-center gap-2 ${
                      imageSource === 'url'
                        ? 'bg-[#E05A2A] text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    <LinkIcon className="w-4 h-4" />
                    URL
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageSource('file')}
                    className={`flex-1 px-4 py-2 text-sm rounded-lg transition-colors flex items-center justify-center gap-2 ${
                      imageSource === 'file'
                        ? 'bg-[#E05A2A] text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    <Upload className="w-4 h-4" />
                    Cargar Archivo
                  </button>
                </div>

                {/* URL Input */}
                {imageSource === 'url' ? (
                  <input
                    type="text"
                    name="image"
                    value={formData.image || ''}
                    onChange={(e) => {
                      handleChange(e);
                      setImagePreview(e.target.value);
                    }}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition-all text-sm"
                    placeholder="https://example.com/image.jpg"
                  />
                ) : (
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition-all text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#E05A2A] file:text-white hover:file:bg-[#C04A1A] file:cursor-pointer"
                    />
                    {imageFile && (
                      <p className="mt-2 text-sm text-green-600 dark:text-green-400 flex items-center gap-2">
                        <ImageIcon className="w-4 h-4" />
                        {imageFile.name}
                      </p>
                    )}
                  </div>
                )}

                {/* Image Preview */}
                {imagePreview && (
                  <div className="mt-3">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Vista previa:</p>
                    <div className="relative w-full h-48 rounded-lg overflow-hidden border border-gray-300 dark:border-gray-700">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                        onError={() => {
                          setError('No se pudo cargar la imagen. Verifica la URL.');
                          setImagePreview(null);
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Detalles del curso */}
            <div className="space-y-5 pt-4 border-t border-gray-200 dark:border-gray-800">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#E05A2A]" />
                Detalles del Curso
              </h3>

              {/* Price and Level */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-gray-500" />
                    Precio
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition-all"
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                    <Tag className="w-4 h-4 text-gray-500" />
                    Nivel
                  </label>
                  <select
                    name="level"
                    value={formData.level || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition-all"
                  >
                    <option value="Básico">Básico</option>
                    <option value="Intermedio">Intermedio</option>
                    <option value="Avanzado">Avanzado</option>
                  </select>
                </div>
              </div>

              {/* Duration and Category */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-500" />
                    Duración
                  </label>
                  <input
                    type="text"
                    name="duration"
                    value={formData.duration || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition-all"
                    placeholder="Ej: 20 horas"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                    <Tag className="w-4 h-4 text-gray-500" />
                    Categoría
                  </label>
                  <input
                    type="text"
                    name="category"
                    value={formData.category || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition-all"
                    placeholder="Ej: Perforación"
                  />
                </div>
              </div>
            </div>

            {/* Buttons - Guardar, Eliminar, Cancelar */}
            <div className="space-y-3 pt-6 border-t border-gray-200 dark:border-gray-800">
              {/* Fila 1: Guardar y Eliminar */}
              <div className="flex gap-3">
                {/* Guardar Cambios */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isSaving || isDeleting}
                  className="flex-1 px-5 py-3 bg-gradient-to-r from-[#E05A2A] to-amber-600 hover:from-[#cf4d21] hover:to-amber-700 text-white rounded-xl transition-all font-semibold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSaving ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5" />
                      Guardar Cambios
                    </>
                  )}
                </motion.button>

                {/* Eliminar Curso */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  disabled={isSaving || isDeleting}
                  className="flex-1 px-5 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-colors font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Trash2 className="w-5 h-5" />
                  Eliminar Curso
                </motion.button>
              </div>

              {/* Botón Cancelar */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={onClose}
                disabled={isSaving || isDeleting}
                className="w-full px-5 py-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-white rounded-xl transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancelar
              </motion.button>
            </div>
          </form>
        </motion.div>

        {/* Modal de Confirmación: Eliminar (con texto obligatorio) */}
        <AnimatePresence>
          {showDeleteConfirm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-10"
              onClick={() => !isDeleting && setShowDeleteConfirm(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white dark:bg-gray-900 rounded-xl p-6 max-w-md w-full mx-4 border-2 border-red-500"
                onClick={e => e.stopPropagation()}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-red-500/10">
                    <AlertCircle className="w-6 h-6 text-red-500" />
                  </div>
                  <h3 className="text-xl font-bold text-red-600 dark:text-red-400">
                    ⚠️ Confirmar Eliminación
                  </h3>
                </div>
                <div className="space-y-4 mb-6">
                  <p className="text-gray-900 dark:text-white font-semibold">
                    Esta acción es PERMANENTE y no se puede deshacer.
                  </p>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    Se eliminarán:
                  </p>
                  <ul className="text-sm text-gray-600 dark:text-gray-400 list-disc list-inside space-y-1">
                    <li>El curso y su contenido</li>
                    <li>Inscripciones de estudiantes</li>
                    <li>Materiales asociados</li>
                    <li>Certificados emitidos</li>
                    <li>Sesiones programadas</li>
                  </ul>
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                      Escribe <span className="font-mono font-bold text-red-500">ELIMINAR CURSO</span> para confirmar:
                    </label>
                    <input
                      type="text"
                      value={deleteConfirmText}
                      onChange={(e) => {
                        setDeleteConfirmText(e.target.value);
                        setError(null);
                      }}
                      placeholder="ELIMINAR CURSO"
                      disabled={isDeleting}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-red-500 transition-all font-mono disabled:opacity-50"
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setDeleteConfirmText('');
                      setError(null);
                    }}
                    disabled={isDeleting}
                    className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 text-gray-900 dark:text-white rounded-lg transition-colors disabled:opacity-50"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={isDeleting || deleteConfirmText !== 'ELIMINAR CURSO'}
                    className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isDeleting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Eliminando...
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-4 h-4" />
                        Eliminar
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
};
