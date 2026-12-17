// ================================================
// ENFORCER ACADEMY - AdminSoporteTabMejorado.tsx
// Sistema completo de soporte y atención al cliente
// Tickets, chat, knowledge base y métricas
// ================================================

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Headphones,
  MessageSquare,
  FileQuestion,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  Plus,
  Search,
  X,
  Eye,
  Send,
  Paperclip,
  Award,
  Download,
  Star,
} from 'lucide-react';

// ====================================================================
// INTERFACES
// ====================================================================

interface Ticket {
  id: number;
  numero: string;
  titulo: string;
  descripcion: string;
  usuario: string;
  email: string;
  categoria: 'tecnico' | 'facturacion' | 'cursos' | 'certificados' | 'general';
  prioridad: 'baja' | 'media' | 'alta' | 'urgente';
  estado: 'nuevo' | 'en-progreso' | 'en-espera' | 'resuelto' | 'cerrado';
  agenteAsignado: string | null;
  fechaCreacion: string;
  fechaActualizacion: string;
  tiempoRespuesta: number; // minutos
  satisfaccion: number | null; // 1-5
}

interface Conversacion {
  id: number;
  usuario: string;
  avatar: string;
  ultimoMensaje: string;
  timestamp: string;
  noLeidos: number;
  estado: 'activa' | 'archivada';
}

interface Articulo {
  id: number;
  titulo: string;
  categoria: string;
  vistas: number;
  utilidad: number; // percentage
  fechaPublicacion: string;
  autor: string;
}

// ====================================================================
// DATOS MOCK
// ====================================================================

const TICKETS_MOCK: Ticket[] = [
  {
    id: 1,
    numero: 'TK-2025-001',
    titulo: 'No puedo acceder a mi curso de Geología',
    descripcion:
      'Al intentar abrir el curso me aparece un error 403. Ya intenté cerrar sesión y volver a entrar.',
    usuario: 'Carlos Méndez',
    email: 'carlos.mendez@petrolera.com',
    categoria: 'tecnico',
    prioridad: 'alta',
    estado: 'en-progreso',
    agenteAsignado: 'Ana Rodríguez',
    fechaCreacion: '2025-10-19 09:30',
    fechaActualizacion: '2025-10-19 10:15',
    tiempoRespuesta: 25,
    satisfaccion: null,
  },
  {
    id: 2,
    numero: 'TK-2025-002',
    titulo: 'Solicitud de factura del curso completado',
    descripcion: 'Necesito la factura del curso de Seguridad Industrial que completé la semana pasada.',
    usuario: 'María González',
    email: 'maria.gonzalez@empresa.mx',
    categoria: 'facturacion',
    prioridad: 'media',
    estado: 'resuelto',
    agenteAsignado: 'Roberto Silva',
    fechaCreacion: '2025-10-18 14:20',
    fechaActualizacion: '2025-10-19 08:00',
    tiempoRespuesta: 45,
    satisfaccion: 5,
  },
  {
    id: 3,
    numero: 'TK-2025-003',
    titulo: 'Mi certificado DC-3 tiene un error en el nombre',
    descripcion:
      'El certificado generado tiene un error en mi apellido materno. Aparece "Fernandes" en lugar de "Fernández".',
    usuario: 'Juan Pérez Fernández',
    email: 'juan.perez@oilcorp.com',
    categoria: 'certificados',
    prioridad: 'urgente',
    estado: 'nuevo',
    agenteAsignado: null,
    fechaCreacion: '2025-10-19 11:45',
    fechaActualizacion: '2025-10-19 11:45',
    tiempoRespuesta: 0,
    satisfaccion: null,
  },
  {
    id: 4,
    numero: 'TK-2025-004',
    titulo: '¿Cómo puedo cambiar de instructor?',
    descripcion:
      'Me inscribí en un curso pero quisiera cambiar al grupo del instructor Alejandro Torres.',
    usuario: 'Ana Martínez',
    email: 'ana.martinez@consulting.mx',
    categoria: 'cursos',
    prioridad: 'baja',
    estado: 'en-espera',
    agenteAsignado: 'Laura Jiménez',
    fechaCreacion: '2025-10-17 16:30',
    fechaActualizacion: '2025-10-18 09:00',
    tiempoRespuesta: 120,
    satisfaccion: null,
  },
  {
    id: 5,
    numero: 'TK-2025-005',
    titulo: 'Sugerencia: Agregar más cursos de perforación',
    descripcion:
      'Sería excelente que agregaran cursos avanzados de perforación horizontal y direccional.',
    usuario: 'Roberto Sánchez',
    email: 'roberto.sanchez@exploration.com',
    categoria: 'general',
    prioridad: 'baja',
    estado: 'cerrado',
    agenteAsignado: 'Ana Rodríguez',
    fechaCreacion: '2025-10-15 10:00',
    fechaActualizacion: '2025-10-16 15:30',
    tiempoRespuesta: 180,
    satisfaccion: 4,
  },
];

const CONVERSACIONES_MOCK: Conversacion[] = [
  {
    id: 1,
    usuario: 'Laura Jiménez',
    avatar: 'LJ',
    ultimoMensaje: '¿Podrías ayudarme con este ticket urgente?',
    timestamp: '10:45',
    noLeidos: 3,
    estado: 'activa',
  },
  {
    id: 2,
    usuario: 'Pedro Ramírez',
    avatar: 'PR',
    ultimoMensaje: 'Gracias por la ayuda, ya quedó resuelto',
    timestamp: '09:20',
    noLeidos: 0,
    estado: 'activa',
  },
  {
    id: 3,
    usuario: 'Sofía López',
    avatar: 'SL',
    ultimoMensaje: 'Necesito acceso al sistema de certificados',
    timestamp: 'Ayer',
    noLeidos: 1,
    estado: 'activa',
  },
];

const ARTICULOS_MOCK: Articulo[] = [
  {
    id: 1,
    titulo: '¿Cómo inscribirme en un curso?',
    categoria: 'Cursos',
    vistas: 1247,
    utilidad: 95,
    fechaPublicacion: '2025-09-15',
    autor: 'Ana Rodríguez',
  },
  {
    id: 2,
    titulo: 'Proceso de emisión de certificados DC-3',
    categoria: 'Certificados',
    vistas: 892,
    utilidad: 88,
    fechaPublicacion: '2025-09-20',
    autor: 'Roberto Silva',
  },
  {
    id: 3,
    titulo: 'Métodos de pago disponibles',
    categoria: 'Facturación',
    vistas: 567,
    utilidad: 92,
    fechaPublicacion: '2025-10-01',
    autor: 'Laura Jiménez',
  },
  {
    id: 4,
    titulo: 'Solución de problemas técnicos comunes',
    categoria: 'Soporte Técnico',
    vistas: 1456,
    utilidad: 85,
    fechaPublicacion: '2025-08-10',
    autor: 'Carlos Morales',
  },
  {
    id: 5,
    titulo: '¿Cómo descargar mi certificado?',
    categoria: 'Certificados',
    vistas: 2341,
    utilidad: 98,
    fechaPublicacion: '2025-07-05',
    autor: 'Ana Rodríguez',
  },
];

// ====================================================================
// COMPONENTE PRINCIPAL
// ====================================================================

export const AdminSoporteTabMejorado: React.FC = () => {
  const [activeView, setActiveView] = useState<'tickets' | 'chat' | 'knowledge'>('tickets');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEstado, setSelectedEstado] = useState('todos');
  const [selectedPrioridad, setSelectedPrioridad] = useState('todos');
  const [selectedCategoria, setSelectedCategoria] = useState('todos');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  // Filtrado de tickets
  const filteredTickets = useMemo(() => {
    return TICKETS_MOCK.filter((ticket) => {
      const matchSearch =
        searchQuery === '' ||
        ticket.numero.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ticket.titulo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ticket.usuario.toLowerCase().includes(searchQuery.toLowerCase());

      const matchEstado = selectedEstado === 'todos' || ticket.estado === selectedEstado;
      const matchPrioridad =
        selectedPrioridad === 'todos' || ticket.prioridad === selectedPrioridad;
      const matchCategoria =
        selectedCategoria === 'todos' || ticket.categoria === selectedCategoria;

      return matchSearch && matchEstado && matchPrioridad && matchCategoria;
    });
  }, [searchQuery, selectedEstado, selectedPrioridad, selectedCategoria]);

  // Estadísticas
  const stats = useMemo(() => {
    const ticketsAbiertos = TICKETS_MOCK.filter(
      (t) => t.estado === 'nuevo' || t.estado === 'en-progreso'
    ).length;
    const ticketsCerrados = TICKETS_MOCK.filter(
      (t) => t.estado === 'resuelto' || t.estado === 'cerrado'
    ).length;
    const tiempoPromedioRespuesta =
      TICKETS_MOCK.reduce((sum, t) => sum + t.tiempoRespuesta, 0) / TICKETS_MOCK.length;
    const satisfaccionPromedio =
      TICKETS_MOCK.filter((t) => t.satisfaccion !== null).reduce(
        (sum, t) => sum + (t.satisfaccion || 0),
        0
      ) / TICKETS_MOCK.filter((t) => t.satisfaccion !== null).length;
    const slaCompliance =
      (TICKETS_MOCK.filter((t) => t.tiempoRespuesta <= 60).length / TICKETS_MOCK.length) * 100;

    return {
      ticketsAbiertos,
      ticketsCerrados,
      tiempoPromedioRespuesta,
      satisfaccionPromedio,
      slaCompliance,
    };
  }, []);

  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case 'nuevo':
        return {
          bg: 'bg-blue-100 dark:bg-blue-900/30',
          text: 'text-blue-700 dark:text-blue-400',
          icon: Clock,
          label: 'Nuevo',
        };
      case 'en-progreso':
        return {
          bg: 'bg-yellow-100 dark:bg-yellow-900/30',
          text: 'text-yellow-700 dark:text-yellow-400',
          icon: Clock,
          label: 'En Progreso',
        };
      case 'en-espera':
        return {
          bg: 'bg-orange-100 dark:bg-orange-900/30',
          text: 'text-orange-700 dark:text-orange-400',
          icon: Clock,
          label: 'En Espera',
        };
      case 'resuelto':
        return {
          bg: 'bg-green-100 dark:bg-green-900/30',
          text: 'text-green-700 dark:text-green-400',
          icon: CheckCircle,
          label: 'Resuelto',
        };
      case 'cerrado':
        return {
          bg: 'bg-gray-100 dark:bg-gray-700',
          text: 'text-gray-700 dark:text-gray-400',
          icon: XCircle,
          label: 'Cerrado',
        };
      default:
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-700',
          icon: Clock,
          label: estado,
        };
    }
  };

  const getPrioridadBadge = (prioridad: string) => {
    switch (prioridad) {
      case 'urgente':
        return { bg: 'bg-red-500', text: 'text-white', label: 'Urgente' };
      case 'alta':
        return { bg: 'bg-orange-500', text: 'text-white', label: 'Alta' };
      case 'media':
        return { bg: 'bg-yellow-500', text: 'text-white', label: 'Media' };
      case 'baja':
        return { bg: 'bg-green-500', text: 'text-white', label: 'Baja' };
      default:
        return { bg: 'bg-gray-500', text: 'text-white', label: prioridad };
    }
  };

  const getCategoriaBadge = (categoria: string) => {
    switch (categoria) {
      case 'tecnico':
        return { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-400' };
      case 'facturacion':
        return {
          bg: 'bg-green-100 dark:bg-green-900/30',
          text: 'text-green-700 dark:text-green-400',
        };
      case 'cursos':
        return {
          bg: 'bg-purple-100 dark:bg-purple-900/30',
          text: 'text-purple-700 dark:text-purple-400',
        };
      case 'certificados':
        return {
          bg: 'bg-orange-100 dark:bg-orange-900/30',
          text: 'text-orange-700 dark:text-orange-400',
        };
      case 'general':
        return { bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-700 dark:text-gray-400' };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-700' };
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2 sm:gap-3">
            <Headphones className="w-7 h-7 sm:w-8 sm:h-8 text-[#E05A2A]" />
            Soporte
          </h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1">
            Tickets, chat en vivo y base de conocimientos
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
            <span className="hidden sm:inline">Nuevo Ticket</span>
            <span className="sm:hidden">Nuevo</span>
          </motion.button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 dark:from-blue-500/20 dark:to-blue-600/10 rounded-xl p-4 sm:p-6 border border-blue-200 dark:border-blue-800"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-blue-600 dark:text-blue-400">
              {stats.ticketsAbiertos}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
            Abiertos
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Tickets activos</p>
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
            <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-green-600 dark:text-green-400">
              {stats.ticketsCerrados}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
            Cerrados Hoy
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Resueltos</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 dark:from-purple-500/20 dark:to-purple-600/10 rounded-xl p-4 sm:p-6 border border-purple-200 dark:border-purple-800"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-purple-600 dark:text-purple-400">
              {stats.tiempoPromedioRespuesta.toFixed(0)}m
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
            T. Respuesta
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Tiempo promedio</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 dark:from-orange-500/20 dark:to-orange-600/10 rounded-xl p-4 sm:p-6 border border-orange-200 dark:border-orange-800"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center">
              <Star className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600 dark:text-orange-400" />
            </div>
            <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-orange-600 dark:text-orange-400">
              {stats.satisfaccionPromedio.toFixed(1)}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
            Satisfacción
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">De 5 estrellas</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-red-500/10 to-red-600/5 dark:from-red-500/20 dark:to-red-600/10 rounded-xl p-4 sm:p-6 border border-red-200 dark:border-red-800"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center">
              <Award className="w-5 h-5 sm:w-6 sm:h-6 text-red-600 dark:text-red-400" />
            </div>
            <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-red-600 dark:text-red-400">
              {stats.slaCompliance.toFixed(0)}%
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
            SLA Compliance
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Dentro de tiempo</p>
        </motion.div>
      </div>

      {/* View Tabs */}
      <div className="flex gap-2 overflow-x-auto">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveView('tickets')}
          className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-semibold transition whitespace-nowrap ${
            activeView === 'tickets'
              ? 'bg-[#E05A2A] text-white'
              : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600'
          }`}
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            <span>Tickets ({TICKETS_MOCK.length})</span>
          </span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveView('chat')}
          className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-semibold transition whitespace-nowrap ${
            activeView === 'chat'
              ? 'bg-[#E05A2A] text-white'
              : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600'
          }`}
        >
          <span className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            <span>Chat en Vivo</span>
            {CONVERSACIONES_MOCK.filter((c) => c.noLeidos > 0).length > 0 && (
              <span className="bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                {CONVERSACIONES_MOCK.reduce((sum, c) => sum + c.noLeidos, 0)}
              </span>
            )}
          </span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveView('knowledge')}
          className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-semibold transition whitespace-nowrap ${
            activeView === 'knowledge'
              ? 'bg-[#E05A2A] text-white'
              : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600'
          }`}
        >
          <span className="flex items-center gap-2">
            <FileQuestion className="w-5 h-5" />
            <span className="hidden sm:inline">Base de Conocimientos</span>
            <span className="sm:hidden">KB</span>
          </span>
        </motion.button>
      </div>

      {/* Filters */}
      {activeView === 'tickets' && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 p-4 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3 sm:gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar tickets por número, título o usuario..."
                  className="w-full pl-10 pr-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition text-sm sm:text-base"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <select
                value={selectedCategoria}
                onChange={(e) => setSelectedCategoria(e.target.value)}
                className="px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition appearance-none text-xs sm:text-base"
              >
                <option value="todos">Todas</option>
                <option value="tecnico">Técnico</option>
                <option value="facturacion">Facturación</option>
                <option value="cursos">Cursos</option>
                <option value="certificados">Certificados</option>
                <option value="general">General</option>
              </select>

              <select
                value={selectedPrioridad}
                onChange={(e) => setSelectedPrioridad(e.target.value)}
                className="px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition appearance-none text-xs sm:text-base"
              >
                <option value="todos">Prioridad</option>
                <option value="urgente">Urgente</option>
                <option value="alta">Alta</option>
                <option value="media">Media</option>
                <option value="baja">Baja</option>
              </select>

              <select
                value={selectedEstado}
                onChange={(e) => setSelectedEstado(e.target.value)}
                className="px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition appearance-none text-xs sm:text-base"
              >
                <option value="todos">Estado</option>
                <option value="nuevo">Nuevo</option>
                <option value="en-progreso">En Progreso</option>
                <option value="en-espera">En Espera</option>
                <option value="resuelto">Resuelto</option>
                <option value="cerrado">Cerrado</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Tickets View */}
      {activeView === 'tickets' && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px]">
              <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Ticket
                  </th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Usuario
                  </th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Categoría
                  </th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Prioridad
                  </th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Estado
                  </th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Agente
                  </th>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-right text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredTickets.map((ticket) => {
                  const estadoBadge = getEstadoBadge(ticket.estado);
                  const prioridadBadge = getPrioridadBadge(ticket.prioridad);
                  const categoriaBadge = getCategoriaBadge(ticket.categoria);

                  return (
                    <tr
                      key={ticket.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition cursor-pointer"
                      onClick={() => setSelectedTicket(ticket)}
                    >
                      <td className="px-4 sm:px-6 py-4">
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white text-sm">
                            {ticket.numero}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">
                            {ticket.titulo}
                          </p>
                          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                            {ticket.fechaCreacion}
                          </p>
                        </div>
                      </td>

                      <td className="px-4 sm:px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-[#E05A2A] to-[#d14a20] rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-sm">
                              {ticket.usuario.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-900 dark:text-white">
                              {ticket.usuario}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {ticket.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 sm:px-6 py-4">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${categoriaBadge.bg} ${categoriaBadge.text}`}
                        >
                          {ticket.categoria}
                        </span>
                      </td>

                      <td className="px-4 sm:px-6 py-4">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-xs font-bold ${prioridadBadge.bg} ${prioridadBadge.text}`}
                        >
                          {prioridadBadge.label}
                        </span>
                      </td>

                      <td className="px-4 sm:px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${estadoBadge.bg} ${estadoBadge.text}`}
                        >
                          <estadoBadge.icon className="w-3 h-3" />
                          {estadoBadge.label}
                        </span>
                      </td>

                      <td className="px-4 sm:px-6 py-4">
                        {ticket.agenteAsignado ? (
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                              <span className="text-blue-600 dark:text-blue-400 font-bold text-xs">
                                {ticket.agenteAsignado.charAt(0)}
                              </span>
                            </div>
                            <span className="text-xs text-gray-700 dark:text-gray-300">
                              {ticket.agenteAsignado}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400 dark:text-gray-500 italic">
                            Sin asignar
                          </span>
                        )}
                      </td>

                      <td className="px-4 sm:px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-900/50 transition"
                            title="Ver Detalle"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTicket(ticket);
                            }}
                          >
                            <Eye className="w-4 h-4" />
                          </motion.button>

                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50 transition"
                            title="Responder"
                            onClick={(e) => e.stopPropagation()}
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

      {/* Chat View */}
      {activeView === 'chat' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 h-[600px]">
          {/* Conversations List */}
          <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="font-bold text-gray-900 dark:text-white">Conversaciones</h3>
            </div>
            <div className="overflow-y-auto h-[calc(100%-60px)]">
              {CONVERSACIONES_MOCK.map((conv) => (
                <motion.div
                  key={conv.id}
                  whileHover={{ backgroundColor: 'rgba(229, 90, 42, 0.05)' }}
                  className="p-4 border-b border-gray-100 dark:border-gray-700 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-12 h-12 bg-gradient-to-br from-[#E05A2A] to-[#d14a20] rounded-full flex items-center justify-center">
                        <span className="text-white font-bold">{conv.avatar}</span>
                      </div>
                      {conv.noLeidos > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                          {conv.noLeidos}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 dark:text-white text-sm">
                        {conv.usuario}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">
                        {conv.ultimoMensaje}
                      </p>
                    </div>
                    <span className="text-xs text-gray-400 dark:text-gray-500">
                      {conv.timestamp}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 flex flex-col">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-[#E05A2A] to-[#d14a20] rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">LJ</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">Laura Jiménez</p>
                    <p className="text-xs text-green-600 dark:text-green-400">En línea</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto bg-gray-50 dark:bg-gray-900/50">
              <div className="text-center text-gray-500 dark:text-gray-400 text-sm">
                Chat en vivo próximamente...
              </div>
            </div>

            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                >
                  <Paperclip className="w-5 h-5" />
                </motion.button>
                <input
                  type="text"
                  placeholder="Escribe un mensaje..."
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] text-white rounded-xl font-semibold"
                >
                  <Send className="w-5 h-5" />
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Knowledge Base View */}
      {activeView === 'knowledge' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {ARTICULOS_MOCK.map((articulo, index) => (
            <motion.div
              key={articulo.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 p-4 sm:p-6"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-12 h-12 bg-gradient-to-br from-[#E05A2A] to-[#d14a20] rounded-xl flex items-center justify-center">
                  <FileQuestion className="w-6 h-6 text-white" />
                </div>
                <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-xs font-semibold">
                  {articulo.categoria}
                </span>
              </div>

              <h4 className="font-bold text-gray-900 dark:text-white text-sm mb-3 line-clamp-2">
                {articulo.titulo}
              </h4>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2">
                  <p className="text-xs text-gray-600 dark:text-gray-400">Vistas</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">
                    {articulo.vistas}
                  </p>
                </div>

                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2">
                  <p className="text-xs text-gray-600 dark:text-gray-400">Utilidad</p>
                  <p className="text-lg font-bold text-green-600 dark:text-green-400">
                    {articulo.utilidad}%
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-4">
                <span>Por {articulo.autor}</span>
                <span>{articulo.fechaPublicacion}</span>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full px-4 py-2 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] text-white rounded-lg font-semibold flex items-center justify-center gap-2"
              >
                <Eye className="w-4 h-4" />
                Ver Artículo
              </motion.button>
            </motion.div>
          ))}
        </div>
      )}

      {/* Ticket Detail Modal */}
      <AnimatePresence>
        {selectedTicket && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedTicket(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="sticky top-0 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] p-6 rounded-t-2xl flex items-center justify-between z-10">
                <div>
                  <h3 className="text-2xl font-bold text-white">{selectedTicket.numero}</h3>
                  <p className="text-white/90 text-sm mt-1">{selectedTicket.titulo}</p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSelectedTicket(null)}
                  className="p-2 rounded-lg bg-white/20 hover:bg-white/30 transition"
                >
                  <X className="w-6 h-6 text-white" />
                </motion.button>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Usuario</p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {selectedTicket.usuario}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {selectedTicket.email}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Estado</p>
                    {(() => {
                      const badge = getEstadoBadge(selectedTicket.estado);
                      return (
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${badge.bg} ${badge.text}`}
                        >
                          <badge.icon className="w-3 h-3" />
                          {badge.label}
                        </span>
                      );
                    })()}
                  </div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Descripción</p>
                  <p className="text-gray-900 dark:text-white">{selectedTicket.descripcion}</p>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Categoría</p>
                    {(() => {
                      const badge = getCategoriaBadge(selectedTicket.categoria);
                      return (
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${badge.bg} ${badge.text}`}
                        >
                          {selectedTicket.categoria}
                        </span>
                      );
                    })()}
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Prioridad</p>
                    {(() => {
                      const badge = getPrioridadBadge(selectedTicket.prioridad);
                      return (
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-xs font-bold ${badge.bg} ${badge.text}`}
                        >
                          {badge.label}
                        </span>
                      );
                    })()}
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">T. Respuesta</p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {selectedTicket.tiempoRespuesta} min
                    </p>
                  </div>
                </div>

                {selectedTicket.satisfaccion && (
                  <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">
                        Satisfacción del Cliente
                      </span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-5 h-5 ${
                              star <= selectedTicket.satisfaccion!
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-gray-300 dark:text-gray-600'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
                <h3 className="text-2xl font-bold text-white">Nuevo Ticket</h3>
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
                <Headphones className="w-16 h-16 text-[#E05A2A] mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">
                  Formulario de ticket próximamente...
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminSoporteTabMejorado;
