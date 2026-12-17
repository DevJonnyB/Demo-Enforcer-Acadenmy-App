import { useAuth } from '../../../contexts/AuthContext';
import React, { useRef, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings, User, Lock, Bell, Globe, FileText, HelpCircle, LogOut, Upload, CheckCircle
} from 'lucide-react';

// --- Clases Reutilizables de Tailwind ---
// Nota: Para que el modo oscuro funcione, debes envolver el componente en un div con la clase 'dark' o configurar Tailwind para 'class' strategy.
// Sugerencia: Define estas clases de forma global o como constantes para Inputs, Labels, etc., para evitar la repetición.
/*
  .input-label { @apply block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1; }
  .input-field { @apply w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-400; }
*/

// --- Componente Auxiliar: Switch (Mejora Estética) ---
interface SwitchToggleProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  description?: string;
  disabled?: boolean;
}

const SwitchToggle: React.FC<SwitchToggleProps> = ({ label, checked, onChange, description, disabled = false }) => (
  <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700 last:border-b-0">
    <div className="flex-1 pr-4">
      {/* TEXTO: text-gray-800 / dark:text-gray-100 */}
      <span className={`font-medium ${disabled ? 'text-gray-400 dark:text-gray-500' : 'text-gray-800 dark:text-gray-100'}`}>
        {label}
      </span>
      {/* DESCRIPCIÓN: text-gray-500 / dark:text-gray-400 */}
      {description && (
        <p className={`text-xs mt-1 ${disabled ? 'text-gray-300 dark:text-gray-600' : 'text-gray-500 dark:text-gray-400'}`}>
          {description}
        </p>
      )}
    </div>
    <button
      type="button"
      className={`relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-50 dark:focus:ring-offset-gray-900 ${checked ? 'bg-orange-500 focus:ring-orange-500' : 'bg-gray-200 dark:bg-gray-600 focus:ring-gray-400'}`}
      role="switch"
      aria-checked={checked}
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 ${checked ? 'translate-x-5' : 'translate-x-0'}`}
      />
    </button>
  </div>
);

// --- Componente Principal ---
interface StudentConfigProps {
  onProfileUpdate?: (data: { nombre: string; correo: string; imagen: string }) => void;
}

const userGlobal = {
  nombre: 'Juan García',
  correo: 'juan@email.com',
  imagen: '' // URL de imagen por defecto o base64
};

// --- Clases de Estilo para Inputs (Definidas aquí para coherencia) ---
const inputLabelClasses = "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1";
const inputFieldClasses = "w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-400";


const StudentConfig: React.FC<StudentConfigProps> = ({ onProfileUpdate }) => {
  // --- Estados y Lógica de Inicialización (Mantenidos) ---
  const [activeTab, setActiveTab] = useState<string>('perfil');
  const [openSection, setOpenSection] = useState<string | null>(null);


  // Usar useAuth para obtener el usuario real
  const { user } = useAuth();
  const correoAcceso = user?.email || userGlobal.correo;

  const getInitialProfile = () => {
    try {
      const stored = localStorage.getItem('student_profile');
      if (stored) return { ...JSON.parse(stored), correo: correoAcceso };
    } catch { }
    return {
      nombre: userGlobal.nombre,
      correo: correoAcceso,
      telefono: '+52 123 456 7890',
      puesto: 'Operador',
      area: 'Seguridad',
      imagen: userGlobal.imagen,
    };
  };

  const [perfil, setPerfil] = useState(getInitialProfile);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fotoPreview, setFotoPreview] = useState<string>(getInitialProfile().imagen);
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [twoFA, setTwoFA] = useState(false);
  const [show2FAModal, setShow2FAModal] = useState(false);
  const [twoFACode, setTwoFACode] = useState('');
  const [twoFASaved, setTwoFASaved] = useState(false);
  const [notificaciones, setNotificaciones] = useState({
    cursos: true,
    vencimientos: true,
    politicas: false,
  });
  const [idioma, setIdioma] = useState('es');
  const [zonaHoraria, setZonaHoraria] = useState('America/Mexico_City');
  const [aceptaPrivacidad, setAceptaPrivacidad] = useState(true);
  const [aceptaTerminos, setAceptaTerminos] = useState(true);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  React.useEffect(() => {
    setFotoPreview(perfil.imagen);
  }, [perfil.imagen]);

  React.useEffect(() => {
    const stored = localStorage.getItem('student_profile');
    if (stored && typeof window !== 'undefined') {
      const { nombre, correo, imagen } = JSON.parse(stored);
      if (typeof (window as any).setSidebarProfile === 'function') {
        (window as any).setSidebarProfile({ nombre, correo, imagen });
      }
      if (typeof (window as any).setHeaderProfile === 'function') {
        (window as any).setHeaderProfile();
      }
    }
  }, []);

  // --- Funciones (Mantenidas) ---
  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleGuardarPerfil = () => {
    if (!perfil.nombre || !perfil.correo) {
      showToast('Nombre y Correo son obligatorios', 'error');
      return;
    }
    try {
      const toSave = { ...perfil, imagen: fotoPreview };
      localStorage.setItem('student_profile', JSON.stringify(toSave));
      setPerfil(toSave);
      setFotoPreview(toSave.imagen);
      if (typeof window !== 'undefined') {
        if (typeof (window as any).setSidebarProfile === 'function') {
          (window as any).setSidebarProfile({ nombre: toSave.nombre, correo: toSave.correo, imagen: toSave.imagen });
        }
        if (typeof (window as any).setHeaderProfile === 'function') {
          (window as any).setHeaderProfile();
        }
        // Dispara evento personalizado para actualización inmediata en HeaderStudent
        window.dispatchEvent(new Event('ea-profile-updated'));
      }
      if (onProfileUpdate) {
        onProfileUpdate({ nombre: toSave.nombre, correo: toSave.correo, imagen: toSave.imagen });
      }
      showToast('¡Perfil actualizado con éxito!');
    } catch {
      showToast('Error al guardar en localStorage', 'error');
    }
  };

  const handleFotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // Límite de 2MB
        showToast('La imagen es demasiado grande (máx 2MB)', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        setFotoPreview(ev.target?.result as string);
        setPerfil((p: typeof perfil) => ({ ...p, imagen: ev.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGuardarPassword = () => {
    if (password.length < 8) {
      showToast('La contraseña debe tener al menos 8 caracteres', 'error');
      return;
    }
    if (password !== password2) {
      showToast('Las contraseñas no coinciden', 'error');
      return;
    }
    showToast('Contraseña cambiada correctamente');
    setPassword('');
    setPassword2('');
  };

  const handleSave2FACode = () => {
    if (twoFACode.length === 6 && /^[0-9]{6}$/.test(twoFACode)) {
      setTwoFASaved(true);
      setTwoFA(true);
      setShow2FAModal(false);
      setTwoFACode('');
      showToast('Autenticación 2FA activada con éxito');
    } else {
      showToast('El código debe ser de 6 dígitos', 'error');
    }
  };

  const handleToggle2FA = (checked: boolean) => {
    setTwoFA(checked);
    if (checked && !twoFASaved) {
      setShow2FAModal(true);
    } else if (!checked) {
      setTwoFASaved(false);
      showToast('Autenticación 2FA desactivada');
    }
  };

  const menuItems = useMemo(() => [
    { id: 'perfil', icon: User, title: 'Mi Perfil' },
    { id: 'seguridad', icon: Lock, title: 'Seguridad' },
    { id: 'notificaciones', icon: Bell, title: 'Notificaciones' },
    { id: 'general', icon: Globe, title: 'General' },
    { id: 'privacidad', icon: FileText, title: 'Privacidad y Términos' },
    { id: 'soporte', icon: HelpCircle, title: 'Soporte' },
  ], []);

  // --- Sub-componentes para el contenido de las secciones ---
  const RenderSectionContent = (id: string) => {
    switch (id) {
      case 'perfil':
        return (
          <div className="space-y-6">
            <div className="flex flex-col items-center gap-4 border-b pb-4 border-gray-100 dark:border-gray-700">
              <div className="w-28 h-28 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden flex items-center justify-center border-4 border-white dark:border-gray-800 shadow-md">
                {fotoPreview ? (
                  <img src={fotoPreview} alt="avatar" className="object-cover w-full h-full" />
                ) : (
                  <span className="text-5xl text-gray-400">👤</span>
                )}
              </div>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={fileInputRef}
                onChange={handleFotoChange}
              />
              <button
                className="text-sm font-semibold text-orange-600 hover:text-orange-700 flex items-center gap-1 transition duration-150"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-4 h-4" />
                {fotoPreview ? 'Cambiar Foto' : 'Subir Foto'}
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col">
                <label className={inputLabelClasses}>Nombre Completo</label>
                <input type="text" value={perfil.nombre} onChange={e => setPerfil((p: typeof perfil) => ({ ...p, nombre: e.target.value }))} placeholder="Nombre Completo" className={inputFieldClasses} autoComplete="name" />
              </div>
              <div className="flex flex-col">
                {/* Correo de acceso a la plataforma (no editable) */}
                <label className={inputLabelClasses}>Correo de acceso a la plataforma</label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className={inputFieldClasses + ' bg-gray-100 dark:bg-gray-800 cursor-not-allowed'}
                  autoComplete="email"
                />
              </div>
              <div className="flex flex-col">
                {/* Correo de contacto del alumno (editable) */}
                <label className={inputLabelClasses}>Correo de contacto del alumno</label>
                <input
                  type="email"
                  value={perfil.contacto || ''}
                  onChange={e => setPerfil((p: typeof perfil) => ({ ...p, contacto: e.target.value }))}
                  placeholder="Correo de contacto personal"
                  className={inputFieldClasses}
                  autoComplete="off"
                />
              </div>
              <div className="flex flex-col">
                <label className={inputLabelClasses}>Teléfono</label>
                <input type="text" value={perfil.telefono} onChange={e => setPerfil((p: typeof perfil) => ({ ...p, telefono: e.target.value }))} placeholder="Teléfono" className={inputFieldClasses} inputMode="tel" autoComplete="tel" />
              </div>
              <div className="flex flex-col">
                <label className={inputLabelClasses}>Puesto/Rol</label>
                <input type="text" value={perfil.puesto} onChange={e => setPerfil((p: typeof perfil) => ({ ...p, puesto: e.target.value }))} placeholder="Puesto/Rol" className={inputFieldClasses} />
              </div>
              <div className="flex flex-col">
                <label className={inputLabelClasses}>Área/Departamento</label>
                <input type="text" value={perfil.area} onChange={e => setPerfil((p: typeof perfil) => ({ ...p, area: e.target.value }))} placeholder="Área/Departamento" className={inputFieldClasses} />
              </div>
            </div>
            
            <button className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-semibold shadow-md hover:shadow-lg transition duration-200" onClick={handleGuardarPerfil}>
              Guardar Cambios del Perfil
            </button>
          </div>
        );

      case 'seguridad':
        return (
          <div className="space-y-6">
            {/* Título: text-gray-800 / dark:text-white */}
            <h3 className="text-lg font-bold text-gray-800 dark:text-white">Cambiar Contraseña</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col">
                <label className={inputLabelClasses}>Nueva Contraseña</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Mínimo 8 caracteres" className={inputFieldClasses} autoComplete="new-password" />
              </div>
              <div className="flex flex-col">
                <label className={inputLabelClasses}>Repetir Contraseña</label>
                <input type="password" value={password2} onChange={e => setPassword2(e.target.value)} placeholder="Repite la contraseña" className={inputFieldClasses} autoComplete="new-password" />
              </div>
            </div>
            <button className="w-full py-3 bg-gray-700 hover:bg-gray-800 text-white rounded-xl font-semibold transition duration-200" onClick={handleGuardarPassword}>
              Actualizar Contraseña
            </button>
            
            <hr className="my-6 border-gray-100 dark:border-gray-700" />
            
            {/* Título: text-gray-800 / dark:text-white */}
            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Doble Factor de Autenticación (2FA)</h3>
            <SwitchToggle
              label="Activar 2FA"
              description={twoFASaved ? "Tu cuenta está protegida con 2FA. Desactívala si deseas cambiar tu método." : "Añade una capa extra de seguridad con tu aplicación de autenticación (e.g., Google Authenticator)."}
              checked={twoFA}
              onChange={handleToggle2FA}
            />
            {twoFASaved && (
              <p className="text-sm text-green-600 dark:text-green-400 flex items-center gap-1 mt-2">
                <CheckCircle className="w-4 h-4"/> 2FA está **Activo** y configurado.
              </p>
            )}
          </div>
        );

      case 'notificaciones':
        return (
          <div className="space-y-4">
            <SwitchToggle
              label="Nuevos cursos asignados"
              checked={notificaciones.cursos}
              onChange={(v) => setNotificaciones(n => ({ ...n, cursos: v }))}
              description="Recibe notificaciones cuando se te asigne un nuevo curso o ruta de aprendizaje."
            />
            <SwitchToggle
              label="Fechas límite / vencimientos"
              checked={notificaciones.vencimientos}
              onChange={(v) => setNotificaciones(n => ({ ...n, vencimientos: v }))}
              description="Recordatorios antes de que el contenido o las evaluaciones expiren."
            />
            <SwitchToggle
              label="Actualizaciones de políticas y normas"
              checked={notificaciones.politicas}
              onChange={(v) => setNotificaciones(n => ({ ...n, politicas: v }))}
              description="Alerta sobre cambios importantes en el reglamento de la empresa."
            />
            <button className="w-full py-3 mt-4 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-semibold transition duration-200" onClick={() => showToast('Preferencias de Notificación guardadas')}>
              Guardar Preferencias
            </button>
          </div>
        );

      case 'general':
        return (
          <div className="space-y-4">
            <div>
              <label htmlFor="idioma-select" className={inputLabelClasses}>Idioma de la Interfaz</label>
              <select id="idioma-select" className={inputFieldClasses + ' appearance-none pr-8'} value={idioma} onChange={e => setIdioma(e.target.value)}>
                <option value="es">Español (ES)</option>
                <option value="en">English (EN)</option>
                <option value="pt">Português (PT)</option>
              </select>
            </div>
            <div>
              <label htmlFor="zona-horaria-select" className={inputLabelClasses}>Zona Horaria</label>
              <select id="zona-horaria-select" className={inputFieldClasses + ' appearance-none pr-8'} value={zonaHoraria} onChange={e => setZonaHoraria(e.target.value)}>
                <option value="America/Mexico_City">CDMX (GMT-6)</option>
                <option value="America/Monterrey">Monterrey (GMT-6)</option>
                <option value="America/Bogota">Bogotá (GMT-5)</option>
                <option value="America/Caracas">Caracas (GMT-4)</option>
                <option value="America/Chicago">Houston (GMT-6)</option>
                {/* Puedes añadir más zonas, o usar una librería para la lista completa */}
              </select>
            </div>
            <button className="w-full py-3 mt-4 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-semibold transition duration-200" onClick={() => showToast('Configuración General guardada')}>
              Guardar Configuración
            </button>
          </div>
        );

      case 'privacidad':
        return (
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <input type="checkbox" id="acepta-privacidad" className="mt-1 form-checkbox text-orange-600 h-4 w-4 rounded dark:bg-gray-700 dark:border-gray-600" checked={aceptaPrivacidad} onChange={() => setAceptaPrivacidad(v => !v)} />
              <label htmlFor="acepta-privacidad" className="text-gray-700 dark:text-gray-200 text-sm leading-relaxed">
                Acepto la <span className="font-semibold">Política de Privacidad</span>. Entiendo cómo se usarán mis datos.{' '}
                <a href="/legal#privacy" target="_blank" rel="noopener noreferrer" className="text-orange-600 hover:underline font-medium">Ver documento.</a>
              </label>
            </div>
            <div className="flex items-start gap-3">
              <input type="checkbox" id="acepta-terminos" className="mt-1 form-checkbox text-orange-600 h-4 w-4 rounded dark:bg-gray-700 dark:border-gray-600" checked={aceptaTerminos} onChange={() => setAceptaTerminos(v => !v)} />
              <label htmlFor="acepta-terminos" className="text-gray-700 dark:text-gray-200 text-sm leading-relaxed">
                Acepto los <span className="font-semibold">Términos de Uso</span>.{' '}
                <a href="/legal#terms" target="_blank" rel="noopener noreferrer" className="text-orange-600 hover:underline font-medium">Leer Términos y Condiciones.</a>
              </label>
            </div>
          </div>
        );

      case 'soporte':
        return (
          <div className="space-y-4">
            {/* Fondo: bg-white / dark:bg-gray-800. Borde: border-gray-200 / dark:border-gray-700. */}
            <a href="/faq" className="block p-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition duration-150">
              <h4 className="font-semibold text-orange-600">Preguntas Frecuentes (FAQ)</h4>
              <p className="text-xs text-gray-500 dark:text-gray-400">Encuentra respuestas a las dudas más comunes.</p>
            </a>
            <a href="/soporte" className="block p-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition duration-150">
              <h4 className="font-semibold text-orange-600">Contactar Soporte Técnico</h4>
              <p className="text-xs text-gray-500 dark:text-gray-400">Abre un ticket si tienes un problema técnico.</p>
            </a>
          </div>
        );

      default:
        return null;
    }
  };


  // --- Renderizado Principal (Layout) ---
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      // Fondo global: bg-gray-50 / dark:bg-gray-900
      className="p-4 md:p-8 min-h-screen bg-gray-50 dark:bg-gray-900"
    >
      {/* Contenedor principal: bg-white / dark:bg-gray-800 */}
      <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 shadow-2xl rounded-2xl overflow-hidden">
        
        {/* Encabezado reducido: solo avatar */}
        <header className="p-6 border-b border-gray-100 dark:border-gray-700 flex items-center justify-center">
          <div className="w-20 h-20 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden flex items-center justify-center border-4 border-white dark:border-gray-800 shadow-md">
            {fotoPreview ? (
              <img src={fotoPreview} alt="avatar" className="object-cover w-full h-full" />
            ) : (
              <span className="text-4xl text-gray-400">👤</span>
            )}
          </div>
        </header>

        {/* Layout de Contenido */}
        <div className="flex flex-col md:flex-row">

          {/* Menú de Navegación (Tabs en Desktop) */}
          <nav className="w-full md:w-56 p-4 md:p-6 md:border-r border-gray-100 dark:border-gray-700">
            
            {/* 1. Desktop Navigation (Tabs) */}
            <ul className="hidden md:block space-y-2">
              {menuItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl font-medium transition duration-150 ${
                        isActive
                          ? 'bg-orange-500 text-white shadow-md'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      <item.icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-orange-500'}`} />
                      {item.title}
                    </button>
                  </li>
                );
              })}
              <li className="pt-4">
                <button
                  className="w-full flex items-center gap-3 p-3 rounded-xl font-medium transition duration-150 bg-red-50 dark:bg-red-900/20 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/40"
                  onClick={() => alert('¿Seguro que deseas cerrar sesión?')}
                >
                  <LogOut className="w-5 h-5" />
                  Cerrar Sesión
                </button>
              </li>
            </ul>

            {/* 2. Mobile Navigation (Cerrar sesión) */}
            <div className="md:hidden pt-4 border-t border-gray-100 dark:border-gray-700">
                <button
                  className="w-full flex items-center gap-3 p-3 rounded-xl font-medium transition duration-150 bg-red-50 dark:bg-red-900/20 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/40"
                  onClick={() => alert('¿Seguro que deseas cerrar sesión?')}
                >
                  <LogOut className="w-5 h-5" />
                  Cerrar Sesión
                </button>
            </div>

          </nav>

          {/* Contenido Principal */}
          <main className="flex-1 p-4 md:p-6">
            
            {/* Contenido Desktop (Tab View) */}
            <div className="hidden md:block">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                // Fondo del contenido: bg-gray-50 / dark:bg-gray-900
                className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-700"
              >
                {RenderSectionContent(activeTab)}
              </motion.div>
            </div>

            {/* Contenido Mobile (Accordion View) */}
            <div className="md:hidden space-y-4">
              {menuItems.map((item) => (
                <section key={item.id} className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
                  <button
                    // Fondo del acordeón: bg-white / dark:bg-gray-800. Texto: text-gray-800 / dark:text-white
                    className="w-full flex justify-between items-center py-4 px-5 bg-white dark:bg-gray-800 font-semibold text-left text-gray-800 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 transition duration-150"
                    onClick={() => setOpenSection(openSection === item.id ? null : item.id)}
                  >
                    <span className="flex items-center gap-3">
                      <item.icon className="w-5 h-5 text-orange-500" />
                      {item.title}
                    </span>
                    <motion.span
                      initial={false}
                      animate={{ rotate: openSection === item.id ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-lg text-gray-500"
                    >
                      ▼
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {openSection === item.id && (
                      <motion.div
                        key="content"
                        initial="collapsed"
                        animate="open"
                        exit="collapsed"
                        variants={{
                          open: { opacity: 1, height: 'auto' },
                          collapsed: { opacity: 0, height: 0 }
                        }}
                        transition={{ duration: 0.3, ease: [0.04, 0.62, 0.23, 0.98] }}
                        // Fondo del contenido: bg-gray-50 / dark:bg-gray-900
                        className="p-5 bg-gray-50 dark:bg-gray-900"
                      >
                        {RenderSectionContent(item.id)}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </section>
              ))}
            </div>
          </main>
        </div>
      </div>
      
      {/* Toast de confirmación (Mantenido) */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.3 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.5 }}
            className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-xl shadow-lg font-semibold flex items-center gap-2 ${
              toast.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
            }`}
          >
            {toast.type === 'success' ? <CheckCircle className="w-5 h-5" /> : '⚠️'}
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal 2FA (Mantenido) */}
      <AnimatePresence>
        {show2FAModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => { setShow2FAModal(false); setTwoFA(twoFASaved); }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              // Fondo del Modal: bg-white / dark:bg-gray-800
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-sm shadow-2xl border border-gray-100 dark:border-gray-700"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <Lock className="w-5 h-5 text-orange-500"/>
                Activar 2FA
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-5">
                Paso 1: Escanea el código QR (o usa una clave) que aparece aquí (omitido en este código) con tu app de autenticación.<br/><br/>
                Paso 2: Introduce el código de 6 dígitos que te genera la aplicación para confirmar la activación.
              </p>
              
              {/* 

[Image of QR code for 2FA setup]
 */}
              
              <input
                type="text"
                maxLength={6}
                inputMode="numeric"
                pattern="[0-9]{6}"
                value={twoFACode}
                onChange={e => setTwoFACode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                className={inputFieldClasses + ' text-center text-2xl tracking-widest mb-5 p-3'}
                placeholder="000 000"
              />
              <div className="flex flex-col">
                <label className={inputLabelClasses} htmlFor="correo-acceso">Correo de acceso (no editable)</label>
                <input
                  id="correo-acceso"
                  type="email"
                  value={correoAcceso}
                  disabled
                  className={inputFieldClasses + ' bg-gray-100 dark:bg-gray-800 cursor-not-allowed'}
                  autoComplete="email"
                  placeholder="Correo de acceso a la plataforma"
                />
              </div>
              <div className="flex flex-col">
                <label className={inputLabelClasses} htmlFor="correo-contacto">Correo de contacto personal</label>
                <input
                  id="correo-contacto"
                  type="email"
                  value={perfil.contacto || ''}
                  onChange={e => setPerfil((p: typeof perfil) => ({ ...p, contacto: e.target.value }))}
                  placeholder="Ejemplo: mi.otro.email@dominio.com"
                  className={inputFieldClasses}
                  autoComplete="off"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
    );
};

export default StudentConfig;