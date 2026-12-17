import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Filter,
  Plus,
  ChevronDown,
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  Edit2,
  Eye,
} from 'lucide-react';

type ComplianceStatus = 'pendiente' | 'activo' | 'validado' | 'vencido';

interface ComplianceRecord {
  id: string;
  type: string;
  company: string;
  course: string;
  status: ComplianceStatus;
  dueDate: string;
  responsible: string;
  description: string;
}

interface CumplimientoTabProps {
  records: ComplianceRecord[];
  onGenerateDC3?: (record: ComplianceRecord) => void;
  onViewDetails?: (record: ComplianceRecord) => void;
}

const statusConfig = {
  pendiente: { icon: Clock, bg: 'bg-yellow-50 dark:bg-yellow-900/20', text: 'text-yellow-700 dark:text-yellow-300', badge: 'bg-yellow-100 dark:bg-yellow-900/40' },
  activo: { icon: CheckCircle2, bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-700 dark:text-blue-300', badge: 'bg-blue-100 dark:bg-blue-900/40' },
  validado: { icon: CheckCircle2, bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-700 dark:text-emerald-300', badge: 'bg-emerald-100 dark:bg-emerald-900/40' },
  vencido: { icon: XCircle, bg: 'bg-rose-50 dark:bg-rose-900/20', text: 'text-rose-700 dark:text-rose-300', badge: 'bg-rose-100 dark:bg-rose-900/40' },
};

export const CumplimientoTab: React.FC<CumplimientoTabProps> = ({
  records,
  onGenerateDC3,
  onViewDetails,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<Set<ComplianceStatus>>(new Set());
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return records.filter(r => {
      const matchSearch = !search || 
        r.company.toLowerCase().includes(search.toLowerCase()) ||
        r.course.toLowerCase().includes(search.toLowerCase()) ||
        r.responsible.toLowerCase().includes(search.toLowerCase());
      
      const matchStatus = statusFilter.size === 0 || statusFilter.has(r.status);
      return matchSearch && matchStatus;
    });
  }, [records, search, statusFilter]);

  const toggleStatus = (status: ComplianceStatus) => {
    const newSet = new Set(statusFilter);
    if (newSet.has(status)) newSet.delete(status);
    else newSet.add(status);
    setStatusFilter(newSet);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Gestión de Cumplimiento</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">DC-3, auditorías, matrices NOM y certificaciones</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-[#E05A2A] text-white rounded-xl hover:bg-orange-600 transition-colors">
          <Plus className="w-4 h-4" />
          Nuevo Registro
        </button>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por empresa, curso o responsable..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#E05A2A]"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            <Filter className="w-4 h-4" />
            Más Filtros
          </button>
        </div>

        {/* Quick Status Filters */}
        <div className="flex flex-wrap gap-2">
          {(Object.keys(statusConfig) as ComplianceStatus[]).map(status => (
            <button
              key={status}
              onClick={() => toggleStatus(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                statusFilter.has(status)
                  ? 'bg-[#E05A2A] text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Records Grid */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
        {filtered.map(record => {
          const config = statusConfig[record.status];
          const StatusIcon = config.icon;
          const isExpanded = expandedId === record.id;

          return (
            <motion.div
              key={record.id}
              layout
              className={`rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden transition-all ${config.bg}`}
            >
              {/* Card Header */}
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <StatusIcon className={`w-5 h-5 ${config.text}`} />
                      <h3 className="font-semibold text-gray-900 dark:text-white">{record.type}: {record.course}</h3>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{record.company}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${config.badge} ${config.text}`}>
                    {record.status}
                  </span>
                </div>
              </div>

              {/* Card Content */}
              <div className="p-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Responsable</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{record.responsible}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Vence</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {new Date(record.dueDate).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-gray-700 dark:text-gray-300">{record.description}</p>

                {/* Expanded Actions */}
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="pt-3 border-t border-gray-200 dark:border-gray-700 flex flex-wrap gap-2"
                  >
                    <button
                      onClick={() => onGenerateDC3?.(record)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#E05A2A] text-white text-sm hover:bg-orange-600 transition-colors"
                    >
                      <FileText className="w-4 h-4" />
                      Generar DC-3
                    </button>
                    <button
                      onClick={() => onViewDetails?.(record)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white text-sm hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      Ver Detalles
                    </button>
                    <button className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white text-sm hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
                      <Edit2 className="w-4 h-4" />
                      Editar
                    </button>
                  </motion.div>
                )}
              </div>

              {/* Card Footer */}
              <div className="px-4 py-2 bg-gray-50 dark:bg-gray-800/50 flex items-center justify-between">
                <p className="text-xs text-gray-500">ID: {record.id}</p>
                <button
                  onClick={() => setExpandedId(isExpanded ? null : record.id)}
                  className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                >
                  <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Empty State */}
      {filtered.length === 0 && (
        <div className="text-center py-12">
          <AlertCircle className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-gray-600 dark:text-gray-400">No se encontraron registros con los filtros seleccionados</p>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{records.length}</p>
        </div>
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">Activos</p>
          <p className="text-2xl font-bold text-blue-600">{records.filter(r => r.status === 'activo').length}</p>
        </div>
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">Validados</p>
          <p className="text-2xl font-bold text-emerald-600">{records.filter(r => r.status === 'validado').length}</p>
        </div>
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">Críticos</p>
          <p className="text-2xl font-bold text-rose-600">{records.filter(r => r.status === 'vencido').length}</p>
        </div>
      </div>
    </motion.div>
  );
};

export default CumplimientoTab;
