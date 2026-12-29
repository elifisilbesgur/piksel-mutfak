/** Repository'lerin ihtiyaç duyduğu en küçük SQLite yüzeyi (testte node:sqlite ile değiştirilir). */
export type SqlValue = string | number | null;

export interface SqlExecutor {
  runAsync(sql: string, params: SqlValue[]): Promise<unknown>;
  getAllAsync<T>(sql: string, params: SqlValue[]): Promise<T[]>;
  getFirstAsync<T>(sql: string, params: SqlValue[]): Promise<T | null>;
}
