import { timingSafeEqual } from 'node:crypto';

import Client from '@anthropic-ai/sdk';
import { Hono, type Context } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import type { z } from 'zod';

import { UnusableOutputError, type KitchenService } from './kitchenService.ts';
import { ImageRequest, RecipeRequest } from './schemas.ts';

export interface AppOptions {
  appToken?: string | undefined;
  /** IP başına dakikadaki istek. */
  perMinute?: number;
  clientIp?: (c: Context) => string;
}

function createLimiter(perMinute: number) {
  const hits = new Map<string, { start: number; count: number }>();
  return (key: string, now = Date.now()): boolean => {
    if (hits.size > 5000) for (const [k, v] of hits) if (now - v.start > 60_000) hits.delete(k);
    const h = hits.get(key);
    if (!h || now - h.start > 60_000) {
      hits.set(key, { start: now, count: 1 });
      return true;
    }
    return ++h.count <= perMinute;
  };
}

const sameToken = (a: string, b: string) => {
  const [x, y] = [Buffer.from(a), Buffer.from(b)];
  return x.length === y.length && timingSafeEqual(x, y);
};

export function createApp(kitchen: KitchenService, { appToken, perMinute = 20, clientIp = () => 'local' }: AppOptions = {}) {
  const app = new Hono();
  const allow = createLimiter(perMinute);

  app.get('/health', (c) => c.json({ ok: true }));

  app.use('*', bodyLimit({ maxSize: 9 * 1024 * 1024, onError: (c) => c.json({ error: 'too_large' }, 413) }));
  app.use('*', async (c, next) => {
    if (appToken && !sameToken(c.req.header('x-app-token') ?? '', appToken)) return c.json({ error: 'unauthorized' }, 401);
    if (!allow(clientIp(c))) return c.json({ error: 'rate_limited' }, 429);
    await next();
  });

  const route = <S extends z.ZodType>(path: string, schema: S, run: (input: z.infer<S>) => Promise<object>) =>
    app.post(path, async (c) => {
      const body = schema.safeParse(await c.req.json().catch(() => null));
      if (!body.success) return c.json({ error: 'bad_request' }, 400);
      return c.json(await run(body.data));
    });

  route('/vision/expiry', ImageRequest, kitchen.readExpiry);
  route('/vision/produce', ImageRequest, kitchen.identifyProduce);
  route('/recipes', RecipeRequest, kitchen.suggestRecipes);

  app.onError((e, c) => {
    // İstek gövdesi (fotoğraf, malzeme listesi) günlüğe yazılmaz.
    if (e instanceof UnusableOutputError) {
      console.error('Kullanılamayan servis çıktısı:', e.message);
      return c.json({ error: 'unusable_output' }, 502);
    }
    if (e instanceof Client.RateLimitError) return c.json({ error: 'rate_limited' }, 429);
    if (e instanceof Client.AuthenticationError) {
      console.error('API_KEY geçersiz ya da eksik.');
      return c.json({ error: 'server_config' }, 500);
    }
    if (e instanceof Client.APIError) {
      console.error('Servis hatası:', e.status, e.message);
      return c.json({ error: 'upstream' }, 502);
    }
    console.error('Beklenmeyen hata:', e);
    return c.json({ error: 'internal' }, 500);
  });

  return app;
}
