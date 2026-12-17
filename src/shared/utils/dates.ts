// src/shared/utils/dates.ts
export const formatDate = (date: string | Date, locale: string = 'es-MX'): string => {
  try {
    return new Date(date).toLocaleDateString(locale);
  } catch {
    return 'Fecha inválida';
  }
};

export const formatDateTime = (date: string | Date, locale: string = 'es-MX'): string => {
  try {
    return new Date(date).toLocaleString(locale);
  } catch {
    return 'Fecha inválida';
  }
};

export const getDaysDiff = (date1: string | Date, date2: string | Date): number => {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diff = d2.getTime() - d1.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};
