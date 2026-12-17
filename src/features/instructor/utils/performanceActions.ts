import { computeCoursePerformanceTotals, type CoursePerformance } from '../data/coursePerformanceMock';

const CSV_HEADERS = [
  'Curso',
  'Estudiantes Totales',
  'Estudiantes Activos',
  'Progreso Promedio (%)',
  'Tasa de Finalización (%)',
  'Score Promedio (%)',
  'Rating Promedio',
  'Reseñas',
  'Horas Impartidas',
  'Sesiones Registradas'
];

const showAlert = (message: string) => {
  if (typeof window !== 'undefined' && window.alert) {
    window.alert(message);
  } else {
    console.info(message);
  }
};

export const exportCoursePerformanceCsv = (dataset: CoursePerformance[]) => {
  if (!dataset.length) {
    showAlert('No se encontraron métricas para exportar.');
    return;
  }

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    console.warn('Export CSV no disponible en este entorno.');
    return;
  }

  const rows = dataset.map((course) => [
    course.title,
    course.students,
    course.activeStudents,
    course.averageProgress,
    course.completionRate,
    course.averageScore,
    course.rating,
    course.reviews,
    course.hoursDelivered,
    course.sessionsHeld
  ].join(','));

  const csvContent = [CSV_HEADERS.join(','), ...rows].join('\n');
  const blob = new Blob(['\ufeff', csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `reporte-progreso-${new Date().toISOString().split('T')[0]}.csv`;
  link.style.display = 'none';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const shareCoursePerformanceSnapshot = async (dataset: CoursePerformance[]) => {
  if (!dataset.length) {
    showAlert('Sin datos disponibles para compartir.');
    return;
  }

  const totals = computeCoursePerformanceTotals(dataset);
  const message = [
    'Resumen de progreso Enforcer Academy',
    `Cursos activos: ${totals.totalCourses}`,
    `Estudiantes activos: ${totals.activeStudents}/${totals.totalStudents}`,
    `Progreso promedio: ${totals.averageProgress}%`,
    `Satisfacción promedio: ${totals.averageRating}★`
  ].join('\n');

  try {
    if (typeof navigator !== 'undefined' && navigator.share) {
      await navigator.share({
        title: 'Progreso académico',
        text: message,
      });
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(message);
      showAlert('Resumen copiado al portapapeles.');
      return;
    }
  } catch (error) {
    console.error('No fue posible compartir el resumen', error);
  }

  showAlert(message);
};
