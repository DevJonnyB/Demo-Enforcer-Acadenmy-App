// src/components/AuthPage.tsx
import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Loader2, UserPlus, LogIn } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

type TabType = 'login' | 'register';

const AuthPage: React.FC = () => {
  const { signIn, signUp, getDashboardPath } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<TabType>('login');
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [paternalLastName, setPaternalLastName] = useState("");
  const [maternalLastName, setMaternalLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Login con Mongo
  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const { user, error: signInError } = await signIn(email, password);
      
      if (signInError) {
        throw signInError;
      }

      if (user) {
        // Debug: log user role and calculated path
        const userRole = user?.user_metadata?.role || user?.user_metadata?.rol || user?.app_metadata?.role || user?.role || user?.rol || 'student';
        console.log('🔍 Login Debug:', {
          userEmail: user.email,
          userRole,
          user_metadata: user.user_metadata,
          app_metadata: user.app_metadata
        });
        
        // CRITICAL: Pass the user object directly to avoid timing issues
        const dashboardPath = getDashboardPath(user);
        console.log('🎯 Navegando a:', dashboardPath);
        
        // Force navigation with replace to prevent back button issues
        navigate(dashboardPath, { replace: true });
      }
    } catch (err: any) {
      console.error("Login error:", err);
      let msg = err.message || "Error en la autenticación";
      if (msg.includes("Invalid login credentials")) {
        msg = "Correo o contraseña incorrectos";
      }
      if (msg.includes("Email not confirmed")) {
        msg = "Verifica tu correo antes de iniciar sesión";
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  // Registro con Mongo
  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      if (password.length < 6) {
        throw new Error("La contraseña debe tener al menos 6 caracteres");
      }

      const normalizedFirstName = firstName.trim();
      const normalizedPaternal = paternalLastName.trim();
      const normalizedMaternal = maternalLastName.trim();
      const normalizedPhone = phone.replace(/\s+/g, '').trim();

      if (!normalizedFirstName || !normalizedPaternal) {
        throw new Error("Nombre y apellido paterno son obligatorios");
      }

      if (normalizedPhone && normalizedPhone.length < 10) {
        throw new Error("Ingresa un número telefónico válido (10 dígitos)");
      }

      const { user, error: signUpError } = await signUp({
        email,
        password,
        firstName: normalizedFirstName,
        paternalLastName: normalizedPaternal,
        maternalLastName: normalizedMaternal || undefined,
        phone: normalizedPhone || undefined,
      });
      
      if (signUpError) {
        throw signUpError;
      }

      if (user) {
        setSuccess("¡Registro exitoso! Revisa tu correo para confirmar tu cuenta.");
        setEmail("");
        setPassword("");
        setFirstName("");
        setPaternalLastName("");
        setMaternalLastName("");
        setPhone("");
        
        // Cambiar a tab de login después de 3 segundos
        setTimeout(() => {
          setActiveTab('login');
          setSuccess(null);
        }, 3000);
      }
    } catch (err: any) {
      console.error("Register error:", err);
      let msg = err.message || "Error en el registro";
      if (msg.includes("User already registered")) {
        msg = "Este correo ya está registrado";
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  const textColor = "text-gray-700 dark:text-gray-300";
  const primaryButtonClass =
    "bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white";
  const inputClass =
    "w-full px-4 py-3 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-orange-500 transition-colors text-gray-900 dark:text-white placeholder-gray-400";
  const containerClass =
    "w-full max-w-md bg-white/90 dark:bg-gray-900/90 backdrop-blur-md rounded-3xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700";

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-gray-800 dark:from-gray-950 dark:via-gray-900 dark:to-black p-4 overflow-hidden">
      {/* Fondo decorativo animado */}
      <motion.div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-orange-600/10 via-transparent to-transparent"
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Card principal */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className={containerClass}
      >
        {/* HEADER */}
        <div className="p-8 text-center bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 border-b border-gray-200 dark:border-gray-700 relative">
          <motion.img
            src="/horizontalicon.png"
            alt="Enforcer Academy"
            className="mx-auto w-64 mb-4 drop-shadow-lg"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          />
          <h1 className={`mt-1 text-3xl font-extrabold ${textColor} tracking-tight`}>
            {activeTab === 'login' ? 'Accede a tu cuenta' : 'Crea tu cuenta'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">
            {activeTab === 'login' 
              ? 'Inicia sesión para continuar tu aprendizaje.' 
              : 'Regístrate para comenzar tu capacitación.'}
          </p>
        </div>

        {/* TABS */}
        <div className="flex border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          <button
            onClick={() => {
              setActiveTab('login');
              setError(null);
              setSuccess(null);
            }}
            className={`flex-1 py-4 px-6 text-sm font-semibold transition-all ${
              activeTab === 'login'
                ? 'text-orange-500 border-b-2 border-orange-500 bg-white dark:bg-gray-900'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <LogIn className="inline-block w-4 h-4 mr-2" />
            Iniciar Sesión
          </button>
          <button
            onClick={() => {
              setActiveTab('register');
              setError(null);
              setSuccess(null);
            }}
            className={`flex-1 py-4 px-6 text-sm font-semibold transition-all ${
              activeTab === 'register'
                ? 'text-orange-500 border-b-2 border-orange-500 bg-white dark:bg-gray-900'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <UserPlus className="inline-block w-4 h-4 mr-2" />
            Registrarse
          </button>
        </div>

        {/* FORM LOGIN */}
        {activeTab === 'login' && (
          <form onSubmit={handleLogin} className="p-8 space-y-5">
            <div>
              <label className={`block text-xs font-semibold uppercase mb-2 ${textColor}`}>
                Correo Electrónico
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value.trim().toLowerCase())}
                required
                placeholder="correo@academia.com"
                className={inputClass}
              />
            </div>

            <div>
              <label className={`block text-xs font-semibold uppercase mb-2 ${textColor}`}>
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className={inputClass}
              />
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-red-500 text-sm text-center bg-red-50 dark:bg-red-900/30 p-3 rounded-xl border border-red-200 dark:border-red-800"
              >
                {error}
              </motion.p>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className={`w-full flex justify-center items-center gap-2 py-3 ${primaryButtonClass} rounded-xl font-bold shadow-lg shadow-orange-400/40 dark:shadow-orange-800/50 transition-all disabled:opacity-50`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Procesando...
                </>
              ) : (
                "Iniciar Sesión"
              )}
            </motion.button>
          </form>
        )}

        {/* FORM REGISTRO */}
        {activeTab === 'register' && (
          <form onSubmit={handleRegister} className="p-8 space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className={`block text-xs font-semibold uppercase mb-2 ${textColor}`}>
                  Nombre(s)
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                  placeholder="Juan Carlos"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={`block text-xs font-semibold uppercase mb-2 ${textColor}`}>
                  Apellido paterno
                </label>
                <input
                  type="text"
                  value={paternalLastName}
                  onChange={(e) => setPaternalLastName(e.target.value)}
                  required
                  placeholder="Pérez"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className={`block text-xs font-semibold uppercase mb-2 ${textColor}`}>
                  Apellido materno
                </label>
                <input
                  type="text"
                  value={maternalLastName}
                  onChange={(e) => setMaternalLastName(e.target.value)}
                  placeholder="García"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={`block text-xs font-semibold uppercase mb-2 ${textColor}`}>
                  Teléfono de contacto (opcional)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="5512345678"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={`block text-xs font-semibold uppercase mb-2 ${textColor}`}>
                Correo Electrónico
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value.trim().toLowerCase())}
                required
                placeholder="correo@academia.com"
                className={inputClass}
              />
            </div>

            <div>
              <label className={`block text-xs font-semibold uppercase mb-2 ${textColor}`}>
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                placeholder="Mínimo 6 caracteres"
                className={inputClass}
              />
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-red-500 text-sm text-center bg-red-50 dark:bg-red-900/30 p-3 rounded-xl border border-red-200 dark:border-red-800"
              >
                {error}
              </motion.p>
            )}

            {success && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-green-500 text-sm text-center bg-green-50 dark:bg-green-900/30 p-3 rounded-xl border border-green-200 dark:border-green-800"
              >
                {success}
              </motion.p>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className={`w-full flex justify-center items-center gap-2 py-3 ${primaryButtonClass} rounded-xl font-bold shadow-lg shadow-orange-400/40 dark:shadow-orange-800/50 transition-all disabled:opacity-50`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Procesando...
                </>
              ) : (
                "Crear Cuenta"
              )}
            </motion.button>
          </form>
        )}

        {/* FOOTER */}
        <div className="p-6 text-center border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            {activeTab === 'login' 
              ? '¿No tienes cuenta? Cambia a la pestaña de Registro.' 
              : '¿Ya tienes cuenta? Cambia a la pestaña de Inicio de Sesión.'}
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default AuthPage;
