import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CalendarDays,
  Clock,
  ExternalLink,
  Link2,
  MapPin,
  Plus,
  Trash2,
  Edit2,
  Users,
  X,
} from 'lucide-react';
import LoadingSpinner from '../../../components/dashboards/shared/LoadingSpinner';
import type { Session } from '../../../types';
import type { SessionDataPayload } from '../../../services/admin/courseSessionsService';

const MODE_BADGES: Record<Session['modalidad'], string> = {
  'Presencial': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  'En línea': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  'Híbrida': 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
};

type CourseOption = {
  id: string;
  title: string;
  instructorId?: string;
  instructorName?: string;
  defaultPrice?: number;
};

type InstructorOption = {
  id: string;
  name: string;
};

type SessionFormState = {
  courseId: string;
  instructorId: string;
  empresa: string;
  fecha: string;
  startTime: string;
  endTime: string;
  modalidad: Session['modalidad'];
  ubicacion: string;
  capacidad: string;
  precio: string;
  link: string;
  notas: string;
  inscritos: string;
};

type SessionManagementPanelProps = {
  sessions: Session[];
  isLoading: boolean;
  onCreate: (payload: SessionDataPayload) => Promise<Session>;
  onUpdate: (id: string, payload: SessionDataPayload) => Promise<Session>;
  onDelete: (id: string) => Promise<void>;
  courses: CourseOption[];
  instructorOptions?: InstructorOption[];
  context?: 'admin' | 'instructor';
  defaultInstructorId?: string;
};

const buildInitialFormState = (defaultInstructorId?: string): SessionFormState => ({
  courseId: '',
  instructorId: defaultInstructorId ?? '',
  empresa: '',
  fecha: '',
  startTime: '09:00',
  endTime: '11:00',
  modalidad: 'Presencial',
  ubicacion: '',
  capacidad: '20',
  precio: '',
  link: '',
  notas: '',
  inscritos: '0',
});

const parseHorario = (horario: string): { startTime: string; endTime: string } => {
  if (!horario) {
    return { startTime: '09:00', endTime: '11:00' };
  }
  const parts = horario.split('-').map((part) => part.trim());
  const [first, second] = parts;
  return {
    startTime: first && /^\d{2}:\d{2}$/.test(first) ? first : '09:00',
    endTime: second && /^\d{2}:\d{2}$/.test(second) ? second : '11:00',
  };
};

const formatDateLabel = (isoDate: string): string => {
  if (!isoDate) return 'Fecha por definir';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Fecha por definir';
  return date.toLocaleDateString('es-MX', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  });
};

const formatCurrencyMXN = (value: number): string => {
  if (!Number.isFinite(value)) return '$0 MXN';
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0,
  }).format(value);
};

const parseTimeToMinutes = (value: string): number => {
  if (!/^\d{2}:\d{2}$/.test(value)) return 0;
  const [hours, minutes] = value.split(':').map((segment) => Number(segment));
  return hours * 60 + minutes;
};

const normalizeLink = (value: string): string | undefined => {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const safeLink = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    new URL(safeLink);
    return safeLink;
  } catch {
    return undefined;
  }
};

export const SessionManagementPanel: React.FC<SessionManagementPanelProps> = ({
  sessions,
  isLoading,
  onCreate,
  onUpdate,
  onDelete,
  courses,
  instructorOptions = [],
  context = 'admin',
  defaultInstructorId,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingSession, setEditingSession] = useState<Session | null>(null);
  const [formState, setFormState] = useState<SessionFormState>(buildInitialFormState(defaultInstructorId));
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const hasCourses = courses.length > 0;

  const handleOpenCreate = () => {
    setModalMode('create');
    setEditingSession(null);
    setFormState(buildInitialFormState(defaultInstructorId));
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (session: Session) => {
    const { startTime, endTime } = parseHorario(session.horario);
    setModalMode('edit');
    setEditingSession(session);
    setFormState({
      courseId: session.courseId ? String(session.courseId) : '',
      instructorId: session.instructorId ? String(session.instructorId) : (defaultInstructorId ?? ''),
      empresa: session.empresa ?? '',
      fecha: session.fecha ?? '',
      startTime,
      endTime,
      modalidad: session.modalidad,
      ubicacion: session.ubicacion ?? '',
      capacidad: session.capacidad ? String(session.capacidad) : '0',
      precio: session.precio ? String(session.precio) : '',
      link: session.link ?? '',
      notas: session.notas ?? '',
      inscritos: session.inscritos ? String(session.inscritos) : '0',
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingSession(null);
    setFormError(null);
  };

  const handleFieldChange = <K extends keyof SessionFormState>(field: K, value: SessionFormState[K]) => {
    setFormState((previous) => {
      if (field === 'courseId') {
        const selectedCourse = courses.find((course) => course.id === value);
        const shouldAutoAssignInstructor = context === 'admin' && previous.instructorId.trim().length === 0;
        const nextInstructorId = shouldAutoAssignInstructor
          ? (selectedCourse?.instructorId ?? previous.instructorId)
          : previous.instructorId;
        const shouldAutoFillPrice = !previous.precio && selectedCourse?.defaultPrice;

        return {
          ...previous,
          courseId: value,
          instructorId: nextInstructorId ?? '',
          precio: shouldAutoFillPrice ? String(selectedCourse?.defaultPrice ?? '') : previous.precio,
        };
      }

      return {
        ...previous,
        [field]: value,
      };
    });
  };

  const buildPayload = (): SessionDataPayload | null => {
    const course = courses.find((option) => option.id === formState.courseId);
    if (!course) {
      setFormError('Selecciona un curso de la lista.');
      return null;
    }

    const courseIdNumber = Number(course.id);
    if (Number.isNaN(courseIdNumber)) {
      setFormError('El identificador del curso no es válido.');
      return null;
    }

    const instructorIdSource = context === 'instructor'
      ? (defaultInstructorId ?? course.instructorId ?? '')
      : (formState.instructorId || course.instructorId || '');

    const instructorIdNumber = Number(instructorIdSource || 0);
    if (Number.isNaN(instructorIdNumber)) {
      setFormError('Selecciona un instructor válido.');
      return null;
    }

    const startMinutes = parseTimeToMinutes(formState.startTime);
    const endMinutes = parseTimeToMinutes(formState.endTime);

    if (!formState.fecha) {
      setFormError('Selecciona una fecha para la sesión.');
      return null;
    }

    if (!formState.startTime || !formState.endTime || !startMinutes || !endMinutes) {
      setFormError('Define un horario válido con formato HH:MM.');
      return null;
    }

    if (endMinutes <= startMinutes) {
      setFormError('La hora de finalización debe ser posterior a la hora de inicio.');
      return null;
    }

    const capacidad = Number(formState.capacidad ?? 0);
    if (!Number.isFinite(capacidad) || capacidad <= 0) {
      setFormError('Ingresa la capacidad total de la sesión (debe ser mayor a 0).');
      return null;
    }

    const precio = Number(formState.precio ?? 0);
    if (!Number.isFinite(precio) || precio < 0) {
      setFormError('Ingresa un precio válido (mayor o igual a 0).');
      return null;
    }

    const availableLink = normalizeLink(formState.link);
    if (formState.link && !availableLink) {
      setFormError('El link de conexión no tiene un formato válido. Incluye http(s)://.');
      return null;
    }

    const inscritos = formState.inscritos ? Number(formState.inscritos) : editingSession?.inscritos ?? 0;
    if (!Number.isFinite(inscritos) || inscritos < 0) {
      setFormError('Los inscritos deben ser un número mayor o igual a 0.');
      return null;
    }

    const instructorName = (() => {
      if (context === 'admin') {
        const bySelect = instructorOptions.find((option) => option.id === formState.instructorId);
        if (bySelect) return bySelect.name;
      }
      if (course.instructorId && course.instructorName) return course.instructorName;
      return editingSession?.instructorName ?? 'Instructor asignado';
    })();

    const empresa = formState.empresa.trim() || 'Empresa por definir';
    const ubicacion = formState.ubicacion.trim() || 'Ubicación pendiente';
    const notas = formState.notas.trim() || undefined;

    const horario = `${formState.startTime} - ${formState.endTime}`;

    const payload: SessionDataPayload = {
      courseId: courseIdNumber,
      courseName: course.title,
      instructorId: instructorIdNumber,
      instructorName,
      empresa,
      fecha: formState.fecha,
      horario,
      modalidad: formState.modalidad,
      ubicacion,
      capacidad,
      inscritos,
      estado: editingSession?.estado ?? 'programada',
      precio,
      notas,
      link: availableLink,
    };

    return payload;
  };

  const handleSubmit: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    setFormError(null);

    const payload = buildPayload();
    if (!payload) return;

    setIsSubmitting(true);
    try {
      if (modalMode === 'create') {
        await onCreate({ ...payload, inscritos: 0 });
        setFeedback({ type: 'success', message: 'Sesión creada y guardada como borrador.' });
      } else if (editingSession) {
        await onUpdate(editingSession.id, payload);
        setFeedback({ type: 'success', message: 'Sesión actualizada correctamente.' });
      }
      closeModal();
    } catch (error: any) {
      console.error('[SessionManagementPanel] submit error', error);
      setFormError(error?.message ?? 'No se pudo guardar la sesión. Intenta nuevamente.');
      setFeedback({ type: 'error', message: 'No se pudo guardar la sesión.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (session: Session) => {
    const confirmed = window.confirm('¿Deseas eliminar esta sesión? Se perderán los datos asociados.');
    if (!confirmed) return;

    setDeletingId(session.id);
    try {
      await onDelete(session.id);
      setFeedback({ type: 'success', message: 'Sesión eliminada.' });
    } catch (error: any) {
      console.error('[SessionManagementPanel] delete error', error);
      setFeedback({ type: 'error', message: error?.message ?? 'No se pudo eliminar la sesión.' });
    } finally {
      setDeletingId(null);
    }
  };

  const orderedSessions = useMemo(() => {
    return [...sessions].sort((a, b) => a.fecha.localeCompare(b.fecha));
  }, [sessions]);

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleOpenCreate}
          disabled={!hasCourses}
          className="inline-flex items-center gap-2 rounded-xl bg-[#E05A2A] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#cf4d21] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          Nueva sesión
        </button>
      </div>

      {!hasCourses && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-200">
          <p>
            Agrega cursos al catálogo antes de programar sesiones. Las sesiones requieren asociar un curso existente.
          </p>
        </div>
      )}

      {feedback && (
        <div
          className={`mt-4 flex items-center gap-3 rounded-xl border p-4 text-sm transition ${
            feedback.type === 'success'
              ? 'border-green-200 bg-green-50 text-green-800 dark:border-green-800/60 dark:bg-green-900/20 dark:text-green-200'
              : 'border-red-200 bg-red-50 text-red-700 dark:border-red-800/60 dark:bg-red-900/20 dark:text-red-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <svg className="h-5 w-5 text-green-500 dark:text-green-300" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-7.25 7.25a1 1 0 01-1.414 0l-3-3a1 1 0 111.414-1.414L8.75 11.086l6.543-6.543a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
          ) : (
            <AlertCircle className="h-5 w-5 text-red-500" />
          )}
          <span className="flex-1">{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-semibold text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            Cerrar
          </button>
        </div>
      )}

      <div className="mt-6">
        {isLoading ? (
          <div className="py-10">
            <LoadingSpinner text="Cargando sesiones programadas" />
          </div>
        ) : orderedSessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-gray-300 py-12 text-center dark:border-gray-700">
            <CalendarDays className="h-10 w-10 text-gray-400" />
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">No hay sesiones programadas.</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Crea tu primera sesión para activar la agenda compartida entre administración e instructores.
            </p>
            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              <Plus className="h-4 w-4" />
              Crear sesión
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {orderedSessions.map((session) => {
                const occupancy = session.capacidad > 0 ? Math.round((session.inscritos / session.capacidad) * 100) : 0;
                const availableSeats = Math.max(0, session.capacidad - session.inscritos);

                return (
                  <motion.div
                    key={session.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="rounded-2xl border border-gray-200 p-5 transition hover:shadow-md dark:border-gray-800"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">{session.courseName}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{session.instructorName}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500">{session.empresa}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="h-3.5 w-3.5" />
                          {formatDateLabel(session.fecha)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {session.horario || 'Horario por definir'}
                        </span>
                        <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold ${MODE_BADGES[session.modalidad]}`}>
                          {session.modalidad}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {session.ubicacion}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <div>
                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5" /> Ocupación
                          </span>
                          <span className="font-semibold text-gray-700 dark:text-gray-200">
                            {session.inscritos}/{session.capacidad} ({occupancy}%)
                          </span>
                        </div>
                        <div className="mt-2 h-2 rounded-full bg-gray-200 dark:bg-gray-700">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#E05A2A] via-amber-500 to-amber-400"
                            style={{ width: `${Math.min(100, Math.max(0, occupancy))}%` }}
                          />
                        </div>
                        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                          Cupos disponibles: <span className="font-semibold text-gray-700 dark:text-gray-200">{availableSeats}</span>
                        </p>
                      </div>

                      <div className="flex flex-col gap-2 text-xs text-gray-500 dark:text-gray-400">
                        <p>
                          Precio listado: <span className="font-semibold text-gray-900 dark:text-white">{formatCurrencyMXN(session.precio)}</span>
                        </p>
                        {session.link && (
                          <div className="inline-flex items-center gap-2 break-all">
                            <Link2 className="h-3.5 w-3.5 text-[#E05A2A]" />
                            <a
                              href={session.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[#E05A2A] hover:underline"
                            >
                              Abrir enlace
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        )}
                        {session.notas && <p className="text-[11px] italic text-gray-400">Notas: {session.notas}</p>}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(session)}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                      >
                        <Edit2 className="h-3.5 w-3.5" /> Editar
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === session.id}
                        onClick={() => handleDelete(session)}
                        className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {deletingId === session.id ? 'Eliminando...' : 'Eliminar'}
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-10 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: -16 }}
              transition={{ duration: 0.2 }}
              className="max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-900"
            >
              <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {modalMode === 'create' ? 'Nueva sesión de curso' : 'Editar sesión'}
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Define fecha, horario, modalidad y enlace para sincronizar con instructores y alumnos.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6 overflow-y-auto px-6 py-4">
                {formError && (
                  <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-200">
                    <AlertCircle className="h-4 w-4" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="grid gap-4 md:grid-cols-2">
                  <label className="flex flex-col gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                    Curso *
                    <select
                      value={formState.courseId}
                      onChange={(event) => handleFieldChange('courseId', event.target.value)}
                      required
                      className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                    >
                      <option value="">Selecciona un curso</option>
                      {courses.map((course) => (
                        <option key={course.id} value={course.id}>
                          {course.title}
                        </option>
                      ))}
                    </select>
                  </label>

                  {context === 'admin' ? (
                    <label className="flex flex-col gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                      Instructor asignado *
                      <select
                        value={formState.instructorId}
                        onChange={(event) => handleFieldChange('instructorId', event.target.value)}
                        required
                        className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                      >
                        <option value="">Selecciona instructor</option>
                        {instructorOptions.map((option) => (
                          <option key={option.id} value={option.id}>
                            {option.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <div className="flex flex-col justify-end rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-600 dark:border-gray-800 dark:bg-gray-800/50 dark:text-gray-300">
                      Instructor asignado
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">
                        {instructorOptions.find((option) => option.id === defaultInstructorId)?.name || 'Instructor asignado'}
                      </span>
                    </div>
                  )}

                  <label className="flex flex-col gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                    Empresa / Cliente
                    <input
                      value={formState.empresa}
                      onChange={(event) => handleFieldChange('empresa', event.target.value)}
                      placeholder="Nombre de la empresa"
                      className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                    />
                  </label>

                  <label className="flex flex-col gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                    Ubicación / Sala
                    <input
                      value={formState.ubicacion}
                      onChange={(event) => handleFieldChange('ubicacion', event.target.value)}
                      placeholder="Ej. Aula 201, Zoom, etc."
                      className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                    />
                  </label>

                  <label className="flex flex-col gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                    Fecha *
                    <input
                      type="date"
                      value={formState.fecha}
                      onChange={(event) => handleFieldChange('fecha', event.target.value)}
                      required
                      className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                      Hora inicio *
                      <input
                        type="time"
                        value={formState.startTime}
                        onChange={(event) => handleFieldChange('startTime', event.target.value)}
                        required
                        className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                      />
                    </label>
                    <label className="flex flex-col gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                      Hora fin *
                      <input
                        type="time"
                        value={formState.endTime}
                        onChange={(event) => handleFieldChange('endTime', event.target.value)}
                        required
                        className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                      />
                    </label>
                  </div>

                  <label className="flex flex-col gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                    Modalidad *
                    <select
                      value={formState.modalidad}
                      onChange={(event) => handleFieldChange('modalidad', event.target.value as Session['modalidad'])}
                      className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                    >
                      <option value="Presencial">Presencial</option>
                      <option value="En línea">En línea</option>
                      <option value="Híbrida">Híbrida</option>
                    </select>
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                      Capacidad *
                      <input
                        type="number"
                        min={1}
                        value={formState.capacidad}
                        onChange={(event) => handleFieldChange('capacidad', event.target.value)}
                        required
                        className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                      />
                    </label>
                    <label className="flex flex-col gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                      Precio (MXN)
                      <input
                        type="number"
                        min={0}
                        value={formState.precio}
                        onChange={(event) => handleFieldChange('precio', event.target.value)}
                        className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                      />
                    </label>
                  </div>

                  {modalMode === 'edit' && (
                    <label className="flex flex-col gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                      Inscritos (opcional)
                      <input
                        type="number"
                        min={0}
                        value={formState.inscritos}
                        onChange={(event) => handleFieldChange('inscritos', event.target.value)}
                        className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                      />
                    </label>
                  )}

                  <label className="md:col-span-2 flex flex-col gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                    Link de Google Meet {formState.modalidad === 'En línea' && '*'}
                    <input
                      value={formState.link}
                      onChange={(event) => handleFieldChange('link', event.target.value)}
                      placeholder="https://meet.google.com/abc-defg-hij"
                      className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                      required={formState.modalidad === 'En línea'}
                      pattern={formState.modalidad === 'En línea' ? 'https://meet.google.com/.*' : undefined}
                      title={formState.modalidad === 'En línea' ? 'Solo enlaces de Google Meet' : ''}
                    />
                    {formState.modalidad === 'En línea' && formState.link && !/^https:\/\/meet\.google\.com\//.test(formState.link) && (
                      <span className="text-xs text-red-500 mt-1">El enlace debe ser de Google Meet (https://meet.google.com/...)</span>
                    )}
                  </label>

                  <label className="md:col-span-2 flex flex-col gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                    Notas internas
                    <textarea
                      value={formState.notas}
                      onChange={(event) => handleFieldChange('notas', event.target.value)}
                      placeholder="Indicaciones adicionales para instructores o alumnos..."
                      className="min-h-[100px] rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                    />
                  </label>
                </div>

                <div className="flex flex-col gap-3 border-t border-gray-200 pt-4 sm:flex-row sm:justify-end dark:border-gray-700">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-xl border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                    disabled={isSubmitting}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E05A2A] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#cf4d21] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? 'Guardando...' : modalMode === 'create' ? 'Guardar borrador' : 'Guardar cambios'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
