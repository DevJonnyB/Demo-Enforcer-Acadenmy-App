import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Users, Mail, Phone, BookOpen, Award, Filter, Download, Search, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface EstudianteDetalle {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  empresa: string;
  cursosActivos: number;
  cursosCompletados: number;
  certificaciones: number;
  progresoPromedio: number;
  fechaRegistro: string;
  status: 'activo' | 'inactivo' | 'suspendido';
}

const EstudiantesDetalladosPage: React.FC = () => {
  const navigate = useNavigate();
  const [filtroStatus, setFiltroStatus] = useState<string>('todos');
  const [busqueda, setBusqueda] = useState('');

  const estudiantes = useMemo<EstudianteDetalle[]>(() => {
    const nombres = [
      'Carlos Méndez', 'María González', 'Juan Pérez', 'Ana Martínez', 'Roberto Sánchez',
      'Laura Torres', 'Pedro Ramírez', 'Sofia López', 'Diego Hernández', 'Carmen Ruiz',
      'Miguel Ángel Castro', 'Patricia Flores', 'Jorge Luis Morales', 'Gabriela Ortiz', 'Fernando Silva',
      'Valeria Gutiérrez', 'Ricardo Vargas', 'Mónica Reyes', 'Alberto Cruz', 'Elena Jiménez'
    ];

    const empresas = ['Ramsa Energy', 'Petro Norte', 'Sigma Offshore', 'Kas Oil', 'Torreón Offshore', 'Pemex', 'Schlumberger'];
    const statusOptions: Array<'activo' | 'inactivo' | 'suspendido'> = ['activo', 'activo', 'activo', 'inactivo', 'suspendido'];

    return nombres.map((nombre, index) => {
      const baseDate = new Date();
      baseDate.setMonth(baseDate.getMonth() - Math.floor(Math.random() * 12));

      return {
        id: `estudiante-${index + 1}`,
        nombre,
        email: nombre.toLowerCase().replace(/ /g, '.') + '@' + empresas[index % empresas.length].toLowerCase().replace(/ /g, '') + '.com',
        telefono: `+52 ${Math.floor(Math.random() * 900 + 100)} ${Math.floor(Math.random() * 900 + 100)} ${Math.floor(Math.random() * 9000 + 1000)}`,
        empresa: empresas[index % empresas.length],
        cursosActivos: Math.floor(Math.random() * 4 + 1),
        cursosCompletados: Math.floor(Math.random() * 8),
        certificaciones: Math.floor(Math.random() * 5),
        progresoPromedio: Math.floor(Math.random() * 40 + 60),
        fechaRegistro: baseDate.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }),
        status: statusOptions[index % statusOptions.length],
      };
    });
  }, []);

  const estudiantesFiltrados = useMemo(() => {
    return estudiantes.filter(estudiante => {
      const pasaStatus = filtroStatus === 'todos' || estudiante.status === filtroStatus;
      const pasaBusqueda = busqueda === '' || 
        estudiante.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
        estudiante.email.toLowerCase().includes(busqueda.toLowerCase()) ||
        estudiante.empresa.toLowerCase().includes(busqueda.toLowerCase());
      return pasaStatus && pasaBusqueda;
    });
  }, [estudiantes, filtroStatus, busqueda]);

  const totales = useMemo(() => {
    const total = estudiantes.length;
    const activos = estudiantes.filter(e => e.status === 'activo').length;
    const inactivos = estudiantes.filter(e => e.status === 'inactivo').length;
    const promedioProgreso = Math.round(estudiantes.reduce((sum, e) => sum + e.progresoPromedio, 0) / total);

    return { total, activos, inactivos, promedioProgreso };
  }, [estudiantes]);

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
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                <Users className="w-8 h-8 text-blue-600" />
                Estudiantes Activos Detallados
              </h1>
              <p className="text-gray-500 dark:text-gray-400 mt-2">
                Gestión completa de estudiantes, progreso y certificaciones
              </p>
            </div>
            <button className="inline-flex items-center gap-2 rounded-xl bg-[#E05A2A] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#cf4d21]">
              <Download className="w-4 h-4" />
              Exportar Listado
            </button>
          </div>
        </div>

        {/* Tarjetas de resumen */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 p-3 text-white">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Total</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{totales.total}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 p-3 text-white">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Activos</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{totales.activos}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 p-3 text-white">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Inactivos</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{totales.inactivos}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-gradient-to-br from-purple-500 to-fuchsia-500 p-3 text-white">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Progreso Prom.</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{totales.promedioProgreso}%</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Filtros y búsqueda */}
        <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Filtros:</span>
            </div>
            <select
              value={filtroStatus}
              onChange={(e) => setFiltroStatus(e.target.value)}
              className="rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="todos">Todos los estados</option>
              <option value="activo">Activo</option>
              <option value="inactivo">Inactivo</option>
              <option value="suspendido">Suspendido</option>
            </select>
            <div className="flex-1 min-w-[300px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar por nombre, email o empresa..."
                  className="w-full rounded-lg border border-gray-300 bg-gray-50 pl-10 pr-4 py-2 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Tabla de estudiantes */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/60">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Estudiante</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Contacto</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Empresa</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Cursos</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Progreso</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Certificaciones</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Registro</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Estado</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {estudiantesFiltrados.map((estudiante, index) => (
                  <motion.tr
                    key={estudiante.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.02 }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/40"
                  >
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{estudiante.nombre}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
                          <Mail className="w-3 h-3" />
                          {estudiante.email}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
                          <Phone className="w-3 h-3" />
                          {estudiante.telefono}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{estudiante.empresa}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm text-gray-900 dark:text-white font-semibold">{estudiante.cursosActivos} activos</span>
                        <span className="text-xs text-gray-500">{estudiante.cursosCompletados} completados</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-20 rounded-full bg-gray-200 dark:bg-gray-700">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#E05A2A] to-amber-500"
                            style={{ width: `${estudiante.progresoPromedio}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">{estudiante.progresoPromedio}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-amber-500" />
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">{estudiante.certificaciones}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{estudiante.fechaRegistro}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                          estudiante.status === 'activo'
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                            : estudiante.status === 'inactivo'
                            ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                        }`}
                      >
                        {estudiante.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button className="inline-flex items-center gap-1 rounded-lg bg-[#E05A2A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#cf4d21]">
                        <Eye className="w-3 h-3" />
                        Ver perfil
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default EstudiantesDetalladosPage;
