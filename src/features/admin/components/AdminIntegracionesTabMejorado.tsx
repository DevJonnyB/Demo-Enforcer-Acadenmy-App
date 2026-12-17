// ================================================
// ENFORCER ACADEMY - AdminIntegracionesTabMejorado.tsx
// Gestión completa de integraciones, APIs y webhooks
// Diseño responsivo y monitoreo en tiempo real
// ================================================

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plug,
  Key,
  Webhook,
  Activity,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Plus,
  Search,
  X,
  Eye,
  Edit,
  Trash2,
  Copy,
  RefreshCw,
  Settings,
  Database,
  Mail,
  Cloud,
  CreditCard,
  FileText,
  Clock,
  TrendingUp,
  Download,
  Shield,
  BellRing,
  Send,
  AlertCircle,
  Loader2,
} from 'lucide-react';

// ====================================================================
// INTERFACES
// ====================================================================

interface ApiKey {
  id: number;
  nombre: string;
  key: string;
  servicio: string;
  permisos: string[];
  estado: 'activa' | 'inactiva' | 'expirada';
  ultimoUso: string;
  createdAt: string;
  expiraEn: string;
  callsHoy: number;
  limite: number;
}

interface Webhook {
  id: number;
  nombre: string;
  url: string;
  eventos: string[];
  estado: 'activo' | 'inactivo' | 'error';
  ultimaEjecucion: string;
  exitosas: number;
  fallidas: number;
  tiempoRespuesta: number;
}

interface ServicioExterno {
  id: number;
  nombre: string;
  tipo: 'database' | 'email' | 'storage' | 'payment' | 'analytics';
  proveedor: string;
  estado: 'conectado' | 'desconectado' | 'error';
  ultimaSincronizacion: string;
  version: string;
  health: number;
}

interface LogIntegracion {
  id: number;
  servicio: string;
  tipo: 'api' | 'webhook' | 'sync';
  accion: string;
  estado: 'success' | 'error' | 'warning';
  timestamp: string;
  duracion: number;
  mensaje: string;
}

interface IntegrationSettings {
  autoRotateKeys: boolean;
  notifySlack: boolean;
  notifyEmail: boolean;
  sandboxMode: boolean;
  primaryEmail: string;
  slackChannel: string;
  dailyLimit: number;
}

// ====================================================================
// DATOS MOCK
// ====================================================================

const API_KEYS_MOCK: ApiKey[] = [
  {
    id: 1,
    nombre: 'Production API',
    key: 'ea_prod_a8b7c6d5e4f3g2h1',
    servicio: 'REST API',
    permisos: ['read', 'write', 'delete'],
    estado: 'activa',
    ultimoUso: '2025-10-18 14:32',
    createdAt: '2025-01-15',
    expiraEn: '2026-01-15',
    callsHoy: 2847,
    limite: 10000,
  },
  {
    id: 2,
    nombre: 'Mobile App Key',
    key: 'ea_mobile_x9y8z7w6v5u4t3s2',
    servicio: 'Mobile SDK',
    permisos: ['read', 'write'],
    estado: 'activa',
    ultimoUso: '2025-10-18 13:15',
    createdAt: '2025-03-01',
    expiraEn: '2026-03-01',
    callsHoy: 1523,
    limite: 5000,
  },
  {
    id: 3,
    nombre: 'Analytics Integration',
    key: 'ea_analytics_m4n3o2p1q0r9',
    servicio: 'Analytics API',
    permisos: ['read'],
    estado: 'activa',
    ultimoUso: '2025-10-18 14:00',
    createdAt: '2025-05-10',
    expiraEn: '2026-05-10',
    callsHoy: 456,
    limite: 2000,
  },
  {
    id: 4,
    nombre: 'Dev Testing',
    key: 'ea_dev_k8j7i6h5g4f3e2d1',
    servicio: 'Development',
    permisos: ['read'],
    estado: 'inactiva',
    ultimoUso: '2025-10-10 09:20',
    createdAt: '2025-02-01',
    expiraEn: '2026-02-01',
    callsHoy: 0,
    limite: 1000,
  },
];

const WEBHOOKS_MOCK: Webhook[] = [
  {
    id: 1,
    nombre: 'Nuevo Estudiante Registrado',
    url: 'https://api.enforceracademy.com/webhooks/new-student',
    eventos: ['student.created', 'student.verified'],
    estado: 'activo',
    ultimaEjecucion: '2025-10-18 14:25',
    exitosas: 1247,
    fallidas: 3,
    tiempoRespuesta: 234,
  },
  {
    id: 2,
    nombre: 'Curso Completado',
    url: 'https://api.enforceracademy.com/webhooks/course-completed',
    eventos: ['course.completed', 'certificate.issued'],
    estado: 'activo',
    ultimaEjecucion: '2025-10-18 13:45',
    exitosas: 892,
    fallidas: 1,
    tiempoRespuesta: 189,
  },
  {
    id: 3,
    nombre: 'Pago Procesado',
    url: 'https://api.enforceracademy.com/webhooks/payment',
    eventos: ['payment.success', 'payment.failed'],
    estado: 'activo',
    ultimaEjecucion: '2025-10-18 14:10',
    exitosas: 567,
    fallidas: 12,
    tiempoRespuesta: 412,
  },
  {
    id: 4,
    nombre: 'Notificaciones Email',
    url: 'https://api.enforceracademy.com/webhooks/email',
    eventos: ['email.sent', 'email.bounced'],
    estado: 'error',
    ultimaEjecucion: '2025-10-18 12:00',
    exitosas: 234,
    fallidas: 45,
    tiempoRespuesta: 1250,
  },
];

const SERVICIOS_EXTERNOS_MOCK: ServicioExterno[] = [
  {
    id: 1,
    nombre: 'Mongo',
    tipo: 'database',
    proveedor: 'Mongo Inc.',
    estado: 'conectado',
    ultimaSincronizacion: '2025-10-18 14:30',
    version: '2.38.0',
    health: 98,
  },
  {
    id: 2,
    nombre: 'SendGrid',
    tipo: 'email',
    proveedor: 'Twilio SendGrid',
    estado: 'conectado',
    ultimaSincronizacion: '2025-10-18 14:25',
    version: '7.7.0',
    health: 95,
  },
  {
    id: 3,
    nombre: 'AWS S3',
    tipo: 'storage',
    proveedor: 'Amazon Web Services',
    estado: 'conectado',
    ultimaSincronizacion: '2025-10-18 14:28',
    version: '3.0.2',
    health: 99,
  },
  {
    id: 4,
    nombre: 'Stripe',
    tipo: 'payment',
    proveedor: 'Stripe Inc.',
    estado: 'conectado',
    ultimaSincronizacion: '2025-10-18 14:20',
    version: '12.0.0',
    health: 100,
  },
  {
    id: 5,
    nombre: 'Google Analytics',
    tipo: 'analytics',
    proveedor: 'Google LLC',
    estado: 'error',
    ultimaSincronizacion: '2025-10-18 10:00',
    version: '4.0.0',
    health: 45,
  },
];

const LOGS_MOCK: LogIntegracion[] = [
  {
    id: 1,
    servicio: 'Stripe API',
    tipo: 'api',
    accion: 'Procesamiento de pago',
    estado: 'success',
    timestamp: '2025-10-18 14:32:15',
    duracion: 234,
    mensaje: 'Pago procesado exitosamente - $3,500 MXN',
  },
  {
    id: 2,
    servicio: 'SendGrid Webhook',
    tipo: 'webhook',
    accion: 'Email enviado',
    estado: 'success',
    timestamp: '2025-10-18 14:28:42',
    duracion: 189,
    mensaje: 'Email de bienvenida enviado a nuevo estudiante',
  },
  {
    id: 3,
    servicio: 'Mongo Sync',
    tipo: 'sync',
    accion: 'Sincronización de datos',
    estado: 'success',
    timestamp: '2025-10-18 14:25:00',
    duracion: 1234,
    mensaje: 'Sincronización completada - 147 registros actualizados',
  },
  {
    id: 4,
    servicio: 'Google Analytics',
    tipo: 'api',
    accion: 'Obtener métricas',
    estado: 'error',
    timestamp: '2025-10-18 14:20:30',
    duracion: 5000,
    mensaje: 'Timeout - No se pudo conectar con el servicio',
  },
  {
    id: 5,
    servicio: 'AWS S3',
    tipo: 'api',
    accion: 'Upload de archivo',
    estado: 'success',
    timestamp: '2025-10-18 14:15:20',
    duracion: 456,
    mensaje: 'Imagen de curso subida - certificate_1234.pdf',
  },
];

// ====================================================================
// COMPONENTE PRINCIPAL
// ====================================================================

export const AdminIntegracionesTabMejorado: React.FC = () => {
  const [activeView, setActiveView] = useState<'apis' | 'webhooks' | 'servicios' | 'logs'>('apis');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEstado, setSelectedEstado] = useState('todos');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [settings, setSettings] = useState<IntegrationSettings>({
    autoRotateKeys: true,
    notifySlack: true,
    notifyEmail: true,
    sandboxMode: false,
    primaryEmail: 'devops@enforceracademy.com',
    slackChannel: '#devops-alertas',
    dailyLimit: 12000,
  });
  const [webhookStatus, setWebhookStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [isTestingWebhook, setIsTestingWebhook] = useState(false);

  // Filtrado de APIs
  const filteredApis = useMemo(() => {
    return API_KEYS_MOCK.filter((api) => {
      const matchSearch =
        searchQuery === '' ||
        api.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        api.servicio.toLowerCase().includes(searchQuery.toLowerCase());

      const matchEstado = selectedEstado === 'todos' || api.estado === selectedEstado;

      return matchSearch && matchEstado;
    });
  }, [searchQuery, selectedEstado]);

  const toggleSetting = (
    key: 'autoRotateKeys' | 'notifySlack' | 'notifyEmail' | 'sandboxMode'
  ) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const updateStringSetting = (key: 'primaryEmail' | 'slackChannel', value: string) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const updateDailyLimit = (value: number) => {
    setSettings((prev) => ({
      ...prev,
      dailyLimit: Number.isFinite(value) ? Math.max(1000, value) : prev.dailyLimit,
    }));
  };

  const handleTestWebhook = () => {
    if (isTestingWebhook) {
      return;
    }

    setIsTestingWebhook(true);
    setWebhookStatus('idle');

    setTimeout(() => {
      if (settings.notifySlack && settings.slackChannel.trim() === '') {
        setWebhookStatus('error');
      } else {
        setWebhookStatus('success');
      }
      setIsTestingWebhook(false);
    }, 1200);
  };

  // Filtrado de Webhooks
  const filteredWebhooks = useMemo(() => {
    return WEBHOOKS_MOCK.filter((wh) => {
      const matchSearch =
        searchQuery === '' ||
        wh.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        wh.url.toLowerCase().includes(searchQuery.toLowerCase());

      const matchEstado = selectedEstado === 'todos' || wh.estado === selectedEstado;

      return matchSearch && matchEstado;
    });
  }, [searchQuery, selectedEstado]);

  // Filtrado de Servicios
  const filteredServicios = useMemo(() => {
    return SERVICIOS_EXTERNOS_MOCK.filter((srv) => {
      const matchSearch =
        searchQuery === '' ||
        srv.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        srv.proveedor.toLowerCase().includes(searchQuery.toLowerCase());

      const matchEstado = selectedEstado === 'todos' || srv.estado === selectedEstado;

      return matchSearch && matchEstado;
    });
  }, [searchQuery, selectedEstado]);

  // Estadísticas
  const stats = useMemo(() => {
    const apisActivas = API_KEYS_MOCK.filter((a) => a.estado === 'activa').length;
    const totalCalls = API_KEYS_MOCK.reduce((sum, a) => sum + a.callsHoy, 0);
    const webhooksActivos = WEBHOOKS_MOCK.filter((w) => w.estado === 'activo').length;
    const serviciosConectados = SERVICIOS_EXTERNOS_MOCK.filter(
      (s) => s.estado === 'conectado'
    ).length;
    const healthPromedio =
      SERVICIOS_EXTERNOS_MOCK.reduce((sum, s) => sum + s.health, 0) /
      SERVICIOS_EXTERNOS_MOCK.length;

    return {
      apisActivas,
      totalCalls,
      webhooksActivos,
      serviciosConectados,
      healthPromedio,
    };
  }, []);

  const rateLimitUsage = useMemo(() => {
    if (settings.dailyLimit <= 0) {
      return 0;
    }
    return (stats.totalCalls / settings.dailyLimit) * 100;
  }, [settings.dailyLimit, stats.totalCalls]);

  const rateLimitStatus = useMemo(() => {
    if (rateLimitUsage >= 95) {
      return {
        color: 'text-red-600 dark:text-red-400',
        label: 'Crítico',
      };
    }
    if (rateLimitUsage >= 80) {
      return {
        color: 'text-yellow-600 dark:text-yellow-400',
        label: 'Alerta',
      };
    }
    return {
      color: 'text-green-600 dark:text-green-400',
      label: 'Óptimo',
    };
  }, [rateLimitUsage]);

  const showSlackAlert = settings.notifySlack && settings.slackChannel.trim() === '';
  const showEmailAlert = settings.notifyEmail && !settings.primaryEmail.includes('@');

  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case 'activa':
      case 'activo':
      case 'conectado':
        return {
          bg: 'bg-green-100 dark:bg-green-900/30',
          text: 'text-green-700 dark:text-green-400',
          icon: CheckCircle,
        };
      case 'inactiva':
      case 'inactivo':
      case 'desconectado':
        return {
          bg: 'bg-gray-100 dark:bg-gray-700',
          text: 'text-gray-700 dark:text-gray-400',
          icon: XCircle,
        };
      case 'error':
      case 'expirada':
        return {
          bg: 'bg-red-100 dark:bg-red-900/30',
          text: 'text-red-700 dark:text-red-400',
          icon: AlertTriangle,
        };
      default:
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-700',
          icon: Activity,
        };
    }
  };

  const getLogBadge = (estado: string) => {
    switch (estado) {
      case 'success':
        return {
          bg: 'bg-green-100 dark:bg-green-900/30',
          text: 'text-green-700 dark:text-green-400',
          icon: CheckCircle,
        };
      case 'error':
        return {
          bg: 'bg-red-100 dark:bg-red-900/30',
          text: 'text-red-700 dark:text-red-400',
          icon: XCircle,
        };
      case 'warning':
        return {
          bg: 'bg-yellow-100 dark:bg-yellow-900/30',
          text: 'text-yellow-700 dark:text-yellow-400',
          icon: AlertTriangle,
        };
      default:
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-700',
          icon: Activity,
        };
    }
  };

  const getTipoIcon = (tipo: string) => {
    switch (tipo) {
      case 'database':
        return <Database className="w-5 h-5" />;
      case 'email':
        return <Mail className="w-5 h-5" />;
      case 'storage':
        return <Cloud className="w-5 h-5" />;
      case 'payment':
        return <CreditCard className="w-5 h-5" />;
      case 'analytics':
        return <TrendingUp className="w-5 h-5" />;
      default:
        return <Activity className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2 sm:gap-3">
            <Plug className="w-7 h-7 sm:w-8 sm:h-8 text-[#E05A2A]" />
            Integraciones
          </h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1">
            APIs, webhooks, servicios externos y monitoreo
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-4 sm:px-6 py-2.5 sm:py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:shadow-lg transition flex items-center justify-center gap-2"
          >
            <Download className="w-5 h-5" />
            <span className="hidden sm:inline">Exportar Logs</span>
            <span className="sm:hidden">Exportar</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowCreateModal(true)}
            className="px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] text-white rounded-xl font-bold hover:shadow-lg transition flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Nueva Integración</span>
            <span className="sm:hidden">Nueva</span>
          </motion.button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 dark:from-blue-500/20 dark:to-blue-600/10 rounded-xl p-4 sm:p-6 border border-blue-200 dark:border-blue-800"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <Key className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-blue-600 dark:text-blue-400">
              {stats.apisActivas}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
            APIs Activas
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
            {API_KEYS_MOCK.length} totales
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
              <Activity className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-purple-600 dark:text-purple-400">
              {(stats.totalCalls / 1000).toFixed(1)}K
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
            API Calls Hoy
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Requests procesados</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-green-500/10 to-green-600/5 dark:from-green-500/20 dark:to-green-600/10 rounded-xl p-4 sm:p-6 border border-green-200 dark:border-green-800"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
              <Webhook className="w-5 h-5 sm:w-6 sm:h-6 text-green-600 dark:text-green-400" />
            </div>
            <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-green-600 dark:text-green-400">
              {stats.webhooksActivos}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
            Webhooks
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
            {WEBHOOKS_MOCK.length} configurados
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 dark:from-orange-500/20 dark:to-orange-600/10 rounded-xl p-4 sm:p-6 border border-orange-200 dark:border-orange-800"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600 dark:text-orange-400" />
            </div>
            <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-orange-600 dark:text-orange-400">
              {stats.healthPromedio.toFixed(0)}%
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
            Health Score
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Estado de servicios</p>
        </motion.div>
      </div>

          {/* Configuración Avanzada */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="xl:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 p-4 sm:p-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <Shield className="w-5 h-5 text-[#E05A2A]" />
                    Política de Acceso
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Controla límites de consumo y refuerza la rotación de credenciales.
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${rateLimitStatus.color} bg-gray-100 dark:bg-gray-700/60 w-fit`}>
                  {rateLimitStatus.label}
                </span>
              </div>

              {rateLimitUsage >= 80 && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-3 px-4 py-3 mb-4 rounded-xl bg-yellow-100 dark:bg-yellow-900/30"
                >
                  <AlertTriangle className="w-5 h-5 text-yellow-700 dark:text-yellow-400 mt-0.5" />
                  <div className="text-sm text-yellow-800 dark:text-yellow-200 text-left">
                    <p className="font-semibold">Uso elevado detectado</p>
                    <p>
                      Las API keys consumen {rateLimitUsage.toFixed(1)}% del límite diario. Considera ampliar
                      el límite o habilitar rotación automática.
                    </p>
                  </div>
                </motion.div>
              )}

              <div className="space-y-5">
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">
                    <span>Uso diario estimado</span>
                    <span className={`text-sm ${rateLimitStatus.color}`}>
                      {Math.min(rateLimitUsage, 999).toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-[#E05A2A] to-[#d14a20] transition-all"
                      style={{ width: `${Math.min(rateLimitUsage, 100)}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    {stats.totalCalls.toLocaleString()} requests realizados hoy con un límite de{' '}
                    {settings.dailyLimit.toLocaleString()} solicitudes.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <label className="flex flex-col gap-1 text-sm text-gray-700 dark:text-gray-300">
                      Límite diario de requests
                      <input
                        type="number"
                        min={1000}
                        value={settings.dailyLimit}
                        onChange={(e) => updateDailyLimit(Number(e.target.value))}
                        className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent"
                      />
                    </label>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">
                          Rotación automática de keys
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Regenera credenciales cada 30 días y revoca las caducadas.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSetting('autoRotateKeys')}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                          settings.autoRotateKeys
                            ? 'bg-[#E05A2A]'
                            : 'bg-gray-300 dark:bg-gray-600'
                        }`}
                        aria-pressed={settings.autoRotateKeys}
                      >
                        <span
                          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                            settings.autoRotateKeys ? 'translate-x-5' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">Modo sandbox</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Redirige las peticiones sensibles a entornos controlados.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSetting('sandboxMode')}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                          settings.sandboxMode
                            ? 'bg-[#E05A2A]'
                            : 'bg-gray-300 dark:bg-gray-600'
                        }`}
                        aria-pressed={settings.sandboxMode}
                      >
                        <span
                          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                            settings.sandboxMode ? 'translate-x-5' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 p-4 sm:p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <BellRing className="w-5 h-5 text-[#E05A2A]" />
                    Alertas y Notificaciones
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Define canales de aviso para incidencias y caídas de servicios.
                  </p>
                </div>
              </div>

              {(showSlackAlert || showEmailAlert) && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-3 px-4 py-3 rounded-xl bg-red-100 dark:bg-red-900/30"
                >
                  <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5" />
                  <div className="text-sm text-red-700 dark:text-red-200 text-left">
                    <p className="font-semibold">Completa la configuración</p>
                    <ul className="list-disc ml-4">
                      {showEmailAlert && <li>Especifica un correo válido para notificaciones críticas.</li>}
                      {showSlackAlert && <li>Define el canal o webhook de Slack para recibir alertas.</li>}
                    </ul>
                  </div>
                </motion.div>
              )}

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      Notificar por correo
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Envia reportes diarios y alertas críticas.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSetting('notifyEmail')}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                      settings.notifyEmail ? 'bg-[#E05A2A]' : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                    aria-pressed={settings.notifyEmail}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                        settings.notifyEmail ? 'translate-x-5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <label className="flex flex-col gap-1 text-sm text-gray-700 dark:text-gray-300">
                  Correo responsable
                  <input
                    type="email"
                    value={settings.primaryEmail}
                    onChange={(e) => updateStringSetting('primaryEmail', e.target.value)}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent"
                    placeholder="operaciones@enforceracademy.com"
                  />
                </label>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      Alertas en Slack
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Comparte incidentes técnicos en tiempo real.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSetting('notifySlack')}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                      settings.notifySlack ? 'bg-[#E05A2A]' : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                    aria-pressed={settings.notifySlack}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                        settings.notifySlack ? 'translate-x-5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <label className="flex flex-col gap-1 text-sm text-gray-700 dark:text-gray-300">
                  Canal o webhook de Slack
                  <input
                    type="text"
                    value={settings.slackChannel}
                    onChange={(e) => updateStringSetting('slackChannel', e.target.value)}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent"
                    placeholder="#devops-alertas"
                  />
                </label>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={handleTestWebhook}
                  className="w-full px-4 py-2.5 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] text-white rounded-xl font-semibold flex items-center justify-center gap-2"
                >
                  {isTestingWebhook ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  {isTestingWebhook ? 'Probando...' : 'Probar canal Slack'}
                </motion.button>

                {webhookStatus === 'success' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-start gap-3 px-4 py-3 rounded-xl bg-green-100 dark:bg-green-900/30"
                  >
                    <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5" />
                    <div className="text-sm text-green-700 dark:text-green-200 text-left">
                      <p className="font-semibold">Webhook validado</p>
                      <p>Recibimos confirmación del canal configurado. No se detectaron errores.</p>
                    </div>
                  </motion.div>
                )}

                {webhookStatus === 'error' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-start gap-3 px-4 py-3 rounded-xl bg-red-100 dark:bg-red-900/30"
                  >
                    <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5" />
                    <div className="text-sm text-red-700 dark:text-red-200 text-left">
                      <p className="font-semibold">No pudimos enviar el aviso</p>
                      <p>Verifica el canal o webhook de Slack e inténtalo nuevamente.</p>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </div>

      {/* View Tabs */}
      <div className="flex gap-2 overflow-x-auto">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveView('apis')}
          className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-semibold transition whitespace-nowrap ${
            activeView === 'apis'
              ? 'bg-[#E05A2A] text-white'
              : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600'
          }`}
        >
          <span className="flex items-center gap-2">
            <Key className="w-5 h-5" />
            <span>API Keys</span>
          </span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveView('webhooks')}
          className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-semibold transition whitespace-nowrap ${
            activeView === 'webhooks'
              ? 'bg-[#E05A2A] text-white'
              : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600'
          }`}
        >
          <span className="flex items-center gap-2">
            <Webhook className="w-5 h-5" />
            <span>Webhooks</span>
          </span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveView('servicios')}
          className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-semibold transition whitespace-nowrap ${
            activeView === 'servicios'
              ? 'bg-[#E05A2A] text-white'
              : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600'
          }`}
        >
          <span className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            <span className="hidden sm:inline">Servicios</span>
            <span className="sm:hidden">Srv</span>
          </span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveView('logs')}
          className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-semibold transition whitespace-nowrap ${
            activeView === 'logs'
              ? 'bg-[#E05A2A] text-white'
              : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600'
          }`}
        >
          <span className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            <span>Logs</span>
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
                placeholder="Buscar integraciones..."
                className="w-full pl-10 pr-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition text-sm sm:text-base"
              />
            </div>
          </div>

          {activeView !== 'logs' && (
            <div className="w-full sm:w-auto">
              <select
                value={selectedEstado}
                onChange={(e) => setSelectedEstado(e.target.value)}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition appearance-none text-sm sm:text-base"
              >
                <option value="todos">Todos los estados</option>
                {activeView === 'apis' && (
                  <>
                    <option value="activa">Activas</option>
                    <option value="inactiva">Inactivas</option>
                    <option value="expirada">Expiradas</option>
                  </>
                )}
                {activeView === 'webhooks' && (
                  <>
                    <option value="activo">Activos</option>
                    <option value="inactivo">Inactivos</option>
                    <option value="error">Con Error</option>
                  </>
                )}
                {activeView === 'servicios' && (
                  <>
                    <option value="conectado">Conectados</option>
                    <option value="desconectado">Desconectados</option>
                    <option value="error">Con Error</option>
                  </>
                )}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* API Keys View */}
      {activeView === 'apis' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {filteredApis.map((api, index) => {
            const estadoBadge = getEstadoBadge(api.estado);
            const usagePercent = (api.callsHoy / api.limite) * 100;

            return (
              <motion.div
                key={api.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 p-4 sm:p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-gray-900 dark:text-white text-sm mb-1">
                      {api.nombre}
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{api.servicio}</p>
                  </div>
                  <span
                    className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold ${estadoBadge.bg} ${estadoBadge.text}`}
                  >
                    <estadoBadge.icon className="w-3 h-3" />
                    {api.estado}
                  </span>
                </div>

                <div className="bg-gray-900 dark:bg-gray-700 rounded-lg p-3 mb-4">
                  <div className="flex items-center justify-between">
                    <code className="text-xs text-green-400 font-mono">{api.key}</code>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className="p-1 rounded bg-gray-800 hover:bg-gray-700 transition"
                      title="Copiar Key"
                    >
                      <Copy className="w-4 h-4 text-gray-400" />
                    </motion.button>
                  </div>
                </div>

                <div className="space-y-3 mb-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-gray-600 dark:text-gray-400">
                        Uso diario
                      </span>
                      <span className="text-xs font-semibold text-gray-900 dark:text-white">
                        {api.callsHoy} / {api.limite}
                      </span>
                    </div>
                    <div className="bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          usagePercent > 80
                            ? 'bg-red-500'
                            : usagePercent > 60
                            ? 'bg-yellow-500'
                            : 'bg-green-500'
                        }`}
                        style={{ width: `${Math.min(usagePercent, 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">Último uso</p>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {api.ultimoUso}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">Expira</p>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {api.expiraEn}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="px-3 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-semibold flex items-center justify-center gap-1"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Rotar
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="px-3 py-2 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-lg text-xs font-semibold flex items-center justify-center gap-1"
                  >
                    <Edit className="w-4 h-4" />
                    Editar
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="px-3 py-2 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg text-xs font-semibold flex items-center justify-center gap-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Webhooks View */}
      {activeView === 'webhooks' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {filteredWebhooks.map((webhook, index) => {
            const estadoBadge = getEstadoBadge(webhook.estado);
            const successRate =
              (webhook.exitosas / (webhook.exitosas + webhook.fallidas)) * 100;

            return (
              <motion.div
                key={webhook.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 p-4 sm:p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-gray-900 dark:text-white text-sm mb-1">
                      {webhook.nombre}
                    </h4>
                    <code className="text-xs text-gray-500 dark:text-gray-400 break-all">
                      {webhook.url}
                    </code>
                  </div>
                  <span
                    className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold ${estadoBadge.bg} ${estadoBadge.text} ml-2`}
                  >
                    <estadoBadge.icon className="w-3 h-3" />
                    {webhook.estado}
                  </span>
                </div>

                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 mb-4">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">Eventos:</p>
                  <div className="flex flex-wrap gap-1">
                    {webhook.eventos.map((evento, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-xs font-semibold"
                      >
                        {evento}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-2">
                    <p className="text-xs text-gray-600 dark:text-gray-400">Exitosas</p>
                    <p className="text-lg font-bold text-green-600 dark:text-green-400">
                      {webhook.exitosas}
                    </p>
                  </div>

                  <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-2">
                    <p className="text-xs text-gray-600 dark:text-gray-400">Fallidas</p>
                    <p className="text-lg font-bold text-red-600 dark:text-red-400">
                      {webhook.fallidas}
                    </p>
                  </div>

                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-2">
                    <p className="text-xs text-gray-600 dark:text-gray-400">T. Resp.</p>
                    <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
                      {webhook.tiempoRespuesta}ms
                    </p>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-gray-600 dark:text-gray-400">Tasa de éxito</span>
                    <span className="text-xs font-semibold text-gray-900 dark:text-white">
                      {successRate.toFixed(1)}%
                    </span>
                  </div>
                  <div className="bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        successRate > 95
                          ? 'bg-green-500'
                          : successRate > 80
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                      }`}
                      style={{ width: `${successRate}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="px-3 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-semibold flex items-center justify-center gap-1"
                  >
                    <Eye className="w-4 h-4" />
                    Ver
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="px-3 py-2 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-lg text-xs font-semibold flex items-center justify-center gap-1"
                  >
                    <Edit className="w-4 h-4" />
                    Editar
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="px-3 py-2 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg text-xs font-semibold flex items-center justify-center gap-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Servicios Externos View */}
      {activeView === 'servicios' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredServicios.map((servicio, index) => {
            const estadoBadge = getEstadoBadge(servicio.estado);

            return (
              <motion.div
                key={servicio.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 p-4 sm:p-6"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#E05A2A] to-[#d14a20] rounded-xl flex items-center justify-center text-white">
                    {getTipoIcon(servicio.tipo)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-gray-900 dark:text-white text-sm">
                      {servicio.nombre}
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {servicio.proveedor}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600 dark:text-gray-400">Estado</span>
                    <span
                      className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold ${estadoBadge.bg} ${estadoBadge.text}`}
                    >
                      <estadoBadge.icon className="w-3 h-3" />
                      {servicio.estado}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600 dark:text-gray-400">Health</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            servicio.health > 80
                              ? 'bg-green-500'
                              : servicio.health > 50
                              ? 'bg-yellow-500'
                              : 'bg-red-500'
                          }`}
                          style={{ width: `${servicio.health}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-gray-900 dark:text-white">
                        {servicio.health}%
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600 dark:text-gray-400">Versión</span>
                    <span className="text-xs font-semibold text-gray-900 dark:text-white">
                      v{servicio.version}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600 dark:text-gray-400">Última sync</span>
                    <span className="text-xs font-semibold text-gray-900 dark:text-white">
                      {servicio.ultimaSincronizacion.split(' ')[1]}
                    </span>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full px-4 py-2 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] text-white rounded-lg font-semibold flex items-center justify-center gap-2"
                >
                  <Settings className="w-4 h-4" />
                  Configurar
                </motion.button>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Logs View */}
      {activeView === 'logs' && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Timestamp
                  </th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Servicio
                  </th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Tipo
                  </th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Acción
                  </th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Estado
                  </th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Duración
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {LOGS_MOCK.map((log) => {
                  const estadoBadge = getLogBadge(log.estado);

                  return (
                    <tr
                      key={log.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition"
                    >
                      <td className="px-4 sm:px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span className="text-xs text-gray-900 dark:text-white font-mono">
                            {log.timestamp}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 sm:px-6 py-4">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">
                          {log.servicio}
                        </p>
                      </td>

                      <td className="px-4 sm:px-6 py-4">
                        <span className="inline-flex px-2 py-1 rounded-full text-xs font-semibold bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 uppercase">
                          {log.tipo}
                        </span>
                      </td>

                      <td className="px-4 sm:px-6 py-4">
                        <p className="text-sm text-gray-900 dark:text-white">{log.accion}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {log.mensaje}
                        </p>
                      </td>

                      <td className="px-4 sm:px-6 py-4">
                        <span
                          className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold ${estadoBadge.bg} ${estadoBadge.text} w-fit`}
                        >
                          <estadoBadge.icon className="w-3 h-3" />
                          {log.estado}
                        </span>
                      </td>

                      <td className="px-4 sm:px-6 py-4">
                        <span
                          className={`text-sm font-semibold ${
                            log.duracion > 2000
                              ? 'text-red-600 dark:text-red-400'
                              : log.duracion > 500
                              ? 'text-yellow-600 dark:text-yellow-400'
                              : 'text-green-600 dark:text-green-400'
                          }`}
                        >
                          {log.duracion}ms
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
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
                <h3 className="text-2xl font-bold text-white">Nueva Integración</h3>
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
                <Plug className="w-16 h-16 text-[#E05A2A] mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">
                  Formulario de integración próximamente...
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminIntegracionesTabMejorado;
