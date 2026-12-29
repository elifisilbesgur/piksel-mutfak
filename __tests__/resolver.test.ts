import { normalizeName } from '../src/core/text/normalize';
import { catalog, validateCatalog } from '../src/domain/catalog/ingredientCatalog';
import { resolveIngredient, suggestIngredients } from '../src/domain/catalog/iconResolver';
import { iconRegistry } from '../src/ui/pixel/iconRegistry';

test('normalize: Türkçe karakter, miktar, marka', () => {
  expect(normalizeName('ISPANAK')).toBe('ispanak');
  expect(normalizeName('İçim Süt 1 L')).toBe('sut');
  expect(normalizeName('Pınar Yoğurt 1,5kg')).toBe('yogurt');
  expect(normalizeName("Yumurta 10'lu")).toBe('yumurta');
  expect(normalizeName('Maden suyu 6 x 200 ml')).toBe('maden suyu');
  expect(normalizeName('Dana Eti')).toBe('dana eti');
  expect(normalizeName('7')).toBe('7');
});

test.each([
  ['Domates', 'tomato'],
  ['salkım domatesler', 'tomato'],
  ['Domates Salçası', 'tomato_paste'],
  ['Kırmızı biber turşusu', 'pickle'],
  ['Taze Soğan', 'spring_onion'],
  ['Kuru soğan', 'onion'],
  ['Sakız kabağı', 'zucchini'],
  ['bal kabağı', 'pumpkin'],
  ['Çam balı', 'honey'],
  ['Balık', 'fish'],
  ['Hindistan cevizi', 'coconut'],
  ['Hindi', 'turkey'],
  ['Vişne suyu', 'juice'],
  ['Tavuk suyu', 'broth'],
  ['Maden suyu', 'mineral_water'],
  ['Su', 'water'],
  ['Mısır unu', 'flour'],
  ['Ezine peyniri', 'white_cheese'],
  ['Yarım yağlı süt 1 lt', 'milk'],
  ['Süt yarım yağlı', 'milk'],
  ['Su böreği', 'borek'],
  ['Zeytinyağı', 'olive_oil'],
])('%s → %s', (name, id) => expect(resolveIngredient(name).catalogId).toBe(id));

test('sözlükte olmayan ürün kategori yedeğine düşer', () => {
  expect(resolveIngredient('Keçi kaymağı peynirimsi')).toMatchObject({ category: 'dairy' });
  expect(resolveIngredient('Acayip sos')).toMatchObject({ catalogId: null, category: 'jar_sauce', iconKey: 'cat_jar' });
  expect(resolveIngredient('Zımbırtı')).toMatchObject({ catalogId: null, category: 'packaged', iconKey: 'cat_packaged' });
  expect(resolveIngredient('')).toMatchObject({ category: 'packaged' });
});

test('dondurulmuş ürün buzluk raf ömrünü alır, ikonu korur', () => {
  expect(resolveIngredient('Dondurulmuş ıspanak')).toMatchObject({ iconKey: 'spinach', category: 'frozen', shelfLifeDays: 90 });
});

test('katalog geçerli, her ikon üretilmiş, her malzeme kendi adıyla bulunur', () => {
  expect(validateCatalog(catalog)).toEqual([]);
  expect(catalog.ingredients.length).toBeGreaterThanOrEqual(200);
  for (const i of catalog.ingredients) {
    expect(iconRegistry[i.icon]).toBeDefined();
    for (const k of i.keywords) expect([k, resolveIngredient(k).catalogId]).toEqual([k, i.id]);
  }
  for (const c of Object.values(catalog.categories)) expect(iconRegistry[c.fallbackIcon]).toBeDefined();
});

test('öneriler', () => {
  expect(suggestIngredients('may').map((i) => i.id)).toContain('parsley');
  expect(suggestIngredients('Süt')[0]!.id).toBe('milk');
  expect(suggestIngredients('')).toEqual([]);
});
