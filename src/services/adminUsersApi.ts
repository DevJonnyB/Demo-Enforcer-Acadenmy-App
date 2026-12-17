const API_BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api').replace(/\/$/, '');

export type BackendRole = 'admin' | 'instructor' | 'student';

export interface BackendAdminProfile {
  id: string;
  user_id: string;
  nombre?: string;
  telefono?: string;
  direccion?: string;
  area_especializacion?: string;
  experiencia_anos?: number;
  empresa?: string;
  updated_at?: string;
}

export interface BackendInstructorProfile {
  id: string;
  user_id: string;
  nombre?: string;
  titulo?: string;
  especialidades?: string[];
  experiencia?: string;
  credenciales?: string;
  updated_at?: string;
}

export interface BackendStudentProfile {
  id: string;
  user_id: string;
  display_name?: string;
  email?: string;
  updated_at?: string;
}

export interface BackendAdminUser {
  id: string;
  email: string;
  rol: BackendRole;
  full_name?: string;
  nombre?: string;
  telefono?: string;
  is_active?: boolean;
  is_verified?: boolean;
  created_at?: string;
  updated_at?: string;
  last_sign_in_at?: string;
  perfil?: BackendAdminProfile | null;
  instructor?: BackendInstructorProfile | null;
  alumno?: BackendStudentProfile | null;
}

export interface UpdateAdminUserPayload {
  full_name?: string;
  email?: string;
  telefono?: string;
  rol?: BackendRole;
  is_active?: boolean;
  is_verified?: boolean;
  direccion?: string;
  titulo?: string;
  especializacion?: string;
}

const parseResponse = async <T>(response: Response): Promise<T> => {
  const fallbackError = 'No se pudo completar la solicitud';
  let body: any = null;
  try {
    body = await response.json();
  } catch {
    if (!response.ok) {
      throw new Error(fallbackError);
    }
    return null as T;
  }

  if (!response.ok) {
    const message = body?.error ?? fallbackError;
    throw new Error(message);
  }

  return (body?.data ?? null) as T;
};

export const fetchAdminUsers = async (): Promise<BackendAdminUser[]> => {
  const response = await fetch(`${API_BASE_URL}/users`, {
    credentials: 'include',
  });

  const data = await parseResponse<BackendAdminUser[] | null>(response);
  return Array.isArray(data) ? data : [];
};

export const updateAdminUser = async (
  userId: string,
  payload: UpdateAdminUserPayload,
): Promise<BackendAdminUser> => {
  const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(payload),
  });

  const data = await parseResponse<BackendAdminUser | null>(response);
  if (!data) {
    throw new Error('No se recibió respuesta del servidor');
  }
  return data;
};
