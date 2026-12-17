import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock,
  Shield,
  ShieldCheck,
  Eye,
  EyeOff,
  Smartphone,
  Monitor,
  AlertTriangle,
  CheckCircle,
  Clock,
  MapPin,
  LogOut,
  Key,
  Mail,
  RefreshCw,
  Bell,
  FileText,
  Download,
  Trash2,
  Info,
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';

interface ActiveSession {
  id: string;
  device: string;
  browser: string;
  location: string;
  ip: string;
  lastActive: string;
  current: boolean;
}

interface SecurityLog {
  id: string;
  type: 'login' | 'password_change' | 'logout' | 'failed_login' | 'security_update';
  description: string;
  timestamp: string;
  device: string;
  location: string;
  status: 'success' | 'warning' | 'error';
}

export const InstructorSeguridadTab: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'password' | 'sessions' | 'activity' | 'privacy'>('overview');
  
  // Password management
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [changingPassword, setChangingPassword] = useState(false);

  // 2FA management
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [showTwoFactorSetup, setShowTwoFactorSetup] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [qrCodeUrl, setQrCodeUrl] = useState('');

  // Sessions management
  const [activeSessions, setActiveSessions] = useState<ActiveSession[]>([
    {
      id: '1',
      device: 'Windows PC',
      browser: 'Chrome 120',
      location: 'Ciudad de México, México',
      ip: '189.203.45.123',
      lastActive: 'Ahora',
      current: true,
    },
    {
      id: '2',
      device: 'iPhone 14',
      browser: 'Safari',
      location: 'Ciudad de México, México',
      ip: '189.203.45.124',
      lastActive: 'Hace 2 horas',
      current: false,
    },
  ]);

  // Activity logs
  const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>([
    {
      id: '1',
      type: 'login',
      description: 'Inicio de sesión exitoso',
      timestamp: new Date().toISOString(),
      device: 'Windows PC - Chrome',
      location: 'Ciudad de México',
      status: 'success',
    },
    {
      id: '2',
      type: 'password_change',
      description: 'Contraseña actualizada',
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      device: 'Windows PC - Chrome',
      location: 'Ciudad de México',
      status: 'success',
    },
    {
      id: '3',
      type: 'failed_login',
      description: 'Intento de inicio de sesión fallido',
      timestamp: new Date(Date.now() - 172800000).toISOString(),
      device: 'Desconocido',
      location: 'IP: 192.168.1.1',
      status: 'error',
    },
  ]);

  // Privacy settings
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [loginAlerts, setLoginAlerts] = useState(true);
  const [activityLog, setActivityLog] = useState(true);
  const [dataSharing, setDataSharing] = useState(false);

  // Calculate password strength
  useEffect(() => {
    if (!newPassword) {
      setPasswordStrength(0);
      return;
    }

    let strength = 0;
    if (newPassword.length >= 8) strength += 25;
    if (newPassword.length >= 12) strength += 25;
    if (/[A-Z]/.test(newPassword)) strength += 15;
    if (/[a-z]/.test(newPassword)) strength += 15;
    if (/[0-9]/.test(newPassword)) strength += 10;
    if (/[^A-Za-z0-9]/.test(newPassword)) strength += 10;

    setPasswordStrength(Math.min(strength, 100));
  }, [newPassword]);

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      alert('⚠️ Por favor completa todos los campos');
      return;
    }

    if (newPassword !== confirmPassword) {
      alert('⚠️ Las contraseñas no coinciden');
      return;
    }

    if (passwordStrength < 60) {
      alert('⚠️ La contraseña no es lo suficientemente segura');
      return;
    }

    setChangingPassword(true);

    try {
      // TODO: Implementar cambio de contraseña con Mongo Auth
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      alert('✅ Contraseña actualizada exitosamente');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      
      // Add to security log
      const newLog: SecurityLog = {
        id: Date.now().toString(),
        type: 'password_change',
        description: 'Contraseña actualizada exitosamente',
        timestamp: new Date().toISOString(),
        device: 'Windows PC - Chrome',
        location: 'Ciudad de México',
        status: 'success',
      };
      setSecurityLogs(prev => [newLog, ...prev]);
    } catch (error) {
      console.error('Error al cambiar contraseña:', error);
      alert('❌ Error al cambiar la contraseña');
    } finally {
      setChangingPassword(false);
    }
  };

  const handleEnableTwoFactor = async () => {
    try {
      // TODO: Implementar 2FA con Mongo Auth
      // Generar QR code para Google Authenticator
      setQrCodeUrl('https://via.placeholder.com/200x200?text=QR+Code');
      setShowTwoFactorSetup(true);
    } catch (error) {
      console.error('Error al habilitar 2FA:', error);
      alert('❌ Error al habilitar autenticación de dos factores');
    }
  };

  const handleVerifyTwoFactor = async () => {
    if (!twoFactorCode || twoFactorCode.length !== 6) {
      alert('⚠️ Ingresa el código de 6 dígitos');
      return;
    }

    try {
      // TODO: Verificar código con backend
      await new Promise(resolve => setTimeout(resolve, 1000));
      setTwoFactorEnabled(true);
      setShowTwoFactorSetup(false);
      setTwoFactorCode('');
      alert('✅ Autenticación de dos factores activada');
    } catch (error) {
      console.error('Error al verificar código:', error);
      alert('❌ Código incorrecto');
    }
  };

  const handleDisableTwoFactor = async () => {
    if (!confirm('¿Estás seguro de desactivar la autenticación de dos factores?')) {
      return;
    }

    try {
      // TODO: Desactivar 2FA en backend
      await new Promise(resolve => setTimeout(resolve, 1000));
      setTwoFactorEnabled(false);
      alert('✅ Autenticación de dos factores desactivada');
    } catch (error) {
      console.error('Error al desactivar 2FA:', error);
      alert('❌ Error al desactivar 2FA');
    }
  };

  const handleTerminateSession = async (sessionId: string) => {
    if (!confirm('¿Cerrar esta sesión?')) return;

    try {
      // TODO: Implementar cierre de sesión en backend
      await new Promise(resolve => setTimeout(resolve, 1000));
      setActiveSessions(prev => prev.filter(s => s.id !== sessionId));
      alert('✅ Sesión cerrada exitosamente');
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
      alert('❌ Error al cerrar la sesión');
    }
  };

  const handleTerminateAllSessions = async () => {
    if (!confirm('¿Cerrar todas las sesiones excepto la actual? Deberás iniciar sesión nuevamente en otros dispositivos.')) {
      return;
    }

    try {
      // TODO: Cerrar todas las sesiones en backend
      await new Promise(resolve => setTimeout(resolve, 1500));
      setActiveSessions(prev => prev.filter(s => s.current));
      alert('✅ Todas las sesiones cerradas exitosamente');
    } catch (error) {
      console.error('Error al cerrar sesiones:', error);
      alert('❌ Error al cerrar las sesiones');
    }
  };

  const handleDownloadSecurityReport = async () => {
    try {
      // TODO: Generar reporte de seguridad
      const report = {
        usuario: user?.email,
        fecha: new Date().toISOString(),
        sesiones: activeSessions.length,
        logs: securityLogs.length,
        twoFactor: twoFactorEnabled,
      };

      const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `reporte-seguridad-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      
      alert('✅ Reporte descargado exitosamente');
    } catch (error) {
      console.error('Error al descargar reporte:', error);
      alert('❌ Error al generar el reporte');
    }
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength < 40) return 'bg-red-500';
    if (passwordStrength < 70) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getPasswordStrengthLabel = () => {
    if (passwordStrength < 40) return 'Débil';
    if (passwordStrength < 70) return 'Media';
    return 'Fuerte';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('es-MX', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getLogIcon = (type: SecurityLog['type']) => {
    switch (type) {
      case 'login':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'password_change':
        return <Key className="w-5 h-5 text-blue-500" />;
      case 'logout':
        return <LogOut className="w-5 h-5 text-gray-500" />;
      case 'failed_login':
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case 'security_update':
        return <ShieldCheck className="w-5 h-5 text-orange-500" />;
      default:
        return <Info className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Security Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-white dark:bg-gray-800 rounded-xl p-6 border-2 border-green-200 dark:border-green-800"
        >
          <div className="flex items-center justify-between mb-3">
            <ShieldCheck className="w-8 h-8 text-green-500" />
            <span className="text-xs font-bold text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded-full">
              ACTIVO
            </span>
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Seguridad</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Tu cuenta está protegida
          </p>
          <div className="mt-4 text-2xl font-bold text-green-500">
            {twoFactorEnabled ? '2FA Activo' : 'Básica'}
          </div>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-white dark:bg-gray-800 rounded-xl p-6 border-2 border-blue-200 dark:border-blue-800"
        >
          <div className="flex items-center justify-between mb-3">
            <Monitor className="w-8 h-8 text-blue-500" />
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30 px-2 py-1 rounded-full">
              {activeSessions.length} SESIONES
            </span>
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Dispositivos</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Sesiones activas
          </p>
          <div className="mt-4 text-2xl font-bold text-blue-500">
            {activeSessions.length}
          </div>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-white dark:bg-gray-800 rounded-xl p-6 border-2 border-orange-200 dark:border-orange-800"
        >
          <div className="flex items-center justify-between mb-3">
            <FileText className="w-8 h-8 text-orange-500" />
            <span className="text-xs font-bold text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30 px-2 py-1 rounded-full">
              {securityLogs.length} EVENTOS
            </span>
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Actividad</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Registro de accesos
          </p>
          <div className="mt-4 text-2xl font-bold text-orange-500">
            {securityLogs.filter(log => log.status === 'success').length}/{securityLogs.length}
          </div>
        </motion.div>
      </div>

      {/* Security Navigation Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-1">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overview', label: 'Resumen', icon: Shield },
            { id: 'password', label: 'Contraseña', icon: Key },
            { id: 'sessions', label: 'Sesiones', icon: Monitor },
            { id: 'activity', label: 'Actividad', icon: FileText },
            { id: 'privacy', label: 'Privacidad', icon: Lock },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 min-w-[120px] flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-semibold transition-all ${
                activeTab === tab.id
                  ? 'bg-orange-500 text-white shadow-lg'
                  : 'bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-600'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Security Status */}
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-green-500" />
                  Estado de Seguridad
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">Contraseña Segura</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Última actualización hace 7 días</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/40 px-3 py-1 rounded-full">
                      ACTIVO
                    </span>
                  </div>

                  <div className={`flex items-center justify-between p-4 rounded-lg border ${
                    twoFactorEnabled
                      ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                      : 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
                  }`}>
                    <div className="flex items-center gap-3">
                      {twoFactorEnabled ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-yellow-500" />
                      )}
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">Autenticación de Dos Factores (2FA)</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {twoFactorEnabled ? 'Protección adicional activa' : 'Recomendado activar para mayor seguridad'}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={twoFactorEnabled ? handleDisableTwoFactor : handleEnableTwoFactor}
                      className={`text-xs font-bold px-3 py-1 rounded-full ${
                        twoFactorEnabled
                          ? 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/40'
                          : 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/40'
                      }`}
                    >
                      {twoFactorEnabled ? 'ACTIVO' : 'INACTIVO'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">Registro de Actividad</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Monitoreo de accesos habilitado</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/40 px-3 py-1 rounded-full">
                      ACTIVO
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Acciones Rápidas</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveTab('password')}
                    className="flex items-center gap-3 p-4 bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 rounded-lg border border-orange-200 dark:border-orange-800 hover:shadow-md transition-all"
                  >
                    <Key className="w-6 h-6 text-orange-500" />
                    <div className="text-left">
                      <p className="font-semibold text-gray-900 dark:text-white">Cambiar Contraseña</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">Actualiza tu contraseña</p>
                    </div>
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveTab('sessions')}
                    className="flex items-center gap-3 p-4 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg border border-blue-200 dark:border-blue-800 hover:shadow-md transition-all"
                  >
                    <Monitor className="w-6 h-6 text-blue-500" />
                    <div className="text-left">
                      <p className="font-semibold text-gray-900 dark:text-white">Ver Sesiones</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">{activeSessions.length} dispositivos activos</p>
                    </div>
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleDownloadSecurityReport}
                    className="flex items-center gap-3 p-4 bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-lg border border-purple-200 dark:border-purple-800 hover:shadow-md transition-all"
                  >
                    <Download className="w-6 h-6 text-purple-500" />
                    <div className="text-left">
                      <p className="font-semibold text-gray-900 dark:text-white">Descargar Reporte</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">Exportar datos de seguridad</p>
                    </div>
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleTerminateAllSessions}
                    className="flex items-center gap-3 p-4 bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 rounded-lg border border-red-200 dark:border-red-800 hover:shadow-md transition-all"
                  >
                    <LogOut className="w-6 h-6 text-red-500" />
                    <div className="text-left">
                      <p className="font-semibold text-gray-900 dark:text-white">Cerrar Todas las Sesiones</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">Excepto esta</p>
                    </div>
                  </motion.button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'password' && (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <Key className="w-5 h-5 text-orange-500" />
                Cambiar Contraseña
              </h3>

              <div className="space-y-5 max-w-2xl">
                {/* Current Password */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                    Contraseña Actual
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full px-4 py-3 pr-12 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      placeholder="Ingresa tu contraseña actual"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    >
                      {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                    Nueva Contraseña
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-4 py-3 pr-12 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      placeholder="Ingresa tu nueva contraseña"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    >
                      {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>

                  {/* Password Strength Indicator */}
                  {newPassword && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">
                          Fortaleza:
                        </span>
                        <span className={`text-xs font-bold ${
                          passwordStrength < 40 ? 'text-red-500' : 
                          passwordStrength < 70 ? 'text-yellow-500' : 
                          'text-green-500'
                        }`}>
                          {getPasswordStrengthLabel()}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${passwordStrength}%` }}
                          className={`h-full ${getPasswordStrengthColor()} transition-all`}
                        />
                      </div>
                      <div className="mt-2 text-xs text-gray-600 dark:text-gray-400 space-y-1">
                        <p className="flex items-center gap-2">
                          {newPassword.length >= 8 ? (
                            <CheckCircle className="w-3 h-3 text-green-500" />
                          ) : (
                            <div className="w-3 h-3 rounded-full border-2 border-gray-400" />
                          )}
                          Al menos 8 caracteres
                        </p>
                        <p className="flex items-center gap-2">
                          {/[A-Z]/.test(newPassword) && /[a-z]/.test(newPassword) ? (
                            <CheckCircle className="w-3 h-3 text-green-500" />
                          ) : (
                            <div className="w-3 h-3 rounded-full border-2 border-gray-400" />
                          )}
                          Mayúsculas y minúsculas
                        </p>
                        <p className="flex items-center gap-2">
                          {/[0-9]/.test(newPassword) ? (
                            <CheckCircle className="w-3 h-3 text-green-500" />
                          ) : (
                            <div className="w-3 h-3 rounded-full border-2 border-gray-400" />
                          )}
                          Al menos un número
                        </p>
                        <p className="flex items-center gap-2">
                          {/[^A-Za-z0-9]/.test(newPassword) ? (
                            <CheckCircle className="w-3 h-3 text-green-500" />
                          ) : (
                            <div className="w-3 h-3 rounded-full border-2 border-gray-400" />
                          )}
                          Caracter especial (@, #, $, etc.)
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                    Confirmar Nueva Contraseña
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-4 py-3 pr-12 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      placeholder="Confirma tu nueva contraseña"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {confirmPassword && newPassword !== confirmPassword && (
                    <p className="mt-2 text-xs text-red-500 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      Las contraseñas no coinciden
                    </p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleChangePassword}
                    disabled={changingPassword}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    {changingPassword ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        Actualizando...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-5 h-5" />
                        Actualizar Contraseña
                      </>
                    )}
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setCurrentPassword('');
                      setNewPassword('');
                      setConfirmPassword('');
                    }}
                    className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-all"
                  >
                    Cancelar
                  </motion.button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'sessions' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <Monitor className="w-5 h-5 text-blue-500" />
                    Sesiones Activas ({activeSessions.length})
                  </h3>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleTerminateAllSessions}
                    className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg shadow-md transition-all"
                  >
                    <LogOut className="w-4 h-4" />
                    Cerrar Todas
                  </motion.button>
                </div>

                <div className="space-y-4">
                  {activeSessions.map((session) => (
                    <motion.div
                      key={session.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-5 rounded-lg border-2 ${
                        session.current
                          ? 'bg-green-50 dark:bg-green-900/20 border-green-300 dark:border-green-800'
                          : 'bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-600'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className={`p-3 rounded-lg ${
                            session.current
                              ? 'bg-green-100 dark:bg-green-900/40'
                              : 'bg-gray-200 dark:bg-gray-600'
                          }`}>
                            {session.device.includes('iPhone') || session.device.includes('Android') ? (
                              <Smartphone className="w-6 h-6 text-gray-700 dark:text-gray-300" />
                            ) : (
                              <Monitor className="w-6 h-6 text-gray-700 dark:text-gray-300" />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-bold text-gray-900 dark:text-white">{session.device}</p>
                              {session.current && (
                                <span className="text-xs font-bold text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/40 px-2 py-0.5 rounded-full">
                                  ACTUAL
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{session.browser}</p>
                            <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {session.location}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {session.lastActive}
                              </span>
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              IP: {session.ip}
                            </p>
                          </div>
                        </div>
                        {!session.current && (
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleTerminateSession(session.id)}
                            className="flex items-center gap-2 px-3 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded-lg transition-all"
                          >
                            <LogOut className="w-4 h-4" />
                            Cerrar
                          </motion.button>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-orange-500" />
                  Registro de Actividad
                </h3>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleDownloadSecurityReport}
                  className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg shadow-md transition-all"
                >
                  <Download className="w-4 h-4" />
                  Exportar
                </motion.button>
              </div>

              <div className="space-y-3">
                {securityLogs.map((log, index) => (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600"
                  >
                    <div className="flex-shrink-0 mt-0.5">
                      {getLogIcon(log.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-gray-900 dark:text-white">{log.description}</p>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          log.status === 'success'
                            ? 'bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400'
                            : log.status === 'warning'
                            ? 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-600 dark:text-yellow-400'
                            : 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400'
                        }`}>
                          {log.status.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDate(log.timestamp)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Monitor className="w-3 h-3" />
                          {log.device}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {log.location}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-purple-500" />
                  Configuración de Privacidad
                </h3>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Mail className="w-5 h-5 text-blue-500" />
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">Notificaciones por Email</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Recibir actualizaciones por correo</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setEmailNotifications(!emailNotifications)}
                      className={`relative w-14 h-7 rounded-full transition-colors ${
                        emailNotifications ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    >
                      <motion.div
                        animate={{ x: emailNotifications ? 28 : 4 }}
                        className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Bell className="w-5 h-5 text-yellow-500" />
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">Alertas de Inicio de Sesión</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Notificar nuevos accesos a tu cuenta</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setLoginAlerts(!loginAlerts)}
                      className={`relative w-14 h-7 rounded-full transition-colors ${
                        loginAlerts ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    >
                      <motion.div
                        animate={{ x: loginAlerts ? 28 : 4 }}
                        className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-orange-500" />
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">Registro de Actividad</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Mantener historial de accesos</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setActivityLog(!activityLog)}
                      className={`relative w-14 h-7 rounded-full transition-colors ${
                        activityLog ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    >
                      <motion.div
                        animate={{ x: activityLog ? 28 : 4 }}
                        className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Shield className="w-5 h-5 text-red-500" />
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">Compartir Datos</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Permitir análisis de uso para mejoras</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setDataSharing(!dataSharing)}
                      className={`relative w-14 h-7 rounded-full transition-colors ${
                        dataSharing ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    >
                      <motion.div
                        animate={{ x: dataSharing ? 28 : 4 }}
                        className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Data Management */}
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-red-200 dark:border-red-800">
                <h3 className="text-lg font-bold text-red-600 dark:text-red-400 mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Zona de Peligro
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">Descargar Mis Datos</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Exportar toda tu información personal</p>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleDownloadSecurityReport}
                      className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-all"
                    >
                      <Download className="w-4 h-4" />
                      Descargar
                    </motion.button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">Eliminar Cuenta</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Acción permanente e irreversible</p>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => alert('⚠️ Función de eliminación de cuenta - requiere confirmación adicional')}
                      className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                      Eliminar
                    </motion.button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* 2FA Setup Modal */}
      <AnimatePresence>
        {showTwoFactorSetup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowTwoFactorSetup(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full border-2 border-orange-200 dark:border-orange-800 shadow-2xl"
            >
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Smartphone className="w-8 h-8 text-orange-500" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  Configurar Autenticación 2FA
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Escanea el código QR con tu app de autenticación
                </p>
              </div>

              <div className="bg-gray-100 dark:bg-gray-700 p-6 rounded-xl mb-6">
                <img
                  src={qrCodeUrl}
                  alt="QR Code"
                  className="w-full max-w-[200px] mx-auto"
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Código de Verificación
                </label>
                <input
                  type="text"
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white text-center text-2xl font-bold tracking-widest focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                  placeholder="000000"
                  maxLength={6}
                />
              </div>

              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleVerifyTwoFactor}
                  className="flex-1 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg shadow-lg transition-all"
                >
                  Verificar y Activar
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setShowTwoFactorSetup(false);
                    setTwoFactorCode('');
                  }}
                  className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-all"
                >
                  Cancelar
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
