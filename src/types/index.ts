// src/types/index.ts
// Tipos compartidos para toda la aplicación

// ==================== CERTIFICACIONES ====================
export interface Certification {
  id: string;
  folioDC3: string;
  empresa: string;
  trabajador: string;
  curp: string;
  rfc: string;
  nss: string;
  puesto: string;
  area: string;
  courseId: number;
  courseName: string;
  instructorId: number;
  instructorName: string;
  tipo: 'DC-3' | 'DC-4';
  estado: 'pendiente' | 'validado' | 'emitido' | 'anulado';
  fechaInicio: string;
  fechaFin: string;
  fechaEmision?: string;
  duracionHoras: number;
  vencimiento?: string;
  evidencias?: string[];
  observaciones?: string;
}

// ==================== CUMPLIMIENTO ====================
export type ComplianceStatus = 'pendiente' | 'activo' | 'validado' | 'vencido';

export interface ComplianceRecord {
  id: string;
  type: 'DC-3' | 'DC-4' | 'Constancia' | 'NOM';
  company: string;
  course: string;
  courseId?: number;
  instructor: string;
  status: ComplianceStatus;
  date: string;
  expiryDate?: string;
  participants: number;
  duration: string;
  evidence?: string[];
  notes?: string;
}

// ==================== OPERACIONES ====================
export interface Session {
  id: string;
  courseId: number;
  courseName: string;
  instructorId: number;
  instructorName: string;
  empresa: string;
  fecha: string;
  horario: string;
  modalidad: 'Presencial' | 'En línea' | 'Híbrida';
  ubicacion: string;
  capacidad: number;
  inscritos: number;
  estado: 'programada' | 'en-curso' | 'completada' | 'cancelada';
  precio: number;
  notas?: string;
  link?: string;
}

// ==================== FINANZAS ====================
export interface Invoice {
  id: string;
  folio: string;
  empresa: string;
  concepto: string;
  monto: number;
  fecha: string;
  vencimiento: string;
  estado: 'pagada' | 'pendiente' | 'vencida';
  metodoPago?: string;
}

export interface FinancialMetrics {
  ingresos: number;
  gastos: number;
  gananciaNeta: number;
  pendientes: number;
  periodo: 'mes' | 'trimestre' | 'anual';
}

// ==================== CATÁLOGOS ====================
export interface CatalogItem {
  id: string;
  nombre: string;
  tipo: 'curso' | 'empresa' | 'normativa';
  descripcion: string;
  activo: boolean;
  fechaCreacion: string;
  ultimaActualizacion: string;
  metadata?: Record<string, any>;
}

// ==================== USUARIOS ====================
export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'estudiante' | 'instructor' | 'admin';
  company?: string;
  coursesEnrolled?: number;
  status: 'activo' | 'inactivo' | 'suspendido';
  createdAt: string;
  lastLogin?: string;
  avatar?: string;
}

// ==================== OFERTAS ====================
export interface Offer {
  id: string;
  title: string;
  description: string;
  discount: string;
  category: string;
  startDate: string;
  endDate: string;
  courses: string[];
  callToAction: string;
  status: 'activa' | 'programada' | 'inactiva' | 'expirada';
  imageUrl?: string;
}

// ==================== MARKETING ====================
export interface Campaign {
  id: string;
  nombre: string;
  tipo: 'email' | 'redes-sociales' | 'anuncios' | 'contenido';
  estado: 'activa' | 'pausada' | 'completada';
  fechaInicio: string;
  fechaFin?: string;
  presupuesto: number;
  gastado: number;
  alcance: number;
  conversiones: number;
  roi: number;
}

// ==================== SOPORTE ====================
export interface Ticket {
  id: string;
  folio: string;
  usuario: string;
  email: string;
  asunto: string;
  descripcion: string;
  categoria: 'tecnico' | 'administrativo' | 'academico' | 'otro';
  prioridad: 'baja' | 'media' | 'alta' | 'urgente';
  estado: 'abierto' | 'en-proceso' | 'resuelto' | 'cerrado';
  fechaCreacion: string;
  fechaActualizacion?: string;
  asignadoA?: string;
  respuestas?: TicketResponse[];
}

export interface TicketResponse {
  id: string;
  ticketId: string;
  autor: string;
  mensaje: string;
  fecha: string;
  esInterno: boolean;
}

// ==================== ANALÍTICA ====================
export interface AnalyticsData {
  certificadosEmitidos: number;
  horasCapacitacion: number;
  empresasAtendidas: number;
  ingresosGenerados: number;
  periodo: '7d' | '30d' | '90d' | 'anual';
  tendencia: {
    certificados: number;
    horas: number;
    empresas: number;
    ingresos: number;
  };
}

// ==================== INTEGRACIONES ====================
export interface Integration {
  id: string;
  nombre: string;
  tipo: 'pagos' | 'email' | 'analytics' | 'crm' | 'storage';
  estado: 'conectado' | 'desconectado' | 'error';
  configuracion: Record<string, any>;
  ultimaSincronizacion?: string;
}

// ==================== UTILIDADES ====================
export type SortDirection = 'asc' | 'desc';

export interface TableColumn<T> {
  key: keyof T | string;
  label: string;
  sortable?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
}

export interface PaginationState {
  page: number;
  pageSize: number;
  total: number;
}

export interface FilterOption {
  value: string;
  label: string;
  count?: number;
}
