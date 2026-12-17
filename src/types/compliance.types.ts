// Compliance and DC-3 Types

export interface DC3Data {
  // Datos del Trabajador
  nombreCompleto: string;
  curp: string;
  claveUnicaRegistro: string;
  ocupacionEspecifica: string; // Código catálogo nacional
  puesto: string;
  
  // Datos de la Empresa
  nombreEmpresa: string;
  rfc: string;
  
  // Datos del Programa de Capacitación
  nombreCurso: string;
  duracionHoras: number;
  periodoEjecucion: {
    inicio: {
      año: number;
      mes: number;
      dia: number;
    };
    fin: {
      año: number;
      mes: number;
      dia: number;
    };
  };
  areaTematica: string;
  nombreAgenteCapacitador: string; // Instructor
  
  // Metadata
  fechaEmision: string;
  folioInterno: string;
  status: 'pendiente' | 'emitido' | 'validado' | 'anulado';
}

export interface Evidence {
  id: string;
  complianceId: string;
  type: 'documento' | 'foto' | 'certificado' | 'lista_asistencia' | 'evaluacion';
  fileName: string;
  fileUrl: string;
  uploadedBy: string;
  uploadedAt: string;
  description?: string;
  verified: boolean;
}

export interface ComplianceEdit {
  complianceId: string;
  field: string;
  oldValue: string;
  newValue: string;
  editedBy: string;
  editedAt: string;
  reason?: string;
}
