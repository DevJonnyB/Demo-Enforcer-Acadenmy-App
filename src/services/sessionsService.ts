const API_BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api').replace(/\/$/, '');

export type BackendSessionModalidad = 'presencial' | 'virtual' | 'hibrida';
export type BackendSessionEstado = 'programada' | 'en_curso' | 'completada' | 'cancelada';

export interface BackendSession {
	id: string;
	course_id: string;
	instructor_id: string;
	titulo: string;
	fecha: string;
	hora_inicio: string;
	hora_fin: string;
	modalidad: BackendSessionModalidad;
	ubicacion?: string;
	url_reunion?: string;
	capacidad_maxima?: number;
	estudiantes_inscritos: number;
	estado: BackendSessionEstado;
	empresa?: string;
	precio?: number;
	created_at?: string;
	updated_at?: string;
}

type SessionQueryParams = {
	estado?: BackendSessionEstado;
	instructorId?: string;
	courseId?: string;
	fechaDesde?: string;
	fechaHasta?: string;
};

const toBackendSession = (raw: Record<string, unknown>): BackendSession => {
	const safeString = (value: unknown, fallback = ''): string =>
		typeof value === 'string' ? value : value != null ? String(value) : fallback;

	const safeNumber = (value: unknown): number | undefined => {
		if (typeof value === 'number' && Number.isFinite(value)) {
			return value;
		}
		if (typeof value === 'string') {
			const parsed = Number(value);
			return Number.isFinite(parsed) ? parsed : undefined;
		}
		return undefined;
	};

	const modalidad = safeString(raw.modalidad, 'virtual') as BackendSessionModalidad;
	const estado = safeString(raw.estado, 'programada') as BackendSessionEstado;

	return {
		id: safeString(raw.id),
		course_id: safeString(raw.course_id),
		instructor_id: safeString(raw.instructor_id),
		titulo: safeString(raw.titulo, 'Sesión sin título'),
		fecha: safeString(raw.fecha, new Date().toISOString()),
		hora_inicio: safeString(raw.hora_inicio, '09:00'),
		hora_fin: safeString(raw.hora_fin, '10:00'),
		modalidad,
		ubicacion: typeof raw.ubicacion === 'string' ? raw.ubicacion : undefined,
		url_reunion: typeof raw.url_reunion === 'string' ? raw.url_reunion : undefined,
		capacidad_maxima: safeNumber(raw.capacidad_maxima),
		estudiantes_inscritos: safeNumber(raw.estudiantes_inscritos) ?? 0,
		estado,
		empresa: typeof raw.empresa === 'string' ? raw.empresa : undefined,
		precio: safeNumber(raw.precio),
		created_at: typeof raw.created_at === 'string' ? raw.created_at : undefined,
		updated_at: typeof raw.updated_at === 'string' ? raw.updated_at : undefined,
	};
};

const buildQueryString = (params?: SessionQueryParams) => {
	if (!params) return '';
	const search = new URLSearchParams();

	if (params.estado) search.set('estado', params.estado);
	if (params.instructorId) search.set('instructor_id', params.instructorId);
	if (params.courseId) search.set('course_id', params.courseId);
	if (params.fechaDesde) search.set('fecha_desde', params.fechaDesde);
	if (params.fechaHasta) search.set('fecha_hasta', params.fechaHasta);

	const query = search.toString();
	return query ? `?${query}` : '';
};

export async function fetchSessions(params?: SessionQueryParams): Promise<BackendSession[]> {
	const query = buildQueryString(params);
	const response = await fetch(`${API_BASE_URL}/sessions${query}`, {
		credentials: 'include',
	});

	if (!response.ok) {
		const message = await response.text().catch(() => 'No se pudo obtener las sesiones');
		throw new Error(message || 'No se pudo obtener las sesiones');
	}

	const payload = (await response.json().catch(() => [])) as unknown;
	if (!Array.isArray(payload)) {
		return [];
	}

	return payload.map((item) => toBackendSession(item as Record<string, unknown>));
}

export async function fetchUpcomingSessions(): Promise<BackendSession[]> {
	const today = new Date();
	const todayIso = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())).toISOString();
	return fetchSessions({ estado: 'programada', fechaDesde: todayIso });
}

