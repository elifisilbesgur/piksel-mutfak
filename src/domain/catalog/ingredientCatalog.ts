/**
 * `assets/data/ingredient_catalog.json` sözleşmesinin tipleri + yükleme/doğrulama.
 * Eşleştirme mantığı: `iconResolver.ts`.
 */
import raw from '../../../assets/data/ingredient_catalog.json';

export interface CatalogCategory {
  label: string;
  fallbackIcon: string;
  defaultShelfLifeDays: number;
  accent: string; // '#RRGGBB'
  /** Sözlükte olmayan ürünlerde kategori tahmini için ipucu kelimeler (normalize). */
  hintKeywords: string[];
}

export interface CatalogIngredient {
  id: string;
  label: string;
  category: string;
  icon: string;
  /** Normalize edilmiş (ASCII, küçük harf) anahtar kelimeler; çok kelimeli olabilir. */
  keywords: string[];
  /** Buzdolabında tahmini raf ömrü (gün). Yoksa kategori varsayılanı. */
  shelfLifeDays?: number;
  /** Opsiyonel: cihaz-üstü görüntü etiketleyici (dev build) için İngilizce etiketler. */
  visionLabels?: string[];
}

export interface IngredientCatalog {
  version: number;
  iconSize: number;
  defaultCategory: string;
  categories: Record<string, CatalogCategory>;
  ingredients: CatalogIngredient[];
}

const NORMALIZED = /^[a-z0-9 ]+$/;

/** Veri hatalarını erken yakalar. Hata listesi boşsa katalog geçerlidir. */
export function validateCatalog(c: IngredientCatalog): string[] {
  const errors: string[] = [];
  if (!c.categories[c.defaultCategory]) errors.push(`defaultCategory tanımsız: ${c.defaultCategory}`);

  const ids = new Set<string>();
  const kwOwner = new Map<string, string>();
  for (const i of c.ingredients) {
    if (ids.has(i.id)) errors.push(`Tekrarlı id: ${i.id}`);
    ids.add(i.id);
    if (!c.categories[i.category]) errors.push(`${i.id}: bilinmeyen kategori ${i.category}`);
    for (const k of i.keywords) {
      if (!NORMALIZED.test(k)) errors.push(`${i.id}: normalize olmayan keyword "${k}"`);
      const prev = kwOwner.get(k);
      if (prev) errors.push(`"${k}" hem ${prev} hem ${i.id} içinde`);
      kwOwner.set(k, i.id);
    }
  }
  for (const [key, cat] of Object.entries(c.categories)) {
    for (const k of cat.hintKeywords) {
      if (!NORMALIZED.test(k)) errors.push(`${key}: normalize olmayan hint "${k}"`);
    }
  }
  return errors;
}

export const catalog: IngredientCatalog = raw as IngredientCatalog;

if (__DEV__) {
  const errors = validateCatalog(catalog);
  if (errors.length) throw new Error(`Katalog hatalı:\n${errors.join('\n')}`);
}

export const categoryOf = (key: string): CatalogCategory =>
  catalog.categories[key] ?? catalog.categories[catalog.defaultCategory]!;

export const shelfLifeFor = (i: CatalogIngredient): number =>
  i.shelfLifeDays ?? categoryOf(i.category).defaultShelfLifeDays;
