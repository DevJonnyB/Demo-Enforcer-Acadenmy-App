// ================================================
// ENFORCER ACADEMY - usersService.ts
// Servicio completo de gestión de usuarios con Mongo
// Incluye CRUD, filtros, búsqueda, paginación, estadísticas
// ================================================

import { mongo } from '../lib/mongo';

// ====================================================================
// INTERFACES
// ====================================================================

export interface User {
  id: string;
  email: string;
  rol: 'admin' | 'instructor' | 'student';
  created_at: string;
  updated_at?: string;
  last_sign_in_at?: string;
  // Metadata
  full_name?: string;
  apellido_paterno?: string;
  apellido_materno?: string;
  telefono?: string;
  avatar_url?: string;
  // Status
  is_active: boolean;
  is_verified: boolean;
  // Stats
  courses_enrolled?: number;
  courses_completed?: number;
  certificates_earned?: number;
}

export interface UserFilters {
  rol?: 'admin' | 'instructor' | 'student';
  is_active?: boolean;
  is_verified?: boolean;
  search?: string; // Busca en nombre y email
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface UserStats {
  total_users: number;
  active_users: number;
  inactive_users: number;
  verified_users: number;
  unverified_users: number;
  by_role: {
    admin: number;
    instructor: number;
    student: number;
  };
  new_this_month: number;
  new_this_week: number;
}

export interface UpdateUserData {
  full_name?: string;
  apellido_paterno?: string;
  apellido_materno?: string;
  telefono?: string;
  avatar_url?: string;
  is_active?: boolean;
  is_verified?: boolean;
  rol?: 'admin' | 'instructor' | 'student';
}

// ====================================================================
// FUNCIONES DE USUARIOS
// ====================================================================

/**
 * Obtener todos los usuarios con filtros y paginación
 */
export async function getUsers(
  filters?: UserFilters,
  pagination?: PaginationParams
): Promise<{ data: User[]; count: number; error: string | null }> {
  try {
    let query = mongo
      .from('users')
      .select('*', { count: 'exact' });

    // Aplicar filtros
    if (filters?.rol) {
      query = query.eq('rol', filters.rol);
    }
    if (filters?.is_active !== undefined) {
      query = query.eq('is_active', filters.is_active);
    }
    if (filters?.is_verified !== undefined) {
      query = query.eq('is_verified', filters.is_verified);
    }
    if (filters?.search) {
      query = query.or(
        `email.ilike.%${filters.search}%,full_name.ilike.%${filters.search}%,apellido_paterno.ilike.%${filters.search}%,apellido_materno.ilike.%${filters.search}%`
      );
    }

    // Paginación
    if (pagination) {
      const from = (pagination.page - 1) * pagination.pageSize;
      const to = from + pagination.pageSize - 1;
      query = query.range(from, to);
    }

    // Ordenar por fecha de creación (más recientes primero)
    query = query.order('created_at', { ascending: false });

    const { data, error, count } = await query;

    if (error) {
      console.error('Error al obtener usuarios:', error);
      return { data: [], count: 0, error: error.message };
    }

    return { data: data || [], count: count || 0, error: null };
  } catch (err) {
    console.error('Error inesperado en getUsers:', err);
    return { data: [], count: 0, error: String(err) };
  }
}

/**
 * Obtener un usuario por ID
 */
export async function getUserById(
  userId: string
): Promise<{ data: User | null; error: string | null }> {
  try {
    const { data, error } = await mongo
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      console.error('Error al obtener usuario:', error);
      return { data: null, error: error.message };
    }

    return { data, error: null };
  } catch (err) {
    console.error('Error inesperado en getUserById:', err);
    return { data: null, error: String(err) };
  }
}

/**
 * Crear un nuevo usuario
 */
export async function createUser(
  email: string,
  password: string,
  userData: Partial<UpdateUserData>
): Promise<{ data: User | null; error: string | null }> {
  try {
    // 1. Crear usuario en auth.users
    const { data: authData, error: authError } = await mongo.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: userData.full_name,
          apellido_paterno: userData.apellido_paterno,
          apellido_materno: userData.apellido_materno,
          telefono: userData.telefono,
        },
      },
    });

    if (authError) {
      console.error('Error al crear usuario en auth:', authError);
      return { data: null, error: authError.message };
    }

    if (!authData.user) {
      return { data: null, error: 'No se pudo crear el usuario' };
    }

    // 2. Crear registro en tabla users
    const { data: userRecord, error: userError } = await mongo
      .from('users')
      .insert([
        {
          id: authData.user.id,
          email: authData.user.email,
          rol: userData.rol || 'student',
          full_name: userData.full_name,
          apellido_paterno: userData.apellido_paterno,
          apellido_materno: userData.apellido_materno,
          telefono: userData.telefono,
          is_active: userData.is_active ?? true,
          is_verified: userData.is_verified ?? false,
        },
      ])
      .select()
      .single();

    if (userError) {
      console.error('Error al crear registro de usuario:', userError);
      return { data: null, error: userError.message };
    }

    return { data: userRecord, error: null };
  } catch (err) {
    console.error('Error inesperado en createUser:', err);
    return { data: null, error: String(err) };
  }
}

/**
 * Actualizar un usuario
 */
export async function updateUser(
  userId: string,
  updates: UpdateUserData
): Promise<{ data: User | null; error: string | null }> {
  try {
    const { data, error } = await mongo
      .from('users')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      console.error('Error al actualizar usuario:', error);
      return { data: null, error: error.message };
    }

    return { data, error: null };
  } catch (err) {
    console.error('Error inesperado en updateUser:', err);
    return { data: null, error: String(err) };
  }
}

/**
 * Eliminar un usuario (soft delete)
 */
export async function deleteUser(
  userId: string
): Promise<{ success: boolean; error: string | null }> {
  try {
    // Soft delete: marcar como inactivo en lugar de eliminar
    const { error } = await mongo
      .from('users')
      .update({
        is_active: false,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (error) {
      console.error('Error al eliminar usuario:', error);
      return { success: false, error: error.message };
    }

    return { success: true, error: null };
  } catch (err) {
    console.error('Error inesperado en deleteUser:', err);
    return { success: false, error: String(err) };
  }
}

/**
 * Eliminar permanentemente un usuario
 */
export async function permanentDeleteUser(
  userId: string
): Promise<{ success: boolean; error: string | null }> {
  try {
    const { error } = await mongo.from('users').delete().eq('id', userId);

    if (error) {
      console.error('Error al eliminar permanentemente usuario:', error);
      return { success: false, error: error.message };
    }

    return { success: true, error: null };
  } catch (err) {
    console.error('Error inesperado en permanentDeleteUser:', err);
    return { success: false, error: String(err) };
  }
}

/**
 * Obtener estadísticas de usuarios
 */
export async function getUserStats(): Promise<{
  data: UserStats | null;
  error: string | null;
}> {
  try {
    // Obtener todos los usuarios
    const { data: users, error: usersError } = await mongo
      .from('users')
      .select('*');

    if (usersError) {
      console.error('Error al obtener usuarios para estadísticas:', usersError);
      return { data: null, error: usersError.message };
    }

    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const stats: UserStats = {
      total_users: users?.length || 0,
      active_users: users?.filter((u) => u.is_active).length || 0,
      inactive_users: users?.filter((u) => !u.is_active).length || 0,
      verified_users: users?.filter((u) => u.is_verified).length || 0,
      unverified_users: users?.filter((u) => !u.is_verified).length || 0,
      by_role: {
        admin: users?.filter((u) => u.rol === 'admin').length || 0,
        instructor: users?.filter((u) => u.rol === 'instructor').length || 0,
        student: users?.filter((u) => u.rol === 'student').length || 0,
      },
      new_this_month:
        users?.filter((u) => new Date(u.created_at) > oneMonthAgo).length || 0,
      new_this_week:
        users?.filter((u) => new Date(u.created_at) > oneWeekAgo).length || 0,
    };

    return { data: stats, error: null };
  } catch (err) {
    console.error('Error inesperado en getUserStats:', err);
    return { data: null, error: String(err) };
  }
}

/**
 * Activar/Desactivar un usuario
 */
export async function toggleUserStatus(
  userId: string
): Promise<{ success: boolean; error: string | null }> {
  try {
    // Obtener estado actual
    const { data: user, error: getUserError } = await mongo
      .from('users')
      .select('is_active')
      .eq('id', userId)
      .single();

    if (getUserError || !user) {
      return { success: false, error: 'Usuario no encontrado' };
    }

    // Toggle status
    const { error } = await mongo
      .from('users')
      .update({
        is_active: !user.is_active,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (error) {
      console.error('Error al cambiar estado de usuario:', error);
      return { success: false, error: error.message };
    }

    return { success: true, error: null };
  } catch (err) {
    console.error('Error inesperado en toggleUserStatus:', err);
    return { success: false, error: String(err) };
  }
}

/**
 * Verificar un usuario
 */
export async function verifyUser(
  userId: string
): Promise<{ success: boolean; error: string | null }> {
  try {
    const { error } = await mongo
      .from('users')
      .update({
        is_verified: true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (error) {
      console.error('Error al verificar usuario:', error);
      return { success: false, error: error.message };
    }

    return { success: true, error: null };
  } catch (err) {
    console.error('Error inesperado en verifyUser:', err);
    return { success: false, error: String(err) };
  }
}

/**
 * Obtener usuarios recientes (últimos 10)
 */
export async function getRecentUsers(): Promise<{
  data: User[];
  error: string | null;
}> {
  try {
    const { data, error } = await mongo
      .from('users')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);

    if (error) {
      console.error('Error al obtener usuarios recientes:', error);
      return { data: [], error: error.message };
    }

    return { data: data || [], error: null };
  } catch (err) {
    console.error('Error inesperado en getRecentUsers:', err);
    return { data: [], error: String(err) };
  }
}

/**
 * Exportar usuarios a CSV
 */
export function exportUsersToCSV(users: User[]): string {
  const headers = [
    'ID',
    'Email',
    'Rol',
    'Nombre Completo',
    'Apellido Paterno',
    'Apellido Materno',
    'Teléfono',
    'Activo',
    'Verificado',
    'Fecha de Registro',
    'Último Ingreso',
  ];

  const rows = users.map((user) => [
    user.id,
    user.email,
    user.rol,
    user.full_name || '',
    user.apellido_paterno || '',
    user.apellido_materno || '',
    user.telefono || '',
    user.is_active ? 'Sí' : 'No',
    user.is_verified ? 'Sí' : 'No',
    new Date(user.created_at).toLocaleDateString('es-MX'),
    user.last_sign_in_at
      ? new Date(user.last_sign_in_at).toLocaleDateString('es-MX')
      : 'Nunca',
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell}"`).join(','))
    .join('\n');

  return csvContent;
}

/**
 * Descargar CSV de usuarios
 */
export function downloadUsersCSV(users: User[], filename = 'usuarios.csv') {
  const csv = exportUsersToCSV(users);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
