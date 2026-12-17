import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowLeft, Award, Calendar, Building2, User, Download, FileText, Search, Filter, CheckCircle2, AlertCircle, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../../../components/dashboards/shared/LoadingSpinner';
import { fetchCertificates, type NormalizedCertificate } from '../../../services/certificatesApi';

type TipoCertificacion = 'DC-3' | 'DC-4' | 'Constancia' | 'CONOCER';
type StatusCertificacion = 'vigente' | 'por-vencer' | 'vencido';

interface CertificacionDetalle {
  id: string;
  empleado: string;
  curso: string;
  empresa: string;
  tipo: TipoCertificacion;
  fechaEmision: Date;
  fechaEmisionTexto: string;
  fechaVencimiento: Date;
  fechaVencimientoTexto: string;
  status: StatusCertificacion;
  diasParaVencer: number;
  folio: string;
  instructor: string;
  duracion: string;
}

const mapTipoCertificacion = (tipo: string): TipoCertificacion => {
  const normalized = tipo.toLowerCase();
  if (normalized === 'dc-3' || normalized === 'dc3') return 'DC-3';
  if (normalized === 'dc-4' || normalized === 'dc4') return 'DC-4';
  if (normalized === 'conocer') return 'CONOCER';
  return 'Constancia';
};

const ensureDate = (value?: string): Date => {
  if (!value) {
    return new Date();
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return new Date();
  }
  return date;
};

const deriveStatusFromCertificate = (certificate: NormalizedCertificate): {
  status: StatusCertificacion;
  fechaVencimiento: Date;
  diasParaVencer: number;
} => {
  const fechaEmision = ensureDate(certificate.issuedAt);
  const fechaVencimiento = certificate.expiresAt
    ? ensureDate(certificate.expiresAt)
    : new Date(fechaEmision.getTime());

  if (!certificate.expiresAt) {
    fechaVencimiento.setFullYear(fechaVencimiento.getFullYear() + 1);
  }

  const hoy = new Date();
  const diasRestantes = Math.ceil((fechaVencimiento.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
  const normalizedStatus = certificate.status.toLowerCase();

  if (normalizedStatus.includes('vencido') || diasRestantes < 0) {
    return { status: 'vencido', fechaVencimiento, diasParaVencer: 0 };
  }

  if (normalizedStatus.includes('por') || diasRestantes <= 30) {
    return { status: 'por-vencer', fechaVencimiento, diasParaVencer: Math.max(diasRestantes, 0) };
  }

  return { status: 'vigente', fechaVencimiento, diasParaVencer: diasRestantes > 0 ? diasRestantes : 0 };
};

const CertificacionesDetalladasPage: React.FC = () => {
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState('');
  const [tipoFiltro, setTipoFiltro] = useState<TipoCertificacion | 'todos'>('todos');
  const [statusFiltro, setStatusFiltro] = useState<StatusCertificacion | 'todos'>('todos');
  const certificatesQuery = useQuery<NormalizedCertificate[]>({
    queryKey: ['admin', 'certificaciones-detalladas', 'certificates'],
    queryFn: () => fetchCertificates(),
    staleTime: 2 * 60_000,
  });

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat('es-MX', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    [],
  );

  const certificaciones = useMemo<CertificacionDetalle[]>(() => {
    return (certificatesQuery.data ?? []).map((cert) => {
      const tipo = mapTipoCertificacion(cert.tipo);
      const { status, fechaVencimiento, diasParaVencer } = deriveStatusFromCertificate(cert);
      const fechaEmision = ensureDate(cert.issuedAt);

      return {
        id: cert.id,
        empleado: cert.studentName,
        curso: cert.courseName,
        empresa: cert.companyName ?? 'Empresa participante',
        tipo,
        fechaEmision,
        fechaEmisionTexto: dateFormatter.format(fechaEmision),
        fechaVencimiento,
        fechaVencimientoTexto: dateFormatter.format(fechaVencimiento),
        status,
        diasParaVencer,
        folio: cert.folio,
        instructor: cert.instructorName ?? 'Instructor asignado',
        duracion: cert.courseDuration,
      } satisfies CertificacionDetalle;
    });
  }, [certificatesQuery.data, dateFormatter]);

  const certificacionesFiltradas = useMemo(() => {
    return certificaciones.filter(cert => {
      const coincideBusqueda = busqueda === '' || 
        cert.empleado.toLowerCase().includes(busqueda.toLowerCase()) ||
        cert.empresa.toLowerCase().includes(busqueda.toLowerCase()) ||
        cert.curso.toLowerCase().includes(busqueda.toLowerCase());
      
      const coincideTipo = tipoFiltro === 'todos' || cert.tipo === tipoFiltro;
      const coincideStatus = statusFiltro === 'todos' || cert.status === statusFiltro;

      return coincideBusqueda && coincideTipo && coincideStatus;
    });
  }, [certificaciones, busqueda, tipoFiltro, statusFiltro]);

  const stats = useMemo(() => {
    const total = certificaciones.length;
    const vigentes = certificaciones.filter(c => c.status === 'vigente').length;
    const porVencer = certificaciones.filter(c => c.status === 'por-vencer').length;
    const vencidas = certificaciones.filter(c => c.status === 'vencido').length;

    return { total, vigentes, porVencer, vencidas };
  }, [certificaciones]);

  const getStatusBadge = (status: StatusCertificacion) => {
    switch (status) {
      case 'vigente':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-300">
            <CheckCircle2 className="w-3 h-3" />
            Vigente
          </span>
        );
      case 'por-vencer':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
            <AlertCircle className="w-3 h-3" />
            Por vencer
          </span>
        );
      case 'vencido':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700 dark:bg-red-900/30 dark:text-red-300">
            <XCircle className="w-3 h-3" />
            Vencido
          </span>
        );
    }
  };

  const getTipoBadge = (tipo: TipoCertificacion) => {
    const colors: Record<TipoCertificacion, string> = {
      'DC-3': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
      'DC-4': 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
      'CONOCER': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
      'Constancia': 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    };

    const tone = colors[tipo] ?? colors.Constancia;

    return (
      <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${tone}`}>
        <Award className="w-3 h-3" />
        {tipo}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/admin#resumen')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-[#E05A2A] dark:text-gray-400 dark:hover:text-[#E05A2A] transition mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al resumen
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <Award className="w-8 h-8 text-[#E05A2A]" />
              Certificaciones Emitidas
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-2">
              Control de DC-3, DC-4 y constancias con seguimiento de vigencias
            </p>
          </div>
        </div>

        {/* Cards de resumen */}
        <div className="grid gap-6 md:grid-cols-4 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total</p>
              <FileText className="w-5 h-5 text-gray-400" />
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl border border-green-200 bg-white p-6 shadow-sm dark:border-green-800 dark:bg-gray-900"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-green-600 dark:text-green-400">Vigentes</p>
              <CheckCircle2 className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-3xl font-bold text-green-700 dark:text-green-300">{stats.vigentes}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-2xl border border-amber-200 bg-white p-6 shadow-sm dark:border-amber-800 dark:bg-gray-900"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-amber-600 dark:text-amber-400">Por vencer</p>
              <AlertCircle className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-3xl font-bold text-amber-700 dark:text-amber-300">{stats.porVencer}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-2xl border border-red-200 bg-white p-6 shadow-sm dark:border-red-800 dark:bg-gray-900"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-red-600 dark:text-red-400">Vencidas</p>
              <XCircle className="w-5 h-5 text-red-500" />
            </div>
            <p className="text-3xl font-bold text-red-700 dark:text-red-300">{stats.vencidas}</p>
          </motion.div>
        </div>

        {/* Filtros y búsqueda */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 mb-6"
        >
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Búsqueda */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por empleado, empresa o curso..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>

            {/* Filtro por tipo */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                value={tipoFiltro}
                onChange={(e) => setTipoFiltro(e.target.value as TipoCertificacion | 'todos')}
                className="pl-10 pr-8 py-2.5 rounded-xl border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              >
                <option value="todos">Todos los tipos</option>
                <option value="DC-3">DC-3</option>
                <option value="DC-4">DC-4</option>
                <option value="Constancia">Constancia</option>
                <option value="CONOCER">CONOCER</option>
              </select>
            </div>

            {/* Filtro por status */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                value={statusFiltro}
                onChange={(e) => setStatusFiltro(e.target.value as StatusCertificacion | 'todos')}
                className="pl-10 pr-8 py-2.5 rounded-xl border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#E05A2A] dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              >
                <option value="todos">Todos los estados</option>
                <option value="vigente">Vigentes</option>
                <option value="por-vencer">Por vencer</option>
                <option value="vencido">Vencidas</option>
              </select>
            </div>

            {/* Botón exportar */}
            <button className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E05A2A] to-amber-500 px-6 py-2.5 text-sm font-semibold text-white hover:from-[#cf4d21] hover:to-amber-600 transition shadow-lg">
              <Download className="w-4 h-4" />
              Exportar
            </button>
          </div>
        </motion.div>

        {/* Tabla de certificaciones */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 overflow-hidden"
        >
          {certificatesQuery.isLoading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner />
            </div>
          ) : certificatesQuery.error ? (
            <div className="p-6 text-sm text-red-600 dark:text-red-300">
              <p className="font-semibold mb-1">No pudimos cargar las certificaciones.</p>
              <p>
                {certificatesQuery.error instanceof Error
                  ? certificatesQuery.error.message
                  : 'Intenta recargar la página.'}
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                        Folio
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                        Empleado
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                        Curso
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                        Empresa
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                        Tipo
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                        Emisión
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                        Vencimiento
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                    {certificacionesFiltradas.map((cert, index) => (
                      <motion.tr
                        key={cert.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.02 }}
                        className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm font-mono text-gray-900 dark:text-white">{cert.folio}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-gray-400" />
                            <span className="text-sm font-medium text-gray-900 dark:text-white">{cert.empleado}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-600 dark:text-gray-300">{cert.curso}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600 dark:text-gray-300">{cert.empresa}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">{getTipoBadge(cert.tipo)}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600 dark:text-gray-300">{cert.fechaEmisionTexto}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600 dark:text-gray-300">{cert.fechaVencimientoTexto}</span>
                          </div>
                          {cert.status === 'por-vencer' && (
                            <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                              {cert.diasParaVencer} días restantes
                            </p>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(cert.status)}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button className="inline-flex items-center gap-2 rounded-lg bg-[#E05A2A]/10 px-3 py-1.5 text-xs font-semibold text-[#E05A2A] hover:bg-[#E05A2A] hover:text-white transition dark:bg-[#E05A2A]/20">
                            <Download className="w-3 h-3" />
                            Descargar
                          </button>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {certificacionesFiltradas.length === 0 && (
                <div className="text-center py-12">
                  <Award className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">No se encontraron certificaciones</p>
                </div>
              )}
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default CertificacionesDetalladasPage;
