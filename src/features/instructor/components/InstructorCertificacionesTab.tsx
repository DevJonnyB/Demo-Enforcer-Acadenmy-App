// ================================================
// ENFORCER ACADEMY - InstructorCertificacionesTab.tsx
// Gestión de Certificaciones DC-3 para Instructores
// Vista profesional con estado vacío hasta emitir certificados
// ================================================

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  FileText,
  Download,
  Eye,
  Search,
  CheckCircle,
  AlertTriangle,
  Clock,
  Grid3x3,
  List,
  User,
} from 'lucide-react';
import { GeneradorDC3Wizard } from '../../../components/dc3/GeneradorDC3Wizard';

// ====================================================================
// INTERFACES
// ====================================================================

interface CertificadoEmitido {
  id: number;
  alumnoNombre: string;
  alumnoEmail: string;
  tipoCertificado: 'DC-3' | 'DC-4' | 'Constancia';
  cursoNombre: string;
  fechaEmision: string;
  fechaVencimiento: string;
  folio: string;
  estatus: 'vigente' | 'por-vencer' | 'vencido';
  horas: number;
  calificacion: number;
}

// ====================================================================
// COMPONENTE PRINCIPAL
// ====================================================================

const InstructorCertificacionesTab: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'todos' | 'DC-3' | 'DC-4' | 'Constancia'>('todos');
  const [filterStatus, setFilterStatus] = useState<'todos' | 'vigente' | 'por-vencer' | 'vencido'>('todos');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showGeneradorDC3, setShowGeneradorDC3] = useState(false);

  // Mock de certificados - Vacío hasta que el instructor emita alguno
  const [certificados] = useState<CertificadoEmitido[]>([]);

  // Estadísticas
  const stats = useMemo(() => {
    const total = certificados.length;
    const vigentes = certificados.filter(c => c.estatus === 'vigente').length;
    const porVencer = certificados.filter(c => c.estatus === 'por-vencer').length;
    const vencidos = certificados.filter(c => c.estatus === 'vencido').length;

    return { total, vigentes, porVencer, vencidos };
  }, [certificados]);

  // Filtrado
  const certificadosFiltrados = useMemo(() => {
    return certificados.filter(cert => {
      const matchSearch = searchTerm === '' ||
        cert.alumnoNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cert.folio.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cert.cursoNombre.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchType = filterType === 'todos' || cert.tipoCertificado === filterType;
      const matchStatus = filterStatus === 'todos' || cert.estatus === filterStatus;

      return matchSearch && matchType && matchStatus;
    });
  }, [certificados, searchTerm, filterType, filterStatus]);

  // ====================================================================
  // RENDER
  // ====================================================================

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-end items-center gap-3"
      >
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center gap-2 px-4 py-2.5 bg-gray-200 dark:bg-[#1a2332]/90 text-gray-700 dark:text-gray-200 rounded-xl hover:bg-gray-300 dark:hover:bg-[#1a2332] transition-all border border-gray-300 dark:border-slate-700/30"
        >
          <Download className="w-5 h-5" />
          <span className="hidden sm:inline">Exportar Lista</span>
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowGeneradorDC3(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#E05A2A] to-[#FF6B35] text-white rounded-xl hover:shadow-lg hover:shadow-[#E05A2A]/30 transition-all"
        >
          <FileText className="w-5 h-5" />
          <span className="hidden sm:inline">Emitir DC-3</span>
        </motion.button>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-[#1a2332]/90 backdrop-blur-xl rounded-2xl p-4 md:p-6 border border-gray-200 dark:border-slate-700/30 shadow-lg"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-500/10 dark:bg-blue-500/20 rounded-lg flex items-center justify-center">
              <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-300">Total</h3>
          </div>
          <p className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100">{stats.total}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-[#1a2332]/90 backdrop-blur-xl rounded-2xl p-4 md:p-6 border border-gray-200 dark:border-slate-700/30 shadow-lg"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-green-500/10 dark:bg-green-500/20 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-300">Vigentes</h3>
          </div>
          <p className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100">{stats.vigentes}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-[#1a2332]/90 backdrop-blur-xl rounded-2xl p-4 md:p-6 border border-gray-200 dark:border-slate-700/30 shadow-lg"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-amber-500/10 dark:bg-amber-500/20 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-300">Por Vencer</h3>
          </div>
          <p className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100">{stats.porVencer}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-[#1a2332]/90 backdrop-blur-xl rounded-2xl p-4 md:p-6 border border-gray-200 dark:border-slate-700/30 shadow-lg"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-red-500/10 dark:bg-red-500/20 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-300">Vencidos</h3>
          </div>
          <p className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100">{stats.vencidos}</p>
        </motion.div>
      </div>

      {/* Filters and Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-[#1a2332]/90 backdrop-blur-xl rounded-2xl p-4 md:p-6 border border-gray-200 dark:border-slate-700/30 shadow-lg"
      >
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por alumno, folio o curso..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-100 dark:bg-[#0c1323] border border-gray-300 dark:border-slate-700/30 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E05A2A]/50"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="px-4 py-2.5 bg-gray-100 dark:bg-[#0c1323] border border-gray-300 dark:border-slate-700/30 rounded-xl text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#E05A2A]/50 cursor-pointer"
            >
              <option value="todos">Todos los tipos</option>
              <option value="DC-3">DC-3</option>
              <option value="DC-4">DC-4</option>
              <option value="Constancia">Constancia</option>
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-4 py-2.5 bg-gray-100 dark:bg-[#0c1323] border border-gray-300 dark:border-slate-700/30 rounded-xl text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#E05A2A]/50 cursor-pointer"
            >
              <option value="todos">Todos los estatus</option>
              <option value="vigente">Vigente</option>
              <option value="por-vencer">Por Vencer</option>
              <option value="vencido">Vencido</option>
            </select>

            {/* View Mode Toggle */}
            <div className="flex items-center gap-2 p-1 bg-gray-100 dark:bg-[#0c1323] border border-gray-300 dark:border-slate-700/30 rounded-xl">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-all ${
                  viewMode === 'grid'
                    ? 'bg-gradient-to-r from-[#E05A2A] to-[#FF6B35] text-white shadow-lg'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-[#1a2332]/50'
                }`}
              >
                <Grid3x3 className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-all ${
                  viewMode === 'list'
                    ? 'bg-gradient-to-r from-[#E05A2A] to-[#FF6B35] text-white shadow-lg'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-[#1a2332]/50'
                }`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Empty State */}
      {certificadosFiltrados.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-[#1a2332]/90 backdrop-blur-xl rounded-2xl p-8 md:p-12 border border-gray-200 dark:border-slate-700/30 shadow-lg"
        >
          <div className="text-center max-w-md mx-auto">
            <motion.div
              animate={{ 
                y: [0, -10, 0],
                rotate: [0, 5, -5, 0]
              }}
              transition={{ 
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="w-24 h-24 bg-gradient-to-br from-[#E05A2A]/20 to-[#FF6B35]/20 rounded-3xl flex items-center justify-center mx-auto mb-6"
            >
              <Award className="w-12 h-12 text-[#E05A2A]" />
            </motion.div>
            
            <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-3">
              {searchTerm || filterType !== 'todos' || filterStatus !== 'todos'
                ? 'No se encontraron certificados'
                : 'Aún no has emitido certificados'}
            </h3>
            
            <p className="text-gray-600 dark:text-gray-300 mb-8">
              {searchTerm || filterType !== 'todos' || filterStatus !== 'todos'
                ? 'Intenta ajustar los filtros de búsqueda para encontrar lo que necesitas.'
                : 'Comienza a crear y emitir certificados DC-3 para tus estudiantes. Los certificados que emitas o guardes como borrador aparecerán aquí.'}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {(searchTerm || filterType !== 'todos' || filterStatus !== 'todos') ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setSearchTerm('');
                    setFilterType('todos');
                    setFilterStatus('todos');
                  }}
                  className="px-6 py-3 bg-gray-200 dark:bg-[#0c1323] text-gray-700 dark:text-gray-200 rounded-xl hover:bg-gray-300 dark:hover:bg-[#1a2332] transition-all border border-gray-300 dark:border-slate-700/30"
                >
                  Limpiar Filtros
                </motion.button>
              ) : (
                <>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowGeneradorDC3(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#E05A2A] to-[#FF6B35] text-white rounded-xl hover:shadow-xl hover:shadow-[#E05A2A]/30 transition-all"
                  >
                    <FileText className="w-5 h-5" />
                    Emitir Primer DC-3
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-2 px-6 py-3 bg-gray-200 dark:bg-[#0c1323] text-gray-700 dark:text-gray-200 rounded-xl hover:bg-gray-300 dark:hover:bg-[#1a2332] transition-all border border-gray-300 dark:border-slate-700/30"
                  >
                    <Eye className="w-5 h-5" />
                    Ver Guía
                  </motion.button>
                </>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* Content Area (cuando haya certificados) */}
      <AnimatePresence>
        {certificadosFiltrados.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6' : 'space-y-4'}
          >
            {/* Aquí se renderizarán los certificados cuando existan */}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal Generador DC-3 */}
      <AnimatePresence>
        {showGeneradorDC3 && (
          <GeneradorDC3Wizard onClose={() => setShowGeneradorDC3(false)} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default InstructorCertificacionesTab;
