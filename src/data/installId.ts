import type { SqlExecutor } from './db/sqlExecutor';

/** Bu kuruluma özel rastgele kimlik; kişiye bağlı bilgi içermez, uygulama silinince gider. */
export function createInstallId(getDb: () => Promise<SqlExecutor>, newId: () => string): () => Promise<string> {
  return async () => {
    const db = await getDb();
    await db.runAsync("INSERT OR IGNORE INTO settings (key, value) VALUES ('install_id', ?)", [newId()]);
    return (await db.getFirstAsync<{ value: string }>("SELECT value FROM settings WHERE key = 'install_id'", []))!.value;
  };
}
