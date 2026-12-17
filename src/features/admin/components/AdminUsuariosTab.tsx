// ================================================
// ENFORCER ACADEMY - AdminUsuariosTab.tsx
// Gestión completa de usuarios: Estudiantes e Instructores
// Incluye los 11 instructores de instructors.ts
// ================================================

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  UserPlus,
  Users,
  GraduationCap,
  BookOpen,
  Mail,
  Phone,
  Award,
  X,
} from 'lucide-react';
import { instructors as instructorsData } from '../../../data/instructors';

// ====================================================================
// INTERFACES
// ====================================================================

interface Usuario {
  id: string;
  nombre: string;
  email: string;
  rol: 'estudiante' | 'instructor';
  telefono?: string;
  direccion?: string;
  fechaRegistro: string;
  estatus: 'activo' | 'inactivo' | 'pendiente';
  // Para instructores
  titulo?: string;
  especializacion?: string;
  cursosImpartidos?: number;
  experiencia?: string;
}

interface FormData {
  nombre: string;
  email: string;
  rol: 'estudiante' | 'instructor';
  telefono: string;
  direccion: string;
  titulo?: string;
  especializacion?: string;
}

// ====================================================================
// DATOS MOCK
// ====================================================================

// Estudiantes mock
const ESTUDIANTES_MOCK: Usuario[] = [
  {
    id: '1',
    nombre: 'Juan Pérez García',
    email: 'juan.perez@example.com',
    rol: 'estudiante',
    telefono: '555-1234',
    direccion: 'Ciudad de México',
    fechaRegistro: '2025-09-15',
    estatus: 'activo',
  },
  {
    id: '2',
    nombre: 'María González López',
    email: 'maria.gonzalez@example.com',
    rol: 'estudiante',
    telefono: '555-5678',
    direccion: 'Monterrey',
    fechaRegistro: '2025-09-20',
    estatus: 'activo',
  },
  {
    id: '3',
    nombre: 'Carlos Ramírez Soto',
    email: 'carlos.ramirez@example.com',
    rol: 'estudiante',
    telefono: '555-9012',
    direccion: 'Guadalajara',
    fechaRegistro: '2025-10-01',
    estatus: 'pendiente',
  },
];

// Convertir instructores de instructors.ts a formato Usuario
const INSTRUCTORES_REALES: Usuario[] = instructorsData.map((inst) => ({
  id: `inst-${inst.id}`,
  nombre: inst.name,
  email: `${inst.name.toLowerCase().replace(/ /g, '.')}@enforcera academy.com`,
  rol: 'instructor',
  telefono: '555-' + String(1000 + inst.id).padStart(4, '0'),
  direccion: 'México',
  fechaRegistro: '2025-01-01',
  estatus: 'activo',
  titulo: inst.title,
  especializacion: inst.especializacion,
  experiencia: inst.experiencia,
  cursosImpartidos: Math.floor(Math.random() * 15) + 5,
}));

// ====================================================================
// COMPONENTE PRINCIPAL
// ====================================================================

const AdminUsuariosTab: React.FC = () => {
  const [usuarios, setUsuarios] = useState<Usuario[]>([
    ...ESTUDIANTES_MOCK,
    ...INSTRUCTORES_REALES,
  ]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRol, setFilterRol] = useState<'todos' | 'estudiante' | 'instructor'>(
    'todos'
  );
  const [filterEstatus, setFilterEstatus] = useState<
    'todos' | 'activo' | 'inactivo' | 'pendiente'
  >('todos');
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<Usuario | null>(null);
  const [formData, setFormData] = useState<FormData>({
    nombre: '',
    email: '',
    rol: 'estudiante',
    telefono: '',
    direccion: '',
    titulo: '',
    especializacion: '',
  });

  // Filtrado
  const filteredUsuarios = useMemo(() => {
    return usuarios.filter((user) => {
      const matchesSearch =
        user.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRol = filterRol === 'todos' || user.rol === filterRol;
      const matchesEstatus =
        filterEstatus === 'todos' || user.estatus === filterEstatus;
      return matchesSearch && matchesRol && matchesEstatus;
    });
  }, [usuarios, searchTerm, filterRol, filterEstatus]);

  // Stats
  const stats = useMemo(() => {
    return {
      total: usuarios.length,
      estudiantes: usuarios.filter((u) => u.rol === 'estudiante').length,
      instructores: usuarios.filter((u) => u.rol === 'instructor').length,
      activos: usuarios.filter((u) => u.estatus === 'activo').length,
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
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      // Editar
      setUsuarios(
        usuarios.map((u) =>
          u.id === editingUser.id
            ? {
                ...u,
                ...formData,
              }
            : u
        )
      );
    } else {
      // Crear nuevo
      const newUser: Usuario = {
        id: `user-${Date.now()}`,
        ...formData,
        fechaRegistro: new Date().toISOString().split('T')[0],
        estatus: 'pendiente',
        cursosImpartidos: formData.rol === 'instructor' ? 0 : undefined,
      };
      setUsuarios([...usuarios, newUser]);
    }
    handleCloseModal();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('¿Estás seguro de eliminar este usuario?')) {
      setUsuarios(usuarios.filter((u) => u.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 dark:from-blue-500/20 dark:to-blue-600/10 rounded-xl p-6 border border-blue-200 dark:border-blue-800"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Total Usuarios
              </p>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                {stats.total}
              </p>
            </div>
            <Users className="w-12 h-12 text-blue-500 opacity-20" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-green-500/10 to-green-600/5 dark:from-green-500/20 dark:to-green-600/10 rounded-xl p-6 border border-green-200 dark:border-green-800"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Estudiantes
              </p>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                {stats.estudiantes}
              </p>
            </div>
            <GraduationCap className="w-12 h-12 text-green-500 opacity-20" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 dark:from-purple-500/20 dark:to-purple-600/10 rounded-xl p-6 border border-purple-200 dark:border-purple-800"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Instructores
              </p>
              <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                {stats.instructores}
              </p>
            </div>
            <BookOpen className="w-12 h-12 text-purple-500 opacity-20" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 dark:from-orange-500/20 dark:to-orange-600/10 rounded-xl p-6 border border-orange-200 dark:border-orange-800"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Activos</p>
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                {stats.activos}
              </p>
            </div>
            <Award className="w-12 h-12 text-orange-500 opacity-20" />
          </div>
        </motion.div>
      </div>

      {/* Filters + Actions */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border dark:border-gray-700">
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

          {/* Filters */}
          <select
            value={filterRol}
            onChange={(e) =>
              setFilterRol(e.target.value as typeof filterRol)
            }
            className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
          >
            <option value="todos">Todos los Roles</option>
            <option value="estudiante">Estudiantes</option>
            <option value="instructor">Instructores</option>
          </select>

          <select
            value={filterEstatus}
            onChange={(e) =>
              setFilterEstatus(e.target.value as typeof filterEstatus)
            }
            className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
          >
            <option value="todos">Todos los Estatus</option>
            <option value="activo">Activos</option>
            <option value="inactivo">Inactivos</option>
            <option value="pendiente">Pendientes</option>
          </select>

          {/* Add Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleOpenModal()}
            className="px-6 py-3 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] text-white rounded-xl font-bold hover:shadow-lg transition flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-5 h-5" />
            Nuevo Usuario
          </motion.button>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700 border-b dark:border-gray-600">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  Usuario
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  Rol
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  Contacto
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  Estatus
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  Registro
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredUsuarios.map((user) => (
                <motion.tr
                  key={user.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#E05A2A] to-[#d14a20] flex items-center justify-center text-white font-bold">
                        {user.nombre.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {user.nombre}
                        </p>
                        {user.titulo && (
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {user.titulo}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        user.rol === 'instructor'
                          ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                          : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                      }`}
                    >
                      {user.rol === 'instructor' ? 'Instructor' : 'Estudiante'}
                    </span>
                    {user.cursosImpartidos !== undefined && (
                      <p className="text-xs text-gray-500 mt-1">
                        {user.cursosImpartidos} cursos
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <Mail className="w-4 h-4" />
                        {user.email}
                      </div>
                      {user.telefono && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                          <Phone className="w-4 h-4" />
                          {user.telefono}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        user.estatus === 'activo'
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          : user.estatus === 'inactivo'
                          ? 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                          : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                      }`}
                    >
                      {user.estatus.charAt(0).toUpperCase() + user.estatus.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                    {new Date(user.fechaRegistro).toLocaleDateString('es-MX')}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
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
                        onClick={() => handleDelete(user.id)}
                        className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsuarios.length === 0 && (
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              No se encontraron usuarios
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Intenta ajustar los filtros de búsqueda
            </p>
          </div>
        )}
      </div>

      {/* Modal */}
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
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="border-b dark:border-gray-700 p-6">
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
                  <button
                    onClick={handleCloseModal}
                    className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                  >
                    <X className="w-6 h-6 text-gray-500" />
                  </button>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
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
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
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
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                      Rol *
                    </label>
                    <select
                      value={formData.rol}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          rol: e.target.value as 'estudiante' | 'instructor',
                        })
                      }
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition"
                      required
                    >
                      <option value="estudiante">Estudiante</option>
                      <option value="instructor">Instructor</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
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
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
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
                        <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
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
                        <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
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
                    className="flex-1 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition font-semibold"
                  >
                    Cancelar
                  </button>
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] text-white rounded-xl font-bold hover:shadow-lg transition"
                  >
                    {editingUser ? 'Guardar Cambios' : 'Crear Usuario'}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminUsuariosTab;
