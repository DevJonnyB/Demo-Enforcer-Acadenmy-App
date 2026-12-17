// src/services/instructorServices.ts
import { mongo } from '../lib/mongo';

/* =============================
   TIPOS
============================= */
export interface User {
  id: string;
  nombre: string;
  email: string;
  rol: 'estudiante' | 'instructor' | 'admin';
  created_at: string;
  phone?: string;
  full_name?: string;
}

export interface Certification {
  id: string;
  user_id: string;
  course_id: string;
  tipo: 'DC-3' | 'DC-4' | 'Constancia';
  folio: string;
  fecha_emision: string;
  fecha_vigencia: string;
  archivo_url?: string;
  estado: 'vigente' | 'por_vencer' | 'vencida';
  user?: {
    nombre: string;
    email: string;
  };
  course?: {
    titulo: string;
  };
}

export interface CourseOffer {
  id: string;
  course_id: string;
  titulo: string;
  descripcion?: string;
  descuento_porcentaje: number;
  precio_original: number;
  precio_oferta: number;
  fecha_inicio: string;
  fecha_fin: string;
  activo: boolean;
  codigo_promocional?: string;
  usos_maximos?: number;
  usos_actuales: number;
  course?: {
    titulo: string;
    imagen_url?: string;
  };
}

/* =============================
   EXPORTACIÓN DE DATOS
============================= */

/**
 * Convierte array de objetos a CSV
 */
function convertToCSV(data: any[], headers: string[]): string {
  const rows = data.map(item => 
    headers.map(header => {
      const value = item[header];
      // Escapar comillas y comas
      if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value ?? '';
    }).join(',')
  );
  
  return [headers.join(','), ...rows].join('\n');
}

/**
 * Descarga un archivo CSV
 */
function downloadCSV(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/* =============================
   USUARIOS
============================= */

/**
 * Obtener todos los usuarios
 */
export async function fetchUsers() {
  const { data, error } = await mongo
    .from('users')
    .select('id, nombre, email, rol, created_at, phone, full_name')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as User[];
}

/**
 * Exportar usuarios a CSV
 */
export async function exportUsersToCSV(): Promise<void> {
  try {
    const users = await fetchUsers();
    
    const headers = ['nombre', 'email', 'rol', 'telefono', 'fecha_registro'];
    const csvData = users.map(user => ({
      nombre: user.full_name || user.nombre,
      email: user.email,
      rol: user.rol,
      telefono: user.phone || 'N/A',
      fecha_registro: new Date(user.created_at).toLocaleDateString('es-MX')
    }));

    const csv = convertToCSV(csvData, headers);
    const filename = `usuarios_${new Date().toISOString().split('T')[0]}.csv`;
    
    downloadCSV(filename, csv);
  } catch (error) {
    console.error('Error al exportar usuarios:', error);
    throw error;
  }
}

/**
 * Crear nuevo usuario
 */
export async function createUser(userData: {
  email: string;
  nombre: string;
  rol: 'estudiante' | 'instructor' | 'admin';
  phone?: string;
}) {
  // Nota: Esta función requiere que configures Mongo Auth correctamente
  // Por ahora solo inserta en la tabla users (sin autenticación)
  const { data, error } = await mongo
    .from('users')
    .insert([{
      email: userData.email,
      nombre: userData.nombre,
      rol: userData.rol,
      phone: userData.phone,
      full_name: userData.nombre
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

/* =============================
   CERTIFICACIONES
============================= */

/**
 * Obtener historial de certificaciones
 */
export async function fetchCertifications() {
  const { data, error } = await mongo
    .from('certifications')
    .select(`
      *,
      user:users(nombre, email),
      course:courses(titulo)
    `)
    .order('fecha_emision', { ascending: false });

  if (error) throw error;
  return data as Certification[];
}

/**
 * Exportar certificaciones a Excel (CSV)
 */
export async function exportCertificationsToExcel(): Promise<void> {
  try {
    const certifications = await fetchCertifications();
    
    const headers = ['folio', 'tipo', 'estudiante', 'curso', 'fecha_emision', 'fecha_vigencia', 'estado'];
    const csvData = certifications.map(cert => ({
      folio: cert.folio,
      tipo: cert.tipo,
      estudiante: cert.user?.nombre || 'N/A',
      curso: cert.course?.titulo || 'N/A',
      fecha_emision: new Date(cert.fecha_emision).toLocaleDateString('es-MX'),
      fecha_vigencia: new Date(cert.fecha_vigencia).toLocaleDateString('es-MX'),
      estado: cert.estado
    }));

    const csv = convertToCSV(csvData, headers);
    const filename = `certificaciones_${new Date().toISOString().split('T')[0]}.csv`;
    
    downloadCSV(filename, csv);
  } catch (error) {
    console.error('Error al exportar certificaciones:', error);
    throw error;
  }
}

/**
 * Generar reporte PDF de certificaciones (placeholder)
 */
export async function generateCertificationsPDF(): Promise<void> {
  // TODO: Implementar generación de PDF real
  // Por ahora exportamos como CSV
  return exportCertificationsToExcel();
}

/* =============================
   OFERTAS
============================= */

/**
 * Obtener todas las ofertas
 */
export async function fetchCourseOffers() {
  const { data, error } = await mongo
    .from('course_offers')
    .select(`
      *,
      course:courses(titulo, imagen_url)
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as CourseOffer[];
}

/**
 * Obtener solo ofertas activas
 */
export async function fetchActiveOffers() {
  const today = new Date().toISOString().split('T')[0];
  
  const { data, error } = await mongo
    .from('course_offers')
    .select(`
      *,
      course:courses(titulo, imagen_url)
    `)
    .eq('activo', true)
    .gte('fecha_fin', today)
    .order('fecha_inicio', { ascending: true });

  if (error) throw error;
  return data as CourseOffer[];
}

/**
 * Crear nueva oferta
 */
export async function createCourseOffer(offerData: {
  course_id: string;
  titulo: string;
  descripcion?: string;
  descuento_porcentaje: number;
  precio_original: number;
  fecha_inicio: string;
  fecha_fin: string;
  codigo_promocional?: string;
}) {
  const precio_oferta = offerData.precio_original * (1 - offerData.descuento_porcentaje / 100);
  
  const { data, error } = await mongo
    .from('course_offers')
    .insert([{
      ...offerData,
      precio_oferta,
      activo: true,
      usos_actuales: 0
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Actualizar oferta
 */
export async function updateCourseOffer(offerId: string, updates: Partial<CourseOffer>) {
  const { data, error } = await mongo
    .from('course_offers')
    .update(updates)
    .eq('id', offerId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Desactivar oferta
 */
export async function deactivateOffer(offerId: string) {
  return updateCourseOffer(offerId, { activo: false });
}
