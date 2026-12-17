import { mongo } from '../../lib/mongo';
import type { Session } from '../../types';
import { SessionService, normalizeModalidad } from './session.service';

const MONGO_ENABLED = Boolean(import.meta.env.VITE_MONGO_URL && import.meta.env.VITE_MONGO_ANON_KEY);
const TABLE_NAME = 'course_sessions';

export type SessionDataPayload = {
  courseId: number;
  courseName: string;
  instructorId: number;
  instructorName: string;
  empresa: string;
  fecha: string;
  horario: string;
  modalidad: Session['modalidad'] | string;
  ubicacion: string;
  capacidad: number;
  inscritos: number;
  estado: Session['estado'];
  precio: number;
  notas?: string;
  link?: string;
};

const mapRowToSession = (row: any): Session => ({
  id: row?.id?.toString() ?? '',
  courseId: Number(row?.course_id ?? row?.courseId ?? 0),
  courseName: row?.course_name ?? row?.courseName ?? 'Curso sin nombre',
  instructorId: Number(row?.instructor_id ?? row?.instructorId ?? 0),
  instructorName: row?.instructor_name ?? row?.instructorName ?? 'Instructor asignado',
  empresa: row?.empresa ?? '',
  fecha: row?.fecha ?? '',
  horario: row?.horario ?? '',
  modalidad: normalizeModalidad(row?.modalidad),
  ubicacion: row?.ubicacion ?? '',
  capacidad: Number(row?.capacidad ?? 0),
  inscritos: Number(row?.inscritos ?? row?.registrados ?? 0),
  estado: row?.estado ?? 'programada',
  precio: Number(row?.precio ?? 0),
  notas: row?.notas ?? '',
  link: row?.link ?? row?.enlace ?? row?.url ?? '',
});

const mapPayloadToRow = (payload: SessionDataPayload) => ({
  course_id: payload.courseId,
  course_name: payload.courseName,
  instructor_id: payload.instructorId,
  instructor_name: payload.instructorName,
  empresa: payload.empresa,
  fecha: payload.fecha,
  horario: payload.horario,
  modalidad: normalizeModalidad(payload.modalidad),
  ubicacion: payload.ubicacion,
  capacidad: payload.capacidad,
  inscritos: payload.inscritos,
  estado: payload.estado,
  precio: payload.precio,
  notas: payload.notas ?? null,
  link: payload.link ?? null,
});

const fallbackCreate = (payload: SessionDataPayload): Session => {
  return SessionService.create({
    ...payload,
    modalidad: normalizeModalidad(payload.modalidad),
  });
};

const fallbackUpdate = (id: string, payload: SessionDataPayload): Session => {
  SessionService.update(id, {
    ...payload,
    modalidad: normalizeModalidad(payload.modalidad),
  });
  const updated = SessionService.getById(id);
  if (!updated) {
    throw new Error(`No se encontró la sesión ${id} en el almacenamiento local.`);
  }
  return updated;
};

export const courseSessionsService = {
  async list(): Promise<Session[]> {
    if (!MONGO_ENABLED) {
      return SessionService.getAll();
    }

    try {
      const { data, error } = await mongo
        .from(TABLE_NAME)
        .select('*')
        .order('fecha', { ascending: true });

      if (error || !data) {
        console.warn('[courseSessionsService] list fallback:', error?.message);
        return SessionService.getAll();
      }

      return data.map(mapRowToSession);
    } catch (error) {
      console.warn('[courseSessionsService] list unexpected error:', error);
      return SessionService.getAll();
    }
  },

  async create(payload: SessionDataPayload): Promise<Session> {
    if (!MONGO_ENABLED) {
      return fallbackCreate(payload);
    }

    try {
      const { data, error } = await mongo
        .from(TABLE_NAME)
        .insert(mapPayloadToRow(payload))
        .select('*')
        .single();

      if (error || !data) {
        console.warn('[courseSessionsService] create fallback:', error?.message);
        return fallbackCreate(payload);
      }

      return mapRowToSession(data);
    } catch (error) {
      console.warn('[courseSessionsService] create unexpected error:', error);
      return fallbackCreate(payload);
    }
  },

  async update(id: string, payload: SessionDataPayload): Promise<Session> {
    if (!MONGO_ENABLED) {
      return fallbackUpdate(id, payload);
    }

    try {
      const { data, error } = await mongo
        .from(TABLE_NAME)
        .update(mapPayloadToRow(payload))
        .eq('id', id)
        .select('*')
        .single();

      if (error || !data) {
        console.warn('[courseSessionsService] update fallback:', error?.message);
        return fallbackUpdate(id, payload);
      }

      return mapRowToSession(data);
    } catch (error) {
      console.warn('[courseSessionsService] update unexpected error:', error);
      return fallbackUpdate(id, payload);
    }
  },

  async remove(id: string): Promise<void> {
    if (!MONGO_ENABLED) {
      SessionService.delete(id);
      return;
    }

    try {
      const { error } = await mongo.from(TABLE_NAME).delete().eq('id', id);
      if (error) {
        console.warn('[courseSessionsService] remove fallback:', error.message);
        SessionService.delete(id);
      }
    } catch (error) {
      console.warn('[courseSessionsService] remove unexpected error:', error);
      SessionService.delete(id);
    }
  },
};
