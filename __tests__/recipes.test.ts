import { catalog } from '../src/domain/catalog/ingredientCatalog';
import { ApiError } from '../src/services/api/apiClient';
import { fallbackRecipes, pickFallbackRecipes } from '../src/services/recipes/fallbackRecipes';
import { parseRecipes } from '../src/services/recipes/recipe';
import { createRecipeCache, fridgeFingerprint } from '../src/services/recipes/recipeCache';
import { createRecipeService } from '../src/services/recipes/recipeService';
import { memoryDb, product } from './helpers';

const reply = { recipes: [{ title: 'Menemen', summary: 's', minutes: 20, servings: 2, usedIngredients: ['Domates'], missingIngredients: [], steps: ['Pişir'] }] };
const fridge = [product('Domates', 2), product('Yumurta', 9)];

function setup(post: jest.Mock) {
  const db = memoryDb();
  return createRecipeService({ cache: createRecipeCache(async () => db), hash: async (t) => t, post });
}

test('buzdolabı değişmedikçe tek istek; değişince ve yenileyince yeni istek', async () => {
  const post = jest.fn(async () => reply);
  const s = setup(post);
  expect((await s.getRecipes(fridge)).source).toBe('online');
  expect((await s.getRecipes([...fridge].reverse())).source).toBe('cache');
  expect(post).toHaveBeenCalledTimes(1);
  await s.getRecipes([...fridge, product('Nane', 3)]);
  expect(post).toHaveBeenCalledTimes(2);
  expect((await s.getRecipes(fridge, { force: true })).source).toBe('online');
  expect(post).toHaveBeenCalledTimes(3);
});

test('hata ve bozuk yanıtta yerel tarifler; hata önbelleğe yazılmaz', async () => {
  const post = jest.fn().mockRejectedValueOnce(new ApiError('network', 'Sunucuya ulaşılamadı.')).mockResolvedValueOnce({ recipes: [{}] }).mockResolvedValue(reply);
  const s = setup(post);
  const down = await s.getRecipes(fridge);
  expect(down).toMatchObject({ source: 'fallback', notice: 'Sunucuya ulaşılamadı.' });
  expect(down.recipes[0]!.id).toBe('menemen');
  expect((await s.getRecipes(fridge)).source).toBe('fallback');
  expect((await s.getRecipes(fridge)).source).toBe('online');
});

test('tarihi geçmiş ürün gönderilmez, boş dolapta istek yok', async () => {
  const post = jest.fn(async (_p: string, _b: unknown) => reply);
  const s = setup(post as jest.Mock);
  expect((await s.getRecipes([product('Süt', -1)])).recipes).toEqual([]);
  expect(post).not.toHaveBeenCalled();
  await s.getRecipes([product('Süt', -1), product('Nane', 0)]);
  expect(post.mock.calls[0]![1]).toEqual({ ingredients: [{ name: 'Nane', daysLeft: 0, amount: null }] });
});

test('yerel tarifler katalogla tutarlı ve şemaya uygun', () => {
  const ids = new Set(catalog.ingredients.map((i) => i.id));
  for (const r of fallbackRecipes) for (const id of r.ingredients.flat()) expect([r.id, id, ids.has(id)]).toEqual([r.id, id, true]);
  expect(parseRecipes(pickFallbackRecipes(fridge, new Date(), 99))).toHaveLength(fallbackRecipes.length);
  expect(fridgeFingerprint(fridge)).toBe(fridgeFingerprint([...fridge].reverse()));
});
