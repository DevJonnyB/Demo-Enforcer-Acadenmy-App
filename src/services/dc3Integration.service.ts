/**
 * Servicio de integración para el Generador DC-3
 * Conecta AdminDashboard con el nuevo módulo DC-3
 */

import { DC3FormData, DC3PDFGenerator } from '../components/dc3';
import type { DC3Data } from '../types/compliance.types';

export class DC3IntegrationService {
  /**
   * Convierte datos antiguos (DC3Data) al nuevo formato (DC3FormData)
   */
  static convertLegacyToNew(legacyData: Partial<DC3Data>): Partial<DC3FormData> {
    return {
      // DATOS DEL TRABAJADOR
      nombreTrabajador: legacyData.nombreCompleto || '',
      curp: legacyData.curp || '',
      ocupacionEspecifica: legacyData.ocupacionEspecifica || '',
      puesto: legacyData.puesto || '',
      
      // DATOS DE LA EMPRESA
      nombreEmpresa: legacyData.nombreEmpresa || '',
      rfc: legacyData.rfc || '',
      
      // DATOS DEL PROGRAMA
      nombreCurso: legacyData.nombreCurso || '',
      duracionHoras: legacyData.duracionHoras || 0,
      periodoEjecucion: {
        inicio: legacyData.periodoEjecucion?.inicio || { año: 2025, mes: 1, dia: 1 },
        fin: legacyData.periodoEjecucion?.fin || { año: 2025, mes: 12, dia: 31 }
      },
      areaTematica: legacyData.areaTematica || '',
      nombreAgenteCapacitador: legacyData.nombreAgenteCapacitador || 'Enforcer Academy',
      registroAgenteCapacitador: 'REG-STPS-2024-001',
      
      // METADATA
      folio: DC3PDFGenerator.generarFolio(),
      status: 'borrador',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: ''
    };
  }

  /**
   * Valida datos antes de abrir el generador
   */
  static validateBeforeGenerate(data: Partial<DC3Data>): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!data.nombreCompleto || data.nombreCompleto.length < 5) {
      errors.push('El nombre completo es obligatorio (mínimo 5 caracteres)');
    }

    if (!data.curp || data.curp.length !== 18) {
      errors.push('El CURP debe tener exactamente 18 caracteres');
    }

    if (!data.nombreEmpresa || data.nombreEmpresa.length < 3) {
      errors.push('El nombre de la empresa es obligatorio');
    }

    if (!data.rfc || (data.rfc.length !== 12 && data.rfc.length !== 13)) {
      errors.push('El RFC debe tener 12 o 13 caracteres');
    }

    if (!data.nombreCurso) {
      errors.push('El nombre del curso es obligatorio');
    }

    if (!data.duracionHoras || data.duracionHoras <= 0) {
      errors.push('La duración en horas debe ser mayor a 0');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Genera folio compatible con sistema anterior
   */
  static generateFolio(): string {
    return DC3PDFGenerator.generarFolio();
  }

  /**
   * Obtiene lista de ocupaciones para autocomplete
   */
  static getOccupations(): Array<{codigo: string; descripcion: string}> {
    return [
      { codigo: '312201', descripcion: 'Técnico en Seguridad e Higiene' },
      { codigo: '312301', descripcion: 'Técnico en Perforación de Pozos Petroleros' },
      { codigo: '211101', descripcion: 'Ingeniero Petrolero' },
      { codigo: '831101', descripcion: 'Operador de Torre de Perforación' },
      { codigo: '312501', descripcion: 'Técnico en Detección y Manejo de H2S' }
    ];
  }

  /**
   * Obtiene áreas temáticas disponibles
   */
  static getThematicAreas(): string[] {
    return [
      'Seguridad e Higiene en el Trabajo',
      'Perforación y Terminación de Pozos',
      'Manejo de H2S y Gases Tóxicos',
      'RIGPASS - Inducción a Instalaciones Petroleras',
      'Control de Pozos',
      'Primeros Auxilios y RCP',
      'Prevención y Combate de Incendios',
      'Espacios Confinados',
      'Trabajo en Alturas'
    ];
  }
}
