// ================================================
// ENFORCER ACADEMY - OfertasManager.tsx
// Gestión de ofertas para Admin e Instructor
// Permite seleccionar cursos, aplicar descuentos y publicar ofertas
// ================================================

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  X,
  Percent,
  Calendar,
  Tag,
  Eye,
  Trash2,
  Edit2,
  Plus,
  Users,
  Star,
  Clock,
  Award,
  BookOpen,
  Megaphone,
  FileText,
  CheckCircle,
} from 'lucide-react';
import { coursesData } from '../../../data/coursesData';
import { instructorsData } from '../../../data/instructorsData';
import { useOffers } from '../../../contexts/OffersContext';

// ====================================================================
// INTERFACES
// ====================================================================

interface Oferta {
  id: string; // Cambiar a string para coincidir con Offer.id
  courseId: number;
  discount: number; // Porcentaje de descuento (ej: 20 para 20%)
  startDate: string;
  endDate: string;
  isActive: boolean;
  isDraft?: boolean; // Borrador vs Publicado
  headline?: string; // Título de la oferta
  description?: string; // Descripción de la oferta
  createdBy: number; // ID del usuario que creó la oferta
  createdAt: string;
}

interface OfertasManagerProps {
  userRole: 'admin' | 'instructor';
  userId?: number; // ID del instructor actual (solo para instructor)
}

// ====================================================================
// MODAL DE VISTA PREVIA DEL CURSO
// ====================================================================

interface CoursePreviewModalProps {
  courseId: number;
  onClose: () => void;
  onCreateOferta: () => void;
}

const CoursePreviewModal: React.FC<CoursePreviewModalProps> = ({
  courseId,
  onClose,
  onCreateOferta,
}) => {
  const course = coursesData.find((c) => c.id === courseId);
  const instructor = instructorsData.find((i) => i.id === course?.instructorId);

  if (!course) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-[100] p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white dark:bg-dark-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white dark:bg-dark-800 border-b dark:border-gray-700 p-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-dark-900 dark:text-white">
                Vista Previa del Curso
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Revisa los detalles antes de crear la oferta
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-dark-700 transition"
            >
              <X className="w-6 h-6 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Course Image */}
        <div className="relative h-64 overflow-hidden">
          <img
            src={course.image}
            alt={course.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-4 left-6 text-white">
            <h3 className="text-3xl font-bold mb-2">{course.title}</h3>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                <span className="font-semibold">{course.rating}</span>
              </div>
              <div className="flex items-center gap-1">
                <Users className="w-5 h-5" />
                <span>{course.students} estudiantes</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-5 h-5" />
                <span>{course.duration}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Instructor Info */}
          {instructor && (
            <div className="bg-gradient-to-r from-[#E05A2A]/10 to-transparent p-5 rounded-xl border border-[#E05A2A]/20">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#E05A2A] to-[#d14a20] flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                  {instructor.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-bold text-dark-900 dark:text-white">
                    {instructor.name}
                  </h4>
                  <p className="text-[#E05A2A] font-semibold mb-2">
                    {instructor.title}
                  </p>
                  <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                    {instructor.experiencia}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-semibold">Especialización: </span>
                    {instructor.especializacion}
                  </p>
                  {instructor.companias && instructor.companias.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">
                        Experiencia en:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {instructor.companias.slice(0, 4).map((company, idx) => (
                          <span
                            key={idx}
                            className="text-xs bg-white dark:bg-dark-700 px-2 py-1 rounded-full border border-gray-200 dark:border-gray-600"
                          >
                            {company}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Course Details */}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-gray-50 dark:bg-dark-700 p-4 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Award className="w-5 h-5 text-[#E05A2A]" />
                <span className="font-semibold text-dark-900 dark:text-white">
                  Nivel
                </span>
              </div>
              <p className="text-gray-700 dark:text-gray-300 capitalize">
                {course.level}
              </p>
            </div>
            <div className="bg-gray-50 dark:bg-dark-700 p-4 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <BookOpen className="w-5 h-5 text-[#E05A2A]" />
                <span className="font-semibold text-dark-900 dark:text-white">
                  Categoría
                </span>
              </div>
              <p className="text-gray-700 dark:text-gray-300">
                {course.category}
              </p>
            </div>
            <div className="bg-gray-50 dark:bg-dark-700 p-4 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Tag className="w-5 h-5 text-[#E05A2A]" />
                <span className="font-semibold text-dark-900 dark:text-white">
                  Precio
                </span>
              </div>
              <p className="text-2xl font-bold text-[#E05A2A]">
                ${course.price} MXN
              </p>
            </div>
          </div>

          {/* Description */}
          {course.description && (
            <div>
              <h4 className="font-bold text-lg text-dark-900 dark:text-white mb-3 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#E05A2A]" />
                Descripción
              </h4>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                {course.description}
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="sticky bottom-0 bg-white dark:bg-dark-800 border-t dark:border-gray-700 p-6">
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-dark-700 transition font-semibold"
            >
              Cancelar
            </button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onCreateOferta}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] text-white rounded-xl font-bold hover:shadow-lg transition flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Crear Oferta para este Curso
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

// ====================================================================
// MODAL DE CREAR/EDITAR OFERTA
// ====================================================================

interface OfertaFormModalProps {
  courseId: number;
  oferta?: Oferta;
  onClose: () => void;
  onSave: (oferta: Partial<Oferta>) => void;
}

const OfertaFormModal: React.FC<OfertaFormModalProps> = ({
  courseId,
  oferta,
  onClose,
  onSave,
}) => {
  const course = coursesData.find((c) => c.id === courseId);
  const [formData, setFormData] = useState({
    discount: oferta?.discount || 0,
    startDate: oferta?.startDate || new Date().toISOString().split('T')[0],
    endDate: oferta?.endDate || '',
    isActive: oferta?.isActive ?? true,
    isDraft: false, // Publicar directamente
    headline: oferta?.headline || '',
    description: oferta?.description || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...formData, courseId });
  };

  const originalPrice = parseFloat(
    course?.price?.replace('$', '').replace(',', '') || '0'
  );
  const discountedPrice = originalPrice - (originalPrice * formData.discount) / 100;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-[110] p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        className="bg-white dark:bg-dark-800 rounded-2xl max-w-2xl w-full shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="border-b dark:border-gray-700 p-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-dark-900 dark:text-white flex items-center gap-2">
                <Megaphone className="w-6 h-6 text-[#E05A2A]" />
                {oferta ? 'Editar Oferta' : 'Crear Nueva Oferta'}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                {course?.title}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-dark-700 transition"
            >
              <X className="w-6 h-6 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Discount */}
          <div>
            <label className="block text-sm font-semibold text-dark-900 dark:text-white mb-2">
              Porcentaje de Descuento
            </label>
            <div className="relative">
              <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="number"
                min="0"
                max="100"
                value={formData.discount}
                onChange={(e) =>
                  setFormData({ ...formData, discount: Number(e.target.value) })
                }
                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-dark-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
                placeholder="0"
                required
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Ingresa un valor entre 0 y 100
            </p>
          </div>

          {/* Price Preview */}
          <div className="bg-gradient-to-r from-[#E05A2A]/10 to-transparent p-5 rounded-xl border border-[#E05A2A]/20">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Precio Original
                </p>
                <p className="text-lg line-through text-gray-500">
                  ${originalPrice.toLocaleString('es-MX')} MXN
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Precio con Descuento
                </p>
                <p className="text-3xl font-bold text-[#E05A2A]">
                  ${discountedPrice.toLocaleString()} MXN
                </p>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-[#E05A2A]/20">
              <p className="text-center text-sm font-semibold text-[#E05A2A]">
                Ahorro: ${(originalPrice - discountedPrice).toLocaleString()} MXN
                ({formData.discount}% OFF)
              </p>
            </div>
          </div>

          {/* Headline */}
          <div>
            <label className="block text-sm font-semibold text-dark-900 dark:text-white mb-2">
              Título de la Oferta
            </label>
            <input
              type="text"
              value={formData.headline}
              onChange={(e) =>
                setFormData({ ...formData, headline: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-dark-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
              placeholder="Ej: 20% OFF en Geología del Petróleo"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-dark-900 dark:text-white mb-2">
              Descripción
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-dark-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition resize-none"
              placeholder="Describe los beneficios de esta oferta..."
              required
            />
          </div>

          {/* Dates */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-dark-900 dark:text-white mb-2">
                Fecha de Inicio
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) =>
                    setFormData({ ...formData, startDate: e.target.value })
                  }
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-dark-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-dark-900 dark:text-white mb-2">
                Fecha de Fin
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) =>
                    setFormData({ ...formData, endDate: e.target.value })
                  }
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-dark-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
                  required
                />
              </div>
            </div>
          </div>

          {/* Active Toggle */}
          <div className="flex items-center justify-between bg-gradient-to-r from-green-50 to-transparent dark:from-green-900/20 p-4 rounded-xl border border-green-200 dark:border-green-800">
            <div>
              <p className="font-semibold text-dark-900 dark:text-white">
                Publicar Oferta
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {formData.isActive
                  ? '✅ Se publicará inmediatamente en el Home'
                  : '❌ Oferta desactivada (no visible)'}
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) =>
                  setFormData({ ...formData, isActive: e.target.checked })
                }
                className="sr-only peer"
              />
              <div className="w-14 h-7 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-500/20 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all dark:border-gray-600 peer-checked:bg-green-500"></div>
            </label>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-dark-700 transition font-semibold"
            >
              Cancelar
            </button>
            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] text-white rounded-xl font-bold hover:shadow-lg transition"
            >
              {oferta ? 'Guardar Cambios' : 'Crear Oferta'}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

// ====================================================================
// COMPONENTE PRINCIPAL: OfertasManager
// ====================================================================

const OfertasManager: React.FC<OfertasManagerProps> = ({ userRole, userId }) => {
  const { offers, createOffer, updateOffer, deleteOffer } = useOffers();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [previewCourseId, setPreviewCourseId] = useState<number | null>(null);
  const [editingOferta, setEditingOferta] = useState<{
    courseId: number;
    oferta?: Oferta;
  } | null>(null);
  const [view, setView] = useState<'ofertas' | 'cursos'>('ofertas');

  // Escuchar evento personalizado para cambiar a vista de creación
  React.useEffect(() => {
    const handleSwitchToCreate = () => {
      setView('cursos');
    };
    window.addEventListener('ofertas:switch-to-create', handleSwitchToCreate);
    return () => {
      window.removeEventListener('ofertas:switch-to-create', handleSwitchToCreate);
    };
  }, []);

  // Convertir ofertas del contexto (formato Offer) a formato local (Oferta)
  const ofertas = useMemo(() => {
    const mapped = offers.map(offer => ({
      id: offer.id, // Mantener como string
      courseId: offer.courseId,
      discount: offer.discount,
      startDate: offer.startDate,
      endDate: offer.endDate,
      isActive: offer.isActive,
      isDraft: offer.isDraft,
      headline: offer.headline,
      description: offer.description,
      createdBy: userId || 1,
      createdAt: offer.createdAt || new Date().toISOString(),
    }));
    console.log(`📋 [OfertasManager] ${mapped.length} ofertas cargadas`);
    return mapped;
  }, [offers, userId]);

  // Filtrar cursos según rol
  const availableCourses = useMemo(() => {
    let filtered = coursesData;

    // Si es instructor, solo mostrar sus cursos
    if (userRole === 'instructor' && userId) {
      filtered = filtered.filter((c) => c.instructorId === userId);
    }

    // Aplicar búsqueda
    if (searchTerm) {
      filtered = filtered.filter((c) =>
        c.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Aplicar filtro de categoría
    if (selectedCategory !== 'all') {
      filtered = filtered.filter((c) => c.category === selectedCategory);
    }

    return filtered;
  }, [searchTerm, selectedCategory, userRole, userId]);

  // Obtener categorías únicas
  const categories = useMemo(() => {
    const cats = new Set(coursesData.map((c) => c.category));
    return ['all', ...Array.from(cats)];
  }, []);

  // Ofertas activas con datos del curso
  const ofertasWithCourseData = useMemo(() => {
    return ofertas
      .map((oferta) => {
        const course = coursesData.find((c) => c.id === oferta.courseId);
        const instructor = instructorsData.find(
          (i) => i.id === course?.instructorId
        );
        return { ...oferta, course, instructor };
      })
      .filter((o) => o.course); // Solo ofertas con curso válido
  }, [ofertas]);

  const handleCreateOferta = async (ofertaData: Partial<Oferta> & { headline?: string; description?: string }) => {
    console.log(`🔵 [OfertasManager] INICIO crear oferta. UserRole: ${userRole}, UserId: ${userId}`);
    try {
      const newOffer = await createOffer({
        courseId: ofertaData.courseId!,
        discount: ofertaData.discount!,
        startDate: ofertaData.startDate!,
        endDate: ofertaData.endDate!,
        isActive: ofertaData.isActive ?? true,
        isDraft: false, // Siempre publicado directamente
        headline: ofertaData.headline,
        description: ofertaData.description,
        callToAction: 'Ver Oferta',
        createdByRole: userRole,
        createdById: userId,
      });
      console.log(`✅ [OfertasManager] Oferta creada exitosamente:`, newOffer);
      console.log(`📊 [OfertasManager] Total ofertas después de crear: ${offers.length + 1}`);
      setEditingOferta(null);
      // Forzar cambio a vista de ofertas para ver la nueva oferta
      setView('ofertas');
    } catch (error) {
      console.error(`❌ [OfertasManager] Error al crear oferta:`, error);
      alert('Error al crear la oferta. Por favor intenta de nuevo.');
    }
  };

  const handleEditOferta = async (ofertaData: Partial<Oferta> & { headline?: string; description?: string }) => {
    if (editingOferta?.oferta?.id) {
      console.log(`🔵 [OfertasManager] INICIO editar oferta ${editingOferta.oferta.id}`);
      try {
        const updated = await updateOffer(editingOferta.oferta.id, {
          discount: ofertaData.discount,
          startDate: ofertaData.startDate,
          endDate: ofertaData.endDate,
          isActive: ofertaData.isActive,
          isDraft: false, // Siempre publicado
          headline: ofertaData.headline,
          description: ofertaData.description,
        });
        console.log(`✏️ [OfertasManager] Oferta actualizada:`, updated);
        console.log(`📊 [OfertasManager] Total ofertas después de editar: ${offers.length}`);
      } catch (error) {
        console.error(`❌ [OfertasManager] Error al editar oferta:`, error);
        alert('Error al actualizar la oferta. Por favor intenta de nuevo.');
      }
    }
    setEditingOferta(null);
  };

  const handleDeleteOferta = async (id: string) => {
    if (window.confirm('¿Estás seguro de eliminar esta oferta?')) {
      try {
        const result = await deleteOffer(id);
        if (result) {
          console.log(`🗑️ [OfertasManager] Oferta ${id} eliminada`);
        } else {
          console.error(`❌ [OfertasManager] Error al eliminar oferta ${id}`);
        }
      } catch (error) {
        console.error(`❌ [OfertasManager] Error al eliminar oferta:`, error);
        alert('Error al eliminar la oferta. Por favor intenta de nuevo.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-dark-900 dark:text-white flex items-center gap-3">
            <Megaphone className="w-8 h-8 text-[#E05A2A]" />
            Gestión de Ofertas
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            {userRole === 'admin'
              ? 'Crea y administra ofertas para todos los cursos'
              : 'Crea y administra ofertas para tus cursos'}
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex gap-2 bg-gray-100 dark:bg-dark-700 p-1 rounded-xl">
          <button
            onClick={() => setView('ofertas')}
            className={`px-6 py-2 rounded-lg font-semibold transition ${
              view === 'ofertas'
                ? 'bg-white dark:bg-dark-800 text-[#E05A2A] shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-dark-900 dark:hover:text-white'
            }`}
          >
            Ofertas Activas ({ofertasWithCourseData.length})
          </button>
          <button
            onClick={() => setView('cursos')}
            className={`px-6 py-2 rounded-lg font-semibold transition ${
              view === 'cursos'
                ? 'bg-white dark:bg-dark-800 text-[#E05A2A] shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-dark-900 dark:hover:text-white'
            }`}
          >
            Crear Nueva Oferta
          </button>
        </div>
      </div>

      {/* Search and Filters (para vista de cursos) */}
      {view === 'cursos' && (
        <div className="bg-white dark:bg-dark-800 p-6 rounded-2xl shadow-lg border dark:border-gray-700">
          <div className="grid md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar cursos..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-dark-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
              />
            </div>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-dark-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
            >
              <option value="all">Todas las Categorías</option>
              {categories.slice(1).map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Content */}
      <AnimatePresence mode="wait">
        {view === 'ofertas' ? (
          /* Ofertas Activas View */
          <motion.div
            key="ofertas"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            {ofertasWithCourseData.length === 0 ? (
              <div className="bg-white dark:bg-dark-800 p-12 rounded-2xl shadow-lg text-center">
                <Megaphone className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-dark-900 dark:text-white mb-2">
                  No hay ofertas activas
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Comienza creando tu primera oferta
                </p>
                <button
                  onClick={() => setView('cursos')}
                  className="px-6 py-3 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] text-white rounded-xl font-bold hover:shadow-lg transition"
                >
                  Crear Primera Oferta
                </button>
              </div>
            ) : (
              ofertasWithCourseData.map((oferta) => (
                <motion.div
                  key={oferta.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white dark:bg-dark-800 p-6 rounded-2xl shadow-lg border dark:border-gray-700 hover:shadow-xl transition"
                >
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Course Image */}
                    <div className="lg:w-64 h-40 rounded-xl overflow-hidden flex-shrink-0">
                      <img
                        src={oferta.course!.image}
                        alt={oferta.course!.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Info */}
                    <div className="flex-1 space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-xl font-bold text-dark-900 dark:text-white mb-2">
                            {oferta.course!.title}
                          </h3>
                          {oferta.instructor && (
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Por {oferta.instructor.name} • {oferta.instructor.title}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              oferta.isActive
                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            }`}
                          >
                            {oferta.isActive ? '✅ Activa' : '❌ Inactiva'}
                          </span>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-4 gap-4">
                        <div className="bg-gradient-to-r from-[#E05A2A]/10 to-transparent p-3 rounded-lg">
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                            Descuento
                          </p>
                          <p className="text-2xl font-bold text-[#E05A2A]">
                            {oferta.discount}% OFF
                          </p>
                        </div>
                        <div className="bg-gray-50 dark:bg-dark-700 p-3 rounded-lg">
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                            Precio Original
                          </p>
                          <p className="text-lg font-semibold line-through text-gray-500">
                            {oferta.course!.price}
                          </p>
                        </div>
                        <div className="bg-gray-50 dark:bg-dark-700 p-3 rounded-lg">
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                            Precio Oferta
                          </p>
                          <p className="text-lg font-bold text-[#E05A2A]">
                            $
                            {(() => {
                              const price = parseFloat(
                                oferta.course!.price!.replace('$', '').replace(',', '')
                              );
                              return (price - (price * oferta.discount) / 100).toLocaleString();
                            })()}
                          </p>
                        </div>
                        <div className="bg-gray-50 dark:bg-dark-700 p-3 rounded-lg">
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                            Vigencia
                          </p>
                          <p className="text-sm font-semibold text-dark-900 dark:text-white">
                            {new Date(oferta.startDate).toLocaleDateString('es-MX')} -{' '}
                            {new Date(oferta.endDate).toLocaleDateString('es-MX')}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex lg:flex-col gap-2">
                      {/* Toggle Borrador/Publicado */}
                      <button
                        onClick={async (e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          console.log(`🔵 [OfertasManager] Click en toggle borrador para oferta ${oferta.id}`);
                          try {
                            await updateOffer(oferta.id, { isDraft: !oferta.isDraft });
                            console.log(`📝 [OfertasManager] Oferta ${oferta.id} cambió a ${!oferta.isDraft ? 'borrador' : 'publicada'}`);
                          } catch (error) {
                            console.error(`❌ [OfertasManager] Error al cambiar estado de borrador:`, error);
                            alert('Error al cambiar el estado. Por favor intenta de nuevo.');
                          }
                        }}
                        className={`flex-1 lg:flex-none px-4 py-2 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${
                          oferta.isDraft
                            ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 hover:bg-yellow-200 dark:hover:bg-yellow-900/50'
                            : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50'
                        }`}
                        title={oferta.isDraft ? 'Publicar Oferta' : 'Mover a Borrador'}
                      >
                        {oferta.isDraft ? <FileText className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                      </button>
                      
                      {/* Vista Previa */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          console.log(`🔵 [OfertasManager] Click en vista previa para curso ${oferta.courseId}`);
                          setPreviewCourseId(oferta.courseId);
                        }}
                        className="flex-1 lg:flex-none px-4 py-2 bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-dark-600 transition-all duration-200 flex items-center justify-center gap-2"
                        title="Vista Previa"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      
                      {/* Editar */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          console.log(`🔵 [OfertasManager] Click en editar para oferta ${oferta.id}`);
                          setEditingOferta({ courseId: oferta.courseId, oferta });
                        }}
                        className="flex-1 lg:flex-none px-4 py-2 bg-[#E05A2A] text-white rounded-lg hover:bg-[#d14a20] transition-all duration-200 flex items-center justify-center gap-2"
                        title="Editar"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      
                      {/* Eliminar */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          console.log(`🔵 [OfertasManager] Click en eliminar para oferta ${oferta.id}`);
                          handleDeleteOferta(oferta.id);
                        }}
                        className="flex-1 lg:flex-none px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all duration-200 flex items-center justify-center gap-2"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </motion.div>
        ) : (
          /* Cursos Grid View */
          <motion.div
            key="cursos"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {availableCourses.map((course) => {
              const instructor = instructorsData.find(
                (i) => i.id === course.instructorId
              );
              const hasOferta = ofertas.some((o) => o.courseId === course.id);

              return (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ y: -8, boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}
                  className="bg-white dark:bg-dark-800 rounded-2xl shadow-lg overflow-hidden border dark:border-gray-700 group"
                >
                  {/* Image */}
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={course.image}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    {hasOferta && (
                      <div className="absolute top-3 right-3 bg-[#E05A2A] text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                        Ya tiene oferta
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <div className="flex items-center gap-2 text-white text-sm">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-semibold">{course.rating}</span>
                        <span className="text-white/70">•</span>
                        <Users className="w-4 h-4" />
                        <span>{course.students}</span>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 space-y-3">
                    <h3 className="font-bold text-lg text-dark-900 dark:text-white line-clamp-2 min-h-[3.5rem]">
                      {course.title}
                    </h3>

                    {instructor && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-1">
                        {instructor.name}
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t dark:border-gray-700">
                      <div>
                        <p className="text-2xl font-bold text-[#E05A2A]">
                          ${course.price}
                        </p>
                        <p className="text-xs text-gray-500">MXN</p>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setPreviewCourseId(course.id)}
                        className="px-4 py-2 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] text-white rounded-lg font-semibold hover:shadow-lg transition flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        Ver Detalles
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {availableCourses.length === 0 && (
              <div className="col-span-full text-center py-12">
                <BookOpen className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-dark-900 dark:text-white mb-2">
                  No se encontraron cursos
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Intenta con otros términos de búsqueda
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <AnimatePresence>
        {previewCourseId && (
          <CoursePreviewModal
            courseId={previewCourseId}
            onClose={() => setPreviewCourseId(null)}
            onCreateOferta={() => {
              setEditingOferta({ courseId: previewCourseId });
              setPreviewCourseId(null);
            }}
          />
        )}

        {editingOferta && (
          <OfertaFormModal
            courseId={editingOferta.courseId}
            oferta={editingOferta.oferta}
            onClose={() => setEditingOferta(null)}
            onSave={editingOferta.oferta ? handleEditOferta : handleCreateOferta}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default OfertasManager;
