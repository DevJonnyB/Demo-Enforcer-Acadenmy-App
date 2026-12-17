/**
 * Formulario DC-3 Completo - Multi-paso STPS 2024
 * Cumple 100% con normativa oficial
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Building2, GraduationCap, FileText, 
  ChevronRight, ChevronLeft,
  Save, FileDown, Eye, X
} from 'lucide-react';
import { DC3PDFGeneratorCompleto } from './utils/pdfGeneratorCompleto';
import type { DC3FormData } from './types';

// Importar tabs individuales (crearemos después)
import { TrabajadorTab } from './tabs/TrabajadorTab';
import { EmpresaTab } from './tabs/EmpresaTab';
import { ProgramaTab } from './tabs/ProgramaTab';
import { InstructorTab } from './tabs/InstructorTab';
import { FirmasTab } from './tabs/FirmasTab';

interface FormularioDC3CompletoProps {
  onClose?: () => void;
  draftData?: Partial<DC3FormData>;
  mode?: 'create' | 'edit';
}

type TabId = 'trabajador' | 'empresa' | 'programa' | 'instructor' | 'firmas';

interface Tab {
  id: TabId;
  label: string;
  icon: React.ReactNode;
  component: React.ComponentType<any>;
}

export const FormularioDC3Completo: React.FC<FormularioDC3CompletoProps> = ({
  onClose,
  draftData,
  mode = 'create'
}) => {
  const [activeTab, setActiveTab] = useState<TabId>('trabajador');
  const [validationErrors, setValidationErrors] = useState<Record<string, string[]>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // Datos del formulario con valores por defecto STPS
  const [formData, setFormData] = useState<DC3FormData>({
    trabajador: {
      nombreCompleto: draftData?.trabajador?.nombreCompleto || '',
      curp: draftData?.trabajador?.curp || '',
      rfc: draftData?.trabajador?.rfc || '',
      sexo: draftData?.trabajador?.sexo || 'H',
      fechaNacimiento: draftData?.trabajador?.fechaNacimiento || { año: 1990, mes: 1, dia: 1 },
      domicilio: {
        calle: draftData?.trabajador?.domicilio?.calle || '',
        numero: draftData?.trabajador?.domicilio?.numero || '',
        colonia: draftData?.trabajador?.domicilio?.colonia || '',
        codigoPostal: draftData?.trabajador?.domicilio?.codigoPostal || '',
        municipio: draftData?.trabajador?.domicilio?.municipio || '',
        entidad: draftData?.trabajador?.domicilio?.entidad || ''
      },
      telefono: draftData?.trabajador?.telefono,
      email: draftData?.trabajador?.email || '',
      escolaridad: draftData?.trabajador?.escolaridad || 'secundaria',
      ocupacionEspecifica: draftData?.trabajador?.ocupacionEspecifica || '',
      puesto: draftData?.trabajador?.puesto || '',
      area: draftData?.trabajador?.area || '',
      antiguedad: draftData?.trabajador?.antiguedad || ''
    },
    empresa: {
      razonSocial: draftData?.empresa?.razonSocial || '',
      rfc: draftData?.empresa?.rfc || '',
      registroPatronal: draftData?.empresa?.registroPatronal || '',
      ramaActividad: draftData?.empresa?.ramaActividad || '',
      tamaño: draftData?.empresa?.tamaño || 'pequeña',
      numeroTrabajadores: draftData?.empresa?.numeroTrabajadores || 1,
      domicilioFiscal: {
        calle: draftData?.empresa?.domicilioFiscal?.calle || '',
        numero: draftData?.empresa?.domicilioFiscal?.numero || '',
        colonia: draftData?.empresa?.domicilioFiscal?.colonia || '',
        codigoPostal: draftData?.empresa?.domicilioFiscal?.codigoPostal || '',
        municipio: draftData?.empresa?.domicilioFiscal?.municipio || '',
        entidad: draftData?.empresa?.domicilioFiscal?.entidad || ''
      },
      domicilioPlanta: draftData?.empresa?.domicilioPlanta,
      telefono: draftData?.empresa?.telefono || '',
      representanteLegal: {
        nombre: draftData?.empresa?.representanteLegal?.nombre || '',
        curp: draftData?.empresa?.representanteLegal?.curp || '',
        puesto: draftData?.empresa?.representanteLegal?.puesto || 'Director General'
      }
    },
    programa: {
      nombreCurso: draftData?.programa?.nombreCurso || '',
      tipoEvento: draftData?.programa?.tipoEvento || 'curso',
      areaTematica: draftData?.programa?.areaTematica || '',
      duracionHoras: draftData?.programa?.duracionHoras || 0,
      modalidad: draftData?.programa?.modalidad || 'presencial',
      periodoEjecucion: {
        inicio: draftData?.programa?.periodoEjecucion?.inicio || { año: new Date().getFullYear(), mes: 1, dia: 1 },
        fin: draftData?.programa?.periodoEjecucion?.fin || { año: new Date().getFullYear(), mes: 12, dia: 31 }
      },
      objetivoCurso: draftData?.programa?.objetivoCurso || '',
      competenciasDesarrolladas: draftData?.programa?.competenciasDesarrolladas || [],
      estandarCompetencia: draftData?.programa?.estandarCompetencia,
      evaluacion: {
        resultado: draftData?.programa?.evaluacion?.resultado || 'COMPETENTE',
        calificacion: draftData?.programa?.evaluacion?.calificacion,
        fechaEvaluacion: draftData?.programa?.evaluacion?.fechaEvaluacion || new Date().toISOString().split('T')[0],
        instrumentosEvaluacion: draftData?.programa?.evaluacion?.instrumentosEvaluacion || []
      }
    },
    instructor: {
      nombreCompleto: draftData?.instructor?.nombreCompleto || '',
      curp: draftData?.instructor?.curp || '',
      rfc: draftData?.instructor?.rfc,
      numeroRegistro: draftData?.instructor?.numeroRegistro,
      especialidad: draftData?.instructor?.especialidad || '',
      experienciaAños: draftData?.instructor?.experienciaAños,
      certificaciones: draftData?.instructor?.certificaciones || []
    },
    agenteCapacitador: {
      nombre: draftData?.agenteCapacitador?.nombre || 'Enforcer Academy',
      tipo: draftData?.agenteCapacitador?.tipo || 'interno',
      registroSTPS: draftData?.agenteCapacitador?.registroSTPS || '',
      vigenciaRegistro: draftData?.agenteCapacitador?.vigenciaRegistro
    },
    firmas: {
      trabajador: draftData?.firmas?.trabajador,
      instructor: draftData?.firmas?.instructor,
      representanteLegal: draftData?.firmas?.representanteLegal,
      representanteTrabajadores: draftData?.firmas?.representanteTrabajadores
    },
    declaracion: {
      aceptada: draftData?.declaracion?.aceptada || false,
      texto: draftData?.declaracion?.texto || 'Manifiesto bajo protesta de decir verdad que los datos asentados en el presente formato son ciertos y que se cuenta con la documentación comprobatoria correspondiente.',
      fecha: draftData?.declaracion?.fecha || new Date().toISOString().split('T')[0]
    },
    observaciones: draftData?.observaciones,
    
    // Metadata
    folio: draftData?.folio || DC3PDFGeneratorCompleto.generarFolio(),
    status: draftData?.status || 'borrador',
    createdAt: draftData?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    createdBy: draftData?.createdBy || '',
    validadoPor: draftData?.validadoPor,
    fechaEmision: draftData?.fechaEmision,
    versionFormato: '2024.1',
    requiereValidacionSTPS: draftData?.requiereValidacionSTPS || false
  });

  // Definición de tabs
  const TABS: Tab[] = useMemo(() => [
    { 
      id: 'trabajador', 
      label: 'Trabajador', 
      icon: <User className="w-5 h-5" />,
      component: TrabajadorTab
    },
    { 
      id: 'empresa', 
      label: 'Empresa', 
      icon: <Building2 className="w-5 h-5" />,
      component: EmpresaTab
    },
    { 
      id: 'programa', 
      label: 'Programa', 
      icon: <GraduationCap className="w-5 h-5" />,
      component: ProgramaTab
    },
    { 
      id: 'instructor', 
      label: 'Instructor', 
      icon: <User className="w-5 h-5" />,
      component: InstructorTab
    },
    { 
      id: 'firmas', 
      label: 'Firmas', 
      icon: <FileText className="w-5 h-5" />,
      component: FirmasTab
    }
  ], []);

  // Progreso del formulario
  const progress = useMemo(() => {
    const currentIndex = TABS.findIndex(t => t.id === activeTab);
    return ((currentIndex + 1) / TABS.length) * 100;
  }, [activeTab, TABS]);

  // Handler para actualizar datos
  const handleUpdateData = (section: keyof DC3FormData, data: any) => {
    setFormData(prev => ({
      ...prev,
      [section]: { ...prev[section as keyof typeof prev], ...data },
      updatedAt: new Date().toISOString()
    }));
  };

  // Navegación entre tabs
  const handleNext = () => {
    const currentIndex = TABS.findIndex(t => t.id === activeTab);
    if (currentIndex < TABS.length - 1) {
      setActiveTab(TABS[currentIndex + 1].id);
    }
  };

  const handlePrevious = () => {
    const currentIndex = TABS.findIndex(t => t.id === activeTab);
    if (currentIndex > 0) {
      setActiveTab(TABS[currentIndex - 1].id);
    }
  };

  // Generar PDF
  const handleGeneratePDF = async () => {
    setIsGenerating(true);
    try {
      const generator = new DC3PDFGeneratorCompleto();
      const pdf = await generator.generarPDF(formData);
      
      // Descargar
      const fileName = `DC-3_${formData.trabajador.nombreCompleto.replace(/\s+/g, '_')}_${formData.folio}.pdf`;
      pdf.save(fileName);
      
      // Actualizar estado
      setFormData(prev => ({
        ...prev,
        status: 'completo',
        fechaEmision: new Date().toISOString()
      }));
    } catch (error) {
      console.error('Error generando PDF:', error);
      alert('Error al generar PDF. Verifica que todos los campos requeridos estén completos.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Vista previa
  const handlePreview = async () => {
    setIsGenerating(true);
    try {
      const generator = new DC3PDFGeneratorCompleto();
      await generator.generarPDF(formData);
      const dataURL = generator.obtenerDataURL();
      
      // Abrir en nueva pestaña
      const win = window.open();
      if (win) {
        win.document.write(`<iframe width="100%" height="100%" src="${dataURL}"></iframe>`);
      }
    } catch (error) {
      console.error('Error en vista previa:', error);
      alert('Error al generar vista previa');
    } finally {
      setIsGenerating(false);
    }
  };

  // Guardar borrador
  const handleSaveDraft = () => {
    const draft = { ...formData, status: 'draft' as const };
    localStorage.setItem(`dc3-draft-${formData.folio}`, JSON.stringify(draft));
    alert('Borrador guardado correctamente');
  };

  // Renderizar tab activo
  const currentTab = TABS.find(t => t.id === activeTab);
  const TabComponent = currentTab?.component;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative w-full max-w-6xl max-h-[90vh] bg-white dark:bg-gray-900 rounded-xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#E05A2A] to-[#FF6B35] text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Formato DC-3 Oficial</h2>
              <p className="text-white/80 text-sm mt-1">
                Constancia de Competencias o Habilidades Laborales
              </p>
              <p className="text-white/60 text-xs mt-1">Folio: {formData.folio}</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Barra de progreso */}
          <div className="mt-4">
            <div className="flex justify-between text-xs text-white/80 mb-2">
              <span>Progreso del formulario</span>
              <span>{Math.round(progress)}%</span>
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

        {/* Navegación Tabs */}
        <div className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
          <div className="flex overflow-x-auto">
            {TABS.map((tab, index) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors whitespace-nowrap
                  ${activeTab === tab.id
                    ? 'bg-white dark:bg-gray-900 text-[#E05A2A] border-b-2 border-[#E05A2A]'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                  }
                `}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {index < TABS.length - 1 && (
                  <ChevronRight className="w-4 h-4 ml-2 text-gray-400" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Contenido del Tab */}
        <div className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            {TabComponent && (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <TabComponent
                  data={formData[activeTab]}
                  onChange={(data: any) => handleUpdateData(activeTab, data)}
                  errors={validationErrors[activeTab] || []}
                  fullFormData={formData}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer con acciones */}
        <div className="border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 p-6">
          <div className="flex items-center justify-between">
            {/* Navegación */}
            <div className="flex gap-3">
              <button
                onClick={handlePrevious}
                disabled={activeTab === 'trabajador'}
                className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Anterior</span>
              </button>

              <button
                onClick={handleNext}
                disabled={activeTab === 'firmas'}
                className="flex items-center gap-2 px-4 py-2 bg-[#E05A2A] text-white rounded-lg hover:bg-[#D04A1A] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <span>Siguiente</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Acciones principales */}
            <div className="flex gap-3">
              <button
                onClick={handleSaveDraft}
                className="flex items-center gap-2 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>Guardar Borrador</span>
              </button>

              <button
                onClick={handlePreview}
                disabled={isGenerating}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                <Eye className="w-4 h-4" />
                <span>Vista Previa</span>
              </button>

              <button
                onClick={handleGeneratePDF}
                disabled={isGenerating}
                className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-[#E05A2A] to-[#FF6B35] text-white rounded-lg hover:shadow-lg disabled:opacity-50 transition-all"
              >
                <FileDown className="w-4 h-4" />
                <span>{isGenerating ? 'Generando...' : 'Generar DC-3'}</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
