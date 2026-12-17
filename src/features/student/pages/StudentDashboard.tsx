import React, { useEffect, useState, useContext } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LayoutDashboard, Award, Activity, Bell, Home, TrendingUp, Settings, MessageSquare, Sun, Moon, X, ArrowRight, Inbox } from "lucide-react";
import { useAuth } from "../../../contexts/AuthContext";
import { useTheme } from "../../../contexts/ThemeContext";
import { useNavigate } from "react-router-dom";
import { StudentMisCursosTabMejorado } from "../components/StudentMisCursosTabMejorado";
import { StudentCertificadosTab } from "../components/StudentCertificadosTab";
import { StudentProgresoTab } from "../components/StudentProgresoTab";
import {
  StudentActivitiesTab,
  StudentSoporteTab,
} from "../components/StudentTabsCompletos";
import StudentConfig from "../components/StudentConfig";
import StudentResumenTab from "../components/StudentResumenTab.tsx";
import StudentComunidadTab from "../components/StudentComunidadTab.tsx";
import WelcomeOverlay from "../../../shared/components/WelcomeOverlay";
import { useUserIdentity } from "../../../hooks/useUserIdentity";
import { useStudentNotifications } from "../context/StudentNotificationsContext";
import { StudentNotificationsPanel } from "../components/StudentNotificationsPanel";
import { formatRelativeTime } from "../../../utils/formatRelativeTime";

type TabId =
  | "resumen"
  | "progreso"
  | "actividades"
  | "certificaciones"
  | "comunidad"
  | "soporte"
  | "configuracion";

interface Tab {
  id: TabId;
  label: string;
  icon: React.ReactNode;
}

const TABS: Tab[] = [
  { id: "resumen", label: "Resumen", icon: <LayoutDashboard className="w-5 h-5" /> },
  { id: "progreso", label: "Progreso", icon: <TrendingUp className="w-5 h-5" /> },
  { id: "actividades", label: "Actividades", icon: <Activity className="w-5 h-5" /> },
  { id: "certificaciones", label: "Certificaciones", icon: <Award className="w-5 h-5" /> },
  { id: "comunidad", label: "Comunidad", icon: <MessageSquare className="w-5 h-5" /> },
  { id: "soporte", label: "Soporte", icon: <MessageSquare className="w-5 h-5" /> },
  { id: "configuracion", label: "Configuración", icon: <Settings className="w-5 h-5" /> },
];


export const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabId>("resumen");
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);
  const [showNotificationsPanel, setShowNotificationsPanel] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const [showWelcome, setShowWelcome] = useState(false);
  const { displayName, initials, roleLabel, normalizedRole } = useUserIdentity();
  const {
    notifications,
    unreadCount,
    hasNotifications,
    dismissNotification,
  } = useStudentNotifications();

  // Estado global mínimo para nombre, correo y foto de perfil
  const [sidebarProfile, setSidebarProfile] = useState({
    nombre: user?.user_metadata?.name || displayName || 'Estudiante',
    correo: user?.email || user?.user_metadata?.email || '',
    imagen: user?.user_metadata?.avatar_url || '',
  });

  // Handler para actualizar desde configuración
  const handleProfileUpdate = (data: { nombre: string; correo: string; imagen: string }) => {
    setSidebarProfile(data);
  };

  // Sync with URL hash and default to 'resumen'
  useEffect(() => {
    const validTabs = new Set(TABS.map((t) => t.id));
    const applyHash = () => {
      const hash = (window.location.hash || "#resumen").slice(1) as TabId;
      setActiveTab(validTabs.has(hash) ? hash : "resumen");
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  // Welcome per session
  useEffect(() => {
    try {
      const key = 'welcome_shown_student';
      const seen = typeof window !== 'undefined' ? sessionStorage.getItem(key) : '1';
      if (!seen) {
        setShowWelcome(true);
        sessionStorage.setItem(key, '1');
      }
    } catch {}
  }, []);

  // Sidebar will update hash; content listens via effect

  const handleGoHome = () => {
    navigate("/");
  };

  const openNotificationsPanel = () => {
    setShowNotificationsDropdown(false);
    setShowNotificationsPanel(true);
  };

  const notificationStyles = {
    info: {
      wrapper: "bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500",
      title: "text-blue-900 dark:text-blue-200",
    },
    success: {
      wrapper: "bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500",
      title: "text-green-900 dark:text-green-200",
    },
    warning: {
      wrapper: "bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-500",
      title: "text-amber-900 dark:text-amber-200",
    },
  } as const;

  const renderTabContent = () => {
    switch (activeTab) {
      case "resumen":
        return <StudentResumenTab />;
      case "certificaciones":
        return <StudentCertificadosTab />;
      case "actividades":
        return <StudentActivitiesTab />;
      case "progreso":
        return <StudentProgresoTab />;
      case "comunidad":
        return <StudentComunidadTab />;
      case "soporte":
        return <StudentSoporteTab />;
      case "configuracion":
        return <StudentConfig onProfileUpdate={handleProfileUpdate} />;
      default:
        return <StudentResumenTab />;
    }
  };

  return (
    <>
      <StudentNotificationsPanel open={showNotificationsPanel} onClose={() => setShowNotificationsPanel(false)} />
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <WelcomeOverlay role={normalizedRole} name={displayName} open={showWelcome} onClose={() => setShowWelcome(false)} />
      <header className="sticky top-0 z-20 bg-white dark:bg-gray-800 border-b border-orange-200 dark:border-gray-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 h-14 sm:h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <img
              src="/icon.png"
              alt="Enforcer Academy"
              className="h-8 w-8 sm:h-10 sm:w-10 rounded-lg object-cover"
            />
            <div className="hidden xs:block">
              <h1 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white leading-tight">Enforcer Academy</h1>
              <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 leading-tight">Mi Aprendizaje</p>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 md:gap-4">
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowNotificationsDropdown(!showNotificationsDropdown)}
                className="relative p-1.5 sm:p-2.5 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors text-orange-600 dark:text-orange-500"
              >
                <Bell className="w-5 h-5 sm:w-6 sm:h-6" />
                {hasNotifications && (
                  <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 w-2 h-2 sm:w-2.5 sm:h-2.5 bg-red-500 rounded-full animate-pulse" />
                )}
              </motion.button>

              <AnimatePresence>
                {showNotificationsDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-72 sm:w-80 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-orange-100 dark:border-gray-700 p-4 z-50"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-white">Notificaciones</h3>
                        <p className="text-xs text-gray-500">{unreadCount} pendientes</p>
                      </div>
                      <button
                        onClick={openNotificationsPanel}
                        className="text-xs font-semibold text-orange-600 hover:text-orange-500"
                      >
                        Ver panel
                      </button>
                    </div>
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-4 rounded-lg border border-dashed border-gray-200 dark:border-gray-700 text-center text-sm text-gray-500 dark:text-gray-400">
                          <Inbox className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                          Sin notificaciones
                        </div>
                      ) : (
                        notifications.slice(0, 3).map((notification) => {
                          const styles = notificationStyles[notification.category];
                          return (
                            <div key={notification.id} className={`p-3 rounded-lg ${styles.wrapper}`}>
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <p className={`text-xs font-semibold ${styles.title}`}>{notification.title}</p>
                                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{notification.message}</p>
                                  <p className="text-xs text-gray-500 mt-2">{formatRelativeTime(notification.timestamp)}</p>
                                </div>
                                <button
                                  onClick={() => dismissNotification(notification.id)}
                                  className="p-1 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                                  aria-label="Descartar notificación"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                    <button
                      onClick={openNotificationsPanel}
                      className="mt-3 w-full inline-flex items-center justify-center gap-2 text-sm font-semibold text-orange-600 hover:text-orange-500"
                    >
                      Ver todas las notificaciones
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              onClick={toggleTheme}
              className="p-1.5 sm:p-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-600 dark:text-gray-400"
              aria-label="Alternar modo oscuro/claro"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5 sm:w-6 h-6" /> : <Moon className="w-5 h-5 sm:w-6 h-6" />}
            </button>

            {/* Eliminado: bloque de usuario, correo y letra naranja */}

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleGoHome}
              className="inline-flex items-center gap-1 sm:gap-2 px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 hover:bg-orange-100 dark:hover:bg-orange-900/40 transition-colors flex-shrink-0"
            >
              <Home className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden sm:inline text-sm font-semibold">Volver al inicio</span>
              <span className="sm:hidden text-xs font-semibold">Inicio</span>
            </motion.button>
          </div>
        </div>
      </header>
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-4 sm:py-6">
        {/* Main content */}
        <main>
          <div className="mb-3 sm:mb-4">
            <div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm font-semibold text-orange-600 uppercase tracking-wide">
              {TABS.find((t) => t.id === activeTab)?.icon}
              <span>{TABS.find((t) => t.id === activeTab)?.label}</span>
            </div>
            <h2 className="mt-1 sm:mt-2 text-lg sm:text-2xl font-bold text-gray-900 dark:text-white">
              {activeTab === "resumen" && "Resumen de mi aprendizaje"}
              {activeTab === "progreso" && "Mi Progreso"}
              {activeTab === "actividades" && "Actividades y tareas"}
              {activeTab === "certificaciones" && "Certificaciones y DC-3"}
              {activeTab === "comunidad" && "Comunidad"}
              {activeTab === "soporte" && "Soporte"}
              {activeTab === "configuracion" && "Configuración"}
            </h2>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-4 sm:space-y-6"
            >
              {activeTab === "resumen" ? (
                <>
                  <StudentResumenTab />
                  {/* Acceso rápido a Mis Cursos */}
                  <div className="mt-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Mis Cursos</h3>
                    <StudentMisCursosTabMejorado />
                  </div>
                </>
              ) : (
                renderTabContent()
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
    </>
  );
};
