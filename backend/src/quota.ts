/** Günlük haklar. SQLite dosyasında tutulur; sunucu yeniden başlayınca sıfırlanmaz. */
import { DatabaseSync } from 'node:sqlite';

export type QuotaKind = 'photo' | 'recipe';
export interface QuotaLimits {
  /** Bir kurulumun günlük hakkı. */
  perUser: number;
  /** Tüm kullanıcıların günlük toplamı: faturanın üst sınırı. */
  total: number;
}
export type QuotaError = `daily_${QuotaKind}_${'limit' | 'total'}`;

export interface Quota {
  /** Bir hak düşer. Hak kalmadıysa düşmez, nedenini döner. */
  take(kind: QuotaKind, userId: string): QuotaError | null;
  /** Servis hatasında hakkı geri verir. */
  giveBack(kind: QuotaKind, userId: string): void;
}

export const DEFAULT_LIMITS: Record<QuotaKind, QuotaLimits> = {
  photo: { perUser: 20, total: 500 },
  recipe: { perUser: 10, total: 200 },
};

const istanbulDay = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' });
/** Toplam sayacın satırı; kullanıcı kimlikleri UUID olduğu için çakışmaz. */
const TOTAL = '*';

export function createQuota(limits = DEFAULT_LIMITS, path = ':memory:', day: () => string = istanbulDay): Quota {
  const db = new DatabaseSync(path);
  db.exec('CREATE TABLE IF NOT EXISTS usage (day TEXT, kind TEXT, user TEXT, count INTEGER NOT NULL, PRIMARY KEY (day, kind, user)) WITHOUT ROWID');
  const read = db.prepare('SELECT count FROM usage WHERE day = ? AND kind = ? AND user = ?');
  const add = db.prepare('INSERT INTO usage VALUES (?, ?, ?, 1) ON CONFLICT DO UPDATE SET count = count + 1');
  const remove = db.prepare('UPDATE usage SET count = count - 1 WHERE day = ? AND kind = ? AND user = ? AND count > 0');
  const purge = db.prepare('DELETE FROM usage WHERE day <> ?');
  let purged = '';

  return {
    take(kind, userId) {
      const d = day();
      if (purged !== d) {
        purge.run(d);
        purged = d;
      }
      const used = (user: string) => Number(read.get(d, kind, user)?.count ?? 0);
      if (used(userId) >= limits[kind].perUser) return `daily_${kind}_limit`;
      if (used(TOTAL) >= limits[kind].total) return `daily_${kind}_total`;
      add.run(d, kind, userId);
      add.run(d, kind, TOTAL);
      return null;
    },
    giveBack(kind, userId) {
      const d = day();
      remove.run(d, kind, userId);
      remove.run(d, kind, TOTAL);
    },
  };
}
