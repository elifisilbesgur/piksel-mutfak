/**
 * Etiketten okunan ham metinden son kullanma tarihini çıkarır ve doğrular.
 * Desteklenen: 12.05.2027 · 12/05/27 · 12 05 2027 · 2027-05-12 · 12 MAYIS 2027 · 12MAY27 · 05/2027 (ayın son günü) · 120527
 */
import { addDays, diffDays, parseLocalDate, today, type LocalDate } from '../../core/date/localDate';
import { foldTurkish } from '../../core/text/normalize';

const MONTHS: Readonly<Record<string, number>> = {
  oca: 1, jan: 1, sub: 2, feb: 2, mar: 3, nis: 4, apr: 4, may: 5, haz: 6, jun: 6, tem: 7, jul: 7,
  agu: 8, aug: 8, eyl: 9, sep: 9, eki: 10, oct: 10, kas: 11, nov: 11, ara: 12, dec: 12,
};
const MONTH_WORD =
  '(ocak|oca|january|jan|subat|sub|february|feb|mart|march|mar|nisan|nis|april|apr|mayis|may|haziran|haz|june|jun|temmuz|tem|july|jul|agustos|agu|august|aug|eylul|eyl|september|sept|sep|ekim|eki|october|oct|kasim|kas|november|nov|aralik|ara|december|dec)';

const EXPIRY_LABEL = /\b(skt|s\.k\.t|tett|t\.e\.t\.t|stt|son\s+(?:kullan\w*|tuketim)|tavsiye\s+edilen|exp\w*|best\s+before|bbe?|use\s+by)\b/g;
const PRODUCTION_LABEL = /\b(urt|uret\w*|u\.?t|imal\w*|mfg|mfd|prod\w*|pack\w*|paketleme)\b/g;

/** Makul aralık: 1 yıl önce … 10 yıl sonra. */
const PAST_LIMIT = -366;
const FUTURE_LIMIT = 3660;

export interface ExpiryCandidate {
  date: LocalDate;
  /** 'expiry': SKT/TETT etiketi yanında · 'production': üretim tarihi · 'unknown' */
  role: 'expiry' | 'production' | 'unknown';
}

const pad = (n: number) => String(n).padStart(2, '0');
const make = (y: number, m: number, d: number): LocalDate | null => parseLocalDate(`${y < 100 ? 2000 + y : y}-${pad(m)}-${pad(d)}`);
function endOfMonth(y: number, m: number): LocalDate | null {
  if (m < 1 || m > 12) return null;
  const year = y < 100 ? 2000 + y : y;
  const next = m === 12 ? make(year + 1, 1, 1) : make(year, m + 1, 1);
  return next && addDays(next, -1);
}

type Pattern = [RegExp, (m: RegExpExecArray) => LocalDate | null];
/** Sıra önemli: eşleşen parça metinden silinir, sonraki kalıp onu tekrar okumaz
 * (30.02.2027 geçersizse "02.2027" diye de okunmaz). */
const PATTERNS: Pattern[] = [
  // Ayraç iki yerde aynı olmalı: "01.12.2026 / 01.06.2027" iki ayrı tarihtir.
  [/\b(20\d{2})\s?([-./])\s?(\d{1,2})\s?\2\s?(\d{1,2})\b/g, (m) => make(+m[1]!, +m[3]!, +m[4]!)],
  [/\b(\d{1,2})\s?([-./])\s?(\d{1,2})\s?\2\s?(20\d{2}|\d{2})\b/g, (m) => make(+m[4]!, +m[3]!, +m[1]!)],
  [/\b(\d{1,2}) (\d{1,2}) (20\d{2}|\d{2})\b/g, (m) => make(+m[3]!, +m[2]!, +m[1]!)],
  [new RegExp(`(\\d{1,2})\\s*[-./]?\\s*${MONTH_WORD}\\s*[-./]?\\s*(20\\d{2}|\\d{2})\\b`, 'g'), (m) => make(+m[3]!, MONTHS[m[2]!.slice(0, 3)]!, +m[1]!)],
  [new RegExp(`\\b${MONTH_WORD}\\s*[-./]?\\s*(20\\d{2}|\\d{2})\\b`, 'g'), (m) => endOfMonth(+m[2]!, MONTHS[m[1]!.slice(0, 3)]!)],
  [/\b(\d{1,2})\s*[-./]\s*(20\d{2})\b/g, (m) => endOfMonth(+m[2]!, +m[1]!)],
  [/\b(\d{2})(\d{2})(20\d{2}|\d{2})\b/g, (m) => make(+m[3]!, +m[2]!, +m[1]!)],
];

function roleAt(text: string, index: number): ExpiryCandidate['role'] {
  const before = text.slice(Math.max(0, index - 60), index);
  const last = (re: RegExp) => Math.max(-1, ...[...before.matchAll(re)].map((m) => m.index));
  const e = last(EXPIRY_LABEL);
  const p = last(PRODUCTION_LABEL);
  return e < 0 && p < 0 ? 'unknown' : e > p ? 'expiry' : 'production';
}

export function isPlausibleExpiry(date: LocalDate, now: LocalDate = today()): boolean {
  const d = diffDays(now, date);
  return d >= PAST_LIMIT && d <= FUTURE_LIMIT;
}

/** En olası tarih önce. Boş dizi = tarih bulunamadı. */
export function parseExpiryDates(rawText: string, now: LocalDate = today()): ExpiryCandidate[] {
  const text = foldTurkish(rawText).replace(/\s+/g, ' ');
  let rest = text;
  const found = new Map<LocalDate, ExpiryCandidate['role']>();
  for (const [re, read] of PATTERNS) {
    rest = rest.replace(re, (...args) => {
      const groups = args.filter((a): a is string => typeof a === 'string').slice(0, -1);
      const index = args.find((a): a is number => typeof a === 'number')!;
      const date = read(groups as unknown as RegExpExecArray);
      const role = roleAt(text, index);
      if (date && isPlausibleExpiry(date, now) && (!found.has(date) || role === 'expiry')) found.set(date, role);
      return '#'.repeat(groups[0]!.length); // uzunluk korunur, indeksler kaymaz
    });
  }
  const rank = { expiry: 0, unknown: 1, production: 2 } as const;
  return [...found]
    .map(([date, role]) => ({ date, role }))
    .sort((a, b) => rank[a.role] - rank[b.role] || b.date.localeCompare(a.date));
}

/** Kullanıcının elle yazdığı GG.AA.YYYY biçimi. */
export function parseTypedDate(input: string): LocalDate | null {
  const m = /^\s*(\d{1,2})[./\- ](\d{1,2})[./\- ](\d{4}|\d{2})\s*$/.exec(input);
  return m ? make(+m[3]!, +m[2]!, +m[1]!) : null;
}
