/**
 * Gün hassasiyetli yerel tarih: 'YYYY-MM-DD'.
 * Date nesnesi yerine string taşınır; saat dilimi/DST hatalarını kökten önler.
 */
export type LocalDate = string & { readonly __brand: 'LocalDate' };

const RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function toLocalDate(d: Date): LocalDate {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}` as LocalDate;
}

/** Geçersiz takvim günü (ör. 2026-02-30) için null döner. */
export function parseLocalDate(s: string): LocalDate | null {
  const m = RE.exec(s);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d
    ? (s as LocalDate)
    : null;
}

function toUtcDayNumber(s: LocalDate): number {
  const [y, m, d] = s.split('-').map(Number) as [number, number, number];
  return Date.UTC(y, m - 1, d) / 86_400_000;
}

/** b - a gün farkı. */
export function diffDays(a: LocalDate, b: LocalDate): number {
  return toUtcDayNumber(b) - toUtcDayNumber(a);
}

export function addDays(s: LocalDate, days: number): LocalDate {
  const [y, m, d] = s.split('-').map(Number) as [number, number, number];
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10) as LocalDate;
}

export const today = (now: Date = new Date()): LocalDate => toLocalDate(now);
