import React, { useRef, useState } from 'react';
import { Download, X, CheckCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import html2pdf from 'html2pdf.js';

interface DC3Data {
  // Datos del trabajador
  nombreCompleto: string;
  curp: string;
  claveUnicoRegistro: string;
  ocupacionEspecifica: string;
  puesto: string;

  // Datos de la empresa
  nombreEmpresa: string;
  rfc: string;

  // Datos del programa
  nombreCurso: string;
  duracionHoras: number;
  areaTematica: string;
  nombreAgenteCapacitador: string;
  
  // Fechas
  periodoEjecucion: {
    inicio: { año: number; mes: number; dia: number };
    fin: { año: number; mes: number; dia: number };
  };
}

interface DC3GeneratorProps {
  data: DC3Data;
  onClose?: () => void;
}

export const DC3Generator: React.FC<DC3GeneratorProps> = ({ data, onClose }) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [showPreview, setShowPreview] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [pdfGenerated, setPdfGenerated] = useState(false);

  const downloadPDF = async () => {
    if (!contentRef.current || isGenerating) return;

    setIsGenerating(true);
    setPdfGenerated(false);

    try {
      const element = contentRef.current;
      
      // Configuración para html2pdf
      const options = {
        margin: [10, 10, 10, 10] as [number, number, number, number],
        filename: `DC-3_${data.nombreCompleto.replace(/\s+/g, '_')}_${new Date().getTime()}.pdf`,
        image: { type: 'jpeg' as const, quality: 0.98 },
        html2canvas: { 
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff'
        },
        jsPDF: { 
          unit: 'mm', 
          format: 'letter', 
          orientation: 'portrait' as const
        },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
      };

      // Generar y descargar el PDF
      await html2pdf().set(options).from(element).save();

      setPdfGenerated(true);
      
      // Reset después de 2 segundos
      setTimeout(() => {
        setPdfGenerated(false);
      }, 2000);

    } catch (error) {
      console.error('Error generando PDF:', error);
      alert('Hubo un error al generar el PDF. Por favor, intenta nuevamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const formatDate = (year: number, month: number, day: number) => {
    return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
  };

  return (
    <AnimatePresence>
      {showPreview && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 z-10">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Vista Previa DC-3</h2>
                <p className="text-sm text-gray-500">Constancia de Competencia o Habilidades Laborales</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={downloadPDF}
                  disabled={isGenerating}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    pdfGenerated
                      ? 'bg-emerald-500 text-white'
                      : isGenerating
                      ? 'bg-gray-400 text-white cursor-not-allowed'
                      : 'bg-[#E05A2A] text-white hover:bg-orange-600'
                  }`}
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Generando...
                    </>
                  ) : pdfGenerated ? (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      ¡Descargado!
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      Descargar PDF
                    </>
                  )}
                </button>
                <button
                  onClick={() => {
                    setShowPreview(false);
                    onClose?.();
                  }}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* DC-3 Content */}
            <div ref={contentRef} className="p-8 bg-white">
              {/* Logo and Header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b-2 border-gray-300">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-full bg-[#E05A2A] flex items-center justify-center">
                    <span className="text-2xl font-bold text-white">G</span>
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-[#E05A2A]">G-PROCCE</h1>
                    <p className="text-xs text-gray-600">
                      Grupo de Profesionales Capacitadores
                    </p>
                    <p className="text-xs text-gray-600">y Consultores Externos</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-600 mb-1">
                    <p className="font-semibold">Secretaría del Trabajo</p>
                    <p>y Previsión Social</p>
                  </div>
                  <div className="px-3 py-1 bg-gray-100 rounded text-xs font-mono">
                    STPS-{new Date().getFullYear()}
                  </div>
                </div>
              </div>

              {/* Title */}
              <div className="text-center mb-6 pb-3 border-b-2 border-[#E05A2A]">
                <h2 className="text-lg font-bold text-gray-900 mb-1">FORMATO DC-3</h2>
                <p className="text-sm font-semibold text-gray-700">
                  CONSTANCIA DE COMPETENCIA O HABILIDADES LABORALES
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  De conformidad con lo dispuesto en los artículos 153-A y 153-V de la Ley Federal del Trabajo
                </p>
              </div>

              {/* Content Sections */}
              <div className="space-y-6">
                {/* Datos del Trabajador */}
                <section>
                  <h3 className="text-sm font-bold text-white bg-black p-2 mb-3">DATOS DEL TRABAJADOR</h3>
                  <table className="w-full text-sm border border-black">
                    <tbody>
                      <tr className="border-b border-black">
                        <td className="border-r border-black p-2 font-semibold w-1/3">Nombre (Apellido paterno, materno y nombre)</td>
                        <td className="p-2">{data.nombreCompleto}</td>
                      </tr>
                      <tr className="border-b border-black">
                        <td className="border-r border-black p-2 font-semibold">Clave Única de Registro de Población</td>
                        <td className="p-2">{data.curp}</td>
                      </tr>
                      <tr className="border-b border-black">
                        <td className="border-r border-black p-2 font-semibold">Ocupación específica (Catálogo Nacional de Ocupaciones)</td>
                        <td className="p-2">{data.ocupacionEspecifica}</td>
                      </tr>
                      <tr>
                        <td className="border-r border-black p-2 font-semibold">Puesto</td>
                        <td className="p-2">{data.puesto}</td>
                      </tr>
                    </tbody>
                  </table>
                </section>

                {/* Datos de la Empresa */}
                <section>
                  <h3 className="text-sm font-bold text-white bg-black p-2 mb-3">DATOS DE LA EMPRESA</h3>
                  <table className="w-full text-sm border border-black">
                    <tbody>
                      <tr className="border-b border-black">
                        <td className="border-r border-black p-2 font-semibold w-1/3">Nombre o razón social</td>
                        <td className="p-2">{data.nombreEmpresa}</td>
                      </tr>
                      <tr>
                        <td className="border-r border-black p-2 font-semibold">Registro Federal de Contribuyentes (RFC)</td>
                        <td className="p-2">{data.rfc}</td>
                      </tr>
                    </tbody>
                  </table>
                </section>

                {/* Datos del Programa */}
                <section>
                  <h3 className="text-sm font-bold text-white bg-black p-2 mb-3">DATOS DEL PROGRAMA DE CAPACITACIÓN Y ADIESTRAMIENTO</h3>
                  <table className="w-full text-sm border border-black">
                    <tbody>
                      <tr className="border-b border-black">
                        <td className="border-r border-black p-2 font-semibold">Nombre del curso</td>
                        <td className="p-2">{data.nombreCurso}</td>
                      </tr>
                      <tr className="border-b border-black">
                        <td className="border-r border-black p-2 font-semibold w-1/2">Duración en horas</td>
                        <td className="border-r border-black p-2">{data.duracionHoras}</td>
                        <td className="border-r border-black p-2 font-semibold">Período de ejecución</td>
                        <td className="p-2">
                          De {formatDate(
                            data.periodoEjecucion.inicio.año,
                            data.periodoEjecucion.inicio.mes,
                            data.periodoEjecucion.inicio.dia
                          )} a {formatDate(
                            data.periodoEjecucion.fin.año,
                            data.periodoEjecucion.fin.mes,
                            data.periodoEjecucion.fin.dia
                          )}
                        </td>
                      </tr>
                      <tr className="border-b border-black">
                        <td className="border-r border-black p-2 font-semibold">Área temática del curso</td>
                        <td className="p-2">{data.areaTematica}</td>
                      </tr>
                      <tr>
                        <td className="border-r border-black p-2 font-semibold">Nombre del Agente capacitador o STPS3/</td>
                        <td className="p-2">{data.nombreAgenteCapacitador}</td>
                      </tr>
                    </tbody>
                  </table>
                </section>

                {/* Resultado de Evaluación */}
                <section>
                  <h3 className="text-sm font-bold text-white bg-black p-2 mb-3">RESULTADO DE EVALUACIÓN</h3>
                  <table className="w-full text-sm border border-black">
                    <tbody>
                      <tr>
                        <td className="border-r border-black p-2 font-semibold w-1/3">Calificación obtenida</td>
                        <td className="p-2 text-center">
                          <div className="inline-flex items-center gap-2 px-4 py-1 bg-emerald-50 rounded">
                            <span className="text-lg font-bold text-emerald-700">✓ APROBADO</span>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </section>

                {/* Declaración */}
                <section className="mt-6 bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-justify mb-4 font-semibold text-gray-700">
                    Los datos se asientan en esta constancia bajo protesta de decir verdad, apercibidos de la responsabilidad
                    en que incurren todo aquel que no se conduce con verdad.
                  </p>

                  {/* Firmas */}
                  <div className="grid grid-cols-3 gap-8 mt-8">
                    <div className="text-center">
                      <div className="h-20 border-b-2 border-gray-400 mb-2 flex items-end justify-center pb-2">
                        <span className="text-xs text-gray-400 italic">Firma digital</span>
                      </div>
                      <p className="text-xs font-semibold text-gray-800 mt-2">Instructor o tutor</p>
                      <p className="text-xs text-gray-600">{data.nombreAgenteCapacitador}</p>
                    </div>
                    <div className="text-center">
                      <div className="h-20 border-b-2 border-gray-400 mb-2 flex items-end justify-center pb-2">
                        <span className="text-xs text-gray-400 italic">Firma digital</span>
                      </div>
                      <p className="text-xs font-semibold text-gray-800 mt-2">Patrón o representante Legal</p>
                      <p className="text-xs text-gray-600">{data.nombreEmpresa}</p>
                    </div>
                    <div className="text-center">
                      <div className="h-20 border-b-2 border-gray-400 mb-2 flex items-end justify-center pb-2">
                        <span className="text-xs text-gray-400 italic">Firma digital</span>
                      </div>
                      <p className="text-xs font-semibold text-gray-800 mt-2">Representante de los trabajadores</p>
                      <p className="text-xs text-gray-600">Comisión Mixta de Capacitación</p>
                    </div>
                  </div>
                </section>

                {/* Información de Emisión */}
                <div className="mt-6 flex items-center justify-between text-xs text-gray-600 bg-blue-50 p-3 rounded-lg">
                  <div>
                    <p className="font-semibold text-blue-900">Fecha de emisión:</p>
                    <p className="text-blue-700">
                      {new Date().toLocaleDateString('es-MX', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-blue-900">Folio de certificación:</p>
                    <p className="text-blue-700 font-mono">
                      STPS-DC3-{new Date().getFullYear()}-{Math.random().toString(36).substr(2, 9).toUpperCase()}
                    </p>
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-6 pt-4 border-t-2 border-gray-200">
                  <div className="bg-amber-50 border-l-4 border-amber-500 p-3 mb-4">
                    <p className="text-xs font-semibold text-amber-900 mb-2">INSTRUCCIONES IMPORTANTES:</p>
                    <ul className="text-xs text-amber-800 space-y-1">
                      <li>• Llenar a máquina o con letra molde legible.</li>
                      <li>• Entregar copia al trabajador dentro de los veinte días hábiles siguientes al término del curso.</li>
                      <li>• Conservar el original en el expediente del trabajador.</li>
                    </ul>
                  </div>
                  
                  <div className="text-center text-xs text-gray-500">
                    <p className="mb-1">Este documento es válido con o sin firmas autógrafas de conformidad con la Ley Federal del Trabajo</p>
                    <p className="text-[10px]">
                      Para más información visite: www.gob.mx/stps • www.g-procce.com.mx
                    </p>
                    <p className="text-[10px] text-gray-400 mt-2">
                      Documento generado electrónicamente el {new Date().toLocaleString('es-MX')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DC3Generator;
