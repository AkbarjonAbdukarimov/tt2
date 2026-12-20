const moneyFmt = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** Суммы хранятся в копейках, чтобы не терять точность на float. */
export function formatMoney(kopecks) {
  if (kopecks == null) return '—';
  return moneyFmt.format(kopecks / 100);
}

const qtyFmt = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 3 });
export const formatQty = (q) => qtyFmt.format(q);

const dateTimeFmt = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Moscow',
});
const dateFmt = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
  timeZone: 'Europe/Moscow',
});

export const formatDateTime = (iso) => (iso ? dateTimeFmt.format(new Date(iso)) : '');
export const formatDate = (iso) => (iso ? dateFmt.format(new Date(iso)) : '');

/** 1 позиция, 2 позиции, 5 позиций */
export function plural(n, [one, few, many]) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}
