import React, { useRef, useState } from 'react';
import { FileText, Upload, X, CheckCircle2 } from 'lucide-react';
import type { DC3FormData } from '../types';
import SignatureCanvas from 'react-signature-canvas';

interface FirmasTabProps {
  data: DC3FormData['firmas'];
  onChange: (data: Partial<DC3FormData['firmas']>) => void;
  fullFormData: DC3FormData;
}

export const FirmasTab: React.FC<FirmasTabProps> = ({ data, onChange, fullFormData }) => {
  const [activeSignature, setActiveSignature] = useState<'trabajador' | 'instructor' | 'representanteLegal' | null>(null);
  const sigCanvas = useRef<SignatureCanvas>(null);

  const handleSaveSignature = () => {
    if (sigCanvas.current && activeSignature) {
      const dataURL = sigCanvas.current.toDataURL();
      onChange({
        [activeSignature]: {
          data: dataURL,
          nombre: activeSignature === 'trabajador' 
            ? fullFormData.trabajador.nombreCompleto 
            : activeSignature === 'instructor'
            ? fullFormData.instructor.nombreCompleto
            : fullFormData.empresa.representanteLegal.nombre,
          fecha: new Date().toISOString()
        }
      });
      setActiveSignature(null);
    }
  };

  const handleClearSignature = (type: 'trabajador' | 'instructor' | 'representanteLegal') => {
    onChange({ [type]: undefined });
  };

  return (
    <div className="space-y-6">
      <section>
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-[#E05A2A]" />
          Firmas y Validación
        </h3>

        {/* Declaración */}
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg mb-6">
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={fullFormData.declaracion.aceptada}
              onChange={() => {/* handled by parent */}}
              className="mt-1 w-4 h-4 text-[#E05A2A] focus:ring-[#E05A2A]"
            />
            <div>
                <p className="text-sm text-gray-700 dark:text-gray-100">
                {fullFormData.declaracion.texto}
              </p>
                <p className="text-xs text-gray-500 dark:text-gray-200 mt-2">
                Fecha: {fullFormData.declaracion.fecha}
              </p>
            </div>
          </div>
        </div>

        {/* Firmas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Firma del trabajador */}
          <div className="border rounded-lg p-4">
            <h4 className="font-semibold mb-3">Firma del Trabajador</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              {fullFormData.trabajador.nombreCompleto}
            </p>
            {data.trabajador ? (
              <div className="relative">
                <img src={data.trabajador.data} alt="Firma" className="w-full h-32 object-contain border rounded" />
                <button
                  onClick={() => handleClearSignature('trabajador')}
                  className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-2 mt-2 text-green-600">
                  <CheckCircle2 className="w-4 h-4" />
                  <span className="text-xs">Firmado</span>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setActiveSignature('trabajador')}
                className="w-full py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-[#E05A2A] transition-colors flex items-center justify-center gap-2"
              >
                <Upload className="w-5 h-5" />
                <span>Firmar</span>
              </button>
            )}
          </div>

          {/* Firma del instructor */}
          <div className="border rounded-lg p-4">
            <h4 className="font-semibold mb-3">Firma del Instructor</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              {fullFormData.instructor.nombreCompleto}
            </p>
            {data.instructor ? (
              <div className="relative">
                <img src={data.instructor.data} alt="Firma" className="w-full h-32 object-contain border rounded" />
                <button
                  onClick={() => handleClearSignature('instructor')}
                  className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-2 mt-2 text-green-600">
                  <CheckCircle2 className="w-4 h-4" />
                  <span className="text-xs">Firmado</span>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setActiveSignature('instructor')}
                className="w-full py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-[#E05A2A] transition-colors flex items-center justify-center gap-2"
              >
                <Upload className="w-5 h-5" />
                <span>Firmar</span>
              </button>
            )}
          </div>

          {/* Firma del representante legal */}
          <div className="border rounded-lg p-4">
            <h4 className="font-semibold mb-3">Firma del Representante Legal</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              {fullFormData.empresa.representanteLegal.nombre}
            </p>
            {data.representanteLegal ? (
              <div className="relative">
                <img src={data.representanteLegal.data} alt="Firma" className="w-full h-32 object-contain border rounded" />
                <button
                  onClick={() => handleClearSignature('representanteLegal')}
                  className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-2 mt-2 text-green-600">
                  <CheckCircle2 className="w-4 h-4" />
                  <span className="text-xs">Firmado</span>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setActiveSignature('representanteLegal')}
                className="w-full py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-[#E05A2A] transition-colors flex items-center justify-center gap-2"
              >
                <Upload className="w-5 h-5" />
                <span>Firmar</span>
              </button>
            )}
          </div>

          {/* Observaciones */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">Observaciones (opcional)</label>
            <textarea
              value={fullFormData.observaciones || ''}
              rows={4}
              placeholder="Información adicional relevante..."
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            />
          </div>
        </div>
      </section>

      {/* Modal de firma */}
      {activeSignature && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Capturar Firma</h3>
            
            <div className="border border-gray-300 dark:border-gray-600 rounded-lg mb-4">
              <SignatureCanvas
                ref={sigCanvas}
                canvasProps={{
                  className: 'w-full h-48 cursor-crosshair'
                }}
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => sigCanvas.current?.clear()}
                className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                Limpiar
              </button>
              <button
                onClick={() => setActiveSignature(null)}
                className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveSignature}
                className="flex-1 px-4 py-2 bg-[#E05A2A] text-white rounded-lg hover:bg-[#D04A1A] transition-colors"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
