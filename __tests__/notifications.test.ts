import * as Notifications from 'expo-notifications';

import { syncExpiryNotifications } from '../src/services/notifications/expiryNotificationService';
import { MAX_PENDING, planNotifications } from '../src/services/notifications/notificationPlan';
import { memoryDb, newProduct, product } from './helpers';
import { createProductRepository } from '../src/data/repositories/productRepository';

jest.mock('expo-notifications', () => {
  const store = new Map<string, any>();
  return {
    store,
    AndroidImportance: { DEFAULT: 3 },
    SchedulableTriggerInputTypes: { DATE: 'date' },
    setNotificationChannelAsync: jest.fn(async () => null),
    getPermissionsAsync: jest.fn(async () => ({ granted: true, canAskAgain: true })),
    requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
    getAllScheduledNotificationsAsync: jest.fn(async () => [...store.values()]),
    scheduleNotificationAsync: jest.fn(async (r: any) => void store.set(r.identifier, r)),
    cancelScheduledNotificationAsync: jest.fn(async (id: string) => void store.delete(id)),
  };
});
const store = (Notifications as unknown as { store: Map<string, unknown> }).store;

const at = (h: number) => {
  const d = new Date();
  d.setHours(h, 0, 0, 0);
  return d.getTime();
};

test('plan: d3/d1/d0 saat 09:00, geçmiş olanlar atlanır', () => {
  expect(planNotifications([product('Süt', 5)], at(12)).map((n) => n.kind)).toEqual(['d3', 'd1', 'd0']);
  expect(planNotifications([product('Süt', 1)], at(12)).map((n) => n.kind)).toEqual(['d0']);
  expect(planNotifications([product('Süt', 0)], at(8)).map((n) => n.identifier)).toEqual(['Süt:d0']);
  expect(planNotifications([product('Süt', -1)], at(8))).toEqual([]);
  expect(new Date(planNotifications([product('Süt', 5)], at(12))[0]!.fireAt).getHours()).toBe(9);
  const many = Array.from({ length: 40 }, (_, i) => product('Süt', i + 5, `p${i}`));
  expect(planNotifications(many, at(12))).toHaveLength(MAX_PENDING);
});

test('eşitleme: tüketilen ürünün bildirimi iptal, değişmeyen yeniden kurulmaz', async () => {
  const db = memoryDb();
  let n = 0;
  const repo = createProductRepository(async () => db, () => `p${++n}`);
  const a = await repo.add(newProduct('Süt', 10));
  await repo.add(newProduct('Nane', 10));
  const sync = async () => syncExpiryNotifications(async () => db, await repo.listActive());
  await sync();
  expect(store.size).toBe(6);
  (Notifications.scheduleNotificationAsync as jest.Mock).mockClear();

  await repo.setStatus(a.id, 'consumed');
  await sync();
  expect([...store.keys()].sort()).toEqual(['p2:d0', 'p2:d1', 'p2:d3']);
  expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
  expect(await db.getAllAsync('SELECT * FROM product_notifications', [])).toHaveLength(3);

  await repo.update('p2', newProduct('Nane', 20));
  await sync();
  expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(3);
});
