import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  Users,
  Award,
  BookOpen,
  CalendarDays,
  Clock,
  AlertTriangle,
  FileText,
  DownloadCloud,
  ArrowRight,
  Target,
  BarChart3,
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useCourses } from '../../../contexts/CoursesContext';

const formatDate = (daysFromNow: number) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

interface InstructorResumenTabProps {
  onNavigateToTab?: (tabId: string) => void;
}

const InstructorResumenTab: React.FC<InstructorResumenTabProps> = ({ onNavigateToTab }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { courses, getCoursesByInstructor } = useCourses();

  const instructorId = useMemo(
    () => parseInt(user?.user_metadata?.id || '0', 10),
    [user?.user_metadata?.id]
  );

  const instructorCourses = useMemo(() => {
    return getCoursesByInstructor(instructorId);
  }, [courses, getCoursesByInstructor, instructorId]);

  // Métricas calculadas (Tabla: instructor_dashboard_summary)
  const metrics = useMemo(() => {
    // Cursos_Asignados_Activos_Count: Total de cursos con Estado='Activo'
    const activeCourses = instructorCourses.filter(c => c.published).length;
    const draftCourses = instructorCourses.filter(c => !c.published).length;
    
    // Progreso_Promedio_General: Promedio de todos los estudiantes
    const totalStudents = instructorCourses.reduce((sum, course) => sum + (course.students || 0), 0);
    const avgRating = instructorCourses.length > 0
      ? instructorCourses.reduce((sum, course) => sum + (course.rating || 0), 0) / instructorCourses.length
      : 0;

    return {
      activeCourses, // Cursos_Asignados_Activos_Count
      draftCourses,
      totalStudents,
      avgRating,
    };
  }, [instructorCourses]);

  // Lógica de Negocio: Si Cursos_Asignados_Activos_Count = 0, mostrar mensaje vacío
  const hasActiveCourses = metrics.activeCourses > 0;

  // Próximas sesiones (mock basado en cursos)
  const upcomingSessions = useMemo(() => {
    return instructorCourses.slice(0, 3).map((course, index) => ({
      id: `${course.id}-${index}`,
      date: formatDate((index + 1) * 3),
      course: course.title,
      students: Math.min(course.students || 0, 30),
      capacity: 30,
    }));
  }, [instructorCourses]);

  // Cursos con baja calificación (alerta)
  const lowRatedCourses = useMemo(() => {
    return instructorCourses
      .filter(c => c.rating && c.rating < 4.0)
      .slice(0, 3)
      .map(course => ({
        id: course.id,
        title: course.title,
        rating: course.rating || 0,
        students: course.students || 0,
      }));
  }, [instructorCourses]);

  const metricCards = [
    {
      id: 'cursos-activos',
      label: 'Cursos activos',
      value: metrics.activeCourses,
      icon: BookOpen,
      accent: 'from-blue-500 to-cyan-500',
      route: null,
    },
    {
      id: 'estudiantes',
      label: 'Estudiantes totales',
      value: metrics.totalStudents,
      icon: Users,
      accent: 'from-green-500 to-emerald-500',
      route: null,
    },
    {
      id: 'calificacion',
      label: 'Calificación promedio',
      value: metrics.avgRating.toFixed(1),
      icon: Award,
      accent: 'from-amber-500 to-orange-500',
      route: null,
    },
    {
      id: 'borradores',
      label: 'Cursos en borrador',
      value: metrics.draftCourses,
      icon: FileText,
      accent: 'from-purple-500 to-fuchsia-500',
      route: null,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header con botones de acción */}
      <div className="flex justify-end gap-2 flex-wrap">
        <button className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700">
          <FileText className="h-4 w-4" />
          Reporte PDF
        </button>
        <button className="inline-flex items-center gap-2 rounded-xl bg-[#E05A2A] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#cf4d21]">
          <DownloadCloud className="h-4 w-4" />
          Exportar datos
        </button>
      </div>

      {/* Métricas principales */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <motion.div
              key={metric.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex items-start justify-between">
                <div className={`rounded-xl bg-gradient-to-br ${metric.accent} p-3 text-white shadow-inner`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-4 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                {metric.label}
              </p>
              <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                {metric.value}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Próximas sesiones y alertas */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Próximas sesiones */}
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
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Tus próximas clases programadas.
                </p>
              </div>
            </div>
            {/* Botón Ver Agenda - Especificación UX 2.1 */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                // NAVIGATE action: target='agenda' tab
                if (onNavigateToTab) {
                  onNavigateToTab('agenda');
                }
                // Analytics event: instructor_resumen_to_agenda
                console.log('📊 Analytics: instructor_resumen_to_agenda');
              }}
              className="px-4 py-2 bg-[#E05A2A] text-white rounded-lg font-semibold hover:bg-[#cf4d21] hover:shadow-lg transition-all inline-flex items-center gap-2"
            >
              Ver Agenda
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </motion.button>
          </div>

          <div className="mt-6 space-y-4">
            {upcomingSessions.length > 0 ? (
              upcomingSessions.map((session) => {
                const occupancyPercent = Math.round((session.students / session.capacity) * 100);
                return (
                  <div
                    key={session.id}
                    className="rounded-xl border border-gray-200 p-4 transition hover:border-[#E05A2A] hover:shadow-md dark:border-gray-800 dark:hover:border-[#E05A2A]"
                  >
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">{session.course}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Sesión programada</p>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                        <Clock className="h-4 w-4" />
                        <span>{session.date}</span>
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
                        {session.students}/{session.capacity}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8">
                <CalendarDays className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-700 mb-3" />
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  No hay sesiones programadas próximamente
                </p>
              </div>
            )}
          </div>
        </motion.section>

        {/* Alertas de cursos */}
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Cursos con alerta</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Requieren atención.</p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {lowRatedCourses.length > 0 ? (
              lowRatedCourses.map((course) => (
                <div
                  key={course.id}
                  className="rounded-xl border border-amber-200/70 bg-amber-50/60 p-4 text-sm dark:border-amber-800/60 dark:bg-amber-900/20"
                >
                  <p className="font-semibold text-gray-900 dark:text-white">{course.title}</p>
                  <p className="mt-1 flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
                    <Award className="h-4 w-4" />
                    Calificación: {course.rating.toFixed(1)} ⭐ • {course.students} estudiantes
                  </p>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <Target className="h-12 w-12 mx-auto text-green-300 dark:text-green-700 mb-3" />
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  ¡Todos tus cursos tienen buena calificación!
                </p>
              </div>
            )}
          </div>
        </motion.section>
      </div>

      {/* Estadísticas detalladas */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <BarChart3 className="h-5 w-5 text-[#E05A2A]" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Tus cursos publicados
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Vista rápida de todos tus cursos activos.
              </p>
            </div>
          </div>
          {/* Botón Ver Todos - Especificación UX 2.1 (clearFilters: true) */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              // NAVIGATE_WITH_FILTER_CLEAR action - cambia a tab mis-cursos
              if (onNavigateToTab) {
                onNavigateToTab('mis-cursos');
              }
              // Analytics event: instructor_resumen_to_all_courses
              console.log('📊 Analytics: instructor_resumen_to_all_courses');
            }}
            className="text-sm font-semibold text-[#E05A2A] hover:underline inline-flex items-center gap-1 transition group underline-offset-2"
          >
            Ver Todos
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </motion.button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400">
              <tr>
                <th className="pb-3 pr-6">Curso</th>
                <th className="pb-3 pr-6">Categoría</th>
                <th className="pb-3 pr-6">Estudiantes</th>
                <th className="pb-3 pr-6">Calificación</th>
                <th className="pb-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {instructorCourses.slice(0, 5).map((course) => (
                <tr key={course.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/60">
                  <td className="py-3 pr-6 text-sm font-medium text-gray-900 dark:text-white">
                    {course.title}
                  </td>
                  <td className="py-3 pr-6 text-xs text-gray-600 dark:text-gray-300">
                    {course.category || 'General'}
                  </td>
                  <td className="py-3 pr-6 text-sm text-gray-600 dark:text-gray-300">
                    {course.students || 0}
                  </td>
                  <td className="py-3 pr-6 text-sm text-gray-600 dark:text-gray-300">
                    {course.rating ? `${course.rating.toFixed(1)} ⭐` : 'N/A'}
                  </td>
                  <td className="py-3">
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                        course.published
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
                      }`}
                    >
                      {course.published ? 'Publicado' : 'Borrador'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Lógica Condicional 2.2: Si Cursos_Asignados_Activos_Count = 0 */}
        {!hasActiveCourses && instructorCourses.length === 0 && (
          <div className="text-center py-12">
            <div className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 dark:from-orange-500/20 dark:to-orange-600/10 rounded-2xl p-8 max-w-md mx-auto border border-orange-200 dark:border-orange-800">
              <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="h-8 w-8 text-orange-500" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                Sin Cursos Asignados
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-3">
                Actualmente no tienes cursos activos ni asignados.
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-500 mb-4">
                Contacta al administrador para que te asigne cursos y puedas comenzar a impartir clases.
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/instructor#soporte')}
                className="px-4 py-2 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-colors"
              >
                Contactar Soporte
              </motion.button>
            </div>
          </div>
        )}
      </motion.section>
    </div>
  );
};

export default InstructorResumenTab;
