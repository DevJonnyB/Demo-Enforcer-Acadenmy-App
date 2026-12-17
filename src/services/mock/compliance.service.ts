// ===============================================
// COMPLIANCE SERVICE - STPS/CONOCER
// Gestión de certificados DC-3, DC-4 y matriz NOM
// ===============================================

export interface DC3Certificate {
  id: string;
  folio: string;
  studentId: string;
  studentName: string;
  curp: string;
  courseId: string;
  courseName: string;
  duration: number; // Horas
  startDate: string;
  endDate: string;
  instructorId: string;
  instructorName: string;
  instructorCertification: string;
  companyName: string;
  companyRFC: string;
  status: 'PENDIENTE' | 'VALIDADO' | 'EMITIDO' | 'ANULADO';
  issueDate?: string;
  validUntil?: string;
  signatureUrl?: string;
  qrCode?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DC4Registry {
  id: string;
  companyName: string;
  companyRFC: string;
  eventType: 'CURSO' | 'CAPACITACION' | 'ADIESTRAMIENTO';
  courseName: string;
  duration: number;
  modality: 'PRESENCIAL' | 'MIXTA' | 'DISTANCIA';
  participants: number;
  startDate: string;
  endDate: string;
  instructorName: string;
  instructorCertification: string;
  registrationDate: string;
  status: 'REGISTRADO' | 'EN_PROCESO' | 'FINALIZADO' | 'CANCELADO';
  createdAt: string;
  updatedAt: string;
}

export interface NomCompliance {
  id: string; // ID único de la matriz de compliance
  courseId: string;
  courseName: string;
  nomStandard: string; // Ej: "NOM-037-STPS-2023"
  requirements: {
    id: string;
    requirement: string;
    status: 'CUMPLE' | 'NO_CUMPLE' | 'PARCIAL' | 'SIN_EVALUAR';
    category: string; // Categoría del requisito (ej: "Instalaciones", "Documentación")
    description: string; // Descripción detallada del requisito
    evidence?: string;
    notes?: string;
    lastReview?: Date; // Fecha de última revisión del requisito
  }[];
  overallCompliance: number; // Porcentaje 0-100
  lastReview: string;
  nextReview: string;
  reviewedBy: string;
  status: 'VIGENTE' | 'VENCIDO' | 'EN_REVISION';
  reviews: { // Historial de revisiones
    date: Date;
    reviewer: string;
    notes: string;
  }[];
}

export interface ComplianceEvidence {
  id: string;
  certificateId: string;
  type: 'ASISTENCIA' | 'EVALUACION' | 'PRACTICA' | 'FOTOGRAFIA' | 'OTRO';
  fileName: string;
  fileUrl: string;
  uploadDate: string;
  uploadedBy: string;
  verified: boolean;
  verifiedBy?: string;
  verifiedAt?: string;
}

// Mock data para DC-3
const mockDC3Certificates: DC3Certificate[] = [
  {
    id: 'dc3-001',
    folio: 'DC3-2025-00001',
    studentId: 'std-001',
    studentName: 'Juan Pérez García',
    curp: 'PEGJ850415HDFRRL09',
    courseId: 'course-001',
    courseName: 'Manejo de Montacargas',
    duration: 40,
    startDate: '2025-01-10',
    endDate: '2025-01-14',
    instructorId: 'ins-001',
    instructorName: 'Carlos Rodríguez',
    instructorCertification: 'CERT-STPS-2023-0456',
    companyName: 'Enforcer Academy S.A. de C.V.',
    companyRFC: 'EAC150920XX1',
    status: 'EMITIDO',
    issueDate: '2025-01-15',
    validUntil: '2027-01-15',
    qrCode: 'https://stps.gob.mx/verify/dc3-001',
    createdAt: '2025-01-10T08:00:00Z',
    updatedAt: '2025-01-15T10:30:00Z'
  },
  {
    id: 'dc3-002',
    folio: 'DC3-2025-00002',
    studentId: 'std-002',
    studentName: 'María López Hernández',
    curp: 'LOHM920823MDFLRR04',
    courseId: 'course-002',
    courseName: 'Trabajos en Altura',
    duration: 24,
    startDate: '2025-01-08',
    endDate: '2025-01-11',
    instructorId: 'ins-002',
    instructorName: 'Ana Martínez',
    instructorCertification: 'CERT-STPS-2023-0789',
    companyName: 'Enforcer Academy S.A. de C.V.',
    companyRFC: 'EAC150920XX1',
    status: 'VALIDADO',
    createdAt: '2025-01-08T08:00:00Z',
    updatedAt: '2025-01-12T14:20:00Z'
  },
  {
    id: 'dc3-003',
    folio: 'DC3-2025-00003',
    studentId: 'std-003',
    studentName: 'Pedro Sánchez Ramírez',
    curp: 'SARP880305HDFNMD08',
    courseId: 'course-003',
    courseName: 'Primeros Auxilios',
    duration: 16,
    startDate: '2025-01-15',
    endDate: '2025-01-17',
    instructorId: 'ins-003',
    instructorName: 'Luis García',
    instructorCertification: 'CERT-STPS-2024-0123',
    companyName: 'Enforcer Academy S.A. de C.V.',
    companyRFC: 'EAC150920XX1',
    status: 'PENDIENTE',
    createdAt: '2025-01-15T08:00:00Z',
    updatedAt: '2025-01-15T08:00:00Z'
  }
];

// Mock data para DC-4
const mockDC4Registries: DC4Registry[] = [
  {
    id: 'dc4-001',
    companyName: 'Enforcer Academy S.A. de C.V.',
    companyRFC: 'EAC150920XX1',
    eventType: 'CURSO',
    courseName: 'Manejo de Montacargas',
    duration: 40,
    modality: 'PRESENCIAL',
    participants: 15,
    startDate: '2025-01-10',
    endDate: '2025-01-14',
    instructorName: 'Carlos Rodríguez',
    instructorCertification: 'CERT-STPS-2023-0456',
    registrationDate: '2025-01-05',
    status: 'FINALIZADO',
    createdAt: '2025-01-05T10:00:00Z',
    updatedAt: '2025-01-14T18:00:00Z'
  },
  {
    id: 'dc4-002',
    companyName: 'Enforcer Academy S.A. de C.V.',
    companyRFC: 'EAC150920XX1',
    eventType: 'CAPACITACION',
    courseName: 'Seguridad Industrial Básica',
    duration: 20,
    modality: 'MIXTA',
    participants: 25,
    startDate: '2025-01-20',
    endDate: '2025-01-24',
    instructorName: 'Ana Martínez',
    instructorCertification: 'CERT-STPS-2023-0789',
    registrationDate: '2025-01-12',
    status: 'EN_PROCESO',
    createdAt: '2025-01-12T09:00:00Z',
    updatedAt: '2025-01-19T16:30:00Z'
  }
];

// Mock data para Matriz NOM
const mockNomCompliance: NomCompliance[] = [
  {
    id: 'nom-001',
    courseId: 'course-001',
    courseName: 'Manejo de Montacargas',
    nomStandard: 'NOM-006-STPS-2014',
    requirements: [
      {
        id: 'req-001',
        requirement: 'Contar con instructor certificado',
        status: 'CUMPLE',
        category: 'Personal',
        description: 'El instructor debe contar con certificación vigente en NOM-006-STPS-2014',
        evidence: 'CERT-STPS-2023-0456',
        notes: 'Certificación vigente hasta 2026',
        lastReview: new Date('2025-01-15')
      },
      {
        id: 'req-002',
        requirement: 'Duración mínima de 40 horas',
        status: 'CUMPLE',
        category: 'Programa',
        description: 'El curso debe tener una duración mínima de 40 horas conforme a la norma',
        evidence: 'Programa de curso',
        notes: 'Curso de 40 horas',
        lastReview: new Date('2025-01-15')
      },
      {
        id: 'req-003',
        requirement: 'Evaluación teórica y práctica',
        status: 'CUMPLE',
        category: 'Evaluación',
        description: 'Debe incluir evaluación teórica y práctica con calificación mínima de 80%',
        evidence: 'Formatos de evaluación',
        notes: 'Evaluación aprobada con 85%',
        lastReview: new Date('2025-01-15')
      },
      {
        id: 'req-004',
        requirement: 'Evidencias fotográficas',
        status: 'CUMPLE',
        category: 'Documentación',
        description: 'Se deben conservar evidencias fotográficas del desarrollo del curso',
        evidence: 'Carpeta digital',
        notes: '25 fotografías del curso',
        lastReview: new Date('2025-01-15')
      }
    ],
    overallCompliance: 100,
    lastReview: '2025-01-15',
    nextReview: '2025-07-15',
    reviewedBy: 'admin@enforcer.com',
    status: 'VIGENTE',
    reviews: [
      {
        date: new Date('2025-01-15'),
        reviewer: 'admin@enforcer.com',
        notes: 'Revisión anual completa. Todos los requisitos cumplen.'
      }
    ]
  },
  {
    id: 'nom-002',
    courseId: 'course-002',
    courseName: 'Trabajos en Altura',
    nomStandard: 'NOM-009-STPS-2011',
    requirements: [
      {
        id: 'req-005',
        requirement: 'Instructor certificado en protección contra caídas',
        status: 'CUMPLE',
        category: 'Personal',
        description: 'Instructor con certificación específica en protección contra caídas',
        evidence: 'CERT-STPS-2023-0789',
        lastReview: new Date('2025-01-12')
      },
      {
        id: 'req-006',
        requirement: 'Equipo de protección personal',
        status: 'CUMPLE',
        category: 'Instalaciones',
        description: 'Contar con EPP completo y certificado para trabajos en altura',
        evidence: 'Inventario de EPP',
        lastReview: new Date('2025-01-12')
      },
      {
        id: 'req-007',
        requirement: 'Prácticas en campo',
        status: 'PARCIAL',
        category: 'Evaluación',
        description: 'Realizar prácticas en instalaciones adecuadas con evidencia documentada',
        evidence: 'Pendiente documentación',
        notes: 'Falta evidencia fotográfica de prácticas',
        lastReview: new Date('2025-01-12')
      }
    ],
    overallCompliance: 85,
    lastReview: '2025-01-12',
    nextReview: '2025-07-12',
    reviewedBy: 'admin@enforcer.com',
    status: 'EN_REVISION',
    reviews: [
      {
        date: new Date('2025-01-12'),
        reviewer: 'admin@enforcer.com',
        notes: 'Pendiente completar evidencia de prácticas en campo'
      }
    ]
  }
];

// Service methods
export const complianceService = {
  // DC-3 Methods
  getAllDC3: async (): Promise<DC3Certificate[]> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(mockDC3Certificates), 300);
    });
  },

  getDC3ById: async (id: string): Promise<DC3Certificate | null> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const cert = mockDC3Certificates.find(c => c.id === id);
        resolve(cert || null);
      }, 200);
    });
  },

  createDC3: async (data: Omit<DC3Certificate, 'id' | 'createdAt' | 'updatedAt'>): Promise<DC3Certificate> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newCert: DC3Certificate = {
          ...data,
          id: `dc3-${Date.now()}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        mockDC3Certificates.push(newCert);
        resolve(newCert);
      }, 500);
    });
  },

  updateDC3Status: async (id: string, status: DC3Certificate['status']): Promise<DC3Certificate> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const cert = mockDC3Certificates.find(c => c.id === id);
        if (!cert) {
          reject(new Error('Certificado DC-3 no encontrado'));
          return;
        }
        cert.status = status;
        cert.updatedAt = new Date().toISOString();
        if (status === 'EMITIDO' && !cert.issueDate) {
          cert.issueDate = new Date().toISOString().split('T')[0];
          const validDate = new Date();
          validDate.setFullYear(validDate.getFullYear() + 2);
          cert.validUntil = validDate.toISOString().split('T')[0];
        }
        resolve(cert);
      }, 400);
    });
  },

  // DC-4 Methods
  getAllDC4: async (): Promise<DC4Registry[]> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(mockDC4Registries), 300);
    });
  },

  createDC4: async (data: Omit<DC4Registry, 'id' | 'createdAt' | 'updatedAt'>): Promise<DC4Registry> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newRegistry: DC4Registry = {
          ...data,
          id: `dc4-${Date.now()}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        mockDC4Registries.push(newRegistry);
        resolve(newRegistry);
      }, 500);
    });
  },

  // NOM Compliance Methods
  getAllNomCompliance: async (): Promise<NomCompliance[]> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(mockNomCompliance), 300);
    });
  },

  getNomComplianceByCourse: async (courseId: string): Promise<NomCompliance | null> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const compliance = mockNomCompliance.find(c => c.courseId === courseId);
        resolve(compliance || null);
      }, 200);
    });
  },

  updateRequirementStatus: async (
    courseId: string,
    requirementId: string,
    status: 'CUMPLE' | 'NO_CUMPLE' | 'PARCIAL' | 'SIN_EVALUAR',
    evidence?: string,
    notes?: string
  ): Promise<NomCompliance> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const compliance = mockNomCompliance.find(c => c.courseId === courseId);
        if (!compliance) {
          reject(new Error('Compliance no encontrado'));
          return;
        }
        const requirement = compliance.requirements.find(r => r.id === requirementId);
        if (!requirement) {
          reject(new Error('Requisito no encontrado'));
          return;
        }
        requirement.status = status;
        if (evidence) requirement.evidence = evidence;
        if (notes) requirement.notes = notes;

        // Recalcular compliance general
        const total = compliance.requirements.length;
        const cumple = compliance.requirements.filter(r => r.status === 'CUMPLE').length;
        const parcial = compliance.requirements.filter(r => r.status === 'PARCIAL').length;
        compliance.overallCompliance = Math.round(((cumple + parcial * 0.5) / total) * 100);

        resolve(compliance);
      }, 400);
    });
  },

  // Evidence Methods
  uploadEvidence: async (
    certificateId: string,
    type: ComplianceEvidence['type'],
    file: File
  ): Promise<ComplianceEvidence> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const evidence: ComplianceEvidence = {
          id: `ev-${Date.now()}`,
          certificateId,
          type,
          fileName: file.name,
          fileUrl: `/uploads/evidence/${certificateId}/${file.name}`,
          uploadDate: new Date().toISOString(),
          uploadedBy: 'current-user-id',
          verified: false
        };
        resolve(evidence);
      }, 800);
    });
  },

  verifyEvidence: async (evidenceId: string, verifiedBy: string): Promise<ComplianceEvidence> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Mock: simplemente retornar evidencia verificada
        const evidence: ComplianceEvidence = {
          id: evidenceId,
          certificateId: 'dc3-001',
          type: 'ASISTENCIA',
          fileName: 'lista-asistencia.pdf',
          fileUrl: '/uploads/evidence/dc3-001/lista-asistencia.pdf',
          uploadDate: new Date().toISOString(),
          uploadedBy: 'instructor-id',
          verified: true,
          verifiedBy,
          verifiedAt: new Date().toISOString()
        };
        resolve(evidence);
      }, 400);
    });
  }
};
