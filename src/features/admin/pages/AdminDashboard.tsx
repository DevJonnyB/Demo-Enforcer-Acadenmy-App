import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Home, Search, Sun, Moon, User, Settings, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../../contexts/ThemeContext';
import { AdminAnalyticaTab } from '../components/AdminAnalyticaTab';
import { AdminFinanzasTab } from '../components/AdminFinanzasTab';
import { AdminSeguridadTab } from '../components/AdminSeguridadTab';
import { AdminConfiguracionTab } from '../components/AdminConfiguracionTab';
import AdminResumenTab from '../components/AdminResumenTab';
import { AdminSoporteTabMejorado } from '../components/AdminSoporteTabMejorado';
import OfertasManager from '../../shared/components/OfertasManager';
import AdminUsuariosTabMejorado from '../components/AdminUsuariosTabMejorado';
import AdminCatalogosTab from '../components/AdminCatalogosTab';
import WelcomeOverlay from '../../../shared/components/WelcomeOverlay';
import { useUserIdentity } from '../../../hooks/useUserIdentity';

type TabId =
  | 'resumen'
  | 'analitica'
  | 'finanzas'
  | 'catalogos'
  | 'usuarios'
  | 'ofertas'
  | 'soporte'
  | 'seguridad'
  | 'configuracion';

export const AdminDashboard: React.FC = () => {
  const { signOut, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const { displayName, initials, roleLabel, normalizedRole } = useUserIdentity();
  const [activeTab, setActiveTab] = useState<TabId>('resumen');
  const adminId = user?.id || 1; // ID del admin para ofertas
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showWelcome, setShowWelcome] = useState(false);

  // Sincronizar activeTab con hash de la URL
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      const validTabs: TabId[] = [
        'resumen', 'analitica', 'finanzas', 'catalogos', 'usuarios',
        'ofertas', 'soporte', 'seguridad', 'configuracion'
      ];
      if (hash && validTabs.includes(hash as TabId)) {
        setActiveTab(hash as TabId);
      } else if (!hash) {
        // Si no hay hash, sincronizar el resumen por defecto con el URL
        setActiveTab('resumen');
        window.location.hash = 'resumen';
      }
    };

    // Set initial tab from hash
    handleHashChange();

    // Listen to hash changes
    window.addEventListener('hashchange', handleHashChange);

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Mostrar portada de bienvenida por sesión
  useEffect(() => {
    try {
      const key = 'welcome_shown_admin';
      const seen = typeof window !== 'undefined' ? sessionStorage.getItem(key) : '1';
      if (!seen) {
        setShowWelcome(true);
        sessionStorage.setItem(key, '1');
      }
    } catch {
      // no-op
    }
  }, []);

  const handleGoHome = () => navigate('/');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'resumen':
        return <AdminResumenTab />;
      case 'analitica':
        return <AdminAnalyticaTab />;
      case 'finanzas':
        return <AdminFinanzasTab />;
      case 'catalogos':
        return <AdminCatalogosTab />;
      case 'usuarios':
        return <AdminUsuariosTabMejorado />;
      case 'ofertas':
        return <OfertasManager userRole="admin" userId={adminId} />;
      case 'soporte':
        return <AdminSoporteTabMejorado />;
      case 'seguridad':
        return <AdminSeguridadTab />;
      case 'configuracion':
        return <AdminConfiguracionTab />;
      default:
        return <AdminResumenTab />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
  <WelcomeOverlay role={normalizedRole === 'student' ? 'admin' : normalizedRole} name={displayName} open={showWelcome} onClose={() => setShowWelcome(false)} />
      {/* STICKY HEADER */}
      <header className="sticky top-0 z-50 bg-white dark:bg-gray-800 border-b border-orange-200 dark:border-gray-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2">
          {/* Logo Horizontal */}
          <div className="flex items-center flex-shrink-0">
            <img 
              src="/horizontalicon.png" 
              alt="Enforcer Academy" 
              className="h-8 sm:h-10 object-contain"
            />
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-xs sm:max-w-2xl">
            <div className="relative">
              <Search className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 w-4 sm:w-5 h-4 sm:h-5 text-gray-400 dark:text-gray-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar en el dashboard..."
                className="w-full pl-8 sm:pl-10 pr-2 sm:pr-4 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent transition text-sm sm:text-base"
              />
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1 sm:gap-3">
            {/* Dark Mode Toggle */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleTheme}
              className="p-1.5 sm:p-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-700 dark:text-gray-300"
              title={theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'}
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5 sm:w-6 h-6" />
              ) : (
                <Moon className="w-5 h-5 sm:w-6 h-6" />
              )}
            </motion.button>

            {/* Notifications Bell - NARANJA */}
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-1.5 sm:p-2.5 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors text-orange-600 dark:text-orange-500"
              >
                <Bell className="w-5 h-5 sm:w-6 h-6" />
                <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 w-2 h-2 sm:w-2.5 sm:h-2.5 bg-red-500 rounded-full animate-pulse" />
              </motion.button>

              {/* Notification Dropdown */}
              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-72 sm:w-80 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-orange-100 dark:border-gray-700 p-4 z-50"
                  >
                    <h3 className="font-bold text-gray-900 dark:text-white mb-3">Notificaciones</h3>
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border-l-4 border-amber-500">
                        <p className="text-xs font-semibold text-amber-900 dark:text-amber-400">Certificaciones por vencer</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">5 certificaciones DC-3 vencen en 7 días</p>
                        <p className="text-xs text-gray-500 mt-2">19-oct, 10:30 a.m.</p>
                      </div>
                      <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-l-4 border-blue-500">
                        <p className="text-xs font-semibold text-blue-900 dark:text-blue-400">Sesiones con aforo bajo</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">3 sesiones tienen menos del 50% de capacidad ocupada</p>
                        <p className="text-xs text-gray-500 mt-2">19-oct, 09:15 a.m.</p>
                      </div>
                      <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border-l-4 border-green-500">
                        <p className="text-xs font-semibold text-green-900 dark:text-green-400">Meta alcanzada</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Cumplimiento STPS: 94% ✓</p>
                        <p className="text-xs text-gray-500 mt-2">18-oct, 14:45 p.m.</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* User Profile with Dropdown */}
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="hidden xs:flex items-center gap-2 sm:gap-3 pl-2 sm:pl-3 border-l border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg pr-2 sm:pr-3 py-1.5 sm:py-2 transition-colors"
              >
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-orange-600 to-amber-600 flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold text-xs sm:text-sm">
                    {initials.charAt(0)}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white truncate max-w-[120px]">{displayName}</p>
                  <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400">{roleLabel}</p>
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
              </motion.button>

              {/* User Menu Dropdown */}
              <AnimatePresence>
                {showUserMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden z-50"
                  >
                    {/* User Info Header */}
                    <div className="p-4 bg-gradient-to-r from-orange-600 to-amber-600 text-white">
                      <p className="font-semibold">{displayName}</p>
                      <p className="text-xs opacity-90">{roleLabel}</p>
                    </div>

                    {/* Menu Options */}
                    <div className="py-2">
                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          window.location.hash = 'resumen';
                        }}
                        className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left"
                      >
                        <Settings className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">Mi Panel</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Dashboard principal</p>
                        </div>
                      </button>

                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          navigate('/profile');
                        }}
                        className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left"
                      >
                        <User className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">Mi Perfil</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Editar información personal</p>
                        </div>
                      </button>

                      <div className="border-t border-gray-200 dark:border-gray-700 my-2" />

                      <button
                        onClick={async () => {
                          setShowUserMenu(false);
                          await signOut();
                          navigate('/');
                        }}
                        className="w-full px-4 py-3 flex items-center gap-3 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-left text-red-600 dark:text-red-400"
                      >
                        <LogOut className="w-5 h-5" />
                        <div>
                          <p className="text-sm font-medium">Cerrar Sesión</p>
                          <p className="text-xs opacity-75">Salir de tu cuenta</p>
                        </div>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Home */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleGoHome}
              className="p-1.5 sm:p-2.5 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors text-orange-600 dark:text-orange-500"
              title="Volver al inicio"
            >
              <Home className="w-5 h-5 sm:w-6 h-6" />
            </motion.button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-4 sm:py-8">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.2 }}
        >
          {renderTabContent()}
        </motion.div>
      </main>
    </div>
  );
};
