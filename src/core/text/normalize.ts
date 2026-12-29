/**
 * Ürün adını eşleştirme biçimine getirir: ASCII, küçük harf, tek boşluk.
 * "Pınar Süt %3 Yağlı 1 L" → "sut yagli"
 */
const TR: Readonly<Record<string, string>> = {
  ı: 'i', İ: 'i', I: 'i', ş: 's', Ş: 's', ğ: 'g', Ğ: 'g', ü: 'u', Ü: 'u', ö: 'o', Ö: 'o', ç: 'c', Ç: 'c',
};

/** Yalnızca adın başındaysa ve arkasında başka kelime varsa atılır ("eti burçak" → "burcak", "dana eti" kalır). */
const BRANDS: ReadonlySet<string> = new Set([
  'pinar', 'sutas', 'icim', 'sek', 'torku', 'ulker', 'eti', 'migros', 'tat', 'tamek', 'tukas', 'dimes', 'cappy',
  'banvit', 'namet', 'superfresh', 'dardanel', 'filiz', 'barilla', 'knorr', 'calve', 'heinz', 'komili', 'yudum',
  'dost', 'danone', 'activia', 'dogus', 'caykur', 'lipton', 'reis', 'yayla', 'duru', 'bahcivan', 'muratbey',
]);

const UNIT = '(?:kg|kilo|gr|g|gram|mg|ml|cl|lt|l|litre|adet|ad|paket|pk|li|lu)';
const AMOUNT = new RegExp(`(?:\\d+\\s*x\\s*)?\\d+(?:[.,]\\d+)?\\s*${UNIT}?(?![a-z0-9])`, 'g');

/** Türkçe karakterleri sadeleştirir; miktar/marka temizlemez. */
export function foldTurkish(s: string): string {
  return s
    .replace(/[ıİIşŞğĞüÜöÖçÇ]/g, (ch) => TR[ch] ?? ch)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function normalizeName(raw: string): string {
  const base = foldTurkish(raw).replace(/['’`]/g, '');
  const words = base
    .replace(/%\s*\d+(?:[.,]\d+)?/g, ' ')
    .replace(AMOUNT, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
  while (words.length > 1 && BRANDS.has(words[0]!)) words.shift();
  // Ad yalnızca rakam/sembolse boş dönmek yerine sade halini koru.
  return words.join(' ') || base.replace(/[^a-z0-9]+/g, ' ').trim();
}

const SUFFIXES = ['lari', 'leri', 'lar', 'ler', 'si', 'su', 'i', 'u'];
const SOFTENED: Readonly<Record<string, string>> = { g: 'k', b: 'p', d: 't' };

/** Kelimenin kendisi + olası ek almamış kökleri ("kabagi" → kabagi, kabag, kabak). Kök en az 3 harf. */
export function stemCandidates(word: string): string[] {
  const out = [word];
  for (const suffix of SUFFIXES) {
    if (!word.endsWith(suffix) || word.length - suffix.length < 3) continue;
    const stem = word.slice(0, -suffix.length);
    out.push(stem);
    const hard = SOFTENED[stem.at(-1)!];
    if (hard) out.push(stem.slice(0, -1) + hard);
  }
  return out;
}
