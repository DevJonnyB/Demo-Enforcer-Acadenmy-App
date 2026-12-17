import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Shield,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Upload,
  Download,
  FileText,
  Calendar,
  Filter,
  TrendingUp,
  Eye,
} from 'lucide-react';
import { complianceService } from '../../../services/mock/compliance.service';
import type { NomCompliance } from '../../../services/mock/compliance.service';

type RequirementStatus = 'CUMPLE' | 'NO_CUMPLE' | 'PARCIAL' | 'SIN_EVALUAR';

interface MatrixFilters {
  courseId: string;
  status: RequirementStatus | 'ALL';
  category: string;
}

export default function NomMatrix() {
  const [matrices, setMatrices] = useState<NomCompliance[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMatrix, setSelectedMatrix] = useState<NomCompliance | null>(null);
  const [filters, setFilters] = useState<MatrixFilters>({
    courseId: '',
    status: 'ALL',
    category: 'all',
  });
  const [showUploadModal, setShowUploadModal] = useState(false);

  useEffect(() => {
    loadMatrices();
  }, []);

  const loadMatrices = async () => {
    setLoading(true);
    try {
      const data = await complianceService.getAllNomCompliance();
      setMatrices(data);
      if (data.length > 0) {
        setSelectedMatrix(data[0]);
      }
    } catch (error) {
      console.error('Error loading NOM matrices:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateOverallCompliance = (matrix: NomCompliance): number => {
    const total = matrix.requirements.length;
    if (total === 0) return 0;

    const compliant = matrix.requirements.filter(
      (req) => req.status === 'CUMPLE'
    ).length;
    const partial = matrix.requirements.filter(
      (req) => req.status === 'PARCIAL'
    ).length;

    return Math.round(((compliant + partial * 0.5) / total) * 100);
  };

  const getStatusIcon = (status: RequirementStatus) => {
    switch (status) {
      case 'CUMPLE':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'NO_CUMPLE':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'PARCIAL':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      default:
        return <div className="w-5 h-5 rounded-full border-2 border-gray-300" />;
    }
  };

  const getStatusBadge = (status: RequirementStatus) => {
    const styles = {
      CUMPLE: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      NO_CUMPLE: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      PARCIAL: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      SIN_EVALUAR: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
    };

    const labels = {
      CUMPLE: 'Cumple',
      NO_CUMPLE: 'No Cumple',
      PARCIAL: 'Parcial',
      SIN_EVALUAR: 'Sin Evaluar',
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  const handleStatusChange = async (
    requirementId: string,
    newStatus: RequirementStatus,
    evidence?: string
  ) => {
    if (!selectedMatrix) return;

    try {
      const updated = await complianceService.updateRequirementStatus(
        selectedMatrix.id,
        requirementId,
        newStatus,
        evidence
      );
      setSelectedMatrix(updated);
      setMatrices((prev) =>
        prev.map((m) => (m.id === updated.id ? updated : m))
      );
    } catch (error) {
      console.error('Error updating requirement status:', error);
    }
  };

  const handleUploadEvidence = (requirementId: string) => {
    // TODO: Implementar selección de requisito para evidencias
    console.log('Upload evidence for requirement:', requirementId);
    setShowUploadModal(true);
  };

  const exportToPDF = () => {
    // Implementación futura: generar PDF de la matriz
    console.log('Exporting matrix to PDF...');
    alert('Exportación a PDF - Funcionalidad en desarrollo');
  };

  const filteredRequirements = selectedMatrix?.requirements.filter((req) => {
    if (filters.status !== 'ALL' && req.status !== filters.status) return false;
    if (filters.category !== 'all' && req.category !== filters.category) return false;
    return true;
  });

  const categories = Array.from(
    new Set(selectedMatrix?.requirements.map((r) => r.category) || [])
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Matriz de Cumplimiento NOM-037-STPS
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            Gestión y seguimiento de requisitos normativos para capacitación
          </p>
        </motion.div>

        {/* Course Selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6"
        >
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Curso
              </label>
              <select
                value={selectedMatrix?.courseId || ''}
                onChange={(e) => {
                  const matrix = matrices.find((m) => m.courseId === e.target.value);
                  setSelectedMatrix(matrix || null);
                }}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              >
                {matrices.map((matrix) => (
                  <option key={matrix.id} value={matrix.courseId}>
                    {matrix.courseName}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              <button
                onClick={exportToPDF}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                Exportar PDF
              </button>
            </div>
          </div>
        </motion.div>

        {selectedMatrix && (
          <>
            {/* Compliance Overview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6"
            >
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
                <div className="flex items-center justify-between mb-2">
                  <TrendingUp className="w-8 h-8 opacity-80" />
                  <span className="text-3xl font-bold">
                    {calculateOverallCompliance(selectedMatrix)}%
                  </span>
                </div>
                <p className="text-blue-100 text-sm">Cumplimiento Global</p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-2">
                  <CheckCircle2 className="w-8 h-8 text-green-500" />
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">
                    {selectedMatrix.requirements.filter((r) => r.status === 'CUMPLE').length}
                  </span>
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Cumple</p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-2">
                  <AlertTriangle className="w-8 h-8 text-yellow-500" />
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">
                    {selectedMatrix.requirements.filter((r) => r.status === 'PARCIAL').length}
                  </span>
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Parcial</p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-2">
                  <XCircle className="w-8 h-8 text-red-500" />
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">
                    {selectedMatrix.requirements.filter((r) => r.status === 'NO_CUMPLE').length}
                  </span>
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">No Cumple</p>
              </div>
            </motion.div>

            {/* Filters */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6"
            >
              <div className="flex items-center gap-2 mb-4">
                <Filter className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Filtros
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Estado
                  </label>
                  <select
                    value={filters.status}
                    onChange={(e) =>
                      setFilters({ ...filters, status: e.target.value as any })
                    }
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="ALL">Todos</option>
                    <option value="CUMPLE">Cumple</option>
                    <option value="PARCIAL">Parcial</option>
                    <option value="NO_CUMPLE">No Cumple</option>
                    <option value="SIN_EVALUAR">Sin Evaluar</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Categoría
                  </label>
                  <select
                    value={filters.category}
                    onChange={(e) =>
                      setFilters({ ...filters, category: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="all">Todas</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </motion.div>

            {/* Requirements Matrix */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
            >
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Estado
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Requisito
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Categoría
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Evidencia
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Última Revisión
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredRequirements?.map((req, index) => (
                      <motion.tr
                        key={req.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(req.status)}
                            {getStatusBadge(req.status)}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {req.requirement}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            {req.description}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 rounded text-xs font-medium">
                            {req.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {req.evidence ? (
                            <button
                              onClick={() => window.open(req.evidence, '_blank')}
                              className="flex items-center gap-1 text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                            >
                              <FileText className="w-4 h-4" />
                              <span className="text-sm">Ver evidencia</span>
                            </button>
                          ) : (
                            <span className="text-sm text-gray-400 dark:text-gray-500">
                              Sin evidencia
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {req.lastReview ? (
                            <div className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {new Date(req.lastReview).toLocaleDateString('es-MX')}
                            </div>
                          ) : (
                            'Pendiente'
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end gap-2">
                            <select
                              value={req.status}
                              onChange={(e) =>
                                handleStatusChange(
                                  req.id,
                                  e.target.value as RequirementStatus
                                )
                              }
                              className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                            >
                              <option value="SIN_EVALUAR">Sin Evaluar</option>
                              <option value="CUMPLE">Cumple</option>
                              <option value="PARCIAL">Parcial</option>
                              <option value="NO_CUMPLE">No Cumple</option>
                            </select>
                            <button
                              onClick={() => handleUploadEvidence(req.id)}
                              className="p-2 text-gray-600 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 transition-colors"
                              title="Subir evidencia"
                            >
                              <Upload className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredRequirements?.length === 0 && (
                <div className="text-center py-12">
                  <Eye className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    No hay requisitos que coincidan con los filtros seleccionados
                  </p>
                </div>
              )}
            </motion.div>

            {/* Timeline */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mt-6"
            >
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Historial de Revisiones
              </h2>
              <div className="space-y-4">
                {selectedMatrix.reviews.map((review, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 rounded-full bg-blue-600" />
                      {index < selectedMatrix.reviews.length - 1 && (
                        <div className="w-0.5 h-full bg-gray-300 dark:bg-gray-600 mt-2" />
                      )}
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {review.reviewer}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(review.date).toLocaleDateString('es-MX', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {review.notes}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </div>

      {/* Upload Evidence Modal - Placeholder */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Subir Evidencia
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Funcionalidad de carga de archivos en desarrollo.
              <br />
              Usar componente EvidenceUploader.
            </p>
            <button
              onClick={() => setShowUploadModal(false)}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Cerrar
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
