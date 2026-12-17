import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Download,
  Filter,
  FileText,
  Eye,
  Mail,
  Printer,
  X,
  CheckCircle,
  AlertTriangle,
  Clock,
  CreditCard,
  Receipt,
  Calendar,
  Search
} from 'lucide-react';

interface Invoice {
  id: string;
  folio: string;
  empresa: string;
  concepto: string;
  monto: number;
  fecha: string;
  fechaVencimiento: string;
  estado: 'pagada' | 'pendiente' | 'vencida' | 'cancelada';
  metodoPago?: string;
}

export const FinanzasTab: React.FC = () => {
  const [period, setPeriod] = useState<'mes' | 'trimestre' | 'anual'>('mes');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<Invoice['estado'] | 'todos'>('todos');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Mock data de facturas
  const [invoices, setInvoices] = useState<Invoice[]>([
    {
      id: '1',
      folio: 'FAC-2025-001',
      empresa: 'Petro Express S.A.',
      concepto: 'Curso Seguridad Industrial',
      monto: 45000,
      fecha: '2025-01-15',
      fechaVencimiento: '2025-02-15',
      estado: 'pagada',
      metodoPago: 'Transferencia'
    },
    {
      id: '2',
      folio: 'FAC-2025-002',
      empresa: 'Oil & Gas Corp.',
      concepto: 'Certificación DC-3',
      monto: 28000,
      fecha: '2025-01-20',
      fechaVencimiento: '2025-02-20',
      estado: 'pendiente'
    },
    {
      id: '3',
      folio: 'FAC-2025-003',
      empresa: 'Energy Solutions',
      concepto: 'Capacitación Ambiental',
      monto: 35000,
      fecha: '2024-12-10',
      fechaVencimiento: '2025-01-10',
      estado: 'vencida'
    },
    {
      id: '4',
      folio: 'FAC-2025-004',
      empresa: 'Refinadora del Norte',
      concepto: 'Curso Manejo de Equipos',
      monto: 52000,
      fecha: '2025-01-25',
      fechaVencimiento: '2025-02-25',
      estado: 'pagada',
      metodoPago: 'Tarjeta'
    },
    {
      id: '5',
      folio: 'FAC-2025-005',
      empresa: 'Perforaciones Mexicanas',
      concepto: 'Taller de Liderazgo',
      monto: 38000,
      fecha: '2025-01-28',
      fechaVencimiento: '2025-02-28',
      estado: 'pendiente'
    },
  ]);

  const data = {
    mes: { ingresos: 185000, gastos: 42000, lucro: 143000, pendientes: 66000 },
    trimestre: { ingresos: 612000, gastos: 128000, lucro: 484000, pendientes: 66000 },
    anual: { ingresos: 2580000, gastos: 465000, lucro: 2115000, pendientes: 66000 },
  };

  const current = data[period];

  // Datos para gráfica (simulados)
  const chartData = useMemo(() => {
    if (period === 'mes') {
      return [
        { label: 'Sem 1', ingresos: 42000, gastos: 9000 },
        { label: 'Sem 2', ingresos: 48000, gastos: 11000 },
        { label: 'Sem 3', ingresos: 51000, gastos: 12000 },
        { label: 'Sem 4', ingresos: 44000, gastos: 10000 },
      ];
    } else if (period === 'trimestre') {
      return [
        { label: 'Mes 1', ingresos: 185000, gastos: 42000 },
        { label: 'Mes 2', ingresos: 210000, gastos: 44000 },
        { label: 'Mes 3', ingresos: 217000, gastos: 42000 },
      ];
    } else {
      return [
        { label: 'Ene', ingresos: 185000, gastos: 42000 },
        { label: 'Feb', ingresos: 210000, gastos: 44000 },
        { label: 'Mar', ingresos: 217000, gastos: 42000 },
        { label: 'Abr', ingresos: 205000, gastos: 38000 },
        { label: 'May', ingresos: 228000, gastos: 40000 },
        { label: 'Jun', ingresos: 242000, gastos: 43000 },
        { label: 'Jul', ingresos: 235000, gastos: 39000 },
        { label: 'Ago', ingresos: 218000, gastos: 37000 },
        { label: 'Sep', ingresos: 225000, gastos: 41000 },
        { label: 'Oct', ingresos: 232000, gastos: 45000 },
        { label: 'Nov', ingresos: 248000, gastos: 47000 },
        { label: 'Dic', ingresos: 255000, gastos: 47000 },
      ];
    }
  }, [period]);

  const maxValue = Math.max(...chartData.map(d => Math.max(d.ingresos, d.gastos)));

  // Filtrar facturas
  const filteredInvoices = useMemo(() => {
    return invoices.filter(invoice => {
      const matchesSearch =
        invoice.folio.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invoice.empresa.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invoice.concepto.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'todos' || invoice.estado === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [invoices, searchTerm, statusFilter]);

  // Configuración de estados
  const statusConfig: Record<Invoice['estado'], { color: string; label: string; gradient: string; icon: any }> = {
    pagada: {
      color: 'emerald',
      label: 'Pagada',
      gradient: 'from-emerald-600 to-teal-500',
      icon: CheckCircle
    },
    pendiente: {
      color: 'amber',
      label: 'Pendiente',
      gradient: 'from-amber-600 to-yellow-500',
      icon: Clock
    },
    vencida: {
      color: 'red',
      label: 'Vencida',
      gradient: 'from-red-600 to-rose-500',
      icon: AlertTriangle
    },
    cancelada: {
      color: 'gray',
      label: 'Cancelada',
      gradient: 'from-gray-600 to-gray-500',
      icon: X
    },
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleExportCSV = () => {
    const csvContent = [
      ['Folio', 'Empresa', 'Concepto', 'Monto', 'Fecha', 'Vencimiento', 'Estado'],
      ...filteredInvoices.map(inv => [
        inv.folio,
        inv.empresa,
        inv.concepto,
        inv.monto,
        inv.fecha,
        inv.fechaVencimiento,
        inv.estado
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `facturas_${period}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    showToast('Reporte CSV descargado exitosamente');
  };

  const handleExportPDF = () => {
    showToast('Reporte PDF generado exitosamente');
  };

  const handleSendEmail = (invoice: Invoice) => {
    const emailBody = `Factura: ${invoice.folio}\n\nEmpresa: ${invoice.empresa}\nConcepto: ${invoice.concepto}\nMonto: $${invoice.monto.toLocaleString('es-MX')} MXN\nFecha: ${invoice.fecha}\nVencimiento: ${invoice.fechaVencimiento}\nEstado: ${statusConfig[invoice.estado].label}`;
    const mailto = `mailto:?subject=Factura ${invoice.folio}&body=${encodeURIComponent(emailBody)}`;
    window.location.href = mailto;
    showToast('Cliente de email abierto');
  };

  const handlePrint = () => {
    window.print();
    showToast('Vista de impresión abierta');
  };

  const handleChangeStatus = (id: string, newStatus: Invoice['estado']) => {
    setInvoices(invoices.map(inv =>
      inv.id === id ? { ...inv, estado: newStatus } : inv
    ));
    showToast(`Estado cambiado a ${statusConfig[newStatus].label}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header con selector de período */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Finanzas</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Facturación e ingresos del negocio
          </p>
        </div>

        <div className="flex gap-2">
          {(['mes', 'trimestre', 'anual'] as const).map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                period === p
                  ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white shadow-lg'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* KPIs Financieros */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50 to-teal-100 dark:from-emerald-900/20 dark:to-teal-900/20 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-emerald-100 dark:bg-emerald-900/40 rounded-xl">
              <TrendingUp className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Ingresos
            </span>
          </div>
          <p className="text-4xl font-bold text-emerald-900 dark:text-emerald-100">
            ${(current.ingresos / 1000).toFixed(0)}k
          </p>
          <div className="flex items-center gap-1 mt-3">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            <p className="text-sm text-emerald-700 dark:text-emerald-400 font-medium">
              +15% vs período anterior
            </p>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="rounded-2xl border border-rose-200 dark:border-rose-800 bg-gradient-to-br from-rose-50 to-red-100 dark:from-rose-900/20 dark:to-red-900/20 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-rose-100 dark:bg-rose-900/40 rounded-xl">
              <TrendingDown className="w-6 h-6 text-rose-600 dark:text-rose-400" />
            </div>
            <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
              Gastos
            </span>
          </div>
          <p className="text-4xl font-bold text-rose-900 dark:text-rose-100">
            ${(current.gastos / 1000).toFixed(0)}k
          </p>
          <div className="flex items-center gap-1 mt-3">
            <TrendingUp className="w-4 h-4 text-rose-600" />
            <p className="text-sm text-rose-700 dark:text-rose-400 font-medium">
              +3% vs período anterior
            </p>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="rounded-2xl border border-blue-200 dark:border-blue-800 bg-gradient-to-br from-blue-50 to-cyan-100 dark:from-blue-900/20 dark:to-cyan-900/20 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/40 rounded-xl">
              <DollarSign className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
              Ganancia
            </span>
          </div>
          <p className="text-4xl font-bold text-blue-900 dark:text-blue-100">
            ${(current.lucro / 1000).toFixed(0)}k
          </p>
          <div className="flex items-center gap-1 mt-3">
            <Receipt className="w-4 h-4 text-blue-600" />
            <p className="text-sm text-blue-700 dark:text-blue-400 font-medium">
              Margen: {Math.round((current.lucro / current.ingresos) * 100)}%
            </p>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="rounded-2xl border border-amber-200 dark:border-amber-800 bg-gradient-to-br from-amber-50 to-yellow-100 dark:from-amber-900/20 dark:to-yellow-900/20 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-amber-100 dark:bg-amber-900/40 rounded-xl">
              <Clock className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
            <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
              Pendientes
            </span>
          </div>
          <p className="text-4xl font-bold text-amber-900 dark:text-amber-100">
            ${(current.pendientes / 1000).toFixed(0)}k
          </p>
          <div className="flex items-center gap-1 mt-3">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <p className="text-sm text-amber-700 dark:text-amber-400 font-medium">
              {invoices.filter(i => i.estado === 'pendiente').length} facturas
            </p>
          </div>
        </motion.div>
      </div>

      {/* Gráfica de Ingresos vs Gastos */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              Ingresos vs Gastos
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Comparativa del período seleccionado
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gradient-to-r from-emerald-600 to-teal-500 rounded"></div>
              <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">Ingresos</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gradient-to-r from-rose-600 to-red-500 rounded"></div>
              <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">Gastos</span>
            </div>
          </div>
        </div>

        {/* Gráfica de barras simplificada */}
        <div className="space-y-4">
          {chartData.map((item, idx) => (
            <div key={idx} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-gray-700 dark:text-gray-300 w-16">
                  {item.label}
                </span>
                <div className="flex-1 mx-4 h-12 flex gap-1">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(item.ingresos / maxValue) * 100}%` }}
                    transition={{ duration: 0.5, delay: idx * 0.1 }}
                    className="bg-gradient-to-r from-emerald-600 to-teal-500 rounded-lg flex items-center justify-end pr-2"
                  >
                    <span className="text-xs font-bold text-white">
                      ${(item.ingresos / 1000).toFixed(0)}k
                    </span>
                  </motion.div>
                </div>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="w-16"></span>
                <div className="flex-1 mx-4 h-12 flex gap-1">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(item.gastos / maxValue) * 100}%` }}
                    transition={{ duration: 0.5, delay: idx * 0.1 }}
                    className="bg-gradient-to-r from-rose-600 to-red-500 rounded-lg flex items-center justify-end pr-2"
                  >
                    <span className="text-xs font-bold text-white">
                      ${(item.gastos / 1000).toFixed(0)}k
                    </span>
                  </motion.div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabla de Facturas */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              Facturas
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Gestión de facturación
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleExportCSV}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-500 text-white rounded-xl hover:opacity-90 transition-opacity flex items-center gap-2 font-medium text-sm"
            >
              <Download className="w-4 h-4" />
              CSV
            </button>
            <button
              onClick={handleExportPDF}
              className="px-4 py-2 bg-gradient-to-r from-red-600 to-rose-500 text-white rounded-xl hover:opacity-90 transition-opacity flex items-center gap-2 font-medium text-sm"
            >
              <FileText className="w-4 h-4" />
              PDF
            </button>
          </div>
        </div>

        {/* Búsqueda y filtros */}
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <div className="flex-1 relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por folio, empresa o concepto..."
              className="w-full pl-10 pr-10 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
              >
                <X className="w-4 h-4 text-gray-400" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Estado:</span>
            {(['todos', 'pagada', 'pendiente', 'vencida', 'cancelada'] as const).map((estado) => (
              <button
                key={estado}
                onClick={() => setStatusFilter(estado)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  statusFilter === estado
                    ? `bg-gradient-to-r ${estado !== 'todos' ? statusConfig[estado].gradient : 'from-orange-600 to-amber-500'} text-white shadow-lg`
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {estado === 'todos' ? 'Todos' : statusConfig[estado].label}
              </button>
            ))}
          </div>
        </div>

        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Mostrando <span className="font-semibold text-orange-600">{filteredInvoices.length}</span> de {invoices.length} facturas
        </p>

        {/* Tabla */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  Folio
                </th>
                <th className="text-left py-3 px-4 text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  Empresa
                </th>
                <th className="text-left py-3 px-4 text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  Concepto
                </th>
                <th className="text-left py-3 px-4 text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  Monto
                </th>
                <th className="text-left py-3 px-4 text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  Vencimiento
                </th>
                <th className="text-left py-3 px-4 text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  Estado
                </th>
                <th className="text-left py-3 px-4 text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12">
                    <FileText className="w-12 h-12 text-gray-300 dark:text-gray-700 mx-auto mb-3" />
                    <p className="text-gray-500 dark:text-gray-400">No se encontraron facturas</p>
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((invoice) => {
                  const StatusIcon = statusConfig[invoice.estado].icon;
                  return (
                    <motion.tr
                      key={invoice.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {invoice.folio}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-gray-700 dark:text-gray-300 font-medium">
                          {invoice.empresa}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-gray-600 dark:text-gray-400">
                          {invoice.concepto}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="font-bold text-emerald-600">
                          ${invoice.monto.toLocaleString('es-MX')}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {invoice.fechaVencimiento}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r ${statusConfig[invoice.estado].gradient} text-white`}>
                          <StatusIcon className="w-3.5 h-3.5" />
                          {statusConfig[invoice.estado].label}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setSelectedInvoice(invoice);
                              setShowDetailModal(true);
                            }}
                            className="p-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors group"
                            title="Ver detalles"
                          >
                            <Eye className="w-4 h-4 text-gray-600 dark:text-gray-400 group-hover:text-blue-600" />
                          </button>
                          <button
                            onClick={() => handleSendEmail(invoice)}
                            className="p-2 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition-colors group"
                            title="Enviar email"
                          >
                            <Mail className="w-4 h-4 text-gray-600 dark:text-gray-400 group-hover:text-purple-600" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Detalles */}
      <AnimatePresence>
        {showDetailModal && selectedInvoice && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
              onClick={() => setShowDetailModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-pink-500 p-6 rounded-t-2xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Receipt className="w-6 h-6 text-white" />
                      <h2 className="text-2xl font-bold text-white">
                        Detalles de Factura
                      </h2>
                    </div>
                    <button
                      onClick={() => setShowDetailModal(false)}
                      className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                    >
                      <X className="w-6 h-6 text-white" />
                    </button>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  {/* Folio y Estado */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Folio
                      </p>
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                        {selectedInvoice.folio}
                      </h3>
                    </div>
                    <span className={`px-4 py-2 rounded-full text-sm font-bold bg-gradient-to-r ${statusConfig[selectedInvoice.estado].gradient} text-white`}>
                      {statusConfig[selectedInvoice.estado].label}
                    </span>
                  </div>

                  {/* Información */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                        Empresa
                      </p>
                      <p className="font-bold text-gray-900 dark:text-white text-lg">
                        {selectedInvoice.empresa}
                      </p>
                    </div>

                    <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                        Concepto
                      </p>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {selectedInvoice.concepto}
                      </p>
                    </div>

                    <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-200 dark:border-emerald-800">
                      <p className="text-xs text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-2 font-semibold">
                        Monto Total
                      </p>
                      <p className="font-bold text-emerald-600 text-2xl">
                        ${selectedInvoice.monto.toLocaleString('es-MX')} MXN
                      </p>
                    </div>

                    <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                        Fecha de Emisión
                      </p>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {selectedInvoice.fecha}
                      </p>
                    </div>

                    <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                        Fecha de Vencimiento
                      </p>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {selectedInvoice.fechaVencimiento}
                      </p>
                    </div>

                    {selectedInvoice.metodoPago && (
                      <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                          Método de Pago
                        </p>
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-4 h-4 text-blue-600" />
                          <p className="font-semibold text-gray-900 dark:text-white">
                            {selectedInvoice.metodoPago}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Acciones */}
                  <div className="grid md:grid-cols-3 gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <button
                      onClick={() => handleSendEmail(selectedInvoice)}
                      className="px-4 py-3 bg-gradient-to-r from-blue-600 to-cyan-500 text-white rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2 font-medium"
                    >
                      <Mail className="w-5 h-5" />
                      Enviar Email
                    </button>
                    <button
                      onClick={handleExportPDF}
                      className="px-4 py-3 bg-gradient-to-r from-red-600 to-rose-500 text-white rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2 font-medium"
                    >
                      <Download className="w-5 h-5" />
                      Descargar PDF
                    </button>
                    <button
                      onClick={handlePrint}
                      className="px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2 font-medium"
                    >
                      <Printer className="w-5 h-5" />
                      Imprimir
                    </button>
                  </div>

                  {/* Cambiar Estado */}
                  <div className="space-y-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Cambiar Estado
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {(['pagada', 'pendiente', 'vencida', 'cancelada'] as const).map((estado) => (
                        <button
                          key={estado}
                          onClick={() => {
                            handleChangeStatus(selectedInvoice.id, estado);
                            setShowDetailModal(false);
                          }}
                          disabled={selectedInvoice.estado === estado}
                          className={`px-4 py-2.5 rounded-xl font-medium transition-all ${
                            selectedInvoice.estado === estado
                              ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
                              : `bg-gradient-to-r ${statusConfig[estado].gradient} text-white hover:opacity-90`
                          }`}
                        >
                          {statusConfig[estado].label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.3 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
            className="fixed bottom-8 right-8 z-[100]"
          >
            <div className={`flex items-center gap-3 px-6 py-4 rounded-xl shadow-2xl ${
              toast.type === 'success'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-500'
                : 'bg-gradient-to-r from-red-600 to-rose-500'
            } text-white`}>
              {toast.type === 'success' ? (
                <CheckCircle className="w-6 h-6" />
              ) : (
                <AlertTriangle className="w-6 h-6" />
              )}
              <p className="font-medium">{toast.message}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default FinanzasTab;
