// src/lib/mongo.ts
/*
export type Role = 'admin' | 'instructor' | 'student';

export interface User {
  id: string;
  email: string;
  rol: Role;
  full_name?: string;
  nombre?: string;
  apellido_paterno?: string;
  apellido_materno?: string;
  telefono?: string;
  avatar_url?: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  updated_at?: string;
  last_sign_in_at?: string;
}

export interface UserProfile {
  user_id: string;
  nombre: string;
  telefono?: string;
  empresa?: string;
  experiencia_anos?: number;
  area_especializacion?: string;
  biografia?: string;
  avatar_url?: string;
  onboarding_completed?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  progreso: number;
  status: string;
  enrolled_at: string;
  updated_at?: string;
}

export interface Forum {
  id: string;
  course_id: string;
  content: string;
  author_id: string;
  author_name: string;
  created_at: string;
  replies: number;
}

export interface Payment {
  id: string;
  folio: string;
  user_id: string;
  course_id: string;
  amount_cents: number;
  currency: string;
  status: 'pending' | 'processing' | 'succeeded' | 'failed' | 'canceled';
  provider: string;
  provider_intent_id?: string;
  email: string;
  phone?: string;
  rfc?: string;
  full_name: string;
  country: string;
  state?: string;
  fecha: string;
  updated_at?: string;
}

export interface CourseModule {
  id: string;
  course_id: string;
  title: string;
  description?: string;
  order_index: number;
  lessons?: CourseLesson[];
}

export interface CourseLesson {
  id: string;
  module_id: string;
  title: string;
  content_type: 'video' | 'pdf' | 'quiz' | 'assignment';
  content_url?: string;
  duration_minutes: number;
  order_index: number;
  is_preview: boolean;
}

export interface Assignment {
  id: string;
  lesson_id: string;
  title: string;
  description?: string;
  due_date?: string;
  max_score: number;
  rubric?: Record<string, unknown>;
}

export interface Certificate {
  id: string;
  user_id: string;
  course_id: string;
  certificate_url?: string;
  issued_at: string;
  expires_at?: string;
}

export interface Perfil {
  id?: string;
  user_id: string;
  nombre: string;
  telefono: string;
  empresa?: string;
  experiencia_anos: number;
  area_especializacion?: string;
  biografia?: string;
  avatar_url?: string;
  onboarding_completed: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Instructor {
  id?: string;
  user_id: string;
  nombre: string;
  experiencia: string;
  credenciales: string;
  created_at?: string;
}

export interface Alumno {
  id?: string;
  user_id: string;
  display_name: string;
  email: string;
  created_at?: string;
}

export interface Course {
  id: string | number;
  title: string;
  description?: string;
  category?: string;
  level?: string;
  duration?: string;
  image?: string;
  rating?: number;
  students?: number;
  instructorId?: number;
  instructor_id?: string;
  instructor?: Instructor | null;
  [key: string]: unknown;
}

interface AuthUser {
  id: string;
  email: string;
  role: Role;
  user_metadata: Record<string, unknown>;
  app_metadata: Record<string, unknown>;
}

interface Session {
  user: AuthUser;
  access_token: string;
  expires_at: string;
}

type AuthResult = {
  user: AuthUser | null;
  session: Session | null;
};

type AuthStateChangeEvent = 'SIGNED_IN' | 'SIGNED_OUT' | 'TOKEN_REFRESHED';

type AuthStateChangeCallback = (event: AuthStateChangeEvent, session: Session | null) => void;

type QueryOperation = 'select' | 'insert' | 'update' | 'delete';

type QueryFilterOperator = 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'ilike' | 'is';

type QueryFilter = {
  column: string;
  operator: QueryFilterOperator;
  value: unknown;
};

type QueryPayload = {
  operation: QueryOperation;
  data?: unknown;
  filters?: QueryFilter[];
  or?: QueryFilter[];
  not?: QueryFilter[];
  orderBy?: Array<{ column: string; ascending: boolean }>;
  limit?: number;
  range?: { from: number; to: number };
  single?: 'single' | 'maybe';
  count?: boolean;
};

*/

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api').replace(/\/$/, '');

type ApiError = { message: string; [key: string]: unknown };

type ApiResponse<T> = {
  data: T;
  error: ApiError | null;
  count?: number;
};

const toApiError = (error: unknown): ApiError => {
  if (error && typeof error === 'object') {
    const typed = error as Record<string, unknown>;
    if (typeof typed.message === 'string') {
      return { message: typed.message, ...typed };
    }
  }

  if (error instanceof Error) {
    return { message: error.message };
  }

  return { message: typeof error === 'string' ? error : 'Unexpected error' };
};

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const config: RequestInit = {
    credentials: 'include',
    ...init,
  };

  const headers = new Headers(config.headers as HeadersInit | undefined);
  const isFormData = config.body instanceof FormData;
  if (!isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  config.headers = headers;

  const response = await fetch(`${API_BASE_URL}${path}`, config);
  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    const message =
      payload?.error?.message ??
      (typeof payload?.message === 'string' ? payload.message : response.statusText);
    throw Object.assign(new Error(message), {
      status: response.status,
      details: payload?.error ?? null,
    });
  }

  return (payload as T) ?? (null as T);
}

export type Role = 'admin' | 'instructor' | 'student';

export interface User {
  id: string;
  email: string;
  rol: Role;
  full_name?: string;
  nombre?: string;
  apellido_paterno?: string;
  apellido_materno?: string;
  telefono?: string;
  avatar_url?: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  updated_at?: string;
  last_sign_in_at?: string;
}

export interface UserProfile {
  user_id: string;
  nombre: string;
  telefono?: string;
  empresa?: string;
  experiencia_anos?: number;
  area_especializacion?: string;
  biografia?: string;
  avatar_url?: string;
  onboarding_completed?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  progreso: number;
  status: string;
  enrolled_at: string;
  updated_at?: string;
}

export interface Forum {
  id: string;
  course_id: string;
  content: string;
  author_id: string;
  author_name: string;
  created_at: string;
  replies: number;
}

export interface Payment {
  id: string;
  folio: string;
  user_id: string;
  course_id: string;
  amount_cents: number;
  currency: string;
  status: 'pending' | 'processing' | 'succeeded' | 'failed' | 'canceled';
  provider: string;
  provider_intent_id?: string;
  email: string;
  phone?: string;
  rfc?: string;
  full_name: string;
  country: string;
  state?: string;
  fecha: string;
  updated_at?: string;
}

export interface CourseModule {
  id: string;
  course_id: string;
  title: string;
  description?: string;
  order_index: number;
  lessons?: CourseLesson[];
}

export interface CourseLesson {
  id: string;
  module_id: string;
  title: string;
  content_type: 'video' | 'pdf' | 'quiz' | 'assignment';
  content_url?: string;
  duration_minutes: number;
  order_index: number;
  is_preview: boolean;
}

export interface Assignment {
  id: string;
  lesson_id: string;
  title: string;
  description?: string;
  due_date?: string;
  max_score: number;
  rubric?: Record<string, unknown>;
}

export interface Certificate {
  id: string;
  user_id: string;
  course_id: string;
  certificate_url?: string;
  issued_at: string;
  expires_at?: string;
}

export interface Perfil {
  id?: string;
  user_id: string;
  nombre: string;
  telefono: string;
  empresa?: string;
  experiencia_anos: number;
  area_especializacion?: string;
  biografia?: string;
  avatar_url?: string;
  onboarding_completed: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Instructor {
  id?: string;
  user_id: string;
  nombre: string;
  experiencia: string;
  credenciales: string;
  created_at?: string;
}

export interface Alumno {
  id?: string;
  user_id: string;
  display_name: string;
  email: string;
  created_at?: string;
}

export interface Course {
  id: string;
  title: string;
  description?: string;
  category?: string;
  level?: string;
  duration?: string;
  image?: string;
  rating?: number;
  students?: number;
  instructorId?: string;
  instructor_id?: string;
  instructor?: Instructor | null;
  [key: string]: unknown;
}

interface AuthUser {
  id: string;
  email: string;
  role: Role;
  user_metadata: Record<string, unknown>;
  app_metadata: Record<string, unknown>;
}

interface Session {
  user: AuthUser;
  access_token: string;
  expires_at: string;
}

type AuthResult = {
  user: AuthUser | null;
  session: Session | null;
};

type AuthStateChangeEvent = 'SIGNED_IN' | 'SIGNED_OUT' | 'TOKEN_REFRESHED';

type AuthStateChangeCallback = (event: AuthStateChangeEvent, session: Session | null) => void;

type QueryOperation = 'select' | 'insert' | 'update' | 'delete';

type QueryFilterOperator = 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'ilike' | 'is';

type QueryFilter = {
  column: string;
  operator: QueryFilterOperator;
  value: unknown;
};

type QueryPayload = {
  operation: QueryOperation;
  data?: unknown;
  filters?: QueryFilter[];
  or?: QueryFilter[];
  not?: QueryFilter[];
  orderBy?: Array<{ column: string; ascending: boolean }>;
  limit?: number;
  range?: { from: number; to: number };
  single?: 'single' | 'maybe';
  count?: boolean;
};

type ApiQueryResult<T> = {
  data: T | T[] | null;
  error: ApiError | null;
  count?: number;
};

const parseFilterExpression = (expression: string): QueryFilter[] => {
  const filters: QueryFilter[] = [];

  expression
    .split(',')
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .forEach((chunk) => {
  const match = /^([a-zA-Z0-9_.]+)\.(eq|neq|gt|gte|lt|lte|ilike|is)\.(.+)$/.exec(chunk);
      if (!match) return;
      const [, column, operator, value] = match;

      if (operator === 'is') {
        filters.push({ column, operator: 'is', value });
        return;
      }

      filters.push({ column, operator: operator as QueryFilterOperator, value });
    });

  return filters;
};

class ApiQueryBuilder<T = any> implements PromiseLike<ApiQueryResult<T>> {
  private operation: QueryOperation = 'select';
  private payload: unknown = null;
  private filters: QueryFilter[] = [];
  private orFilters: QueryFilter[] = [];
  private notFilters: QueryFilter[] = [];
  private orderBy: Array<{ column: string; ascending: boolean }> = [];
  private limitCount?: number;
  private rangeBounds?: { from: number; to: number };
  private singleMode: 'single' | 'maybe' | 'none' = 'none';
  private countExact = false;

  constructor(private readonly table: string) {}

  select(_columns = '*', options?: { count?: 'exact' }) {
    this.countExact = options?.count === 'exact';
    return this;
  }

  eq(column: string, value: unknown) {
    this.filters.push({ column, operator: 'eq', value });
    return this;
  }

  neq(column: string, value: unknown) {
    this.filters.push({ column, operator: 'neq', value });
    return this;
  }

  gt(column: string, value: unknown) {
    this.filters.push({ column, operator: 'gt', value });
    return this;
  }

  gte(column: string, value: unknown) {
    this.filters.push({ column, operator: 'gte', value });
    return this;
  }

  lt(column: string, value: unknown) {
    this.filters.push({ column, operator: 'lt', value });
    return this;
  }

  lte(column: string, value: unknown) {
    this.filters.push({ column, operator: 'lte', value });
    return this;
  }

  ilike(column: string, value: unknown) {
    this.filters.push({ column, operator: 'ilike', value });
    return this;
  }

  not(column: string, operator: string, value: unknown) {
    if (operator === 'is' && value === null) {
      this.notFilters.push({ column, operator: 'is', value: 'null' });
    }
    return this;
  }

  or(expression: string) {
    this.orFilters.push(...parseFilterExpression(expression));
    return this;
  }

  order(column: string, options: { ascending?: boolean } = {}) {
    this.orderBy.push({ column, ascending: options.ascending ?? true });
    return this;
  }

  range(from: number, to: number) {
    this.rangeBounds = { from, to };
    return this;
  }

  limit(count: number) {
    this.limitCount = count;
    return this;
  }

  insert(values: unknown) {
    this.operation = 'insert';
    this.payload = values;
    return this;
  }

  update(values: Record<string, unknown>) {
    this.operation = 'update';
    this.payload = values;
    return this;
  }

  delete() {
    this.operation = 'delete';
    this.payload = null;
    return this;
  }

  single() {
    this.singleMode = 'single';
    return this;
  }

  maybeSingle() {
    this.singleMode = 'maybe';
    return this;
  }

  private buildPayload(): QueryPayload {
    return {
      operation: this.operation,
      data: this.payload,
      filters: this.filters.length ? this.filters : undefined,
      or: this.orFilters.length ? this.orFilters : undefined,
      not: this.notFilters.length ? this.notFilters : undefined,
      orderBy: this.orderBy.length ? this.orderBy : undefined,
      limit: this.limitCount,
      range: this.rangeBounds,
      single: this.singleMode === 'none' ? undefined : this.singleMode,
      count: this.countExact,
    };
  }

  private async execute() {
    return apiFetch<ApiQueryResult<T>>(`/db/${encodeURIComponent(this.table)}`, {
      method: 'POST',
      body: JSON.stringify(this.buildPayload()),
    });
  }

  then<TResult1 = ApiQueryResult<T>, TResult2 = never>(
    onfulfilled?: ((value: ApiQueryResult<T>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ) {
    return this.execute().then(onfulfilled, onrejected);
  }

  catch<TResult = never>(
    onrejected?: ((reason: unknown) => TResult | PromiseLike<TResult>) | null,
  ) {
    return this.execute().catch(onrejected);
  }

  finally(onfinally?: (() => void) | null) {
    return this.execute().finally(onfinally ?? undefined);
  }
}

class MockRealtimeChannel {
  on() {
    return this;
  }

  subscribe() {
    return {
      unsubscribe: () => undefined,
    };
  }
}

class StorageBucket {
  constructor(private readonly bucket: string) {}

  async upload(path: string, file: Blob | File) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('path', path);

    return apiFetch<ApiResponse<{ path: string }>>(`/storage/${this.bucket}/upload`, {
      method: 'POST',
      body: formData,
    });
  }

  async remove(paths: string[]) {
    return apiFetch<ApiResponse<null>>(`/storage/${this.bucket}/remove`, {
      method: 'POST',
      body: JSON.stringify({ paths }),
    });
  }

  async list(options?: { prefix?: string }) {
    const params = options?.prefix ? `?prefix=${encodeURIComponent(options.prefix)}` : '';
    return apiFetch<ApiResponse<Array<{ name: string }>>>(`/storage/${this.bucket}/list${params}`);
  }

  async getPublicUrl(path: string) {
    const params = `?path=${encodeURIComponent(path)}`;
    return apiFetch<ApiResponse<{ publicUrl: string }>>(`/storage/${this.bucket}/public-url${params}`);
  }

  async createSignedUrl(path: string, expiresIn = 3600) {
    return apiFetch<ApiResponse<{ signedUrl: string }>>(`/storage/${this.bucket}/signed-url`, {
      method: 'POST',
      body: JSON.stringify({ path, expiresIn }),
    });
  }
}

const authListeners = new Set<AuthStateChangeCallback>();
let currentSession: Session | null = null;

const emitAuthEvent = (event: AuthStateChangeEvent, session: Session | null) => {
  currentSession = session;
  authListeners.forEach((listener) => {
    try {
      listener(event, session);
    } catch (error) {
      console.warn('[mongo-auth] listener error', error);
    }
  });
};

const emptyAuthResult: AuthResult = { user: null, session: null };

const auth = {
  async signUp(params: { email: string; password: string; options?: { data?: Record<string, unknown> } }) {
    try {
      const response = await apiFetch<ApiResponse<AuthResult>>('/auth/sign-up', {
        method: 'POST',
        body: JSON.stringify({
          email: params.email,
          password: params.password,
          metadata: params.options?.data ?? {},
        }),
      });
      if (!response.error && response.data.session) {
        emitAuthEvent('SIGNED_IN', response.data.session);
      }
      return response;
    } catch (error) {
      return { data: emptyAuthResult, error: toApiError(error) };
    }
  },

  async signInWithPassword(params: { email: string; password: string }) {
    try {
      const response = await apiFetch<ApiResponse<AuthResult>>('/auth/sign-in', {
        method: 'POST',
        body: JSON.stringify(params),
      });
      if (!response.error && response.data.session) {
        emitAuthEvent('SIGNED_IN', response.data.session);
      }
      return response;
    } catch (error) {
      return { data: emptyAuthResult, error: toApiError(error) };
    }
  },

  async signOut() {
    try {
      const response = await apiFetch<ApiResponse<{ success: boolean }>>('/auth/sign-out', {
        method: 'POST',
      });
      if (!response.error) {
        emitAuthEvent('SIGNED_OUT', null);
      }
      return { error: response.error };
    } catch (error) {
      return { error: toApiError(error) };
    }
  },

  async getSession() {
    try {
      const response = await apiFetch<ApiResponse<{ session: Session | null }>>('/auth/session');
      const session = response.data.session ?? null;
      emitAuthEvent(session ? 'TOKEN_REFRESHED' : 'SIGNED_OUT', session);
      return response;
    } catch (error) {
      return { data: { session: currentSession }, error: toApiError(error) };
    }
  },

  async getUser() {
    const sessionResponse = await this.getSession();
    return {
      data: { user: sessionResponse.data.session?.user ?? null },
      error: sessionResponse.error,
    };
  },

  onAuthStateChange(callback: AuthStateChangeCallback) {
    authListeners.add(callback);
    return {
      data: {
        subscription: {
          unsubscribe: () => authListeners.delete(callback),
        },
      },
      error: null,
    };
  },
};

export const mongo = {
  auth,
  from: <T = any>(table: string) => new ApiQueryBuilder<T>(table),
  rpc: async <T = any>(fnName: string, payload: Record<string, unknown> = {}) => {
    try {
      return await apiFetch<ApiResponse<T>>(`/rpc/${fnName}`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch (error) {
      return { data: null as T, error: toApiError(error) };
    }
  },
  storage: {
    from: (bucket: string) => new StorageBucket(bucket),
  },
  channel: (_name: string) => new MockRealtimeChannel(),
};

const dbHelpers = {
  async signUp(email: string, password: string, userData: { nombre: string; rol?: 'estudiante' | 'instructor' }) {
    return auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: userData.nombre,
          display_name: userData.nombre,
          role: userData.rol ?? 'student',
        },
      },
    });
  },

  async signIn(email: string, password: string) {
    return auth.signInWithPassword({ email, password });
  },

  async signOut() {
    return auth.signOut();
  },

  async getPerfil(userId: string) {
    const response = await apiFetch<ApiResponse<UserProfile | null>>(`/profiles/${userId}`);
    return response.data;
  },

  async updatePerfil(userId: string, perfilData: Partial<Perfil>) {
    const response = await apiFetch<ApiResponse<UserProfile | null>>(`/profiles/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify(perfilData),
    });
    return response.data;
  },

  async getInstructor(userId: string) {
    const response = await apiFetch<ApiResponse<Instructor | null>>(`/users/instructors/${userId}`);
    return response.data;
  },

  async getAlumno(userId: string) {
    const response = await apiFetch<ApiResponse<Alumno | null>>(`/users/students/${userId}`);
    return response.data;
  },

  async createPayment(paymentData: Omit<Payment, 'id' | 'folio' | 'status' | 'provider' | 'fecha'>) {
    const response = await apiFetch<ApiResponse<Payment>>('/payments', {
      method: 'POST',
      body: JSON.stringify(paymentData),
    });
    return response.data;
  },

  async getPayment(folio: string) {
    const response = await apiFetch<ApiResponse<Payment | null>>(`/payments/${folio}`);
    return response.data;
  },

  async getUserPayments(userId: string) {
    const response = await apiFetch<ApiResponse<Payment[]>>(`/payments/user/${userId}`);
    return response.data ?? [];
  },

  async updatePaymentStatus(folio: string, status: Payment['status'], provider_intent_id?: string) {
    const response = await apiFetch<ApiResponse<Payment | null>>(`/payments/${folio}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, provider_intent_id }),
    });
    return response.data;
  },

  async createContactForm(contactData: Record<string, unknown>) {
    const response = await apiFetch<ApiResponse<Record<string, unknown>>>('/contact', {
      method: 'POST',
      body: JSON.stringify(contactData),
    });
    return response.data;
  },

  async getUserEnrollments(userId: string) {
    const response = await apiFetch<ApiResponse<Enrollment[]>>(`/enrollments/user/${userId}`);
    return response.data ?? [];
  },

  async createEnrollment(userId: string, courseId: string) {
    const response = await apiFetch<ApiResponse<Enrollment>>('/enrollments', {
      method: 'POST',
      body: JSON.stringify({ user_id: userId, course_id: courseId }),
    });
    return response.data;
  },

  async updateProgress(userId: string, courseId: string, progress: number) {
    const response = await apiFetch<ApiResponse<Enrollment | null>>(`/enrollments/user/${userId}/course/${courseId}`, {
      method: 'PATCH',
      body: JSON.stringify({ progreso: progress }),
    });
    return response.data;
  },

  async getUserById(userId: string) {
    const response = await apiFetch<ApiResponse<(User & { user_profiles?: UserProfile[] }) | null>>(`/users/${userId}`);
    return response.data;
  },

  async getCoursesWithInstructor() {
    const response = await apiFetch<ApiResponse<Course[]>>('/courses');
    return response.data ?? [];
  },

  async getCourseForums(courseId: string) {
    const response = await apiFetch<ApiResponse<Forum[]>>(`/forums/courses/${courseId}`);
    return response.data ?? [];
  },

  async createForumPost(courseId: string, userId: string, mensaje: string) {
    const response = await apiFetch<ApiResponse<Forum>>(`/forums/courses/${courseId}`, {
      method: 'POST',
      body: JSON.stringify({ user_id: userId, content: mensaje }),
    });
    return response.data;
  },
};

export { dbHelpers };