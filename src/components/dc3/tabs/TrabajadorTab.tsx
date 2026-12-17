import React from 'react';
import { User, MapPin, Phone, Briefcase } from 'lucide-react';
import type { DC3FormData } from '../types';
import { NIVELES_ESCOLARIDAD, OCUPACIONES_PETROLERAS } from '../data/catalogos';

interface TrabajadorTabProps {
  data: DC3FormData['trabajador'];
  onChange: (data: Partial<DC3FormData['trabajador']>) => void;
  errors?: string[];
}

export const TrabajadorTab: React.FC<TrabajadorTabProps> = ({ data, onChange, errors }) => {
  return (
    <div className="space-y-6">
      {/* Información Personal */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <User className="w-5 h-5 text-[#E05A2A]" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Información Personal
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Nombre completo */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-100 mb-2">
              Nombre completo (Apellido paterno, materno, nombre) *
            </label>
            <input
              type="text"
              value={data.nombreCompleto}
              onChange={(e) => onChange({ nombreCompleto: e.target.value })}
              placeholder="Ej: García Martínez Juan Carlos"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent"
            />
          </div>

          {/* CURP */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              CURP *
            </label>
            <input
              type="text"
              value={data.curp}
              onChange={(e) => onChange({ curp: e.target.value.toUpperCase() })}
              placeholder="GAMC850215HDFRRR01"
              maxLength={18}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent uppercase"
            />
          </div>

          {/* RFC */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              RFC
            </label>
            <input
              type="text"
              value={data.rfc || ''}
              onChange={(e) => onChange({ rfc: e.target.value.toUpperCase() })}
              placeholder="GAMC850215XXX"
              maxLength={13}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent uppercase"
            />
          </div>

          {/* Sexo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Sexo *
            </label>
            <select
              value={data.sexo}
              onChange={(e) => onChange({ sexo: e.target.value as 'H' | 'M' })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent"
            >
              <option value="H">Hombre</option>
              <option value="M">Mujer</option>
            </select>
          </div>

          {/* Fecha de Nacimiento */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Fecha de nacimiento *
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                value={data.fechaNacimiento.dia}
                onChange={(e) => onChange({ 
                  fechaNacimiento: { ...data.fechaNacimiento, dia: parseInt(e.target.value) || 1 }
                })}
                placeholder="Día"
                min="1"
                max="31"
                className="w-1/3 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A]"
              />
              <input
                type="number"
                value={data.fechaNacimiento.mes}
                onChange={(e) => onChange({ 
                  fechaNacimiento: { ...data.fechaNacimiento, mes: parseInt(e.target.value) || 1 }
                })}
                placeholder="Mes"
                min="1"
                max="12"
                className="w-1/3 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A]"
              />
              <input
                type="number"
                value={data.fechaNacimiento.año}
                onChange={(e) => onChange({ 
                  fechaNacimiento: { ...data.fechaNacimiento, año: parseInt(e.target.value) || 1990 }
                })}
                placeholder="Año"
                min="1900"
                max={new Date().getFullYear()}
                className="w-1/3 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Domicilio */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="w-5 h-5 text-[#E05A2A]" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Domicilio
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Calle *
            </label>
            <input
              type="text"
              value={data.domicilio.calle}
              onChange={(e) => onChange({ 
                domicilio: { ...data.domicilio, calle: e.target.value }
              })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Número *
            </label>
            <input
              type="text"
              value={data.domicilio.numero}
              onChange={(e) => onChange({ 
                domicilio: { ...data.domicilio, numero: e.target.value }
              })}
              placeholder="Ext / Int"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Colonia *
            </label>
            <input
              type="text"
              value={data.domicilio.colonia}
              onChange={(e) => onChange({ 
                domicilio: { ...data.domicilio, colonia: e.target.value }
              })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Código Postal *
            </label>
            <input
              type="text"
              value={data.domicilio.codigoPostal}
              onChange={(e) => onChange({ 
                domicilio: { ...data.domicilio, codigoPostal: e.target.value }
              })}
              maxLength={5}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Municipio *
            </label>
            <input
              type="text"
              value={data.domicilio.municipio}
              onChange={(e) => onChange({ 
                domicilio: { ...data.domicilio, municipio: e.target.value }
              })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Entidad federativa *
            </label>
            <input
              type="text"
              value={data.domicilio.entidad}
              onChange={(e) => onChange({ 
                domicilio: { ...data.domicilio, entidad: e.target.value }
              })}
              placeholder="Ej: Tabasco"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A]"
            />
          </div>
        </div>
      </section>

      {/* Contacto */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Phone className="w-5 h-5 text-[#E05A2A]" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Datos de Contacto
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Teléfono
            </label>
            <input
              type="tel"
              value={data.telefono || ''}
              onChange={(e) => onChange({ telefono: e.target.value })}
              placeholder="(999) 123-4567"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Correo electrónico *
            </label>
            <input
              type="email"
              value={data.email}
              onChange={(e) => onChange({ email: e.target.value })}
              placeholder="correo@ejemplo.com"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A]"
            />
          </div>
        </div>
      </section>

      {/* Información Laboral */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Briefcase className="w-5 h-5 text-[#E05A2A]" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Información Laboral
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Escolaridad *
            </label>
            <select
              value={data.escolaridad}
              onChange={(e) => onChange({ escolaridad: e.target.value as any })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A]"
            >
              {NIVELES_ESCOLARIDAD.map(nivel => (
                <option key={nivel.valor} value={nivel.valor}>
                  {nivel.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Ocupación específica (CNO) *
            </label>
            <select
              value={data.ocupacionEspecifica}
              onChange={(e) => onChange({ ocupacionEspecifica: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A]"
            >
              <option value="">Seleccione una ocupación</option>
              {OCUPACIONES_PETROLERAS.map(oc => (
                <option key={oc.codigo} value={oc.codigo}>
                  {oc.descripcion} ({oc.codigo})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Puesto *
            </label>
            <input
              type="text"
              value={data.puesto}
              onChange={(e) => onChange({ puesto: e.target.value })}
              placeholder="Ej: Operador de Producción"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Área *
            </label>
            <input
              type="text"
              value={data.area}
              onChange={(e) => onChange({ area: e.target.value })}
              placeholder="Ej: Producción"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A]"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Antigüedad en el puesto *
            </label>
            <input
              type="text"
              value={data.antiguedad}
              onChange={(e) => onChange({ antiguedad: e.target.value })}
              placeholder="Ej: 2 años 6 meses"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A]"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
