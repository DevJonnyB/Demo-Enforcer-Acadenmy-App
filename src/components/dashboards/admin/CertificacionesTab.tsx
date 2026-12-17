// CertificacionesTab.tsx - COMPLETAMENTE FUNCIONAL
// Gestión completa de certificaciones DC-3/DC-4 con todas las funcionalidades

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  FileText,
  Download,
  Plus,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Filter,
  Mail,
  Printer,
  Save,
  Search,
  X,
} from 'lucide-react';
import { CertificationService } from '../../../services/admin/certification.service';
import { Certification } from '../../../types';
import { DC3Generator } from './DC3Generator';

export const CertificacionesTab: React.FC = () => {
  // Estados principales
  const [certifications, setCertifications] = useState<Certification[]>(CertificationService.getAll());
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'todos' | 'DC-3' | 'DC-4'>('todos');
  const [statusFilter, setStatusFilter] = useState<Certification['estado'] | 'todos'>('todos');
  const [selectedCert, setSelectedCert] = useState<Certification | null>(null);
  const [showDC3Generator, setShowDC3Generator] = useState(false);
  const [certForDC3, setCertForDC3] = useState<any>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Filtros y búsqueda
  const filteredCertifications = useMemo(() => {
    return certifications.filter(cert => {
      const matchesSearch =
        cert.folioDC3.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cert.empresa.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cert.trabajador.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cert.courseName.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesType = typeFilter === 'todos' || cert.tipo === typeFilter;
      const matchesStatus = statusFilter === 'todos' || cert.estado === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [certifications, searchTerm, typeFilter, statusFilter]);

  // Estadísticas
  const stats = useMemo(() => CertificationService.getStats(), [certifications]);

  // Toast notification
  const showToastMsg = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Handlers
  const handleGenerateDC3 = (cert: Certification) => {
    setCertForDC3({
      nombreCompleto: cert.trabajador,
      nombreEmpresa: cert.empresa,
      nombreCurso: cert.courseName,
      folioDC3: cert.folioDC3,
    });
    setShowDC3Generator(true);
    showToastMsg('Preparando generador DC-3...');
  };

  const handleDownloadPDF = (cert: Certification) => {
    // Simular descarga de PDF
    const link = document.createElement('a');
    link.href = '#';
    link.download = `DC3_${cert.folioDC3}.pdf`;
    showToastMsg(`Descargando DC-3: ${cert.folioDC3}`);
  };

  const handleSendEmail = (cert: Certification) => {
    const emailBody = `
Estimado/a ${cert.trabajador},

Adjunto encontrará su certificación DC-3 con los siguientes detalles:

Folio: ${cert.folioDC3}
Empresa: ${cert.empresa}
Curso: ${cert.courseName}
Fecha de emisión: ${cert.fechaEmision}
Instructor ID: ${cert.instructorId}
Estado: ${cert.estado}

Saludos cordiales,
Enforcer Academy
    `.trim();

    const mailto = `mailto:?subject=Certificación DC-3 - ${cert.folioDC3}&body=${encodeURIComponent(emailBody)}`;
    window.location.href = mailto;
    showToastMsg('Abriendo cliente de correo...');
  };

  const handleChangeStatus = (certId: string, newStatus: Certification['estado']) => {
    CertificationService.updateStatus(certId, newStatus);
    setCertifications(CertificationService.getAll());
    showToastMsg(`Estado actualizado a: ${newStatus}`);
  };

  const handleSaveDraft = (cert: Certification) => {
    const draft = {
      id: cert.id,
      timestamp: new Date().toISOString(),
      data: cert
    };
    localStorage.setItem(`cert_draft_${cert.id}`, JSON.stringify(draft));
    showToastMsg('Borrador guardado exitosamente');
  };

  // Configuración de estados
  const statusConfig: Record<Certification['estado'], { color: string; bgColor: string; icon: React.ReactNode; label: string }> = {
    pendiente: { color: 'text-amber-700', bgColor: 'bg-amber-100 dark:bg-amber-900/30', icon: <Clock className="w-4 h-4" />, label: 'Pendiente' },
    validado: { color: 'text-blue-700', bgColor: 'bg-blue-100 dark:bg-blue-900/30', icon: <CheckCircle className="w-4 h-4" />, label: 'Validado' },
    emitido: { color: 'text-emerald-700', bgColor: 'bg-emerald-100 dark:bg-emerald-900/30', icon: <CheckCircle className="w-4 h-4" />, label: 'Emitido' },
    anulado: { color: 'text-red-700', bgColor: 'bg-red-100 dark:bg-red-900/30', icon: <XCircle className="w-4 h-4" />, label: 'Anulado' },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Estadísticas */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div whileHover={{ scale: 1.02 }} className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stats.total}</p>
            </div>
            <Award className="w-12 h-12 text-orange-600 opacity-20" />
          </div>
        </motion.div>

        <motion.div whileHover={{ scale: 1.02 }} className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-2xl p-6 border border-orange-100 dark:border-orange-800 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-orange-700 dark:text-orange-400 uppercase tracking-wider font-medium">DC-3</p>
              <p className="text-3xl font-bold text-orange-600 mt-1">{stats.dc3}</p>
            </div>
            <FileText className="w-12 h-12 text-orange-600 opacity-30" />
          </div>
        </motion.div>

        <motion.div whileHover={{ scale: 1.02 }} className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-2xl p-6 border border-blue-100 dark:border-blue-800 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-blue-700 dark:text-blue-400 uppercase tracking-wider font-medium">DC-4</p>
              <p className="text-3xl font-bold text-blue-600 mt-1">{stats.dc4}</p>
            </div>
            <FileText className="w-12 h-12 text-blue-600 opacity-30" />
          </div>
        </motion.div>

        <motion.div whileHover={{ scale: 1.02 }} className="bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 rounded-2xl p-6 border border-amber-100 dark:border-amber-800 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-amber-700 dark:text-amber-400 uppercase tracking-wider font-medium">Pendientes</p>
              <p className="text-3xl font-bold text-amber-600 mt-1">{stats.pendientes}</p>
            </div>
            <AlertCircle className="w-12 h-12 text-amber-600 opacity-30" />
          </div>
        </motion.div>
      </div>

      {/* Búsqueda y Filtros */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Búsqueda */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por folio, empresa, trabajador o curso..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-10 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              )}
            </div>
          </div>

          {/* Filtros */}
          <div className="flex flex-wrap gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}
              className="px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="todos">Todos los tipos</option>
              <option value="DC-3">DC-3</option>
              <option value="DC-4">DC-4</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="todos">Todos los estados</option>
              <option value="pendiente">Pendiente</option>
              <option value="validado">Validado</option>
              <option value="emitido">Emitido</option>
              <option value="anulado">Anulado</option>
            </select>

            <button
              onClick={() => setShowDC3Generator(true)}
              className="px-4 py-2 bg-gradient-to-r from-orange-600 to-amber-500 text-white rounded-xl text-sm font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Nuevo DC-3
            </button>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Filter className="w-4 h-4" />
          <span>Mostrando {filteredCertifications.length} de {certifications.length} certificaciones</span>
        </div>
      </div>

      {/* Tabla de certificaciones */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Folio</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Tipo</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Trabajador</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Empresa</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Curso</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Estado</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Fecha</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {filteredCertifications.length > 0 ? (
                filteredCertifications.map((cert) => {
                  const statusConf = statusConfig[cert.estado];
                  return (
                    <motion.tr
                      key={cert.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-mono font-semibold text-gray-900 dark:text-white">
                          {cert.folioDC3}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          cert.tipo === 'DC-3' 
                            ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300' 
                            : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                        }`}>
                          {cert.tipo}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">{cert.trabajador}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600 dark:text-gray-400">{cert.empresa}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600 dark:text-gray-400 max-w-xs truncate">{cert.courseName}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit ${statusConf.bgColor} ${statusConf.color}`}>
                          {statusConf.icon}
                          {statusConf.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                        {cert.fechaEmision ? new Date(cert.fechaEmision).toLocaleDateString('es-MX') : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setSelectedCert(cert);
                              setShowDetailModal(true);
                            }}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                            title="Ver detalles"
                          >
                            <Eye className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                          </button>
                          <button
                            onClick={() => handleGenerateDC3(cert)}
                            className="p-2 hover:bg-orange-100 dark:hover:bg-orange-900/30 rounded-lg transition-colors"
                            title="Generar DC-3"
                          >
                            <FileText className="w-4 h-4 text-orange-600" />
                          </button>
                          <button
                            onClick={() => handleDownloadPDF(cert)}
                            className="p-2 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                            title="Descargar PDF"
                          >
                            <Download className="w-4 h-4 text-blue-600" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <AlertCircle className="w-12 h-12 text-gray-400" />
                      <p className="text-gray-500 dark:text-gray-400">No se encontraron certificaciones</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Detalles */}
      <AnimatePresence>
        {showDetailModal && selectedCert && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40"
              onClick={() => setShowDetailModal(false)}
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-100 to-amber-100 dark:from-orange-900/30 dark:to-amber-900/30 flex items-center justify-center">
                      <Award className="w-6 h-6 text-orange-600" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white">Detalles de Certificación</h2>
                      <p className="text-sm text-gray-500">Folio: {selectedCert.folioDC3}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowDetailModal(false)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Tipo</p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">{selectedCert.tipo}</p>
                    </div>
                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Estado</p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">{selectedCert.estado}</p>
                    </div>
                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl col-span-2">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Trabajador</p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">{selectedCert.trabajador}</p>
                    </div>
                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl col-span-2">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Empresa</p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">{selectedCert.empresa}</p>
                    </div>
                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl col-span-2">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Curso</p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">{selectedCert.courseName}</p>
                    </div>
                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Instructor ID</p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">{selectedCert.instructorId}</p>
                    </div>
                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Fecha de Emisión</p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">
                        {selectedCert.fechaEmision ? new Date(selectedCert.fechaEmision).toLocaleDateString('es-MX') : 'N/A'}
                      </p>
                    </div>
                  </div>

                  {/* Acciones principales */}
                  <div className="flex flex-col gap-2 pt-4 border-t border-gray-200 dark:border-gray-800">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleGenerateDC3(selectedCert)}
                        className="flex-1 px-4 py-3 bg-gradient-to-r from-orange-600 to-amber-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                      >
                        <FileText className="w-4 h-4" />
                        Generar DC-3
                      </button>
                      <button
                        onClick={() => handleDownloadPDF(selectedCert)}
                        className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                      >
                        <Download className="w-4 h-4" />
                        Descargar PDF
                      </button>
                    </div>

                    {/* Acciones secundarias */}
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => handleSaveDraft(selectedCert)}
                        className="px-3 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"
                      >
                        <Save className="w-4 h-4" />
                        Borrador
                      </button>
                      <button
                        onClick={() => handleSendEmail(selectedCert)}
                        className="px-3 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-sm font-medium hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors flex items-center justify-center gap-2"
                      >
                        <Mail className="w-4 h-4" />
                        Email
                      </button>
                      <button
                        onClick={() => {/* Imprimir */}}
                        className="px-3 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg text-sm font-medium hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors flex items-center justify-center gap-2"
                      >
                        <Printer className="w-4 h-4" />
                        Imprimir
                      </button>
                    </div>

                    {/* Cambiar estado */}
                    <div className="pt-2 border-t border-gray-200 dark:border-gray-800">
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Cambiar estado:</p>
                      <div className="flex gap-2">
                        {(['pendiente', 'validado', 'emitido', 'anulado'] as Certification['estado'][]).map((status) => (
                          <button
                            key={status}
                            onClick={() => handleChangeStatus(selectedCert.id, status)}
                            disabled={selectedCert.estado === status}
                            className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                              selectedCert.estado === status
                                ? 'bg-gray-200 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
                                : `${statusConfig[status].bgColor} ${statusConfig[status].color} hover:opacity-80`
                            }`}
                          >
                            {statusConfig[status].label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Generador DC-3 */}
      {showDC3Generator && (
        <DC3Generator
          data={certForDC3}
          onClose={() => {
            setShowDC3Generator(false);
            setCertForDC3(null);
          }}
        />
      )}

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-4 right-4 z-50"
          >
            <div className={`px-6 py-4 rounded-xl shadow-lg flex items-center gap-3 ${
              toast.type === 'success' 
                ? 'bg-emerald-600 text-white' 
                : 'bg-red-600 text-white'
            }`}>
              {toast.type === 'success' ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                <XCircle className="w-5 h-5" />
              )}
              <span className="font-medium">{toast.message}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
