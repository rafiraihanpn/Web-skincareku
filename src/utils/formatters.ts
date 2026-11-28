/**
 * Currency & Date formatting utilities
 */

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatRupiah = (amount: number): string => {
  return formatCurrency(amount);
};

export const formatDateID = (date: Date): string => {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
};

export const getLocalDateString = (d: Date = new Date()): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getTxDateString = (tx: any): string => {
  if (tx.date) return tx.date;
  if (tx.id && /^\d{13}$/.test(tx.id)) {
    const d = new Date(parseInt(tx.id));
    return getLocalDateString(d);
  }
  return getLocalDateString();
};
