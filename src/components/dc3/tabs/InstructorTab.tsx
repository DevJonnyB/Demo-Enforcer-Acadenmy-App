import React from 'react';
import { User, Award } from 'lucide-react';
import type { DC3FormData } from '../types';

interface InstructorTabProps {
  data: DC3FormData['instructor'];
  onChange: (data: Partial<DC3FormData['instructor']>) => void;
  fullFormData: DC3FormData;
}

export const InstructorTab: React.FC<InstructorTabProps> = ({ data, onChange, fullFormData }) => {
  return (
    <div className="space-y-6">
      <section>
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-[#E05A2A]" />
          Datos del Instructor
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">Nombre completo *</label>
            <input
              type="text"
              value={data.nombreCompleto}
              onChange={(e) => onChange({ nombreCompleto: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">CURP *</label>
            <input
              type="text"
              value={data.curp}
              onChange={(e) => onChange({ curp: e.target.value.toUpperCase() })}
              maxLength={18}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800 uppercase"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">RFC</label>
            <input
              type="text"
              value={data.rfc || ''}
              onChange={(e) => onChange({ rfc: e.target.value.toUpperCase() })}
              maxLength={13}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800 uppercase"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Número de registro STPS</label>
            <input
              type="text"
              value={data.numeroRegistro || ''}
              onChange={(e) => onChange({ numeroRegistro: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Especialidad *</label>
            <input
              type="text"
              value={data.especialidad}
              onChange={(e) => onChange({ especialidad: e.target.value })}
              placeholder="Ej: Seguridad Industrial Petrolera"
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Años de experiencia</label>
            <input
              type="number"
              value={data.experienciaAños || ''}
              onChange={(e) => onChange({ experienciaAños: parseInt(e.target.value) || undefined })}
              min="0"
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">Certificaciones</label>
            <input
              type="text"
              value={data.certificaciones.join(', ')}
              onChange={(e) => onChange({ 
                certificaciones: e.target.value.split(',').map(c => c.trim()).filter(Boolean)
              })}
              placeholder="Ej: EC0217, EC0301"
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            />
            <p className="text-xs text-gray-500 dark:text-gray-200 mt-1">Separadas por comas</p>
          </div>
        </div>
      </section>

      <section className="pt-4 border-t">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-[#E05A2A]" />
          Agente Capacitador
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">Nombre del agente capacitador *</label>
            <input
              type="text"
              value={fullFormData.agenteCapacitador.nombre}
              onChange={() => onChange({ /* handled by parent */ })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
              disabled
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Tipo *</label>
            <select
              value={fullFormData.agenteCapacitador.tipo}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
              disabled
            >
              <option value="interno">Interno</option>
              <option value="externo">Externo</option>
              <option value="mixto">Mixto</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Registro ante STPS *</label>
            <input
              type="text"
              value={fullFormData.agenteCapacitador.registroSTPS}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
              disabled
            />
          </div>
        </div>
      </section>
    </div>
  );
};
