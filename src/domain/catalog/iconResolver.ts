/**
 * Ürün adı → katalog malzemesi / kategori / ikon.
 *
 * Sıra: sözlük → kategori ipucu → varsayılan kategori.
 * Eşleşme kelime sınırıyla yapılır ("bal", "balik" içinde eşleşmez).
 * Türkçede asıl ad sonda olduğu için önce en sonda biten, eşitlikte en uzun keyword kazanır:
 * "kırmızı biber turşusu" → turşu, "domates salçası" → salça, "taze soğan" → taze soğan.
 */
import { normalizeName, stemCandidates } from '../../core/text/normalize';
import { catalog, categoryOf, shelfLifeFor, type CatalogIngredient } from './ingredientCatalog';

export interface ResolvedIngredient {
  normalizedName: string;
  catalogId: string | null;
  /** Katalogdaki ad; eşleşme yoksa null. */
  label: string | null;
  category: string;
  iconKey: string;
  shelfLifeDays: number;
}

interface Entry<T> {
  words: string[];
  length: number;
  value: T;
}

const toEntry = <T>(keyword: string, value: T): Entry<T> => ({
  words: keyword.split(' '),
  length: keyword.length,
  value,
});

const ingredientEntries = catalog.ingredients.flatMap((i) => i.keywords.map((k) => toEntry(k, i)));
const hintEntries = Object.entries(catalog.categories).flatMap(([key, c]) => c.hintKeywords.map((k) => toEntry(k, key)));
const FROZEN = 'frozen';
const frozenHints = new Set(catalog.categories[FROZEN]?.hintKeywords ?? []);

function bestMatch<T>(tokens: string[][], entries: Entry<T>[]): T | null {
  let best: { end: number; length: number; value: T } | null = null;
  for (const e of entries) {
    for (let start = tokens.length - e.words.length; start >= 0; start--) {
      if (!e.words.every((w, i) => tokens[start + i]!.includes(w))) continue;
      const end = start + e.words.length;
      if (!best || end > best.end || (end === best.end && e.length > best.length)) best = { end, length: e.length, value: e.value };
      break;
    }
  }
  return best?.value ?? null;
}

export function resolveIngredient(rawName: string): ResolvedIngredient {
  const normalizedName = normalizeName(rawName);
  const words = normalizedName.split(' ').filter(Boolean);
  const tokens = words.map(stemCandidates);
  const ingredient = bestMatch(tokens, ingredientEntries);

  if (ingredient) {
    const own = fromIngredient(ingredient, normalizedName);
    // "dondurulmuş ıspanak": ikon ıspanak kalır, raf ömrü ve bölme buzluğa göre olur.
    if (ingredient.category !== FROZEN && words.some((w) => frozenHints.has(w)))
      return { ...own, category: FROZEN, shelfLifeDays: categoryOf(FROZEN).defaultShelfLifeDays };
    return own;
  }

  const category = bestMatch(tokens, hintEntries) ?? catalog.defaultCategory;
  const c = categoryOf(category);
  return {
    normalizedName,
    catalogId: null,
    label: null,
    category,
    iconKey: c.fallbackIcon,
    shelfLifeDays: c.defaultShelfLifeDays,
  };
}

export function fromIngredient(i: CatalogIngredient, normalizedName = normalizeName(i.label)): ResolvedIngredient {
  return {
    normalizedName,
    catalogId: i.id,
    label: i.label,
    category: i.category,
    iconKey: i.icon,
    shelfLifeDays: shelfLifeFor(i),
  };
}

/** Yazarken öneri: önce başından eşleşenler, sonra kelime başı eşleşenler. */
export function suggestIngredients(query: string, limit = 8): CatalogIngredient[] {
  const q = normalizeName(query);
  if (!q) return [];
  const scored: { i: CatalogIngredient; score: number }[] = [];
  for (const i of catalog.ingredients) {
    const names = [normalizeName(i.label), ...i.keywords];
    const score = names[0]!.startsWith(q) ? 0 : names.some((n) => n.startsWith(q)) ? 1 : names.some((n) => n.includes(` ${q}`)) ? 2 : -1;
    if (score >= 0) scored.push({ i, score });
  }
  return scored
    .sort((a, b) => a.score - b.score || a.i.label.length - b.i.label.length)
    .slice(0, limit)
    .map((s) => s.i);
}
