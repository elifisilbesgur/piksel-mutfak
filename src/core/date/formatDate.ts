import type { LocalDate } from './localDate';

const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

/** '2027-05-12' → '12.05.2027' */
export const formatNumeric = (d: LocalDate): string => d.split('-').reverse().join('.');

/** '2027-05-12' → '12 May 2027' */
export function formatShort(d: LocalDate): string {
  const [y, m, day] = d.split('-').map(Number) as [number, number, number];
  return `${day} ${MONTHS[m - 1]} ${y}`;
}

export function describeDaysLeft(days: number): string {
  if (days < -1) return `${-days} gün geçti`;
  if (days === -1) return 'Dün geçti';
  if (days === 0) return 'Bugün son gün';
  if (days === 1) return 'Yarın son gün';
  return `${days} gün kaldı`;
}
