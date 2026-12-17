// src/features/admin/components/AdminUsuariosTabMejorado.tsx
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Users, GraduationCap, BookOpen, Award, Search, Plus,
  Edit2, Trash2, Mail, Phone, UserPlus, X, Filter,
  Download, CheckCircle, XCircle,
  Clock, TrendingUp, Eye, Loader2, RefreshCw
} from 'lucide-react';
import type { BackendAdminUser, BackendRole } from '../../../services/adminUsersApi';
import { fetchAdminUsers, updateAdminUser } from '../../../services/adminUsersApi';
import { useAuth } from '../../../contexts/AuthContext';
import { AdminUserDetailPanel } from './AdminUserDetailPanel';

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
  is_active?: boolean;
  is_verified?: boolean;
}

interface FormData {
  nombre: string;
  email: string;
  rol: UsuarioRol;
  telefono: string;
  direccion: string;
  titulo?: string;
  especializacion?: string;
}

interface StatsCardProps {
  label: string;
  value: number;
  change?: number;
  icon: React.ElementType;
  gradient: string;
  delay: number;
}

// ====================================================================
// COMPONENTES AUXILIARES
// ====================================================================

const StatsCard: React.FC<StatsCardProps> = ({ label, value, change, icon: Icon, gradient, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className={`bg-gradient-to-br ${gradient} rounded-2xl p-6 border border-white/20 shadow-lg relative overflow-hidden group`}
  >
    <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
    <div className="relative">
      <div className="flex items-center justify-between mb-3">
        <Icon className="w-10 h-10 text-white/80" />
        {change !== undefined && (
          <span className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${
            change >= 0 ? 'bg-green-500/20 text-green-200' : 'bg-red-500/20 text-red-200'
          }`}>
            <TrendingUp className={`w-3 h-3 ${change < 0 ? 'rotate-180' : ''}`} />
            {Math.abs(change)}%
          </span>
        )}
      </div>
      <p className="text-3xl font-bold text-white mb-1">{value.toLocaleString()}</p>
      <p className="text-sm text-white/70 font-medium">{label}</p>
    </div>
  </motion.div>
);

// ====================================================================
// AYUDANTES DE MAPEO PARA DATOS REALES
// ====================================================================

const roleLabels: Record<UsuarioRol, string> = {
  estudiante: 'Estudiante',
  instructor: 'Instructor',
  admin: 'Administrador',
};

const roleBadgeClasses: Record<UsuarioRol, string> = {
  estudiante: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  instructor: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
  admin: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
};

const backendRoleToUi = (role: BackendRole): UsuarioRol => {
  switch (role) {
    case 'admin':
      return 'admin';
    case 'instructor':
      return 'instructor';
    default:
      return 'estudiante';
  }
};

const uiRoleToBackend = (role: UsuarioRol): BackendRole => {
  switch (role) {
    case 'admin':
      return 'admin';
    case 'instructor':
      return 'instructor';
    default:
      return 'student';
  }
};

const resolveStatus = (isActive?: boolean, isVerified?: boolean): Usuario['estatus'] => {
  if (isActive === false) return 'inactivo';
  if (isVerified === false) return 'pendiente';
  return 'activo';
};

const mapBackendUserToUsuario = (user: BackendAdminUser): Usuario => {
  const perfil = user.perfil ?? undefined;
  const instructor = user.instructor ?? undefined;
  const nombre = user.full_name ?? perfil?.nombre ?? user.nombre ?? user.email;
  const especializacion = instructor?.especialidades?.[0] ?? perfil?.area_especializacion;

  return {
    id: user.id,
    nombre,
    email: user.email,
    rol: backendRoleToUi(user.rol),
    telefono: user.telefono ?? perfil?.telefono,
    direccion: perfil?.direccion,
    fechaRegistro: user.created_at,
    estatus: resolveStatus(user.is_active, user.is_verified),
    ultimaConexion: user.last_sign_in_at ?? undefined,
    titulo: instructor?.titulo,
  especializacion,
  experiencia: instructor?.experiencia,
    is_active: user.is_active,
    is_verified: user.is_verified,
  };
};

// ====================================================================
// COMPONENTE PRINCIPAL
// ====================================================================

const AdminUsuariosTabMejorado: React.FC = () => {
  const { refreshSession, getDashboardPath, user } = useAuth();
  const navigate = useNavigate();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRol, setFilterRol] = useState<'todos' | UsuarioRol>('todos');
  const [filterEstatus, setFilterEstatus] = useState<'todos' | 'activo' | 'inactivo' | 'pendiente'>('todos');
  const [showModal, setShowModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [editingUser, setEditingUser] = useState<Usuario | null>(null);
  const [viewingUser, setViewingUser] = useState<Usuario | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  
  const [formData, setFormData] = useState<FormData>({
    nombre: '',
    email: '',
    rol: 'estudiante',
    telefono: '',
    direccion: '',
    titulo: '',
    especializacion: '',
  });

  const loadUsuarios = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminUsers();
      setUsuarios(data.map(mapBackendUserToUsuario));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron cargar los usuarios');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsuarios();
  }, [loadUsuarios]);

  // Filtrado mejorado
  const filteredUsuarios = useMemo(() => {
    return usuarios.filter((user) => {
      const matchesSearch =
        user.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRol = filterRol === 'todos' || user.rol === filterRol;
      const matchesEstatus = filterEstatus === 'todos' || user.estatus === filterEstatus;
      return matchesSearch && matchesRol && matchesEstatus;
    });
  }, [usuarios, searchTerm, filterRol, filterEstatus]);

  // Stats mejoradas
  const stats = useMemo(() => {
    const estudiantes = usuarios.filter((u) => u.rol === 'estudiante');
    const instructores = usuarios.filter((u) => u.rol === 'instructor');
    const administradores = usuarios.filter((u) => u.rol === 'admin');
    const activos = usuarios.filter((u) => u.estatus === 'activo');
    const pendientes = usuarios.filter((u) => u.estatus === 'pendiente').length;
    const total = usuarios.length;
    
    return {
      total,
      estudiantes: estudiantes.length,
      instructores: instructores.length,
      administradores: administradores.length,
      activos: activos.length,
      pendientes,
      tasa_activacion: total > 0 ? ((activos.length / total) * 100).toFixed(1) : '0'
    };
  }, [usuarios]);

  const handleOpenModal = (user?: Usuario) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
        telefono: user.telefono || '',
        direccion: user.direccion || '',
        titulo: user.titulo || '',
        especializacion: user.especializacion || '',
      });
    } else {
      setEditingUser(null);
      setFormData({
        nombre: '',
        email: '',
        rol: 'estudiante',
        telefono: '',
        direccion: '',
        titulo: '',
        especializacion: '',
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingUser(null);
    setIsSaving(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) {
      toast('La creación manual de usuarios se habilitará próximamente');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        full_name: formData.nombre,
        email: formData.email,
        telefono: formData.telefono,
        rol: uiRoleToBackend(formData.rol),
        direccion: formData.direccion,
        titulo: formData.titulo,
        especializacion: formData.especializacion,
      };

      const updated = await updateAdminUser(editingUser.id, payload);
      const mapped = mapBackendUserToUsuario(updated);
      setUsuarios((prev) => prev.map((u) => (u.id === mapped.id ? mapped : u)));
      
      // Refrescar sesión para obtener los datos actualizados del backend
      await refreshSession();
      
      // Verificar si se cambió el rol del usuario actual
      const isCurrentUser = user?.id === editingUser.id || user?.email === editingUser.email;
      if (isCurrentUser) {
        // Esperar un momento para que la sesión se actualice
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Redirigir al dashboard correspondiente al nuevo rol
        const newDashboard = getDashboardPath();
        toast.success('Tu rol ha cambiado. Redirigiendo...');
        handleCloseModal();
        navigate(newDashboard, { replace: true });
        window.location.reload(); // Forzar recarga completa para actualizar todo el contexto
      } else {
        toast.success('Usuario actualizado correctamente');
        handleCloseModal();
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo actualizar el usuario');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const user = usuarios.find((u) => u.id === id);
    if (!user) return;
    const confirm = window.confirm(`¿Desactivar a ${user.nombre}? Podrás reactivarlo más tarde.`);
    if (!confirm) return;

    try {
      const updated = await updateAdminUser(id, { is_active: false });
      const mapped = mapBackendUserToUsuario(updated);
      setUsuarios((prev) => prev.map((u) => (u.id === id ? mapped : u)));
      toast.success('Usuario desactivado');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo desactivar el usuario');
    }
  };

  const handleExportCSV = () => {
    const csv = [
      ['Nombre', 'Email', 'Rol', 'Teléfono', 'Estatus', 'Fecha Registro'].join(','),
      ...filteredUsuarios.map(u => 
        [u.nombre, u.email, roleLabels[u.rol], u.telefono || '', u.estatus, u.fechaRegistro ?? ''].join(',')
      )
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `usuarios-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <Users className="w-8 h-8 text-[#E05A2A]" />
            Gestión de Usuarios
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Administra estudiantes e instructores de la plataforma
          </p>
        </div>
        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleExportCSV}
            className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Exportar CSV
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={loadUsuarios}
            disabled={loading}
            className="px-6 py-2 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] text-white rounded-xl font-bold hover:shadow-lg transition flex items-center gap-2 disabled:opacity-70"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Sincronizando...' : 'Sincronizar'}
          </motion.button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          label="Total Usuarios"
          value={stats.total}
          change={12.5}
          icon={Users}
          gradient="from-blue-500 to-blue-600"
          delay={0}
        />
        <StatsCard
          label="Estudiantes"
          value={stats.estudiantes}
          change={8.3}
          icon={GraduationCap}
          gradient="from-green-500 to-emerald-600"
          delay={0.1}
        />
        <StatsCard
          label="Instructores"
          value={stats.instructores}
          change={5.1}
          icon={BookOpen}
          gradient="from-purple-500 to-purple-600"
          delay={0.2}
        />
        <StatsCard
          label="Usuarios Activos"
          value={stats.activos}
          change={15.7}
          icon={CheckCircle}
          gradient="from-orange-500 to-[#E05A2A]"
          delay={0.3}
        />
      </div>

      {/* Filters + Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border dark:border-gray-700"
      >
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nombre o email..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
            />
          </div>

          {/* Filter Toggle */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-3 border rounded-xl font-semibold transition flex items-center gap-2 ${
              showFilters
                ? 'bg-[#E05A2A] border-[#E05A2A] text-white'
                : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300'
            }`}
          >
            <Filter className="w-5 h-5" />
            Filtros
          </motion.button>
        </div>

        {/* Expandable Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-4 pt-4 border-t dark:border-gray-700 overflow-hidden"
            >
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Rol
                  </label>
                  <select
                    value={filterRol}
                    onChange={(e) => setFilterRol(e.target.value as typeof filterRol)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
                  >
                    <option value="todos">Todos los Roles</option>
                    <option value="estudiante">Estudiantes</option>
                    <option value="instructor">Instructores</option>
                    <option value="admin">Administradores</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Estatus
                  </label>
                  <select
                    value={filterEstatus}
                    onChange={(e) => setFilterEstatus(e.target.value as typeof filterEstatus)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
                  >
                    <option value="todos">Todos los Estatus</option>
                    <option value="activo">Activos</option>
                    <option value="inactivo">Inactivos</option>
                    <option value="pendiente">Pendientes</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setFilterRol('todos');
                      setFilterEstatus('todos');
                      setSearchTerm('');
                    }}
                    className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                  >
                    Limpiar Filtros
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 px-6 py-4 rounded-2xl">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <p>{error}</p>
            <button
              onClick={loadUsuarios}
              className="px-4 py-2 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-500 transition"
            >
              Reintentar sincronización
            </button>
          </div>
        </div>
      )}

      {/* Users Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 overflow-hidden"
      >
        <div className="overflow-x-auto">
          {loading ? (
            <div className="py-16 flex flex-col items-center gap-3 text-gray-500 dark:text-gray-300">
              <Loader2 className="w-8 h-8 animate-spin text-[#E05A2A]" />
              <p>Sincronizando usuarios reales...</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 border-b dark:border-gray-600">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                    Usuario
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                    Rol
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                    Contacto
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                    Estatus
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                    Última Conexión
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredUsuarios.map((user, index) => (
                  <motion.tr
                    key={user.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition group"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#E05A2A] to-[#d14a20] flex items-center justify-center text-white font-bold text-lg shadow-lg">
                          {user.nombre.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 dark:text-white">
                            {user.nombre}
                          </p>
                          {user.especializacion && (
                            <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                              <Award className="w-3 h-3" />
                              {user.especializacion}
                            </p>
                          )}
                          {user.direccion && (
                            <p className="text-xs text-gray-500 dark:text-gray-400">{user.direccion}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold w-fit ${roleBadgeClasses[user.rol]}`}>
                          {roleLabels[user.rol]}
                        </span>
                        {user.experiencia && (
                          <p className="text-xs text-gray-500 dark:text-gray-400">{user.experiencia}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                          <Mail className="w-4 h-4 text-gray-400" />
                          {user.email}
                        </div>
                        {user.telefono && (
                          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <Phone className="w-4 h-4 text-gray-400" />
                            {user.telefono}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 ${
                          user.estatus === 'activo'
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            : user.estatus === 'inactivo'
                            ? 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                            : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                        }`}
                      >
                        {user.estatus === 'activo' && <CheckCircle className="w-3 h-3" />}
                        {user.estatus === 'inactivo' && <XCircle className="w-3 h-3" />}
                        {user.estatus === 'pendiente' && <Clock className="w-3 h-3" />}
                        {user.estatus.charAt(0).toUpperCase() + user.estatus.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                      {user.ultimaConexion ? (
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          {new Date(user.ultimaConexion).toLocaleDateString('es-MX', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </div>
                      ) : (
                        <span className="text-gray-400">Sin conexión</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleOpenModal(user)}
                          className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition"
                          title="Editar"
                        >
                          <Edit2 className="w-4 h-4" />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition"
                          title="Ver detalles"
                          onClick={() => setViewingUser(user)}
                        >
                          <Eye className="w-4 h-4" />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleDelete(user.id)}
                          className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                          title="Desactivar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </motion.button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Empty State */}
        {filteredUsuarios.length === 0 && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <Users className="w-20 h-20 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              No se encontraron usuarios
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Intenta ajustar los filtros de búsqueda
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setFilterRol('todos');
                setFilterEstatus('todos');
              }}
              className="px-6 py-2 bg-[#E05A2A] text-white rounded-xl font-semibold hover:bg-[#d14a20] transition"
            >
              Limpiar filtros
            </button>
          </motion.div>
        )}

        {/* Pagination Info */}
        {filteredUsuarios.length > 0 && !loading && (
          <div className="border-t dark:border-gray-700 px-6 py-4 bg-gray-50 dark:bg-gray-800/50">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Mostrando <span className="font-bold text-gray-900 dark:text-white">{filteredUsuarios.length}</span> de{' '}
              <span className="font-bold text-gray-900 dark:text-white">{usuarios.length}</span> usuarios
            </p>
          </div>
        )}
      </motion.div>

      {/* Modal (igual que antes pero con mejores animaciones) */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-[100] p-4 backdrop-blur-sm"
            onClick={handleCloseModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="border-b dark:border-gray-700 p-6 bg-gradient-to-r from-[#E05A2A]/10 to-[#d14a20]/10">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                      <UserPlus className="w-6 h-6 text-[#E05A2A]" />
                      {editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                      Complete los datos del usuario
                    </p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handleCloseModal}
                    className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                  >
                    <X className="w-6 h-6 text-gray-500" />
                  </motion.button>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-900 dark:text-white mb-2">
                      Nombre Completo *
                    </label>
                    <input
                      type="text"
                      value={formData.nombre}
                      onChange={(e) =>
                        setFormData({ ...formData, nombre: e.target.value })
                      }
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-900 dark:text-white mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-900 dark:text-white mb-2">
                      Rol *
                    </label>
                    <select
                      value={formData.rol}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          rol: e.target.value as UsuarioRol,
                        })
                      }
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
                      required
                    >
                      <option value="estudiante">Estudiante</option>
                      <option value="instructor">Instructor</option>
                      <option value="admin">Administrador</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-900 dark:text-white mb-2">
                      Teléfono
                    </label>
                    <input
                      type="tel"
                      value={formData.telefono}
                      onChange={(e) =>
                        setFormData({ ...formData, telefono: e.target.value })
                      }
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-gray-900 dark:text-white mb-2">
                      Dirección
                    </label>
                    <input
                      type="text"
                      value={formData.direccion}
                      onChange={(e) =>
                        setFormData({ ...formData, direccion: e.target.value })
                      }
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
                    />
                  </div>

                  {formData.rol === 'instructor' && (
                    <>
                      <div>
                        <label className="block text-sm font-bold text-gray-900 dark:text-white mb-2">
                          Título
                        </label>
                        <input
                          type="text"
                          value={formData.titulo}
                          onChange={(e) =>
                            setFormData({ ...formData, titulo: e.target.value })
                          }
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
                          placeholder="Ej: Ing. Petrolero"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-gray-900 dark:text-white mb-2">
                          Especialización
                        </label>
                        <input
                          type="text"
                          value={formData.especializacion}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              especializacion: e.target.value,
                            })
                          }
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
                          placeholder="Ej: Geología Petrolera"
                        />
                      </div>
                    </>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition font-bold"
                  >
                    Cancelar
                  </button>
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={isSaving}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] text-white rounded-xl font-bold hover:shadow-lg transition disabled:opacity-70"
                  >
                    {isSaving ? 'Guardando...' : editingUser ? 'Guardar Cambios' : 'Crear Usuario'}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Panel de Detalles del Usuario */}
      {viewingUser && (
        <AdminUserDetailPanel 
          usuario={viewingUser} 
          onClose={() => setViewingUser(null)} 
        />
      )}
    </div>
  );
};

export default AdminUsuariosTabMejorado;
