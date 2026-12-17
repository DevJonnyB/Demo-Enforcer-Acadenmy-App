import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Activity, TrendingUp, Settings, CheckCircle2 } from 'lucide-react';
// Si necesitas exportar StudentActivitiesTab, hazlo aquí abajo
export const StudentActivitiesTab: React.FC = () => {
  // Mensaje mínimo cuando no hay actividades pendientes
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center text-gray-400 dark:text-gray-500">
      <Activity className="w-10 h-10 mb-3 text-orange-400" />
      <span className="text-sm">No tienes actividades pendientes por el momento.</span>
        </div>
  );


  // Exporta los componentes al final del archivo
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Cursos en Progreso', value: '3', icon: Activity },
          { label: 'Completados', value: '2', icon: CheckCircle2 },
          { label: 'Horas Aprendidas', value: '47', icon: TrendingUp },
        ].map((metric) => {
          const Icon = metric.icon;
          return (
            <div key={metric.label} className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-4">
                <div className="bg-orange-100 dark:bg-orange-900/30 p-3 rounded-lg">
                  <Icon className="w-6 h-6 text-orange-600 dark:text-orange-400" />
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
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Progreso Detallado</h3>
        <div className="space-y-4">
          {[
            { course: 'H2S Safety', progress: 100, status: 'Completado' },
            { course: 'Trabajo en Alturas', progress: 72, status: 'En progreso' },
            { course: 'NOM-005 Químicos', progress: 45, status: 'En progreso' },
          ].map((course) => (
            <div key={course.course} className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="font-medium text-gray-900 dark:text-white text-sm">{course.course}</p>
                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                  course.status === 'Completado'
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
                }`}>
                  {course.status}
                </span>
              </div>
              <div className="w-full h-3 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-orange-500 to-orange-600 transition-all"
                  style={{ width: `${course.progress}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">{course.progress}% completado</p>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};


// (Eliminada la declaración duplicada de StudentSoporteTab)

// Permite actualizar datos globales del usuario (mock, reemplazar por contexto real)










const userGlobal = {
  nombre: 'Juan García',
  correo: 'juan@email.com',
  imagen: ''
};

interface StudentConfiguracionTabProps {
  onProfileUpdate?: (data: { nombre: string; correo: string; imagen: string }) => void;
}

export const StudentConfiguracionTab: React.FC<StudentConfiguracionTabProps> = ({ onProfileUpdate }) => {
    // 2FA modal state
    const [show2FAModal, setShow2FAModal] = useState(false);
    const [twoFACode, setTwoFACode] = useState('');
    const [twoFASaved, setTwoFASaved] = useState(false);
  // Toast de confirmación
  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };
  // Estado local (mock, reemplazar por hooks reales en integración)
  const [perfil, setPerfil] = React.useState({
    nombre: userGlobal.nombre,
    correo: userGlobal.correo,
    telefono: '+52 123 456 7890',
    puesto: 'Operador',
    area: 'Seguridad',
    imagen: userGlobal.imagen,
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fotoPreview, setFotoPreview] = React.useState<string>(perfil.imagen);
  // const [showPassword, setShowPassword] = React.useState(false);
  const [password, setPassword] = React.useState('');
  const [password2, setPassword2] = React.useState('');
  const [twoFA, setTwoFA] = React.useState(false);
  const [notificaciones, setNotificaciones] = React.useState({
    email: true,
    plataforma: true,
    cursos: true,
    vencimientos: true,
    politicas: false,
  });
  const [idioma, setIdioma] = React.useState('es');
  const [zonaHoraria, setZonaHoraria] = React.useState('America/Mexico_City');
  // Mock sesiones activas
  const sesiones = [
    { dispositivo: 'Chrome (Windows)', ubicacion: 'Villahermosa, MX', fecha: '2025-11-23 18:22', actual: true },
    { dispositivo: 'iPhone', ubicacion: 'CDMX', fecha: '2025-11-22 09:10', actual: false },
  ];
  // Mock historial
  const historial = [
    { curso: 'H2S Safety', completado: '2025-10-01', certificado: true },
    { curso: 'Trabajo en Alturas', completado: '2025-09-15', certificado: true },
    { curso: 'NOM-005 Químicos', completado: '2025-08-10', certificado: false },
  ];
  // Mock certificados
  const certificados = [
    { nombre: 'DC-3 Seguridad Industrial', fecha: '2025-10-01', url: '#' },
    { nombre: 'Rig Pass', fecha: '2025-09-15', url: '#' },
  ];
  // Mock políticas
  const [aceptaPrivacidad, setAceptaPrivacidad] = React.useState(true);
  const [aceptaTerminos, setAceptaTerminos] = React.useState(true);

  // Guardar cambios de perfil y reflejar en sidebar
  const handleGuardarPerfil = () => {
    if (onProfileUpdate) {
      onProfileUpdate({ nombre: perfil.nombre, correo: perfil.correo, imagen: fotoPreview });
    }
    showToast('Perfil actualizado correctamente');
  };

  // Guardar notificaciones
  const handleGuardarNotificaciones = () => {
    showToast('Preferencias de notificación guardadas');
  };

  // Guardar idioma y zona horaria

  // Cambiar foto de perfil
    // Guardar código 2FA
    const handleSave2FACode = () => {
      if (twoFACode.length === 6 && /^[0-9]{6}$/.test(twoFACode)) {
        setTwoFASaved(true);
        setShow2FAModal(false);
        showToast('Código 2FA guardado correctamente');
      } else {
        showToast('El código debe ser de 6 dígitos');
      }
    };
  const handleFotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setFotoPreview(ev.target?.result as string);
        setPerfil((p) => ({ ...p, imagen: ev.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      {/* Perfil y edición */}
      <motion.div layout className="bg-white dark:bg-gray-800 rounded-xl p-3 sm:p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5 text-orange-500" />
          <span className="text-gray-900 dark:text-white">Perfil y Datos Personales</span>
        </h3>
        <div className="flex flex-col sm:flex-row gap-6 items-center">
          <div className="flex flex-col items-center gap-2">
            <div className="w-24 h-24 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden flex items-center justify-center">
              {fotoPreview ? (
                <img src={fotoPreview} alt="avatar" className="object-cover w-full h-full" />
              ) : (
                <span className="text-4xl text-gray-400">👤</span>
              )}
            </div>
            <label className="text-xs text-gray-500 dark:text-gray-400 cursor-pointer">
              Cambiar foto
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={fileInputRef}
                onChange={handleFotoChange}
              />
              <span
                className="ml-2 underline text-orange-600 cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >Seleccionar</span>
            </label>
          </div>
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input type="text" value={perfil.nombre} onChange={e => setPerfil(p => ({ ...p, nombre: e.target.value }))} placeholder="Nombre Completo" className="input text-xs sm:text-base py-2 sm:py-2.5" />
            <input type="email" value={perfil.correo} onChange={e => setPerfil(p => ({ ...p, correo: e.target.value }))} placeholder="Correo Electrónico" className="input text-xs sm:text-base py-2 sm:py-2.5" />
            <input type="text" value={perfil.telefono} onChange={e => setPerfil(p => ({ ...p, telefono: e.target.value }))} placeholder="Teléfono" className="input text-xs sm:text-base py-2 sm:py-2.5" />
            <input type="text" value={perfil.puesto} onChange={e => setPerfil(p => ({ ...p, puesto: e.target.value }))} placeholder="Puesto/Rol" className="input text-xs sm:text-base py-2 sm:py-2.5" />
            <input type="text" value={perfil.area} onChange={e => setPerfil(p => ({ ...p, area: e.target.value }))} placeholder="Área/Departamento" className="input text-xs sm:text-base py-2 sm:py-2.5" />
          </div>
        </div>
        <button className="mt-4 px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-semibold transition-colors text-sm" onClick={handleGuardarPerfil}>Guardar Cambios</button>
      </motion.div>

      {/* Seguridad y credenciales */}
      <motion.div layout className="bg-white dark:bg-gray-800 rounded-xl p-3 sm:p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5 text-orange-500" />
          <span className="text-gray-900 dark:text-white">Seguridad de la Cuenta</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button className="mt-4 px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-semibold transition-colors text-sm" onClick={handleGuardarNotificaciones}>Guardar</button>
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Nueva Contraseña</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="input text-xs py-2" placeholder="Nueva contraseña" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Confirmar Contraseña</label>
            <input type="password" value={password2} onChange={e => setPassword2(e.target.value)} className="input text-xs py-2" placeholder="Repite la contraseña" />
          </div>
        </div>
        <button className="mt-4 px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-semibold transition-colors text-sm" onClick={() => alert('Contraseña cambiada correctamente')}>Cambiar Contraseña</button>
        <div className="flex items-center gap-2 mt-4">
          <input
            type="checkbox"
            checked={twoFA}
            onChange={() => {
              setTwoFA(v => {
                const next = !v;
                if (next) setShow2FAModal(true);
                return next;
              });
            }}
          />
          <span className="text-gray-700 dark:text-gray-200">Activar autenticación de dos factores (2FA)</span>
          {twoFASaved && <span className="ml-2 text-green-600 text-xs font-semibold">Activo</span>}
        </div>
        {/* Modal 2FA */}
          {show2FAModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-xs shadow-lg border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Activar 2FA</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">Introduce el código de 6 dígitos generado por tu app de autenticación.</p>
                <input
                  type="text"
                  maxLength={6}
                  pattern="[0-9]{6}"
                  value={twoFACode}
                  onChange={e => setTwoFACode(e.target.value.replace(/[^0-9]/g, ''))}
                  className="input w-full text-center text-lg tracking-widest py-2 mb-4"
                  placeholder="000000"
                />
                <div className="flex gap-2">
                  <button
                    className="flex-1 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-semibold"
                    onClick={handleSave2FACode}
                  >Guardar</button>
                  <button
                    className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg font-semibold"
                    onClick={() => setShow2FAModal(false)}
                  >Cancelar</button>
                </div>
              </div>
            </div>
          )}
        <div className="mt-4">
          <h4 className="font-semibold text-gray-700 dark:text-gray-200 mb-2 text-sm">Sesiones Activas</h4>
          <ul className="divide-y divide-gray-200 dark:divide-gray-700">
            {sesiones.map((s, i) => (
              <li key={i} className="flex items-center justify-between py-2 text-xs">
                <span>{s.dispositivo} - {s.ubicacion} <span className="text-gray-400">({s.fecha})</span></span>
                {s.actual ? <span className="px-2 py-0.5 rounded bg-green-100 text-green-700 text-xs">Actual</span> : <button className="px-2 py-0.5 rounded bg-red-100 text-red-700 text-xs" onClick={() => alert('Sesión cerrada')}>Cerrar</button>}
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
      <motion.div layout className="bg-white dark:bg-gray-800 rounded-xl p-3 sm:p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5 text-orange-500" />
          <span className="text-gray-900 dark:text-white">Preferencias de Notificación</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={notificaciones.email} onChange={() => setNotificaciones(n => ({ ...n, email: !n.email }))} />
            Recibir notificaciones por correo electrónico
            <button className="ml-2 px-2 py-0.5 bg-orange-100 hover:bg-orange-200 text-orange-700 rounded text-xs font-semibold" onClick={() => alert('Preferencia guardada')}>Guardar</button>
          </label>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={notificaciones.plataforma} onChange={() => setNotificaciones(n => ({ ...n, plataforma: !n.plataforma }))} />
            Notificaciones en la plataforma
            <button className="ml-2 px-2 py-0.5 bg-orange-100 hover:bg-orange-200 text-orange-700 rounded text-xs font-semibold" onClick={() => alert('Preferencia guardada')}>Guardar</button>
          </label>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={notificaciones.cursos} onChange={() => setNotificaciones(n => ({ ...n, cursos: !n.cursos }))} />
            Alertas de nuevos cursos asignados
            <button className="ml-2 px-2 py-0.5 bg-orange-100 hover:bg-orange-200 text-orange-700 rounded text-xs font-semibold" onClick={() => alert('Preferencia guardada')}>Guardar</button>
          </label>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={notificaciones.vencimientos} onChange={() => setNotificaciones(n => ({ ...n, vencimientos: !n.vencimientos }))} />
            Fechas límite de cursos próximos a vencer
            <button className="ml-2 px-2 py-0.5 bg-orange-100 hover:bg-orange-200 text-orange-700 rounded text-xs font-semibold" onClick={() => alert('Preferencia guardada')}>Guardar</button>
          </label>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={notificaciones.politicas} onChange={() => setNotificaciones(n => ({ ...n, politicas: !n.politicas }))} />
            Actualizaciones de políticas o normas de seguridad
            <button className="ml-2 px-2 py-0.5 bg-orange-100 hover:bg-orange-200 text-orange-700 rounded text-xs font-semibold" onClick={() => alert('Preferencia guardada')}>Guardar</button>
          </label>
        </div>
      </motion.div>

      {/* Idioma y zona horaria */}
      <motion.div layout className="bg-white dark:bg-gray-800 rounded-xl p-3 sm:p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5 text-orange-500" />
          <span className="text-gray-900 dark:text-white">Idioma y Zona Horaria</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Idioma</label>
            <select className="input text-xs py-2" value={idioma} onChange={e => setIdioma(e.target.value)}>
              <option value="es">Español</option>
              <option value="en">English</option>
            </select>
            <button className="mt-2 px-3 py-1 bg-orange-100 hover:bg-orange-200 text-orange-700 rounded text-xs font-semibold" onClick={() => alert('Idioma actualizado')}>Guardar</button>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Zona Horaria</label>
            <select className="input text-xs py-2" value={zonaHoraria} onChange={e => setZonaHoraria(e.target.value)}>
              <option value="America/Mexico_City">CDMX (GMT-6)</option>
              <option value="America/Monterrey">Monterrey (GMT-6)</option>
              <option value="America/Bogota">Bogotá (GMT-5)</option>
              <option value="America/Caracas">Caracas (GMT-4)</option>
              <option value="America/Chicago">Houston (GMT-6)</option>
            </select>
            <button className="mt-2 px-3 py-1 bg-orange-100 hover:bg-orange-200 text-orange-700 rounded text-xs font-semibold" onClick={() => alert('Zona horaria actualizada')}>Guardar</button>
          </div>
        </div>
      </motion.div>

      {/* Historial, certificados y progreso */}
      <motion.div layout className="bg-white dark:bg-gray-800 rounded-xl p-3 sm:p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-orange-500" />
          <span className="text-gray-900 dark:text-white">Historial y Certificaciones</span>
        </h3>
        <div className="mb-2">
          <h4 className="font-semibold text-gray-700 dark:text-gray-200 mb-2 text-sm">Cursos Completados</h4>
          <ul className="divide-y divide-gray-200 dark:divide-gray-700 text-xs">
            {historial.map((h, i) => (
              <li key={i} className="flex items-center justify-between py-2">
                <span>{h.curso} <span className="text-gray-400">({h.completado})</span></span>
                {h.certificado && <span className="px-2 py-0.5 rounded bg-green-100 text-green-700 text-xs">Certificado</span>}
              </li>
            ))}
          </ul>
        </div>
        <div className="mb-2">
          <h4 className="font-semibold text-gray-700 dark:text-gray-200 mb-2 text-sm">Certificados y Licencias</h4>
          <ul className="divide-y divide-gray-200 dark:divide-gray-700 text-xs">
            {certificados.map((c, i) => (
              <li key={i} className="flex items-center justify-between py-2">
                <span>{c.nombre} <span className="text-gray-400">({c.fecha})</span></span>
                <a href={c.url} className="text-orange-600 hover:underline text-xs">Descargar</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-gray-700 dark:text-gray-200 mb-2 text-sm">Progreso Actual</h4>
          <div className="w-full h-3 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-orange-500 to-orange-600 transition-all" style={{ width: '72%' }} />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">72% de cursos en curso completados</p>
        </div>
      </motion.div>

      {/* Privacidad y cumplimiento */}
      <motion.div layout className="bg-white dark:bg-gray-800 rounded-xl p-3 sm:p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5 text-orange-500" />
          <span className="text-gray-900 dark:text-white">Privacidad y Cumplimiento</span>
        </h3>
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={aceptaPrivacidad} onChange={() => setAceptaPrivacidad(v => !v)} />
            Acepto la <a href="#" className="text-orange-600 hover:underline">Política de Privacidad</a>
            <button className="ml-2 px-2 py-0.5 bg-orange-100 hover:bg-orange-200 text-orange-700 rounded text-xs font-semibold" onClick={() => alert('Preferencia guardada')}>Guardar</button>
          </label>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={aceptaTerminos} onChange={() => setAceptaTerminos(v => !v)} />
            Acepto los <a href="#" className="text-orange-600 hover:underline">Términos de Uso</a>
            <button className="ml-2 px-2 py-0.5 bg-orange-100 hover:bg-orange-200 text-orange-700 rounded text-xs font-semibold" onClick={() => alert('Preferencia guardada')}>Guardar</button>
          </label>
        </div>
      </motion.div>

      {/* Soporte y ayuda */}
      <motion.div layout className="bg-white dark:bg-gray-800 rounded-xl p-3 sm:p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5 text-orange-500" />
          <span className="text-gray-900 dark:text-white">Soporte y Ayuda</span>
        </h3>
        <div className="flex flex-col gap-2">
          <a href="#" className="text-orange-600 hover:underline text-xs" onClick={() => window.open('/faq', '_blank')}>Preguntas Frecuentes (FAQ)</a>
          <a href="#" className="text-orange-600 hover:underline text-xs" onClick={() => window.open('/soporte', '_blank')}>Contactar Soporte Técnico</a>
        </div>
      </motion.div>
      {/* Toast de confirmación */}
      {toast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-green-500 text-white px-6 py-2 rounded-lg shadow-lg font-semibold animate-fade-in-out">
          {toast}
        </div>
      )}
    </motion.div>
  );
};
// Tab de soporte profesional para emitir reportes de falla
export const StudentSoporteTab: React.FC = () => {
  const [asunto, setAsunto] = React.useState('');
  const [mensaje, setMensaje] = React.useState('');
  const [enviado, setEnviado] = React.useState(false);
  const handleEnviar = () => {
    setEnviado(true);
    setTimeout(() => setEnviado(false), 3000);
  };
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-xl mx-auto bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-8 border border-gray-200 dark:border-gray-700 shadow-md mt-8">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Soporte Técnico</h2>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">Describe el problema o sugerencia. Nuestro equipo responderá a la brevedad.</p>
      <form onSubmit={e => { e.preventDefault(); handleEnviar(); }} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Asunto</label>
          <input type="text" value={asunto} onChange={e => setAsunto(e.target.value)} className="input w-full text-xs py-2" placeholder="Ej. No puedo acceder a mi curso" required />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Mensaje</label>
          <textarea value={mensaje} onChange={e => setMensaje(e.target.value)} className="input w-full text-xs py-2 min-h-[80px]" placeholder="Describe el problema con detalle..." required />
        </div>
        <button type="submit" className="w-full px-6 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg font-semibold hover:shadow-lg transition-shadow text-sm">Enviar Reporte</button>
        {enviado && <div className="mt-2 text-green-600 text-sm font-semibold">¡Reporte enviado correctamente!</div>}
      </form>
    </motion.div>
  );
};
