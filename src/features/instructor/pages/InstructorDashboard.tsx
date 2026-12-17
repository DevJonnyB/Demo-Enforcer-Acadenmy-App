import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  Award,
  Bell,
  Home,
  TrendingUp,
  Settings,
  Sun,
  Moon,
  Users,
  FileText,
  BarChart3,
  ShieldCheck,
  PlusCircle,
  ClipboardList,
  FileSpreadsheet,
  Share2,
  UserPlus,
  SlidersHorizontal,
  MessageSquare,
  Briefcase,
  Target,
  UserCheck,
  Tags,
  GraduationCap,
  CalendarDays,
} from "lucide-react";
import { useAuth } from "../../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useCourses } from "../../../contexts/CoursesContext";
import { useTheme } from "../../../contexts/ThemeContext";
import { InstructorEstudiantesMejoradoTab } from "../components/InstructorEstudiantesMejoradoTab";
import { InstructorMaterialesMejoradoTab } from "../components/InstructorMaterialesMejoradoTab";
import { InstructorAnalyticaMejoradoTab } from "../components/InstructorAnalyticaMejoradoTab";
import { InstructorConfiguracionTab } from "../components/InstructorTabsCompletos";
import { InstructorSeguridadTab } from "../components/InstructorSeguridadTab";
import { InstructorComunidadTab } from "../components/InstructorComunidadTab";
import {
  buildCoursePerformanceDataset,
  computeCoursePerformanceTotals
} from "../data/coursePerformanceMock";
import {
  exportCoursePerformanceCsv,
  shareCoursePerformanceSnapshot
} from "../utils/performanceActions";
import {
  exportUsersToCSV,
  exportCertificationsToExcel,
  generateCertificationsPDF,
} from "../../../services/instructorServices";

// Componentes del instructor
import { InstructorMisCursosTabMejorado } from '../components/InstructorMisCursosTabMejorado';
import { InstructorSessionsTab } from '../components/InstructorSessionsTab';
import { InstructorCourseManagementTab } from '../components/InstructorCourseManagementTab';

// Componentes mejorados del admin adaptados para instructor
import { InstructorProgresoMejoradoTab } from '../components/InstructorProgresoMejoradoTab';
import InstructorUsuariosTab from '../components/InstructorUsuariosTab';
import InstructorCertificacionesTab from '../components/InstructorCertificacionesTab';
import InstructorCertificacionesHistorialTab from '../components/InstructorCertificacionesHistorialTab';
import OfertasManager from '../../shared/components/OfertasManager';
import { AdminEncuestasTab } from '../../admin/components/AdminEncuestasTab';
import WelcomeOverlay from '../../../shared/components/WelcomeOverlay';
import { useUserIdentity } from '../../../hooks/useUserIdentity';

// Componente de catálogo específico para instructor
import InstructorCatalogoTab from '../components/InstructorCatalogoTab';
import InstructorResumenTab from '../components/InstructorResumenTab';

type TabId =
  | "resumen"
  | "mis-cursos"
  | "creacion-cursos"
  | "agenda"
  | "certificaciones"
  | "progreso"
  | "estudiantes"
  | "materiales"
  | "analitica"
  | "encuestas"
  | "usuarios"
  | "historial-certificaciones"
  | "catalogo"
  | "ofertas"
  | "comunidad"
  | "seguridad"
  | "soporte";

interface Tab {
  id: TabId;
  label: string;
  icon: React.ReactNode;
}

const TABS: Tab[] = [
  { id: "resumen", label: "Resumen", icon: <Home className="w-5 h-5" /> },
  { id: "mis-cursos", label: "Mis Cursos", icon: <BookOpen className="w-5 h-5" /> },
  { id: "creacion-cursos", label: "Crear/Editar Cursos", icon: <PlusCircle className="w-5 h-5" /> },
  { id: "agenda", label: "Agenda", icon: <CalendarDays className="w-5 h-5" /> },
  { id: "certificaciones", label: "Certificaciones", icon: <Award className="w-5 h-5" /> },
  { id: "progreso", label: "Progreso", icon: <TrendingUp className="w-5 h-5" /> },
  { id: "estudiantes", label: "Estudiantes", icon: <Users className="w-5 h-5" /> },
  { id: "usuarios", label: "Usuarios", icon: <UserCheck className="w-5 h-5" /> },
  { id: "historial-certificaciones", label: "Historial Cert.", icon: <GraduationCap className="w-5 h-5" /> },
  { id: "catalogo", label: "Catálogo", icon: <Briefcase className="w-5 h-5" /> },
  { id: "ofertas", label: "Gestión de Ofertas", icon: <Tags className="w-5 h-5" /> },
  { id: "materiales", label: "Materiales", icon: <FileText className="w-5 h-5" /> },
  { id: "analitica", label: "Analítica", icon: <BarChart3 className="w-5 h-5" /> },
  { id: "encuestas", label: "Encuestas", icon: <MessageSquare className="w-5 h-5" /> },
  { id: "comunidad", label: "Comunidad", icon: <Target className="w-5 h-5" /> },
  { id: "seguridad", label: "Seguridad", icon: <ShieldCheck className="w-5 h-5" /> },
  { id: "soporte", label: "Soporte", icon: <Settings className="w-5 h-5" /> },
];

export const InstructorDashboard: React.FC = () => {
  const { user } = useAuth();
  const { courses, getCoursesByInstructor } = useCourses();
  const navigate = useNavigate();
  const { displayName, initials, roleLabel } = useUserIdentity();
  const [activeTab, setActiveTab] = useState<TabId>("resumen");
  const [showWelcome, setShowWelcome] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const instructorId = useMemo(() => parseInt(user?.user_metadata?.id || "0", 10), [user?.user_metadata?.id]);

  const instructorCourses = useMemo(() => {
    return getCoursesByInstructor(instructorId);
  }, [courses, getCoursesByInstructor, instructorId]);

  const performanceDataset = useMemo(() => {
    return buildCoursePerformanceDataset(instructorCourses);
  }, [instructorCourses]);

  const performanceTotals = useMemo(() => {
    return computeCoursePerformanceTotals(performanceDataset);
  }, [performanceDataset]);

  type Action = { id: string; label: string; icon: React.ReactNode; onClick: () => void | Promise<void> };

  const tabDetails = useMemo(
    () => ({
      resumen: {
        title: "Resumen Ejecutivo",
        description: "",
      },
      "mis-cursos": {
        title: "Gestión de Cursos",
        description:
          "Administra programación, asistencia y evaluaciones para cada curso. Vista completa de tus cohortes activos.",
      },
      "creacion-cursos": {
        title: "Creación y Edición de Cursos",
        description:
          "Crea nuevos cursos, edita contenido, gestiona módulos y publica/despublica cursos del catálogo.",
      },
      agenda: {
        title: "Próximas Sesiones",
        description:
          "Programa sesiones presenciales o en línea, comparte enlaces y controla capacidad en tiempo real.",
      },
      certificaciones: {
        title: "Gestión de Certificaciones DC-3",
        description:
          "Crea, edita y emite certificados de competencias laborales",
      },
      progreso: {
        title: "Progreso Académico",
        description:
          "Analiza indicadores clave para detectar grupos o estudiantes que requieren apoyo adicional.",
      },
      estudiantes: {
        title: "Estudiantes Asignados",
        description:
          "Consulta expedientes, historial de participación y comunica recordatorios en un solo lugar.",
      },
      usuarios: {
        title: "Gestión de Usuarios",
        description:
          "Administra estudiantes e instructores. Gestiona roles, permisos y accesos al sistema.",
      },
      "historial-certificaciones": {
        title: "Historial de Certificaciones",
        description:
          "Consulta el historial completo de certificados emitidos por alumno con filtros avanzados.",
      },
      catalogo: {
        title: "Catálogo de Cursos",
        description:
          "Explora el catálogo completo de cursos disponibles con portadas y detalles.",
      },
      ofertas: {
        title: "",
        description: "",
      },
      materiales: {
        title: "Materiales y Evaluaciones",
        description:
          "Actualiza guías, recursos descargables y herramientas prácticas vinculadas a tus cursos.",
      },
      analitica: {
        title: "Analítica Avanzada",
        description:
          "Obtén visualizaciones de engagement, completion y métricas de satisfacción.",
      },
      encuestas: {
        title: "Encuestas Post-Pago",
        description:
          "Consulta resultados de satisfacción por curso y filtra por rango de fechas o folio.",
      },
      comunidad: {
        title: "Comunidad del Curso",
        description:
          "Participa en debates, responde dudas y comparte mejores prácticas con estudiantes.",
      },
      seguridad: {
        title: "Seguridad",
        description:
          "Gestiona la seguridad de tu cuenta y configuraciones de privacidad.",
      },
      soporte: {
        title: "Soporte y Ayuda",
        description:
          "Configura tu perfil, gestiona preferencias y encuentra ayuda cuando la necesites.",
      },
    }),
    []
  );

  const handleTabChange = useCallback((tabId: TabId) => {
    setActiveTab(tabId);
    if (typeof window !== "undefined" && window.location.hash !== `#${tabId}`) {
      window.location.hash = tabId;
    }
  }, []);

  const handleExportPerformance = useCallback(() => {
    exportCoursePerformanceCsv(performanceDataset);
  }, [performanceDataset]);

  const handleSharePerformance = useCallback(() => {
    shareCoursePerformanceSnapshot(performanceDataset);
  }, [performanceDataset]);

  const handleCopySummary = useCallback(() => {
    const summary = [
      `Cursos activos: ${performanceTotals.totalCourses}`,
      `Estudiantes activos: ${performanceTotals.activeStudents}/${performanceTotals.totalStudents}`,
      `Progreso promedio: ${performanceTotals.averageProgress}%`,
      `Horas impartidas: ${performanceTotals.totalHours}`
    ].join("\n");

    if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(summary).then(() => {
        if (typeof window !== "undefined" && window.alert) {
          window.alert("Resumen copiado. Puedes compartirlo con tu equipo.");
        }
      }).catch(() => {
        if (typeof window !== "undefined" && window.alert) {
          window.alert(summary);
        }
      });
    } else if (typeof window !== "undefined" && window.alert) {
      window.alert(summary);
    }
  }, [performanceTotals]);

  const tabQuickActions = useMemo<Record<TabId, Action[]>>(
    () => ({
      resumen: [],
      "mis-cursos": [
        {
          id: "ver-analitica",
          label: "Analítica",
          icon: <BarChart3 className="w-5 h-5" />,
          onClick: () => handleTabChange("analitica"),
        },
      ],
      "creacion-cursos": [],
      agenda: [],
      certificaciones: [],
      progreso: [
        {
          id: "descargar-reporte",
          label: "Descargar reporte",
          icon: <FileSpreadsheet className="w-5 h-5" />,
          onClick: handleExportPerformance,
        },
        {
          id: "compartir",
          label: "Compartir avance",
          icon: <Share2 className="w-5 h-5" />,
          onClick: handleSharePerformance,
        },
      ],
      estudiantes: [
        {
          id: "invitar",
          label: "Invitar estudiante",
          icon: <UserPlus className="w-5 h-5" />,
          onClick: () => handleTabChange("mis-cursos"),
        },
        {
          id: "seguimiento",
          label: "Seguimiento",
          icon: <TrendingUp className="w-5 h-5" />,
          onClick: () => handleTabChange("progreso"),
        },
      ],
      usuarios: [
        {
          id: "agregar-usuario",
          label: "Agregar usuario",
          icon: <UserPlus className="w-5 h-5" />,
          onClick: () => {
            // TODO: Implementar modal de creación de usuario
            alert('Función de agregar usuario - implementar modal de creación con formulario');
          },
        },
        {
          id: "exportar-usuarios",
          label: "Exportar usuarios",
          icon: <FileSpreadsheet className="w-5 h-5" />,
          onClick: async () => {
            try {
              await exportUsersToCSV();
              alert('✅ Lista de usuarios exportada exitosamente');
            } catch (error) {
              console.error('Error al exportar usuarios:', error);
              alert('❌ Error al exportar usuarios. Verifica tu conexión a Mongo.');
            }
          },
        },
      ],
      "historial-certificaciones": [
        {
          id: "exportar-historial",
          label: "Exportar historial",
          icon: <FileSpreadsheet className="w-5 h-5" />,
          onClick: async () => {
            try {
              await exportCertificationsToExcel();
              alert('✅ Historial de certificaciones exportado exitosamente');
            } catch (error) {
              console.error('Error al exportar certificaciones:', error);
              alert('❌ Error al exportar certificaciones. Verifica tu conexión a Mongo.');
            }
          },
        },
        {
          id: "generar-reporte",
          label: "Generar reporte",
          icon: <ClipboardList className="w-5 h-5" />,
          onClick: async () => {
            try {
              await generateCertificationsPDF();
              alert('✅ Reporte PDF generado exitosamente');
            } catch (error) {
              console.error('Error al generar reporte:', error);
              alert('❌ Error al generar reporte PDF. Verifica tu conexión a Mongo.');
            }
          },
        },
      ],
      catalogo: [
        {
          id: "agregar-curso",
          label: "Agregar curso",
          icon: <PlusCircle className="w-5 h-5" />,
          onClick: () => handleTabChange("materiales"),
        },
        {
          id: "ver-estadisticas",
          label: "Ver estadísticas",
          icon: <BarChart3 className="w-5 h-5" />,
          onClick: () => handleTabChange("analitica"),
        },
      ],
      ofertas: [],
      materiales: [
        {
          id: "sincronizar",
          label: "Sincronizar recursos",
          icon: <FileText className="w-5 h-5" />,
          onClick: () => handleTabChange("mis-cursos"),
        },
        {
          id: "impacto",
          label: "Impacto",
          icon: <BarChart3 className="w-5 h-5" />,
          onClick: () => handleTabChange("analitica"),
        },
      ],
      analitica: [
        {
          id: "exportar",
          label: "Exportar CSV",
          icon: <FileSpreadsheet className="w-5 h-5" />,
          onClick: handleExportPerformance,
        },
        {
          id: "resumen",
          label: "Resumen cursos",
          icon: <BookOpen className="w-5 h-5" />,
          onClick: handleCopySummary,
        },
      ],
      encuestas: [],
      comunidad: [],
      seguridad: [],
      soporte: [
        {
          id: "perfil",
          label: "Actualizar perfil",
          icon: <Settings className="w-5 h-5" />,
          onClick: () => navigate("/profile"),
        },
        {
          id: "preferencias",
          label: "Preferencias",
          icon: <SlidersHorizontal className="w-5 h-5" />,
          onClick: () => handleTabChange("mis-cursos"),
        },
      ],
    }),
    [
      handleTabChange,
      navigate,
      handleExportPerformance,
      handleSharePerformance,
      handleCopySummary
    ]
  );

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const validTabs = new Set<TabId>(TABS.map((tab) => tab.id));

    const syncFromHash = () => {
      const hash = window.location.hash.slice(1) as TabId;
      if (hash && validTabs.has(hash)) {
        setActiveTab(hash);
      } else if (!hash) {
        handleTabChange("resumen");
      }
    };

    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);

    return () => {
      window.removeEventListener("hashchange", syncFromHash);
    };
  }, [handleTabChange]);

  // Welcome per session
  useEffect(() => {
    try {
      const key = 'welcome_shown_instructor';
      const seen = typeof window !== 'undefined' ? sessionStorage.getItem(key) : '1';
      if (!seen) {
        setShowWelcome(true);
        sessionStorage.setItem(key, '1');
      }
    } catch {}
  }, []);

  const handleGoHome = () => {
    navigate("/");
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "resumen":
        return <InstructorResumenTab onNavigateToTab={handleTabChange as (tabId: string) => void} />;
      case "mis-cursos":
        return <InstructorMisCursosTabMejorado />;
      case "creacion-cursos":
        return <InstructorCourseManagementTab />;
      case "agenda":
        return <InstructorSessionsTab />;
      case "certificaciones":
        return <InstructorCertificacionesTab />;
      case "progreso":
        return <InstructorProgresoMejoradoTab />;
      case "estudiantes":
        return <InstructorEstudiantesMejoradoTab />;
      case "usuarios":
        return <InstructorUsuariosTab />;
      case "historial-certificaciones":
        return <InstructorCertificacionesHistorialTab />;
      case "catalogo":
        return <InstructorCatalogoTab />;
      case "ofertas":
        return <OfertasManager userRole="instructor" userId={instructorId} />;
      case "materiales":
        return <InstructorMaterialesMejoradoTab />;
      case "analitica":
        return <InstructorAnalyticaMejoradoTab />;
      case "encuestas":
        return <AdminEncuestasTab />;
      case "comunidad":
        return <InstructorComunidadTab />;
      case "seguridad":
        return <InstructorSeguridadTab />;
      case "soporte":
        return <InstructorConfiguracionTab />;
      default:
        return <InstructorResumenTab onNavigateToTab={handleTabChange as (tabId: string) => void} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <WelcomeOverlay role="instructor" name={displayName} open={showWelcome} onClose={() => setShowWelcome(false)} />
      <header className="sticky top-0 z-30 bg-white dark:bg-gray-800 border-b border-orange-200 dark:border-gray-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 min-h-[56px] sm:min-h-[64px] flex items-center justify-between gap-1 sm:gap-2">
          <div className="flex items-center gap-1 sm:gap-3 flex-shrink-0">
            <img
              src="/icon.png"
              alt="Enforcer Academy"
              className="h-7 w-7 sm:h-10 sm:w-10 rounded-lg object-cover flex-shrink-0"
            />
            <div className="hidden xs:block">
              <h1 className="text-xs sm:text-lg font-bold text-gray-900 dark:text-white leading-tight">Enforcer Academy</h1>
              <p className="text-[9px] sm:text-xs text-gray-500 dark:text-gray-400 leading-tight">Portal de Instructor</p>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 md:gap-4">
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-1 sm:p-1.5 sm:p-2.5 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors text-orange-600 dark:text-orange-500"
              >
                <Bell className="w-4 h-4 sm:w-6 sm:h-6" />
                <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 w-1.5 h-1.5 sm:w-2.5 sm:h-2.5 bg-red-500 rounded-full animate-pulse" />
              </motion.button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-72 sm:w-80 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-orange-100 dark:border-gray-700 p-4 z-[60]"
                  >
                    <h3 className="font-bold text-gray-900 dark:text-white mb-3">Notificaciones</h3>
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg border-l-4 border-orange-500">
                        <p className="text-xs font-semibold text-orange-900 dark:text-orange-400">Estudiante en riesgo</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Necesita soporte académico</p>
                        <p className="text-xs text-gray-500 mt-2">hace 2 horas</p>
                      </div>
                      <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border-l-4 border-green-500">
                        <p className="text-xs font-semibold text-green-900 dark:text-green-400">Certificados listos</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">2 certificados disponibles</p>
                        <p className="text-xs text-gray-500 mt-2">hace 4 horas</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              onClick={toggleTheme}
              className="p-1 sm:p-1.5 sm:p-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-600 dark:text-gray-400"
            >
              {theme === "dark" ? <Sun className="w-4 h-4 sm:w-6 sm:h-6" /> : <Moon className="w-4 h-4 sm:w-6 sm:h-6" />}
            </button>

            <div className="hidden xs:flex items-center gap-1 sm:gap-3 pl-1 sm:pl-3 border-l border-gray-200 dark:border-gray-700">
              <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-orange-600 to-amber-600 flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold text-xs sm:text-sm">{initials.charAt(0)}</span>
              </div>
              <div className="text-right">
                <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white truncate max-w-[100px] sm:max-w-[120px]">{displayName}</p>
                <p className="text-[9px] sm:text-xs text-gray-500 dark:text-gray-400">{roleLabel}</p>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleGoHome}
              className="inline-flex items-center gap-1 sm:gap-2 px-1.5 py-1 sm:px-3 sm:py-2 rounded-lg bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 hover:bg-orange-100 dark:hover:bg-orange-900/40 transition-colors flex-shrink-0"
            >
              <Home className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden sm:inline text-sm font-semibold">Volver al inicio</span>
              <span className="sm:hidden text-xs font-semibold">Inicio</span>
            </motion.button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-4 sm:py-8">
        <section className="flex flex-col gap-4 sm:gap-6 lg:flex-row lg:items-center lg:justify-between mb-6 sm:mb-8">
          <div>
            <div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm font-semibold text-orange-600 uppercase tracking-wide">
              {TABS.find((tab) => tab.id === activeTab)?.icon}
              <span>{TABS.find((tab) => tab.id === activeTab)?.label}</span>
            </div>
            <h2 className="mt-2 sm:mt-3 text-xl sm:text-3xl font-bold text-gray-900 dark:text-white">
              {tabDetails[activeTab].title}
            </h2>
            <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-gray-600 dark:text-gray-400 max-w-2xl">
              {tabDetails[activeTab].description}
            </p>
          </div>
          {tabQuickActions[activeTab]?.length ? (
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {tabQuickActions[activeTab].map((action: Action) => (
                <motion.button
                  key={action.id}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={action.onClick}
                  className="inline-flex items-center gap-2 rounded-xl border border-orange-200 dark:border-orange-800/60 bg-orange-50/60 dark:bg-orange-900/20 px-4 py-2 text-sm font-semibold text-orange-700 dark:text-orange-200 shadow-sm hover:bg-orange-100 dark:hover:bg-orange-900/40 transition-colors"
                >
                  {action.icon}
                  <span>{action.label}</span>
                </motion.button>
              ))}
            </div>
          ) : null}
        </section>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderTabContent()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};
