import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Users, BookOpen, Award, DownloadCloud } from 'lucide-react';

interface AnalyticMetric {
  label: string;
  value: number;
  change: number;
  icon: React.ReactNode;
  color: string;
}

export const AdminAnalyticaTab: React.FC = () => {
  const metrics: AnalyticMetric[] = useMemo(() => [
    {
      label: 'Ingresos Totales',
      value: 1250000,
      change: 18.7,
      icon: <TrendingUp className="w-6 h-6" />,
      color: 'from-green-500 to-emerald-600',
    },
    {
      label: 'Estudiantes Activos',
      value: 2847,
      change: 12.3,
      icon: <Users className="w-6 h-6" />,
      color: 'from-blue-500 to-cyan-600',
    },
    {
      label: 'Cursos Activos',
      value: 156,
      change: 5.2,
      icon: <BookOpen className="w-6 h-6" />,
      color: 'from-purple-500 to-pink-600',
    },
    {
      label: 'Certificaciones Emitidas',
      value: 3421,
      change: 22.1,
      icon: <Award className="w-6 h-6" />,
      color: 'from-orange-500 to-red-600',
    },
  ], []);

  const engagementData = [
    { day: 'Lun', value: 68 },
    { day: 'Mar', value: 72 },
    { day: 'Mié', value: 65 },
    { day: 'Jue', value: 81 },
    { day: 'Vie', value: 76 },
    { day: 'Sáb', value: 45 },
    { day: 'Dom', value: 38 },
  ];

  const maxValue = Math.max(...engagementData.map(d => d.value));

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, idx) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`bg-gradient-to-br ${metric.color} p-3 rounded-xl text-white`}>
                {metric.icon}
              </div>
              <div className={`text-sm font-semibold px-2 py-1 rounded-full ${
                metric.change >= 0 
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                  : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
              }`}>
                {metric.change >= 0 ? '+' : ''}{metric.change}%
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{metric.label}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {metric.label.includes('Ingresos') ? '$' : ''}
              {(metric.value / 1000).toFixed(0)}
              {metric.label.includes('Ingresos') ? 'k' : ''}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Chart - Engagement */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Engagement Semanal</h3>
          <BarChart3 className="w-5 h-5 text-gray-400" />
        </div>

        <div className="flex items-end justify-center gap-4 h-64">
          {engagementData.map((data, idx) => (
            <div key={data.day} className="flex flex-col items-center gap-2 flex-1">
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${(data.value / maxValue) * 100}%` }}
                transition={{ delay: idx * 0.1, duration: 0.6 }}
                className="w-full bg-gradient-to-t from-orange-500 to-orange-300 rounded-t-lg hover:shadow-lg transition-shadow"
                style={{ minHeight: `${(data.value / maxValue) * 100}%` }}
              >
                <div className="h-full flex items-start justify-center pt-2">
                  <span className="text-xs font-bold text-white">{data.value}</span>
                </div>
              </motion.div>
              <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{data.day}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Top Courses */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700"
      >
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Cursos Más Populares</h3>
        <div className="space-y-3">
          {[
            { name: 'H2S Safety', students: 284, progress: 85 },
            { name: 'Trabajo en Alturas', students: 267, progress: 72 },
            { name: 'NOM-005 Químicos', students: 241, progress: 68 },
            { name: 'Espacios Confinados', students: 198, progress: 91 },
          ].map((course, idx) => (
            <motion.div
              key={course.name}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + idx * 0.1 }}
              className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <div className="flex-1">
                <p className="font-semibold text-gray-900 dark:text-white">{course.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{course.students} estudiantes</p>
              </div>
              <div className="w-24 h-2 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-green-500 to-emerald-600 transition-all"
                  style={{ width: `${course.progress}%` }}
                />
              </div>
              <span className="text-sm font-bold text-gray-600 dark:text-gray-400">{course.progress}%</span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Export Button */}
      <div className="flex justify-end">
        <button className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg font-semibold hover:shadow-lg transition-shadow">
          <DownloadCloud className="w-5 h-5" />
          Exportar Reporte
        </button>
      </div>
    </div>
  );
};
