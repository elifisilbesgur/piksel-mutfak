import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

import { DB_NAME, LATEST_VERSION, MIGRATIONS } from './schema';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

/** Tekil bağlantı. Repository'ler bunu kullanır; doğrudan openDatabase çağrılmaz. */
export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  dbPromise ??= open().catch((e) => {
    dbPromise = null; // sonraki çağrı yeniden denesin
    throw e;
  });
  return dbPromise;
}

async function open(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync(DB_NAME);
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  await migrate(db);
  return db;
}

export async function migrate(db: SQLite.SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;
  if (current >= LATEST_VERSION) return;

  for (let v = current + 1; v <= LATEST_VERSION; v++) {
    const sql = MIGRATIONS[v];
    if (!sql) throw new Error(`Eksik migration: v${v}`);
    const apply = async (tx: Pick<SQLite.SQLiteDatabase, 'execAsync'>) => {
      await tx.execAsync(sql);
      await tx.execAsync(`PRAGMA user_version = ${v}`);
    };
    // Web'de (yalnızca önizleme) exclusive transaction desteklenmiyor.
    if (Platform.OS === 'web') await db.withTransactionAsync(() => apply(db));
    else await db.withExclusiveTransactionAsync(apply);
  }
}
