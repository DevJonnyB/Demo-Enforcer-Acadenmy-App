// ================================================
// ENFORCER ACADEMY - AdminCumplimientoTab.tsx
// Métricas y reportes de cumplimiento STPS
// Dashboard preliminar con indicadores clave
// ================================================

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle,
  Clock,
  Award,
  TrendingUp,
  Calendar,
  Download,
  BarChart3,
  FileText,
  UserCheck,
  ClipboardCheck,
  Building2,
  Plus,
} from 'lucide-react';

// ====================================================================
// INTERFACES
// ====================================================================

interface CumplimientoMetrica {
  id: string;
  nombre: string;
  porcentaje: number;
  total: number;
  cumplidos: number;
  pendientes: number;
  vencidos: number;
  categoria: string;
}

// ====================================================================
// DATOS MOCK
// ====================================================================

const METRICAS_MOCK: CumplimientoMetrica[] = [
  {
    id: '1',
    nombre: 'Certificaciones DC-3 Vigentes',
    porcentaje: 92,
    total: 250,
    cumplidos: 230,
    pendientes: 15,
    vencidos: 5,
    categoria: 'Certificaciones',
  },
  {
    id: '2',
    nombre: 'Cumplimiento NOM-019-STPS-2011',
    porcentaje: 88,
    total: 100,
    cumplidos: 88,
    pendientes: 8,
    vencidos: 4,
    categoria: 'Normatividad',
  },
  {
    id: '3',
    nombre: 'Capacitación Anual Obligatoria',
    porcentaje: 95,
    total: 300,
    cumplidos: 285,
    pendientes: 12,
    vencidos: 3,
    categoria: 'Capacitación',
  },
  {
    id: '4',
    nombre: 'Registros CONOCER Actualizados',
    porcentaje: 85,
    total: 150,
    cumplidos: 127,
    pendientes: 18,
    vencidos: 5,
    categoria: 'Registros',
  },
  {
    id: '5',
    nombre: 'Auditorías Internas Completadas',
    porcentaje: 75,
    total: 20,
    cumplidos: 15,
    pendientes: 3,
    vencidos: 2,
    categoria: 'Auditorías',
  },
];

const ALERTAS_RECIENTES = [
  {
    id: '1',
    tipo: 'urgente',
    mensaje: '5 certificaciones DC-3 vencerán en 7 días',
    fecha: '2025-10-19',
  },
  {
    id: '2',
    tipo: 'advertencia',
    mensaje: '12 trabajadores requieren capacitación anual',
    fecha: '2025-10-18',
  },
  {
    id: '3',
    tipo: 'info',
    mensaje: 'Próxima auditoría STPS programada para noviembre',
    fecha: '2025-10-17',
  },
  {
    id: '4',
    tipo: 'urgente',
    mensaje: '3 registros CONOCER pendientes de renovación',
    fecha: '2025-10-16',
  },
];

// ====================================================================
// COMPONENTE PRINCIPAL
// ====================================================================

const AdminCumplimientoTab: React.FC = () => {
  const [selectedPeriodo, setSelectedPeriodo] = useState('mensual');

  // Cálculos generales
  const cumplimientoGeneral = useMemo(() => {
    const totalCumplidos = METRICAS_MOCK.reduce((sum, m) => sum + m.cumplidos, 0);
    const totalItems = METRICAS_MOCK.reduce((sum, m) => sum + m.total, 0);
    return Math.round((totalCumplidos / totalItems) * 100);
  }, []);

  const totalVencidos = useMemo(() => {
    return METRICAS_MOCK.reduce((sum, m) => sum + m.vencidos, 0);
  }, []);

  const totalPendientes = useMemo(() => {
    return METRICAS_MOCK.reduce((sum, m) => sum + m.pendientes, 0);
  }, []);

  const getAlertaTipo = (tipo: string) => {
    switch (tipo) {
      case 'urgente':
        return {
          bg: 'bg-red-50 dark:bg-red-900/20',
          border: 'border-red-500',
          text: 'text-red-700 dark:text-red-400',
          icon: AlertTriangle,
        };
      case 'advertencia':
        return {
          bg: 'bg-yellow-50 dark:bg-yellow-900/20',
          border: 'border-yellow-500',
          text: 'text-yellow-700 dark:text-yellow-400',
          icon: Clock,
        };
      default:
        return {
          bg: 'bg-blue-50 dark:bg-blue-900/20',
          border: 'border-blue-500',
          text: 'text-blue-700 dark:text-blue-400',
          icon: CheckCircle,
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-[#E05A2A]" />
            Cumplimiento STPS
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Monitoreo de cumplimiento normativo y certificaciones
          </p>
        </div>

        <div className="flex gap-3">
          <select
            value={selectedPeriodo}
            onChange={(e) => setSelectedPeriodo(e.target.value)}
            className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
          >
            <option value="semanal">Semanal</option>
            <option value="mensual">Mensual</option>
            <option value="trimestral">Trimestral</option>
            <option value="anual">Anual</option>
          </select>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-6 py-3 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] text-white rounded-xl font-bold hover:shadow-lg transition flex items-center gap-2"
          >
            <Download className="w-5 h-5" />
            Exportar Reporte
          </motion.button>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-green-500/10 to-green-600/5 dark:from-green-500/20 dark:to-green-600/10 rounded-xl p-6 border border-green-200 dark:border-green-800"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <span className="text-3xl font-bold text-green-600 dark:text-green-400">
              {cumplimientoGeneral}%
            </span>
          </div>
          <p className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
            Cumplimiento General
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            Promedio de todas las métricas
          </p>
          <div className="mt-3 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className="bg-green-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${cumplimientoGeneral}%` }}
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 dark:from-blue-500/20 dark:to-blue-600/10 rounded-xl p-6 border border-blue-200 dark:border-blue-800"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <Award className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {METRICAS_MOCK[0].cumplidos}
            </span>
          </div>
          <p className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
            Certificaciones Vigentes
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            Total de DC-3 activos
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 dark:from-yellow-500/20 dark:to-yellow-600/10 rounded-xl p-6 border border-yellow-200 dark:border-yellow-800"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
            </div>
            <span className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
              {totalPendientes}
            </span>
          </div>
          <p className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
            Acciones Pendientes
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            Requieren atención inmediata
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-red-500/10 to-red-600/5 dark:from-red-500/20 dark:to-red-600/10 rounded-xl p-6 border border-red-200 dark:border-red-800"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
            <span className="text-3xl font-bold text-red-600 dark:text-red-400">
              {totalVencidos}
            </span>
          </div>
          <p className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
            Elementos Vencidos
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            Requieren renovación urgente
          </p>
        </motion.div>
      </div>

      {/* Acciones Rápidas Mejoradas */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 p-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
          <ClipboardCheck className="w-6 h-6 text-[#E05A2A]" />
          Acciones Rápidas
        </h3>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Generar DC-3 */}
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="group relative p-5 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 rounded-xl border-2 border-orange-200 dark:border-orange-700 hover:border-orange-400 dark:hover:border-orange-500 transition-all shadow-sm hover:shadow-md"
          >
            <div className="flex flex-col items-center text-center gap-3">
              <div className="w-14 h-14 bg-gradient-to-br from-[#E05A2A] to-[#d14a20] rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">
                  Generar DC-3
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Nueva constancia de capacitación
                </p>
              </div>
            </div>
            <div className="absolute top-3 right-3">
              <Plus className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            </div>
          </motion.button>

          {/* Auditoría Interna */}
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="group relative p-5 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl border-2 border-blue-200 dark:border-blue-700 hover:border-blue-400 dark:hover:border-blue-500 transition-all shadow-sm hover:shadow-md"
          >
            <div className="flex flex-col items-center text-center gap-3">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                <ClipboardCheck className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">
                  Auditoría Interna
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Programar nueva auditoría
                </p>
              </div>
            </div>
            <div className="absolute top-3 right-3 bg-blue-100 dark:bg-blue-900/40 px-2 py-1 rounded-full">
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                {METRICAS_MOCK[4].pendientes}
              </span>
            </div>
          </motion.button>

          {/* Validar Instructores */}
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="group relative p-5 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl border-2 border-green-200 dark:border-green-700 hover:border-green-400 dark:hover:border-green-500 transition-all shadow-sm hover:shadow-md"
          >
            <div className="flex flex-col items-center text-center gap-3">
              <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                <UserCheck className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">
                  Validar Instructores
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Verificar certificaciones
                </p>
              </div>
            </div>
            <div className="absolute top-3 right-3 bg-green-100 dark:bg-green-900/40 px-2 py-1 rounded-full">
              <span className="text-xs font-bold text-green-600 dark:text-green-400">
                ✓
              </span>
            </div>
          </motion.button>

          {/* Registro Empresas */}
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="group relative p-5 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-xl border-2 border-purple-200 dark:border-purple-700 hover:border-purple-400 dark:hover:border-purple-500 transition-all shadow-sm hover:shadow-md"
          >
            <div className="flex flex-col items-center text-center gap-3">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                <Building2 className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">
                  Registro Empresas
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Alta de nuevas empresas
                </p>
              </div>
            </div>
            <div className="absolute top-3 right-3">
              <Plus className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
          </motion.button>
        </div>
      </div>

      {/* Alertas Recientes */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 p-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <AlertTriangle className="w-6 h-6 text-[#E05A2A]" />
          Alertas y Notificaciones
        </h3>
        <div className="space-y-3">
          {ALERTAS_RECIENTES.map((alerta) => {
            const config = getAlertaTipo(alerta.tipo);
            const Icon = config.icon;
            return (
              <motion.div
                key={alerta.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`p-4 ${config.bg} rounded-lg border-l-4 ${config.border}`}
              >
                <div className="flex items-start gap-3">
                  <Icon className={`w-5 h-5 ${config.text} flex-shrink-0 mt-0.5`} />
                  <div className="flex-1">
                    <p className={`text-sm font-semibold ${config.text}`}>
                      {alerta.mensaje}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {new Date(alerta.fecha).toLocaleDateString('es-MX', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Métricas Detalladas */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 p-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-[#E05A2A]" />
          Métricas por Categoría
        </h3>

        <div className="space-y-6">
          {METRICAS_MOCK.map((metrica, index) => (
            <motion.div
              key={metrica.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="border dark:border-gray-700 rounded-xl p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white">
                    {metrica.nombre}
                  </h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {metrica.categoria}
                  </p>
                </div>
                <div className="text-right">
                  <span
                    className={`text-3xl font-bold ${
                      metrica.porcentaje >= 90
                        ? 'text-green-600 dark:text-green-400'
                        : metrica.porcentaje >= 75
                        ? 'text-yellow-600 dark:text-yellow-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {metrica.porcentaje}%
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-4 bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all duration-500 ${
                    metrica.porcentaje >= 90
                      ? 'bg-green-500'
                      : metrica.porcentaje >= 75
                      ? 'bg-yellow-500'
                      : 'bg-red-500'
                  }`}
                  style={{ width: `${metrica.porcentaje}%` }}
                />
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-4 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {metrica.total}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {metrica.cumplidos}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Cumplidos
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                    {metrica.pendientes}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Pendientes
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {metrica.vencidos}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Vencidos
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Próximas Acciones */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 p-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-[#E05A2A]" />
            Próximos Vencimientos
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">
                  Certificaciones DC-3
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  5 certificados vencen en 7 días
                </p>
              </div>
              <span className="text-xs font-bold text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/40 px-3 py-1 rounded-full">
                URGENTE
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">
                  Auditoría Interna
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Programada para 15 nov 2025
                </p>
              </div>
              <span className="text-xs font-bold text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/40 px-3 py-1 rounded-full">
                30 DÍAS
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">
                  Renovación CONOCER
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  3 registros por renovar
                </p>
              </div>
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/40 px-3 py-1 rounded-full">
                45 DÍAS
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 p-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-[#E05A2A]" />
            Tendencia de Cumplimiento
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Octubre 2025
                </span>
                <span className="text-sm font-bold text-green-600 dark:text-green-400">
                  +3% vs mes anterior
                </span>
              </div>
              <div className="bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                <div
                  className="bg-green-500 h-3 rounded-full"
                  style={{ width: '92%' }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Septiembre 2025
                </span>
                <span className="text-sm font-bold text-green-600 dark:text-green-400">
                  +2% vs mes anterior
                </span>
              </div>
              <div className="bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                <div
                  className="bg-green-500 h-3 rounded-full"
                  style={{ width: '89%' }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Agosto 2025
                </span>
                <span className="text-sm font-bold text-yellow-600 dark:text-yellow-400">
                  +1% vs mes anterior
                </span>
              </div>
              <div className="bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                <div
                  className="bg-yellow-500 h-3 rounded-full"
                  style={{ width: '87%' }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminCumplimientoTab;
