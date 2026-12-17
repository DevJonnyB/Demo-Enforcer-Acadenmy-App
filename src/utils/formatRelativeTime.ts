const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export const formatRelativeTime = (timestamp: string | number | Date) => {
  const value = typeof timestamp === 'number' ? timestamp : new Date(timestamp).getTime();
  if (!Number.isFinite(value)) {
    return 'Hace un momento';
  }

  const diff = Date.now() - value;
  if (diff < MINUTE) {
    return 'Hace un momento';
  }
  if (diff < HOUR) {
    const minutes = Math.floor(diff / MINUTE);
    return `Hace ${minutes} min`;
  }
  if (diff < DAY) {
    const hours = Math.floor(diff / HOUR);
    return `Hace ${hours} h`;
  }
  const days = Math.floor(diff / DAY);
  return `Hace ${days} d`;
};
