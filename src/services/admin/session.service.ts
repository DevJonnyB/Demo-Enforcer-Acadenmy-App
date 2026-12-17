// src/services/admin/session.service.ts
import { Session } from '../../types';
import { coursesData } from '../../data/coursesData';
import { instructors as instructorsData } from '../../data/instructors';

export const normalizeModalidad = (value: Session['modalidad'] | string | undefined): Session['modalidad'] => {
  if (!value) return 'Presencial';
  const normalized = value.toString().toLowerCase();

  if (normalized.includes('línea') || normalized.includes('linea') || normalized.includes('virtual') || normalized.includes('online')) {
    return 'En línea';
  }

  if (normalized.startsWith('h')) {
    return 'Híbrida';
  }

  return 'Presencial';
};

// Array vacío - Las sesiones se crearán cuando el usuario las agregue
const MOCK_SESSIONS: Session[] = [];

export class SessionService {
  static getAll(): Session[] {
    return [...MOCK_SESSIONS];
  }

  static getById(id: string): Session | undefined {
    return MOCK_SESSIONS.find(s => s.id === id);
  }

  static filterByStatus(status: Session['estado'] | 'todas'): Session[] {
    if (status === 'todas') return MOCK_SESSIONS;
    return MOCK_SESSIONS.filter(s => s.estado === status);
  }

  static filterByModalidad(modalidad: Session['modalidad'] | 'todas'): Session[] {
    if (modalidad === 'todas') return MOCK_SESSIONS;
    return MOCK_SESSIONS.filter(s => s.modalidad === modalidad);
  }

  static create(data: Partial<Session>): Session {
    const newSession: Session = {
      id: Date.now().toString(),
      courseId: data.courseId || 0,
      courseName: data.courseName || '',
      instructorId: data.instructorId || 0,
      instructorName: data.instructorName || '',
      empresa: data.empresa || '',
      fecha: data.fecha || '',
      horario: data.horario || '',
  modalidad: normalizeModalidad(data.modalidad),
      ubicacion: data.ubicacion || '',
      capacidad: data.capacidad || 20,
      inscritos: data.inscritos ?? 0,
      estado: data.estado || 'programada',
      precio: data.precio || 0,
      notas: data.notas,
      link: data.link || '',
    };
    MOCK_SESSIONS.push(newSession);
    return newSession;
  }

  static update(id: string, updates: Partial<Session>): boolean {
    const index = MOCK_SESSIONS.findIndex(s => s.id === id);
    if (index !== -1) {
      MOCK_SESSIONS[index] = {
        ...MOCK_SESSIONS[index],
        ...updates,
        modalidad: updates.modalidad ? normalizeModalidad(updates.modalidad) : MOCK_SESSIONS[index].modalidad,
        link: updates.link ?? MOCK_SESSIONS[index].link,
      };
      return true;
    }
    return false;
  }

  static delete(id: string): boolean {
    const index = MOCK_SESSIONS.findIndex(s => s.id === id);
    if (index !== -1) {
      MOCK_SESSIONS.splice(index, 1);
      return true;
    }
    return false;
  }

  static getStats() {
    return {
      total: MOCK_SESSIONS.length,
      programadas: MOCK_SESSIONS.filter(s => s.estado === 'programada').length,
      enCurso: MOCK_SESSIONS.filter(s => s.estado === 'en-curso').length,
      completadas: MOCK_SESSIONS.filter(s => s.estado === 'completada').length,
      canceladas: MOCK_SESSIONS.filter(s => s.estado === 'cancelada').length,
      totalInscritos: MOCK_SESSIONS.reduce((sum, s) => sum + s.inscritos, 0),
      capacidadTotal: MOCK_SESSIONS.reduce((sum, s) => sum + s.capacidad, 0),
      ocupacionPromedio: Math.round(
        (MOCK_SESSIONS.reduce((sum, s) => sum + (s.inscritos / s.capacidad), 0) / MOCK_SESSIONS.length) * 100
      ),
    };
  }

  static getByCourse(courseId: number): Session[] {
    return MOCK_SESSIONS.filter(s => s.courseId === courseId);
  }

  static getByInstructor(instructorId: number): Session[] {
    return MOCK_SESSIONS.filter(s => s.instructorId === instructorId);
  }

  static getUpcoming(): Session[] {
    const today = new Date().toISOString().split('T')[0];
    return MOCK_SESSIONS
      .filter(s => s.fecha >= today && s.estado === 'programada')
      .sort((a, b) => a.fecha.localeCompare(b.fecha));
  }
}
