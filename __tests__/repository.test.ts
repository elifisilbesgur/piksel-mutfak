import { createProductRepository } from '../src/data/repositories/productRepository';
import { memoryDb, newProduct } from './helpers';

test('ekle, sırala, düzelt, tüket, geri al', async () => {
  const db = memoryDb();
  let n = 0;
  const repo = createProductRepository(async () => db, () => `id${++n}`, () => 1000 + n);
  const milk = await repo.add(newProduct('Süt', 5));
  const parsley = await repo.add(newProduct('Maydanoz', 1));
  expect((await repo.listActive()).map((p) => p.name)).toEqual(['Maydanoz', 'Süt']);

  await repo.update(milk.id, newProduct('Yoğurt', 0));
  expect((await repo.listActive())[0]).toMatchObject({ id: milk.id, name: 'Yoğurt', iconKey: 'yogurt', createdAt: milk.createdAt });

  await repo.setStatus(parsley.id, 'consumed');
  expect((await repo.listActive()).map((p) => p.id)).toEqual([milk.id]);
  expect(await repo.getById(parsley.id)).toMatchObject({ status: 'consumed', statusChangedAt: expect.any(Number) });
  await repo.setStatus(parsley.id, 'active');
  expect(await repo.getById(parsley.id)).toMatchObject({ status: 'active', statusChangedAt: null });
  expect(await repo.getById('yok')).toBeNull();
});
