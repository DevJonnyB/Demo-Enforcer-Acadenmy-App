import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Users, BookOpen, Award, TrendingUp, ShieldCheck,
  DollarSign, BarChart3, Settings, Lock,
  Headset, ChevronDown, FileText, GraduationCap,
  Briefcase, Bell, LogOut, X, MessageSquare, Sun, Moon, CalendarDays,
  Tag, History
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useTheme } from '../../../contexts/ThemeContext';
import { useCourses } from '../../../contexts/CoursesContext';
import { StudentNotification } from '../../../features/student/context/StudentNotificationsContext';
import { formatRelativeTime } from '../../../utils/formatRelativeTime';
import { SessionService } from '../../../services/admin/session.service';
import { initialTablesSnapshot } from '../../../lib/mockDatabase';
import { buildCoursePerformanceDataset, computeCoursePerformanceTotals } from '../../../features/instructor/data/coursePerformanceMock';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path?: string;
  onClick?: () => void;
  badge?: {
    label: string | number;
    color: 'red' | 'blue' | 'green' | 'yellow' | 'purple';
  };
  submenu?: NavItem[];
  description?: string;
  meta?: NavMeta;
}

interface NavSection {
  title?: string;
  subtitle?: string;
  id: string;
  items: NavItem[];
}

interface NavMeta {
  summary: string;
  dataSource: string;
}

interface InstructorInsights {
  courseCount: number;
  studentCount: number;
  sessionsTotal: number;
  sessionsUpcoming: number;
  certificationCount: number;
  certificationAlerts: number;
  progressAvg: number;
  activeStudents: number;
  surveyResponses: number;
  surveyCompleted: number;
  materialsCount: number;
  analyticsSignals: number;
}

const parseCourseNumericId = (value: unknown): number | null => {
  if (value === undefined || value === null) return null;
  const match = value.toString().match(/(\d+)/);
  return match ? Number(match[1]) : null;
};

interface ComprehensiveSidebarProps {
  isOpen: boolean;
  onClose?: () => void;
  userRole: 'admin' | 'instructor' | 'student';
  userName?: string;
  userEmail?: string;
  userImage?: string;
  onLogout?: () => void;
  studentHasCourses?: boolean;
  studentNotifications?: StudentNotification[];
}

export const ComprehensiveSidebar: React.FC<ComprehensiveSidebarProps> = ({
  isOpen,
  onClose,
  userRole,
  userName: propUserName = 'Usuario',
  userEmail: propUserEmail = '',
  userImage: propUserImage = '',
  onLogout,
  studentHasCourses,
  studentNotifications
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { courses, getCoursesByInstructor } = useCourses();
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set([userRole === 'admin' ? 'admin-main' : userRole === 'instructor' ? 'instructor-main' : 'student-main'])
  );
  const [currentHash, setCurrentHash] = useState<string>('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // --- Profile state for sidebar (sync with localStorage/session) ---
  const [sidebarProfile, setSidebarProfile] = useState(() => {
    // Try to load from localStorage (persisted profile)
    try {
      const stored = localStorage.getItem('sidebarProfile');
      if (stored) return JSON.parse(stored);
    } catch {}
    // Fallback to props (from parent/dashboard)
    return {
      userName: propUserName,
      userEmail: propUserEmail,
      userImage: propUserImage,
    };
  });

  // Listen for profile changes (custom event or localStorage)
  useEffect(() => {
    const handleProfileChange = () => {
      try {
        const stored = localStorage.getItem('sidebarProfile');
        if (stored) {
          setSidebarProfile(JSON.parse(stored));
        }
      } catch {}
    };
    window.addEventListener('profileChanged', handleProfileChange);
    window.addEventListener('storage', handleProfileChange);
    return () => {
      window.removeEventListener('profileChanged', handleProfileChange);
      window.removeEventListener('storage', handleProfileChange);
    };
  }, []);

  // On login, if no sidebarProfile, try to load from user context
  useEffect(() => {
    if (!sidebarProfile.userName && user) {
      setSidebarProfile({
        userName: user.user_metadata?.name || user.user_metadata?.fullName || user.email || 'Usuario',
        userEmail: user.email || '',
        userImage: user.user_metadata?.avatar_url || '',
      });
    }
  }, [user]);

  // Persist sidebarProfile to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem('sidebarProfile', JSON.stringify(sidebarProfile));
    } catch {}
  }, [sidebarProfile]);

  // Listener para cambios en el hash
  useEffect(() => {
    const defaultHash = 'resumen';
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      setCurrentHash(hash || defaultHash);
    };
    
    // Set initial hash
    handleHashChange();
    
    // Listen to hash changes
    window.addEventListener('hashchange', handleHashChange);
    
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [userRole]);

  const instructorNumericId = useMemo(() => {
    const rawId =
      user?.user_metadata?.id ??
      user?.user_metadata?.instructorId ??
      user?.id ??
      user?.user_metadata?.userId;
    const parsed = Number(rawId);
    return Number.isFinite(parsed) ? parsed : 0;
  }, [user]);

  const instructorCourses = useMemo(() => {
    if (userRole !== 'instructor') return [];
    if (instructorNumericId) {
      return getCoursesByInstructor(instructorNumericId);
    }
    return courses;
  }, [courses, getCoursesByInstructor, instructorNumericId, userRole]);

  const assignedCourseIds = useMemo(() => new Set(instructorCourses.map((course) => course.id)), [instructorCourses]);

  const instructorSessions = useMemo(() => {
    if (userRole !== 'instructor') return [];
    const allSessions = SessionService.getAll();
    if (!instructorNumericId) return allSessions;
    return allSessions.filter((session) => session.instructorId === instructorNumericId);
  }, [instructorNumericId, userRole]);

  const instructorInsights = useMemo<InstructorInsights | null>(() => {
    if (userRole !== 'instructor') return null;

    const dataset = buildCoursePerformanceDataset(instructorCourses);
    const totals = computeCoursePerformanceTotals(dataset);
    const upcomingSessions = instructorSessions.filter((session) =>
      ['programada', 'en-curso'].includes(session.estado)
    ).length;

    const certificateRows = Array.isArray(initialTablesSnapshot.certificates)
      ? initialTablesSnapshot.certificates
      : [];
    const relevantCertificates = certificateRows.filter((row) => {
      const parsedId = parseCourseNumericId(row.course_id ?? row.courseId);
      return parsedId !== null && assignedCourseIds.has(parsedId);
    });
    const certificationAlerts = relevantCertificates.filter((row) => {
      const status = (row.status ?? row.estado ?? '').toString().toLowerCase();
      return status && status !== 'vigente' && status !== 'emitido';
    }).length;

    const surveyRows = Array.isArray(initialTablesSnapshot.payment_surveys)
      ? initialTablesSnapshot.payment_surveys
      : [];
    const relevantSurveys = surveyRows.filter((row) => {
      const parsedId = parseCourseNumericId(row.course_id ?? row.courseId);
      return parsedId !== null && assignedCourseIds.has(parsedId);
    });

    const materialsCount = instructorCourses.reduce((sum, course) => sum + (course.materials?.length ?? 0), 0);
    const studentCount = instructorCourses.reduce((sum, course) => sum + (course.students ?? 0), 0);

    return {
      courseCount: instructorCourses.length,
      studentCount,
      sessionsTotal: instructorSessions.length,
      sessionsUpcoming: upcomingSessions,
      certificationCount: relevantCertificates.length,
      certificationAlerts,
      progressAvg: totals.averageProgress,
      activeStudents: totals.activeStudents,
      surveyResponses: relevantSurveys.length,
      surveyCompleted: relevantSurveys.filter((row) => Number(row.score ?? row.promedio_satisfaccion ?? row.promedio ?? 0) >= 4).length,
      materialsCount,
      analyticsSignals: dataset.length ? Math.max(1, Math.round(totals.averageProgress / 10)) : 0,
    };
  }, [assignedCourseIds, instructorCourses, instructorSessions, userRole]);

  // Configuración de menús por rol
  const showStudentBadges = userRole === 'student' && !!studentHasCourses;

  const navConfig = useMemo(() => {
    const baseConfig: Record<'admin' | 'instructor' | 'student', NavSection[]> = {
      admin: [
        {
          title: 'Panel Principal',
          id: 'admin-main',
          items: [
            { id: 'resumen', label: 'Resumen', icon: <LayoutDashboard className="w-5 h-5" />, path: '/admin#resumen' },
          ]
        },
        {
          title: 'Gestión Académica',
          id: 'admin-management',
          items: [
            { id: 'usuarios', label: 'Usuarios', icon: <Users className="w-5 h-5" />, path: '/admin#usuarios', badge: { label: 12, color: 'blue' as const } },
            { id: 'certificaciones', label: 'Certificaciones', icon: <GraduationCap className="w-5 h-5" />, path: '/admin#certificaciones' },
            { id: 'catalogos', label: 'Catálogos', icon: <FileText className="w-5 h-5" />, path: '/admin#catalogos' },
          ]
        },
        {
          title: 'Analítica y Finanzas',
          id: 'admin-operations',
          items: [
            { id: 'analitica', label: 'Analítica', icon: <BarChart3 className="w-5 h-5" />, path: '/admin#analitica' },
            { id: 'finanzas', label: 'Finanzas', icon: <DollarSign className="w-5 h-5" />, path: '/admin#finanzas', badge: { label: '5', color: 'green' as const } },
            { id: 'ofertas', label: 'Ofertas', icon: <Briefcase className="w-5 h-5" />, path: '/admin#ofertas' },
          ]
        },
        {
          title: 'Sistema',
          id: 'admin-config',
          items: [
            { id: 'seguridad', label: 'Seguridad', icon: <Lock className="w-5 h-5" />, path: '/admin#seguridad', badge: { label: '!', color: 'red' as const } },
            { id: 'soporte', label: 'Soporte', icon: <Headset className="w-5 h-5" />, path: '/admin#soporte', badge: { label: 3, color: 'yellow' as const } },
            { id: 'configuracion', label: 'Configuración', icon: <Settings className="w-5 h-5" />, path: '/admin#configuracion' },
          ]
        }
      ],
      instructor: [
        {
          title: 'Panel Docente',
          subtitle: 'Gestión Personal',
          id: 'instructor-main',
          items: [
            {
              id: 'resumen',
              label: 'Resumen',
              icon: <LayoutDashboard className="w-5 h-5" />,
              path: '/instructor#resumen',
              badge: instructorInsights?.activeStudents
                ? { label: instructorInsights.activeStudents, color: 'blue' }
                : undefined,
            },
            {
              id: 'mis-cursos',
              label: 'Mis Cursos',
              icon: <BookOpen className="w-5 h-5" />,
              path: '/instructor#mis-cursos',
              badge: instructorInsights?.courseCount
                ? { label: instructorInsights.courseCount, color: 'green' }
                : undefined,
            },
            {
              id: 'agenda',
              label: 'Agenda',
              icon: <CalendarDays className="w-5 h-5" />,
              path: '/instructor#agenda',
              badge: instructorInsights?.sessionsUpcoming
                ? { label: instructorInsights.sessionsUpcoming, color: 'yellow' }
                : undefined,
            },
            {
              id: 'certificaciones',
              label: 'Certificaciones',
              icon: <Award className="w-5 h-5" />,
              path: '/instructor#certificaciones',
              badge: instructorInsights
                ? {
                    label:
                      instructorInsights.certificationAlerts > 0
                        ? instructorInsights.certificationAlerts
                        : instructorInsights.certificationCount,
                    color: instructorInsights.certificationAlerts > 0 ? 'red' : 'green',
                  }
                : undefined,
            },
            {
              id: 'progreso',
              label: 'Seguimiento de Progreso',
              icon: <TrendingUp className="w-5 h-5" />,
              path: '/instructor#progreso',
              badge: instructorInsights?.progressAvg
                ? { label: `${instructorInsights.progressAvg}%`, color: 'purple' }
                : undefined,
            },
            {
              id: 'encuestas',
              label: 'Encuestas',
              icon: <MessageSquare className="w-5 h-5" />,
              path: '/instructor#encuestas',
              badge: instructorInsights?.surveyResponses
                ? { label: instructorInsights.surveyResponses, color: 'blue' }
                : undefined,
            },
          ]
        },
        {
          title: 'Gestión Académica',
          subtitle: 'Recursos y Datos',
          id: 'instructor-academy',
          items: [
            {
              id: 'estudiantes',
              label: 'Estudiantes',
              icon: <Users className="w-5 h-5" />,
              path: '/instructor#estudiantes',
              badge: instructorInsights?.studentCount
                ? { label: instructorInsights.studentCount, color: 'blue' }
                : undefined,
            },
            {
              id: 'materiales',
              label: 'Materiales',
              icon: <FileText className="w-5 h-5" />,
              path: '/instructor#materiales',
              badge: instructorInsights?.materialsCount
                ? { label: instructorInsights.materialsCount, color: 'yellow' }
                : undefined,
            },
            {
              id: 'analitica',
              label: 'Analítica del Curso',
              icon: <BarChart3 className="w-5 h-5" />,
              path: '/instructor#analitica',
              badge: instructorInsights?.analyticsSignals
                ? { label: instructorInsights.analyticsSignals, color: 'purple' }
                : undefined,
            },
            { id: 'usuarios', label: 'Usuarios', icon: <Users className="w-5 h-5" />, path: '/instructor#usuarios' },
            { id: 'historial-certificaciones', label: 'Historial de Certificaciones', icon: <History className="w-5 h-5" />, path: '/instructor#historial-certificaciones' },
            { id: 'catalogo', label: 'Catálogo de Cursos', icon: <Briefcase className="w-5 h-5" />, path: '/instructor#catalogo' },
            { id: 'ofertas', label: 'Gestión de Ofertas', icon: <Tag className="w-5 h-5" />, path: '/instructor#ofertas' },
          ]
        },
        {
          title: 'Colaboración y SOPORTE',
          id: 'instructor-collab',
          items: [
            { id: 'comunidad', label: 'Comunidad', icon: <MessageSquare className="w-5 h-5" />, path: '/instructor#comunidad' },
            { id: 'seguridad', label: 'Seguridad', icon: <ShieldCheck className="w-5 h-5" />, path: '/instructor#seguridad', badge: { label: '2', color: 'yellow' as const } },
            { id: 'soporte', label: 'Configuración', icon: <Settings className="w-5 h-5" />, path: '/instructor#soporte' },
            { id: 'logout', label: 'Cerrar Sesión', icon: <LogOut className="w-5 h-5" />, onClick: () => onLogout?.() },
          ]
        }
      ],
      student: [
        {
          title: 'Mi Aprendizaje',
          id: 'student-main',
          items: [
            { id: 'resumen', label: 'Resumen', icon: <LayoutDashboard className="w-5 h-5" />, path: '/student#resumen', badge: showStudentBadges ? { label: 'New', color: 'blue' as const } : undefined },
            { id: 'progreso', label: 'Progreso', icon: <TrendingUp className="w-5 h-5" />, path: '/student#progreso' },
            { id: 'actividades', label: 'Actividades', icon: <Briefcase className="w-5 h-5" />, path: '/student#actividades', badge: showStudentBadges ? { label: 5, color: 'yellow' as const } : undefined },
            { id: 'certificaciones', label: 'Certificaciones', icon: <Award className="w-5 h-5" />, path: '/student#certificaciones', badge: showStudentBadges ? { label: 3, color: 'green' as const } : undefined },
            { id: 'comunidad', label: 'Comunidad', icon: <MessageSquare className="w-5 h-5" />, path: '/student#comunidad' },
          ]
        }
      ]
    };

    return baseConfig[userRole] || baseConfig.student;
  }, [instructorInsights, onLogout, showStudentBadges, theme, toggleTheme, userRole]);

  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  // Función de navegación para items del sidebar
  const handleNavItemClick = (item: NavItem) => {
    if (item.onClick) {
      item.onClick();
    }

    if (item.path) {
      if (item.path.includes('#')) {
        const [pathname, hash] = item.path.split('#');
        if (pathname && location.pathname !== pathname) {
          navigate(pathname);
        }
        if (hash) {
          window.location.hash = hash;
        }
      } else {
        navigate(item.path);
      }
    }

    // Cerrar sidebar en móvil solo si es una navegación externa o se hace click explícito
    // NO cerrar automáticamente para tabs con hash del mismo dashboard
    // El usuario puede cerrar manualmente con el botón X
    if (onClose && window.innerWidth < 1024 && item.path && !item.path.includes('#')) {
      onClose();
    }
  };

  const isActive = (path?: string) => {
    if (!path) return false;
    // Check si es el dashboard principal (sin hash)
    if (!path.includes('#')) {
      return location.pathname === path && !currentHash;
    }
    // Check si el hash coincide
    const itemHash = path.split('#')[1];
    return currentHash === itemHash;
  };

  const getRoleColor = () => {
    switch (userRole) {
      case 'admin': return 'from-purple-600 to-purple-700';
      case 'instructor': return 'from-[#E05A2A] to-orange-600';
      case 'student': return 'from-blue-600 to-blue-700';
      default: return 'from-gray-600 to-gray-700';
    }
  };

  const getRoleLabel = () => {
    switch (userRole) {
      case 'admin': return 'Administrador';
      case 'instructor': return 'Instructor';
      case 'student': return 'Estudiante';
      default: return 'Usuario';
    }
  };

  const getAvatarImage = () => {
    // Prefer sidebarProfile.userImage if set
    if (sidebarProfile.userImage) return sidebarProfile.userImage;
    const gender = (user?.user_metadata?.gender || 'male') as 'male' | 'female';
    const userId = user?.id || user?.user_metadata?.id || 'default';
    // Mapeo de avatares 3D profesionales con estilo moderno por rol y género
    const avatars: Record<'admin' | 'instructor' | 'student', Record<'male' | 'female', string>> = {
      admin: {
        male: `https://api.dicebear.com/7.x/notionists/svg?seed=${userId}-admin-male&backgroundColor=1a2332&radius=50&clothing=blazer,hoodie&glassesProbability=30`,
        female: `https://api.dicebear.com/7.x/notionists/svg?seed=${userId}-admin-female&backgroundColor=1a2332&radius=50&clothing=blazer,hoodie&glassesProbability=30`
      },
      instructor: {
        male: `https://api.dicebear.com/7.x/notionists/svg?seed=${userId}-instructor-male&backgroundColor=E05A2A&radius=50&clothing=blazer,hoodie&glassesProbability=40`,
        female: `https://api.dicebear.com/7.x/notionists/svg?seed=${userId}-instructor-female&backgroundColor=E05A2A&radius=50&clothing=blazer,hoodie&glassesProbability=40`
      },
      student: {
        male: `https://api.dicebear.com/7.x/notionists/svg?seed=${userId}-student-male&backgroundColor=FF6B35&radius=50&clothing=hoodie,shirtCrewneck&glassesProbability=20`,
        female: `https://api.dicebear.com/7.x/notionists/svg?seed=${userId}-student-female&backgroundColor=FF6B35&radius=50&clothing=hoodie,shirtCrewneck&glassesProbability=20`
      }
    };
    return avatars[userRole]?.[gender] || avatars[userRole]?.male || avatars.student.male;
  };

  const getBadgeColor = (color: string) => {
    const colors: Record<string, string> = {
      red: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
      blue: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      green: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      yellow: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
      purple: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    };
    return colors[color] || colors.blue;
  };

  // Notificaciones personalizadas por rol
  const getNotificationsByRole = useCallback(() => {
    switch (userRole) {
      case 'admin':
        return [
          {
            title: 'Certificaciones por vencer',
            message: '5 certificaciones DC-3 vencen en 7 días',
            time: 'Hace 2 horas',
            color: 'amber'
          },
          {
            title: 'Sesiones con aforo bajo',
            message: '3 sesiones tienen menos del 50% de capacidad',
            time: 'Hace 4 horas',
            color: 'blue'
          },
          {
            title: 'Meta alcanzada',
            message: 'Cumplimiento STPS: 94% ✓',
            time: 'Ayer',
            color: 'green'
          }
        ];
      case 'instructor':
        return [
          {
            title: 'Examen pendiente de calificar',
            message: '12 exámenes del curso "H2S Safety"',
            time: 'Hace 1 hora',
            color: 'orange'
          },
          {
            title: 'Pregunta en foro',
            message: 'Nuevo mensaje en "Geología del Petróleo"',
            time: 'Hace 3 horas',
            color: 'blue'
          },
          {
            title: 'Sesión próxima',
            message: 'Clase en 2 días: Perforación Avanzada',
            time: 'Hoy',
            color: 'green'
          }
        ];
      case 'student':
        return [
          {
            title: 'Nueva actividad disponible',
            message: 'Quiz "Seguridad Industrial" ya está activo',
            time: 'Hace 30 min',
            color: 'blue'
          },
          {
            title: 'Certificado listo',
            message: 'Tu certificado de "H2S Safety" está disponible',
            time: 'Hace 2 horas',
            color: 'green'
          },
          {
            title: 'Fecha límite próxima',
            message: 'Entrega de tarea en 2 días',
            time: 'Ayer',
            color: 'amber'
          }
        ];
      default:
        return [];
    }
  }, [userRole]);

  const notifications = useMemo(() => {
    if (userRole === 'student' && studentNotifications) {
      const getColorByCategory = (category: StudentNotification['category']) => {
        switch (category) {
          case 'success':
            return 'green';
          case 'warning':
            return 'amber';
          default:
            return 'blue';
        }
      };

      return studentNotifications.map((notif) => ({
        title: notif.title,
        message: notif.message,
        time: formatRelativeTime(notif.timestamp),
        color: getColorByCategory(notif.category),
      }));
    }
    return getNotificationsByRole();
  }, [getNotificationsByRole, studentNotifications, userRole]);

  const sidebarContent = (
    <div className="h-full flex flex-col bg-white/95 dark:bg-[#0c1323] text-gray-800 dark:text-gray-100 overflow-hidden relative backdrop-blur-xl border-r border-gray-200/50 dark:border-slate-700/30">
      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-100/10 via-transparent to-gray-200/10 dark:from-orange-500/5 dark:via-transparent dark:to-[#E05A2A]/5 pointer-events-none" />
      {/* Noise texture overlay for depth */}
      <div className="absolute inset-0 opacity-[0.015] dark:opacity-[0.02] pointer-events-none" style={{
        backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 400 400\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' /%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\' /%3E%3C/svg%3E")'
      }} />
      {/* Header: solo botón de apertura/cierre de barra lateral */}
      <div className="relative p-4 border-b border-gray-200/50 dark:border-slate-700/30 backdrop-blur-xl flex items-center justify-end gap-3">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden lg:flex p-2 rounded-lg hover:bg-gray-200/50 dark:hover:bg-[#1a2332]/90 transition-colors flex-shrink-0 backdrop-blur-sm"
          aria-label="Toggle sidebar"
        >
          <motion.div
            animate={{ rotate: isCollapsed ? 180 : 0 }}
            transition={{ duration: 0.3 }}
          >
            <ChevronDown className="w-4 h-4 rotate-90" />
          </motion.div>
        </motion.button>
        {isOpen && onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-200/50 dark:hover:bg-[#1a2332]/90 transition-colors flex-shrink-0"
            aria-label="Cerrar menú"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* User Info Card with 3D Avatar (solo avatar, nombre y correo, sin textos ni cuadro azul) */}
      {!isCollapsed && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative p-4 border-b border-gray-200/50 dark:border-slate-700/30"
        >
          <div className="flex items-center gap-3 relative z-10">
            <motion.div 
              whileHover={{ scale: 1.1, rotate: 5 }}
              className="w-14 h-14 rounded-full flex-shrink-0 ring-2 ring-white/50 shadow-2xl overflow-hidden bg-white/10 relative p-1"
            >
                <img 
                  src={sidebarProfile.userImage || getAvatarImage()} 
                  alt={sidebarProfile.userName}
                  className="w-full h-full object-cover"
                  style={{ imageRendering: 'crisp-edges' }}
                  onError={(e) => {
                    const target = e.currentTarget as HTMLImageElement;
                    target.style.display = 'none';
                    const fallback = target.nextElementSibling as HTMLElement;
                    if (fallback) fallback.classList.remove('hidden');
                  }}
                />
                <div className="hidden w-full h-full bg-gradient-to-br from-white/30 to-white/10 flex items-center justify-center">
                  <span className="font-bold text-base">{(sidebarProfile.userName || '').charAt(0).toUpperCase()}</span>
                </div>
              </motion.div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-sm truncate">{sidebarProfile.userName}</p>
                <p className="text-xs text-gray-500 truncate" title="Correo de acceso">
                  {user?.email || sidebarProfile.userEmail || 'Sin correo'}
                </p>
              </div>
          </div>
        </motion.div>
      )}

      {/* Navigation Sections */}
      <nav className="flex-1 p-3 space-y-2 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400/40 dark:scrollbar-thumb-slate-700/50 scrollbar-track-transparent hover:scrollbar-thumb-gray-500/50 dark:hover:scrollbar-thumb-slate-600/60 relative">
        <AnimatePresence>
          {navConfig.map((section, sectionIndex) => (
            <motion.div
              key={section.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ delay: sectionIndex * 0.05 }}
              className="space-y-1.5"
            >
              {section.title && !isCollapsed && (
                <button
                  onClick={() => toggleSection(section.id)}
                  className="w-full flex items-center justify-between px-3 py-2 text-[11px] font-bold text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 transition-all uppercase tracking-widest group"
                >
                  <div className="text-left min-w-0 flex-1">
                    <span className="truncate block group-hover:text-orange-500 dark:group-hover:text-[#E05A2A] transition-colors">{section.title}</span>
                    {section.subtitle && (
                      <span className="block text-[10px] font-normal normal-case text-gray-500 dark:text-gray-400 truncate mt-0.5">
                        {section.subtitle}
                      </span>
                    )}
                  </div>
                  <motion.div
                    animate={{ rotate: expandedSections.has(section.id) ? 180 : 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    className="flex-shrink-0 ml-2"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </motion.div>
                </button>
              )}

              <AnimatePresence>
                {expandedSections.has(section.id) && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    className="space-y-1 overflow-hidden"
                  >
                    {section.items.map((item, itemIndex) => {
                      const isItemActive = isActive(item.path);
                      return (
                        <motion.button
                          key={item.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: itemIndex * 0.03 }}
                          onClick={() => handleNavItemClick(item)}
                          whileHover={{ x: isCollapsed ? 0 : 4 }}
                          className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 w-full overflow-hidden ${
                            isItemActive
                              ? 'bg-gradient-to-r from-[#E05A2A] to-[#FF6B35] text-white shadow-lg shadow-[#E05A2A]/30 backdrop-blur-sm'
                              : 'text-gray-700 dark:text-gray-200 hover:bg-gray-200/50 dark:hover:bg-[#1a2332]/90 hover:text-gray-900 dark:hover:text-gray-100 backdrop-blur-sm border border-transparent dark:hover:border-slate-700/30'
                          }`}
                        >
                          {/* Active indicator */}
                          {isItemActive && (
                            <motion.div
                              layoutId="activeTab"
                              className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full"
                              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                            />
                          )}
                          
                          <div className={`flex-shrink-0 transition-transform duration-300 ${
                            isItemActive ? 'scale-110' : 'group-hover:scale-110'
                          }`}>
                            {item.icon}
                          </div>
                          
                          {!isCollapsed && (
                            <>
                              <span className="font-medium text-sm truncate flex-1 text-left">{item.label}</span>
                              {item.badge && (
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  whileHover={{ scale: 1.1 }}
                                  className={`flex-shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap backdrop-blur-sm ${
                                    isItemActive 
                                      ? 'bg-white/20 text-white ring-1 ring-white/30'
                                      : getBadgeColor(item.badge.color)
                                  }`}
                                >
                                  {item.badge.label}
                                </motion.div>
                              )}
                            </>
                          )}
                          
                          {/* Hover effect */}
                          <div className={`absolute inset-0 bg-gradient-to-r from-white/0 via-white/5 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 pointer-events-none`} />
                        </motion.button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </AnimatePresence>
      </nav>

      {/* Footer Actions */}
      {userRole !== 'instructor' && (
        <div className="relative p-3 border-t border-gray-200/50 dark:border-slate-700/30 space-y-2 backdrop-blur-xl">
          {/* Botón de modo oscuro eliminado para el alumno */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => window.location.hash = 'configuracion'}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all backdrop-blur-sm ${
              currentHash === 'configuracion'
                ? 'bg-gradient-to-r from-[#E05A2A] to-[#FF6B35] text-white shadow-lg shadow-[#E05A2A]/30'
                : 'text-gray-700 dark:text-gray-200 hover:bg-gray-200/50 dark:hover:bg-[#1a2332]/90 hover:text-gray-900 dark:hover:text-gray-100 border border-transparent dark:hover:border-slate-700/30'
            }`}
            aria-label="Configuración"
          >
            <Settings className={`w-5 h-5 flex-shrink-0 transition-transform ${
              currentHash === 'configuracion' ? 'rotate-90' : ''
            }`} />
            {!isCollapsed && <span className="font-medium text-sm truncate">Configuración</span>}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-700 dark:text-gray-200 hover:bg-red-500/15 dark:hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 transition-all backdrop-blur-sm group border border-transparent dark:hover:border-red-500/20"
            aria-label="Cerrar sesión"
          >
            <LogOut className="w-5 h-5 flex-shrink-0 group-hover:translate-x-1 transition-transform" />
            {!isCollapsed && <span className="font-medium text-sm truncate">Cerrar Sesión</span>}
          </motion.button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside 
        animate={{ width: isCollapsed ? '80px' : '280px' }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="hidden lg:flex lg:flex-col sticky top-0 h-screen shadow-2xl backdrop-blur-2xl border-r border-gray-300/50 dark:border-white/5 relative overflow-hidden"
        style={{
          background: theme === 'dark' 
            ? 'linear-gradient(135deg, rgba(45, 27, 30, 0.95) 0%, rgba(61, 37, 40, 0.95) 50%, rgba(77, 47, 50, 0.95) 100%)'
            : 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(249, 250, 251, 0.95) 50%, rgba(243, 244, 246, 0.95) 100%)'
        }}
      >
        {sidebarContent}
      </motion.aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
              className="absolute left-0 top-0 bottom-0 w-[280px] sm:w-72 shadow-2xl overflow-hidden backdrop-blur-2xl"
              style={{
                background: theme === 'dark' 
                  ? 'linear-gradient(135deg, rgba(45, 27, 30, 0.98) 0%, rgba(61, 37, 40, 0.98) 50%, rgba(77, 47, 50, 0.98) 100%)'
                  : 'linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(249, 250, 251, 0.98) 50%, rgba(243, 244, 246, 0.98) 100%)'
              }}
            >
              <div className="h-full overflow-y-auto">
                {sidebarContent}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ComprehensiveSidebar;
