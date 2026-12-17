import React from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import { exportToCSV } from '../../../shared/utils/csv';
import { reportsService } from '../../../services/mock/reports.service';

export const ExportButton: React.FC = () => {
  const handleExport = async () => {
    const metrics = await reportsService.getFinancialMetrics();
    const operational = await reportsService.getOperationalMetrics();

    const data = [
      {
        Métrica: 'Total Usuarios',
        Valor: metrics.totalUsers,
      },
      {
        Métrica: 'Cursos Activos',
        Valor: metrics.activeCourses,
      },
      {
        Métrica: 'Certificaciones',
        Valor: metrics.certifications,
      },
      {
        Métrica: 'Ingresos',
        Valor: '$' + metrics.revenue,
      },
      {
        Métrica: 'NPS Score',
        Valor: metrics.nps,
      },
      {
        Métrica: 'Cumplimiento STPS',
        Valor: `${metrics.complianceRate}%`,
      },
      {
        Métrica: 'Sesiones Completadas',
        Valor: operational.completedSessions,
      },
      {
        Métrica: 'Tasa de Asistencia',
        Valor: `${operational.attendanceRate}%`,
      },
    ];

    const filename = `reporte-admin-${new Date().toISOString().split('T')[0]}.csv`;
    exportToCSV(data, filename);
  };

  return (
    <button
      onClick={handleExport}
      className="flex items-center space-x-2 px-4 py-2 bg-[#E05A2A] hover:bg-[#C04A1A] text-white rounded-lg transition-colors shadow-sm"
    >
      <Download className="w-4 h-4" />
      <FileSpreadsheet className="w-4 h-4" />
      <span className="font-medium">Exportar a CSV</span>
    </button>
  );
};
