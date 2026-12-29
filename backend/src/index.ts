import { serve } from '@hono/node-server';
import { getConnInfo } from '@hono/node-server/conninfo';

import { createKitchenService } from './kitchenService.ts';
import { createApp } from './app.ts';

if (!process.env.API_KEY) console.warn('Uyarı: API_KEY boş. Tarih okuma, ürün tanıma ve çevrimiçi tarifler çalışmaz (backend/.env).');

const app = createApp(createKitchenService(), {
  appToken: process.env.APP_TOKEN || undefined,
  clientIp: (c) => getConnInfo(c).remote.address ?? 'unknown',
});
const port = Number(process.env.PORT || 8787);
// 0.0.0.0: aynı Wi-Fi'daki telefon erişebilsin.
serve({ fetch: app.fetch, port, hostname: '0.0.0.0' }, () => console.log(`Piksel Mutfak backend: http://localhost:${port}`));
