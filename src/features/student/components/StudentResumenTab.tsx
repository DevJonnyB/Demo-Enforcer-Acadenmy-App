import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Award, TrendingUp, Activity, Clock, MessageSquare } from 'lucide-react';
import { coursesData } from '../../../data/coursesData';
import { useStudentLearning } from '../context/StudentLearningContext';

export const StudentResumenTab: React.FC = () => {
  const { hasCourses, loading } = useStudentLearning();
  // Mock KPIs based on coursesData
  const kpis = useMemo(() => {
    if (!hasCourses) {
      return [
        { label: 'Cursos inscritos', value: 0, icon: <BookOpen className="w-5 h-5" />, color: 'from-gray-500 to-gray-600' },
        { label: 'Certificaciones', value: 0, icon: <Award className="w-5 h-5" />, color: 'from-gray-500 to-gray-600' },
        { label: 'Progreso promedio', value: '0%', icon: <TrendingUp className="w-5 h-5" />, color: 'from-gray-500 to-gray-600' },
        { label: 'Actividades pendientes', value: 0, icon: <Activity className="w-5 h-5" />, color: 'from-gray-500 to-gray-600' },
      ];
    }
    const enrolled = 8;
    const completed = 3;
    const pendingActivities = 5;
    const avgProgress = 62;
    return [
      { label: 'Cursos inscritos', value: enrolled, icon: <BookOpen className="w-5 h-5" />, color: 'from-blue-500 to-blue-600' },
      { label: 'Certificaciones', value: completed, icon: <Award className="w-5 h-5" />, color: 'from-emerald-500 to-emerald-600' },
      { label: 'Progreso promedio', value: `${avgProgress}%`, icon: <TrendingUp className="w-5 h-5" />, color: 'from-orange-500 to-orange-600' },
      { label: 'Actividades pendientes', value: pendingActivities, icon: <Activity className="w-5 h-5" />, color: 'from-purple-500 to-purple-600' },
    ];
  }, [hasCourses]);

  const upcoming = useMemo(() => {
    if (!hasCourses) return [];
    return coursesData.slice(0, 3).map((c, i) => ({
      id: c.id + '-' + i,
      title: c.title,
      when: `En ${2 + i} días`,
      type: ['Examen','Entrega','Sesión en vivo'][i % 3],
    }));
  }, [hasCourses]);

  const communityHighlights = useMemo(() => [
    { id: 1, title: 'Dudas sobre H2S en campo', course: 'H2S Safety', replies: 8 },
    { id: 2, title: 'Buenas prácticas de evacuación', course: 'RIGPASS', replies: 12 },
  ], []);

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center text-gray-500">
        Cargando tu resumen...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className={`bg-gradient-to-br ${kpi.color} rounded-xl p-5 text-white shadow`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm/5 opacity-90">{kpi.label}</p>
                <p className="text-3xl font-bold mt-1">{kpi.value}</p>
              </div>
              <div className="p-3 bg-black/20 rounded-lg">{kpi.icon}</div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Próximas actividades */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="w-5 h-5 text-orange-500" />
            <h3 className="font-semibold text-gray-900 dark:text-white">Próximas actividades</h3>
          </div>
          <ul className="space-y-3">
            {upcoming.length > 0 ? upcoming.map((u) => (
              <li key={u.id} className="flex items-center justify-between gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/40">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{u.title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{u.type}</p>
                </div>
                <span className="text-sm text-gray-700 dark:text-gray-300">{u.when}</span>
              </li>
            )) : (
              <li className="text-center text-gray-500 dark:text-gray-400 py-6">
                Aún no tienes actividades programadas. Cuando te inscribas en un curso aparecerán aquí.
              </li>
            )}
          </ul>
        </div>

        {/* Comunidad */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center gap-2 mb-3">
            <MessageSquare className="w-5 h-5 text-orange-500" />
            <h3 className="font-semibold text-gray-900 dark:text-white">Destacados de la comunidad</h3>
          </div>
          <ul className="space-y-3">
            {hasCourses ? communityHighlights.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/40">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{p.title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Curso: {p.course}</p>
                </div>
                <span className="text-sm text-gray-700 dark:text-gray-300">{p.replies} respuestas</span>
              </li>
            )) : (
              <li className="text-center text-gray-500 dark:text-gray-400 py-6">
                Aún no hay actividad para mostrar. Participa en la comunidad cuando curses tus primeros módulos.
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default StudentResumenTab;
