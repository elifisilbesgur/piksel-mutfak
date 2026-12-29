import { serve } from '@hono/node-server';
import { getConnInfo } from '@hono/node-server/conninfo';

import { createKitchenService } from './kitchenService.ts';
import { createApp } from './app.ts';
import { createQuota, DEFAULT_LIMITS } from './quota.ts';

if (!process.env.API_KEY) console.warn('Uyarı: API_KEY boş. Ürün tanıma ve çevrimiçi tarifler çalışmaz (backend/.env).');

function limit(name: string, fallback: number): number {
  const raw = process.env[name]?.trim();
  if (!raw) return fallback;
  if (!/^\d+$/.test(raw)) throw new Error(`${name} sıfır ya da pozitif tam sayı olmalı: ${raw}`);
  return Number(raw);
}
const { photo, recipe } = DEFAULT_LIMITS;
const quota = createQuota(
  {
    photo: { perUser: limit('DAILY_PHOTOS', photo.perUser), total: limit('DAILY_PHOTOS_TOTAL', photo.total) },
    recipe: { perUser: limit('DAILY_RECIPES', recipe.perUser), total: limit('DAILY_RECIPES_TOTAL', recipe.total) },
  },
  process.env.USAGE_DB || 'usage.db',
);

const app = createApp(createKitchenService(), {
  appToken: process.env.APP_TOKEN || undefined,
  clientIp: (c) => getConnInfo(c).remote.address ?? 'unknown',
  quota,
});
const port = Number(process.env.PORT || 8787);
// 0.0.0.0: aynı Wi-Fi'daki telefon erişebilsin.
serve({ fetch: app.fetch, port, hostname: '0.0.0.0' }, () => console.log(`Piksel Mutfak backend: http://localhost:${port}`));
