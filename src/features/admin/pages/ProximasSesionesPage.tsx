import React, { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Calendar, Clock, Users, MapPin, DollarSign, CreditCard, BookmarkPlus, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../../../components/dashboards/shared/LoadingSpinner';
import { dbHelpers } from '../../../lib/mongo';
import { fetchUpcomingSessions, type BackendSession } from '../../../services/sessionsService';

interface SesionDetalle {
  id: string;
  curso: string;
  instructor: string;
  fecha: Date;
  fechaTexto: string;
  hora: string;
  duracion: string;
  ubicacion: string;
  modalidad: 'presencial' | 'online' | 'híbrido';
  cupoTotal: number;
  cupoDisponible: number;
  precio: number;
  empresa: string;
  categoria: string;
  diasRestantes: number;
  requierePagoAnticipado: boolean;
}

const dateLongFormatter = new Intl.DateTimeFormat('es-MX', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
});

const formatDateLong = (date: Date) => dateLongFormatter.format(date);

const timeMatch = /^(\d{1,2}):(\d{2})/;

const sanitizeTime = (value?: string): string | null => {
  if (!value) return null;
  const match = value.match(timeMatch);
  if (!match) return null;
  const hours = match[1].padStart(2, '0');
  const minutes = match[2];
  return `${hours}:${minutes} hrs`;
};

const parseTimeToMinutes = (value?: string): number | null => {
  if (!value) return null;
  const match = value.match(timeMatch);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return null;
  return hours * 60 + minutes;
};

const formatDuration = (start?: string, end?: string): string => {
  const startMinutes = parseTimeToMinutes(start);
  const endMinutes = parseTimeToMinutes(end);

  if (startMinutes != null && endMinutes != null && endMinutes > startMinutes) {
    const diff = endMinutes - startMinutes;
    const hours = Math.floor(diff / 60);
    const minutes = diff % 60;

    if (minutes === 0) {
      return `${hours} hora${hours === 1 ? '' : 's'}`;
    }

    if (hours === 0) {
      return `${minutes} minutos`;
    }

    return `${hours} h ${minutes} min`;
  }

  return 'Duración por confirmar';
};

const formatHourRange = (start?: string, end?: string): string => {
  const startLabel = sanitizeTime(start);
  const endLabel = sanitizeTime(end);

  if (startLabel && endLabel) {
    return `${startLabel} - ${endLabel}`;
  }

  if (startLabel) return startLabel;
  if (endLabel) return endLabel;
  return 'Horario por definir';
};

const mapModalidad = (modalidad: string | undefined): 'presencial' | 'online' | 'híbrido' => {
  switch ((modalidad ?? '').toLowerCase()) {
    case 'presencial':
      return 'presencial';
    case 'hibrida':
    case 'híbrida':
    case 'híbrido':
      return 'híbrido';
    default:
      return 'online';
  }
};

const extractNumericPrice = (value: unknown): number => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const numeric = Number(value.replace(/[^0-9.,]/g, '').replace(',', '.'));
    return Number.isFinite(numeric) ? numeric : 0;
  }
  return 0;
};

const ensureValidDate = (value: string): Date => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return new Date();
  }
  return date;
};

const ProximasSesionesPage: React.FC = () => {
  const navigate = useNavigate();
  const [sesionSeleccionada, setSesionSeleccionada] = useState<SesionDetalle | null>(null);
  const [mostrarModalReserva, setMostrarModalReserva] = useState(false);
  const [tipoAccion, setTipoAccion] = useState<'reservar' | 'pagar'>('reservar');
  const [confirmacion, setConfirmacion] = useState(false);

  const sessionsQuery = useQuery<BackendSession[]>({
    queryKey: ['admin', 'proximas-sesiones', 'sessions'],
    queryFn: fetchUpcomingSessions,
    staleTime: 60_000,
  });

  const coursesQuery = useQuery({
    queryKey: ['admin', 'proximas-sesiones', 'courses'],
    queryFn: () => dbHelpers.getCoursesWithInstructor(),
    staleTime: 5 * 60_000,
  });

  const currencyFormatter = useMemo(
    () =>
      new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
        maximumFractionDigits: 0,
      }),
    [],
  );

  const sesiones = useMemo<SesionDetalle[]>(() => {
    const sessions = sessionsQuery.data ?? [];
    const courses = coursesQuery.data ?? [];
    const courseMap = new Map<string, any>();

    courses.forEach((course: any) => {
      const rawId = course?.id ?? course?.course_id ?? course?.localId;
      if (rawId != null) {
        courseMap.set(String(rawId), course);
      }
    });

    return sessions
      .map((session) => {
        const course = courseMap.get(session.course_id) ?? courseMap.get(String(session.course_id));

        const sessionDate = ensureValidDate(session.fecha);
        const capacidad = session.capacidad_maxima ?? 0;
        const inscritos = session.estudiantes_inscritos ?? 0;
        const cupoTotal = capacidad > 0 ? capacidad : 0;
        const cupoDisponible = cupoTotal > 0 ? Math.max(cupoTotal - inscritos, 0) : 0;
        const diasRestantes = Math.max(
          0,
          Math.ceil((sessionDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
        );

        const courseTitle =
          (course && typeof course.title === 'string' ? course.title : undefined) ||
          (course && typeof course.titulo === 'string' ? course.titulo : undefined) ||
          session.titulo ||
          'Sesión sin título';

        const courseCategory =
          (course && typeof course.category === 'string' ? course.category : undefined) ||
          (course && typeof course.categoria === 'string' ? course.categoria : undefined) ||
          'Sin categoría';

        const instructorName =
          (course?.instructor &&
          typeof course.instructor === 'object' &&
          course.instructor !== null &&
          typeof (course.instructor as Record<string, unknown>).nombre === 'string'
            ? ((course.instructor as Record<string, unknown>).nombre as string)
            : undefined) ||
          (course && typeof course.instructorName === 'string' ? course.instructorName : undefined) ||
          (course && typeof course.instructor_nombre === 'string' ? course.instructor_nombre : undefined) ||
          (session.instructor_id ? `Instructor ${session.instructor_id}` : undefined) ||
          'Instructor asignado';

        const priceSource =
          (course && (course as Record<string, unknown>).price) ??
          (course && (course as Record<string, unknown>).precio) ??
          session.precio;

        return {
          id: session.id,
          curso: courseTitle,
          instructor: instructorName,
          fecha: sessionDate,
          fechaTexto: formatDateLong(sessionDate),
          hora: formatHourRange(session.hora_inicio, session.hora_fin),
          duracion: formatDuration(session.hora_inicio, session.hora_fin),
          ubicacion: session.ubicacion ?? 'Ubicación por definir',
          modalidad: mapModalidad(session.modalidad),
          cupoTotal,
          cupoDisponible,
          precio: extractNumericPrice(priceSource),
          empresa: session.empresa ?? 'Empresa por confirmar',
          categoria: courseCategory,
          diasRestantes,
          requierePagoAnticipado: diasRestantes <= 2,
        } satisfies SesionDetalle;
      })
      .sort((a, b) => a.fecha.getTime() - b.fecha.getTime());
  }, [coursesQuery.data, sessionsQuery.data]);

  useEffect(() => {
    if (!sesionSeleccionada) return;
    const updated = sesiones.find((sesion) => sesion.id === sesionSeleccionada.id);
    if (!updated) {
      setSesionSeleccionada(null);
      setMostrarModalReserva(false);
      setConfirmacion(false);
      return;
    }
    if (updated !== sesionSeleccionada) {
      setSesionSeleccionada(updated);
    }
  }, [sesionSeleccionada, sesiones]);

  const handleAbrirModal = (sesion: SesionDetalle, tipo: 'reservar' | 'pagar') => {
    setSesionSeleccionada(sesion);
    setTipoAccion(tipo);
    setMostrarModalReserva(true);
    setConfirmacion(false);
  };

  const handleConfirmarAccion = () => {
    setConfirmacion(true);
    setTimeout(() => {
      setMostrarModalReserva(false);
      setSesionSeleccionada(null);
      setConfirmacion(false);
    }, 2500);
  };

  const isLoading = sessionsQuery.isLoading || coursesQuery.isLoading;
  const loadError = sessionsQuery.error ?? coursesQuery.error;
  const errorMessage =
    loadError instanceof Error ? loadError.message : loadError ? 'No se pudo cargar la información.' : null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <button
            onClick={() => navigate('/admin#resumen')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-[#E05A2A] dark:text-gray-400 dark:hover:text-[#E05A2A] transition mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al resumen
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <Calendar className="w-8 h-8 text-[#E05A2A]" />
              Próximas Sesiones Programadas
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-2">
              Agenda operativa, reservas y pagos anticipados
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {isLoading ? (
            <div className="col-span-full flex justify-center py-12">
              <LoadingSpinner />
            </div>
          ) : loadError ? (
            <div className="col-span-full rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
              <p className="font-semibold mb-1">No pudimos cargar las sesiones.</p>
              <p>{errorMessage}</p>
            </div>
          ) : sesiones.length === 0 ? (
            <div className="col-span-full rounded-xl border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
              Aún no hay sesiones programadas. Puedes crear una desde el panel de gestión.
            </div>
          ) : (
            sesiones.map((sesion, index) => {
              const ocupados = Math.max(sesion.cupoTotal - sesion.cupoDisponible, 0);
              const ocupacionPorcentaje =
                sesion.cupoTotal > 0 ? Math.round((ocupados / sesion.cupoTotal) * 100) : 0;
              const esUrgente = sesion.diasRestantes <= 2;

              return (
                <motion.div
                  key={sesion.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`rounded-2xl border bg-white p-6 shadow-sm dark:bg-gray-900 ${
                    esUrgente ? 'border-red-300 dark:border-red-800' : 'border-gray-200 dark:border-gray-800'
                  }`}
                >
                  {esUrgente && (
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700 dark:bg-red-900/30 dark:text-red-300">
                      <AlertCircle className="w-3 h-3" />
                      Pago requerido en {sesion.diasRestantes} día{sesion.diasRestantes > 1 ? 's' : ''}
                    </div>
                  )}

                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{sesion.curso}</h3>
                    <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                      {sesion.categoria}
                    </span>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                      <Calendar className="w-4 h-4 text-[#E05A2A]" />
                      <span>{sesion.fechaTexto}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                      <Clock className="w-4 h-4 text-[#E05A2A]" />
                      <span>{sesion.hora} • {sesion.duracion}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                      <MapPin className="w-4 h-4 text-[#E05A2A]" />
                      <span>{sesion.ubicacion}</span>
                      <span
                        className={`ml-auto rounded-full px-2 py-0.5 text-xs font-semibold ${
                          sesion.modalidad === 'online'
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                            : sesion.modalidad === 'presencial'
                            ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
                        }`}
                      >
                        {sesion.modalidad}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                      <Users className="w-4 h-4 text-[#E05A2A]" />
                      <span>Instructor: {sesion.instructor}</span>
                    </div>
                  </div>

                  <div className="mb-4 rounded-xl bg-gradient-to-r from-[#E05A2A]/10 to-amber-500/10 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Precio por persona</span>
                      <span className="text-2xl font-bold text-[#E05A2A]">{currencyFormatter.format(sesion.precio)}</span>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-300 mb-2">
                      <span>
                        {sesion.cupoTotal > 0
                          ? `Ocupación: ${ocupados}/${sesion.cupoTotal}`
                          : 'Capacidad por definir'}
                      </span>
                      <span>{sesion.cupoTotal > 0 ? `${ocupacionPorcentaje}%` : '—'}</span>
                    </div>
                    <div className="h-2 rounded-full bg-gray-200 dark:bg-gray-700">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#E05A2A] to-amber-500"
                        style={{ width: `${ocupacionPorcentaje}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                      {sesion.cupoTotal > 0 ? `${sesion.cupoDisponible} lugares disponibles` : 'Cupo por confirmar'}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    {!esUrgente && (
                      <button
                        onClick={() => handleAbrirModal(sesion, 'reservar')}
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#E05A2A] bg-white px-4 py-2.5 text-sm font-semibold text-[#E05A2A] hover:bg-[#E05A2A] hover:text-white transition dark:bg-gray-900"
                      >
                        <BookmarkPlus className="w-4 h-4" />
                        Reservar
                      </button>
                    )}
                    <button
                      onClick={() => handleAbrirModal(sesion, 'pagar')}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E05A2A] to-amber-500 px-4 py-2.5 text-sm font-semibold text-white hover:from-[#cf4d21] hover:to-amber-600 transition shadow-lg"
                    >
                      <CreditCard className="w-4 h-4" />
                      Pagar ahora
                    </button>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

        <AnimatePresence>
          {mostrarModalReserva && sesionSeleccionada && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
              onClick={() => setMostrarModalReserva(false)}
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl dark:border-gray-800 dark:bg-gray-900"
              >
                {!confirmacion ? (
                  <>
                    <div className="mb-4 flex items-start justify-between">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                          {tipoAccion === 'reservar' ? 'Reservar lugar' : 'Confirmar pago'}
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                          {sesionSeleccionada.curso}
                        </p>
                      </div>
                      <button
                        onClick={() => setMostrarModalReserva(false)}
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="space-y-4 mb-6">
                      <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800">
                        <div className="flex items-center gap-3 mb-3">
                          <Calendar className="w-5 h-5 text-[#E05A2A]" />
                          <span className="font-semibold text-gray-900 dark:text-white">{sesionSeleccionada.fechaTexto}</span>
                        </div>
                        <div className="flex items-center gap-3 mb-3">
                          <Clock className="w-5 h-5 text-[#E05A2A]" />
                          <span className="text-sm text-gray-600 dark:text-gray-300">{sesionSeleccionada.hora}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <MapPin className="w-5 h-5 text-[#E05A2A]" />
                          <span className="text-sm text-gray-600 dark:text-gray-300">{sesionSeleccionada.ubicacion}</span>
                        </div>
                      </div>

                      <div className="rounded-xl bg-gradient-to-r from-[#E05A2A]/10 to-amber-500/10 p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <DollarSign className="w-5 h-5 text-[#E05A2A]" />
                            <span className="font-semibold text-gray-900 dark:text-white">Total a {tipoAccion === 'reservar' ? 'reservar' : 'pagar'}</span>
                          </div>
                          <span className="text-2xl font-bold text-[#E05A2A]">
                            {currencyFormatter.format(sesionSeleccionada.precio)}
                          </span>
                        </div>
                      </div>

                      {tipoAccion === 'reservar' && (
                        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 dark:bg-amber-900/20 dark:border-amber-800">
                          <p className="text-xs text-amber-800 dark:text-amber-300">
                            <strong>Importante:</strong> Deberás liquidar el pago completo como máximo 2 días antes de la fecha programada.
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => setMostrarModalReserva(false)}
                        className="flex-1 rounded-xl border-2 border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={handleConfirmarAccion}
                        className="flex-1 rounded-xl bg-gradient-to-r from-[#E05A2A] to-amber-500 px-4 py-2.5 text-sm font-semibold text-white hover:from-[#cf4d21] hover:to-amber-600"
                      >
                        Confirmar
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-8">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4 dark:bg-green-900/30"
                    >
                      <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
                    </motion.div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                      {tipoAccion === 'reservar' ? '¡Reserva confirmada!' : '¡Pago procesado!'}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Recibirás un correo de confirmación con todos los detalles.
                    </p>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ProximasSesionesPage;
