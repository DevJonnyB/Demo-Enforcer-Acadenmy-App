// src/features/admin/components/AdminUserDetailPanel.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, User, BookOpen, Award, TrendingUp, Calendar,
  Mail, Phone, MapPin, Clock, CheckCircle, AlertCircle,
  GraduationCap, Users, Activity, Shield, Settings
} from 'lucide-react';
import { coursesData } from '../../../data/coursesData';

// ====================================================================
// INTERFACES
// ====================================================================

type UsuarioRol = 'estudiante' | 'instructor' | 'admin';

interface Usuario {
  id: string;
  nombre: string;
  email: string;
  rol: UsuarioRol;
  telefono?: string;
  direccion?: string;
  fechaRegistro?: string;
  estatus: 'activo' | 'inactivo' | 'pendiente';
  ultimaConexion?: string;
  titulo?: string;
  especializacion?: string;
  cursosImpartidos?: number;
  experiencia?: string;
  calificacion?: number;
}

interface AdminUserDetailPanelProps {
  usuario: Usuario;
  onClose: () => void;
}

type TabId = 'info' | 'cursos' | 'progreso' | 'certificaciones' | 'sesiones' | 'actividad' | 'permisos';

interface TabConfig {
  id: TabId;
  label: string;
  icon: React.ReactNode;
  roles: UsuarioRol[];
}

// ====================================================================
// TABS CONFIGURATION
// ====================================================================

const TABS_CONFIG: TabConfig[] = [
  { id: 'info', label: 'Información', icon: <User className="w-4 h-4" />, roles: ['estudiante', 'instructor', 'admin'] },
  { id: 'cursos', label: 'Cursos', icon: <BookOpen className="w-4 h-4" />, roles: ['estudiante', 'instructor'] },
  { id: 'progreso', label: 'Progreso', icon: <TrendingUp className="w-4 h-4" />, roles: ['estudiante'] },
  { id: 'certificaciones', label: 'Certificaciones', icon: <Award className="w-4 h-4" />, roles: ['estudiante'] },
  { id: 'sesiones', label: 'Sesiones', icon: <Calendar className="w-4 h-4" />, roles: ['instructor'] },
  { id: 'actividad', label: 'Actividad', icon: <Activity className="w-4 h-4" />, roles: ['admin'] },
  { id: 'permisos', label: 'Permisos', icon: <Shield className="w-4 h-4" />, roles: ['admin'] },
];

// ====================================================================
// COMPONENTE PRINCIPAL
// ====================================================================

export const AdminUserDetailPanel: React.FC<AdminUserDetailPanelProps> = ({ usuario, onClose }) => {
  const [activeTab, setActiveTab] = useState<TabId>('info');

  // Filtrar tabs según el rol del usuario
  const availableTabs = useMemo(() => {
    return TABS_CONFIG.filter(tab => tab.roles.includes(usuario.rol));
  }, [usuario.rol]);

  // Establecer tab inicial cuando cambia el usuario
  useEffect(() => {
    setActiveTab('info');
  }, [usuario.id]);

  // Determinar el badge de rol
  const roleBadge = useMemo(() => {
    const badges = {
      estudiante: { label: 'Estudiante', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
      instructor: { label: 'Instructor', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
      admin: { label: 'Administrador', color: 'bg-orange-500/20 text-orange-400 border-orange-500/30' },
    };
    return badges[usuario.rol];
  }, [usuario.rol]);

  // Renderizar contenido según el tab activo
  const renderTabContent = () => {
    switch (activeTab) {
      case 'info':
        return <InfoTab usuario={usuario} />;
      case 'cursos':
        return usuario.rol === 'instructor' 
          ? <InstructorCursosTab usuario={usuario} />
          : <StudentCursosTab usuario={usuario} />;
      case 'progreso':
        return <StudentProgresoTab usuario={usuario} />;
      case 'certificaciones':
        return <StudentCertificacionesTab usuario={usuario} />;
      case 'sesiones':
        return <InstructorSesionesTab usuario={usuario} />;
      case 'actividad':
        return <AdminActividadTab usuario={usuario} />;
      case 'permisos':
        return <AdminPermisosTab usuario={usuario} />;
      default:
        return null;
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-gray-800 rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-orange-600 to-orange-500 p-6 text-white relative">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-start gap-4">
              <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-3xl font-bold">
                {usuario.nombre.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-2">{usuario.nombre}</h2>
                <div className="flex items-center gap-3 text-sm">
                  <span className={`px-3 py-1 rounded-full border ${roleBadge.color}`}>
                    {roleBadge.label}
                  </span>
                  <span className="flex items-center gap-1">
                    <Mail className="w-4 h-4" />
                    {usuario.email}
                  </span>
                  {usuario.telefono && (
                    <span className="flex items-center gap-1">
                      <Phone className="w-4 h-4" />
                      {usuario.telefono}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Tabs Navigation */}
          <div className="bg-gray-900 border-b border-gray-700 px-6">
            <div className="flex gap-1 overflow-x-auto">
              {availableTabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-3 flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-orange-500 text-orange-400'
                      : 'border-transparent text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-240px)]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {renderTabContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// ====================================================================
// TAB: INFORMACIÓN GENERAL
// ====================================================================

const InfoTab: React.FC<{ usuario: Usuario }> = ({ usuario }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InfoCard icon={<Mail />} label="Correo electrónico" value={usuario.email} />
        <InfoCard icon={<Phone />} label="Teléfono" value={usuario.telefono || 'No registrado'} />
        <InfoCard icon={<MapPin />} label="Dirección" value={usuario.direccion || 'No registrada'} />
        <InfoCard icon={<Calendar />} label="Fecha de registro" value={usuario.fechaRegistro || 'N/A'} />
        <InfoCard icon={<Clock />} label="Última conexión" value={usuario.ultimaConexion || 'Nunca'} />
        <InfoCard 
          icon={usuario.estatus === 'activo' ? <CheckCircle /> : <AlertCircle />}
          label="Estatus" 
          value={usuario.estatus}
          className={usuario.estatus === 'activo' ? 'text-green-400' : 'text-yellow-400'}
        />
      </div>

      {usuario.rol === 'instructor' && (
        <div className="mt-6 p-4 bg-gray-900 rounded-lg border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-3">Información Profesional</h3>
          <div className="space-y-2">
            <p className="text-gray-300"><span className="text-gray-400">Título:</span> {usuario.titulo || 'No especificado'}</p>
            <p className="text-gray-300"><span className="text-gray-400">Especialización:</span> {usuario.especializacion || 'No especificada'}</p>
            <p className="text-gray-300"><span className="text-gray-400">Experiencia:</span> {usuario.experiencia || 'No especificada'}</p>
            <p className="text-gray-300"><span className="text-gray-400">Calificación:</span> {usuario.calificacion ? `${usuario.calificacion}/5` : 'Sin calificaciones'}</p>
          </div>
        </div>
      )}
    </div>
  );
};

// ====================================================================
// TAB: CURSOS DEL INSTRUCTOR
// ====================================================================

const InstructorCursosTab: React.FC<{ usuario: Usuario }> = ({ usuario }) => {
  // Mock: Filtrar cursos del instructor
  const cursos = useMemo(() => {
    // Aquí usarías el instructorId real cuando tengas el backend
    return coursesData.slice(0, 5).map((curso, idx) => ({
      ...curso,
      estudiantes: Math.floor(Math.random() * 50) + 10,
      sesiones: Math.floor(Math.random() * 12) + 4,
    }));
  }, [usuario.id]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold text-white">Cursos Asignados ({cursos.length})</h3>
        <button className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors">
          Asignar Nuevo Curso
        </button>
      </div>

      <div className="grid gap-4">
        {cursos.map((curso) => (
          <div key={curso.id} className="bg-gray-900 border border-gray-700 rounded-lg p-4 hover:border-orange-500/50 transition-colors">
            <div className="flex gap-4">
              <img src={curso.image} alt={curso.title} className="w-24 h-24 object-cover rounded-lg" />
              <div className="flex-1">
                <h4 className="text-lg font-semibold text-white mb-2">{curso.title}</h4>
                <div className="flex gap-4 text-sm text-gray-400">
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {curso.estudiantes} estudiantes
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {curso.sesiones} sesiones
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {curso.duration}
                  </span>
                </div>
              </div>
              <button className="px-3 py-1 text-sm text-red-400 hover:bg-red-500/10 rounded transition-colors">
                Desasignar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ====================================================================
// TAB: CURSOS DEL ESTUDIANTE
// ====================================================================

const StudentCursosTab: React.FC<{ usuario: Usuario }> = ({ usuario }) => {
  // Mock: Cursos inscritos del estudiante
  const cursos = useMemo(() => {
    return coursesData.slice(0, 3).map((curso) => ({
      ...curso,
      progreso: Math.floor(Math.random() * 100),
      ultimaActividad: '2 días atrás',
    }));
  }, [usuario.id]);

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-white mb-4">Cursos Inscritos ({cursos.length})</h3>

      <div className="grid gap-4">
        {cursos.map((curso) => (
          <div key={curso.id} className="bg-gray-900 border border-gray-700 rounded-lg p-4">
            <div className="flex gap-4">
              <img src={curso.image} alt={curso.title} className="w-24 h-24 object-cover rounded-lg" />
              <div className="flex-1">
                <h4 className="text-lg font-semibold text-white mb-2">{curso.title}</h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-orange-500 h-2 rounded-full transition-all"
                        style={{ width: `${curso.progreso}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-400">{curso.progreso}%</span>
                  </div>
                  <p className="text-sm text-gray-400">Última actividad: {curso.ultimaActividad}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ====================================================================
// TAB: PROGRESO DEL ESTUDIANTE
// ====================================================================

const StudentProgresoTab: React.FC<{ usuario: Usuario }> = ({ usuario }) => {
  const stats = {
    cursosCompletados: 3,
    cursosEnProgreso: 2,
    horasEstudio: 45,
    promedioGeneral: 87,
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Cursos Completados" value={stats.cursosCompletados} icon={<CheckCircle />} color="text-green-400" />
        <StatCard label="En Progreso" value={stats.cursosEnProgreso} icon={<BookOpen />} color="text-blue-400" />
        <StatCard label="Horas de Estudio" value={`${stats.horasEstudio}h`} icon={<Clock />} color="text-purple-400" />
        <StatCard label="Promedio General" value={`${stats.promedioGeneral}%`} icon={<TrendingUp />} color="text-orange-400" />
      </div>

      <div className="bg-gray-900 border border-gray-700 rounded-lg p-6">
        <h4 className="text-lg font-semibold text-white mb-4">Progreso Mensual</h4>
        <div className="h-48 flex items-end justify-around gap-2">
          {[65, 72, 58, 82, 87].map((value, idx) => (
            <div key={idx} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full bg-gray-700 rounded-t" style={{ height: `${value}%` }}>
                <div className="w-full bg-orange-500 rounded-t" style={{ height: '100%' }} />
              </div>
              <span className="text-xs text-gray-400">Mes {idx + 1}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ====================================================================
// TAB: CERTIFICACIONES DEL ESTUDIANTE
// ====================================================================

const StudentCertificacionesTab: React.FC<{ usuario: Usuario }> = ({ usuario }) => {
  const certificaciones = [
    { id: 1, nombre: 'Seguridad Industrial', fecha: '15 Oct 2025', folio: 'CERT-2025-001' },
    { id: 2, nombre: 'Primeros Auxilios', fecha: '10 Sep 2025', folio: 'CERT-2025-002' },
    { id: 3, nombre: 'Rescate Industrial', fecha: '05 Ago 2025', folio: 'CERT-2025-003' },
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-white mb-4">Certificaciones Obtenidas ({certificaciones.length})</h3>

      <div className="grid gap-4">
        {certificaciones.map((cert) => (
          <div key={cert.id} className="bg-gray-900 border border-gray-700 rounded-lg p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Award className="w-12 h-12 text-orange-500" />
              <div>
                <h4 className="text-lg font-semibold text-white">{cert.nombre}</h4>
                <p className="text-sm text-gray-400">Folio: {cert.folio}</p>
                <p className="text-sm text-gray-400">Expedido: {cert.fecha}</p>
              </div>
            </div>
            <button className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors">
              Descargar PDF
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// ====================================================================
// TAB: SESIONES DEL INSTRUCTOR
// ====================================================================

const InstructorSesionesTab: React.FC<{ usuario: Usuario }> = ({ usuario }) => {
  const sesiones = [
    { id: 1, curso: 'Seguridad Industrial', fecha: '20 Nov 2025', hora: '09:00 AM', estudiantes: 25 },
    { id: 2, curso: 'Primeros Auxilios', fecha: '22 Nov 2025', hora: '02:00 PM', estudiantes: 18 },
    { id: 3, curso: 'Rescate Industrial', fecha: '25 Nov 2025', hora: '10:00 AM', estudiantes: 15 },
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-white mb-4">Próximas Sesiones ({sesiones.length})</h3>

      <div className="grid gap-4">
        {sesiones.map((sesion) => (
          <div key={sesion.id} className="bg-gray-900 border border-gray-700 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-lg font-semibold text-white">{sesion.curso}</h4>
                <div className="flex gap-4 text-sm text-gray-400 mt-2">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {sesion.fecha}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {sesion.hora}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {sesion.estudiantes} estudiantes
                  </span>
                </div>
              </div>
              <button className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors">
                Ver Detalles
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ====================================================================
// TAB: ACTIVIDAD DEL ADMIN
// ====================================================================

const AdminActividadTab: React.FC<{ usuario: Usuario }> = ({ usuario }) => {
  const actividades = [
    { id: 1, accion: 'Modificó usuario', detalle: 'Cambió rol de estudiante a instructor', fecha: '18 Nov 2025 10:30 AM' },
    { id: 2, accion: 'Creó curso', detalle: 'Nuevo curso "Seguridad Avanzada"', fecha: '17 Nov 2025 03:15 PM' },
    { id: 3, accion: 'Aprobó certificación', detalle: 'Certificado DC3 para Jorge Martínez', fecha: '16 Nov 2025 11:00 AM' },
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-white mb-4">Actividad Reciente</h3>

      <div className="space-y-3">
        {actividades.map((act) => (
          <div key={act.id} className="bg-gray-900 border border-gray-700 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Activity className="w-5 h-5 text-orange-500 mt-1" />
              <div className="flex-1">
                <h4 className="text-white font-medium">{act.accion}</h4>
                <p className="text-sm text-gray-400 mt-1">{act.detalle}</p>
                <p className="text-xs text-gray-500 mt-1">{act.fecha}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ====================================================================
// TAB: PERMISOS DEL ADMIN
// ====================================================================

const AdminPermisosTab: React.FC<{ usuario: Usuario }> = ({ usuario }) => {
  const permisos = [
    { id: 1, nombre: 'Gestión de usuarios', activo: true },
    { id: 2, nombre: 'Gestión de cursos', activo: true },
    { id: 3, nombre: 'Aprobación de certificados', activo: true },
    { id: 4, nombre: 'Configuración del sistema', activo: true },
    { id: 5, nombre: 'Reportes financieros', activo: false },
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-white mb-4">Permisos de Administrador</h3>

      <div className="space-y-3">
        {permisos.map((permiso) => (
          <div key={permiso.id} className="bg-gray-900 border border-gray-700 rounded-lg p-4 flex items-center justify-between">
            <span className="text-white">{permiso.nombre}</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" checked={permiso.activo} readOnly />
              <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

// ====================================================================
// COMPONENTES AUXILIARES
// ====================================================================

const InfoCard: React.FC<{ icon: React.ReactNode; label: string; value: string; className?: string }> = 
  ({ icon, label, value, className = '' }) => (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-4">
      <div className="flex items-center gap-3">
        <div className={`text-gray-400 ${className}`}>{icon}</div>
        <div>
          <p className="text-sm text-gray-400">{label}</p>
          <p className={`text-white font-medium ${className}`}>{value}</p>
        </div>
      </div>
    </div>
  );

const StatCard: React.FC<{ label: string; value: string | number; icon: React.ReactNode; color: string }> = 
  ({ label, value, icon, color }) => (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-4">
      <div className="flex items-center justify-between mb-2">
        <div className={color}>{icon}</div>
        <span className={`text-2xl font-bold ${color}`}>{value}</span>
      </div>
      <p className="text-sm text-gray-400">{label}</p>
    </div>
  );
