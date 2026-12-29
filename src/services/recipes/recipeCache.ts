import type { SqlExecutor } from '../../data/db/sqlExecutor';
import type { Product } from '../../data/models/product';
import { parseRecipes, type Recipe } from './recipe';

const KEEP = 10;

/** Aynı buzdolabı içeriği → aynı metin (ekleme sırasından bağımsız). */
export const fridgeFingerprint = (products: readonly Product[]): string =>
  products
    .map((p) => `${p.normalizedName}|${p.expiryDate}|${p.quantity ?? ''}|${p.unit ?? ''}`)
    .sort()
    .join('\n');

export interface RecipeCache {
  get(key: string): Promise<Recipe[] | null>;
  put(key: string, recipes: Recipe[]): Promise<void>;
}

export function createRecipeCache(getDb: () => Promise<SqlExecutor>, now: () => number = Date.now): RecipeCache {
  return {
    async get(key) {
      const row = await (await getDb()).getFirstAsync<{ payload: string }>('SELECT payload FROM recipe_cache WHERE cache_key = ?', [key]);
      if (!row) return null;
      try {
        return parseRecipes(JSON.parse(row.payload));
      } catch {
        return null;
      }
    },
    async put(key, recipes) {
      const db = await getDb();
      await db.runAsync('INSERT OR REPLACE INTO recipe_cache (cache_key, payload, created_at) VALUES (?, ?, ?)', [key, JSON.stringify(recipes), now()]);
      await db.runAsync(
        'DELETE FROM recipe_cache WHERE cache_key NOT IN (SELECT cache_key FROM recipe_cache ORDER BY created_at DESC LIMIT ?)',
        [KEEP],
      );
    },
  };
}
