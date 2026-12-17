// ================================================
// ENFORCER ACADEMY - AdminMarketingTabMejorado.tsx
// Gestión completa de marketing y campañas
// Diseño responsivo y funcionalidad profesional
// ================================================

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail,
  Users,
  Target,
  BarChart3,
  Plus,
  Search,
  X,
  Eye,
  Edit,
  Trash2,
  Send,
  DollarSign,
  Share2,
  FileText,
  Download,
  TrendingUp,
} from 'lucide-react';

// ====================================================================
// INTERFACES
// ====================================================================

interface Campania {
  id: number;
  nombre: string;
  tipo: 'email' | 'redes-sociales' | 'ads' | 'contenido';
  estado: 'activa' | 'pausada' | 'completada' | 'borrador';
  fechaInicio: string;
  fechaFin: string;
  presupuesto: number;
  gastado: number;
  alcance: number;
  clics: number;
  conversiones: number;
  roi: number;
}

interface Lead {
  id: number;
  nombre: string;
  email: string;
  telefono: string;
  empresa: string;
  origen: string;
  estado: 'nuevo' | 'contactado' | 'calificado' | 'convertido' | 'perdido';
  puntaje: number;
  fechaRegistro: string;
  ultimaInteraccion: string;
}

// ====================================================================
// DATOS MOCK
// ====================================================================

const CAMPANIAS_MOCK: Campania[] = [
  {
    id: 1,
    nombre: 'Campaña Cursos de Seguridad Q4',
    tipo: 'email',
    estado: 'activa',
    fechaInicio: '2025-10-01',
    fechaFin: '2025-12-31',
    presupuesto: 50000,
    gastado: 32000,
    alcance: 15000,
    clics: 2400,
    conversiones: 180,
    roi: 3.5,
  },
  {
    id: 2,
    nombre: 'LinkedIn Ads - Profesionales Petroleros',
    tipo: 'ads',
    estado: 'activa',
    fechaInicio: '2025-09-15',
    fechaFin: '2025-11-15',
    presupuesto: 80000,
    gastado: 65000,
    alcance: 45000,
    clics: 5200,
    conversiones: 320,
    roi: 4.2,
  },
  {
    id: 3,
    nombre: 'Contenido Redes Sociales Octubre',
    tipo: 'redes-sociales',
    estado: 'activa',
    fechaInicio: '2025-10-01',
    fechaFin: '2025-10-31',
    presupuesto: 20000,
    gastado: 18000,
    alcance: 28000,
    clics: 3500,
    conversiones: 95,
    roi: 2.8,
  },
  {
    id: 4,
    nombre: 'Webinar Geología Petrolera',
    tipo: 'contenido',
    estado: 'completada',
    fechaInicio: '2025-09-01',
    fechaFin: '2025-09-30',
    presupuesto: 15000,
    gastado: 14500,
    alcance: 8000,
    clics: 1200,
    conversiones: 250,
    roi: 5.1,
  },
  {
    id: 5,
    nombre: 'Black Friday - Descuentos Especiales',
    tipo: 'email',
    estado: 'borrador',
    fechaInicio: '2025-11-20',
    fechaFin: '2025-11-30',
    presupuesto: 35000,
    gastado: 0,
    alcance: 0,
    clics: 0,
    conversiones: 0,
    roi: 0,
  },
];

const LEADS_MOCK: Lead[] = [
  {
    id: 1,
    nombre: 'Carlos Méndez Rodríguez',
    email: 'carlos.mendez@petrolera.com',
    telefono: '555-1234',
    empresa: 'Pemex',
    origen: 'LinkedIn',
    estado: 'calificado',
    puntaje: 85,
    fechaRegistro: '2025-10-15',
    ultimaInteraccion: '2025-10-18',
  },
  {
    id: 2,
    nombre: 'María González López',
    email: 'maria.gonzalez@energia.mx',
    telefono: '555-5678',
    empresa: 'CFE',
    origen: 'Google Ads',
    estado: 'contactado',
    puntaje: 72,
    fechaRegistro: '2025-10-12',
    ultimaInteraccion: '2025-10-17',
  },
  {
    id: 3,
    nombre: 'Juan Pérez Fernández',
    email: 'juan.perez@oilcorp.com',
    telefono: '555-9012',
    empresa: 'Shell México',
    origen: 'Referido',
    estado: 'convertido',
    puntaje: 95,
    fechaRegistro: '2025-10-01',
    ultimaInteraccion: '2025-10-16',
  },
  {
    id: 4,
    nombre: 'Ana Martínez Silva',
    email: 'ana.martinez@consulting.mx',
    telefono: '555-3456',
    empresa: 'IHS Markit',
    origen: 'Website',
    estado: 'nuevo',
    puntaje: 45,
    fechaRegistro: '2025-10-18',
    ultimaInteraccion: '2025-10-18',
  },
  {
    id: 5,
    nombre: 'Roberto Sánchez Torres',
    email: 'roberto.sanchez@exploration.com',
    telefono: '555-7890',
    empresa: 'Halliburton',
    origen: 'Email Campaign',
    estado: 'calificado',
    puntaje: 88,
    fechaRegistro: '2025-10-10',
    ultimaInteraccion: '2025-10-17',
  },
];

// ====================================================================
// COMPONENTE PRINCIPAL
// ====================================================================

export const AdminMarketingTabMejorado: React.FC = () => {
  const [activeView, setActiveView] = useState<'campanias' | 'leads' | 'analytics'>('campanias');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEstado, setSelectedEstado] = useState('todos');
  const [selectedTipo, setSelectedTipo] = useState('todos');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Filtrado de campañas
  const filteredCampanias = useMemo(() => {
    return CAMPANIAS_MOCK.filter((camp) => {
      const matchSearch =
        searchQuery === '' ||
        camp.nombre.toLowerCase().includes(searchQuery.toLowerCase());

      const matchEstado = selectedEstado === 'todos' || camp.estado === selectedEstado;
      const matchTipo = selectedTipo === 'todos' || camp.tipo === selectedTipo;

      return matchSearch && matchEstado && matchTipo;
    });
  }, [searchQuery, selectedEstado, selectedTipo]);

  // Filtrado de leads
  const filteredLeads = useMemo(() => {
    return LEADS_MOCK.filter((lead) => {
      const matchSearch =
        searchQuery === '' ||
        lead.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.empresa.toLowerCase().includes(searchQuery.toLowerCase());

      const matchEstado = selectedEstado === 'todos' || lead.estado === selectedEstado;

      return matchSearch && matchEstado;
    });
  }, [searchQuery, selectedEstado]);

  // Estadísticas
  const stats = useMemo(() => {
    const totalPresupuesto = CAMPANIAS_MOCK.reduce((sum, c) => sum + c.presupuesto, 0);
    const totalGastado = CAMPANIAS_MOCK.reduce((sum, c) => sum + c.gastado, 0);
    const totalAlcance = CAMPANIAS_MOCK.reduce((sum, c) => sum + c.alcance, 0);
    const totalConversiones = CAMPANIAS_MOCK.reduce((sum, c) => sum + c.conversiones, 0);
    const roiPromedio =
      CAMPANIAS_MOCK.filter((c) => c.roi > 0).reduce((sum, c) => sum + c.roi, 0) /
      CAMPANIAS_MOCK.filter((c) => c.roi > 0).length;

    const leadsNuevos = LEADS_MOCK.filter((l) => l.estado === 'nuevo').length;
    const leadsCalificados = LEADS_MOCK.filter((l) => l.estado === 'calificado').length;
    const leadsConvertidos = LEADS_MOCK.filter((l) => l.estado === 'convertido').length;

    return {
      totalPresupuesto,
      totalGastado,
      totalAlcance,
      totalConversiones,
      roiPromedio,
      leadsNuevos,
      leadsCalificados,
      leadsConvertidos,
    };
  }, []);

  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case 'activa':
        return {
          bg: 'bg-green-100 dark:bg-green-900/30',
          text: 'text-green-700 dark:text-green-400',
          label: 'Activa',
        };
      case 'pausada':
        return {
          bg: 'bg-yellow-100 dark:bg-yellow-900/30',
          text: 'text-yellow-700 dark:text-yellow-400',
          label: 'Pausada',
        };
      case 'completada':
        return {
          bg: 'bg-blue-100 dark:bg-blue-900/30',
          text: 'text-blue-700 dark:text-blue-400',
          label: 'Completada',
        };
      case 'borrador':
        return {
          bg: 'bg-gray-100 dark:bg-gray-700',
          text: 'text-gray-700 dark:text-gray-400',
          label: 'Borrador',
        };
      default:
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-700',
          label: estado,
        };
    }
  };

  const getLeadEstadoBadge = (estado: string) => {
    switch (estado) {
      case 'nuevo':
        return {
          bg: 'bg-blue-100 dark:bg-blue-900/30',
          text: 'text-blue-700 dark:text-blue-400',
          label: 'Nuevo',
        };
      case 'contactado':
        return {
          bg: 'bg-yellow-100 dark:bg-yellow-900/30',
          text: 'text-yellow-700 dark:text-yellow-400',
          label: 'Contactado',
        };
      case 'calificado':
        return {
          bg: 'bg-purple-100 dark:bg-purple-900/30',
          text: 'text-purple-700 dark:text-purple-400',
          label: 'Calificado',
        };
      case 'convertido':
        return {
          bg: 'bg-green-100 dark:bg-green-900/30',
          text: 'text-green-700 dark:text-green-400',
          label: 'Convertido',
        };
      case 'perdido':
        return {
          bg: 'bg-red-100 dark:bg-red-900/30',
          text: 'text-red-700 dark:text-red-400',
          label: 'Perdido',
        };
      default:
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-700',
          label: estado,
        };
    }
  };

  const getTipoBadge = (tipo: string) => {
    switch (tipo) {
      case 'email':
        return { bg: 'bg-blue-500', icon: <Mail className="w-4 h-4" /> };
      case 'redes-sociales':
        return { bg: 'bg-purple-500', icon: <Share2 className="w-4 h-4" /> };
      case 'ads':
        return { bg: 'bg-orange-500', icon: <Target className="w-4 h-4" /> };
      case 'contenido':
        return { bg: 'bg-green-500', icon: <FileText className="w-4 h-4" /> };
      default:
        return { bg: 'bg-gray-500', icon: <Target className="w-4 h-4" /> };
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2 sm:gap-3">
            <TrendingUp className="w-7 h-7 sm:w-8 sm:h-8 text-[#E05A2A]" />
            Marketing
          </h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1">
            Gestión de campañas, leads y analytics
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-4 sm:px-6 py-2.5 sm:py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:shadow-lg transition flex items-center justify-center gap-2"
          >
            <Download className="w-5 h-5" />
            <span className="hidden sm:inline">Exportar Reporte</span>
            <span className="sm:hidden">Exportar</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowCreateModal(true)}
            className="px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] text-white rounded-xl font-bold hover:shadow-lg transition flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Nueva Campaña</span>
            <span className="sm:hidden">Nueva</span>
          </motion.button>
        </div>
      </div>

      {/* Stats Grid - Responsive */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 dark:from-blue-500/20 dark:to-blue-600/10 rounded-xl p-4 sm:p-6 border border-blue-200 dark:border-blue-800"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-blue-600 dark:text-blue-400">
              ${(stats.totalGastado / 1000).toFixed(0)}K
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
            Gastado
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
            De ${(stats.totalPresupuesto / 1000).toFixed(0)}K presupuesto
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 dark:from-purple-500/20 dark:to-purple-600/10 rounded-xl p-4 sm:p-6 border border-purple-200 dark:border-purple-800"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-purple-600 dark:text-purple-400">
              {(stats.totalAlcance / 1000).toFixed(1)}K
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
            Alcance
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Personas alcanzadas</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-green-500/10 to-green-600/5 dark:from-green-500/20 dark:to-green-600/10 rounded-xl p-4 sm:p-6 border border-green-200 dark:border-green-800"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 sm:w-6 sm:h-6 text-green-600 dark:text-green-400" />
            </div>
            <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-green-600 dark:text-green-400">
              {stats.totalConversiones}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
            Conversiones
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Total registros</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 dark:from-orange-500/20 dark:to-orange-600/10 rounded-xl p-4 sm:p-6 border border-orange-200 dark:border-orange-800"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600 dark:text-orange-400" />
            </div>
            <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-orange-600 dark:text-orange-400">
              {stats.roiPromedio.toFixed(1)}x
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
            ROI Promedio
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Retorno de inversión</p>
        </motion.div>
      </div>

      {/* View Tabs */}
      <div className="flex gap-2 overflow-x-auto">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveView('campanias')}
          className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-semibold transition whitespace-nowrap ${
            activeView === 'campanias'
              ? 'bg-[#E05A2A] text-white'
              : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600'
          }`}
        >
          <span className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            <span className="hidden sm:inline">Campañas</span>
            <span className="sm:hidden">Campañas</span>
          </span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveView('leads')}
          className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-semibold transition whitespace-nowrap ${
            activeView === 'leads'
              ? 'bg-[#E05A2A] text-white'
              : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600'
          }`}
        >
          <span className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            <span>Leads ({LEADS_MOCK.length})</span>
          </span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveView('analytics')}
          className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-semibold transition whitespace-nowrap ${
            activeView === 'analytics'
              ? 'bg-[#E05A2A] text-white'
              : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600'
          }`}
        >
          <span className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            <span className="hidden sm:inline">Analytics</span>
            <span className="sm:hidden">Stats</span>
          </span>
        </motion.button>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 p-4 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 sm:gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  activeView === 'campanias'
                    ? 'Buscar campañas...'
                    : 'Buscar leads...'
                }
                className="w-full pl-10 pr-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition text-sm sm:text-base"
              />
            </div>
          </div>

          {activeView === 'campanias' && (
            <>
              <div className="w-full sm:w-auto">
                <select
                  value={selectedTipo}
                  onChange={(e) => setSelectedTipo(e.target.value)}
                  className="w-full sm:w-auto px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition appearance-none text-sm sm:text-base"
                >
                  <option value="todos">Todos los tipos</option>
                  <option value="email">Email</option>
                  <option value="redes-sociales">Redes Sociales</option>
                  <option value="ads">Publicidad</option>
                  <option value="contenido">Contenido</option>
                </select>
              </div>

              <div className="w-full sm:w-auto">
                <select
                  value={selectedEstado}
                  onChange={(e) => setSelectedEstado(e.target.value)}
                  className="w-full sm:w-auto px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition appearance-none text-sm sm:text-base"
                >
                  <option value="todos">Todos los estados</option>
                  <option value="activa">Activas</option>
                  <option value="pausada">Pausadas</option>
                  <option value="completada">Completadas</option>
                  <option value="borrador">Borradores</option>
                </select>
              </div>
            </>
          )}

          {activeView === 'leads' && (
            <div className="w-full sm:w-auto">
              <select
                value={selectedEstado}
                onChange={(e) => setSelectedEstado(e.target.value)}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition appearance-none text-sm sm:text-base"
              >
                <option value="todos">Todos los estados</option>
                <option value="nuevo">Nuevos</option>
                <option value="contactado">Contactados</option>
                <option value="calificado">Calificados</option>
                <option value="convertido">Convertidos</option>
                <option value="perdido">Perdidos</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Campañas View */}
      {activeView === 'campanias' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {filteredCampanias.map((campania, index) => {
            const estadoBadge = getEstadoBadge(campania.estado);
            const tipoBadge = getTipoBadge(campania.tipo);

            return (
              <motion.div
                key={campania.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 p-4 sm:p-6"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 ${tipoBadge.bg} rounded-xl flex items-center justify-center text-white`}
                    >
                      {tipoBadge.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 dark:text-white text-sm line-clamp-1">
                        {campania.nombre}
                      </h4>
                      <span
                        className={`inline-flex px-2 py-1 rounded-full text-xs font-bold ${estadoBadge.bg} ${estadoBadge.text} mt-1`}
                      >
                        {estadoBadge.label}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Métricas */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                    <p className="text-xs text-gray-600 dark:text-gray-400">Alcance</p>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">
                      {(campania.alcance / 1000).toFixed(1)}K
                    </p>
                  </div>

                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                    <p className="text-xs text-gray-600 dark:text-gray-400">Conversiones</p>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">
                      {campania.conversiones}
                    </p>
                  </div>

                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                    <p className="text-xs text-gray-600 dark:text-gray-400">ROI</p>
                    <p className="text-lg font-bold text-green-600 dark:text-green-400">
                      {campania.roi.toFixed(1)}x
                    </p>
                  </div>

                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                    <p className="text-xs text-gray-600 dark:text-gray-400">Gastado</p>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">
                      ${(campania.gastado / 1000).toFixed(0)}K
                    </p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-600 dark:text-gray-400">Presupuesto</span>
                    <span className="text-xs font-semibold text-gray-900 dark:text-white">
                      {((campania.gastado / campania.presupuesto) * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-[#E05A2A] h-2 rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(
                          (campania.gastado / campania.presupuesto) * 100,
                          100
                        )}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-3 gap-2">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="px-3 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition text-xs font-semibold flex items-center justify-center gap-1"
                  >
                    <Eye className="w-4 h-4" />
                    Ver
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="px-3 py-2 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-lg hover:bg-orange-200 dark:hover:bg-orange-900/50 transition text-xs font-semibold flex items-center justify-center gap-1"
                  >
                    <Edit className="w-4 h-4" />
                    Editar
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="px-3 py-2 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition text-xs font-semibold flex items-center justify-center gap-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Leads View */}
      {activeView === 'leads' && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Lead
                  </th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Empresa
                  </th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Origen
                  </th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Puntaje
                  </th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Estado
                  </th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-right text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredLeads.map((lead) => {
                  const estadoBadge = getLeadEstadoBadge(lead.estado);

                  return (
                    <tr
                      key={lead.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition"
                    >
                      <td className="px-4 sm:px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-[#E05A2A] to-[#d14a20] rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-sm">
                              {lead.nombre.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white text-sm">
                              {lead.nombre}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {lead.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 sm:px-6 py-4">
                        <p className="text-sm text-gray-900 dark:text-white">{lead.empresa}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {lead.telefono}
                        </p>
                      </td>

                      <td className="px-4 sm:px-6 py-4">
                        <span className="inline-flex px-2 py-1 rounded-full text-xs font-semibold bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                          {lead.origen}
                        </span>
                      </td>

                      <td className="px-4 sm:px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                lead.puntaje >= 80
                                  ? 'bg-green-500'
                                  : lead.puntaje >= 60
                                  ? 'bg-yellow-500'
                                  : 'bg-red-500'
                              }`}
                              style={{ width: `${lead.puntaje}%` }}
                            />
                          </div>
                          <span className="text-sm font-bold text-gray-900 dark:text-white">
                            {lead.puntaje}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 sm:px-6 py-4">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-xs font-bold ${estadoBadge.bg} ${estadoBadge.text}`}
                        >
                          {estadoBadge.label}
                        </span>
                      </td>

                      <td className="px-4 sm:px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-900/50 transition"
                            title="Ver Detalle"
                          >
                            <Eye className="w-4 h-4" />
                          </motion.button>

                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50 transition"
                            title="Contactar"
                          >
                            <Send className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Analytics View - Placeholder */}
      {activeView === 'analytics' && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 p-8 sm:p-12 text-center">
          <BarChart3 className="w-16 h-16 text-[#E05A2A] mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Analytics Dashboard
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Gráficas y métricas detalladas próximamente...
          </p>
        </div>
      )}

      {/* Create Modal Placeholder */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowCreateModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="sticky top-0 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] p-6 rounded-t-2xl flex items-center justify-between">
                <h3 className="text-2xl font-bold text-white">Nueva Campaña</h3>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowCreateModal(false)}
                  className="p-2 rounded-lg bg-white/20 hover:bg-white/30 transition"
                >
                  <X className="w-6 h-6 text-white" />
                </motion.button>
              </div>

              <div className="p-6 text-center">
                <Target className="w-16 h-16 text-[#E05A2A] mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">
                  Formulario de campaña próximamente...
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminMarketingTabMejorado;
