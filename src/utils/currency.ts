export const parseCurrency = (value: string | number | null | undefined, fallback = 0): number => {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : fallback;
  }

  if (typeof value !== 'string') {
    return fallback;
  }

  const cleaned = value.replace(/[^0-9.,-]/g, '').replace(',', '.');
  const numeric = Number(cleaned);
  return Number.isFinite(numeric) ? numeric : fallback;
};

export const formatCurrency = (value: number, locale: string = 'es-MX', currency: string = 'MXN'): string => {
  const safeValue = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeValue);
};

export const applyDiscount = (price: number, discountPercent: number) => {
  const normalizedPrice = Number.isFinite(price) ? price : 0;
  const normalizedDiscount = Math.min(100, Math.max(0, discountPercent));
  const discountAmount = (normalizedPrice * normalizedDiscount) / 100;
  const finalPrice = Math.max(0, normalizedPrice - discountAmount);

  return {
    finalPrice,
    discountAmount,
    discountPercent: normalizedDiscount,
  };
};
