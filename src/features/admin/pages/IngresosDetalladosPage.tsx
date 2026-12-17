import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowLeft, TrendingUp, DollarSign, Calendar, Filter, Download, PieChart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../../../components/dashboards/shared/LoadingSpinner';
import { dbHelpers } from '../../../lib/mongo';

interface IngresoDetalle {
  id: string;
  curso: string;
  instructor: string;
  categoria: string;
  estudiantes: number;
  precioUnitario: number;
  ingresoTotal: number;
  fecha: string;
  fechaISO: string;
  status: 'completado' | 'pendiente' | 'programado';
}

type BackendCourseRecord = Record<string, unknown> & {
  id?: string | number;
};

const parseNumber = (value: unknown, fallback = 0): number => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const numeric = Number(value.replace(/[^0-9.,-]/g, '').replace(',', '.'));
    if (!Number.isNaN(numeric) && Number.isFinite(numeric)) {
      return numeric;
    }
  }
  return fallback;
};

const extractStudentCount = (course: BackendCourseRecord): number => {
  if (typeof course.students === 'number') {
    return Math.max(0, course.students);
  }

  if (typeof course.total_estudiantes === 'number') {
    return Math.max(0, course.total_estudiantes);
  }

  if (Array.isArray(course.enrollments) && course.enrollments.length > 0) {
    const enrollment = course.enrollments[0] as Record<string, unknown>;
    const count = parseNumber(enrollment.count ?? enrollment.total);
    if (count > 0) {
      return count;
    }
  }

  const stats = (course.stats ?? course.course_stats) as Record<string, unknown> | undefined;
  if (stats) {
    const total = parseNumber(stats.totalStudents ?? stats.total_estudiantes ?? stats.inscritos);
    if (total > 0) {
      return total;
    }
  }

  return 0;
};

const extractPrice = (course: BackendCourseRecord): number => {
  if (course.price != null) {
    return Math.max(0, parseNumber(course.price));
  }

  if (course.precio != null) {
    return Math.max(0, parseNumber(course.precio));
  }

  if (course.cost != null) {
    return Math.max(0, parseNumber(course.cost));
  }

  return 0;
};

const extractCategory = (course: BackendCourseRecord): string => {
  if (typeof course.category === 'string' && course.category.trim().length > 0) {
    return course.category;
  }
  if (typeof course.categoria === 'string' && course.categoria.trim().length > 0) {
    return course.categoria;
  }
  return 'General';
};

const extractInstructorName = (course: BackendCourseRecord): string => {
  const instructor = course.instructor;
  if (instructor && typeof instructor === 'object') {
    const name = (instructor as Record<string, unknown>).nombre ?? (instructor as Record<string, unknown>).name;
    if (typeof name === 'string' && name.trim().length > 0) {
      return name;
    }
  }

  if (typeof course.instructorName === 'string') {
    return course.instructorName;
  }

  if (typeof course.instructor_nombre === 'string') {
    return course.instructor_nombre;
  }

  if (typeof course.instructor === 'string') {
    return course.instructor;
  }

  if (course.instructor_id) {
    return `Instructor ${course.instructor_id}`;
  }

  return 'Instructor asignado';
};

const deriveStatus = (course: BackendCourseRecord, estudiantes: number): IngresoDetalle['status'] => {
  const isPublished = course.publicado ?? course.published;
  if (estudiantes > 0 && isPublished !== false) {
    return 'completado';
  }
  if (isPublished === false) {
    return 'pendiente';
  }
  return 'programado';
};

const parseDateValue = (value: unknown): Date => {
  if (typeof value === 'string') {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      return date;
    }
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value;
  }
  return new Date();
};

const IngresosDetalladosPage: React.FC = () => {
  const navigate = useNavigate();
  const [filtroCategoria, setFiltroCategoria] = useState<string>('todas');
  const [filtroStatus, setFiltroStatus] = useState<string>('todos');

  const coursesQuery = useQuery<BackendCourseRecord[]>({
    queryKey: ['admin', 'ingresos-detallados', 'courses'],
    queryFn: () => dbHelpers.getCoursesWithInstructor(),
    staleTime: 5 * 60_000,
  });

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat('es-MX', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    [],
  );

  const currencyFormatter = useMemo(
    () =>
      new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
        maximumFractionDigits: 0,
      }),
    [],
  );

  const ingresos = useMemo<IngresoDetalle[]>(() => {
    const items = (coursesQuery.data ?? []).map((course, index) => {
      const estudiantes = extractStudentCount(course);
      const precioUnitario = extractPrice(course);
      const ingresoTotal = estudiantes * precioUnitario;
      const status = deriveStatus(course, estudiantes);
      const rawDate =
        course.updated_at ?? course.created_at ?? course.fecha ?? course.published_at ?? new Date().toISOString();
      const parsedDate = parseDateValue(rawDate);
      const fechaISO = parsedDate.toISOString();

      return {
        id: `ingreso-${course.id ?? index}`,
        curso:
          (typeof course.title === 'string' && course.title) ||
          (typeof course.titulo === 'string' && course.titulo) ||
          'Curso sin título',
        instructor: extractInstructorName(course),
        categoria: extractCategory(course),
        estudiantes,
        precioUnitario,
        ingresoTotal,
        fecha: dateFormatter.format(parsedDate),
        fechaISO,
        status,
      } satisfies IngresoDetalle;
    });

    return items.sort((a, b) => b.fechaISO.localeCompare(a.fechaISO));
  }, [coursesQuery.data, dateFormatter]);

  const ingresosFiltrados = useMemo(() => {
    return ingresos.filter(ingreso => {
      const pasaCategoria = filtroCategoria === 'todas' || ingreso.categoria === filtroCategoria;
      const pasaStatus = filtroStatus === 'todos' || ingreso.status === filtroStatus;
      return pasaCategoria && pasaStatus;
    });
  }, [ingresos, filtroCategoria, filtroStatus]);

  const totales = useMemo(() => {
    const total = ingresosFiltrados.reduce((sum, ing) => sum + ing.ingresoTotal, 0);
    const completados = ingresosFiltrados.filter(i => i.status === 'completado').reduce((sum, ing) => sum + ing.ingresoTotal, 0);
    const pendientes = ingresosFiltrados.filter(i => i.status === 'pendiente').reduce((sum, ing) => sum + ing.ingresoTotal, 0);
    const programados = ingresosFiltrados.filter(i => i.status === 'programado').reduce((sum, ing) => sum + ing.ingresoTotal, 0);

    return { total, completados, pendientes, programados };
  }, [ingresosFiltrados]);

  const categorias = useMemo(() => {
    const cats = new Set(ingresos.map(i => i.categoria));
    return ['todas', ...Array.from(cats)];
  }, [ingresos]);

  const isLoading = coursesQuery.isLoading;
  const loadError = coursesQuery.error;
  const errorMessage = loadError instanceof Error ? loadError.message : loadError ? 'No se pudo cargar la información.' : null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/admin#resumen')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-[#E05A2A] dark:text-gray-400 dark:hover:text-[#E05A2A] transition mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al resumen
          </button>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                <DollarSign className="w-8 h-8 text-green-600" />
                Ingresos Proyectados Detallados
              </h1>
              <p className="text-gray-500 dark:text-gray-400 mt-2">
                Desglose completo de ingresos por curso, instructor y categoría
              </p>
            </div>
            <button className="inline-flex items-center gap-2 rounded-xl bg-[#E05A2A] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#cf4d21]">
              <Download className="w-4 h-4" />
              Exportar Excel
            </button>
          </div>
        </div>

        {/* Tarjetas de resumen */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 p-3 text-white">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Total</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{currencyFormatter.format(totales.total)}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 p-3 text-white">
                <PieChart className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Completados</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{currencyFormatter.format(totales.completados)}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 p-3 text-white">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Pendientes</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{currencyFormatter.format(totales.pendientes)}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-gradient-to-br from-purple-500 to-fuchsia-500 p-3 text-white">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Programados</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{currencyFormatter.format(totales.programados)}</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Filtros */}
        <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Filtros:</span>
            </div>
            <select
              value={filtroCategoria}
              onChange={(e) => setFiltroCategoria(e.target.value)}
              className="rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              {categorias.map(cat => (
                <option key={cat} value={cat}>{cat === 'todas' ? 'Todas las categorías' : cat}</option>
              ))}
            </select>
            <select
              value={filtroStatus}
              onChange={(e) => setFiltroStatus(e.target.value)}
              className="rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="todos">Todos los estados</option>
              <option value="completado">Completado</option>
              <option value="pendiente">Pendiente</option>
              <option value="programado">Programado</option>
            </select>
          </div>
        </div>

        {/* Tabla de ingresos */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 overflow-hidden"
        >
          {isLoading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner />
            </div>
          ) : loadError ? (
            <div className="p-6 text-sm text-red-600 dark:text-red-300">
              <p className="font-semibold mb-1">No pudimos cargar los ingresos.</p>
              <p>{errorMessage}</p>
            </div>
          ) : ingresosFiltrados.length === 0 ? (
            <div className="p-8 text-center text-sm text-gray-500 dark:text-gray-400">
              No hay registros que coincidan con los filtros seleccionados.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/60">
                  <tr>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Curso</th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Instructor</th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Categoría</th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Estudiantes</th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Precio</th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Ingreso Total</th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Fecha</th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                  {ingresosFiltrados.map((ingreso, index) => (
                    <motion.tr
                      key={ingreso.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.02 }}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/40"
                    >
                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{ingreso.curso}</td>
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{ingreso.instructor}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                          {ingreso.categoria}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{ingreso.estudiantes}</td>
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{currencyFormatter.format(ingreso.precioUnitario)}</td>
                      <td className="px-6 py-4 font-bold text-green-600 dark:text-green-400">{currencyFormatter.format(ingreso.ingresoTotal)}</td>
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{ingreso.fecha}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                            ingreso.status === 'completado'
                              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                              : ingreso.status === 'pendiente'
                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
                              : 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300'
                          }`}
                        >
                          {ingreso.status.toUpperCase()}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default IngresosDetalladosPage;
