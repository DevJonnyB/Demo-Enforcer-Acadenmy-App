/**
 * Validaciones STPS/CONOCER para formulario DC-3
 * Cumple con normativa oficial mexicana
 */

import { z } from 'zod';
import type { DC3FormData } from './types';

// Regex patterns oficiales
const CURP_PATTERN = /^[A-Z]{4}\d{6}[HM][A-Z]{5}[0-9A-Z]\d$/;
const RFC_PATTERN = /^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/;
const CP_PATTERN = /^\d{5}$/;

/**
 * Validar formato CURP
 */
export function validarCURP(curp: string): { valido: boolean; error?: string } {
  if (!curp) {
    return { valido: false, error: 'CURP es requerido' };
  }
  
  if (curp.length !== 18) {
    return { valido: false, error: 'CURP debe tener 18 caracteres' };
  }

  if (!CURP_PATTERN.test(curp)) {
    return { valido: false, error: 'Formato de CURP inválido' };
  }

  // Validar fecha dentro de CURP
  // const año = parseInt(curp.substring(4, 6));
  const mes = parseInt(curp.substring(6, 8));
  const dia = parseInt(curp.substring(8, 10));

  if (mes < 1 || mes > 12) {
    return { valido: false, error: 'Mes en CURP inválido' };
  }

  if (dia < 1 || dia > 31) {
    return { valido: false, error: 'Día en CURP inválido' };
  }

  return { valido: true };
}

/**
 * Validar formato RFC
 */
export function validarRFC(rfc: string, requerido: boolean = false): { valido: boolean; error?: string } {
  if (!rfc) {
    return { valido: !requerido, error: requerido ? 'RFC es requerido' : undefined };
  }

  if (rfc.length < 12 || rfc.length > 13) {
    return { valido: false, error: 'RFC debe tener 12 o 13 caracteres' };
  }

  if (!RFC_PATTERN.test(rfc)) {
    return { valido: false, error: 'Formato de RFC inválido' };
  }

  return { valido: true };
}

/**
 * Validar código postal
 */
export function validarCodigoPostal(cp: string): { valido: boolean; error?: string } {
  if (!cp) {
    return { valido: false, error: 'Código postal es requerido' };
  }

  if (!CP_PATTERN.test(cp)) {
    return { valido: false, error: 'Código postal debe tener 5 dígitos' };
  }

  return { valido: true };
}

/**
 * Validar consistencia de fechas
 */
export function validarConsistenciaFechas(
  inicio: { año: number; mes: number; dia: number },
  fin: { año: number; mes: number; dia: number }
): { valido: boolean; error?: string } {
  const fechaInicio = new Date(inicio.año, inicio.mes - 1, inicio.dia);
  const fechaFin = new Date(fin.año, fin.mes - 1, fin.dia);

  if (fechaInicio > fechaFin) {
    return { valido: false, error: 'La fecha de inicio no puede ser posterior a la fecha de fin' };
  }

  const diffDias = (fechaFin.getTime() - fechaInicio.getTime()) / (1000 * 60 * 60 * 24);
  if (diffDias > 730) { // 2 años
    return { valido: false, error: 'El periodo de ejecución no puede exceder 2 años' };
  }

  return { valido: true };
}

/**
 * Validar fecha de nacimiento (edad mínima 15 años)
 */
export function validarFechaNacimiento(
  fecha: { año: number; mes: number; dia: number }
): { valido: boolean; error?: string } {
  const fechaNac = new Date(fecha.año, fecha.mes - 1, fecha.dia);
  const hoy = new Date();
  
  let edad = hoy.getFullYear() - fechaNac.getFullYear();
  const mesActual = hoy.getMonth();
  const mesNac = fechaNac.getMonth();
  
  if (mesActual < mesNac || (mesActual === mesNac && hoy.getDate() < fechaNac.getDate())) {
    edad--;
  }

  if (edad < 15) {
    return { valido: false, error: 'El trabajador debe tener al menos 15 años' };
  }

  if (edad > 100) {
    return { valido: false, error: 'Fecha de nacimiento no válida' };
  }

  return { valido: true };
}

/**
 * Validar código CNO (Catálogo Nacional de Ocupaciones)
 */
export function validarCodigoCNO(codigo: string): { valido: boolean; error?: string } {
  if (!codigo) {
    return { valido: false, error: 'Código CNO es requerido' };
  }

  // Formato: 9999.99 (4 dígitos + punto + 2 dígitos)
  const pattern = /^\d{4}\.\d{2}$/;
  if (!pattern.test(codigo)) {
    return { valido: false, error: 'Formato de código CNO inválido (debe ser 9999.99)' };
  }

  return { valido: true };
}

/**
 * Validar estándar de competencia CONOCER
 */
export function validarEstandarCONOCER(codigo: string): { valido: boolean; error?: string } {
  if (!codigo) {
    return { valido: false, error: 'Código de estándar es requerido' };
  }

  // Formato: EC#### (EC seguido de 4 dígitos)
  const pattern = /^EC\d{4}$/;
  if (!pattern.test(codigo)) {
    return { valido: false, error: 'Formato de estándar CONOCER inválido (debe ser EC####)' };
  }

  return { valido: true };
}

/**
 * Schema Zod para validación completa de trabajador
 */
export const trabajadorSchema = z.object({
  nombreCompleto: z.string().trim().min(1, 'Nombre completo es requerido'),
  curp: z.string().trim().length(18, 'CURP debe tener 18 caracteres').refine(
    (val) => CURP_PATTERN.test(val),
    { message: 'Formato de CURP inválido' }
  ),
  rfc: z.string().trim().optional().refine(
    (val) => !val || RFC_PATTERN.test(val),
    { message: 'Formato de RFC inválido' }
  ),
  sexo: z.enum(['H', 'M']),
  fechaNacimiento: z.object({
    año: z.number().min(1900).max(new Date().getFullYear()),
    mes: z.number().min(1).max(12),
    dia: z.number().min(1).max(31)
  }),
  domicilio: z.object({
    calle: z.string().trim().min(1, 'Calle es requerida'),
    numero: z.string().trim().min(1, 'Número es requerido'),
    colonia: z.string().trim().min(1, 'Colonia es requerida'),
    codigoPostal: z.string().trim().regex(CP_PATTERN, 'Código postal inválido'),
    municipio: z.string().trim().min(1, 'Municipio es requerido'),
    entidad: z.string().trim().min(1, 'Entidad es requerida')
  }),
  telefono: z.string().optional(),
  email: z.string().trim().email('Correo electrónico inválido'),
  escolaridad: z.enum(['primaria', 'secundaria', 'preparatoria', 'tecnico', 'licenciatura', 'posgrado', 'otro']),
  ocupacionEspecifica: z.string().trim().min(1, 'Ocupación es requerida'),
  puesto: z.string().trim().min(1, 'Puesto es requerido'),
  area: z.string().trim().min(1, 'Área es requerida'),
  antiguedad: z.string().trim().min(1, 'Antigüedad es requerida')
});

/**
 * Schema Zod para validación completa de empresa
 */
export const empresaSchema = z.object({
  razonSocial: z.string().trim().min(1, 'Razón social es requerida'),
  rfc: z.string().trim().regex(RFC_PATTERN, 'Formato de RFC inválido'),
  registroPatronal: z.string().trim().min(1, 'Registro patronal es requerido'),
  ramaActividad: z.string().trim().min(1, 'Rama de actividad es requerida'),
  tamaño: z.enum(['micro', 'pequeña', 'mediana', 'grande']),
  numeroTrabajadores: z.number().min(1, 'Debe haber al menos 1 trabajador'),
  domicilioFiscal: z.object({
    calle: z.string().trim().min(1),
    numero: z.string().trim().min(1),
    colonia: z.string().trim().min(1),
    codigoPostal: z.string().trim().regex(CP_PATTERN),
    municipio: z.string().trim().min(1),
    entidad: z.string().trim().min(1)
  }),
  domicilioPlanta: z.object({
    calle: z.string().trim().min(1),
    numero: z.string().trim().min(1),
    colonia: z.string().trim().min(1),
    codigoPostal: z.string().trim().regex(CP_PATTERN),
    municipio: z.string().trim().min(1),
    entidad: z.string().trim().min(1)
  }).optional(),
  telefono: z.string().trim().min(1, 'Teléfono es requerido'),
  representanteLegal: z.object({
    nombre: z.string().trim().min(1, 'Nombre del representante es requerido'),
    curp: z.string().trim().regex(CURP_PATTERN, 'CURP del representante inválido'),
    puesto: z.string().trim().min(1, 'Puesto del representante es requerido')
  })
});

/**
 * Schema Zod para validación completa de programa
 */
export const programaSchema = z.object({
  nombreCurso: z.string().trim().min(1, 'Nombre del curso es requerido'),
  tipoEvento: z.enum(['curso', 'seminario', 'taller', 'conferencia', 'diplomado', 'otro']),
  areaTematica: z.string().trim().min(1, 'Área temática es requerida'),
  duracionHoras: z.number().min(1, 'Duración debe ser mayor a 0 horas'),
  modalidad: z.enum(['presencial', 'virtual', 'mixta']),
  periodoEjecucion: z.object({
    inicio: z.object({ año: z.number(), mes: z.number(), dia: z.number() }),
    fin: z.object({ año: z.number(), mes: z.number(), dia: z.number() })
  }),
  objetivoCurso: z.string().trim().min(10, 'Objetivo debe tener al menos 10 caracteres'),
  competenciasDesarrolladas: z.array(z.string()).min(1, 'Debe incluir al menos una competencia'),
  estandarCompetencia: z.object({
    nombre: z.string().trim().min(1),
    numeroRegistro: z.string().trim().regex(/^EC\d{4}$/, 'Formato de estándar CONOCER inválido'),
    areaCompetencia: z.string().trim().min(1),
    nivelCompetencia: z.number().min(1).max(5)
  }).optional(),
  evaluacion: z.object({
    resultado: z.enum(['competente', 'aún no competente', 'aprobado', 'no aprobado']),
    calificacion: z.number().min(0).max(100).optional(),
    fechaEvaluacion: z.string().trim().min(1, 'Fecha de evaluación es requerida'),
    instrumentosEvaluacion: z.array(z.string()).optional()
  })
});

/**
 * Schema Zod para validación completa de instructor
 */
export const instructorSchema = z.object({
  nombreCompleto: z.string().trim().min(1, 'Nombre del instructor es requerido'),
  curp: z.string().trim().regex(CURP_PATTERN, 'CURP del instructor inválido'),
  rfc: z.string().trim().regex(RFC_PATTERN, 'RFC del instructor inválido').optional(),
  numeroRegistro: z.string().optional(),
  especialidad: z.string().trim().min(1, 'Especialidad es requerida'),
  experienciaAños: z.number().min(0).optional(),
  certificaciones: z.array(z.string())
});

/**
 * Validar formulario completo
 */
export function validarFormularioCompleto(data: DC3FormData): {
  valido: boolean;
  errores: Record<string, string[]>;
} {
  const errores: Record<string, string[]> = {};

  // Validar trabajador
  try {
    trabajadorSchema.parse(data.trabajador);
  } catch (error: any) {
    errores.trabajador = error.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`);
  }

  // Validar CURP específicamente
  const curpValidation = validarCURP(data.trabajador.curp);
  if (!curpValidation.valido) {
    errores.trabajador = [...(errores.trabajador || []), curpValidation.error!];
  }

  // Validar fecha de nacimiento
  const fechaNacValidation = validarFechaNacimiento(data.trabajador.fechaNacimiento);
  if (!fechaNacValidation.valido) {
    errores.trabajador = [...(errores.trabajador || []), fechaNacValidation.error!];
  }

  // Validar empresa
  try {
    empresaSchema.parse(data.empresa);
  } catch (error: any) {
    errores.empresa = error.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`);
  }

  // Validar programa
  try {
    programaSchema.parse(data.programa);
  } catch (error: any) {
    errores.programa = error.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`);
  }

  // Validar consistencia de fechas
  const fechasValidation = validarConsistenciaFechas(
    data.programa.periodoEjecucion.inicio,
    data.programa.periodoEjecucion.fin
  );
  if (!fechasValidation.valido) {
    errores.programa = [...(errores.programa || []), fechasValidation.error!];
  }

  // Validar instructor
  try {
    instructorSchema.parse(data.instructor);
  } catch (error: any) {
    errores.instructor = error.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`);
  }

  // Validar firmas (al menos trabajador e instructor deben firmar)
  if (!data.firmas.trabajador) {
    errores.firmas = [...(errores.firmas || []), 'Firma del trabajador es requerida'];
  }
  if (!data.firmas.instructor) {
    errores.firmas = [...(errores.firmas || []), 'Firma del instructor es requerida'];
  }

  // Validar declaración
  if (!data.declaracion.aceptada) {
    errores.declaracion = ['Debe aceptar la declaración bajo protesta'];
  }

  return {
    valido: Object.keys(errores).length === 0,
    errores
  };
}

/**
 * Validar campos requeridos por sección
 */
export function validarSeccion(
  seccion: keyof DC3FormData,
  data: any
): { valido: boolean; errores: string[] } {
  const schemas: Record<string, z.ZodSchema> = {
    trabajador: trabajadorSchema,
    empresa: empresaSchema,
    programa: programaSchema,
    instructor: instructorSchema
  };

  const schema = schemas[seccion];
  if (!schema) {
    return { valido: true, errores: [] };
  }

  try {
    schema.parse(data);
    return { valido: true, errores: [] };
  } catch (error: any) {
    return {
      valido: false,
      errores: error.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`)
    };
  }
}
