import React, { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { SessionManagementPanel } from './SessionManagementPanel';
import { courseSessionsService, type SessionDataPayload } from '../../../services/admin/courseSessionsService';
import { mongo } from '../../../lib/mongo';
import type { Session } from '../../../types';

const MONGO_AVAILABLE = Boolean(import.meta.env.VITE_MONGO_URL && import.meta.env.VITE_MONGO_ANON_KEY);

interface MongoCourseRow {
  id: string;
  titulo: string | null;
  precio: number | string | null;
  instructor_id: string | null;
  instructor:
    | {
        id: string;
        nombre: string | null;
      }
    | Array<{
        id: string;
        nombre: string | null;
      }>
    | null;
}

interface MongoInstructorRow {
  id: string;
  nombre: string | null;
}

const parsePriceValue = (value: number | string | null | undefined): number => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value !== 'string') return 0;
  const numeric = Number(value.replace(/[^0-9.,]/g, '').replace(',', '.'));
  return Number.isFinite(numeric) ? numeric : 0;
};

const normalizeInstructor = (
  instructor: MongoCourseRow['instructor'],
): { id: string; nombre: string | null } | null => {
  if (Array.isArray(instructor)) return instructor[0] ?? null;
  return instructor ?? null;
};

const SESSION_QUERY_KEY = ['admin', 'course-sessions'];

export const AdminSessionsTab: React.FC = () => {
  const queryClient = useQueryClient();

  const sessionsQuery = useQuery<Session[]>({
    queryKey: SESSION_QUERY_KEY,
    queryFn: courseSessionsService.list,
    staleTime: 1000 * 30,
  });

  const coursesQuery = useQuery<MongoCourseRow[]>({
    queryKey: ['admin', 'course-options'],
    enabled: MONGO_AVAILABLE,
    retry: false,
    queryFn: async () => {
      const { data, error } = await mongo
        .from('courses')
        .select('id, titulo, precio, instructor_id, instructor:instructors(id, nombre)')
        .order('titulo', { ascending: true });

      if (error) {
        console.warn('[AdminSessionsTab] courses mongo error', error);
        throw error;
      }

      return (data ?? []) as MongoCourseRow[];
    },
  });

  const instructorsQuery = useQuery<MongoInstructorRow[]>({
    queryKey: ['admin', 'instructor-options'],
    enabled: MONGO_AVAILABLE,
    retry: false,
    queryFn: async () => {
      const { data, error } = await mongo
        .from('instructors')
        .select('id, nombre')
        .order('nombre', { ascending: true });

      if (error) {
        console.warn('[AdminSessionsTab] instructors mongo error', error);
        throw error;
      }

      return (data ?? []) as MongoInstructorRow[];
    },
  });

  const courseOptions = useMemo(() => {
    if (coursesQuery.data?.length) {
      return coursesQuery.data.map((course) => {
        const instructor = normalizeInstructor(course.instructor);
        const resolvedInstructorId = course.instructor_id ?? instructor?.id ?? '';
        const resolvedInstructorName = instructor?.nombre ?? instructorsQuery.data?.find((item) => item.id === resolvedInstructorId)?.nombre ?? 'Instructor asignado';

        return {
          id: course.id,
          title: course.titulo ?? 'Curso sin título',
          instructorId: resolvedInstructorId ?? '',
          instructorName: resolvedInstructorName ?? 'Instructor asignado',
          defaultPrice: parsePriceValue(course.precio),
        };
      });
    }
    return [];
  }, [coursesQuery.data, instructorsQuery.data]);

  const instructorOptions = useMemo(() => {
    if (instructorsQuery.data?.length) {
      return instructorsQuery.data.map((instructor) => ({
        id: instructor.id,
        name: instructor.nombre ?? 'Instructor',
      }));
    }
    return [];
  }, [instructorsQuery.data]);

  const createMutation = useMutation({
    mutationFn: (payload: SessionDataPayload) => courseSessionsService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SESSION_QUERY_KEY });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: SessionDataPayload }) =>
      courseSessionsService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SESSION_QUERY_KEY });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => courseSessionsService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SESSION_QUERY_KEY });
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
        context="admin"
      />
    </div>
  );
};
