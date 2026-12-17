// src/shared/utils/palette.ts
export const PALETTE = {
  primary: '#E05A2A',
  gold: '#FFD700',
  amber: '#FFB200',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
};

export const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    activo: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    pendiente: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    completado: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    cancelado: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    emitido: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    validado: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    vencido: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  };

  return colors[status.toLowerCase()] || 'bg-gray-100 text-gray-800';
};
