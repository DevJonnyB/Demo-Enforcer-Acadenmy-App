import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Users, Plus, Edit2, Trash2, Search, Building, UserCheck, UserX, Shield
} from 'lucide-react';

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  role: 'admin' | 'instructor' | 'student' | 'company_admin';
  status: 'active' | 'inactive' | 'suspended';
  joinDate: string;
  courses: number;
  avatar?: string;
}

const MOCK_USERS: User[] = [
  {
    id: '1',
    name: 'Administrador Principal',
    email: 'admin@enforcerg.com.mx',
    phone: '+52 123 456 7890',
    company: 'Enforcer Academy',
    role: 'admin',
    status: 'active',
    joinDate: '2024-01-01',
    courses: 0,
  },
  {
    id: '2',
    name: 'Dr. Rafael Rodríguez',
    email: 'rafael@enforcerg.com.mx',
    phone: '+52 987 654 3210',
    company: 'Enforcer Academy',
    role: 'instructor',
    status: 'active',
    joinDate: '2024-02-15',
    courses: 5,
  },
  {
    id: '3',
    name: 'Ing. Saileth Cortez',
    email: 'saileth@enforcerg.com.mx',
    phone: '+52 555 123 4567',
    company: 'Enforcer Academy',
    role: 'instructor',
    status: 'active',
    joinDate: '2024-03-10',
    courses: 3,
  },
  {
    id: '4',
    name: 'Carlos Mendoza López',
    email: 'carlos.mendoza@ramsa.com.mx',
    phone: '+52 666 789 1234',
    company: 'Ramsa Energy',
    role: 'student',
    status: 'active',
    joinDate: '2024-06-20',
    courses: 2,
  },
  {
    id: '5',
    name: 'Ana García Martínez',
    email: 'ana.garcia@petronorte.com.mx',
    phone: '+52 777 890 2345',
    company: 'Petro Norte',
    role: 'company_admin',
    status: 'active',
    joinDate: '2024-07-05',
    courses: 0,
  },
];

export const UsersManagementTab: React.FC = () => {
  const [_users, _setUsers] = useState<User[]>(MOCK_USERS);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<'all' | 'admin' | 'instructor' | 'student' | 'company_admin'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive' | 'suspended'>('all');
  const [_selectedUser, setSelectedUser] = useState<User | null>(null);
  const [_showModal, setShowModal] = useState(false);

  const filteredUsers = useMemo(() => {
    return MOCK_USERS.filter(user => {
      const matchesSearch = 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.company.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = filterRole === 'all' || user.role === filterRole;
      const matchesStatus = filterStatus === 'all' || user.status === filterStatus;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [searchTerm, filterRole, filterStatus]);

  const stats = useMemo(() => {
    return {
      total: MOCK_USERS.length,
      active: MOCK_USERS.filter((u: User) => u.status === 'active').length,
      instructors: MOCK_USERS.filter((u: User) => u.role === 'instructor').length,
      students: MOCK_USERS.filter((u: User) => u.role === 'student').length,
    };
  }, []);

  const getRoleLabel = (role: User['role']) => {
    const labels = {
      admin: 'Administrador',
      instructor: 'Instructor',
      student: 'Estudiante',
      company_admin: 'Admin Empresa',
    };
    return labels[role];
  };

  const getRoleBadgeColor = (role: User['role']) => {
    const colors = {
      admin: 'bg-red-100 text-red-700 dark:bg-red-900/30',
      instructor: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30',
      student: 'bg-green-100 text-green-700 dark:bg-green-900/30',
      company_admin: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30',
    };
    return colors[role];
  };

  const getStatusBadge = (status: User['status']) => {
    const badges = {
      active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 flex items-center gap-1',
      inactive: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 flex items-center gap-1',
      suspended: 'bg-red-100 text-red-700 dark:bg-red-900/30 flex items-center gap-1',
    };
    return badges[status];
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Usuarios', value: stats.total, icon: Users, color: 'from-blue-600 to-cyan-500' },
          { label: 'Usuarios Activos', value: stats.active, icon: UserCheck, color: 'from-green-600 to-emerald-500' },
          { label: 'Instructores', value: stats.instructors, icon: Shield, color: 'from-orange-600 to-amber-500' },
          { label: 'Estudiantes', value: stats.students, icon: Users, color: 'from-purple-600 to-pink-500' },
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={idx}
              whileHover={{ y: -4 }}
              className={`bg-gradient-to-br ${stat.color} p-6 rounded-xl text-white shadow-lg`}
            >
              <div className="flex items-center justify-between mb-2">
                <Icon className="w-6 h-6 opacity-75" />
                <span className="text-xs opacity-75 uppercase font-bold tracking-wider">{stat.label}</span>
              </div>
              <p className="text-3xl font-bold">{stat.value}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Search & Filter */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nombre, email o empresa..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setSelectedUser(null);
              setShowModal(true);
            }}
            className="px-4 py-2.5 bg-gradient-to-r from-orange-600 to-orange-700 text-white rounded-lg hover:shadow-lg transition-shadow font-medium flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Nuevo Usuario</span>
          </motion.button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          <div className="flex gap-1">
            {['all', 'admin', 'instructor', 'student', 'company_admin'].map((role) => (
              <button
                key={role}
                onClick={() => setFilterRole(role as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  filterRole === role
                    ? 'bg-orange-600 text-white shadow-lg'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200'
                }`}
              >
                {role === 'all' ? 'Todos' : role === 'company_admin' ? 'Admin Empresa' : role}
              </button>
            ))}
          </div>

          <div className="flex gap-1 ml-auto">
            {['all', 'active', 'inactive', 'suspended'].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  filterStatus === status
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200'
                }`}
              >
                {status === 'all' ? 'Todos' : status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-gray-900 dark:to-gray-800 border-b">
              <tr>
                <th className="px-6 py-4 text-left font-bold text-gray-900 dark:text-white">Usuario</th>
                <th className="px-6 py-4 text-left font-bold text-gray-900 dark:text-white hidden sm:table-cell">Email</th>
                <th className="px-6 py-4 text-left font-bold text-gray-900 dark:text-white hidden md:table-cell">Empresa</th>
                <th className="px-6 py-4 text-left font-bold text-gray-900 dark:text-white">Rol</th>
                <th className="px-6 py-4 text-center font-bold text-gray-900 dark:text-white">Estado</th>
                <th className="px-6 py-4 text-center font-bold text-gray-900 dark:text-white">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredUsers.map((user) => (
                <motion.tr
                  key={user.id}
                  whileHover={{ backgroundColor: 'rgba(224, 90, 42, 0.05)' }}
                  className="dark:hover:bg-gray-700/50"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center text-white font-bold">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">{user.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">ID: {user.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 hidden sm:table-cell">
                    <p className="text-sm text-gray-600 dark:text-gray-400">{user.email}</p>
                  </td>
                  <td className="px-6 py-4 hidden md:table-cell">
                    <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center space-x-1">
                      <Building className="w-4 h-4" />
                      <span>{user.company}</span>
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${getRoleBadgeColor(user.role)}`}>
                      {getRoleLabel(user.role)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 ${getStatusBadge(user.status)}`}>
                      {user.status === 'active' ? <UserCheck className="w-3 h-3" /> : <UserX className="w-3 h-3" />}
                      {user.status === 'active' ? 'Activo' : user.status === 'inactive' ? 'Inactivo' : 'Suspendido'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex justify-center gap-2">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          setSelectedUser(user);
                          setShowModal(true);
                        }}
                        className="p-2 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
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
      </div>

      {filteredUsers.length === 0 && (
        <div className="text-center py-12">
          <Users className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">No se encontraron usuarios con los filtros seleccionados</p>
        </div>
      )}
    </div>
  );
};
