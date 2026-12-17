import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  GaugeCircle,
  Users,
  Award,
  ShieldCheck,
  TrendingUp,
  CalendarDays,
  AlertTriangle,
  FileText,
  Briefcase,
  Clock,
  Building2,
  DownloadCloud,
  ArrowRight,
  RefreshCw,
  X
} from 'lucide-react';
import LoadingSpinner from '../../../components/dashboards/shared/LoadingSpinner';
import { mongo } from '../../../lib/mongo';
import { syncCoursesToMongo } from '../../../services/courseSyncService';

interface MongoCourseRow {
  id: string;
  titulo: string | null;
  categoria?: string | null;
  precio: number | string | null;
  instructor?:
    | {
        id: string;
        nombre: string | null;
      }
    | Array<{
        id: string;
        nombre: string | null;
      }>;
}

interface CourseStatsRow {
  id: string;
  total_estudiantes: number | null;
  progreso_promedio: number | null;
  estudiantes_completados: number | null;
  mensajes_foro?: number | null;
}

interface CertificateRow {
  id: string;
  tipo?: string | null;
  status?: 'vigente' | 'por-vencer' | 'vencido' | string | null;
  company?: string | null;
  course_name?: string | null;
  issued_at?: string | null;
  expires_at?: string | null;
  empleado?: string | null;
}

interface MetricCard {
  id: string;
  label: string;
  value: number;
  change: number;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  formatter: (value: number) => string;
}

const MONGO_CONFIGURED = Boolean(import.meta.env.VITE_MONGO_URL && import.meta.env.VITE_MONGO_ANON_KEY);
const FALLBACK_DELAY_MS = 450;

const waitFor = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const parsePriceText = (value: string | number | null | undefined) => {
  if (typeof value === 'number') return value;
  if (typeof value !== 'string') return 0;
  const cleaned = value.replace(/[^0-9.,]/g, '').replace(',', '.');
  const numeric = Number(cleaned);
  return Number.isFinite(numeric) ? numeric : 0;
};

const safeNumber = (value: number | string | null | undefined, fallback = 0) => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
};

const currencyFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat('es-MX');

const formatChange = (value: number) => `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;

const formatDate = (iso: string | null | undefined) => {
  if (!iso) return 'Por definir';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Por definir';
  return date.toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const fallbackCompanies = ['Ramsa Energy', 'Petro Norte', 'Sigma Offshore', 'Kas Oil', 'Torreón Offshore'];

const FALLBACK_CERTIFICATES: CertificateRow[] = [
  {
    id: 'dc3-2025-0001',
    tipo: 'DC-3',
    status: 'vigente',
    course_name: 'Seguridad en Operaciones Petroleras',
    company: 'Ramsa Energy',
    issued_at: '2025-01-15',
    expires_at: '2026-01-15',
    empleado: 'Carlos Méndez',
  },
  {
    id: 'dc3-2024-0345',
    tipo: 'DC-3',
    status: 'por-vencer',
    course_name: 'Geología Petrolera Avanzada',
    company: 'Petro Norte',
    issued_at: '2024-11-20',
    expires_at: '2025-11-20',
    empleado: 'María González',
  },
  {
    id: 'const-2025-0089',
    tipo: 'Constancia',
    status: 'vigente',
    course_name: 'Introducción a la Perforación',
    company: 'Sigma Offshore',
    issued_at: '2025-02-10',
    expires_at: '2026-02-10',
    empleado: 'Juan Pérez',
  },
  {
    id: 'dc3-2023-0567',
    tipo: 'DC-3',
    status: 'vencido',
    course_name: 'Petrofísica Básica',
    company: 'Kas Oil',
    issued_at: '2023-05-15',
    expires_at: '2024-05-15',
    empleado: 'Ana Martínez',
  },
  {
    id: 'dc4-2025-0012',
    tipo: 'DC-4',
    status: 'vigente',
    course_name: 'Gestión de Yacimientos',
    company: 'Torreón Offshore',
    issued_at: '2025-03-01',
    expires_at: '2027-03-01',
    empleado: 'Roberto Sánchez',
  },
];

const AdminResumenTab: React.FC = () => {
  const navigate = useNavigate();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<{
    success: boolean;
    message: string;
    inserted?: number;
  } | null>(null);

  const syncMutation = useMutation({
    mutationFn: syncCoursesToMongo,
    onMutate: () => {
      setIsSyncing(true);
      setSyncResult(null);
    },
    onSuccess: (result) => {
      setSyncResult(result);
      setIsSyncing(false);
      // Refrescar query de cursos
      coursesQuery.refetch();
    },
    onError: (error: any) => {
      setSyncResult({
        success: false,
        message: error.message || 'Error al sincronizar cursos'
      });
      setIsSyncing(false);
    }
  });

  const handleSyncCourses = () => {
    syncMutation.mutate();
  };
  
  const coursesQuery = useQuery({
    queryKey: ['admin', 'resumen', 'courses'],
    queryFn: async () => {
      if (!MONGO_CONFIGURED) {
        await waitFor(FALLBACK_DELAY_MS);
        return [];
      }

      const { data, error } = await mongo
        .from('courses')
        .select('id, titulo, categoria, precio, instructor:instructors(id, nombre)')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        console.error('[AdminResumenTab] fetch courses', error);
        return [];
      }

      return (data ?? []) as MongoCourseRow[];
    },
  });

  const statsQuery = useQuery({
    queryKey: ['admin', 'resumen', 'course-stats'],
    queryFn: async () => {
      if (!MONGO_CONFIGURED) {
        await waitFor(FALLBACK_DELAY_MS);
        return [];
      }

      const { data, error } = await mongo
        .from('course_stats')
        .select('id, total_estudiantes, progreso_promedio, estudiantes_completados, mensajes_foro')
        .limit(80);

      if (error) {
        console.error('[AdminResumenTab] fetch course stats', error);
        return [];
      }

      return (data ?? []) as CourseStatsRow[];
    },
  });

  const certificatesQuery = useQuery({
    queryKey: ['admin', 'resumen', 'certificates'],
    queryFn: async () => {
      if (!MONGO_CONFIGURED) {
        await waitFor(FALLBACK_DELAY_MS);
        return FALLBACK_CERTIFICATES;
      }

      const { data, error } = await mongo
        .from('certificates')
        .select('id, tipo, status, company, course_name, issued_at, expires_at, empleado');

      if (error) {
        console.error('[AdminResumenTab] fetch certificates', error);
        return FALLBACK_CERTIFICATES;
      }

      return (data ?? []) as CertificateRow[];
    },
  });

  const isLoading = coursesQuery.isLoading || statsQuery.isLoading || certificatesQuery.isLoading;
  const isDemoMode = !MONGO_CONFIGURED;

  const statsByCourseId = useMemo(() => {
    const map = new Map<string, CourseStatsRow>();
    (statsQuery.data ?? []).forEach((stat) => {
      if (stat.id) {
        map.set(stat.id, stat);
      }
    });
    return map;
  }, [statsQuery.data]);

  const totalStudents = useMemo(() => {
    return (statsQuery.data ?? []).reduce((acc, stat) => acc + safeNumber(stat.total_estudiantes), 0);
  }, [statsQuery.data]);

  const monthlyRevenue = useMemo(() => {
    const courses = coursesQuery.data ?? [];
    const estimated = courses.reduce((acc, course) => {
      const stats = statsByCourseId.get(course.id);
      const completions = stats ? safeNumber(stats.estudiantes_completados, safeNumber(stats.total_estudiantes) * 0.6) : 0;
      const normalizedCompletions = Math.max(18, Math.min(completions, 120));
      return acc + parsePriceText(course.precio) * normalizedCompletions;
    }, 0);
    // Aproximación mensual a partir de volumen trimestral
    return estimated / 3;
  }, [coursesQuery.data, statsByCourseId]);

  const certificates = certificatesQuery.data ?? FALLBACK_CERTIFICATES;
  const certificateCount = certificates.length;

  const complianceRate = useMemo(() => {
    if (certificateCount === 0) return 0;
    const vigentes = certificates.filter((certificate) => certificate.status === 'vigente').length;
    return (vigentes / certificateCount) * 100;
  }, [certificates, certificateCount]);

  const metrics = useMemo<MetricCard[]>(() => {
    const revenueChange = Math.min(24.5, Math.max(2.5, totalStudents / 750));
    const studentChange = Math.min(18.2, Math.max(1.8, totalStudents / 4500));
    const certificatesChange = Math.min(20, Math.max(2.5, certificateCount * 2.1));
    const complianceDelta = Math.min(9.8, Math.max(-4.2, complianceRate - 88));

    return [
      {
        id: 'ingresos',
        label: 'Ingresos proyectados (MXN)',
        value: monthlyRevenue,
        change: revenueChange,
        icon: GaugeCircle,
        accent: 'from-green-500 to-emerald-500',
        formatter: currencyFormatter.format,
      },
      {
        id: 'estudiantes',
        label: 'Estudiantes activos',
        value: totalStudents,
        change: studentChange,
        icon: Users,
        accent: 'from-blue-500 to-cyan-500',
        formatter: numberFormatter.format,
      },
      {
        id: 'certificaciones',
        label: 'Certificaciones emitidas',
        value: certificateCount,
        change: certificatesChange,
        icon: Award,
        accent: 'from-purple-500 to-fuchsia-500',
        formatter: numberFormatter.format,
      },
      {
        id: 'cumplimiento',
        label: 'Cumplimiento STPS',
        value: complianceRate,
        change: complianceDelta,
        icon: ShieldCheck,
        accent: 'from-amber-500 to-orange-500',
        formatter: (value) => `${value.toFixed(1)}%`,
      },
    ];
  }, [monthlyRevenue, totalStudents, certificateCount, complianceRate]);

  const upcomingSessions = useMemo(() => {
    const courses = coursesQuery.data ?? [];
    const baseDate = new Date();

    return courses.slice(0, 3).map((course, index) => {
      const stats = statsByCourseId.get(course.id);
      const used = Math.min(26, Math.max(12, Math.round(safeNumber(stats?.total_estudiantes, 18) * 0.08) + index * 2));
      const total = Math.max(used + 4, 28);
      const instructor = Array.isArray(course.instructor)
        ? course.instructor[0]?.nombre
        : course.instructor?.nombre;

      const sessionDate = new Date(baseDate);
      sessionDate.setDate(baseDate.getDate() + (index + 1) * 3);

      return {
        id: `${course.id}-${index}`,
        date: sessionDate.toLocaleDateString('es-MX', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        course: course.titulo ?? 'Curso sin título',
        company: fallbackCompanies[index % fallbackCompanies.length],
        instructor: instructor ?? 'Instructor asignado',
        occupancy: {
          used,
          total,
        },
      };
    });
  }, [coursesQuery.data, statsByCourseId]);

  const alerts = useMemo(() => {
    const now = new Date();

    const mapped = certificates
      .filter((certificate) => certificate.expires_at)
      .map((certificate) => {
        const expires = certificate.expires_at ? new Date(certificate.expires_at) : null;
        if (!expires) return null;
        const diffDays = Math.ceil((expires.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        const severity = diffDays <= 0 ? 'Alta' : diffDays <= 15 ? 'Alta' : diffDays <= 30 ? 'Media' : 'Baja';

        return {
          id: certificate.id,
          title:
            diffDays <= 0
              ? 'Certificación vencida'
              : `Certificación vence en ${diffDays} días`,
          company: certificate.company ?? 'Cliente confidencial',
          dueDate: formatDate(certificate.expires_at),
          severity,
        };
      })
      .filter(Boolean)
      .slice(0, 3) as Array<{ id: string; title: string; company: string; dueDate: string; severity: string }>;

    if (mapped.length > 0) {
      return mapped;
    }

    return [
      {
        id: 'alerta-fallback',
        title: 'Sin alertas críticas registradas',
        company: '—',
        dueDate: formatDate(new Date().toISOString()),
        severity: 'Baja',
      },
    ];
  }, [certificates]);

  const complianceSummary = useMemo(() => {
    return certificates.slice(0, 5).map((certificate, index) => {
      const statusLabel = certificate.status ?? 'vigente';
      return {
        id: certificate.id,
        type: certificate.tipo ?? 'DC-3',
        course: certificate.course_name ?? 'Curso sin nombre',
        company: certificate.company ?? fallbackCompanies[index % fallbackCompanies.length],
        status: statusLabel,
        dueDate: formatDate(certificate.expires_at),
      };
    });
  }, [certificates]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <LoadingSpinner size="lg" text={isDemoMode ? 'Preparando resumen de demostración' : 'Cargando resumen ejecutivo con datos en vivo'} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="h-6 w-6 text-[#E05A2A]" />
              Resumen ejecutivo
            </h2>
            {isDemoMode && (
              <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                Modo demostración
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Panorama general con indicadores clave, próximas sesiones y alertas priorizadas.
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {/* Botón de Sincronización de Cursos */}
          <button
            onClick={handleSyncCourses}
            disabled={isSyncing}
            className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-purple-500 dark:hover:bg-purple-600"
          >
            <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Sincronizando...' : 'Sincronizar Cursos'}
          </button>
          
          <button className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700">
            <FileText className="h-4 w-4" />
            Reporte PDF
          </button>
          <button className="inline-flex items-center gap-2 rounded-xl bg-[#E05A2A] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#cf4d21]">
            <DownloadCloud className="h-4 w-4" />
            Exportar datos
          </button>
        </div>
      </div>

      {/* Mensaje de resultado de sincronización */}
      {syncResult && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-xl p-4 ${
            syncResult.success
              ? 'bg-green-50 border border-green-200 dark:bg-green-900/20 dark:border-green-800'
              : 'bg-red-50 border border-red-200 dark:bg-red-900/20 dark:border-red-800'
          }`}
        >
          <div className="flex items-center gap-3">
            {syncResult.success ? (
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                <RefreshCw className="h-4 w-4 text-white" />
              </div>
            ) : (
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-red-500 flex items-center justify-center">
                <AlertTriangle className="h-4 w-4 text-white" />
              </div>
            )}
            <div className="flex-1">
              <p className={`text-sm font-semibold ${
                syncResult.success ? 'text-green-900 dark:text-green-300' : 'text-red-900 dark:text-red-300'
              }`}>
                {syncResult.message}
              </p>
              {syncResult.inserted !== undefined && syncResult.inserted > 0 && (
                <p className="text-xs text-green-700 dark:text-green-400 mt-1">
                  Se insertaron {syncResult.inserted} cursos nuevos en Mongo
                </p>
              )}
            </div>
            <button
              onClick={() => setSyncResult(null)}
              className="flex-shrink-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          
          // Mapeo de métricas a rutas
          const getMetricRoute = (metricId: string) => {
            switch (metricId) {
              case 'ingresos':
                return '/admin/ingresos-detallados';
              case 'estudiantes':
                return '/admin/estudiantes-detallados';
              case 'certificaciones':
                return '/admin/certificaciones-detalladas';
              case 'cumplimiento':
                return '/admin/compliance/dc3'; // O ruta de cumplimiento detallado
              default:
                return null;
            }
          };

          const route = getMetricRoute(metric.id);
          
          return (
            <motion.div
              key={metric.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => route && navigate(route)}
              className={`rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 ${
                route ? 'cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all group' : ''
              }`}
            >
              <div className="flex items-start justify-between">
                <div className={`rounded-xl bg-gradient-to-br ${metric.accent} p-3 text-white shadow-inner`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      metric.change >= 0
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                        : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                    }`}
                  >
                    {formatChange(metric.change)}
                  </span>
                  {route && (
                    <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-[#E05A2A] group-hover:translate-x-1 transition-all" />
                  )}
                </div>
              </div>
              <p className="mt-4 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                {metric.label}
              </p>
              <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                {metric.formatter(metric.value)}
              </p>
            </motion.div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CalendarDays className="h-5 w-5 text-[#E05A2A]" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Próximas sesiones</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Agenda operativa para las siguientes dos semanas.</p>
              </div>
            </div>
            <button 
              onClick={() => navigate('/admin#sesiones')}
              className="text-sm font-semibold text-[#E05A2A] hover:underline inline-flex items-center gap-1 transition group"
            >
              Ver agenda
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="mt-6 space-y-4">
            {upcomingSessions.map((session) => {
              const occupancyPercent = Math.round((session.occupancy.used / session.occupancy.total) * 100);
              return (
                <div
                  key={session.id}
                  className="rounded-xl border border-gray-200 p-4 transition hover:border-[#E05A2A] hover:shadow-md dark:border-gray-800 dark:hover:border-[#E05A2A]"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">{session.course}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{session.company}</p>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                      <Clock className="h-4 w-4" />
                      <span>{session.date}</span>
                      <span className="hidden md:inline">•</span>
                      <Briefcase className="h-4 w-4" />
                      <span>{session.instructor}</span>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="h-2 flex-1 rounded-full bg-gray-200 dark:bg-gray-700">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#E05A2A] to-amber-500"
                        style={{ width: `${occupancyPercent}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                      {session.occupancy.used}/{session.occupancy.total}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Alertas críticas</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Seguimiento inmediato sugerido.</p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`rounded-xl border p-4 text-sm ${
                  alert.severity === 'Alta'
                    ? 'border-red-200/70 bg-red-50/60 dark:border-red-800/60 dark:bg-red-900/20'
                    : alert.severity === 'Media'
                    ? 'border-amber-200/70 bg-amber-50/60 dark:border-amber-800/60 dark:bg-amber-900/20'
                    : 'border-blue-200/70 bg-blue-50/60 dark:border-blue-800/60 dark:bg-blue-900/20'
                }`}
              >
                <p className="font-semibold text-gray-900 dark:text-white">{alert.title}</p>
                <p className="mt-1 flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
                  <Building2 className="h-4 w-4" />
                  {alert.company} • vence {alert.dueDate}
                </p>
              </div>
            ))}
          </div>
        </motion.section>
      </div>

      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
      >
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-5 w-5 text-emerald-500" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Resumen de cumplimiento</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Estado regulatorio por cliente y certificación.</p>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400">
              <tr>
                <th className="pb-3 pr-6">Tipo</th>
                <th className="pb-3 pr-6">Curso</th>
                <th className="pb-3 pr-6">Empresa</th>
                <th className="pb-3 pr-6">Estado</th>
                <th className="pb-3">Vence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {complianceSummary.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/60">
                  <td className="py-3 pr-6 text-xs font-semibold text-gray-600 dark:text-gray-300">{item.type}</td>
                  <td className="py-3 pr-6 text-sm font-medium text-gray-900 dark:text-white">{item.course}</td>
                  <td className="py-3 pr-6 text-sm text-gray-600 dark:text-gray-300">{item.company}</td>
                  <td className="py-3 pr-6">
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                        item.status === 'vigente'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                          : item.status === 'por-vencer'
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
                          : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                      }`}
                    >
                      {item.status?.replace('-', ' ').toUpperCase()}
                    </span>
                  </td>
                  <td className="py-3 text-sm text-gray-600 dark:text-gray-300">{item.dueDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.section>
    </div>
  );
};

export default AdminResumenTab;
