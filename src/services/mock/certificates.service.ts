// src/services/mock/certificates.service.ts
export const certificatesService = {
  getByStudent: (_studentId: number) => {
    return Promise.resolve([
      {
        id: 'cert-1',
        folioDC3: 'DC3-2025-001234',
        courseName: 'NOM-009 Trabajo en Alturas',
        fechaEmision: '2025-09-15',
        vencimiento: '2027-09-15',
        estado: 'emitido' as const,
        pdfUrl: '/certificates/dc3-001234.pdf',
      },
      {
        id: 'cert-2',
        folioDC3: 'DC3-2025-001567',
        courseName: 'NOM-005 Sustancias Químicas',
        fechaEmision: '2025-08-10',
        vencimiento: '2027-08-10',
        estado: 'emitido' as const,
        pdfUrl: '/certificates/dc3-001567.pdf',
      },
    ]);
  },

  getAll: () => {
    return Promise.resolve([
      {
        id: 'cert-1',
        folio: 'DC3-2025-001234',
        folioDC3: 'DC3-2025-001234',
        type: 'DC-3' as const,
        empresa: 'Pemex Exploración',
        trabajador: 'Juan Pérez López',
        studentName: 'Juan Pérez López',
        courseName: 'NOM-009 Trabajo en Alturas',
        status: 'EMITIDO' as const,
        estado: 'emitido' as const,
        fechaEmision: '2025-09-15',
        issueDate: '2025-09-15',
      },
      {
        id: 'cert-2',
        folio: 'DC3-2025-001567',
        folioDC3: 'DC3-2025-001567',
        type: 'DC-3' as const,
        empresa: 'Ramsa Energy',
        trabajador: 'María García Soto',
        studentName: 'María García Soto',
        courseName: 'NOM-005 Sustancias Químicas',
        status: 'VALIDADO' as const,
        estado: 'validado' as const,
        fechaEmision: '2025-08-10',
        issueDate: '2025-08-10',
      },
      {
        id: 'cert-3',
        folio: 'DC4-2025-000123',
        folioDC3: 'DC4-2025-000123',
        type: 'DC-4' as const,
        empresa: 'Schlumberger México',
        trabajador: 'Carlos Rodríguez',
        studentName: 'Carlos Rodríguez',
        courseName: 'Perforación Direccional',
        status: 'PENDIENTE' as const,
        estado: 'pendiente' as const,
        fechaEmision: '2025-10-01',
        issueDate: '2025-10-01',
      },
    ]);
  },
};
