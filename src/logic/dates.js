export const TZ = 'America/Bahia';

// Data local (YYYY-MM-DD) no fuso informado. America/Bahia não tem horário de verão desde 2012 (UTC−3).
export function localDate(d = new Date(), tz = TZ) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

function parts(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) throw new Error(`Data inválida: ${iso}`);
  return iso.split('-').map(Number);
}

export function addDays(iso, n) {
  const [y, m, d] = parts(iso);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

// b − a, em dias de calendário
export function diffDays(a, b) {
  const [y1, m1, d1] = parts(a);
  const [y2, m2, d2] = parts(b);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
export function weekday(iso) {
  const [y, m, d] = parts(iso);
  return DIAS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

export function fmtDate(iso, { withWeekday = false } = {}) {
  const [y, m, d] = parts(iso);
  const s = `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
  return withWeekday ? `${weekday(iso)}, ${s}` : s;
}

export function relativeLabel(iso, today) {
  const n = diffDays(today, iso);
  if (n === 0) return 'hoje';
  if (n === 1) return 'amanhã';
  if (n === -1) return 'ontem';
  if (n > 1) return `em ${n} dias`;
  return `há ${-n} dias`;
}
