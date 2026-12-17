import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { useStudentLearning } from './StudentLearningContext';

export type StudentNotificationCategory = 'info' | 'success' | 'warning';

export interface StudentNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string; // ISO string
  category: StudentNotificationCategory;
}

interface StudentNotificationsContextValue {
  notifications: StudentNotification[];
  unreadCount: number;
  hasNotifications: boolean;
  dismissNotification: (id: string) => void;
  clearNotifications: () => void;
  restoreDemoNotifications: () => void;
}

const StudentNotificationsContext = createContext<StudentNotificationsContextValue | undefined>(undefined);

const buildDemoNotifications = (hasCourses: boolean): StudentNotification[] => {
  const welcome: StudentNotification = {
    id: 'welcome',
    title: 'Bienvenido a Enforcer Academy',
    message: 'Comienza personalizando tu perfil y explorando el catálogo de cursos disponibles para ti.',
    timestamp: new Date().toISOString(),
    category: 'info',
  };

  if (!hasCourses) {
    return [welcome];
  }

  return [
    welcome,
    {
      id: 'task',
      title: 'Nueva actividad disponible',
      message: 'Ya puedes completar la evaluación "Seguridad Industrial" para continuar tu ruta.',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      category: 'warning',
    },
    {
      id: 'certificate',
      title: 'Certificado listo',
      message: 'Tu certificado DC-3 de "H2S Safety" está disponible para descargar.',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
      category: 'success',
    },
  ];
};

export const StudentNotificationsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { hasCourses } = useStudentLearning();
  const [notifications, setNotifications] = useState<StudentNotification[]>([]);
  const storageKey = useMemo(
    () => (user?.id ? `student_notifications_${user.id}` : 'student_notifications_guest'),
    [user?.id]
  );
  const initializedRef = useRef(false);

  const persistNotifications = useCallback(
    (items: StudentNotification[]) => {
      if (typeof window === 'undefined') return;
      try {
        localStorage.setItem(storageKey, JSON.stringify(items));
      } catch (err) {
        console.warn('[StudentNotifications] No se pudieron guardar las notificaciones', err);
      }
    },
    [storageKey]
  );

  const loadNotifications = useCallback(() => {
    if (typeof window === 'undefined') {
      return buildDemoNotifications(hasCourses);
    }
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed: StudentNotification[] = JSON.parse(stored);
        return parsed;
      }
    } catch (err) {
      console.warn('[StudentNotifications] No se pudieron leer las notificaciones', err);
    }
    return buildDemoNotifications(hasCourses);
  }, [hasCourses, storageKey]);

  useEffect(() => {
    const items = loadNotifications();
    setNotifications(items);
    initializedRef.current = true;
  }, [loadNotifications]);

  useEffect(() => {
    if (!initializedRef.current) return;
    persistNotifications(notifications);
  }, [notifications, persistNotifications]);

  useEffect(() => {
    if (!initializedRef.current) return;
    setNotifications((current) => {
      if (!hasCourses) {
        const welcomeOnly = current.filter((notif) => notif.id === 'welcome');
        if (welcomeOnly.length === 0) {
          return buildDemoNotifications(false);
        }
        return welcomeOnly;
      }
      const demo = buildDemoNotifications(true);
      const ids = new Set(current.map((notif) => notif.id));
      const next = [...current];
      demo.forEach((notif) => {
        if (!ids.has(notif.id)) {
          next.push(notif);
        }
      });
      return next;
    });
  }, [hasCourses]);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((current) => current.filter((notif) => notif.id !== id));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const restoreDemoNotifications = useCallback(() => {
    const demo = buildDemoNotifications(hasCourses);
    setNotifications(demo);
  }, [hasCourses]);

  const value = useMemo<StudentNotificationsContextValue>(() => ({
    notifications,
    unreadCount: notifications.length,
    hasNotifications: notifications.length > 0,
    dismissNotification,
    clearNotifications,
    restoreDemoNotifications,
  }), [notifications, dismissNotification, clearNotifications, restoreDemoNotifications]);

  return (
    <StudentNotificationsContext.Provider value={value}>
      {children}
    </StudentNotificationsContext.Provider>
  );
};

export const useStudentNotifications = () => {
  const context = useContext(StudentNotificationsContext);
  if (!context) {
    throw new Error('useStudentNotifications debe utilizarse dentro de StudentNotificationsProvider');
  }
  return context;
};

export const useOptionalStudentNotifications = () => {
  return useContext(StudentNotificationsContext);
};
