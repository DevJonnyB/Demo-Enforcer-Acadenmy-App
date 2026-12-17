// src/services/admin/certification.service.ts
import { Certification } from '../../types';
import { coursesData } from '../../data/coursesData';
import { instructors as instructorsData } from '../../data/instructors';

// Generar folios DC-3 únicos
const generateFolio = (): string => {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `DC3-${year}-${random}`;
};

// Mock data de certificaciones usando datos reales
const MOCK_CERTIFICATIONS: Certification[] = [
  {
    id: '1',
    folioDC3: 'DC3-2025-0001',
    empresa: 'Pemex Exploración y Producción',
    trabajador: 'Juan Pérez García',
    curp: 'PEGJ850615HDFRRL09',
    rfc: 'PEGJ850615ABC',
    nss: '12345678901',
    puesto: 'Ingeniero de Perforación',
    area: 'Operaciones',
    courseId: 5,
    courseName: coursesData.find(c => c.id === 5)?.title || 'Curso',
    instructorId: 3,
    instructorName: instructorsData.find(i => i.id === 3)?.name || 'Instructor',
    tipo: 'DC-3',
    estado: 'emitido',
    fechaInicio: '2025-09-01',
    fechaFin: '2025-09-30',
    fechaEmision: '2025-10-01',
    duracionHoras: 40,
    vencimiento: '2026-09-30',
    evidencias: ['lista-asistencia.pdf', 'evaluacion-final.pdf'],
  },
  {
    id: '2',
    folioDC3: 'DC3-2025-0002',
    empresa: 'Schlumberger México',
    trabajador: 'María López Hernández',
    curp: 'LOHM900324MDFPRL08',
    rfc: 'LOHM900324XYZ',
    nss: '98765432109',
    puesto: 'Geóloga Senior',
    area: 'Exploración',
    courseId: 1,
    courseName: coursesData.find(c => c.id === 1)?.title || 'Curso',
    instructorId: 1,
    instructorName: instructorsData.find(i => i.id === 1)?.name || 'Instructor',
    tipo: 'DC-3',
    estado: 'validado',
    fechaInicio: '2025-10-01',
    fechaFin: '2025-10-31',
    duracionHoras: 60,
    evidencias: [],
  },
  {
    id: '3',
    folioDC3: 'DC3-2025-0003',
    empresa: 'Halliburton',
    trabajador: 'Carlos Ramírez Sánchez',
    curp: 'RASC880712HDGMNR05',
    rfc: 'RASC880712DEF',
    nss: '45678912345',
    puesto: 'Técnico de Campo',
    area: 'Operaciones',
    courseId: 10,
    courseName: coursesData.find(c => c.id === 10)?.title || 'Curso',
    instructorId: 4,
    instructorName: instructorsData.find(i => i.id === 4)?.name || 'Instructor',
    tipo: 'DC-3',
    estado: 'pendiente',
    fechaInicio: '2025-10-15',
    fechaFin: '2025-11-15',
    duracionHoras: 50,
  },
  {
    id: '4',
    folioDC3: 'DC4-2025-0001',
    empresa: 'Total Energies',
    trabajador: 'Ana Torres Martínez',
    curp: 'TOMA920505MDFRRN03',
    rfc: 'TOMA920505GHI',
    nss: '78912345678',
    puesto: 'Ingeniera de Yacimientos',
    area: 'Desarrollo',
    courseId: 15,
    courseName: coursesData.find(c => c.id === 15)?.title || 'Curso',
    instructorId: 5,
    instructorName: instructorsData.find(i => i.id === 5)?.name || 'Instructor',
    tipo: 'DC-4',
    estado: 'emitido',
    fechaInicio: '2025-08-01',
    fechaFin: '2025-09-15',
    fechaEmision: '2025-09-20',
    duracionHoras: 80,
    vencimiento: '2027-09-15',
    evidencias: ['proyecto-final.pdf', 'certificado-competencia.pdf'],
  },
];

export class CertificationService {
  // Obtener todas las certificaciones
  static getAll(): Certification[] {
    return MOCK_CERTIFICATIONS;
  }

  // Obtener por ID
  static getById(id: string): Certification | undefined {
    return MOCK_CERTIFICATIONS.find(cert => cert.id === id);
  }

  // Filtrar por tipo
  static filterByType(type: 'DC-3' | 'DC-4' | 'todos'): Certification[] {
    if (type === 'todos') return MOCK_CERTIFICATIONS;
    return MOCK_CERTIFICATIONS.filter(cert => cert.tipo === type);
  }

  // Filtrar por estado
  static filterByStatus(status: Certification['estado'] | 'todos'): Certification[] {
    if (status === 'todos') return MOCK_CERTIFICATIONS;
    return MOCK_CERTIFICATIONS.filter(cert => cert.estado === status);
  }

  // Crear nueva certificación
  static create(data: Partial<Certification>): Certification {
    const newCert: Certification = {
      id: Date.now().toString(),
      folioDC3: generateFolio(),
      empresa: data.empresa || '',
      trabajador: data.trabajador || '',
      curp: data.curp || '',
      rfc: data.rfc || '',
      nss: data.nss || '',
      puesto: data.puesto || '',
      area: data.area || '',
      courseId: data.courseId || 0,
      courseName: data.courseName || '',
      instructorId: data.instructorId || 0,
      instructorName: data.instructorName || '',
      tipo: data.tipo || 'DC-3',
      estado: 'pendiente',
      fechaInicio: data.fechaInicio || new Date().toISOString().split('T')[0],
      fechaFin: data.fechaFin || new Date().toISOString().split('T')[0],
      duracionHoras: data.duracionHoras || 0,
      evidencias: [],
    };
    
    MOCK_CERTIFICATIONS.push(newCert);
    return newCert;
  }

  // Actualizar estado
  static updateStatus(id: string, status: Certification['estado']): boolean {
    const cert = MOCK_CERTIFICATIONS.find(c => c.id === id);
    if (cert) {
      cert.estado = status;
      if (status === 'emitido' && !cert.fechaEmision) {
        cert.fechaEmision = new Date().toISOString().split('T')[0];
        // Calcular vencimiento (1 año después)
        const vencimiento = new Date();
        vencimiento.setFullYear(vencimiento.getFullYear() + 1);
        cert.vencimiento = vencimiento.toISOString().split('T')[0];
      }
      return true;
    }
    return false;
  }

  // Obtener estadísticas
  static getStats() {
    return {
      total: MOCK_CERTIFICATIONS.length,
      emitidos: MOCK_CERTIFICATIONS.filter(c => c.estado === 'emitido').length,
      pendientes: MOCK_CERTIFICATIONS.filter(c => c.estado === 'pendiente').length,
      validados: MOCK_CERTIFICATIONS.filter(c => c.estado === 'validado').length,
      anulados: MOCK_CERTIFICATIONS.filter(c => c.estado === 'anulado').length,
      dc3: MOCK_CERTIFICATIONS.filter(c => c.tipo === 'DC-3').length,
      dc4: MOCK_CERTIFICATIONS.filter(c => c.tipo === 'DC-4').length,
    };
  }

  // Obtener certificaciones por empresa
  static getByCompany(company: string): Certification[] {
    return MOCK_CERTIFICATIONS.filter(cert => 
      cert.empresa.toLowerCase().includes(company.toLowerCase())
    );
  }

  // Obtener certificaciones por curso
  static getByCourse(courseId: number): Certification[] {
    return MOCK_CERTIFICATIONS.filter(cert => cert.courseId === courseId);
  }

  // Obtener certificaciones por instructor
  static getByInstructor(instructorId: number): Certification[] {
    return MOCK_CERTIFICATIONS.filter(cert => cert.instructorId === instructorId);
  }
}
