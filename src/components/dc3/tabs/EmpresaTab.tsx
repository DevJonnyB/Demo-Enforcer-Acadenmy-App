import React from 'react';
import { Building2 } from 'lucide-react';
import type { DC3FormData } from '../types';
import { TAMANOS_EMPRESA, ENTIDADES_FEDERATIVAS } from '../data/catalogos';

interface EmpresaTabProps {
  data: DC3FormData['empresa'];
  onChange: (data: Partial<DC3FormData['empresa']>) => void;
}

export const EmpresaTab: React.FC<EmpresaTabProps> = ({ data, onChange }) => {
  return (
    <div className="space-y-6">
      <section>
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Building2 className="w-5 h-5 text-[#E05A2A]" />
          Datos de la Empresa
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">Razón social *</label>
            <input
              type="text"
              value={data.razonSocial}
              onChange={(e) => onChange({ razonSocial: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">RFC *</label>
            <input
              type="text"
              value={data.rfc}
              onChange={(e) => onChange({ rfc: e.target.value.toUpperCase() })}
              maxLength={13}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800 uppercase"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Registro patronal *</label>
            <input
              type="text"
              value={data.registroPatronal}
              onChange={(e) => onChange({ registroPatronal: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Rama/Actividad *</label>
            <input
              type="text"
              value={data.ramaActividad}
              onChange={(e) => onChange({ ramaActividad: e.target.value })}
              placeholder="Ej: Extracción de petróleo y gas"
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Tamaño *</label>
            <select
              value={data.tamaño}
              onChange={(e) => onChange({ tamaño: e.target.value as any })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            >
              {TAMANOS_EMPRESA.map(t => (
                <option key={t.valor} value={t.valor}>{t.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Número de trabajadores *</label>
            <input
              type="number"
              value={data.numeroTrabajadores}
              onChange={(e) => onChange({ numeroTrabajadores: parseInt(e.target.value) || 1 })}
              min="1"
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            />
          </div>

          <div className="md:col-span-2">
            <h4 className="font-semibold mt-4 mb-3">Domicilio Fiscal</h4>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">Calle y número *</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={data.domicilioFiscal.calle}
                onChange={(e) => onChange({ 
                  domicilioFiscal: { ...data.domicilioFiscal, calle: e.target.value }
                })}
                placeholder="Calle"
                className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
              />
              <input
                type="text"
                value={data.domicilioFiscal.numero}
                onChange={(e) => onChange({ 
                  domicilioFiscal: { ...data.domicilioFiscal, numero: e.target.value }
                })}
                placeholder="Número"
                className="w-32 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Colonia *</label>
            <input
              type="text"
              value={data.domicilioFiscal.colonia}
              onChange={(e) => onChange({ 
                domicilioFiscal: { ...data.domicilioFiscal, colonia: e.target.value }
              })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Código Postal *</label>
            <input
              type="text"
              value={data.domicilioFiscal.codigoPostal}
              onChange={(e) => onChange({ 
                domicilioFiscal: { ...data.domicilioFiscal, codigoPostal: e.target.value }
              })}
              maxLength={5}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Municipio *</label>
            <input
              type="text"
              value={data.domicilioFiscal.municipio}
              onChange={(e) => onChange({ 
                domicilioFiscal: { ...data.domicilioFiscal, municipio: e.target.value }
              })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Entidad *</label>
            <select
              value={data.domicilioFiscal.entidad}
              onChange={(e) => onChange({ 
                domicilioFiscal: { ...data.domicilioFiscal, entidad: e.target.value }
              })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            >
              <option value="">Seleccione...</option>
              {ENTIDADES_FEDERATIVAS.map(e => (
                <option key={e.codigo} value={e.nombre}>{e.nombre}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">Teléfono *</label>
            <input
              type="tel"
              value={data.telefono}
              onChange={(e) => onChange({ telefono: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            />
          </div>

          <div className="md:col-span-2">
            <h4 className="font-semibold mt-4 mb-3">Representante Legal</h4>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">Nombre completo *</label>
            <input
              type="text"
              value={data.representanteLegal.nombre}
              onChange={(e) => onChange({ 
                representanteLegal: { ...data.representanteLegal, nombre: e.target.value }
              })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">CURP *</label>
            <input
              type="text"
              value={data.representanteLegal.curp}
              onChange={(e) => onChange({ 
                representanteLegal: { ...data.representanteLegal, curp: e.target.value.toUpperCase() }
              })}
              maxLength={18}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800 uppercase"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Puesto *</label>
            <input
              type="text"
              value={data.representanteLegal.puesto}
              onChange={(e) => onChange({ 
                representanteLegal: { ...data.representanteLegal, puesto: e.target.value }
              })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
