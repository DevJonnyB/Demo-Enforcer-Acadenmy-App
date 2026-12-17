import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, BookOpen, TrendingUp, Lock, Settings, Save } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { mongo } from '../../../lib/mongo';

export const InstructorCertificacionesTab: React.FC = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="space-y-6"
  >
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {[
        { label: 'Certificaciones Emitidas', value: '187', color: 'from-blue-500 to-cyan-600' },
        { label: 'Estudiantes Certificados', value: '156', color: 'from-green-500 to-emerald-600' },
        { label: 'Certificados Válidos', value: '152', color: 'from-purple-500 to-pink-600' },
      ].map((stat) => (
        <div key={stat.label} className={`bg-gradient-to-br ${stat.color} text-white rounded-xl p-6`}>
          <p className="text-sm opacity-90">{stat.label}</p>
          <p className="text-3xl font-bold mt-2">{stat.value}</p>
        </div>
      ))}
    </div>

    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Mis Certificaciones</h3>
      <div className="space-y-3">
        {[
          { course: 'H2S Safety', type: 'DC-3', issued: 95, pending: 5 },
          { course: 'Trabajo en Alturas', type: 'DC-3', issued: 87, pending: 3 },
          { course: 'NOM-005 Químicos', type: 'DC-4', issued: 78, pending: 7 },
          { course: 'Espacios Confinados', type: 'CONOCER', issued: 92, pending: 2 },
        ].map((cert) => (
          <div key={cert.course} className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{cert.course}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{cert.type}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-green-600 dark:text-green-400">{cert.issued}</p>
                <p className="text-xs text-amber-600 dark:text-amber-400">{cert.pending} pendientes</p>
              </div>
            </div>
            <div className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-green-500 to-emerald-600"
                style={{ width: `${(cert.issued / (cert.issued + cert.pending)) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  </motion.div>
);

export const InstructorEstudiantesTab: React.FC = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="space-y-6"
  >
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {[
        { label: 'Estudiantes Totales', value: '487', icon: Users },
        { label: 'Progreso Promedio', value: '73%', icon: TrendingUp },
      ].map((metric) => {
        const Icon = metric.icon;
        return (
          <div key={metric.label} className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-lg">
                <Icon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">{metric.label}</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{metric.value}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>

    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Listado de Estudiantes</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              <th className="text-left py-3 text-gray-600 dark:text-gray-400 font-semibold">Nombre</th>
              <th className="text-left py-3 text-gray-600 dark:text-gray-400 font-semibold">Curso</th>
              <th className="text-center py-3 text-gray-600 dark:text-gray-400 font-semibold">Progreso</th>
              <th className="text-center py-3 text-gray-600 dark:text-gray-400 font-semibold">Estado</th>
            </tr>
          </thead>
          <tbody>
            {[
              { name: 'Juan Pérez', course: 'H2S Safety', progress: 85, status: 'En progreso' },
              { name: 'María García', course: 'H2S Safety', progress: 100, status: 'Completado' },
              { name: 'Carlos López', course: 'Trabajo en Alturas', progress: 62, status: 'En progreso' },
              { name: 'Ana Martínez', course: 'Trabajo en Alturas', progress: 45, status: 'En progreso' },
            ].map((student, idx) => (
              <tr key={idx} className="border-b border-gray-200 dark:border-gray-700">
                <td className="py-3 font-medium text-gray-900 dark:text-white">{student.name}</td>
                <td className="py-3 text-gray-600 dark:text-gray-400">{student.course}</td>
                <td className="py-3">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-20 h-2 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-orange-500 to-orange-600"
                        style={{ width: `${student.progress}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold">{student.progress}%</span>
                  </div>
                </td>
                <td className="py-3 text-center">
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                    student.status === 'Completado' 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
                  }`}>
                    {student.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </motion.div>
);

export const InstructorMaterialesTab: React.FC = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="space-y-6"
  >
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-orange-500" />
        Mis Materiales
      </h3>
      <div className="space-y-3">
        {[
          { title: 'Guía H2S Safety', type: 'PDF', size: '2.4 MB', uploaded: '15 oct' },
          { title: 'Video Trabajo en Alturas', type: 'MP4', size: '145 MB', uploaded: '12 oct' },
          { title: 'Ejercicios NOM-005', type: 'XLSX', size: '890 KB', uploaded: '10 oct' },
        ].map((material) => (
          <div key={material.title} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600 hover:shadow-md transition-shadow">
            <div className="flex-1">
              <p className="font-medium text-gray-900 dark:text-white">{material.title}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{material.size} • {material.uploaded}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 text-xs rounded font-semibold">{material.type}</span>
              <button className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm font-medium transition-colors">Compartir</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  </motion.div>
);

export const InstructorAnalyticaTab: React.FC = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="space-y-6"
  >
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Desempeño por Curso</h3>
        <div className="space-y-3">
          {[
            { course: 'H2S Safety', rating: 4.8, students: 45 },
            { course: 'Trabajo en Alturas', rating: 4.6, students: 38 },
            { course: 'NOM-005', rating: 4.7, students: 32 },
          ].map((course) => (
            <div key={course.course} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900 dark:text-white text-sm">{course.course}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{course.students} estudiantes</p>
              </div>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className={`w-1 h-4 rounded-sm ${
                      i < Math.round(course.rating) ? 'bg-yellow-400' : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Estadísticas</h3>
        <div className="space-y-3">
          {[
            { label: 'Horas de Enseñanza', value: '234 hrs' },
            { label: 'Promedio de Asistencia', value: '94%' },
            { label: 'Tasa de Aprobación', value: '91%' },
          ].map((stat) => (
            <div key={stat.label} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <p className="font-medium text-gray-900 dark:text-white text-sm">{stat.label}</p>
              <p className="text-lg font-bold text-orange-500">{stat.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </motion.div>
);

export const InstructorConfiguracionTab: React.FC = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState({
    nombre: user?.user_metadata?.full_name || '',
    email: user?.email || '',
    telefono: user?.user_metadata?.phone || '',
    empresa: user?.user_metadata?.company || '',
    especializacion: user?.user_metadata?.specialization || '',
    experiencia: user?.user_metadata?.experience || '',
    bio: user?.user_metadata?.bio || '',
    avatar_url: user?.user_metadata?.avatar_url || '',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!user) return;
    
    setSaving(true);
    setMessage(null);

    try {
      // Actualizar en Mongo users table
      const { error } = await mongo
        .from('users')
        .update({
          nombre: profile.nombre,
          phone: profile.telefono,
          full_name: profile.nombre,
          company: profile.empresa,
          specialization: profile.especializacion,
          experience: profile.experiencia,
          bio: profile.bio,
          avatar_url: profile.avatar_url,
        })
        .eq('id', user.id);

      if (error) throw error;

      setMessage({ type: 'success', text: '✅ Perfil actualizado exitosamente' });
    } catch (error) {
      console.error('Error al actualizar perfil:', error);
      setMessage({ type: 'error', text: '❌ Error al actualizar el perfil' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Mensaje de estado */}
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-lg ${
            message.type === 'success'
              ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
              : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
          }`}
        >
          {message.text}
        </motion.div>
      )}

      {/* Card de Perfil */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
          <Settings className="w-5 h-5 text-orange-500" />
          Configuración de Perfil
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Nombre Completo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nombre Completo *
            </label>
            <input
              type="text"
              name="nombre"
              value={profile.nombre}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white"
              placeholder="Tu nombre completo"
            />
          </div>

          {/* Email (solo lectura) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Correo Electrónico
            </label>
            <input
              type="email"
              value={profile.email}
              disabled
              className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-500 dark:text-gray-400 cursor-not-allowed"
            />
          </div>

          {/* Teléfono */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Teléfono
            </label>
            <input
              type="tel"
              name="telefono"
              value={profile.telefono}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white"
              placeholder="+52 999 123 4567"
            />
          </div>

          {/* Empresa */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Empresa/Institución
            </label>
            <input
              type="text"
              name="empresa"
              value={profile.empresa}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white"
              placeholder="Empresa actual"
            />
          </div>

          {/* Especialización */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Especialización
            </label>
            <select
              name="especializacion"
              value={profile.especializacion}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white"
            >
              <option value="">Seleccionar especialización</option>
              <option value="Geología Petrolera">Geología Petrolera</option>
              <option value="Ingeniería de Perforación">Ingeniería de Perforación</option>
              <option value="Producción">Producción</option>
              <option value="Refinería">Refinería</option>
              <option value="Seguridad Industrial">Seguridad Industrial</option>
              <option value="Petrofísica">Petrofísica</option>
              <option value="Geofísica">Geofísica</option>
              <option value="Ingeniería de Yacimientos">Ingeniería de Yacimientos</option>
              <option value="Geoquímica">Geoquímica</option>
              <option value="Otro">Otro</option>
            </select>
          </div>

          {/* Experiencia */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Experiencia Profesional
            </label>
            <textarea
              name="experiencia"
              value={profile.experiencia}
              onChange={handleInputChange}
              rows={3}
              maxLength={300}
              className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white resize-none"
              placeholder="Resumen de tu experiencia profesional..."
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {profile.experiencia?.length || 0}/300 caracteres
            </p>
          </div>

          {/* Biografía */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Biografía Profesional
            </label>
            <textarea
              name="bio"
              value={profile.bio}
              onChange={handleInputChange}
              rows={5}
              maxLength={800}
              className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white resize-none"
              placeholder="Describe tu trayectoria profesional, logros, certificaciones..."
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {profile.bio?.length || 0}/800 caracteres
            </p>
          </div>
        </div>

        {/* Botón de Guardar */}
        <div className="mt-6 flex justify-end">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Guardando...</span>
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                <span>Guardar Cambios</span>
              </>
            )}
          </motion.button>
        </div>
      </div>

      {/* Configuración Regional y de Idioma */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5 text-blue-500" />
          Configuración Regional
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Idioma */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Idioma de la Interfaz
            </label>
            <select
              className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white"
            >
              <option value="es">Español</option>
              <option value="en">English</option>
              <option value="pt">Português</option>
            </select>
          </div>

          {/* Zona Horaria */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Zona Horaria
            </label>
            <select
              className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white"
            >
              <option value="America/Mexico_City">Ciudad de México (GMT-6)</option>
              <option value="America/Monterrey">Monterrey (GMT-6)</option>
              <option value="America/Cancun">Cancún (GMT-5)</option>
              <option value="America/Tijuana">Tijuana (GMT-8)</option>
            </select>
          </div>

          {/* Formato de Fecha */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Formato de Fecha
            </label>
            <select
              className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white"
            >
              <option value="dd/mm/yyyy">DD/MM/YYYY</option>
              <option value="mm/dd/yyyy">MM/DD/YYYY</option>
              <option value="yyyy-mm-dd">YYYY-MM-DD</option>
            </select>
          </div>

          {/* Formato de Hora */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Formato de Hora
            </label>
            <select
              className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white"
            >
              <option value="24h">24 horas (15:30)</option>
              <option value="12h">12 horas (3:30 PM)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Disponibilidad y Horarios */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5 text-purple-500" />
          Disponibilidad y Contacto
        </h3>
        <div className="space-y-4">
          {/* Horario de Disponibilidad */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Horario de Disponibilidad General
            </label>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="time"
                defaultValue="09:00"
                className="px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white"
              />
              <input
                type="time"
                defaultValue="18:00"
                className="px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white"
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Define tu horario general de atención a estudiantes
            </p>
          </div>

          {/* Métodos de Contacto Preferidos */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Métodos de Contacto Preferidos
            </label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Email', icon: '📧' },
                { label: 'WhatsApp', icon: '💬' },
                { label: 'Teams', icon: '👥' },
                { label: 'Zoom', icon: '🎥' },
              ].map((method, idx) => (
                <label key={idx} className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                  <input type="checkbox" defaultChecked={idx < 2} className="w-4 h-4 text-purple-500 rounded focus:ring-purple-500" />
                  <span className="text-lg">{method.icon}</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">{method.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Días Laborales */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Días Laborales
            </label>
            <div className="flex flex-wrap gap-2">
              {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((day, idx) => (
                <button
                  key={idx}
                  className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
                    idx < 5
                      ? 'bg-purple-500 text-white shadow-md'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Preferencias de Notificaciones */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5 text-green-500" />
          Notificaciones y Alertas
        </h3>
        <div className="space-y-3">
          {[
            { label: 'Notificaciones por email', enabled: true, desc: 'Recibir actualizaciones importantes' },
            { label: 'Recordatorios de clases', enabled: true, desc: 'Avisos 30 min antes de cada sesión' },
            { label: 'Alertas de nuevos estudiantes', enabled: false, desc: 'Notificar inscripciones nuevas' },
            { label: 'Reportes semanales', enabled: true, desc: 'Resumen de actividad semanal' },
            { label: 'Evaluaciones pendientes', enabled: true, desc: 'Recordatorios de tareas por calificar' },
            { label: 'Mensajes de estudiantes', enabled: true, desc: 'Notificar nuevos mensajes' },
          ].map((pref, idx) => (
            <div key={idx} className="flex items-start justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <div className="flex-1">
                <p className="font-medium text-gray-900 dark:text-white text-sm">{pref.label}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{pref.desc}</p>
              </div>
              <button
                className={`ml-3 relative w-12 h-6 rounded-full transition-colors ${
                  pref.enabled ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                }`}
              >
                <div
                  className={`absolute top-1 ${
                    pref.enabled ? 'right-1' : 'left-1'
                  } w-4 h-4 bg-white rounded-full transition-all shadow-md`}
                ></div>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Ajustes de Calendario */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5 text-indigo-500" />
          Ajustes de Calendario y Sesiones
        </h3>
        <div className="space-y-4">
          {/* Duración predeterminada */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Duración Predeterminada de Sesiones
            </label>
            <select
              className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 dark:text-white"
            >
              <option value="30">30 minutos</option>
              <option value="45">45 minutos</option>
              <option value="60" selected>1 hora</option>
              <option value="90">1.5 horas</option>
              <option value="120">2 horas</option>
            </select>
          </div>

          {/* Tiempo de preparación */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Tiempo de Preparación Entre Sesiones
            </label>
            <select
              className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 dark:text-white"
            >
              <option value="0">Sin espacio</option>
              <option value="15" selected>15 minutos</option>
              <option value="30">30 minutos</option>
              <option value="60">1 hora</option>
            </select>
          </div>

          {/* Límite de estudiantes por sesión */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Límite de Estudiantes por Sesión Grupal
            </label>
            <input
              type="number"
              min="1"
              max="100"
              defaultValue="30"
              className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 dark:text-white"
            />
          </div>

          {/* Confirmar asistencia */}
          <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <div>
              <p className="font-medium text-gray-900 dark:text-white text-sm">Requerir Confirmación de Asistencia</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Los estudiantes deben confirmar 24h antes</p>
            </div>
            <button className="relative w-12 h-6 rounded-full transition-colors bg-green-500">
              <div className="absolute top-1 right-1 w-4 h-4 bg-white rounded-full transition-all shadow-md"></div>
            </button>
          </div>
        </div>
      </div>

      {/* Información de Ayuda */}
      <div className="bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-xl p-6 border border-orange-200 dark:border-orange-800">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
            <span className="text-white text-xl">ℹ️</span>
          </div>
          <div>
            <h4 className="font-bold text-gray-900 dark:text-white mb-1">Consejos de Configuración</h4>
            <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
              <li>• Mantén tu perfil actualizado para mayor visibilidad</li>
              <li>• Configura tu disponibilidad para optimizar las reservaciones</li>
              <li>• Activa las notificaciones importantes para no perder actualizaciones</li>
              <li>• Revisa la configuración regional para mostrar fechas correctamente</li>
            </ul>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
