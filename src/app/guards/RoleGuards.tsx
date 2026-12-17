import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

type UserRole = 'admin' | 'instructor' | 'student';

interface RequireRoleProps {
  roles: UserRole[];
  children: ReactNode;
}

export const RequireRole = ({ roles, children }: RequireRoleProps) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Verificando permisos...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth/login" replace />;
  }

  // Obtener el rol desde múltiples fuentes posibles (prioritizando user_metadata)
  const userRole = (
    user?.user_metadata?.role ||
    user?.user_metadata?.rol ||
    user?.app_metadata?.role ||
    user?.role ||
    user?.rol ||
    'student'
  ).toLowerCase() as UserRole;

  if (!roles.includes(userRole)) {
    // Redirect to correct dashboard based on actual role
    const correctPath = userRole === 'admin' ? '/admin' : userRole === 'instructor' ? '/instructor' : '/student';
    return <Navigate to={correctPath} replace />;
  }

  return <>{children}</>;
};

// Guards específicos por rol
export const RequireAdmin = ({ children }: { children: ReactNode }) => (
  <RequireRole roles={['admin']}>{children}</RequireRole>
);

export const RequireInstructor = ({ children }: { children: ReactNode }) => (
  <RequireRole roles={['instructor']}>{children}</RequireRole>
);

export const RequireStudent = ({ children }: { children: ReactNode }) => (
  <RequireRole roles={['student']}>{children}</RequireRole>
);
