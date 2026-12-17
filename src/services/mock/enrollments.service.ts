// src/services/mock/enrollments.service.ts
export const enrollmentsService = {
  getByCourse: (_courseId: number) => {
    return Promise.resolve([
      { id: 1, studentName: 'Juan Pérez', email: 'juan@email.com', progress: 75, status: 'activo' },
      { id: 2, studentName: 'María García', email: 'maria@email.com', progress: 100, status: 'completado' },
      { id: 3, studentName: 'Carlos López', email: 'carlos@email.com', progress: 45, status: 'activo' },
    ]);
  },

  getByStudent: (_studentId: number) => {
    return Promise.resolve([
      { courseId: 1, courseName: 'Geología del Petróleo', progress: 60, nextClass: '2025-11-20' },
      { courseId: 3, courseName: 'Perforación Direccional', progress: 85, nextClass: '2025-11-18' },
    ]);
  },
};
