import React from 'react';
import { GraduationCap } from 'lucide-react';
import type { DC3FormData } from '../types';
import { AREAS_TEMATICAS, MODALIDADES, TIPOS_EVENTO, RESULTADOS_EVALUACION } from '../data/catalogos';

interface ProgramaTabProps {
  data: DC3FormData['programa'];
  onChange: (data: Partial<DC3FormData['programa']>) => void;
}

export const ProgramaTab: React.FC<ProgramaTabProps> = ({ data, onChange }) => {
  return (
    <div className="space-y-6">
      <section>
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-[#E05A2A]" />
          Programa de Capacitación
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">Nombre del curso *</label>
            <input
              type="text"
              value={data.nombreCurso}
              onChange={(e) => onChange({ nombreCurso: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Tipo de evento *</label>
            <select
              value={data.tipoEvento}
              onChange={(e) => onChange({ tipoEvento: e.target.value as any })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            >
              {TIPOS_EVENTO.map(t => (
                <option key={t.valor} value={t.valor}>{t.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Área temática *</label>
            <select
              value={data.areaTematica}
              onChange={(e) => onChange({ areaTematica: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            >
              <option value="">Seleccione...</option>
              {AREAS_TEMATICAS.map(area => (
                <option key={area.id} value={area.nombre}>{area.nombre}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Duración (horas) *</label>
            <input
              type="number"
              value={data.duracionHoras}
              onChange={(e) => onChange({ duracionHoras: parseInt(e.target.value) || 0 })}
              min="0"
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Modalidad *</label>
            <select
              value={data.modalidad}
              onChange={(e) => onChange({ modalidad: e.target.value as any })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            >
              {MODALIDADES.map(m => (
                <option key={m.valor} value={m.valor}>{m.label}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">Periodo de ejecución *</label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-200 mb-1">Inicio</p>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={data.periodoEjecucion.inicio.dia}
                    onChange={(e) => onChange({ 
                      periodoEjecucion: { ...data.periodoEjecucion, inicio: { ...data.periodoEjecucion.inicio, dia: parseInt(e.target.value) || 1 }}
                    })}
                    placeholder="Día"
                    min="1"
                    max="31"
                    className="w-1/3 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
                  />
                  <input
                    type="number"
                    value={data.periodoEjecucion.inicio.mes}
                    onChange={(e) => onChange({ 
                      periodoEjecucion: { ...data.periodoEjecucion, inicio: { ...data.periodoEjecucion.inicio, mes: parseInt(e.target.value) || 1 }}
                    })}
                    placeholder="Mes"
                    min="1"
                    max="12"
                    className="w-1/3 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
                  />
                  <input
                    type="number"
                    value={data.periodoEjecucion.inicio.año}
                    onChange={(e) => onChange({ 
                      periodoEjecucion: { ...data.periodoEjecucion, inicio: { ...data.periodoEjecucion.inicio, año: parseInt(e.target.value) || 2024 }}
                    })}
                    placeholder="Año"
                    min="2000"
                    max="2099"
                    className="w-1/3 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
                  />
                </div>
              </div>
              
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-200 mb-1">Fin</p>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={data.periodoEjecucion.fin.dia}
                    onChange={(e) => onChange({ 
                      periodoEjecucion: { ...data.periodoEjecucion, fin: { ...data.periodoEjecucion.fin, dia: parseInt(e.target.value) || 1 }}
                    })}
                    placeholder="Día"
                    min="1"
                    max="31"
                    className="w-1/3 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
                  />
                  <input
                    type="number"
                    value={data.periodoEjecucion.fin.mes}
                    onChange={(e) => onChange({ 
                      periodoEjecucion: { ...data.periodoEjecucion, fin: { ...data.periodoEjecucion.fin, mes: parseInt(e.target.value) || 1 }}
                    })}
                    placeholder="Mes"
                    min="1"
                    max="12"
                    className="w-1/3 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
                  />
                  <input
                    type="number"
                    value={data.periodoEjecucion.fin.año}
                    onChange={(e) => onChange({ 
                      periodoEjecucion: { ...data.periodoEjecucion, fin: { ...data.periodoEjecucion.fin, año: parseInt(e.target.value) || 2024 }}
                    })}
                    placeholder="Año"
                    min="2000"
                    max="2099"
                    className="w-1/3 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">Objetivo del curso *</label>
            <textarea
              value={data.objetivoCurso}
              onChange={(e) => onChange({ objetivoCurso: e.target.value })}
              rows={3}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">Competencias desarrolladas *</label>
            <input
              type="text"
              value={data.competenciasDesarrolladas.join(', ')}
              onChange={(e) => onChange({ 
                competenciasDesarrolladas: e.target.value.split(',').map(c => c.trim()).filter(Boolean)
              })}
              placeholder="Ej: Seguridad Industrial, Control de Equipos, Análisis de Riesgos"
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            />
            <p className="text-xs text-gray-500 dark:text-gray-200 mt-1">Separadas por comas</p>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-semibold mt-4 mb-3">Evaluación</h4>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Resultado *</label>
            <select
              value={data.evaluacion.resultado}
              onChange={(e) => onChange({ 
                evaluacion: { ...data.evaluacion, resultado: e.target.value as any }
              })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            >
              {RESULTADOS_EVALUACION.map(r => (
                <option key={r.valor} value={r.valor}>{r.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Calificación</label>
            <input
              type="number"
              value={data.evaluacion.calificacion || ''}
              onChange={(e) => onChange({ 
                evaluacion: { ...data.evaluacion, calificacion: parseFloat(e.target.value) || undefined }
              })}
              min="0"
              max="100"
              step="0.1"
              placeholder="0-100"
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">Fecha de evaluación *</label>
            <input
              type="date"
              value={data.evaluacion.fechaEvaluacion}
              onChange={(e) => onChange({ 
                evaluacion: { ...data.evaluacion, fechaEvaluacion: e.target.value }
              })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E05A2A] bg-white dark:bg-gray-800"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
