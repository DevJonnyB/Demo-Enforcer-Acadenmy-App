// CourseEditorModalTabs.tsx - Modal de edición con tabs para info, materiales y quizzes
import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Save, Info, FileText, HelpCircle } from 'lucide-react';
import { CourseMaterialsManager } from './CourseMaterialsManager';
import { CourseQuizzesManager } from './CourseQuizzesManager';

type TabId = 'info' | 'materials' | 'quizzes';
type LevelOption = 'Básico' | 'Intermedio' | 'Avanzado';

interface CourseFormState {
  title: string;
  instructorId: string;
  image: string;
  level: LevelOption;
  category: string;
  duration: string;
  price: string;
  description: string;
  published: boolean;
  rating: number;
}

interface InstructorRow {
  id: string;
  nombre: string | null;
}

interface CourseEditorModalTabsProps {
  mode: 'create' | 'edit';
  courseId?: string; // Required for edit mode
  form: CourseFormState;
  instructors: InstructorRow[];
  onClose: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onChange: <K extends keyof CourseFormState>(field: K, value: CourseFormState[K]) => void;
  isSubmitting: boolean;
}

const LEVEL_OPTIONS: LevelOption[] = ['Básico', 'Intermedio', 'Avanzado'];

const TABS = [
  { id: 'info' as const, label: 'Información', icon: Info },
  { id: 'materials' as const, label: 'Materiales', icon: FileText },
  { id: 'quizzes' as const, label: 'Quizzes', icon: HelpCircle },
];

export const CourseEditorModalTabs: React.FC<CourseEditorModalTabsProps> = ({
  mode,
  courseId,
  form,
  instructors,
  onClose,
  onSubmit,
  onChange,
  isSubmitting,
}) => {
  const [activeTab, setActiveTab] = useState<TabId>('info');

  // Solo mostrar tabs de materiales/quizzes en modo edición y con courseId
  const availableTabs = mode === 'edit' && courseId 
    ? TABS 
    : [TABS[0]]; // Solo "Información" en modo creación

  const renderTabContent = () => {
    switch (activeTab) {
      case 'info':
        return (
          <form onSubmit={onSubmit} className="space-y-5" id="course-form">
            <div className="grid gap-4 md:grid-cols-2">
              {/* Título */}
              <label className="flex flex-col gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                Título del curso *
                <input
                  value={form.title}
                  onChange={(event) => onChange('title', event.target.value)}
                  className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                  required
                  placeholder="Ej: Geología del Petróleo"
                />
              </label>

              {/* Instructor */}
              <label className="flex flex-col gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                Instructor *
                <select
                  value={form.instructorId}
                  onChange={(event) => onChange('instructorId', event.target.value)}
                  className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                  required
                >
                  <option value="">Seleccionar instructor</option>
                  {instructors.length === 0 ? (
                    <option value="" disabled>Sin instructores registrados</option>
                  ) : (
                    instructors.map((inst) => (
                      <option key={inst.id} value={inst.id}>
                        {inst.nombre ?? 'Instructor sin nombre'}
                      </option>
                    ))
                  )}
                </select>
              </label>

              {/* URL Portada */}
              <label className="md:col-span-2 flex flex-col gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                URL de portada
                <input
                  value={form.image}
                  onChange={(event) => onChange('image', event.target.value)}
                  className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                  placeholder="https://enforcerbckt.s3.us-east-2.amazonaws.com/..."
                />
              </label>

              {/* Categoría */}
              <label className="flex flex-col gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                Categoría *
                <input
                  value={form.category}
                  onChange={(event) => onChange('category', event.target.value)}
                  className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                  required
                  placeholder="Ej: Geología"
                />
              </label>

              {/* Nivel */}
              <label className="flex flex-col gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                Nivel *
                <select
                  value={form.level}
                  onChange={(event) => onChange('level', event.target.value as LevelOption)}
                  className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                  required
                >
                  {LEVEL_OPTIONS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </label>

              {/* Duración */}
              <label className="flex flex-col gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                Duración *
                <input
                  value={form.duration}
                  onChange={(event) => onChange('duration', event.target.value)}
                  className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                  required
                  placeholder="Ej: 60 horas"
                />
              </label>

              {/* Precio */}
              <label className="flex flex-col gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                Precio (MXN) *
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(event) => onChange('price', event.target.value)}
                  className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                  required
                  placeholder="2500"
                />
              </label>

              {/* Calificación */}
              <label className="flex flex-col gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                Calificación promedio
                <input
                  type="number"
                  min={0}
                  max={5}
                  step={0.1}
                  value={form.rating}
                  onChange={(event) => onChange('rating', Number(event.target.value))}
                  className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                  placeholder="4.5"
                />
              </label>

              {/* Descripción */}
              <label className="md:col-span-2 flex flex-col gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                Descripción *
                <textarea
                  value={form.description}
                  onChange={(event) => onChange('description', event.target.value)}
                  className="min-h-[120px] rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 resize-none"
                  required
                  placeholder="Descripción del curso..."
                />
              </label>

              {/* Publicar */}
              <label className="flex items-center gap-3 text-xs font-semibold text-gray-600 dark:text-gray-300">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(event) => onChange('published', event.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-[#E05A2A] focus:ring-[#E05A2A]"
                />
                Publicar inmediatamente
              </label>
            </div>
          </form>
        );

      case 'materials':
        return courseId ? (
          <div className="py-4">
            <CourseMaterialsManager courseId={courseId} />
          </div>
        ) : null;

      case 'quizzes':
        return courseId ? (
          <div className="py-4">
            <CourseQuizzesManager courseId={courseId} />
          </div>
        ) : null;

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {mode === 'edit' ? 'Editar Curso' : 'Nuevo Curso'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs Navigation */}
        <div className="flex gap-2 px-6 pt-4 border-b border-gray-200 dark:border-gray-700">
          {availableTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  relative px-4 py-3 flex items-center gap-2 text-sm font-medium rounded-t-lg transition-all
                  ${isActive 
                    ? 'text-[#E05A2A] bg-white dark:bg-gray-900' 
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }
                `}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E05A2A]"
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderTabContent()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer - Solo mostrar en tab de información */}
        {activeTab === 'info' && (
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end p-6 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-gray-300 px-6 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
              disabled={isSubmitting}
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="course-form"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E05A2A] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#cf4d21] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{mode === 'edit' ? 'Guardar Cambios' : 'Crear Curso'}</span>
                </>
              )}
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};
