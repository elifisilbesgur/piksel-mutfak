import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { test } from 'node:test';

import Client from '@anthropic-ai/sdk';

import { createKitchenService, UnusableOutputError, type KitchenService } from '../src/kitchenService.ts';
import { createApp } from '../src/app.ts';

const recipe = { title: 'Menemen', summary: 'Hızlı.', minutes: 20, servings: 2, usedIngredients: ['Domates'], missingIngredients: [], steps: ['Pişir.'] };
const kitchen: KitchenService = {
  readExpiry: async () => ({ rawText: 'SKT 12.05.2027', expiryDate: '2027-05-12', productName: null }),
  identifyProduce: async () => ({ names: ['Maydanoz'] }),
  suggestRecipes: async () => ({ recipes: [recipe] }),
};
const post = (app: ReturnType<typeof createApp>, path: string, body: unknown, headers = {}) =>
  app.request(path, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });
const image = { base64: 'aGVsbG8=', mediaType: 'image/jpeg' };
const ingredients = [{ name: 'Domates', daysLeft: 1, amount: null }];

test('uçlar geçerli istekte yanıt verir', async () => {
  const app = createApp(kitchen);
  assert.equal(((await (await post(app, '/vision/expiry', image)).json()) as { expiryDate: string }).expiryDate, '2027-05-12');
  assert.deepEqual(await (await post(app, '/vision/produce', image)).json(), { names: ['Maydanoz'] });
  assert.equal((await post(app, '/recipes', { ingredients })).status, 200);
});

test('bozuk istek 400, token yoksa 401, sınır aşılınca 429', async () => {
  assert.equal((await post(createApp(kitchen), '/recipes', { ingredients: [] })).status, 400);
  assert.equal((await post(createApp(kitchen), '/vision/expiry', { base64: 'x y', mediaType: 'image/jpeg' })).status, 400);
  const locked = createApp(kitchen, { appToken: 'gizli' });
  assert.equal((await post(locked, '/recipes', { ingredients })).status, 401);
  assert.equal((await post(locked, '/recipes', { ingredients }, { 'x-app-token': 'gizli' })).status, 200);
  const limited = createApp(kitchen, { perMinute: 1 });
  await post(limited, '/recipes', { ingredients });
  assert.equal((await post(limited, '/recipes', { ingredients })).status, 429);
});

test('kullanılamayan servis çıktısı 502', async () => {
  const app = createApp({ ...kitchen, suggestRecipes: () => Promise.reject(new UnusableOutputError('refusal')) });
  assert.equal((await post(app, '/recipes', { ingredients })).status, 502);
});

/** Gerçek SDK'yı sahte bir HTTP sunucusuna bağlar: istek biçimi ve yanıt ayrıştırma denenir. */
async function withFakeApi(reply: object, run: (client: Client, seen: Record<string, any>[]) => Promise<void>) {
  const seen: Record<string, any>[] = [];
  const server = createServer(async (req, res) => {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    seen.push(JSON.parse(raw));
    res.setHeader('content-type', 'application/json').end(JSON.stringify(reply));
  }).listen(0);
  try {
    await run(new Client({ apiKey: 'test', baseURL: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, maxRetries: 0 }), seen);
  } finally {
    server.close();
  }
}
const message = (text: string, stop_reason: string) => ({
  id: 'msg_1', type: 'message', role: 'assistant', model: 'm', stop_reason, stop_sequence: null,
  content: [{ type: 'text', text }], usage: { input_tokens: 1, output_tokens: 1 },
});

test('SDK isteği şema ve görselle gider, yanıt ayrıştırılır', () =>
  withFakeApi(message(JSON.stringify({ names: ['Maydanoz'] }), 'end_turn'), async (client, seen) => {
    assert.deepEqual(await createKitchenService(client).identifyProduce({ base64: 'aGVsbG8=', mediaType: 'image/jpeg' }), { names: ['Maydanoz'] });
    assert.equal(seen[0]!.output_config.format.type, 'json_schema');
    assert.equal(seen[0]!.messages[0].content[0].source.data, 'aGVsbG8=');
  }));

test('kesilen yanıt UnusableOutputError olur', () =>
  withFakeApi(message('{"recipes":[{"title":"Men', 'max_tokens'), async (client) => {
    await assert.rejects(createKitchenService(client).suggestRecipes({ ingredients }), UnusableOutputError);
  }));
