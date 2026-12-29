/**
 * Yerel bildirimleri aktif ürünlerle eşitler. Tüketilen/silinen ürün planda olmadığı için
 * bildirimi aynı eşitlemede iptal edilir; tarihi ya da adı değişen yeniden kurulur.
 */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { SqlExecutor } from '../../data/db/sqlExecutor';
import type { Product } from '../../data/models/product';
import { planNotifications } from './notificationPlan';

const CHANNEL_ID = 'expiry';
const supported = Platform.OS === 'ios' || Platform.OS === 'android';

export function configureNotifications(): void {
  if (!supported) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

async function hasPermission(ask: boolean): Promise<boolean> {
  // Android 13+ izin penceresi için önce kanal gerekir.
  if (Platform.OS === 'android')
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Son kullanma hatırlatmaları',
      // eslint-disable-next-line import/namespace -- eklenti enum'u göremiyor, çalışma zamanında var
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  return ask && current.canAskAgain ? (await Notifications.requestPermissionsAsync()).granted : false;
}

async function sync(db: SqlExecutor, products: readonly Product[], ask: boolean): Promise<void> {
  if (!(await hasPermission(ask))) return;
  const plan = planNotifications(products, Date.now());
  const wanted = new Map(plan.map((n) => [n.identifier, n]));
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const upToDate = new Set<string>();
  for (const s of scheduled) {
    const w = wanted.get(s.identifier);
    if (w && s.content.body === w.body && s.content.data?.fireAt === w.fireAt) upToDate.add(s.identifier);
    else await Notifications.cancelScheduledNotificationAsync(s.identifier);
  }

  for (const n of plan) {
    if (upToDate.has(n.identifier)) continue;
    await Notifications.scheduleNotificationAsync({
      identifier: n.identifier,
      content: { title: n.title, body: n.body, data: { productId: n.productId, fireAt: n.fireAt } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: n.fireAt, channelId: CHANNEL_ID },
    });
  }

  await db.runAsync('DELETE FROM product_notifications', []);
  for (const n of plan)
    await db.runAsync('INSERT INTO product_notifications (identifier, product_id, kind, fire_at) VALUES (?, ?, ?, ?)', [
      n.identifier,
      n.productId,
      n.kind,
      n.fireAt,
    ]);
}

let queue: Promise<void> = Promise.resolve();

/** Çağrılar sıraya girer; art arda ekleme/silmede iki eşitleme birbirine karışmaz. */
export function syncExpiryNotifications(
  getDb: () => Promise<SqlExecutor>,
  products: readonly Product[],
  { askPermission = false }: { askPermission?: boolean } = {},
): Promise<void> {
  if (!supported) return Promise.resolve();
  queue = queue
    .then(async () => sync(await getDb(), products, askPermission))
    .catch((e) => console.warn('Bildirimler eşitlenemedi:', e));
  return queue;
}
