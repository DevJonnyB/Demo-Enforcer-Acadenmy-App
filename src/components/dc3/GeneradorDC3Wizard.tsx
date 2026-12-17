/**
 * =====================================================
 * ENFORCER ACADEMY - Generador DC-3 Wizard
 * Sistema de ventanas modales paso a paso
 * Con selección de instructor y curso integrada
 * =====================================================
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileDown, Save, X, CheckCircle2,
  Building2, User, Award, FileText,
  ChevronRight, ChevronLeft, Upload, Search, BookOpen, GraduationCap
} from 'lucide-react';
import type { DC3FormDataLegacy } from './types';
import { coursesData, type Course } from '../../data/coursesData';
import { instructorsData, type Instructor } from '../../data/instructorsData';

// =====================================================
// INTERFACES
// =====================================================

interface GeneradorDC3WizardProps {
  onClose?: () => void;
  draftData?: Partial<DC3FormDataLegacy>;
  preselectedInstructorId?: number;
  preselectedCourseId?: number;
}

type StepId = 'seleccion' | 'trabajador' | 'empresa' | 'programa' | 'firmas';

interface WizardStep {
  id: StepId;
  label: string;
  icon: React.ReactNode;
  description: string;
}

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

export const GeneradorDC3Wizard: React.FC<GeneradorDC3WizardProps> = ({
  onClose,
  draftData,
  preselectedInstructorId,
  preselectedCourseId
}) => {
  // Estados principales
  const [currentStep, setCurrentStep] = useState<StepId>('seleccion');
  const [selectedInstructor, setSelectedInstructor] = useState<Instructor | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  
  // Búsqueda
  const [searchInstructor, setSearchInstructor] = useState('');
  const [searchCourse, setSearchCourse] = useState('');

  // Datos del formulario
  const [formData, setFormData] = useState<DC3FormDataLegacy>({
    // DATOS DEL TRABAJADOR
    nombreTrabajador: draftData?.nombreTrabajador || '',
    curp: draftData?.curp || '',
    ocupacionEspecifica: draftData?.ocupacionEspecifica || '',
    puesto: draftData?.puesto || '',
    area: draftData?.area || '',
    antigüedad: draftData?.antigüedad || '',

    // DATOS DE LA EMPRESA
    nombreEmpresa: draftData?.nombreEmpresa || 'Enforcer Academy',
    rfc: draftData?.rfc || '',
    registroPatronal: draftData?.registroPatronal || '',
    domicilioFiscal: draftData?.domicilioFiscal || '',
    representanteLegal: draftData?.representanteLegal || '',
    curpRepresentante: draftData?.curpRepresentante || '',

    // DATOS DEL PROGRAMA
    nombreCurso: draftData?.nombreCurso || '',
    duracionHoras: draftData?.duracionHoras || 0,
    modalidad: draftData?.modalidad || 'presencial',
    periodoEjecucion: {
      inicio: draftData?.periodoEjecucion?.inicio || { año: new Date().getFullYear(), mes: 1, dia: 1 },
      fin: draftData?.periodoEjecucion?.fin || { año: new Date().getFullYear(), mes: 12, dia: 31 }
    },
    competencias: draftData?.competencias || '',
    instructor: draftData?.instructor || '',
    areaTematica: draftData?.areaTematica || '',
    nombreAgenteCapacitador: 'Enforcer Academy',

    // FIRMAS
    firmas: draftData?.firmas || {},

    // METADATA
    folio: draftData?.folio || `DC3-${Date.now()}`,
    status: 'borrador' as const,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [nombreFirmaTrabajador, setNombreFirmaTrabajador] = useState(draftData?.nombreTrabajador || '');
  const [nombreFirmaInstructor, setNombreFirmaInstructor] = useState('');
  const [nombreFirmaRepresentante, setNombreFirmaRepresentante] = useState(draftData?.representanteLegal || '');
  const [savedDrafts, setSavedDrafts] = useState<DC3FormDataLegacy[]>([]);

  // Definición de pasos
  const STEPS: WizardStep[] = [
    { 
      id: 'seleccion', 
      label: 'Selección', 
      icon: <Search className="w-5 h-5" />,
      description: 'Selecciona instructor y curso'
    },
    { 
      id: 'trabajador', 
      label: 'Trabajador', 
      icon: <User className="w-5 h-5" />,
      description: 'Datos del participante'
    },
    { 
      id: 'empresa', 
      label: 'Empresa', 
      icon: <Building2 className="w-5 h-5" />,
      description: 'Información de la empresa'
    },
    { 
      id: 'programa', 
      label: 'Programa', 
      icon: <Award className="w-5 h-5" />,
      description: 'Detalles del curso'
    },
    { 
      id: 'firmas', 
      label: 'Firmas', 
      icon: <FileText className="w-5 h-5" />,
      description: 'Validación y firmas'
    }
  ];

  // Progreso
  const progress = useMemo(() => {
    const currentIndex = STEPS.findIndex(s => s.id === currentStep);
    return ((currentIndex + 1) / STEPS.length) * 100;
  }, [currentStep]);

  // Filtrado de instructores y cursos
  const filteredInstructors = useMemo(() => {
    return instructorsData.filter(inst => 
      inst.name.toLowerCase().includes(searchInstructor.toLowerCase()) ||
      inst.especializacion.toLowerCase().includes(searchInstructor.toLowerCase())
    );
  }, [searchInstructor]);

  const filteredCourses = useMemo(() => {
    return coursesData.filter(course => 
      course.title.toLowerCase().includes(searchCourse.toLowerCase()) ||
      course.category.toLowerCase().includes(searchCourse.toLowerCase())
    );
  }, [searchCourse]);

  // Pre-seleccionar si se pasan props
  useEffect(() => {
    if (preselectedInstructorId) {
      const instructor = instructorsData.find(i => i.id === preselectedInstructorId);
      if (instructor) setSelectedInstructor(instructor);
    }
    if (preselectedCourseId) {
      const course = coursesData.find(c => c.id === preselectedCourseId);
      if (course) setSelectedCourse(course);
    }
  }, [preselectedInstructorId, preselectedCourseId]);

  // Cargar borradores guardados
  useEffect(() => {
    const loadDrafts = () => {
      const drafts: DC3FormDataLegacy[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith('dc3-draft-')) {
          try {
            const draft = JSON.parse(localStorage.getItem(key) || '{}');
            drafts.push(draft);
          } catch (e) {
            console.error('Error loading draft:', e);
          }
        }
      }
      setSavedDrafts(drafts.sort((a, b) => 
        new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime()
      ));
    };
    loadDrafts();
  }, []);

  // Auto-actualizar nombres de firmantes
  useEffect(() => {
    if (formData.nombreTrabajador && !nombreFirmaTrabajador) {
      setNombreFirmaTrabajador(formData.nombreTrabajador);
    }
    if (selectedInstructor && !nombreFirmaInstructor) {
      setNombreFirmaInstructor(selectedInstructor.name);
    }
    if (formData.representanteLegal && !nombreFirmaRepresentante) {
      setNombreFirmaRepresentante(formData.representanteLegal);
    }
  }, [formData.nombreTrabajador, formData.representanteLegal, selectedInstructor]);

  // Auto-llenar datos cuando se seleccionan instructor y curso
  useEffect(() => {
    if (selectedInstructor && selectedCourse) {
      setFormData(prev => ({
        ...prev,
        instructor: selectedInstructor.name,
        nombreCurso: selectedCourse.title,
        areaTematica: selectedCourse.category,
        duracionHoras: parseInt(selectedCourse.duration) || 0,
        competencias: selectedCourse.description || ''
      }));
    }
  }, [selectedInstructor, selectedCourse]);

  // Handlers
  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleNext = () => {
    // Validar paso actual
    if (currentStep === 'seleccion' && (!selectedInstructor || !selectedCourse)) {
      alert('Por favor selecciona un instructor y un curso');
      return;
    }

    const currentIndex = STEPS.findIndex(s => s.id === currentStep);
    if (currentIndex < STEPS.length - 1) {
      setCurrentStep(STEPS[currentIndex + 1].id);
    }
  };

  const handlePrevious = () => {
    const currentIndex = STEPS.findIndex(s => s.id === currentStep);
    if (currentIndex > 0) {
      setCurrentStep(STEPS[currentIndex - 1].id);
    }
  };

  const handleGeneratePDF = () => {
    setIsGenerating(true);
    // TODO: Implementar generación de PDF
    setTimeout(() => {
      alert('PDF generado correctamente (función en desarrollo)');
      setIsGenerating(false);
    }, 2000);
  };

  const handleSaveDraft = () => {
    const draftToSave = {
      ...formData,
      status: 'borrador' as const,
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(`dc3-draft-${formData.folio}`, JSON.stringify(draftToSave));
    
    // Actualizar lista de borradores
    setSavedDrafts(prev => {
      const filtered = prev.filter(d => d.folio !== formData.folio);
      return [draftToSave, ...filtered];
    });
    
    alert(`✅ Borrador guardado correctamente\nFolio: ${formData.folio}\n\nPuedes continuar editando o cerrar y retomar después.`);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, tipo: 'trabajador' | 'instructor' | 'patron') => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
      alert('Por favor selecciona un archivo de imagen (PNG, JPG, etc.)');
      return;
    }

    // Validar tamaño (máximo 2MB)
    if (file.size > 2 * 1024 * 1024) {
      alert('El archivo es muy grande. Máximo 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      const nombreFirma = tipo === 'trabajador' ? nombreFirmaTrabajador 
                        : tipo === 'instructor' ? nombreFirmaInstructor 
                        : nombreFirmaRepresentante;

      setFormData(prev => ({
        ...prev,
        firmas: {
          ...prev.firmas,
          [tipo]: {
            tipo: 'imagen' as const,
            data: base64,
            nombre: nombreFirma,
            fecha: new Date().toISOString()
          }
        }
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveSignature = (tipo: 'trabajador' | 'instructor' | 'patron') => {
    setFormData(prev => {
      const newFirmas = { ...prev.firmas };
      delete newFirmas[tipo];
      return { ...prev, firmas: newFirmas };
    });
  };

  const handleLoadDraft = (draft: DC3FormDataLegacy) => {
    setFormData(draft);
    if (draft.nombreTrabajador) setNombreFirmaTrabajador(draft.nombreTrabajador);
    if (draft.representanteLegal) setNombreFirmaRepresentante(draft.representanteLegal);
    alert('Borrador cargado correctamente');
  };

  const handleDeleteDraft = (folio: string) => {
    if (confirm(`¿Eliminar borrador ${folio}?`)) {
      localStorage.removeItem(`dc3-draft-${folio}`);
      setSavedDrafts(prev => prev.filter(d => d.folio !== folio));
    }
  };

  // =====================================================
  // RENDERIZADO DE PASOS
  // =====================================================

  const renderStepContent = () => {
    switch (currentStep) {
      case 'seleccion':
        return (
          <div className="space-y-6">
            {/* Borradores Guardados */}
            {savedDrafts.length > 0 && (
              <section className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
                <h3 className="text-sm font-semibold mb-3 text-blue-900 dark:text-blue-100 flex items-center gap-2">
                  <Save className="w-4 h-4" />
                  Borradores Guardados ({savedDrafts.length})
                </h3>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {savedDrafts.map((draft) => (
                    <div
                      key={draft.folio}
                      className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg border border-blue-200 dark:border-gray-700"
                    >
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {draft.nombreCurso || 'Sin curso'}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          Folio: {draft.folio} • {new Date(draft.updatedAt || '').toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleLoadDraft(draft)}
                          className="px-3 py-1.5 text-xs bg-[#E05A2A] text-white rounded-lg hover:bg-[#D04A1A] transition-colors"
                        >
                          Cargar
                        </button>
                        <button
                          onClick={() => handleDeleteDraft(draft.folio || '')}
                          className="px-3 py-1.5 text-xs bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Selección de Instructor */}
            <section>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-[#E05A2A]" />
                Seleccionar Instructor
              </h3>
              
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Buscar instructor por nombre o especialización..."
                    value={searchInstructor}
                    onChange={(e) => setSearchInstructor(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-[#E05A2A] text-gray-900 dark:text-gray-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-64 overflow-y-auto">
                {filteredInstructors.map((instructor) => (
                  <motion.div
                    key={instructor.id}
                    whileHover={{ scale: 1.02 }}
                    onClick={() => setSelectedInstructor(instructor)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      selectedInstructor?.id === instructor.id
                        ? 'border-[#E05A2A] bg-[#E05A2A]/5'
                        : 'border-gray-200 dark:border-gray-700 hover:border-[#E05A2A]/50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-[#E05A2A] to-[#FF6B35] rounded-full flex items-center justify-center text-white font-bold">
                        {instructor.name.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 dark:text-gray-100">{instructor.name}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{instructor.title}</p>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{instructor.especializacion}</p>
                      </div>
                      {selectedInstructor?.id === instructor.id && (
                        <CheckCircle2 className="w-6 h-6 text-[#E05A2A] flex-shrink-0" />
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>

            {/* Selección de Curso */}
            <section>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#E05A2A]" />
                Seleccionar Curso
              </h3>
              
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Buscar curso por nombre o categoría..."
                    value={searchCourse}
                    onChange={(e) => setSearchCourse(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-[#E05A2A] text-gray-900 dark:text-gray-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-64 overflow-y-auto">
                {filteredCourses.map((course) => (
                  <motion.div
                    key={course.id}
                    whileHover={{ scale: 1.02 }}
                    onClick={() => setSelectedCourse(course)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      selectedCourse?.id === course.id
                        ? 'border-[#E05A2A] bg-[#E05A2A]/5'
                        : 'border-gray-200 dark:border-gray-700 hover:border-[#E05A2A]/50'
                    }`}
                  >
                    <div className="flex gap-3">
                      <img 
                        src={course.image} 
                        alt={course.title}
                        className="w-20 h-20 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 dark:text-gray-100 line-clamp-2">{course.title}</h4>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{course.category}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-xs bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">{course.duration}</span>
                          <span className="text-xs bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">{course.level}</span>
                        </div>
                      </div>
                      {selectedCourse?.id === course.id && (
                        <CheckCircle2 className="w-6 h-6 text-[#E05A2A] flex-shrink-0" />
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>

            {/* Resumen de selección */}
            {selectedInstructor && selectedCourse && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold text-green-900 dark:text-green-100 mb-2">Selección Completa</h4>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      <strong>Instructor:</strong> {selectedInstructor.name}
                    </p>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      <strong>Curso:</strong> {selectedCourse.title}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        );

      case 'trabajador':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-[#E05A2A]" />
              Datos del Trabajador
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Nombre Completo *</label>
                <input
                  type="text"
                  value={formData.nombreTrabajador}
                  onChange={(e) => handleInputChange('nombreTrabajador', e.target.value)}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#E05A2A]"
                  placeholder="Ej: Juan Pérez García"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">CURP</label>
                <input
                  type="text"
                  value={formData.curp}
                  onChange={(e) => handleInputChange('curp', e.target.value.toUpperCase())}
                  maxLength={18}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#E05A2A]"
                  placeholder="18 caracteres"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Ocupación Específica</label>
                <input
                  type="text"
                  value={formData.ocupacionEspecifica}
                  onChange={(e) => handleInputChange('ocupacionEspecifica', e.target.value)}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#E05A2A]"
                  placeholder="Ej: Ingeniero Petrolero"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Puesto</label>
                <input
                  type="text"
                  value={formData.puesto}
                  onChange={(e) => handleInputChange('puesto', e.target.value)}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#E05A2A]"
                  placeholder="Ej: Supervisor de Producción"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Área</label>
                <input
                  type="text"
                  value={formData.area}
                  onChange={(e) => handleInputChange('area', e.target.value)}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#E05A2A]"
                  placeholder="Ej: Operaciones"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Antigüedad</label>
                <input
                  type="text"
                  value={formData.antigüedad}
                  onChange={(e) => handleInputChange('antigüedad', e.target.value)}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#E05A2A]"
                  placeholder="Ej: 5 años"
                />
              </div>
            </div>
          </div>
        );

      case 'empresa':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#E05A2A]" />
              Datos de la Empresa
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Nombre de la Empresa *</label>
                <input
                  type="text"
                  value={formData.nombreEmpresa}
                  onChange={(e) => handleInputChange('nombreEmpresa', e.target.value)}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#E05A2A]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">RFC</label>
                <input
                  type="text"
                  value={formData.rfc}
                  onChange={(e) => handleInputChange('rfc', e.target.value.toUpperCase())}
                  maxLength={13}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#E05A2A]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Registro Patronal</label>
                <input
                  type="text"
                  value={formData.registroPatronal}
                  onChange={(e) => handleInputChange('registroPatronal', e.target.value)}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#E05A2A]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Representante Legal</label>
                <input
                  type="text"
                  value={formData.representanteLegal}
                  onChange={(e) => handleInputChange('representanteLegal', e.target.value)}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#E05A2A]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Domicilio Fiscal</label>
                <textarea
                  value={formData.domicilioFiscal}
                  onChange={(e) => handleInputChange('domicilioFiscal', e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#E05A2A]"
                />
              </div>
            </div>
          </div>
        );

      case 'programa':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-[#E05A2A]" />
              Programa de Capacitación
            </h3>

            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 mb-4">
              <p className="text-sm text-blue-700 dark:text-blue-300">
                <strong>Curso:</strong> {formData.nombreCurso}<br />
                <strong>Instructor:</strong> {formData.instructor}<br />
                <strong>Duración:</strong> {formData.duracionHoras} horas
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Modalidad</label>
                <select
                  value={formData.modalidad}
                  onChange={(e) => handleInputChange('modalidad', e.target.value)}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#E05A2A]"
                >
                  <option value="presencial">Presencial</option>
                  <option value="virtual">Virtual</option>
                  <option value="mixta">Mixta</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Área Temática</label>
                <input
                  type="text"
                  value={formData.areaTematica}
                  onChange={(e) => handleInputChange('areaTematica', e.target.value)}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#E05A2A]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Competencias Desarrolladas</label>
                <textarea
                  value={formData.competencias}
                  onChange={(e) => handleInputChange('competencias', e.target.value)}
                  rows={4}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#E05A2A]"
                />
              </div>
            </div>
          </div>
        );

      case 'firmas':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#E05A2A]" />
              Firmas y Validación
            </h3>

            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
              <p className="text-sm text-amber-700 dark:text-amber-300">
                <strong>Importante:</strong> Carga las imágenes de las firmas (PNG, JPG). Cada archivo debe ser menor a 2MB.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Firma del Trabajador */}
              <div className="border-2 border-gray-300 dark:border-gray-600 rounded-xl p-4">
                <h4 className="font-semibold mb-3 text-gray-900 dark:text-gray-100">Firma del Trabajador</h4>
                
                <div className="mb-3">
                  <label className="block text-sm font-medium mb-2">Nombre completo</label>
                  <input
                    type="text"
                    value={nombreFirmaTrabajador}
                    onChange={(e) => setNombreFirmaTrabajador(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#E05A2A]"
                    placeholder="Nombre del trabajador"
                  />
                </div>

                {formData.firmas.trabajador ? (
                  <div className="relative">
                    <img 
                      src={formData.firmas.trabajador.data} 
                      alt="Firma trabajador" 
                      className="w-full h-32 object-contain bg-white dark:bg-gray-800 border rounded-lg"
                    />
                    <button
                      onClick={() => handleRemoveSignature('trabajador')}
                      className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <div className="flex items-center gap-2 mt-2 text-green-600">
                      <CheckCircle2 className="w-4 h-4" />
                      <span className="text-xs">Firma cargada</span>
                    </div>
                  </div>
                ) : (
                  <label className="block cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'trabajador')}
                      className="hidden"
                    />
                    <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-[#E05A2A] transition-colors">
                      <Upload className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600 dark:text-gray-400">Click para cargar firma</p>
                      <p className="text-xs text-gray-500 mt-1">PNG, JPG (máx. 2MB)</p>
                    </div>
                  </label>
                )}
              </div>

              {/* Firma del Instructor */}
              <div className="border-2 border-gray-300 dark:border-gray-600 rounded-xl p-4">
                <h4 className="font-semibold mb-3 text-gray-900 dark:text-gray-100">Firma del Instructor</h4>
                
                <div className="mb-3">
                  <label className="block text-sm font-medium mb-2">Nombre completo</label>
                  <input
                    type="text"
                    value={nombreFirmaInstructor}
                    onChange={(e) => setNombreFirmaInstructor(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#E05A2A]"
                    placeholder="Nombre del instructor"
                  />
                </div>

                {formData.firmas.instructor ? (
                  <div className="relative">
                    <img 
                      src={formData.firmas.instructor.data} 
                      alt="Firma instructor" 
                      className="w-full h-32 object-contain bg-white dark:bg-gray-800 border rounded-lg"
                    />
                    <button
                      onClick={() => handleRemoveSignature('instructor')}
                      className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <div className="flex items-center gap-2 mt-2 text-green-600">
                      <CheckCircle2 className="w-4 h-4" />
                      <span className="text-xs">Firma cargada</span>
                    </div>
                  </div>
                ) : (
                  <label className="block cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'instructor')}
                      className="hidden"
                    />
                    <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-[#E05A2A] transition-colors">
                      <Upload className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600 dark:text-gray-400">Click para cargar firma</p>
                      <p className="text-xs text-gray-500 mt-1">PNG, JPG (máx. 2MB)</p>
                    </div>
                  </label>
                )}
              </div>

              {/* Firma del Representante Legal */}
              <div className="border-2 border-gray-300 dark:border-gray-600 rounded-xl p-4 md:col-span-2">
                <h4 className="font-semibold mb-3 text-gray-900 dark:text-gray-100">Firma del Representante Legal</h4>
                
                <div className="mb-3">
                  <label className="block text-sm font-medium mb-2">Nombre completo</label>
                  <input
                    type="text"
                    value={nombreFirmaRepresentante}
                    onChange={(e) => setNombreFirmaRepresentante(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#E05A2A]"
                    placeholder="Nombre del representante legal"
                  />
                </div>

                <div className="max-w-md">
                  {formData.firmas.patron ? (
                    <div className="relative">
                      <img 
                        src={formData.firmas.patron.data} 
                        alt="Firma representante" 
                        className="w-full h-32 object-contain bg-white dark:bg-gray-800 border rounded-lg"
                      />
                      <button
                        onClick={() => handleRemoveSignature('patron')}
                        className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <div className="flex items-center gap-2 mt-2 text-green-600">
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="text-xs">Firma cargada</span>
                      </div>
                    </div>
                  ) : (
                    <label className="block cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, 'patron')}
                        className="hidden"
                      />
                      <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-[#E05A2A] transition-colors">
                        <Upload className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600 dark:text-gray-400">Click para cargar firma</p>
                        <p className="text-xs text-gray-500 mt-1">PNG, JPG (máx. 2MB)</p>
                      </div>
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* Resumen de validación */}
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
              <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-3">Resumen del Documento</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-blue-700 dark:text-blue-300"><strong>Folio:</strong> {formData.folio}</span>
                </div>
                <div>
                  <span className="text-blue-700 dark:text-blue-300"><strong>Curso:</strong> {formData.nombreCurso}</span>
                </div>
                <div>
                  <span className="text-blue-700 dark:text-blue-300"><strong>Trabajador:</strong> {formData.nombreTrabajador || 'Pendiente'}</span>
                </div>
                <div>
                  <span className="text-blue-700 dark:text-blue-300"><strong>Firmas:</strong> {Object.keys(formData.firmas).length}/3</span>
                </div>
              </div>
            </div>

            {Object.keys(formData.firmas).length === 3 && (
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold text-green-900 dark:text-green-100 mb-2">✅ Listo para Generar</h4>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      Todas las firmas han sido cargadas. El DC-3 está completo y listo para emitirse.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative w-full max-w-5xl max-h-[90vh] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#E05A2A] to-[#FF6B35] text-white p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold">Generador DC-3</h2>
              <p className="text-white/80 text-sm mt-1">
                Constancia de Competencias o Habilidades Laborales
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Barra de progreso */}
          <div>
            <div className="flex justify-between text-xs text-white/80 mb-2">
              <span>{STEPS.find(s => s.id === currentStep)?.label}</span>
              <span>{Math.round(progress)}% completado</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2">
              <motion.div
                className="bg-white h-2 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        </div>

        {/* Indicador de pasos */}
        <div className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
          <div className="flex items-center justify-between">
            {STEPS.map((step, index) => (
              <React.Fragment key={step.id}>
                <div
                  className={`flex items-center gap-2 ${
                    currentStep === step.id
                      ? 'text-[#E05A2A]'
                      : STEPS.findIndex(s => s.id === currentStep) > index
                      ? 'text-green-600 dark:text-green-400'
                      : 'text-gray-400'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                      currentStep === step.id
                        ? 'border-[#E05A2A] bg-[#E05A2A]/10'
                        : STEPS.findIndex(s => s.id === currentStep) > index
                        ? 'border-green-600 bg-green-50 dark:bg-green-900/20'
                        : 'border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    {STEPS.findIndex(s => s.id === currentStep) > index ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      step.icon
                    )}
                  </div>
                  <div className="hidden md:block">
                    <p className="text-sm font-medium">{step.label}</p>
                    <p className="text-xs opacity-70">{step.description}</p>
                  </div>
                </div>
                {index < STEPS.length - 1 && (
                  <div className="flex-1 h-0.5 bg-gray-200 dark:bg-gray-700 mx-2" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Contenido */}
        <div className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {renderStepContent()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 p-6">
          <div className="flex items-center justify-between">
            <button
              onClick={handlePrevious}
              disabled={currentStep === 'seleccion'}
              className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Anterior</span>
            </button>

            <div className="flex gap-3">
              <button
                onClick={handleSaveDraft}
                className="flex items-center gap-2 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>Guardar Borrador</span>
              </button>

              {currentStep === 'firmas' ? (
                <button
                  onClick={handleGeneratePDF}
                  disabled={isGenerating}
                  className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-[#E05A2A] to-[#FF6B35] text-white rounded-xl hover:shadow-lg disabled:opacity-50 transition-all"
                >
                  <FileDown className="w-4 h-4" />
                  <span>{isGenerating ? 'Generando...' : 'Generar DC-3'}</span>
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  disabled={currentStep === 'seleccion' && (!selectedInstructor || !selectedCourse)}
                  className="flex items-center gap-2 px-6 py-2 bg-[#E05A2A] text-white rounded-xl hover:bg-[#D04A1A] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <span>Siguiente</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
