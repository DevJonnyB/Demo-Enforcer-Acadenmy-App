/**
 * Mock utilities for development and testing
 */

// Export simple string for PDF mock
export const mockPdfUrl = 'https://mock-storage.example.com/certificates/sample.pdf'

export const mockInstructors = [
  {
    id: '22222222-2222-2222-2222-222222222222',
    firstName: 'Juan',
    lastName: 'Pérez',
    email: 'instructor1@example.com',
    specialties: ['Alturas', 'Espacios Confinados'],
    certifications: {
      ec0217: {
        url: 'https://mock-storage.example.com/certs/ec0217-1.pdf',
        expiresAt: '2026-12-31',
      },
      ec0301: {
        url: 'https://mock-storage.example.com/certs/ec0301-1.pdf',
        expiresAt: '2026-12-31',
      },
    },
  },
  {
    id: '33333333-3333-3333-3333-333333333333',
    firstName: 'María',
    lastName: 'González',
    email: 'instructor2@example.com',
    specialties: ['Sustancias Químicas', 'Protección Civil'],
    certifications: {
      ec0217: {
        url: 'https://mock-storage.example.com/certs/ec0217-2.pdf',
        expiresAt: '2026-12-31',
      },
      ec0301: {
        url: 'https://mock-storage.example.com/certs/ec0301-2.pdf',
        expiresAt: '2026-12-31',
      },
    },
  },
]

export const mockCourses = [
  {
    id: '44444444-4444-4444-4444-444444444444',
    title: 'Seguridad en Alturas NOM-009-STPS',
    duration: 8,
    maxStudents: 20,
    noms: ['NOM-009-STPS-2011'],
    standards: ['EC0217.01'],
  },
  {
    id: '55555555-5555-5555-5555-555555555555',
    title: 'Manejo de Sustancias Químicas NOM-018-STPS',
    duration: 16,
    maxStudents: 15,
    noms: ['NOM-018-STPS-2015'],
    standards: ['EC0301'],
  },
]

// Admin dashboard KPIs - consolidated
export const mockKPIs = {
  totalStudents: 1250,
  activeInstructors: 45,
  completedCourses: 328,
  certifications: 892,
  revenue: 450000,
  satisfaction: 4.8,
  alumnosActivosHoy: 245,
  cursosEnEjecucion: 12,
  asistenciaHoy: 98.5,
  dc3EmitidosMes: 156,
  proximasCaducidades: 23,
  npsPromedio: 4.8,
}

export const mockSessions = [
  {
    id: '77777777-7777-7777-7777-777777777777',
    courseId: '44444444-4444-4444-4444-444444444444',
    instructorId: '22222222-2222-2222-2222-222222222222',
    startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 + 8 * 60 * 60 * 1000).toISOString(),
    status: 'scheduled',
    maxCapacity: 20,
    enrolledCount: 15,
  },
]