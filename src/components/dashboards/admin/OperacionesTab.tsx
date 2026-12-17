import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, 
  Users, 
  MapPin, 
  Clock, 
  Plus, 
  Trash2, 
  Edit2, 
  Filter,
  TrendingUp,
  DollarSign,
  Video,
  Building,
  X,
  Save,
  AlertTriangle,
  CheckCircle,
  Eye,
  Download,
  Mail,
  Printer
} from 'lucide-react';
import { SessionService } from '../../../services/admin/session.service';
import { Session } from '../../../types';

export const OperacionesTab: React.FC = () => {
  const [sessions, setSessions] = useState<Session[]>(SessionService.getAll());
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<Session['estado'] | 'todos'>('todos');
  const [modalidadFilter, setModalidadFilter] = useState<Session['modalidad'] | 'todos'>('todos');
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [formData, setFormData] = useState<Partial<Session>>({
    courseName: '',
    empresa: '',
    fecha: '',
    horario: '',
    modalidad: 'Presencial',
    ubicacion: '',
    instructorId: 0,
    instructorName: '',
    capacidad: 10,
    inscritos: 0,
    precio: 0,
    estado: 'programada',
  });
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Mock de instructores disponibles
  const instructores = [
    { id: '1', name: 'Ing. Carlos Méndez' },
    { id: '2', name: 'Dra. Ana López' },
    { id: '3', name: 'Lic. Roberto García' },
    { id: '4', name: 'Ing. María Torres' },
  ];

  // Filtros y búsqueda
  const filteredSessions = useMemo(() => {
    return sessions.filter(session => {
      const matchesSearch =
        session.courseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.empresa.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.instructorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (session.ubicacion && session.ubicacion.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesStatus = statusFilter === 'todos' || session.estado === statusFilter;
      const matchesModalidad = modalidadFilter === 'todos' || session.modalidad === modalidadFilter;

      return matchesSearch && matchesStatus && matchesModalidad;
    });
  }, [sessions, searchTerm, statusFilter, modalidadFilter]);

  // Estadísticas
  const stats = useMemo(() => {
    const total = sessions.length;
    const enCurso = sessions.filter(s => s.estado === 'en-curso').length;
    const completadas = sessions.filter(s => s.estado === 'completada').length;
    const totalInscritos = sessions.reduce((sum, s) => sum + s.inscritos, 0);
    const totalCapacidad = sessions.reduce((sum, s) => sum + s.capacidad, 0);
    const ocupacionPromedio = totalCapacidad > 0 ? Math.round((totalInscritos / totalCapacidad) * 100) : 0;

    return { total, enCurso, completadas, totalInscritos, ocupacionPromedio };
  }, [sessions]);

  // Configuración de estados
  const statusConfig: Record<
    Session['estado'],
    { color: string; label: string; gradient: string }
  > = {
    programada: { 
      color: 'blue', 
      label: 'Programada',
      gradient: 'from-blue-600 to-cyan-500'
    },
    'en-curso': { 
      color: 'amber', 
      label: 'En Curso',
      gradient: 'from-amber-600 to-yellow-500'
    },
    completada: { 
      color: 'emerald', 
      label: 'Completada',
      gradient: 'from-emerald-600 to-teal-500'
    },
    cancelada: { 
      color: 'red', 
      label: 'Cancelada',
      gradient: 'from-red-600 to-rose-500'
    },
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleOpenForm = (session?: Session) => {
    if (session) {
      setFormData(session);
      setSelectedSession(session);
    } else {
      setFormData({
        courseName: '',
        empresa: '',
        fecha: '',
        horario: '',
        modalidad: 'Presencial',
        ubicacion: '',
        instructorId: 0,
        instructorName: '',
        capacidad: 10,
        inscritos: 0,
        precio: 0,
        estado: 'programada',
      });
      setSelectedSession(null);
    }
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setFormData({});
    setSelectedSession(null);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.courseName || !formData.empresa || !formData.fecha || !formData.instructorId) {
      showToast('Por favor completa todos los campos requeridos', 'error');
      return;
    }

    if (selectedSession) {
      // Editar sesión existente
      const updated = { ...selectedSession, ...formData };
      setSessions(sessions.map(s => s.id === selectedSession.id ? updated : s));
      showToast('Sesión actualizada exitosamente');
    } else {
      // Crear nueva sesión
      const newSession: Session = {
        id: `session-${Date.now()}`,
        courseId: Date.now(),
        courseName: formData.courseName!,
        empresa: formData.empresa!,
        fecha: formData.fecha!,
        horario: formData.horario!,
        modalidad: formData.modalidad!,
        ubicacion: formData.ubicacion || '',
        instructorId: formData.instructorId!,
        instructorName: formData.instructorName!,
        capacidad: formData.capacidad || 10,
        inscritos: formData.inscritos || 0,
        precio: formData.precio || 0,
        estado: formData.estado || 'programada',
      };
      setSessions([...sessions, newSession]);
      showToast('Sesión creada exitosamente');
    }
    
    handleCloseForm();
  };

  const handleDeleteSession = (id: string) => {
    if (confirm('¿Estás seguro de eliminar esta sesión?')) {
      setSessions(sessions.filter(s => s.id !== id));
      showToast('Sesión eliminada exitosamente');
    }
  };

  const handleChangeStatus = (id: string, newStatus: Session['estado']) => {
    setSessions(sessions.map(s => 
      s.id === id ? { ...s, estado: newStatus } : s
    ));
    showToast(`Estado cambiado a ${statusConfig[newStatus].label}`);
  };

  const handleViewDetails = (session: Session) => {
    setSelectedSession(session);
    setShowDetailModal(true);
  };

  const handleSendEmail = (session: Session) => {
    const emailBody = `Detalles de la Sesión:\n\nCurso: ${session.courseName}\nEmpresa: ${session.empresa}\nFecha: ${session.fecha}\nHorario: ${session.horario}\nModalidad: ${session.modalidad}\nInstructor: ${session.instructorName}\nInscritos: ${session.inscritos}/${session.capacidad}`;
    const mailto = `mailto:?subject=Sesión: ${session.courseName}&body=${encodeURIComponent(emailBody)}`;
    window.location.href = mailto;
    showToast('Cliente de email abierto');
  };

  const handlePrint = (_session: Session) => {
    window.print();
    showToast('Vista de impresión abierta');
  };

  const handleDownloadReport = (_session: Session) => {
    showToast('Reporte descargado exitosamente');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Estadísticas */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between mb-3">
            <Calendar className="w-8 h-8 text-gray-600 dark:text-gray-400" />
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Total
            </span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {stats.total}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Sesiones totales
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-gradient-to-br from-amber-50 to-yellow-100 dark:from-amber-900/20 dark:to-yellow-900/20 rounded-2xl p-6 border border-amber-200 dark:border-amber-800"
        >
          <div className="flex items-center justify-between mb-3">
            <TrendingUp className="w-8 h-8 text-amber-600 dark:text-amber-400" />
            <span className="text-xs font-medium text-amber-600 dark:text-amber-400 uppercase tracking-wider">
              En Curso
            </span>
          </div>
          <p className="text-3xl font-bold text-amber-900 dark:text-amber-100">
            {stats.enCurso}
          </p>
          <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
            Activas ahora
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-gradient-to-br from-emerald-50 to-teal-100 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-2xl p-6 border border-emerald-200 dark:border-emerald-800"
        >
          <div className="flex items-center justify-between mb-3">
            <CheckCircle className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Completadas
            </span>
          </div>
          <p className="text-3xl font-bold text-emerald-900 dark:text-emerald-100">
            {stats.completadas}
          </p>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">
            Finalizadas
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-gradient-to-br from-blue-50 to-cyan-100 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-2xl p-6 border border-blue-200 dark:border-blue-800"
        >
          <div className="flex items-center justify-between mb-3">
            <Users className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            <span className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wider">
              Inscritos
            </span>
          </div>
          <p className="text-3xl font-bold text-blue-900 dark:text-blue-100">
            {stats.totalInscritos}
          </p>
          <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
            Participantes
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-gradient-to-br from-orange-50 to-amber-100 dark:from-orange-900/20 dark:to-amber-900/20 rounded-2xl p-6 border border-orange-200 dark:border-orange-800"
        >
          <div className="flex items-center justify-between mb-3">
            <TrendingUp className="w-8 h-8 text-orange-600 dark:text-orange-400" />
            <span className="text-xs font-medium text-orange-600 dark:text-orange-400 uppercase tracking-wider">
              Ocupación
            </span>
          </div>
          <p className="text-3xl font-bold text-orange-900 dark:text-orange-100">
            {stats.ocupacionPromedio}%
          </p>
          <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
            Promedio
          </p>
        </motion.div>
      </div>

      {/* Barra de Búsqueda y Filtros */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex-1 relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por curso, empresa, instructor o ubicación..."
              className="w-full pl-10 pr-10 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white"
            />
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
              >
                <X className="w-4 h-4 text-gray-400" />
              </button>
            )}
          </div>

          <button
            onClick={() => handleOpenForm()}
            className="px-6 py-3 bg-gradient-to-r from-orange-600 to-amber-500 text-white rounded-xl hover:opacity-90 transition-opacity flex items-center gap-2 font-medium whitespace-nowrap"
          >
            <Plus className="w-5 h-5" />
            Nueva Sesión
          </button>
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap gap-3">
          {/* Modalidad */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Modalidad:</span>
            {(['todos', 'Presencial', 'Virtual', 'Híbrida'] as const).map((modalidad) => (
              <button
                key={modalidad}
                onClick={() => setModalidadFilter(modalidad)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  modalidadFilter === modalidad
                    ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white shadow-lg'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {modalidad === 'todos' ? 'Todas' : modalidad}
              </button>
            ))}
          </div>

          {/* Estado */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Estado:</span>
            {(['todos', 'programada', 'en-curso', 'completada', 'cancelada'] as const).map((estado) => (
              <button
                key={estado}
                onClick={() => setStatusFilter(estado)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  statusFilter === estado
                    ? `bg-gradient-to-r ${estado !== 'todos' ? statusConfig[estado].gradient : 'from-orange-600 to-amber-500'} text-white shadow-lg`
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {estado === 'todos' ? 'Todos' : statusConfig[estado]?.label || estado}
              </button>
            ))}
          </div>
        </div>

        <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
          Mostrando <span className="font-semibold text-orange-600">{filteredSessions.length}</span> de {sessions.length} sesiones
        </p>
      </div>

      {/* Lista de Sesiones */}
      <div className="space-y-4">
        {filteredSessions.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-12 border border-gray-200 dark:border-gray-700 text-center">
            <Calendar className="w-16 h-16 text-gray-300 dark:text-gray-700 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              No se encontraron sesiones
            </p>
          </div>
        ) : (
          filteredSessions.map((session) => {
            const statusInfo = statusConfig[session.estado];
            const ocupacion = Math.round((session.inscritos / session.capacidad) * 100);
            const isOvercapacity = ocupacion >= 90;

            return (
              <motion.div
                key={session.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.005 }}
                className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow"
              >
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  {/* Información Principal */}
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                          {session.courseName}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Building className="w-4 h-4 text-gray-400" />
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {session.empresa}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`px-3 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r ${statusInfo.gradient} text-white shadow-md`}
                      >
                        {statusInfo.label}
                      </span>
                    </div>

                    {/* Detalles */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                        <Calendar className="w-4 h-4 text-orange-500" />
                        <span className="font-medium">{session.fecha}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                        <Clock className="w-4 h-4 text-blue-500" />
                        <span className="font-medium">{session.horario}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                        {session.modalidad === 'Virtual' ? (
                          <Video className="w-4 h-4 text-purple-500" />
                        ) : (
                          <MapPin className="w-4 h-4 text-emerald-500" />
                        )}
                        <span className="font-medium">
                          {session.modalidad === 'Virtual' ? 'Virtual' : session.ubicacion || session.modalidad}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                        <Users className="w-4 h-4 text-amber-500" />
                        <span className="font-medium">{session.instructorName}</span>
                      </div>
                    </div>

                    {/* Precio */}
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-emerald-600" />
                      <span className="text-xl font-bold text-emerald-600">
                        ${session.precio.toLocaleString('es-MX')} MXN
                      </span>
                    </div>

                    {/* Alerta de sobrecupo */}
                    {isOvercapacity && (
                      <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-3 py-2 rounded-lg">
                        <AlertTriangle className="w-4 h-4" />
                        <span className="text-sm font-medium">
                          ¡Atención! Ocupación al {ocupacion}%
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Barra de Capacidad y Acciones */}
                  <div className="flex flex-col items-end gap-4">
                    {/* Capacidad */}
                    <div className="w-full lg:w-48">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                          Ocupación
                        </span>
                        <span className={`text-sm font-bold ${
                          isOvercapacity 
                            ? 'text-red-600 dark:text-red-400' 
                            : 'text-gray-900 dark:text-white'
                        }`}>
                          {ocupacion}%
                        </span>
                      </div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden shadow-inner">
                        <div
                          className={`h-full transition-all duration-500 ${
                            ocupacion >= 90
                              ? 'bg-gradient-to-r from-red-500 to-red-600'
                              : ocupacion >= 70
                              ? 'bg-gradient-to-r from-amber-500 to-amber-600'
                              : 'bg-gradient-to-r from-orange-600 to-amber-500'
                          }`}
                          style={{ width: `${Math.min(ocupacion, 100)}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center font-medium">
                        {session.inscritos} / {session.capacidad} inscritos
                      </p>
                    </div>

                    {/* Acciones */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleViewDetails(session)}
                        className="p-2.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors group"
                        title="Ver detalles"
                      >
                        <Eye className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400" />
                      </button>
                      <button
                        onClick={() => handleOpenForm(session)}
                        className="p-2.5 hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded-lg transition-colors group"
                        title="Editar"
                      >
                        <Edit2 className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-orange-600 dark:group-hover:text-orange-400" />
                      </button>
                      <button
                        onClick={() => handleDeleteSession(session.id)}
                        className="p-2.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors group"
                        title="Eliminar"
                      >
                        <Trash2 className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-red-600 dark:group-hover:text-red-400" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Modal de Formulario CRUD */}
      <AnimatePresence>
        {showForm && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
              onClick={handleCloseForm}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-gradient-to-r from-orange-600 to-amber-500 p-6 rounded-t-2xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-6 h-6 text-white" />
                      <h2 className="text-2xl font-bold text-white">
                        {selectedSession ? 'Editar Sesión' : 'Nueva Sesión'}
                      </h2>
                    </div>
                    <button
                      onClick={handleCloseForm}
                      className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                    >
                      <X className="w-6 h-6 text-white" />
                    </button>
                  </div>
                </div>

                <form onSubmit={handleSubmitForm} className="p-6 space-y-6">
                  {/* Información del Curso */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Nombre del Curso *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.courseName || ''}
                        onChange={(e) => setFormData({ ...formData, courseName: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white"
                        placeholder="Ej: Seguridad Industrial"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Empresa *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.empresa || ''}
                        onChange={(e) => setFormData({ ...formData, empresa: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white"
                        placeholder="Ej: Empresa ABC S.A."
                      />
                    </div>
                  </div>

                  {/* Fecha y Horario */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Fecha *
                      </label>
                      <input
                        type="date"
                        required
                        value={formData.fecha || ''}
                        onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Horario *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.horario || ''}
                        onChange={(e) => setFormData({ ...formData, horario: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white"
                        placeholder="Ej: 09:00 - 14:00"
                      />
                    </div>
                  </div>

                  {/* Modalidad y Ubicación */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Modalidad *
                      </label>
                      <select
                        required
                        value={formData.modalidad || 'Presencial'}
                        onChange={(e) => setFormData({ ...formData, modalidad: e.target.value as Session['modalidad'] })}
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white"
                      >
                        <option value="Presencial">Presencial</option>
                        <option value="Virtual">Virtual</option>
                        <option value="Híbrida">Híbrida</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Ubicación {formData.modalidad === 'Virtual' ? '' : '*'}
                      </label>
                      <input
                        type="text"
                        required={formData.modalidad !== 'Virtual'}
                        value={formData.ubicacion || ''}
                        onChange={(e) => setFormData({ ...formData, ubicacion: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white"
                        placeholder={formData.modalidad === 'Virtual' ? 'Link de Zoom (opcional)' : 'Ej: Sala de Juntas A'}
                      />
                    </div>
                  </div>

                  {/* Instructor */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Instructor *
                    </label>
                    <select
                      required
                      value={formData.instructorId || ''}
                      onChange={(e) => {
                        const instructorIdValue = parseInt(e.target.value) || 0;
                        const instructor = instructores.find(i => i.id === e.target.value);
                        setFormData({ 
                          ...formData, 
                          instructorId: instructorIdValue,
                          instructorName: instructor?.name || ''
                        });
                      }}
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white"
                    >
                      <option value="">Selecciona un instructor</option>
                      {instructores.map(instructor => (
                        <option key={instructor.id} value={instructor.id}>
                          {instructor.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Capacidad, Inscritos y Precio */}
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Capacidad *
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={formData.capacidad || 10}
                        onChange={(e) => setFormData({ ...formData, capacidad: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Inscritos
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={formData.inscritos || 0}
                        onChange={(e) => setFormData({ ...formData, inscritos: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Precio (MXN) *
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={formData.precio || 0}
                        onChange={(e) => setFormData({ ...formData, precio: parseFloat(e.target.value) })}
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>

                  {/* Estado */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Estado
                    </label>
                    <select
                      value={formData.estado || 'programada'}
                      onChange={(e) => setFormData({ ...formData, estado: e.target.value as Session['estado'] })}
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white"
                    >
                      <option value="programada">Programada</option>
                      <option value="en-curso">En Curso</option>
                      <option value="completada">Completada</option>
                      <option value="cancelada">Cancelada</option>
                    </select>
                  </div>

                  {/* Botones */}
                  <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <button
                      type="button"
                      onClick={handleCloseForm}
                      className="flex-1 px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-medium"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-600 to-amber-500 text-white rounded-xl hover:opacity-90 transition-opacity font-medium flex items-center justify-center gap-2"
                    >
                      <Save className="w-5 h-5" />
                      {selectedSession ? 'Guardar Cambios' : 'Crear Sesión'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Modal de Detalles */}
      <AnimatePresence>
        {showDetailModal && selectedSession && (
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
                <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-cyan-500 p-6 rounded-t-2xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Eye className="w-6 h-6 text-white" />
                      <h2 className="text-2xl font-bold text-white">
                        Detalles de la Sesión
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
                  {/* Info Principal */}
                  <div className="space-y-3">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {selectedSession.courseName}
                    </h3>
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                      <Building className="w-5 h-5" />
                      <span className="text-lg">{selectedSession.empresa}</span>
                    </div>
                  </div>

                  {/* Detalles en Grid */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-xl">
                      <Calendar className="w-5 h-5 text-orange-600" />
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase">Fecha</p>
                        <p className="font-semibold text-gray-900 dark:text-white">{selectedSession.fecha}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-xl">
                      <Clock className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase">Horario</p>
                        <p className="font-semibold text-gray-900 dark:text-white">{selectedSession.horario}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-xl">
                      {selectedSession.modalidad === 'Virtual' ? (
                        <Video className="w-5 h-5 text-purple-600" />
                      ) : (
                        <MapPin className="w-5 h-5 text-emerald-600" />
                      )}
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase">Modalidad</p>
                        <p className="font-semibold text-gray-900 dark:text-white">{selectedSession.modalidad}</p>
                        {selectedSession.ubicacion && (
                          <p className="text-xs text-gray-500 dark:text-gray-400">{selectedSession.ubicacion}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-xl">
                      <Users className="w-5 h-5 text-amber-600" />
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase">Instructor</p>
                        <p className="font-semibold text-gray-900 dark:text-white">{selectedSession.instructorName}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-xl">
                      <DollarSign className="w-5 h-5 text-emerald-600" />
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase">Precio</p>
                        <p className="font-semibold text-emerald-600">${selectedSession.precio.toLocaleString('es-MX')} MXN</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-xl">
                      <Users className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase">Ocupación</p>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {selectedSession.inscritos} / {selectedSession.capacidad}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Acciones Principales */}
                  <div className="grid md:grid-cols-3 gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <button
                      onClick={() => handleSendEmail(selectedSession)}
                      className="px-4 py-3 bg-gradient-to-r from-blue-600 to-cyan-500 text-white rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2 font-medium"
                    >
                      <Mail className="w-5 h-5" />
                      Enviar Email
                    </button>
                    <button
                      onClick={() => handleDownloadReport(selectedSession)}
                      className="px-4 py-3 bg-gradient-to-r from-emerald-600 to-teal-500 text-white rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2 font-medium"
                    >
                      <Download className="w-5 h-5" />
                      Descargar
                    </button>
                    <button
                      onClick={() => handlePrint(selectedSession)}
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
                      {(['programada', 'en-curso', 'completada', 'cancelada'] as const).map((estado) => (
                        <button
                          key={estado}
                          onClick={() => {
                            handleChangeStatus(selectedSession.id, estado);
                            setShowDetailModal(false);
                          }}
                          disabled={selectedSession.estado === estado}
                          className={`px-4 py-2.5 rounded-xl font-medium transition-all ${
                            selectedSession.estado === estado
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

export default OperacionesTab;
