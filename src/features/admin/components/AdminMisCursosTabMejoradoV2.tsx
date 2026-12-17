import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Users,
  Star,
  DollarSign,
  Search,
  Grid,
  List,
  Plus,
  Download,
  Eye,
  Edit,
  Trash2,
  Upload
} from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { mongo } from '../../../lib/mongo';
import LoadingSpinner from '../../../components/dashboards/shared/LoadingSpinner';
import EmptyState from '../../../components/dashboards/shared/EmptyState';
import ModalWindow from '../../../components/dashboards/shared/ModalWindow';
import { CourseEditorModalTabs } from '../../../shared/components/CourseEditorModalTabs';
import { useCourses } from '../../../contexts/CoursesContext';

type ViewMode = 'grid' | 'list';
type ModalMode = 'create' | 'edit';
type LevelOption = 'Básico' | 'Intermedio' | 'Avanzado';
type LevelFilter = 'todos' | LevelOption;
type StatusFilter = 'todos' | 'publicados' | 'borradores';

interface MongoCourseRow {
  id: string;
  titulo: string | null;
  categoria: string | null;
  descripcion: string | null;
  imagen_url: string | null;
  precio: number | string | null;
  publicado: boolean | null;
  nivel: string | null;
  duracion: string | null;
  calificacion_promedio: number | string | null;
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

interface CourseStatsRow {
  id: string;
  total_estudiantes: number | null;
  progreso_promedio: number | null;
  estudiantes_completados: number | null;
  mensajes_foro: number | null;
}

interface InstructorRow {
  id: string;
  nombre: string | null;
}

interface AdminCourse {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  price: number;
  published: boolean;
  level: LevelOption;
  duration: string;
  rating: number;
  instructorId: string | null;
  instructorName: string;
  stats: {
    totalStudents: number;
    progressAvg: number;
    completed: number;
    forumMessages: number;
  };
}

interface CourseFormState {
  title: string;
  instructorId: string;
  image: string;
  level: LevelOption;
  category: string;
  duration: string;
  price: string;
  description: string;
  published: boolean;
  rating: number;
}

interface CourseCollectionProps {
  courses: AdminCourse[];
  onPreview: (course: AdminCourse) => void;
  onEdit: (course: AdminCourse) => void;
  onDelete: (id: string) => void;
  onTogglePublish: (course: AdminCourse) => void;
  isToggling: boolean;
}

interface DashboardStatCardProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  primary: string;
  accent: string;
}

interface FilterSelectProps<T extends string> {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: string }>;
}

interface IconButtonProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}

interface PreviewModalProps {
  course: AdminCourse;
  onClose: () => void;
  onEdit: () => void;
  onTogglePublish: (course: AdminCourse) => void;
  isToggling: boolean;
}

interface CourseEditorModalProps {
  mode: ModalMode;
  form: CourseFormState;
  instructors: InstructorRow[];
  onClose: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onChange: <K extends keyof CourseFormState>(key: K, value: CourseFormState[K]) => void;
  isSubmitting: boolean;
}

const LEVEL_OPTIONS: LevelOption[] = ['Básico', 'Intermedio', 'Avanzado'];
const DEFAULT_IMAGE = 'https://via.placeholder.com/640x360?text=Curso';
const DEFAULT_DURATION = '4 h';
const DEFAULT_CATEGORY = 'General';
const DEFAULT_LEVEL: LevelOption = 'Intermedio';
const DEFAULT_RATING = 4.5;

const formatCurrencyMXN = (value: number) =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);

const parsePriceInput = (value: string) => {
  const cleaned = value.replace(/[^0-9.,]/g, '').replace(',', '.');
  const numeric = Number(cleaned);
  return Number.isFinite(numeric) ? numeric : 0;
};

const safeNumber = (value: number | string | null | undefined, fallback = 0) => {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
};

const parsePriceText = (value: string | number | null | undefined) => {
  if (typeof value === 'number') return value;
  if (typeof value !== 'string') return 0;
  const cleaned = value.replace(/[^0-9.,]/g, '').replace(',', '.');
  const numeric = Number(cleaned);
  return Number.isFinite(numeric) ? numeric : 0;
};

const ensureLevel = (value: string | null | undefined): LevelOption => {
  if (value && LEVEL_OPTIONS.includes(value as LevelOption)) {
    return value as LevelOption;
  }
  return DEFAULT_LEVEL;
};

const levelBadgeClass = (level: string) => {
  switch (level) {
    case 'Básico':
      return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
    case 'Avanzado':
      return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300';
    default:
      return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
  }
};

const MONGO_CONFIGURED = Boolean(import.meta.env.VITE_MONGO_URL && import.meta.env.VITE_MONGO_ANON_KEY);

const deriveProgressFromRating = (rating: number) => {
  const scaled = Math.round(rating * 18);
  return Math.min(95, Math.max(40, scaled));
};

const normalizeInstructor = (
  value: MongoCourseRow['instructor'],
): { id: string; nombre: string | null } | null => {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }
  return value ?? null;
};

const buildInitialForm = (instructors: InstructorRow[]): CourseFormState => ({
  title: '',
  instructorId: instructors[0]?.id ?? '',
  image: DEFAULT_IMAGE,
  level: DEFAULT_LEVEL,
  category: DEFAULT_CATEGORY,
  duration: DEFAULT_DURATION,
  price: '',
  description: '',
  published: false,
  rating: DEFAULT_RATING,
});

export const AdminMisCursosTabMejoradoV2: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('todas');
  const [selectedLevel, setSelectedLevel] = useState<LevelFilter>('todos');
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>('todos');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [previewCourse, setPreviewCourse] = useState<AdminCourse | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>('create');
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [formState, setFormState] = useState<CourseFormState>(() => buildInitialForm([]));
  const [activeCourse, setActiveCourse] = useState<AdminCourse | null>(null);
  const {
    courses: localCourses,
    updateCourse: updateLocalCourse,
    createCourse: createLocalCourse,
    deleteCourse: deleteLocalCourse,
    isLoading: localCoursesLoading,
  } = useCourses();

  const coursesQuery = useQuery({
    queryKey: ['admin', 'courses'],
    enabled: MONGO_CONFIGURED,
    retry: false,
    queryFn: async () => {
      const { data, error } = await mongo
        .from('courses')
        .select(`
          id,
          titulo,
          categoria,
          descripcion,
          imagen_url,
          precio,
          publicado,
          nivel,
          duracion,
          calificacion_promedio,
          instructor_id,
          instructor:instructors(id, nombre)
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[AdminMisCursosTabMejoradoV2] fetch courses', error);
        throw error;
      }

      return (data ?? []) as MongoCourseRow[];
    },
  });

  const statsQuery = useQuery({
    queryKey: ['admin', 'course-stats'],
    enabled: MONGO_CONFIGURED,
    retry: false,
    queryFn: async () => {
      const { data, error } = await mongo
        .from('course_stats')
        .select('id, total_estudiantes, progreso_promedio, estudiantes_completados, mensajes_foro');

      if (error) {
        console.error('[AdminMisCursosTabMejoradoV2] fetch stats', error);
        throw error;
      }

      return (data ?? []) as CourseStatsRow[];
    },
  });

  const instructorsQuery = useQuery({
    queryKey: ['admin', 'instructors'],
    enabled: MONGO_CONFIGURED,
    retry: false,
    queryFn: async () => {
      const { data, error } = await mongo
        .from('instructors')
        .select('id, nombre')
        .order('nombre', { ascending: true });

      if (error) {
        console.error('[AdminMisCursosTabMejoradoV2] fetch instructors', error);
        throw error;
      }

      return (data ?? []) as InstructorRow[];
    },
  });

  const isMongoMode = MONGO_CONFIGURED && !coursesQuery.isError && !statsQuery.isError && !instructorsQuery.isError;
  const isDemoMode = !isMongoMode;

  const instructorOptions = useMemo(() => {
    return instructorsQuery.data ?? [];
  }, [instructorsQuery.data]);

  const instructorNameMap = useMemo(() => {
    const map = new Map<string, string>();
    (instructorsQuery.data ?? []).forEach((instructor: InstructorRow) => {
      if (instructor.id) {
        map.set(instructor.id, instructor.nombre ?? 'Instructor asignado');
      }
    });
    return map;
  }, [isMongoMode, instructorsQuery.data]);

  const statsByCourseId = useMemo(() => {
    const map = new Map<string, CourseStatsRow>();
    (statsQuery.data ?? []).forEach((stat) => {
      if (stat.id) map.set(stat.id, stat);
    });
    return map;
  }, [statsQuery.data]);

  const adminCourses = useMemo<AdminCourse[]>(() => {
    if (isMongoMode) {
      return (coursesQuery.data ?? []).map((course) => {
        const stats = course.id ? statsByCourseId.get(course.id) : undefined;
        const instructor = normalizeInstructor(course.instructor);
        const fallbackInstructorName = course.instructor_id
          ? instructorNameMap.get(course.instructor_id)
          : undefined;

        return {
          id: course.id,
          title: course.titulo ?? 'Curso sin título',
          category: course.categoria ?? DEFAULT_CATEGORY,
          description: course.descripcion ?? '',
          image: course.imagen_url ?? DEFAULT_IMAGE,
          price: safeNumber(course.precio),
          published: Boolean(course.publicado),
          level: ensureLevel(course.nivel),
          duration: course.duracion ?? DEFAULT_DURATION,
          rating: safeNumber(course.calificacion_promedio, DEFAULT_RATING),
          instructorId: course.instructor_id,
          instructorName: instructor?.nombre ?? fallbackInstructorName ?? 'Instructor desconocido',
          stats: {
            totalStudents: safeNumber(stats?.total_estudiantes),
            progressAvg: safeNumber(stats?.progreso_promedio),
            completed: safeNumber(stats?.estudiantes_completados),
            forumMessages: safeNumber(stats?.mensajes_foro),
          },
        };
      });
    }

    return localCourses.map((course) => {
      const id = course.id.toString();
      const instructorId = course.instructorId ? course.instructorId.toString() : '';
      const totalStudents = course.students ?? 0;
      const rating = typeof course.rating === 'number' ? course.rating : DEFAULT_RATING;

      return {
        id,
        title: course.title,
        category: course.category ?? DEFAULT_CATEGORY,
        description: course.description ?? '',
        image: course.image || DEFAULT_IMAGE,
        price: parsePriceText(course.price),
        published: course.published ?? true,
        level: ensureLevel(course.level),
        duration: course.duration ?? DEFAULT_DURATION,
        rating,
        instructorId,
        instructorName: instructorNameMap.get(instructorId) ?? 'Instructor asignado',
        stats: {
          totalStudents,
          progressAvg: deriveProgressFromRating(rating),
          completed: Math.min(totalStudents, Math.round(totalStudents * 0.62)),
          forumMessages: Math.max(12, Math.round(totalStudents * 0.08)),
        },
      };
    });
  }, [isMongoMode, coursesQuery.data, statsByCourseId, instructorNameMap, localCourses]);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    adminCourses.forEach((course) => {
      if (course.category) unique.add(course.category);
    });
    return ['todas', ...Array.from(unique).sort((a, b) => a.localeCompare(b, 'es'))];
  }, [adminCourses]);

  const filteredCourses = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return adminCourses
      .filter((course) => {
        if (!normalizedQuery) return true;
        return (
          course.title.toLowerCase().includes(normalizedQuery) ||
          course.category.toLowerCase().includes(normalizedQuery) ||
          course.description.toLowerCase().includes(normalizedQuery) ||
          course.instructorName.toLowerCase().includes(normalizedQuery)
        );
      })
      .filter((course) => (selectedCategory === 'todas' ? true : course.category === selectedCategory))
      .filter((course) => (selectedLevel === 'todos' ? true : course.level === selectedLevel))
      .filter((course) => {
        if (selectedStatus === 'todos') return true;
        return selectedStatus === 'publicados' ? course.published : !course.published;
      })
      .sort((a, b) => a.title.localeCompare(b.title, 'es'));
  }, [adminCourses, searchQuery, selectedCategory, selectedLevel, selectedStatus]);

  const dashboardStats = useMemo(() => {
    const total = adminCourses.length;
    const published = adminCourses.filter((course) => course.published).length;
    const totalStudents = adminCourses.reduce((acc, course) => acc + course.stats.totalStudents, 0);
    const revenue = adminCourses.reduce((acc, course) => acc + course.price, 0);
    const avgRating = total > 0 ? adminCourses.reduce((acc, course) => acc + course.rating, 0) / total : DEFAULT_RATING;

    return {
      total,
      published,
      totalStudents,
      revenue,
      avgRating,
    };
  }, [adminCourses]);

  const invalidateCourseQueries = () => {
    // Keep both course list and aggregated stats in sync after mutations.
    queryClient.invalidateQueries({ queryKey: ['admin', 'courses'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'course-stats'] });
  };

  const upsertCourseMutation = useMutation({
    mutationFn: async ({
      mode,
      id,
      data,
    }: {
      mode: ModalMode;
      id?: string;
      data: {
        title: string;
        instructorId: string;
        image: string;
        level: LevelOption;
        category: string;
        duration: string;
        price: number;
        description: string;
        published: boolean;
        rating: number;
      };
    }) => {
      const payload = {
        titulo: data.title,
        categoria: data.category,
        descripcion: data.description,
        imagen_url: data.image,
        precio: data.price,
        publicado: data.published,
        nivel: data.level,
        duracion: data.duration,
        calificacion_promedio: data.rating,
        instructor_id: data.instructorId || null,
      };

      if (mode === 'edit' && id) {
        const { error } = await mongo.from('courses').update(payload).eq('id', id);
        if (error) throw error;
        return id;
      }

      const { data: inserted, error } = await mongo
        .from('courses')
        .insert(payload)
        .select('id')
        .single();

      if (error) throw error;
      return inserted?.id;
    },
    onSuccess: () => {
      invalidateCourseQueries();
    },
  });

  const deleteCourseMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await mongo.from('courses').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      invalidateCourseQueries();
    },
  });

  const togglePublishMutation = useMutation({
    mutationFn: async ({ id, value }: { id: string; value: boolean }) => {
      const { error } = await mongo.from('courses').update({ publicado: value }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      invalidateCourseQueries();
    },
  });

  const openCreateModal = () => {
    setModalMode('create');
    setActiveCourse(null);
    setFormState(buildInitialForm(instructorOptions));
    setIsEditorOpen(true);
  };

  const openEditModal = (course: AdminCourse) => {
    setModalMode('edit');
    setActiveCourse(course);
    setFormState({
      title: course.title,
      instructorId: course.instructorId ?? instructorOptions[0]?.id ?? '',
      image: course.image,
      level: course.level,
      category: course.category,
      duration: course.duration,
      price: course.price ? String(course.price) : '',
      description: course.description,
      published: course.published,
      rating: course.rating,
    });
    setIsEditorOpen(true);
  };

  const closeEditor = () => {
    setIsEditorOpen(false);
    setActiveCourse(null);
  };

  const openPreview = (course: AdminCourse) => setPreviewCourse(course);
  const closePreview = () => setPreviewCourse(null);

  const handleDeleteCourse = async (id: string) => {
    if (!window.confirm('¿Deseas eliminar este curso?')) return;

    if (!isMongoMode) {
      const numericId = Number(id);
      if (Number.isNaN(numericId)) {
        window.alert('No se pudo eliminar el curso en modo demostración.');
        return;
      }

      const removed = deleteLocalCourse(numericId);
      if (!removed) {
        window.alert('El curso no fue encontrado en el catálogo local.');
      }
      if (previewCourse?.id === id) closePreview();
      if (activeCourse?.id === id) closeEditor();
      return;
    }

    try {
      await deleteCourseMutation.mutateAsync(id);
      if (previewCourse?.id === id) closePreview();
      if (activeCourse?.id === id) closeEditor();
    } catch (error) {
      console.error('[AdminMisCursosTabMejoradoV2] delete', error);
      window.alert('No se pudo eliminar el curso. Intenta nuevamente.');
    }
  };

  const handleTogglePublish = async (course: AdminCourse) => {
    if (!isMongoMode) {
      const numericId = Number(course.id);
      if (Number.isNaN(numericId)) {
        window.alert('No se pudo actualizar el estado de publicación en modo demostración.');
        return;
      }

      updateLocalCourse(numericId, { published: !course.published });
      setPreviewCourse((current) =>
        current && current.id === course.id ? { ...current, published: !course.published } : current,
      );
      return;
    }

    try {
      await togglePublishMutation.mutateAsync({ id: course.id, value: !course.published });
      setPreviewCourse((current) =>
        current && current.id === course.id ? { ...current, published: !course.published } : current,
      );
    } catch (error) {
      console.error('[AdminMisCursosTabMejoradoV2] toggle publish', error);
      window.alert('No se pudo actualizar el estado de publicación.');
    }
  };

  const handleExport = () => {
    if (filteredCourses.length === 0) {
      window.alert('No hay cursos que exportar para los filtros aplicados.');
      return;
    }

    const payload = filteredCourses.map((course) => ({
      id: course.id,
      titulo: course.title,
      instructor: course.instructorName,
      estudiantes: course.stats.totalStudents,
      estado: course.published ? 'Publicado' : 'Borrador',
      categoria: course.category,
      nivel: course.level,
      precio: course.price,
    }));

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `admin-cursos-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSaveCourse = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formState.title.trim()) {
      window.alert('El título es obligatorio.');
      return;
    }

    if (!formState.instructorId) {
      window.alert('Selecciona un instructor.');
      return;
    }

    const sanitized = {
      title: formState.title.trim(),
      instructorId: formState.instructorId,
      image: formState.image.trim() || DEFAULT_IMAGE,
      level: formState.level,
      category: formState.category.trim() || DEFAULT_CATEGORY,
      duration: formState.duration.trim() || DEFAULT_DURATION,
      price: Math.max(0, parsePriceInput(formState.price)),
      description: formState.description.trim(),
      published: Boolean(formState.published),
      rating: Math.min(5, Math.max(0, formState.rating || DEFAULT_RATING)),
    };

    if (!isMongoMode) {
      const numericInstructorId = Number(sanitized.instructorId);
      if (Number.isNaN(numericInstructorId)) {
        window.alert('Selecciona un instructor válido.');
        return;
      }

      if (modalMode === 'edit' && activeCourse) {
        const numericCourseId = Number(activeCourse.id);
        if (Number.isNaN(numericCourseId)) {
          window.alert('No se pudo identificar el curso a actualizar.');
          return;
        }

        updateLocalCourse(numericCourseId, {
          title: sanitized.title,
          instructorId: numericInstructorId,
          image: sanitized.image,
          level: sanitized.level,
          category: sanitized.category,
          duration: sanitized.duration,
          price: formatCurrencyMXN(sanitized.price),
          description: sanitized.description,
          published: sanitized.published,
          rating: sanitized.rating,
        });
      } else {
        createLocalCourse({
          title: sanitized.title,
          instructorId: numericInstructorId,
          image: sanitized.image,
          level: sanitized.level,
          category: sanitized.category,
          duration: sanitized.duration,
          price: formatCurrencyMXN(sanitized.price),
          description: sanitized.description,
          published: sanitized.published,
          rating: sanitized.rating,
          students: 0,
          tags: ['Catálogo demo'],
        });
      }

      closeEditor();
      return;
    }

    try {
      await upsertCourseMutation.mutateAsync({
        mode: modalMode,
        id: modalMode === 'edit' ? activeCourse?.id : undefined,
        data: sanitized,
      });
      closeEditor();
    } catch (error) {
      console.error('[AdminMisCursosTabMejoradoV2] save', error);
      window.alert('No se pudo guardar el curso. Revisa los datos e intenta nuevamente.');
    }
  };

  const handleFormChange: CourseEditorModalProps['onChange'] = (key, value) => {
    setFormState((prev) => ({ ...prev, [key]: value }));
  };

  const isLoading = isMongoMode
    ? coursesQuery.isLoading || statsQuery.isLoading || instructorsQuery.isLoading
    : localCoursesLoading;

  const loadingLabel = isMongoMode
    ? 'Cargando cursos desde Mongo'
    : MONGO_CONFIGURED
      ? 'Mongo no respondió. Cargando catálogo local persistente.'
      : 'Cargando catálogo de demostración';

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <LoadingSpinner size="lg" text={loadingLabel} />
      </div>
    );
  }

  if (isMongoMode && (coursesQuery.isError || statsQuery.isError || instructorsQuery.isError)) {
    return (
      <div className="rounded-2xl border border-red-300 bg-red-50 p-6 text-sm text-red-700 dark:border-red-600 dark:bg-red-900/20 dark:text-red-300">
        <p className="font-semibold">No pudimos cargar los datos del catálogo.</p>
        <p className="mt-1">Revisa tu conexión o credenciales de Mongo e inténtalo de nuevo.</p>
      </div>
    );
  }

  const modeDescription = isMongoMode
    ? 'Gestión centralizada con datos en tiempo real desde Mongo.'
    : MONGO_CONFIGURED
      ? 'Mongo no respondió. Estamos usando el catálogo local persistente en tu navegador.'
      : 'Visualización en modo demostración con datos locales persistidos.';

  return (
    <div className="space-y-6">
      {isDemoMode && MONGO_CONFIGURED && (
        <div className="rounded-2xl border border-amber-400 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-500 dark:bg-amber-900/30 dark:text-amber-200">
          Mongo no estuvo disponible. Los cambios que realices se guardarán localmente y se mantendrán entre sesiones en este navegador.
        </div>
      )}
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Cursos administrados</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">{modeDescription}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-[#E05A2A] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#cf4d21]"
          >
            <Plus className="h-4 w-4" />
            Nuevo curso
          </button>
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <Download className="h-4 w-4" />
            Exportar JSON
          </button>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          icon={BookOpen}
          label="Cursos totales"
          primary={dashboardStats.total.toString()}
          accent={`${dashboardStats.published} publicados`}
        />
        <DashboardStatCard
          icon={Users}
          label="Estudiantes activos"
          primary={dashboardStats.totalStudents.toLocaleString('es-MX')}
          accent={`${filteredCourses.length} cursos filtrados`}
        />
        <DashboardStatCard
          icon={Star}
          label="Calificación promedio"
          primary={dashboardStats.avgRating.toFixed(1)}
          accent="Escala 0 - 5"
        />
        <DashboardStatCard
          icon={DollarSign}
          label="Ingresos estimados"
          primary={formatCurrencyMXN(dashboardStats.revenue)}
          accent="Suma de precios listados"
        />
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Buscar por título, categoría o instructor"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2 pl-10 pr-3 text-sm text-gray-700 outline-none transition focus:border-[#E05A2A] focus:bg-white dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <FilterSelect
              label="Categoría"
              value={selectedCategory}
              onChange={setSelectedCategory}
              options={categories.map((category) => ({
                value: category,
                label: category === 'todas' ? 'Todas' : category,
              }))}
            />
            <FilterSelect
              label="Nivel"
              value={selectedLevel}
              onChange={setSelectedLevel}
              options={([
                { value: 'todos', label: 'Todos' },
                ...LEVEL_OPTIONS.map((level) => ({ value: level, label: level })),
              ] as Array<{ value: LevelFilter; label: string }>)}
            />
            <FilterSelect
              label="Estado"
              value={selectedStatus}
              onChange={setSelectedStatus}
              options={([
                { value: 'todos', label: 'Todos' },
                { value: 'publicados', label: 'Publicados' },
                { value: 'borradores', label: 'Borradores' },
              ] as Array<{ value: StatusFilter; label: string }>)}
            />
            <div className="ml-auto flex items-center gap-2 rounded-xl border border-gray-200 bg-white p-1 dark:border-gray-700 dark:bg-gray-800">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium transition ${
                  viewMode === 'grid'
                    ? 'bg-[#E05A2A] text-white shadow'
                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                }`}
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium transition ${
                  viewMode === 'list'
                    ? 'bg-[#E05A2A] text-white shadow'
                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section>
        {filteredCourses.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="Sin resultados"
            description="Modifica los filtros o crea un nuevo curso para completar el catálogo."
            actionLabel="Nuevo curso"
            onAction={openCreateModal}
          />
        ) : viewMode === 'grid' ? (
          <CourseGrid
            courses={filteredCourses}
            onPreview={openPreview}
            onEdit={openEditModal}
            onDelete={handleDeleteCourse}
            onTogglePublish={handleTogglePublish}
            isToggling={isMongoMode ? togglePublishMutation.isPending : false}
          />
        ) : (
          <CourseList
            courses={filteredCourses}
            onPreview={openPreview}
            onEdit={openEditModal}
            onDelete={handleDeleteCourse}
            onTogglePublish={handleTogglePublish}
            isToggling={isMongoMode ? togglePublishMutation.isPending : false}
          />
        )}
      </section>

      <AnimatePresence>
        {previewCourse && (
          <PreviewModal
            key="preview-modal"
            course={previewCourse}
            onClose={closePreview}
            onEdit={() => {
              closePreview();
              openEditModal(previewCourse);
            }}
            onTogglePublish={handleTogglePublish}
            isToggling={togglePublishMutation.isPending}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isEditorOpen && (
          <CourseEditorModalTabs
            key="editor-modal"
            mode={modalMode}
            courseId={modalMode === 'edit' && activeCourse ? activeCourse.id : undefined}
            form={formState}
            instructors={instructorOptions}
            onClose={closeEditor}
            onSubmit={handleSaveCourse}
            onChange={handleFormChange}
            isSubmitting={isMongoMode ? upsertCourseMutation.isPending : false}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const DashboardStatCard: React.FC<DashboardStatCardProps> = ({ icon: Icon, label, primary, accent }) => (
  <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
    <div className="flex items-center gap-4">
      <div className="rounded-2xl bg-[#E05A2A]/10 p-3 text-[#E05A2A] dark:bg-[#E05A2A]/20">
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-xl font-bold text-gray-900 dark:text-white">{primary}</p>
        <p className="text-xs text-gray-400 dark:text-gray-500">{accent}</p>
      </div>
    </div>
  </div>
);

const FilterSelect = <T extends string>({ label, value, onChange, options }: FilterSelectProps<T>) => (
  <label className="flex flex-col gap-1 text-xs font-semibold text-gray-500 dark:text-gray-400">
    {label}
    <select
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
      className="min-w-[130px] rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700 outline-none transition focus:border-[#E05A2A] focus:bg-white dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </label>
);

const IconButton: React.FC<IconButtonProps> = ({ icon: Icon, label, onClick, disabled, className }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={label}
    className={`inline-flex items-center justify-center rounded-xl border border-transparent px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-60 dark:text-gray-300 dark:hover:bg-gray-800 ${
      className ?? ''
    }`}
  >
    <Icon className="h-4 w-4" />
  </button>
);

const CourseGrid: React.FC<CourseCollectionProps> = ({
  courses,
  onPreview,
  onEdit,
  onDelete,
  onTogglePublish,
  isToggling,
}) => (
  <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
    {courses.map((course) => (
      <motion.div
        key={course.id}
        layout
        whileHover={{ y: -4 }}
        className="flex flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm transition dark:border-gray-800 dark:bg-gray-900"
      >
        <div className="relative h-48 w-full overflow-hidden">
          <img
            src={course.image}
            alt={course.title}
            className="h-full w-full object-cover"
            onError={(event) => {
              (event.currentTarget as HTMLImageElement).src = DEFAULT_IMAGE;
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          <div className="absolute top-4 left-4 flex gap-2 text-xs font-semibold text-white">
            <span className={`${levelBadgeClass(course.level)} rounded-full px-3 py-1 backdrop-blur`}>{course.level}</span>
            <span className="rounded-full bg-black/40 px-3 py-1 backdrop-blur">{course.duration}</span>
          </div>
          <button
            type="button"
            onClick={() => onPreview(course)}
            className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-black/55 px-4 py-2 text-xs font-semibold text-white transition hover:bg-black/70"
          >
            <Eye className="h-4 w-4" />
            Vista rápida
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-4 px-5 py-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-2">{course.title}</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">{course.description || 'Sin descripción disponible.'}</p>
            </div>
            <span
              className={`rounded-xl px-3 py-1 text-xs font-semibold ${
                course.published
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                  : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300'
              }`}
            >
              {course.published ? 'Publicado' : 'Borrador'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs text-gray-500 dark:text-gray-400">
            <span className="inline-flex items-center gap-2">
              <Users className="h-4 w-4" />
              {course.stats.totalStudents.toLocaleString()} estudiantes
            </span>
            <span className="inline-flex items-center gap-2">
              <Star className="h-4 w-4 text-yellow-400" />
              {course.rating.toFixed(1)}
            </span>
            <span className="inline-flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              {course.stats.completed} completados
            </span>
            <span className="inline-flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              {formatCurrencyMXN(course.price)}
            </span>
          </div>

          <div className="mt-auto flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>{course.instructorName}</span>
            <span>{course.stats.progressAvg.toFixed(0)}% progreso promedio</span>
          </div>

          <div className="flex items-center justify-end gap-2">
            <IconButton
              icon={Upload}
              label={course.published ? 'Despublicar' : 'Publicar'}
              onClick={() => onTogglePublish(course)}
              disabled={isToggling}
            />
            <IconButton icon={Edit} label="Editar" onClick={() => onEdit(course)} />
            <IconButton
              icon={Trash2}
              label="Eliminar"
              onClick={() => onDelete(course.id)}
              className="text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30"
            />
          </div>
        </div>
      </motion.div>
    ))}
  </div>
);

const CourseList: React.FC<CourseCollectionProps> = ({
  courses,
  onPreview,
  onEdit,
  onDelete,
  onTogglePublish,
  isToggling,
}) => (
  <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
    <table className="min-w-full divide-y divide-gray-100 text-sm dark:divide-gray-800">
      <thead className="bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:bg-gray-800 dark:text-gray-400">
        <tr>
          <th className="px-6 py-3">Curso</th>
          <th className="px-6 py-3">Instructor</th>
          <th className="px-6 py-3">Nivel</th>
          <th className="px-6 py-3">Estudiantes</th>
          <th className="px-6 py-3">Rating</th>
          <th className="px-6 py-3">Precio</th>
          <th className="px-6 py-3">Estado</th>
          <th className="px-6 py-3 text-right">Acciones</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
        {courses.map((course) => (
          <tr key={course.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
            <td className="px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 overflow-hidden rounded-xl">
                  <img
                    src={course.image}
                    alt={course.title}
                    className="h-full w-full object-cover"
                    onError={(event) => {
                      (event.currentTarget as HTMLImageElement).src = DEFAULT_IMAGE;
                    }}
                  />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{course.title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">{course.category}</p>
                </div>
              </div>
            </td>
            <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{course.instructorName}</td>
            <td className="px-6 py-4">
              <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${levelBadgeClass(course.level)}`}>
                {course.level}
              </span>
            </td>
            <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
              {course.stats.totalStudents.toLocaleString()}
            </td>
            <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{course.rating.toFixed(1)}</td>
            <td className="px-6 py-4 font-semibold text-[#E05A2A]">{formatCurrencyMXN(course.price)}</td>
            <td className="px-6 py-4">
              <span
                className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
                  course.published
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                    : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300'
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-current" />
                {course.published ? 'Publicado' : 'Borrador'}
              </span>
            </td>
            <td className="px-6 py-4">
              <div className="flex items-center justify-end gap-2">
                <IconButton icon={Eye} label="Vista rápida" onClick={() => onPreview(course)} />
                <IconButton
                  icon={Upload}
                  label={course.published ? 'Despublicar' : 'Publicar'}
                  onClick={() => onTogglePublish(course)}
                  disabled={isToggling}
                />
                <IconButton icon={Edit} label="Editar" onClick={() => onEdit(course)} />
                <IconButton
                  icon={Trash2}
                  label="Eliminar"
                  onClick={() => onDelete(course.id)}
                  className="text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30"
                />
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const PreviewModal: React.FC<PreviewModalProps> = ({ course, onClose, onEdit, onTogglePublish, isToggling }) => (
  <ModalWindow open onClose={onClose} width="max-w-3xl">
    <div className="space-y-6">
      <div className="relative h-56 w-full overflow-hidden rounded-2xl">
        <img
          src={course.image}
          alt={course.title}
          className="h-full w-full object-cover"
          onError={(event) => {
            (event.currentTarget as HTMLImageElement).src = DEFAULT_IMAGE;
          }}
        />
        <span className="absolute top-4 left-4 rounded-full bg-black/60 px-4 py-1 text-sm font-semibold text-white">
          {course.category}
        </span>
        <span className="absolute top-4 right-4 rounded-full bg-black/60 px-4 py-1 text-sm font-semibold text-white">
          {course.level}
        </span>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{course.title}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">{course.description || 'Sin descripción disponible.'}</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-gray-100 p-4 text-sm text-gray-700 dark:bg-gray-800 dark:text-gray-300">
            <p className="font-semibold text-gray-900 dark:text-white">Instructor</p>
            <p>{course.instructorName}</p>
          </div>
          <div className="rounded-2xl bg-gray-100 p-4 text-sm text-gray-700 dark:bg-gray-800 dark:text-gray-300">
            <p className="font-semibold text-gray-900 dark:text-white">Estudiantes</p>
            <p>{course.stats.totalStudents.toLocaleString()}</p>
          </div>
          <div className="rounded-2xl bg-gray-100 p-4 text-sm text-gray-700 dark:bg-gray-800 dark:text-gray-300">
            <p className="font-semibold text-gray-900 dark:text-white">Progreso promedio</p>
            <p>{course.stats.progressAvg.toFixed(0)}%</p>
          </div>
          <div className="rounded-2xl bg-gray-100 p-4 text-sm text-gray-700 dark:bg-gray-800 dark:text-gray-300">
            <p className="font-semibold text-gray-900 dark:text-white">Mensajes foro</p>
            <p>{course.stats.forumMessages}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
  <div className="text-lg font-semibold text-[#E05A2A]">{formatCurrencyMXN(course.price)}</div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onTogglePublish(course)}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
            disabled={isToggling}
          >
            <Upload className="h-4 w-4" />
            {course.published ? 'Despublicar' : 'Publicar'}
          </button>
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-2 rounded-xl bg-[#E05A2A] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#cf4d21]"
          >
            <Edit className="h-4 w-4" />
            Editar
          </button>
        </div>
      </div>
    </div>
  </ModalWindow>
);

// CourseEditorModal - Componente legacy reemplazado por CourseEditorModalTabs
// Mantenido solo para referencia histórica, se eliminará en próxima versión

export default AdminMisCursosTabMejoradoV2;
