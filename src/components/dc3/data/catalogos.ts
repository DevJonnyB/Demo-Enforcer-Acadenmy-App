/**
 * Catálogos para DC-3
 * Basados en estándares STPS
 */

import type { CatalogoOcupacion, AreaTematica } from '../types';

/**
 * Catálogo Nacional de Ocupaciones (muestra)
 * Código 04.6 - Ocupaciones en petróleo y gas
 */
export const CATALOGO_OCUPACIONES: CatalogoOcupacion[] = [
  {
    codigo: '312201',
    descripcion: 'Técnico en Seguridad e Higiene',
    categoria: 'Técnicos'
  },
  {
    codigo: '312301',
    descripcion: 'Técnico en Perforación de Pozos Petroleros',
    categoria: 'Técnicos'
  },
  {
    codigo: '312302',
    descripcion: 'Técnico en Producción de Petróleo y Gas',
    categoria: 'Técnicos'
  },
  {
    codigo: '312303',
    descripcion: 'Técnico en Mantenimiento de Equipo de Perforación',
    categoria: 'Técnicos'
  },
  {
    codigo: '211101',
    descripcion: 'Ingeniero Petrolero',
    categoria: 'Profesionistas'
  },
  {
    codigo: '211102',
    descripcion: 'Ingeniero en Perforación',
    categoria: 'Profesionistas'
  },
  {
    codigo: '211103',
    descripcion: 'Ingeniero de Yacimientos',
    categoria: 'Profesionistas'
  },
  {
    codigo: '211104',
    descripcion: 'Geólogo Petrolero',
    categoria: 'Profesionistas'
  },
  {
    codigo: '211105',
    descripcion: 'Geofísico',
    categoria: 'Profesionistas'
  },
  {
    codigo: '831101',
    descripcion: 'Operador de Torre de Perforación',
    categoria: 'Operadores'
  },
  {
    codigo: '831102',
    descripcion: 'Perforador',
    categoria: 'Operadores'
  },
  {
    codigo: '831103',
    descripcion: 'Ayudante de Perforador',
    categoria: 'Operadores'
  },
  {
    codigo: '831201',
    descripcion: 'Operador de Producción de Petróleo',
    categoria: 'Operadores'
  },
  {
    codigo: '831202',
    descripcion: 'Operador de BOP (Blowout Preventer)',
    categoria: 'Operadores'
  },
  {
    codigo: '752301',
    descripcion: 'Soldador Industrial',
    categoria: 'Oficios'
  },
  {
    codigo: '721101',
    descripcion: 'Mecánico Industrial',
    categoria: 'Oficios'
  },
  {
    codigo: '741101',
    descripcion: 'Electricista Industrial',
    categoria: 'Oficios'
  },
  {
    codigo: '312401',
    descripcion: 'Técnico en Instrumentación y Control',
    categoria: 'Técnicos'
  },
  {
    codigo: '831301',
    descripcion: 'Operador de Equipos de Control de Pozos',
    categoria: 'Operadores'
  },
  {
    codigo: '312501',
    descripcion: 'Técnico en H2S (Sulfuro de Hidrógeno)',
    categoria: 'Técnicos'
  }
];

/**
 * Áreas Temáticas de Cursos
 * Clasificación STPS
 */
export const AREAS_TEMATICAS: AreaTematica[] = [
  {
    id: 'seguridad-higiene',
    nombre: 'Seguridad e Higiene en el Trabajo',
    descripcion: 'Prevención de riesgos, uso de EPP, protocolos de seguridad'
  },
  {
    id: 'perforacion',
    nombre: 'Perforación y Terminación de Pozos',
    descripcion: 'Técnicas de perforación, equipos, control de pozos'
  },
  {
    id: 'produccion',
    nombre: 'Producción de Hidrocarburos',
    descripcion: 'Operación de instalaciones, optimización, mantenimiento'
  },
  {
    id: 'geologia-geofisica',
    nombre: 'Geología y Geofísica Petrolera',
    descripcion: 'Exploración, interpretación sísmica, yacimientos'
  },
  {
    id: 'ingenieria-yacimientos',
    nombre: 'Ingeniería de Yacimientos',
    descripcion: 'Caracterización, simulación, recuperación mejorada'
  },
  {
    id: 'mantenimiento',
    nombre: 'Mantenimiento Industrial',
    descripcion: 'Mecánica, electricidad, instrumentación'
  },
  {
    id: 'control-pozos',
    nombre: 'Control de Pozos',
    descripcion: 'Prevención y control de brotes, BOP, procedimientos de emergencia'
  },
  {
    id: 'h2s',
    nombre: 'Manejo de H2S y Gases Tóxicos',
    descripcion: 'Detección, protección respiratoria, respuesta a emergencias'
  },
  {
    id: 'rigpass',
    nombre: 'RIGPASS - Inducción a Instalaciones Petroleras',
    descripcion: 'Orientación general, seguridad básica, reglamentos'
  },
  {
    id: 'primeros-auxilios',
    nombre: 'Primeros Auxilios y RCP',
    descripcion: 'Atención de emergencias médicas, reanimación'
  },
  {
    id: 'incendios',
    nombre: 'Prevención y Combate de Incendios',
    descripcion: 'Uso de extintores, evacuación, sistemas fijos'
  },
  {
    id: 'espacios-confinados',
    nombre: 'Trabajo en Espacios Confinados',
    descripcion: 'Identificación, permisos, rescate'
  },
  {
    id: 'alturas',
    nombre: 'Trabajo en Alturas',
    descripcion: 'Uso de arnés, líneas de vida, protección contra caídas'
  },
  {
    id: 'medioambiente',
    nombre: 'Protección Ambiental',
    descripcion: 'Normativa ambiental, manejo de residuos, derrames'
  },
  {
    id: 'soldadura',
    nombre: 'Soldadura y Corte',
    descripcion: 'Técnicas de soldadura, seguridad, certificación'
  },
  {
    id: 'liderazgo',
    nombre: 'Liderazgo y Supervisión',
    descripcion: 'Gestión de equipos, comunicación, toma de decisiones'
  },
  {
    id: 'calidad',
    nombre: 'Sistemas de Gestión de Calidad',
    descripcion: 'ISO 9001, auditorías, mejora continua'
  },
  {
    id: 'otro',
    nombre: 'Otro (especificar)',
    descripcion: 'Área temática no listada'
  }
];

/**
 * Buscar ocupación por código o descripción
 */
export function buscarOcupacion(termino: string): CatalogoOcupacion[] {
  const terminoLower = termino.toLowerCase();
  return CATALOGO_OCUPACIONES.filter(ocu =>
    ocu.codigo.includes(termino) ||
    ocu.descripcion.toLowerCase().includes(terminoLower) ||
    ocu.categoria.toLowerCase().includes(terminoLower)
  );
}

/**
 * Buscar área temática
 */
export function buscarAreaTematica(termino: string): AreaTematica[] {
  const terminoLower = termino.toLowerCase();
  return AREAS_TEMATICAS.filter(area =>
    area.nombre.toLowerCase().includes(terminoLower) ||
    (area.descripcion && area.descripcion.toLowerCase().includes(terminoLower))
  );
}
