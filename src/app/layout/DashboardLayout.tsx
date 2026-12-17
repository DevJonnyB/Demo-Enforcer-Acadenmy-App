import { ReactNode, useState } from 'react';
import { useNavigate, Outlet } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import ComprehensiveSidebar from '../../components/dashboards/shared/ComprehensiveSidebar';
import { useTheme } from '../../contexts/ThemeContext';
import { useOptionalStudentLearning } from '../../features/student/context/StudentLearningContext';
import { useOptionalStudentNotifications } from '../../features/student/context/StudentNotificationsContext';

interface DashboardLayoutProps {
  children?: ReactNode;
}

export const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const studentLearning = useOptionalStudentLearning();
  const studentNotifications = useOptionalStudentNotifications();

  // Estado global mínimo para datos de perfil personalizados
  const [sidebarProfile, setSidebarProfile] = useState<{
    nombre: string;
    correo: string;
    imagen: string;
  }>({
    nombre: user?.user_metadata?.name || user?.name || user?.email || 'Estudiante',
    correo: user?.email || user?.user_metadata?.email || '',
    imagen: user?.user_metadata?.avatar_url || '',
  });

  // Exponer setter globalmente (window) para pruebas/manual (opcional)
  (window as any).setSidebarProfile = setSidebarProfile;

  // Detectar rol del usuario de múltiples fuentes posibles (prioritizando user_metadata)
  const userRole = (
    user?.user_metadata?.role ||
    user?.user_metadata?.rol ||
    user?.app_metadata?.role ||
    user?.role ||
    user?.rol ||
    'student'
  ).toLowerCase() as 'admin' | 'instructor' | 'student';

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const studentSidebarState = userRole === 'student'
    ? {
        studentHasCourses: studentLearning?.hasCourses,
        studentNotifications: studentNotifications?.notifications,
      }
    : {
        studentHasCourses: undefined,
        studentNotifications: undefined,
      };

  return (
    <div className={`min-h-screen flex ${theme === 'dark' ? 'dark' : ''}`}>
      {/* Sidebar Comprehensive */}
      <ComprehensiveSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        userRole={userRole}
        userName={sidebarProfile.nombre}
        userEmail={sidebarProfile.correo}
        userImage={sidebarProfile.imagen}
        onLogout={handleLogout}
        studentHasCourses={studentSidebarState.studentHasCourses}
        studentNotifications={studentSidebarState.studentNotifications}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col bg-gray-50 dark:bg-gray-900">
        {/* Page Content (NO FOOTER) */}
        <main className="flex-1 p-4 lg:p-8">
          <div className="lg:hidden mb-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-3 py-2 text-sm font-semibold text-gray-700 dark:text-gray-200 shadow-sm"
            >
              <Menu className="w-4 h-4" />
              Menú
            </button>
          </div>
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
};
