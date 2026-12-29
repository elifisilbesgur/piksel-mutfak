import { DatabaseSync } from 'node:sqlite';

import { addDays, today } from '../src/core/date/localDate';
import type { SqlExecutor } from '../src/data/db/sqlExecutor';
import { MIGRATIONS } from '../src/data/db/schema';
import type { NewProduct, Product } from '../src/data/models/product';
import { resolveIngredient } from '../src/domain/catalog/iconResolver';

export function memoryDb(): SqlExecutor {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON');
  for (const v of Object.keys(MIGRATIONS).map(Number).sort((a, b) => a - b)) db.exec(MIGRATIONS[v]!);
  return {
    runAsync: async (sql, params) => db.prepare(sql).run(...params),
    getAllAsync: async <T>(sql: string, params: (string | number | null)[]) => db.prepare(sql).all(...params) as T[],
    getFirstAsync: async <T>(sql: string, params: (string | number | null)[]) => (db.prepare(sql).get(...params) as T | undefined) ?? null,
  };
}

export function newProduct(name: string, inDays: number): NewProduct {
  const r = resolveIngredient(name);
  return {
    name,
    normalizedName: r.normalizedName,
    catalogId: r.catalogId,
    category: r.category,
    iconKey: r.iconKey,
    quantity: null,
    unit: null,
    expiryDate: addDays(today(), inDays),
    expirySource: 'manual',
    note: null,
  };
}

export const product = (name: string, inDays: number, id = name): Product => ({
  ...newProduct(name, inDays),
  id,
  status: 'active',
  createdAt: 0,
  updatedAt: 0,
  statusChangedAt: null,
});
