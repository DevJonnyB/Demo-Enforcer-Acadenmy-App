import React, { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { SessionManagementPanel } from '../../admin/components/SessionManagementPanel';
import { courseSessionsService, type SessionDataPayload } from '../../../services/admin/courseSessionsService';
import { mongo } from '../../../lib/mongo';
import { coursesData } from '../../../data/coursesData';
import { useAuth } from '../../../contexts/AuthContext';
import { useUserIdentity } from '../../../hooks/useUserIdentity';
import type { Session } from '../../../types';

const MONGO_AVAILABLE = Boolean(import.meta.env.VITE_MONGO_URL && import.meta.env.VITE_MONGO_ANON_KEY);

interface MongoCourseRow {
  id: string;
  titulo: string | null;
  precio: number | string | null;
  instructor_id: string | null;
}

const parsePriceValue = (value: number | string | null | undefined): number => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value !== 'string') return 0;
  const numeric = Number(value.replace(/[^0-9.,]/g, '').replace(',', '.'));
  return Number.isFinite(numeric) ? numeric : 0;
};

export const InstructorSessionsTab: React.FC = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { displayName } = useUserIdentity();

  const instructorNumericId = useMemo(() => {
    const raw = user?.user_metadata?.id ?? user?.user_metadata?.instructorId ?? user?.id ?? '0';
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [user?.user_metadata, user?.id]);

  const defaultInstructorId = instructorNumericId > 0 ? instructorNumericId.toString() : '0';

  const sessionsQuery = useQuery<Session[]>({
    queryKey: ['instructor', 'course-sessions', instructorNumericId || 'all'],
    queryFn: async () => {
      const sessions = await courseSessionsService.list();
      if (!instructorNumericId) return sessions;
      return sessions.filter((session) => session.instructorId === instructorNumericId);
    },
    staleTime: 1000 * 30,
  });

  const coursesQuery = useQuery<MongoCourseRow[]>({
    queryKey: ['instructor', 'course-options', instructorNumericId || 'all'],
    enabled: MONGO_AVAILABLE && Boolean(instructorNumericId),
    retry: false,
    queryFn: async () => {
      const { data, error } = await mongo
        .from('courses')
        .select('id, titulo, precio, instructor_id')
        .eq('instructor_id', instructorNumericId)
        .order('titulo', { ascending: true });

      if (error) {
        console.warn('[InstructorSessionsTab] courses mongo error', error);
        throw error;
      }

      return (data ?? []) as MongoCourseRow[];
    },
  });

  const fallbackCourseOptions = useMemo(() => {
    const filtered = coursesData.filter((course) => {
      if (!instructorNumericId) return true;
      return course.instructorId === instructorNumericId;
    });

    return filtered.map((course) => ({
      id: course.id.toString(),
      title: course.title,
      instructorId: defaultInstructorId,
      instructorName: displayName || 'Instructor asignado',
      defaultPrice: parsePriceValue(course.price as any),
    }));
  }, [instructorNumericId, displayName, defaultInstructorId]);

  const courseOptions = useMemo(() => {
    if (coursesQuery.data?.length) {
      return coursesQuery.data.map((course) => ({
        id: course.id,
        title: course.titulo ?? 'Curso sin título',
        instructorId: course.instructor_id ?? defaultInstructorId,
        instructorName: displayName || 'Instructor asignado',
        defaultPrice: parsePriceValue(course.precio),
      }));
    }

    return fallbackCourseOptions.length > 0
      ? fallbackCourseOptions
      : [
          {
            id: defaultInstructorId ? `${defaultInstructorId}-curso-demo` : 'curso-demo',
            title: 'Sesión personalizada',
            instructorId: defaultInstructorId,
            instructorName: displayName || 'Instructor asignado',
            defaultPrice: 0,
          },
        ];
  }, [coursesQuery.data, fallbackCourseOptions, defaultInstructorId, displayName]);

  const instructorOptions = useMemo(
    () => [
      {
        id: defaultInstructorId || 'instructor-actual',
        name: displayName || 'Instructor asignado',
      },
    ],
    [defaultInstructorId, displayName],
  );

  const createMutation = useMutation({
    mutationFn: (payload: SessionDataPayload) => courseSessionsService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instructor', 'course-sessions', instructorNumericId || 'all'] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: SessionDataPayload }) =>
      courseSessionsService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instructor', 'course-sessions', instructorNumericId || 'all'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => courseSessionsService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instructor', 'course-sessions', instructorNumericId || 'all'] });
    },
  });

  const handleCreate = (payload: SessionDataPayload) => createMutation.mutateAsync(payload);
  const handleUpdate = (id: string, payload: SessionDataPayload) => updateMutation.mutateAsync({ id, payload });
  const handleDelete = (id: string) => deleteMutation.mutateAsync(id);

  return (
    <div className="space-y-6">
      <SessionManagementPanel
        sessions={sessionsQuery.data ?? []}
        isLoading={sessionsQuery.isLoading}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
        onDelete={handleDelete}
        courses={courseOptions}
        instructorOptions={instructorOptions}
        context="instructor"
        defaultInstructorId={defaultInstructorId}
      />
    </div>
  );
};
