// ================================================
// ENFORCER ACADEMY - AdminCertificadosTabMejorado.tsx
// Gestión completa de certificados con generador DC-3
// Diseño responsivo y funcionalidad profesional
// ================================================

import React, { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  FileText,
  Download,
  Eye,
  Search,
  Plus,
  X,
  CheckCircle,
  Clock,
  AlertTriangle,
  Grid,
  List,
} from 'lucide-react';
import { FormularioDC3Completo } from '../../../components/dc3/FormularioDC3Completo';
import jsPDF from 'jspdf';

// ====================================================================
// INTERFACES
// ====================================================================

interface Certificado {
  id: number;
  alumnoNombre: string;
  alumnoEmail: string;
  cursoNombre: string;
  tipoCertificado: 'DC-3' | 'DC-4' | 'Constancia';
  folio: string;
  fechaEmision: string;
  fechaVencimiento: string;
  estatus: 'vigente' | 'por-vencer' | 'vencido';
  horas: number;
  calificacion: number;
  instructorNombre: string;
}

// ====================================================================
// DATOS MOCK
// ====================================================================

const CERTIFICADOS_MOCK: Certificado[] = [
  {
    id: 1,
    alumnoNombre: 'Carlos Méndez Rodríguez',
    alumnoEmail: 'carlos.mendez@example.com',
    cursoNombre: 'Seguridad en Operaciones Petroleras',
    tipoCertificado: 'DC-3',
    folio: 'DC3-2025-00001',
    fechaEmision: '2025-01-15',
    fechaVencimiento: '2026-01-15',
    estatus: 'vigente',
    horas: 40,
    calificacion: 95,
    instructorNombre: 'Rafael Rodríguez Ortiz',
  },
  {
    id: 2,
    alumnoNombre: 'María González López',
    alumnoEmail: 'maria.gonzalez@example.com',
    cursoNombre: 'Geología Petrolera Avanzada',
    tipoCertificado: 'DC-3',
    folio: 'DC3-2024-00345',
    fechaEmision: '2024-11-20',
    fechaVencimiento: '2025-11-20',
    estatus: 'por-vencer',
    horas: 60,
    calificacion: 92,
    instructorNombre: 'Saileth Cortez',
  },
  {
    id: 3,
    alumnoNombre: 'Juan Pérez Fernández',
    alumnoEmail: 'juan.perez@example.com',
    cursoNombre: 'Introducción a la Perforación',
    tipoCertificado: 'Constancia',
    folio: 'CONST-2025-00089',
    fechaEmision: '2025-02-10',
    fechaVencimiento: '2026-02-10',
    estatus: 'vigente',
    horas: 20,
    calificacion: 88,
    instructorNombre: 'Viridiana Parra',
  },
  {
    id: 4,
    alumnoNombre: 'Ana Martínez Silva',
    alumnoEmail: 'ana.martinez@example.com',
    cursoNombre: 'Petrofísica Básica',
    tipoCertificado: 'DC-3',
    folio: 'DC3-2023-00567',
    fechaEmision: '2023-05-15',
    fechaVencimiento: '2024-05-15',
    estatus: 'vencido',
    horas: 50,
    calificacion: 90,
    instructorNombre: 'Ludys Martínez',
  },
  {
    id: 5,
    alumnoNombre: 'Roberto Sánchez Torres',
    alumnoEmail: 'roberto.sanchez@example.com',
    cursoNombre: 'Gestión de Yacimientos',
    tipoCertificado: 'DC-4',
    folio: 'DC4-2025-00012',
    fechaEmision: '2025-03-01',
    fechaVencimiento: '2027-03-01',
    estatus: 'vigente',
    horas: 80,
    calificacion: 97,
    instructorNombre: 'Marian Lara',
  },
];

// ====================================================================
// COMPONENTE PRINCIPAL
// ====================================================================

export const AdminCertificadosTabMejorado: React.FC = () => {
  const [certificados] = useState<Certificado[]>(CERTIFICADOS_MOCK);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTipo, setSelectedTipo] = useState('todos');
  const [selectedEstatus, setSelectedEstatus] = useState('todos');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showGeneradorDC3, setShowGeneradorDC3] = useState(false);
  const [selectedCertificado, setSelectedCertificado] = useState<Certificado | null>(null);

  // Filtrado
  const filteredCertificados = useMemo(() => {
    return certificados.filter((cert) => {
      const matchSearch =
        searchQuery === '' ||
        cert.alumnoNombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cert.folio.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cert.cursoNombre.toLowerCase().includes(searchQuery.toLowerCase());

      const matchTipo = selectedTipo === 'todos' || cert.tipoCertificado === selectedTipo;
      const matchEstatus = selectedEstatus === 'todos' || cert.estatus === selectedEstatus;

      return matchSearch && matchTipo && matchEstatus;
    });
  }, [certificados, searchQuery, selectedTipo, selectedEstatus]);

  // Estadísticas
  const stats = useMemo(() => {
    const total = certificados.length;
    const vigentes = certificados.filter((c) => c.estatus === 'vigente').length;
    const porVencer = certificados.filter((c) => c.estatus === 'por-vencer').length;
    const vencidos = certificados.filter((c) => c.estatus === 'vencido').length;

    return { total, vigentes, porVencer, vencidos };
  }, [certificados]);

  const getEstatusBadge = (estatus: string) => {
    switch (estatus) {
      case 'vigente':
        return {
          bg: 'bg-green-100 dark:bg-green-900/30',
          text: 'text-green-700 dark:text-green-400',
          label: 'Vigente',
          icon: CheckCircle,
        };
      case 'por-vencer':
        return {
          bg: 'bg-yellow-100 dark:bg-yellow-900/30',
          text: 'text-yellow-700 dark:text-yellow-400',
          label: 'Por Vencer',
          icon: Clock,
        };
      case 'vencido':
        return {
          bg: 'bg-red-100 dark:bg-red-900/30',
          text: 'text-red-700 dark:text-red-400',
          label: 'Vencido',
          icon: AlertTriangle,
        };
      default:
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-700',
          label: 'Desconocido',
          icon: Clock,
        };
    }
  };

  const getTipoBadge = (tipo: string) => {
    switch (tipo) {
      case 'DC-3':
        return {
          bg: 'bg-blue-100 dark:bg-blue-900/30',
          text: 'text-blue-700 dark:text-blue-400',
        };
      case 'DC-4':
        return {
          bg: 'bg-purple-100 dark:bg-purple-900/30',
          text: 'text-purple-700 dark:text-purple-400',
        };
      case 'Constancia':
        return {
          bg: 'bg-orange-100 dark:bg-orange-900/30',
          text: 'text-orange-700 dark:text-orange-400',
        };
      default:
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-700',
        };
    }
  };

  const handleViewCertificado = useCallback((cert: Certificado) => {
    setSelectedCertificado(cert);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedCertificado(null);
  }, []);

  const handleDownloadPdf = useCallback((cert: Certificado) => {
    try {
      const pdf = new jsPDF();
      pdf.setFontSize(18);
      pdf.text('Constancia de Certificación', 14, 20);

      pdf.setFontSize(12);
      const lines = [
        `Alumno: ${cert.alumnoNombre}`,
        `Correo: ${cert.alumnoEmail}`,
        `Curso: ${cert.cursoNombre}`,
        `Tipo: ${cert.tipoCertificado}`,
        `Folio: ${cert.folio}`,
        `Instructor: ${cert.instructorNombre}`,
        `Horas: ${cert.horas}`,
        `Calificación: ${cert.calificacion}/100`,
        `Emitido: ${new Date(cert.fechaEmision).toLocaleDateString('es-MX')}`,
        `Vence: ${new Date(cert.fechaVencimiento).toLocaleDateString('es-MX')}`,
        `Estatus: ${cert.estatus}`,
      ];

      lines.forEach((line, index) => {
        pdf.text(line, 14, 35 + index * 8);
      });

      pdf.save(`${cert.folio}.pdf`);
    } catch (error) {
      console.error('Error al generar PDF del certificado', error);
      alert('❌ No se pudo generar el PDF. Intenta nuevamente.');
    }
  }, []);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header - Responsive */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2 sm:gap-3">
            <Award className="w-7 h-7 sm:w-8 sm:h-8 text-[#E05A2A]" />
            Certificados
          </h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1">
            Gestión de certificados DC-3 y constancias de competencias laborales
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-4 sm:px-6 py-2.5 sm:py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:shadow-lg transition flex items-center justify-center gap-2"
          >
            <Download className="w-5 h-5" />
            <span className="hidden sm:inline">Exportar Lista</span>
            <span className="sm:hidden">Exportar</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowGeneradorDC3(true)}
            className="px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] text-white rounded-xl font-bold hover:shadow-lg transition flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Emitir DC-3</span>
            <span className="sm:hidden">Emitir</span>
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
              <Award className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold text-blue-600 dark:text-blue-400">
              {stats.total}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
            Total
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-green-500/10 to-green-600/5 dark:from-green-500/20 dark:to-green-600/10 rounded-xl p-4 sm:p-6 border border-green-200 dark:border-green-800"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-green-600 dark:text-green-400" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold text-green-600 dark:text-green-400">
              {stats.vigentes}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
            Vigentes
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 dark:from-yellow-500/20 dark:to-yellow-600/10 rounded-xl p-4 sm:p-6 border border-yellow-200 dark:border-yellow-800"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-600 dark:text-yellow-400" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold text-yellow-600 dark:text-yellow-400">
              {stats.porVencer}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
            Por Vencer
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-red-500/10 to-red-600/5 dark:from-red-500/20 dark:to-red-600/10 rounded-xl p-4 sm:p-6 border border-red-200 dark:border-red-800"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-red-600 dark:text-red-400" />
            </div>
            <span className="text-2xl sm:text-3xl font-bold text-red-600 dark:text-red-400">
              {stats.vencidos}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
            Vencidos
          </p>
        </motion.div>
      </div>

      {/* Filters - Responsive */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 p-4 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 sm:gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por alumno, folio o curso..."
                className="w-full pl-10 pr-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition text-sm sm:text-base"
              />
            </div>
          </div>

          {/* Tipo Filter */}
          <div className="w-full sm:w-auto">
            <select
              value={selectedTipo}
              onChange={(e) => setSelectedTipo(e.target.value)}
              className="w-full sm:w-auto px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition appearance-none text-sm sm:text-base"
            >
              <option value="todos">Todos los tipos</option>
              <option value="DC-3">DC-3</option>
              <option value="DC-4">DC-4</option>
              <option value="Constancia">Constancia</option>
            </select>
          </div>

          {/* Estatus Filter */}
          <div className="w-full sm:w-auto">
            <select
              value={selectedEstatus}
              onChange={(e) => setSelectedEstatus(e.target.value)}
              className="w-full sm:w-auto px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition appearance-none text-sm sm:text-base"
            >
              <option value="todos">Todos los estatus</option>
              <option value="vigente">Vigentes</option>
              <option value="por-vencer">Por Vencer</option>
              <option value="vencido">Vencidos</option>
            </select>
          </div>

          {/* View Toggle */}
          <div className="flex gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setViewMode('grid')}
              className={`p-2.5 sm:p-3 rounded-lg transition ${
                viewMode === 'grid'
                  ? 'bg-[#E05A2A] text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
              }`}
            >
              <Grid className="w-5 h-5" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setViewMode('list')}
              className={`p-2.5 sm:p-3 rounded-lg transition ${
                viewMode === 'list'
                  ? 'bg-[#E05A2A] text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
              }`}
            >
              <List className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
      </div>

      {/* Grid View - Responsive */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredCertificados.map((cert, index) => {
            const estatusBadge = getEstatusBadge(cert.estatus);
            const tipoBadge = getTipoBadge(cert.tipoCertificado);
            const EstatusIcon = estatusBadge.icon;

            return (
              <motion.div
                key={cert.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -4 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 p-4 sm:p-6"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-[#E05A2A] to-[#d14a20] rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-bold text-lg">
                        {cert.alumnoNombre.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-white text-sm line-clamp-1">
                        {cert.alumnoNombre}
                      </h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {cert.alumnoEmail}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Tipo y Folio */}
                <div className="mb-4">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${tipoBadge.bg} ${tipoBadge.text} mb-2`}
                  >
                    {cert.tipoCertificado}
                  </span>
                  <p className="text-xs text-gray-600 dark:text-gray-400">{cert.folio}</p>
                </div>

                {/* Curso */}
                <div className="mb-4">
                  <p className="font-semibold text-gray-900 dark:text-white text-sm line-clamp-2">
                    {cert.cursoNombre}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {cert.horas} horas • Calificación: {cert.calificacion}/100
                  </p>
                </div>

                {/* Estatus */}
                <div className="mb-4">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${estatusBadge.bg} ${estatusBadge.text}`}
                  >
                    <EstatusIcon className="w-3.5 h-3.5" />
                    {estatusBadge.label}
                  </span>
                </div>

                {/* Fechas */}
                <div className="mb-4 space-y-1">
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Emitido: {new Date(cert.fechaEmision).toLocaleDateString('es-MX')}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Vence: {new Date(cert.fechaVencimiento).toLocaleDateString('es-MX')}
                  </p>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-2">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleViewCertificado(cert)}
                    className="px-3 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition text-xs font-semibold flex items-center justify-center gap-1"
                  >
                    <Eye className="w-4 h-4" />
                    Ver
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleDownloadPdf(cert)}
                    className="px-3 py-2 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg hover:bg-green-200 dark:hover:bg-green-900/50 transition text-xs font-semibold flex items-center justify-center gap-1"
                  >
                    <Download className="w-4 h-4" />
                    PDF
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* List View - Responsive Table */}
      {viewMode === 'list' && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Alumno
                  </th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Certificado
                  </th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Curso
                  </th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Vigencia
                  </th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Estatus
                  </th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-right text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredCertificados.map((cert) => {
                  const estatusBadge = getEstatusBadge(cert.estatus);
                  const tipoBadge = getTipoBadge(cert.tipoCertificado);
                  const EstatusIcon = estatusBadge.icon;

                  return (
                    <tr
                      key={cert.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition"
                    >
                      <td className="px-4 sm:px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-[#E05A2A] to-[#d14a20] rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-sm">
                              {cert.alumnoNombre.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white text-sm">
                              {cert.alumnoNombre}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {cert.alumnoEmail}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 sm:px-6 py-4">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-xs font-bold ${tipoBadge.bg} ${tipoBadge.text}`}
                        >
                          {cert.tipoCertificado}
                        </span>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {cert.folio}
                        </p>
                      </td>

                      <td className="px-4 sm:px-6 py-4">
                        <p className="font-semibold text-gray-900 dark:text-white text-sm">
                          {cert.cursoNombre}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {cert.horas} horas
                        </p>
                      </td>

                      <td className="px-4 sm:px-6 py-4">
                        <p className="text-sm text-gray-900 dark:text-white">
                          {new Date(cert.fechaVencimiento).toLocaleDateString('es-MX')}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Emitido: {new Date(cert.fechaEmision).toLocaleDateString('es-MX')}
                        </p>
                      </td>

                      <td className="px-4 sm:px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${estatusBadge.bg} ${estatusBadge.text}`}
                        >
                          <EstatusIcon className="w-3.5 h-3.5" />
                          {estatusBadge.label}
                        </span>
                      </td>

                      <td className="px-4 sm:px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleViewCertificado(cert)}
                            className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-900/50 transition"
                            title="Ver Detalles"
                          >
                            <Eye className="w-4 h-4" />
                          </motion.button>

                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleDownloadPdf(cert)}
                            className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50 transition"
                            title="Descargar PDF"
                          >
                            <Download className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredCertificados.length === 0 && (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400 font-semibold">
                No se encontraron certificados
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-500">
                Intenta ajustar los filtros de búsqueda
              </p>
            </div>
          )}
        </div>
      )}

          {/* Detail Modal */}
          <AnimatePresence>
            {selectedCertificado && (
              <motion.div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="w-full max-w-2xl bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-2xl p-6 space-y-6 relative"
                >
                  <button
                    onClick={handleCloseDetail}
                    className="absolute top-4 right-4 p-2 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 hover:text-gray-900 dark:hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div>
                    <p className="text-xs uppercase text-gray-500 dark:text-gray-400 font-semibold">
                      Folio {selectedCertificado.folio}
                    </p>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {selectedCertificado.alumnoNombre}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{selectedCertificado.alumnoEmail}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Curso</p>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {selectedCertificado.cursoNombre}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Instructor</p>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {selectedCertificado.instructorNombre}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Tipo</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{selectedCertificado.tipoCertificado}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Horas</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{selectedCertificado.horas}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Calificación</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{selectedCertificado.calificacion}/100</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Estatus</p>
                      <p className="font-semibold text-gray-900 dark:text-white capitalize">{selectedCertificado.estatus}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Emisión</p>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {new Date(selectedCertificado.fechaEmision).toLocaleDateString('es-MX')}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Vencimiento</p>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {new Date(selectedCertificado.fechaVencimiento).toLocaleDateString('es-MX')}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-end gap-3">
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleDownloadPdf(selectedCertificado)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 font-semibold"
                    >
                      <Download className="w-4 h-4" />
                      Descargar PDF
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handleCloseDetail}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 font-semibold"
                    >
                      Cerrar
                    </motion.button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

      {/* Generador DC-3 Modal */}
      <AnimatePresence>
        {showGeneradorDC3 && (
          <FormularioDC3Completo
            onClose={() => setShowGeneradorDC3(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminCertificadosTabMejorado;
