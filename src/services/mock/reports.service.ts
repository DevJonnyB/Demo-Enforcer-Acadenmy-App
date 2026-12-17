// src/services/mock/reports.service.ts
export const reportsService = {
  getFinancialMetrics: () => {
    return Promise.resolve({
      totalUsers: 487,
      activeCourses: 24,
      certifications: 156,
      revenue: 1250000,
      nps: 85,
      complianceRate: 94,
      ingresos: 1250000,
      gastos: 450000,
      gananciaNeta: 800000,
      pendientes: 125000,
      periodo: 'mes' as const,
    });
  },

  getRevenueByMonth: () => {
    return Promise.resolve([
      { mes: 'Ene', ingresos: 980000 },
      { mes: 'Feb', ingresos: 1120000 },
      { mes: 'Mar', ingresos: 1350000 },
      { mes: 'Abr', ingresos: 1180000 },
      { mes: 'May', ingresos: 1420000 },
      { mes: 'Jun', ingresos: 1250000 },
    ]);
  },

  getNPSByInstructor: (_instructorId: number) => {
    return Promise.resolve({
      nps: 85,
      promoters: 78,
      passives: 15,
      detractors: 7,
      totalResponses: 234,
    });
  },

  getOperationalKPIs: () => {
    return Promise.resolve({
      sesionesActivas: 12,
      alumnosActivos: 487,
      tasaCompletacion: 87.5,
      satisfaccionPromedio: 4.6,
    });
  },

  getOperationalMetrics: () => {
    return Promise.resolve({
      completedSessions: 234,
      attendanceRate: 92,
      averageRating: 4.6,
      activeInstructors: 17,
    });
  },
};
