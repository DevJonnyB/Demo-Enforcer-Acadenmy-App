import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { dbHelpers, type Enrollment } from '../../../lib/mongo';

interface StudentLearningContextValue {
  enrollments: Enrollment[];
  loading: boolean;
  error: string | null;
  hasCourses: boolean;
}

const StudentLearningContext = createContext<StudentLearningContextValue | undefined>(undefined);

export const StudentLearningProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    if (!user?.id) {
      setEnrollments([]);
      setLoading(false);
      setError(null);
      return;
    }

    const fetchEnrollments = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await dbHelpers.getUserEnrollments(user.id);
        if (!cancelled) {
          setEnrollments(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!cancelled) {
          console.warn('[StudentLearningProvider] No se pudieron cargar las inscripciones', err);
          setError(err instanceof Error ? err.message : 'No se pudo cargar tu información de cursos');
          setEnrollments([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchEnrollments();

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const value = useMemo(() => ({
    enrollments,
    loading,
    error,
    hasCourses: enrollments.length > 0,
  }), [enrollments, loading, error]);

  return <StudentLearningContext.Provider value={value}>{children}</StudentLearningContext.Provider>;
};

export const useStudentLearning = () => {
  const context = useContext(StudentLearningContext);
  if (!context) {
    throw new Error('useStudentLearning debe utilizarse dentro de StudentLearningProvider');
  }
  return context;
};

export const useOptionalStudentLearning = () => {
  return useContext(StudentLearningContext);
};
