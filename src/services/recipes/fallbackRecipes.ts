/** Bağlantı yokken yerel tarif listesinden buzdolabına en uygun olanları seçer. */
import raw from '../../../assets/data/fallback_recipes.json';
import type { Product } from '../../data/models/product';
import { daysLeft } from '../../data/models/product';
import { catalog } from '../../domain/catalog/ingredientCatalog';
import type { Recipe } from './recipe';

export interface FallbackRecipe {
  id: string;
  title: string;
  summary: string;
  minutes: number;
  servings: number;
  /** Katalog id'leri. Dizinin içindeki dizi = birbirinin yerine geçenler (ilki tercih edilir). */
  ingredients: (string | string[])[];
  /** Her evde olduğu varsayılan, eksik sayılmayan malzemeler. */
  pantry: string[];
  steps: string[];
}

export const fallbackRecipes = raw as FallbackRecipe[];
const labelOf = new Map(catalog.ingredients.map((i) => [i.id, i.label]));

export function pickFallbackRecipes(products: readonly Product[], now = new Date(), limit = 6): Recipe[] {
  const byId = new Map<string, Product>();
  for (const p of products) if (p.catalogId && !byId.has(p.catalogId)) byId.set(p.catalogId, p);

  return fallbackRecipes
    .map((r) => {
      const used: Product[] = [];
      const missing: string[] = [];
      for (const slot of r.ingredients) {
        const options = Array.isArray(slot) ? slot : [slot];
        const hit = options.map((o) => byId.get(o)).find(Boolean);
        if (hit) used.push(hit);
        else missing.push(labelOf.get(options[0]!) ?? options[0]!);
      }
      const urgency = used.reduce((s, p) => s + (daysLeft(p, now) <= 3 ? 1 : 0), 0);
      return { r, used, missing, score: used.length / r.ingredients.length + urgency * 0.5 };
    })
    .sort((a, b) => b.score - a.score || a.missing.length - b.missing.length)
    .slice(0, limit)
    .map(({ r, used, missing }) => ({
      id: r.id,
      title: r.title,
      summary: r.summary,
      minutes: r.minutes,
      servings: r.servings,
      usedIngredients: used.map((p) => p.name),
      missingIngredients: missing,
      steps: r.steps,
    }));
}
