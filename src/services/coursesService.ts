import { Course } from '../data/coursesData';
import { mongo } from '../lib/mongo';

const STORAGE_KEY = 'enforcer.courses.v1';
const MAP_STORAGE_KEY = 'enforcer.courses.map.v1';

export interface CourseUpdate {
  title?: string;
  image?: string;
  description?: string;
  price?: string | number | null;
  originalPrice?: string;
  rating?: number;
  students?: number;
  duration?: string;
  level?: 'Básico' | 'Intermedio' | 'Avanzado';
  category?: string;
  status?: 'activo' | 'pausado' | 'finalizado';
  curriculum?: any[];
  instructorId?: number;
  published?: boolean;
  tags?: string[];
  objectives?: string[];
  requirements?: string[];
  benefits?: string[];
  deliverables?: string[];
  hasSimulation?: boolean;
  points?: number;
  videoUrl?: string | null;
  mongoInstructorId?: string | null;
}

type CoursesListener = (courses: Course[]) => void;

type CourseLevel = 'Básico' | 'Intermedio' | 'Avanzado';

interface MongoLessonRow {
  id: string;
  title: string | null;
  duration_minutes: number | null;
  order_index: number | null;
  content_type: string | null;
}

interface MongoModuleRow {
  id: string;
  title: string | null;
  order_index: number | null;
  course_lessons: MongoLessonRow[] | null;
}

interface MongoCourseRow {
  id: string;
  titulo: string | null;
  categoria: string | null;
  descripcion: string | null;
  objetivos: string | null;
  entregables: string | null;
  imagen_url: string | null;
  video_url: string | null;
  precio: number | string | null;
  instructor_id: string | null;
  created_at: string | null;
  updated_at?: string | null;
  duracion?: string | null;
  nivel?: string | null;
  publicado?: boolean | null;
  calificacion_promedio?: number | null;
  enrollments?: { count: number }[];
  course_modules?: MongoModuleRow[];
}

interface CourseIdMapEntry {
  localId: number;
  mongoId: string;
}

const env = (
  typeof import.meta !== 'undefined'
    ? (import.meta.env as Record<string, string | undefined>)
    : typeof process !== 'undefined'
      ? (process.env as Record<string, string | undefined>)
      : {}
) as Record<string, string | undefined>;

const MONGO_CONFIGURED = Boolean(
  env.VITE_MONGO_URL &&
    !String(env.VITE_MONGO_URL).includes('placeholder') &&
    env.VITE_MONGO_ANON_KEY &&
    !String(env.VITE_MONGO_ANON_KEY).includes('placeholder')
);

let coursesStore: Course[] = [];
let fallbackCourses: Course[] = [];
let listeners: CoursesListener[] = [];
let idMapCache: CourseIdMapEntry[] | null = null;
let isHydrating = false;

const deepCopy = <T>(value: T): T => JSON.parse(JSON.stringify(value));

const loadFromStorage = (): Course[] | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Course[]) : null;
  } catch (error) {
    console.warn('[coursesService] Failed to load courses from storage', error);
    return null;
  }
};

const persistToStorage = () => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(coursesStore));
  } catch (error) {
    console.warn('[coursesService] Failed to persist courses to storage', error);
  }
};

const loadIdMap = (): CourseIdMapEntry[] | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(MAP_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return null;
    }

    return parsed.filter(
      (entry): entry is CourseIdMapEntry =>
        typeof entry === 'object' &&
        entry !== null &&
        typeof entry.localId === 'number' &&
        typeof entry.mongoId === 'string'
    );
  } catch (error) {
    console.warn('[coursesService] Failed to load Mongo ID map', error);
    return null;
  }
};

const saveIdMap = () => {
  if (typeof window === 'undefined' || !idMapCache) {
    return;
  }

  try {
    window.localStorage.setItem(MAP_STORAGE_KEY, JSON.stringify(idMapCache));
  } catch (error) {
    console.warn('[coursesService] Failed to persist Mongo ID map', error);
  }
};

const ensureIdMapLoaded = () => {
  if (idMapCache !== null) {
    return;
  }

  if (typeof window === 'undefined') {
    idMapCache = [];
    return;
  }

  idMapCache = loadIdMap() ?? [];
};

const linkLocalAndMongo = (localId: number, mongoId: string) => {
  ensureIdMapLoaded();

  if (!idMapCache) {
    idMapCache = [];
  }

  idMapCache = idMapCache.filter((entry) => entry.mongoId !== mongoId || entry.localId === localId);

  const existing = idMapCache.find((entry) => entry.localId === localId);
  if (existing) {
    existing.mongoId = mongoId;
  } else {
    idMapCache.push({ localId, mongoId });
  }

  saveIdMap();
};

const getMongoIdByLocalId = (localId: number): string | undefined => {
  ensureIdMapLoaded();

  const fromMap = idMapCache?.find((entry) => entry.localId === localId)?.mongoId;
  if (fromMap) {
    return fromMap;
  }

  const fromCourse = coursesStore.find((course) => course.id === localId)?.mongoId;
  if (fromCourse) {
    linkLocalAndMongo(localId, fromCourse);
    return fromCourse;
  }

  const fallback = fallbackCourses.find((course) => course.id === localId)?.mongoId;
  if (fallback) {
    linkLocalAndMongo(localId, fallback);
    return fallback;
  }

  return undefined;
};

const removeIdMapEntry = (localId: number) => {
  ensureIdMapLoaded();

  if (!idMapCache) {
    return;
  }

  const next = idMapCache.filter((entry) => entry.localId !== localId);
  if (next.length !== idMapCache.length) {
    idMapCache = next;
    saveIdMap();
  }
};

const generateNextLocalId = (): number => {
  const ids = new Set<number>();

  coursesStore.forEach((course) => ids.add(course.id));
  fallbackCourses.forEach((course) => ids.add(course.id));
  idMapCache?.forEach((entry) => ids.add(entry.localId));

  let max = 0;
  ids.forEach((value) => {
    if (value > max) {
      max = value;
    }
  });

  return max + 1;
};

const getLocalIdForMongoId = (mongoId: string): number => {
  ensureIdMapLoaded();

  const existing = idMapCache?.find((entry) => entry.mongoId === mongoId);
  if (existing) {
    return existing.localId;
  }

  const fromCourse = coursesStore.find((course) => course.mongoId === mongoId);
  if (fromCourse) {
    linkLocalAndMongo(fromCourse.id, mongoId);
    return fromCourse.id;
  }

  const fallback = fallbackCourses.find((course) => course.mongoId === mongoId);
  if (fallback) {
    linkLocalAndMongo(fallback.id, mongoId);
    return fallback.id;
  }

  const localId = generateNextLocalId();
  linkLocalAndMongo(localId, mongoId);
  return localId;
};

const parsePriceValue = (value?: string | number | null): number | null => {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }

  if (typeof value !== 'string') {
    return null;
  }

  const cleaned = value.replace(/[^0-9.,-]/g, '').replace(',', '.');
  const numeric = Number.parseFloat(cleaned);
  return Number.isFinite(numeric) ? numeric : null;
};

const formatPriceValue = (value?: number | null): string => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '$0';
  }

  const rounded = Math.round(value);
  return '$' + rounded.toLocaleString('es-MX');
};

const mapLessonRows = (lessons: MongoLessonRow[] | null | undefined) =>
  (lessons ?? [])
    .slice()
    .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
    .map((lesson) => ({
      title: lesson.title ?? 'Lección',
      duration:
        typeof lesson.duration_minutes === 'number' && Number.isFinite(lesson.duration_minutes)
          ? `${lesson.duration_minutes} min`
          : '15 min',
      completed: false,
      hasSimulation: lesson.content_type === 'assignment',
    }));

const mapModuleRows = (modules: MongoModuleRow[] | null | undefined) =>
  (modules ?? [])
    .slice()
    .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
    .map((module) => ({
      module: module.title ?? 'Módulo',
      lessons: mapLessonRows(module.course_lessons),
    }));

const deriveDuration = (
  modules: MongoModuleRow[] | null | undefined,
  fallback?: string | null
): string => {
  if (!modules || modules.length === 0) {
    return fallback ?? '20 horas';
  }

  const minutes = modules.reduce((total, module) => {
    const lessonMinutes = (module.course_lessons ?? []).reduce(
      (lessonTotal, lesson) => lessonTotal + (lesson.duration_minutes ?? 0),
      0
    );
    return total + lessonMinutes;
  }, 0);

  if (minutes <= 0) {
    return fallback ?? '20 horas';
  }

  if (minutes >= 60) {
    const hours = Math.round(minutes / 60);
    return `${hours} hora${hours === 1 ? '' : 's'}`;
  }

  return `${minutes} min`;
};

const findFallbackCourse = (mongoId?: string, title?: string | null): Course | undefined => {
  if (!fallbackCourses.length) {
    return undefined;
  }

  if (mongoId) {
    const matchById = fallbackCourses.find((course) => course.mongoId === mongoId);
    if (matchById) {
      return matchById;
    }
  }

  if (title) {
    const normalized = title.trim().toLowerCase();
    if (normalized) {
      return fallbackCourses.find((course) => course.title.trim().toLowerCase() === normalized);
    }
  }

  return undefined;
};

const buildBaseCourse = (localId: number): Course => ({
  id: localId,
  title: `Curso ${localId}`,
  instructorId: 1,
  mongoId: undefined,
  mongoInstructorId: null,
  image: 'https://via.placeholder.com/640x360?text=Curso',
  rating: 4.8,
  students: 0,
  duration: '20 horas',
  level: 'Intermedio',
  category: 'General',
  price: '$0',
  description: 'Descripción no disponible aún.',
  tags: ['Demo'],
  hasSimulation: false,
  objectives: [],
  requirements: [],
  benefits: [],
  deliverables: [],
  curriculum: [],
  published: true,
  status: 'activo',
  updatedAt: new Date().toISOString(),
});

const resolveLevel = (value: string | null | undefined, fallback: CourseLevel): CourseLevel => {
  const normalized = value?.trim();
  if (!normalized) {
    return fallback;
  }

  if (normalized === 'Básico' || normalized === 'Intermedio' || normalized === 'Avanzado') {
    return normalized;
  }

  return fallback;
};

const mapMongoCourse = (row: MongoCourseRow): Course => {
  const localId = getLocalIdForMongoId(row.id);
  const existing = coursesStore.find((course) => course.id === localId);
  const fallback = existing ?? findFallbackCourse(row.id, row.titulo);
  const base = fallback ? deepCopy(fallback) : buildBaseCourse(localId);

  linkLocalAndMongo(localId, row.id);

  const priceNumber = parsePriceValue(row.precio);

  const objectives = row.objetivos
    ? row.objetivos
        .split('\n')
        .map((value) => value.trim())
        .filter(Boolean)
    : base.objectives;

  const deliverables = row.entregables
    ? row.entregables
        .split('\n')
        .map((value) => value.trim())
        .filter(Boolean)
    : base.deliverables;

  const duration = deriveDuration(row.course_modules, row.duracion ?? base.duration);
  const curriculum = row.course_modules && row.course_modules.length
    ? mapModuleRows(row.course_modules)
    : base.curriculum;

  return {
    ...base,
    id: localId,
    mongoId: row.id,
    mongoInstructorId: row.instructor_id,
    title: row.titulo ?? base.title,
    category: row.categoria ?? base.category,
    description: row.descripcion ?? base.description,
    objectives,
    deliverables,
    image: row.imagen_url ?? base.image,
    videoUrl: row.video_url ?? base.videoUrl,
    price: formatPriceValue(priceNumber ?? parsePriceValue(base.price) ?? 0),
    rating:
      typeof row.calificacion_promedio === 'number' && Number.isFinite(row.calificacion_promedio)
        ? row.calificacion_promedio
        : base.rating,
    students: row.enrollments?.[0]?.count ?? base.students,
    duration,
    curriculum,
    level: resolveLevel(row.nivel, base.level),
    published: row.publicado ?? base.published,
    status: row.publicado === false ? 'pausado' : base.status,
    updatedAt: row.updated_at ?? row.created_at ?? base.updatedAt,
  };
};

const hydrateFromMongo = async () => {
  if (!MONGO_CONFIGURED || isHydrating) {
    return;
  }

  isHydrating = true;
  ensureIdMapLoaded();

  try {
    const { data, error } = await mongo
      .from('courses')
      .select(
        `
        id,
        titulo,
        categoria,
        descripcion,
        objetivos,
        entregables,
        imagen_url,
        video_url,
        precio,
        instructor_id,
        created_at,
        updated_at,
        duracion,
        nivel,
        publicado,
        calificacion_promedio,
        enrollments(count),
        course_modules(
          id,
          title,
          order_index,
          course_lessons(
            id,
            title,
            order_index,
            duration_minutes,
            content_type
          )
        )
      `
      )
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    if (Array.isArray(data) && data.length) {
      const mapped = data.map(mapMongoCourse);
      coursesStore = mapped.map((course) => ({ ...course }));
      persistToStorage();
      notifyListeners();
    }
  } catch (error) {
    console.warn('[coursesService] Mongo sync failed', error);
  } finally {
    isHydrating = false;
  }
};

const buildMongoInsertPayload = (course: Course): Record<string, any> | null => {
  const priceNumber = parsePriceValue(course.price);

  return {
    titulo: course.title,
    categoria: course.category,
    descripcion: course.description,
    objetivos: course.objectives && course.objectives.length ? course.objectives.join('\n') : null,
    entregables: course.deliverables && course.deliverables.length ? course.deliverables.join('\n') : null,
    imagen_url: course.image,
    video_url: course.videoUrl ?? null,
    precio: priceNumber ?? 0,
    instructor_id: course.mongoInstructorId ?? null,
    nivel: course.level,
    duracion: course.duration,
    publicado: course.published ?? true,
  };
};

const buildMongoUpdatePayload = (
  course: Course,
  updates: CourseUpdate
): Record<string, any> | null => {
  const payload: Record<string, any> = {};

  if (typeof updates.title === 'string') {
    payload.titulo = updates.title;
  }
  if (typeof updates.category === 'string') {
    payload.categoria = updates.category;
  }
  if (typeof updates.description === 'string') {
    payload.descripcion = updates.description;
  }
  if (Array.isArray(updates.objectives)) {
    payload.objetivos = updates.objectives.length ? updates.objectives.join('\n') : null;
  }
  if (Array.isArray(updates.deliverables)) {
    payload.entregables = updates.deliverables.length ? updates.deliverables.join('\n') : null;
  }
  if (typeof updates.image === 'string') {
    payload.imagen_url = updates.image;
  }
  if (updates.videoUrl !== undefined) {
    payload.video_url = updates.videoUrl ?? null;
  }
  if (updates.price !== undefined) {
    const parsed = parsePriceValue(updates.price ?? course.price);
    if (parsed !== null) {
      payload.precio = parsed;
    }
  }
  if (updates.mongoInstructorId !== undefined) {
    payload.instructor_id = updates.mongoInstructorId;
  }
  if (updates.level) {
    payload.nivel = updates.level;
  }
  if (updates.duration) {
    payload.duracion = updates.duration;
  }
  if (updates.published !== undefined) {
    payload.publicado = updates.published;
  }

  return Object.keys(payload).length ? payload : null;
};

const syncCreateCourse = async (course: Course) => {
  if (!MONGO_CONFIGURED) {
    return;
  }

  try {
    const payload = buildMongoInsertPayload(course);
    if (!payload) {
      return;
    }

    const { data, error } = await mongo
      .from('courses')
      .insert(payload)
      .select('id')
      .single();

    if (error) {
      throw error;
    }

    if (data?.id) {
      linkLocalAndMongo(course.id, data.id as string);
    }
  } catch (error) {
    console.error('[coursesService] Failed to create course in Mongo', error);
  }
};

const syncUpdateCourse = async (course: Course, updates: CourseUpdate) => {
  if (!MONGO_CONFIGURED) {
    return;
  }

  const mongoId = course.mongoId ?? getMongoIdByLocalId(course.id);
  if (!mongoId) {
    return;
  }

  const payload = buildMongoUpdatePayload(course, updates);
  if (!payload) {
    return;
  }

  try {
    const { error } = await mongo.from('courses').update(payload).eq('id', mongoId);
    if (error) {
      throw error;
    }
  } catch (error) {
    console.error('[coursesService] Failed to update course in Mongo', error);
  }
};

const syncDeleteCourse = async (localId: number) => {
  if (!MONGO_CONFIGURED) {
    return;
  }

  const mongoId = getMongoIdByLocalId(localId);
  if (!mongoId) {
    return;
  }

  try {
    const { error } = await mongo.from('courses').delete().eq('id', mongoId);
    if (error) {
      throw error;
    }
  } catch (error) {
    console.error('[coursesService] Failed to delete course in Mongo', error);
  }
};

const notifyListeners = () => {
  if (!listeners.length) {
    return;
  }

  const snapshot = coursesStore.map((course) => deepCopy(course));
  listeners.forEach((listener) => {
    try {
      listener(snapshot);
    } catch (error) {
      console.warn('[coursesService] listener error', error);
    }
  });
};

export const coursesService = {
  init(initialCourses: Course[]) {
    fallbackCourses = deepCopy(initialCourses);
    ensureIdMapLoaded();

    const stored = loadFromStorage();
    if (stored && stored.length > 0) {
      coursesStore = stored.map((course) => deepCopy(course));
    } else {
      coursesStore = deepCopy(initialCourses);
      persistToStorage();
    }

    if (MONGO_CONFIGURED) {
      void hydrateFromMongo();
    }
  },

  async refreshFromMongo() {
    if (!MONGO_CONFIGURED) {
      return false;
    }
    await hydrateFromMongo();
    return true;
  },

  getCourses(): Course[] {
    return coursesStore.map((course) => deepCopy(course));
  },

  getCourseById(id: number): Course | undefined {
    const course = coursesStore.find((item) => item.id === id);
    return course ? deepCopy(course) : undefined;
  },

  getCoursesByInstructor(instructorId: number): Course[] {
    return coursesStore
      .filter((course) => course.instructorId === instructorId)
      .map((course) => deepCopy(course));
  },

  updateCourse(id: number, updates: CourseUpdate): Course | undefined {
    const index = coursesStore.findIndex((course) => course.id === id);
    if (index === -1) {
      return undefined;
    }

    const current = coursesStore[index];
    const merged: Course = {
      ...current,
      ...updates,
      title: updates.title ?? current.title,
      image: updates.image ?? current.image,
      description: updates.description ?? current.description,
      price:
        updates.price !== undefined
          ? typeof updates.price === 'string'
            ? updates.price
            : formatPriceValue(parsePriceValue(updates.price))
          : current.price,
      originalPrice: updates.originalPrice ?? current.originalPrice,
      rating: updates.rating ?? current.rating,
      students: updates.students ?? current.students,
      duration: updates.duration ?? current.duration,
      level: updates.level ?? current.level,
      category: updates.category ?? current.category,
      status: updates.status ?? current.status,
      curriculum: updates.curriculum ?? current.curriculum,
      instructorId: updates.instructorId ?? current.instructorId,
      published: updates.published ?? current.published,
      tags: updates.tags ?? current.tags,
      objectives: updates.objectives ?? current.objectives,
      requirements: updates.requirements ?? current.requirements,
      benefits: updates.benefits ?? current.benefits,
      deliverables: updates.deliverables ?? current.deliverables,
      hasSimulation: updates.hasSimulation ?? current.hasSimulation,
      points: updates.points ?? current.points,
      videoUrl: updates.videoUrl ?? current.videoUrl,
      mongoInstructorId: updates.mongoInstructorId ?? current.mongoInstructorId,
      updatedAt: new Date().toISOString(),
    };

    coursesStore[index] = merged;
    persistToStorage();
    notifyListeners();

    void syncUpdateCourse(merged, updates);

    return deepCopy(merged);
  },

  updateCourseImage(id: number, imageUrl: string) {
    return coursesService.updateCourse(id, { image: imageUrl });
  },

  updateCourseContent(id: number, curriculum: any[]) {
    return coursesService.updateCourse(id, { curriculum });
  },

  createCourse(payload: Partial<Course>): Course {
    const nextId =
      typeof payload.id === 'number' && Number.isFinite(payload.id)
        ? payload.id
        : generateNextLocalId();

    const timestamp = new Date().toISOString();
    const base = buildBaseCourse(nextId);

    const newCourse: Course = {
      ...base,
      ...payload,
      id: nextId,
      title: payload.title ?? base.title,
      image: payload.image ?? base.image,
      description: payload.description ?? base.description,
      price:
        payload.price !== undefined
          ? typeof payload.price === 'string'
            ? payload.price
            : formatPriceValue(parsePriceValue(payload.price))
          : base.price,
      rating: payload.rating ?? base.rating,
      students: payload.students ?? base.students,
      duration: payload.duration ?? base.duration,
      level: payload.level ?? base.level,
      category: payload.category ?? base.category,
      status: payload.status ?? base.status,
      curriculum: payload.curriculum ?? base.curriculum,
      instructorId: payload.instructorId ?? base.instructorId,
      published: payload.published ?? base.published,
      tags: payload.tags ?? base.tags,
      objectives: payload.objectives ?? base.objectives,
      requirements: payload.requirements ?? base.requirements,
      benefits: payload.benefits ?? base.benefits,
      deliverables: payload.deliverables ?? base.deliverables,
      hasSimulation: payload.hasSimulation ?? base.hasSimulation,
      points: payload.points ?? base.points,
      videoUrl: payload.videoUrl ?? base.videoUrl,
      mongoInstructorId: payload.mongoInstructorId ?? base.mongoInstructorId,
      updatedAt: timestamp,
    };

    coursesStore = [newCourse, ...coursesStore];
    persistToStorage();
    notifyListeners();

    void syncCreateCourse(newCourse);

    return deepCopy(newCourse);
  },

  deleteCourse(id: number): boolean {
    const index = coursesStore.findIndex((course) => course.id === id);
    if (index === -1) {
      return false;
    }

    coursesStore.splice(index, 1);
    persistToStorage();
    notifyListeners();
    removeIdMapEntry(id);

    void syncDeleteCourse(id);

    return true;
  },

  subscribe(listener: CoursesListener) {
    listeners.push(listener);
    return () => {
      listeners = listeners.filter((fn) => fn !== listener);
    };
  },

  isMongoEnabled() {
    return MONGO_CONFIGURED;
  },
};
