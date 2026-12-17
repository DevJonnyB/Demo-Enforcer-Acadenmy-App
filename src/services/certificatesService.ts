// ================================================
// ENFORCER ACADEMY - certificatesService.ts
// Servicio completo de gestión de certificaciones
// DC-3, CONOCER, certificados de cursos, validaciones STPS
// ================================================

import { mongo } from '../lib/mongo';

// ====================================================================
// INTERFACES
// ====================================================================

export interface Certificate {
  id: string;
  folio: string;
  tipo: 'DC3' | 'CONOCER' | 'CURSO' | 'DIPLOMA';
  status: 'vigente' | 'por-vencer' | 'vencido' | 'revocado';
  
  // Datos del trabajador/estudiante
  student_id: string;
  student_name: string;
  student_curp?: string;
  student_email?: string;
  
  // Datos del curso/capacitación
  course_id?: string;
  course_name: string;
  course_duration: string; // "40 horas"
  
  // Datos del instructor
  instructor_id?: string;
  instructor_name: string;
  
  // Datos de la empresa
  company_id?: string;
  company_name?: string;
  company_rfc?: string;
  
  // Fechas
  issued_at: string; // Fecha de expedición
  start_date?: string; // Fecha de inicio del curso
  end_date?: string; // Fecha de finalización
  expires_at?: string; // Fecha de vencimiento (si aplica)
  
  // Archivos
  pdf_url?: string;
  qr_code_url?: string;
  
  // Metadata
  created_at: string;
  updated_at?: string;
  revoked_at?: string;
  revoked_reason?: string;
  
  // STPS/CONOCER
  stps_registered: boolean;
  stps_folio?: string;
  conocer_registered: boolean;
  conocer_folio?: string;
  
  // Calificación/Evaluación
  grade?: number;
  passed: boolean;
}

export interface DC3Data {
  student_id: string;
  student_name: string;
  student_curp: string;
  course_id: string;
  course_name: string;
  course_duration: string;
  instructor_id: string;
  instructor_name: string;
  company_id?: string;
  company_name?: string;
  company_rfc?: string;
  start_date: string;
  end_date: string;
  issue_date: string;
}

export interface CertificateFilters {
  tipo?: Certificate['tipo'];
  status?: Certificate['status'];
  student_id?: string;
  instructor_id?: string;
  company_id?: string;
  search?: string;
  issued_after?: string;
  issued_before?: string;
  expires_soon?: boolean; // Próximos 30 días
}

export interface CertificateStats {
  total: number;
  vigentes: number;
  por_vencer: number; // Próximos 30 días
  vencidos: number;
  revocados: number;
  by_tipo: {
    DC3: number;
    CONOCER: number;
    CURSO: number;
    DIPLOMA: number;
  };
  issued_this_month: number;
  issued_this_year: number;
  stps_compliance_rate: number; // % de DC-3 registrados en STPS
  conocer_compliance_rate: number; // % registrados en CONOCER
}

// ====================================================================
// FUNCIONES DE CERTIFICADOS
// ====================================================================

/**
 * Generar folio único para certificado
 */
export function generateFolio(tipo: Certificate['tipo']): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 9).toUpperCase();
  return `${tipo}-${timestamp}-${random}`;
}

/**
 * Obtener todos los certificados con filtros
 */
export async function getCertificates(
  filters?: CertificateFilters
): Promise<{ data: Certificate[]; error: string | null }> {
  try {
    let query = mongo.from('certificates').select('*');

    // Aplicar filtros
    if (filters?.tipo) {
      query = query.eq('tipo', filters.tipo);
    }
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    if (filters?.student_id) {
      query = query.eq('student_id', filters.student_id);
    }
    if (filters?.instructor_id) {
      query = query.eq('instructor_id', filters.instructor_id);
    }
    if (filters?.company_id) {
      query = query.eq('company_id', filters.company_id);
    }
    if (filters?.search) {
      query = query.or(
        `folio.ilike.%${filters.search}%,student_name.ilike.%${filters.search}%,course_name.ilike.%${filters.search}%,company_name.ilike.%${filters.search}%`
      );
    }
    if (filters?.issued_after) {
      query = query.gte('issued_at', filters.issued_after);
    }
    if (filters?.issued_before) {
      query = query.lte('issued_at', filters.issued_before);
    }
    if (filters?.expires_soon) {
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
      query = query
        .not('expires_at', 'is', null)
        .lte('expires_at', thirtyDaysFromNow.toISOString())
        .gte('expires_at', new Date().toISOString());
    }

    // Ordenar por fecha de expedición (más recientes primero)
    query = query.order('issued_at', { ascending: false });

    const { data, error } = await query;

    if (error) {
      console.error('Error al obtener certificados:', error);
      return { data: [], error: error.message };
    }

    return { data: data || [], error: null };
  } catch (err) {
    console.error('Error inesperado en getCertificates:', err);
    return { data: [], error: String(err) };
  }
}

/**
 * Obtener un certificado por ID
 */
export async function getCertificateById(
  certificateId: string
): Promise<{ data: Certificate | null; error: string | null }> {
  try {
    const { data, error } = await mongo
      .from('certificates')
      .select('*')
      .eq('id', certificateId)
      .single();

    if (error) {
      console.error('Error al obtener certificado:', error);
      return { data: null, error: error.message };
    }

    return { data, error: null };
  } catch (err) {
    console.error('Error inesperado en getCertificateById:', err);
    return { data: null, error: String(err) };
  }
}

/**
 * Obtener un certificado por folio
 */
export async function getCertificateByFolio(
  folio: string
): Promise<{ data: Certificate | null; error: string | null }> {
  try {
    const { data, error } = await mongo
      .from('certificates')
      .select('*')
      .eq('folio', folio)
      .single();

    if (error) {
      console.error('Error al obtener certificado por folio:', error);
      return { data: null, error: error.message };
    }

    return { data, error: null };
  } catch (err) {
    console.error('Error inesperado en getCertificateByFolio:', err);
    return { data: null, error: String(err) };
  }
}

/**
 * Emitir una constancia DC-3
 */
export async function issueDC3(
  dc3Data: DC3Data
): Promise<{ data: Certificate | null; error: string | null }> {
  try {
    const folio = generateFolio('DC3');

    const certificateData: Partial<Certificate> = {
      folio,
      tipo: 'DC3',
      status: 'vigente',
      student_id: dc3Data.student_id,
      student_name: dc3Data.student_name,
      student_curp: dc3Data.student_curp,
      course_id: dc3Data.course_id,
      course_name: dc3Data.course_name,
      course_duration: dc3Data.course_duration,
      instructor_id: dc3Data.instructor_id,
      instructor_name: dc3Data.instructor_name,
      company_id: dc3Data.company_id,
      company_name: dc3Data.company_name,
      company_rfc: dc3Data.company_rfc,
      start_date: dc3Data.start_date,
      end_date: dc3Data.end_date,
      issued_at: dc3Data.issue_date,
      stps_registered: false,
      conocer_registered: false,
      passed: true,
    };

    const { data, error } = await mongo
      .from('certificates')
      .insert([certificateData])
      .select()
      .single();

    if (error) {
      console.error('Error al emitir DC-3:', error);
      return { data: null, error: error.message };
    }

    return { data, error: null };
  } catch (err) {
    console.error('Error inesperado en issueDC3:', err);
    return { data: null, error: String(err) };
  }
}

/**
 * Emitir certificado de curso
 */
export async function issueCertificate(
  studentId: string,
  studentName: string,
  courseId: string,
  courseName: string,
  instructorId: string,
  instructorName: string,
  grade?: number
): Promise<{ data: Certificate | null; error: string | null }> {
  try {
    const folio = generateFolio('CURSO');
    const passed = grade ? grade >= 70 : true;

    const certificateData: Partial<Certificate> = {
      folio,
      tipo: 'CURSO',
      status: 'vigente',
      student_id: studentId,
      student_name: studentName,
      course_id: courseId,
      course_name: courseName,
      instructor_id: instructorId,
      instructor_name: instructorName,
      issued_at: new Date().toISOString(),
      grade,
      passed,
      stps_registered: false,
      conocer_registered: false,
    };

    const { data, error } = await mongo
      .from('certificates')
      .insert([certificateData])
      .select()
      .single();

    if (error) {
      console.error('Error al emitir certificado:', error);
      return { data: null, error: error.message };
    }

    return { data, error: null };
  } catch (err) {
    console.error('Error inesperado en issueCertificate:', err);
    return { data: null, error: String(err) };
  }
}

/**
 * Actualizar estado de un certificado
 */
export async function updateCertificateStatus(
  certificateId: string,
  newStatus: Certificate['status']
): Promise<{ success: boolean; error: string | null }> {
  try {
    const { error } = await mongo
      .from('certificates')
      .update({
        status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq('id', certificateId);

    if (error) {
      console.error('Error al actualizar estado de certificado:', error);
      return { success: false, error: error.message };
    }

    return { success: true, error: null };
  } catch (err) {
    console.error('Error inesperado en updateCertificateStatus:', err);
    return { success: false, error: String(err) };
  }
}

/**
 * Revocar un certificado
 */
export async function revokeCertificate(
  certificateId: string,
  reason: string
): Promise<{ success: boolean; error: string | null }> {
  try {
    const { error } = await mongo
      .from('certificates')
      .update({
        status: 'revocado',
        revoked_at: new Date().toISOString(),
        revoked_reason: reason,
        updated_at: new Date().toISOString(),
      })
      .eq('id', certificateId);

    if (error) {
      console.error('Error al revocar certificado:', error);
      return { success: false, error: error.message };
    }

    return { success: true, error: null };
  } catch (err) {
    console.error('Error inesperado en revokeCertificate:', err);
    return { success: false, error: String(err) };
  }
}

/**
 * Registrar certificado en STPS
 */
export async function registerInSTPS(
  certificateId: string,
  stpsFolio: string
): Promise<{ success: boolean; error: string | null }> {
  try {
    const { error } = await mongo
      .from('certificates')
      .update({
        stps_registered: true,
        stps_folio: stpsFolio,
        updated_at: new Date().toISOString(),
      })
      .eq('id', certificateId);

    if (error) {
      console.error('Error al registrar en STPS:', error);
      return { success: false, error: error.message };
    }

    return { success: true, error: null };
  } catch (err) {
    console.error('Error inesperado en registerInSTPS:', err);
    return { success: false, error: String(err) };
  }
}

/**
 * Registrar certificado en CONOCER
 */
export async function registerInCONOCER(
  certificateId: string,
  conocerFolio: string
): Promise<{ success: boolean; error: string | null }> {
  try {
    const { error } = await mongo
      .from('certificates')
      .update({
        conocer_registered: true,
        conocer_folio: conocerFolio,
        updated_at: new Date().toISOString(),
      })
      .eq('id', certificateId);

    if (error) {
      console.error('Error al registrar en CONOCER:', error);
      return { success: false, error: error.message };
    }

    return { success: true, error: null };
  } catch (err) {
    console.error('Error inesperado en registerInCONOCER:', err);
    return { success: false, error: String(err) };
  }
}

/**
 * Obtener estadísticas de certificaciones
 */
export async function getCertificateStats(): Promise<{
  data: CertificateStats | null;
  error: string | null;
}> {
  try {
    const { data: certificates, error } = await mongo
      .from('certificates')
      .select('*');

    if (error) {
      console.error('Error al obtener certificados para estadísticas:', error);
      return { data: null, error: error.message };
    }

    const now = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(now.getDate() + 30);
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisYearStart = new Date(now.getFullYear(), 0, 1);

    const stats: CertificateStats = {
      total: certificates?.length || 0,
      vigentes: certificates?.filter((c) => c.status === 'vigente').length || 0,
      por_vencer:
        certificates?.filter((c) => {
          if (!c.expires_at) return false;
          const expiresAt = new Date(c.expires_at);
          return expiresAt > now && expiresAt <= thirtyDaysFromNow;
        }).length || 0,
      vencidos: certificates?.filter((c) => c.status === 'vencido').length || 0,
      revocados:
        certificates?.filter((c) => c.status === 'revocado').length || 0,
      by_tipo: {
        DC3: certificates?.filter((c) => c.tipo === 'DC3').length || 0,
        CONOCER: certificates?.filter((c) => c.tipo === 'CONOCER').length || 0,
        CURSO: certificates?.filter((c) => c.tipo === 'CURSO').length || 0,
        DIPLOMA: certificates?.filter((c) => c.tipo === 'DIPLOMA').length || 0,
      },
      issued_this_month:
        certificates?.filter(
          (c) => new Date(c.issued_at) >= thisMonthStart
        ).length || 0,
      issued_this_year:
        certificates?.filter(
          (c) => new Date(c.issued_at) >= thisYearStart
        ).length || 0,
      stps_compliance_rate: 0,
      conocer_compliance_rate: 0,
    };

    // Calcular tasas de cumplimiento
    const dc3Certs = certificates?.filter((c) => c.tipo === 'DC3') || [];
    const conocerCerts = certificates?.filter((c) => c.tipo === 'CONOCER') || [];

    if (dc3Certs.length > 0) {
      const stpsRegistered = dc3Certs.filter((c) => c.stps_registered).length;
      stats.stps_compliance_rate = (stpsRegistered / dc3Certs.length) * 100;
    }

    if (conocerCerts.length > 0) {
      const conocerRegistered = conocerCerts.filter(
        (c) => c.conocer_registered
      ).length;
      stats.conocer_compliance_rate =
        (conocerRegistered / conocerCerts.length) * 100;
    }

    return { data: stats, error: null };
  } catch (err) {
    console.error('Error inesperado en getCertificateStats:', err);
    return { data: null, error: String(err) };
  }
}

/**
 * Obtener certificados próximos a vencer
 */
export async function getCertificatesExpiringSoon(
  days: number = 30
): Promise<{ data: Certificate[]; error: string | null }> {
  try {
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(now.getDate() + days);

    const { data, error } = await mongo
      .from('certificates')
      .select('*')
      .not('expires_at', 'is', null)
      .gte('expires_at', now.toISOString())
      .lte('expires_at', futureDate.toISOString())
      .order('expires_at', { ascending: true });

    if (error) {
      console.error('Error al obtener certificados por vencer:', error);
      return { data: [], error: error.message };
    }

    return { data: data || [], error: null };
  } catch (err) {
    console.error('Error inesperado en getCertificatesExpiringSoon:', err);
    return { data: [], error: String(err) };
  }
}

/**
 * Verificar validez de un certificado por folio
 */
export async function verifyCertificate(folio: string): Promise<{
  valid: boolean;
  certificate: Certificate | null;
  message: string;
}> {
  try {
    const { data, error } = await mongo
      .from('certificates')
      .select('*')
      .eq('folio', folio)
      .single();

    if (error || !data) {
      return {
        valid: false,
        certificate: null,
        message: 'Certificado no encontrado',
      };
    }

    if (data.status === 'revocado') {
      return {
        valid: false,
        certificate: data,
        message: `Certificado revocado. Razón: ${data.revoked_reason || 'No especificada'}`,
      };
    }

    if (data.status === 'vencido') {
      return {
        valid: false,
        certificate: data,
        message: 'Certificado vencido',
      };
    }

    if (data.expires_at && new Date(data.expires_at) < new Date()) {
      // Auto-update status to vencido
      await updateCertificateStatus(data.id, 'vencido');
      return {
        valid: false,
        certificate: data,
        message: 'Certificado vencido',
      };
    }

    return {
      valid: true,
      certificate: data,
      message: 'Certificado válido',
    };
  } catch (err) {
    console.error('Error inesperado en verifyCertificate:', err);
    return {
      valid: false,
      certificate: null,
      message: 'Error al verificar certificado',
    };
  }
}

/**
 * Exportar certificados a CSV
 */
export function exportCertificatesToCSV(certificates: Certificate[]): string {
  const headers = [
    'Folio',
    'Tipo',
    'Estado',
    'Estudiante',
    'CURP',
    'Curso',
    'Duración',
    'Instructor',
    'Empresa',
    'RFC',
    'Fecha Emisión',
    'Fecha Vencimiento',
    'Calificación',
    'STPS',
    'CONOCER',
  ];

  const rows = certificates.map((cert) => [
    cert.folio,
    cert.tipo,
    cert.status,
    cert.student_name,
    cert.student_curp || '',
    cert.course_name,
    cert.course_duration || '',
    cert.instructor_name,
    cert.company_name || '',
    cert.company_rfc || '',
    new Date(cert.issued_at).toLocaleDateString('es-MX'),
    cert.expires_at
      ? new Date(cert.expires_at).toLocaleDateString('es-MX')
      : 'N/A',
    cert.grade ? cert.grade.toString() : 'N/A',
    cert.stps_registered ? `Sí (${cert.stps_folio})` : 'No',
    cert.conocer_registered ? `Sí (${cert.conocer_folio})` : 'No',
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell}"`).join(','))
    .join('\n');

  return csvContent;
}

/**
 * Descargar CSV de certificados
 */
export function downloadCertificatesCSV(
  certificates: Certificate[],
  filename = 'certificados.csv'
) {
  const csv = exportCertificatesToCSV(certificates);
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
