const API_BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api').replace(/\/$/, '');

export type BackendCertificateTipo = 'dc3' | 'dc4' | 'conocer' | 'participacion' | 'curso' | string;

export interface BackendCertificate extends Record<string, unknown> {
  id?: string | number;
  folio?: string;
  tipo?: BackendCertificateTipo;
  status?: string;
  estado?: string;
  student_name?: string;
  studentId?: string;
  metadata?: Record<string, unknown> & {
    nombre_completo?: string;
    curso_titulo?: string;
    empresa?: string;
  };
  company_name?: string;
  course_name?: string;
  course_duration?: string;
  horas?: number;
  instructor_name?: string;
  issued_at?: string;
  fecha_emision?: string;
  created_at?: string;
  expires_at?: string;
  fecha_expiracion?: string;
  updated_at?: string;
}

export interface NormalizedCertificate {
  id: string;
  folio: string;
  tipo: string;
  status: string;
  studentName: string;
  courseName: string;
  companyName?: string;
  instructorName?: string;
  courseDuration: string;
  issuedAt: string;
  expiresAt?: string;
  metadata?: Record<string, unknown>;
}

type CertificateQueryParams = {
  userId?: string;
  courseId?: string;
  estado?: string;
  tipo?: string;
};

const safeString = (value: unknown, fallback = ''): string => {
  if (typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }
  return fallback;
};

const safeIsoString = (value: unknown | undefined, fallback?: string): string | undefined => {
  const candidate = typeof value === 'string' ? value : undefined;
  if (!candidate) {
    return fallback;
  }
  const date = new Date(candidate);
  if (Number.isNaN(date.getTime())) {
    return fallback;
  }
  return date.toISOString();
};

const buildQueryString = (params?: CertificateQueryParams) => {
  if (!params) return '';
  const searchParams = new URLSearchParams();

  if (params.userId) searchParams.set('user_id', params.userId);
  if (params.courseId) searchParams.set('course_id', params.courseId);
  if (params.estado) searchParams.set('estado', params.estado);
  if (params.tipo) searchParams.set('tipo', params.tipo);

  const query = searchParams.toString();
  return query ? `?${query}` : '';
};

const normalizeTipo = (tipo?: BackendCertificateTipo): string => {
  const normalized = safeString(tipo, '').toLowerCase();
  switch (normalized) {
    case 'dc3':
    case 'dc-3':
      return 'DC-3';
    case 'dc4':
    case 'dc-4':
      return 'DC-4';
    case 'conocer':
      return 'CONOCER';
    default:
      return 'Constancia';
  }
};

const normalizeStatus = (rawStatus?: string): string => {
  const normalized = safeString(rawStatus, 'vigente').toLowerCase();
  if (normalized.includes('revoc') || normalized.includes('venc')) {
    return 'vencido';
  }
  if (normalized.includes('pend') || normalized.includes('por')) {
    return 'por-vencer';
  }
  return 'vigente';
};

const normalizeDuration = (certificate: BackendCertificate): string => {
  if (typeof certificate.course_duration === 'string' && certificate.course_duration.trim().length > 0) {
    return certificate.course_duration;
  }
  if (typeof certificate.horas === 'number' && Number.isFinite(certificate.horas)) {
    return `${certificate.horas} hrs`;
  }
  const metadataHours = certificate.metadata?.horas;
  if (typeof metadataHours === 'number' && Number.isFinite(metadataHours)) {
    return `${metadataHours} hrs`;
  }
  return '8 hrs';
};

const toNormalizedCertificate = (certificate: BackendCertificate, index: number): NormalizedCertificate => {
  const id = safeString(certificate.id, `cert-${index}`);
  const folio = safeString(certificate.folio, `CERT-${index}`);
  const issuedAt = safeIsoString(
    certificate.issued_at ?? certificate.fecha_emision ?? certificate.created_at,
    new Date().toISOString(),
  ) as string;
  const expiresAt = safeIsoString(certificate.expires_at ?? certificate.fecha_expiracion ?? undefined);

  return {
    id,
    folio,
    tipo: normalizeTipo(certificate.tipo),
    status: normalizeStatus((certificate.status as string) ?? (certificate.estado as string)),
    studentName:
      safeString(certificate.student_name, '') ||
      safeString(certificate.metadata?.nombre_completo, 'Participante sin nombre'),
    companyName:
      safeString(certificate.company_name, '') ||
      safeString(certificate.metadata?.empresa, '') ||
      undefined,
    courseName:
      safeString(certificate.course_name, '') ||
      safeString(certificate.metadata?.curso_titulo, 'Curso sin título'),
    instructorName: safeString(certificate.instructor_name, ''),
    courseDuration: normalizeDuration(certificate),
    issuedAt,
    expiresAt,
    metadata: certificate.metadata,
  };
};

export async function fetchCertificates(params?: CertificateQueryParams): Promise<NormalizedCertificate[]> {
  const query = buildQueryString(params);
  const response = await fetch(`${API_BASE_URL}/certificates${query}`, {
    credentials: 'include',
  });

  if (!response.ok) {
    const message = await response.text().catch(() => 'No se pudo obtener los certificados');
    throw new Error(message || 'No se pudo obtener los certificados');
  }

  const payload = (await response.json().catch(() => [])) as unknown;

  if (!Array.isArray(payload)) {
    return [];
  }

  return payload.map((item, index) => toNormalizedCertificate(item as BackendCertificate, index));
}

export type { CertificateQueryParams };
