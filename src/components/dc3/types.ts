/**
 * Tipos para el Generador DC-3
 * Formato oficial STPS - Constancia de Competencia o Habilidades Laborales
 * Versión completa conforme a normativa STPS/CONOCER 2024
 */

// ========================================
// ESTRUCTURA COMPLETA DC-3
// ========================================
export interface DC3FormData {
  // I. DATOS DEL TRABAJADOR (PARTICIPANTE)
  trabajador: {
    nombreCompleto: string; // Apellido paterno, materno, nombre(s)
    curp: string; // 18 caracteres obligatorio
    rfc?: string; // Opcional para trabajador
    sexo: 'H' | 'M'; // Hombre/Mujer
    fechaNacimiento: {
      año: number;
      mes: number;
      dia: number;
    };
    domicilio: {
      calle: string;
      numero: string;
      colonia: string;
      codigoPostal: string;
      municipio: string;
      entidad: string;
    };
    telefono?: string;
    email: string;
    escolaridad: 'primaria' | 'secundaria' | 'preparatoria' | 'tecnica' | 'licenciatura' | 'posgrado' | 'ninguna';
    ocupacionEspecifica: string; // Según Catálogo Nacional de Ocupaciones
    puesto: string;
    area: string;
    antiguedad: string; // Ej: "2 años 3 meses"
  };

  // II. DATOS DE LA EMPRESA
  empresa: {
    razonSocial: string;
    rfc: string; // 12-13 caracteres con homoclave
    registroPatronal: string;
    ramaActividad: string; // Sector/giro económico
    tamaño: 'micro' | 'pequeña' | 'mediana' | 'grande';
    numeroTrabajadores: number;
    domicilioFiscal: {
      calle: string;
      numero: string;
      colonia: string;
      codigoPostal: string;
      municipio: string;
      entidad: string;
    };
    domicilioPlanta?: {
      calle: string;
      numero: string;
      colonia: string;
      codigoPostal: string;
      municipio: string;
      entidad: string;
    };
    telefono: string;
    representanteLegal: {
      nombre: string;
      curp: string;
      puesto: string;
    };
  };

  // III. DATOS DEL PROGRAMA DE CAPACITACIÓN
  programa: {
    nombreCurso: string;
    tipoEvento: 'curso' | 'taller' | 'seminario' | 'conferencia' | 'capacitacion' | 'adiestramiento';
    areaTematica: string; // Según catálogo STPS
    duracionHoras: number;
    modalidad: 'presencial' | 'virtual' | 'mixta';
    periodoEjecucion: {
      inicio: { año: number; mes: number; dia: number };
      fin: { año: number; mes: number; dia: number };
    };
    objetivoCurso: string;
    competenciasDesarrolladas: string[];
    
    // Estándar de Competencia (si aplica certificación CONOCER)
    estandarCompetencia?: {
      nombre: string;
      numeroRegistro: string; // Registro ante CONOCER
      areaCompetencia: string;
      nivelCompetencia: 1 | 2 | 3 | 4 | 5;
    };
    
    // Resultado de Evaluación
    evaluacion: {
      resultado: 'APROBADO' | 'NO_APROBADO' | 'COMPETENTE' | 'AÚN_NO_COMPETENTE';
      calificacion?: number; // 0-100 o según escala
      fechaEvaluacion: string;
      instrumentosEvaluacion?: string[]; // Exámenes, prácticas, portafolio, etc.
    };
  };

  // IV. DATOS DEL INSTRUCTOR
  instructor: {
    nombreCompleto: string;
    curp: string;
    rfc?: string;
    numeroRegistro?: string; // Registro ante STPS como instructor
    especialidad: string;
    experienciaAños?: number;
    certificaciones: string[];
  };

  // V. DATOS DEL AGENTE CAPACITADOR
  agenteCapacitador: {
    nombre: string;
    tipo: 'interno' | 'externo';
    registroSTPS: string; // OBLIGATORIO - Registro ante STPS
    vigenciaRegistro?: {
      inicio: string; // ISO date
      fin: string; // ISO date
    };
  };

  // VI. FIRMAS Y VALIDACIONES
  firmas: {
    trabajador?: FirmaData;
    instructor?: FirmaData;
    representanteLegal?: FirmaData;
    representanteTrabajadores?: FirmaData;
  };

  // VII. DECLARACIÓN BAJO PROTESTA
  declaracion: {
    aceptada: boolean;
    texto: string;
    fecha: string;
  };

  // VIII. OBSERVACIONES Y NOTAS
  observaciones?: string;

  // IX. METADATA DEL SISTEMA
  folio: string;
  status: 'borrador' | 'completo' | 'firmado' | 'validado';
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  validadoPor?: string;
  fechaEmision: string;
}

// ========================================
// ESTRUCTURA LEGACY (Retrocompatibilidad)
// ========================================
export interface DC3FormDataLegacy {
  // DATOS DEL TRABAJADOR
  nombreTrabajador: string;
  curp: string;
  ocupacionEspecifica: string;
  puesto: string;
  area?: string;
  antigüedad?: string;
  
  // DATOS DE LA EMPRESA
  nombreEmpresa: string;
  rfc: string;
  registroPatronal?: string;
  domicilioFiscal?: string;
  representanteLegal?: string;
  curpRepresentante?: string;
  
  // DATOS DEL PROGRAMA
  nombreCurso: string;
  duracionHoras: number;
  modalidad: 'presencial' | 'virtual' | 'mixta';
  periodoEjecucion: {
    inicio: { año: number; mes: number; dia: number };
    fin: { año: number; mes: number; dia: number };
  };
  areaTematica: string;
  competencias?: string;
  instructor: string;
  nombreAgenteCapacitador: string;
  registroAgenteCapacitador?: string;
  
  // FIRMAS
  firmas: {
    trabajador?: FirmaData;
    instructor?: FirmaData;
    patron?: FirmaData;
    representanteTrabajadores?: FirmaData;
  };
  
  // METADATA
  folio?: string;
  status?: 'borrador' | 'completo' | 'firmado';
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
}

export interface FirmaData {
  tipo: 'imagen' | 'canvas';
  data: string; // Base64
  nombre: string;
  fecha: string;
  hash?: string;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  válido: boolean;
  errores: Array<{ campo: string; mensaje: string; tipo: 'error' | 'warning' }>;
}

export interface DC3Draft {
  id: string;
  data: DC3FormData;
  status: 'borrador' | 'completo' | 'firmado';
  created_at: string;
  updated_at: string;
  created_by: string;
}

// ========================================
// CATÁLOGOS OFICIALES STPS/CONOCER
// ========================================
export interface CatalogoOcupacion {
  codigo: string; // Código CNO (ej: "2411.01")
  descripcion: string;
  categoria: string;
  nivel: 1 | 2 | 3 | 4 | 5;
  sector?: string;
}

export interface AreaTematica {
  id: string;
  codigo: string; // Código STPS
  nombre: string;
  descripcion?: string;
  subarea?: string;
}

export interface EstandarCompetencia {
  codigo: string; // Código CONOCER (ej: "EC0217")
  titulo: string;
  proposito: string;
  nivel: 1 | 2 | 3 | 4 | 5;
  sector: string;
  vigente: boolean;
  fechaPublicacion: string;
}

export interface EntidadFederativa {
  codigo: string;
  nombre: string;
  abreviatura: string;
}

export interface Municipio {
  codigo: string;
  nombre: string;
  entidad: string;
}
