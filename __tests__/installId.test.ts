import { createInstallId } from '../src/data/installId';
import { ApiError, postJson } from '../src/services/api/apiClient';
import { memoryDb } from './helpers';

test('kurulum kimliği bir kez üretilir ve kalıcıdır', async () => {
  const db = memoryDb();
  let n = 0;
  const make = () => createInstallId(async () => db, () => `id-${++n}`);
  expect(await make()()).toBe('id-1');
  expect(await make()()).toBe('id-1');
});

test('istek kimlikle gider, dolan hak anlaşılır mesaja çevrilir', async () => {
  process.env.EXPO_PUBLIC_API_URL = 'http://test';
  const reply = (error: string) => ({ status: 429, ok: false, json: async () => ({ error }) });
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(reply('daily_photo_limit') as Response).mockResolvedValueOnce(reply('rate_limited') as Response);
  const send = () => postJson('/vision/produce', {}, 1000, 'id-1').catch((e: unknown) => e as ApiError);
  expect(await send()).toMatchObject({ kind: 'limit', message: expect.stringContaining('fotoğraf hakkın doldu') });
  expect(await send()).toMatchObject({ kind: 'busy' });
  expect(fetchMock.mock.calls[0]![1]!.headers).toMatchObject({ 'x-user-id': 'id-1' });
});
