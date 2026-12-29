import type { Product } from '../../data/models/product';
import { daysLeft } from '../../data/models/product';
import { ApiError } from '../api/apiClient';
import { pickFallbackRecipes } from './fallbackRecipes';
import { cookable, parseRecipes, type Recipe } from './recipe';
import { fridgeFingerprint, type RecipeCache } from './recipeCache';

export interface RecipeResult {
  recipes: Recipe[];
  source: 'online' | 'cache' | 'fallback';
  /** source 'fallback' iken nedeni. */
  notice: string | null;
}

export interface RecipeDeps {
  cache: RecipeCache;
  hash: (text: string) => Promise<string>;
  post: (path: string, body: unknown, timeoutMs: number) => Promise<unknown>;
}

const TIMEOUT_MS = 90_000;
const MAX_INGREDIENTS = 40;

export interface RecipeService {
  /** force: önbelleği atla (kullanıcı "Yenile" dedi). */
  getRecipes(products: readonly Product[], options?: { force?: boolean }): Promise<RecipeResult>;
}

export function createRecipeService({ cache, hash, post }: RecipeDeps): RecipeService {
  return {
    async getRecipes(products, { force = false } = {}) {
      const usable = cookable(products);
      if (usable.length === 0) return { recipes: [], source: 'fallback', notice: null };

      const key = await hash(fridgeFingerprint(usable));
      if (!force) {
        const hit = await cache.get(key);
        if (hit) return { recipes: hit, source: 'cache', notice: null };
      }

      let recipes: Recipe[];
      try {
        const data = await post(
          '/recipes',
          {
            ingredients: usable.slice(0, MAX_INGREDIENTS).map((p) => ({
              name: p.name,
              daysLeft: daysLeft(p),
              amount: p.quantity ? `${p.quantity} ${p.unit ?? 'adet'}` : null,
            })),
          },
          TIMEOUT_MS,
        );
        const parsed = parseRecipes(data);
        if (!parsed) throw new ApiError('unusable', 'Tarif yanıtı okunamadı.');
        recipes = parsed;
      } catch (e) {
        return {
          recipes: pickFallbackRecipes(usable),
          source: 'fallback',
          notice: e instanceof ApiError ? e.message : 'Tarif servisi şu an kullanılamıyor.',
        };
      }
      await cache.put(key, recipes);
      return { recipes, source: 'online', notice: null };
    },
  };
}
