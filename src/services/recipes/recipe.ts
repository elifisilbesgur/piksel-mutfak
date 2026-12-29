import type { Product } from '../../data/models/product';
import { daysLeft } from '../../data/models/product';
import { isRecord } from '../api/apiClient';

export interface Recipe {
  id: string;
  title: string;
  summary: string;
  minutes: number;
  servings: number;
  /** Buzdolabında olan malzemeler. */
  usedIngredients: string[];
  missingIngredients: string[];
  steps: string[];
}

/** Tarihi geçmiş ürün tarife girmez; tarihi yaklaşan önce gelir (repository sırası). */
export const cookable = (products: readonly Product[], now = new Date()): Product[] => products.filter((p) => daysLeft(p, now) >= 0);

const strings = (v: unknown): string[] | null => (Array.isArray(v) && v.every((s) => typeof s === 'string') ? (v as string[]) : null);
const positive = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.round(v) : null);

/** Sunucu yanıtı / önbellek kaydı şemaya uymuyorsa null. */
export function parseRecipes(data: unknown): Recipe[] | null {
  const list = isRecord(data) ? data.recipes : data;
  if (!Array.isArray(list) || list.length === 0) return null;
  const out: Recipe[] = [];
  for (const [i, r] of list.entries()) {
    if (!isRecord(r) || typeof r.title !== 'string' || typeof r.summary !== 'string') return null;
    const used = strings(r.usedIngredients);
    const missing = strings(r.missingIngredients);
    const steps = strings(r.steps);
    const minutes = positive(r.minutes);
    const servings = positive(r.servings);
    if (!used || !missing || !steps?.length || !minutes || !servings) return null;
    out.push({
      id: typeof r.id === 'string' ? r.id : `online-${i}`,
      title: r.title,
      summary: r.summary,
      minutes,
      servings,
      usedIngredients: used,
      missingIngredients: missing,
      steps,
    });
  }
  return out;
}
