/** Hangi bildirimin ne zaman gideceğini hesaplayan saf mantık. */
import { addDays, type LocalDate } from '../../core/date/localDate';
import type { NotificationKind, Product } from '../../data/models/product';

export interface PlannedNotification {
  identifier: string;
  productId: string;
  kind: NotificationKind;
  fireAt: number; // UTC ms
  title: string;
  body: string;
}

const NOTIFY_HOUR = 9;
/** iOS en fazla 64 bekleyen bildirim tutar; en yakın olanlar planlanır, kalanı uygulama açıldıkça eklenir. */
export const MAX_PENDING = 60;

const KINDS: readonly { kind: NotificationKind; daysBefore: number; title: string; body: (name: string) => string }[] = [
  { kind: 'd3', daysBefore: 3, title: '3 gün kaldı', body: (n) => `${n} için son 3 gün. Bir tarife katmaya ne dersin?` },
  { kind: 'd1', daysBefore: 1, title: 'Yarın son gün', body: (n) => `${n} yarın son gününe giriyor.` },
  { kind: 'd0', daysBefore: 0, title: 'Bugün son gün', body: (n) => `${n} bugün tüketilmeli.` },
];

export function localTimeMs(d: LocalDate, hour: number): number {
  const [y, m, day] = d.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, day, hour).getTime();
}

export function planNotifications(products: readonly Product[], nowMs: number): PlannedNotification[] {
  return products
    .filter((p) => p.status === 'active')
    .flatMap((p) =>
      KINDS.map((k) => ({
        identifier: `${p.id}:${k.kind}`,
        productId: p.id,
        kind: k.kind,
        fireAt: localTimeMs(addDays(p.expiryDate, -k.daysBefore), NOTIFY_HOUR),
        title: k.title,
        body: k.body(p.name),
      })),
    )
    .filter((n) => n.fireAt > nowMs)
    .sort((a, b) => a.fireAt - b.fireAt)
    .slice(0, MAX_PENDING);
}
