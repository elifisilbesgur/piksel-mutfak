import type { SqlExecutor } from '../db/sqlExecutor';
import {
  productToRow,
  rowToProduct,
  type NewProduct,
  type Product,
  type ProductRow,
  type ProductStatus,
} from '../models/product';

export interface ProductRepository {
  /** Son kullanma tarihi en yakın olan önce. */
  listActive(): Promise<Product[]>;
  getById(id: string): Promise<Product | null>;
  add(input: NewProduct): Promise<Product>;
  update(id: string, input: NewProduct): Promise<void>;
  /** Tüketildi / silindi / geri al ('active'). Satır DB'den silinmez. */
  setStatus(id: string, status: ProductStatus): Promise<void>;
}

const COLUMNS = [
  'id', 'name', 'normalized_name', 'catalog_id', 'category', 'icon_key', 'quantity', 'unit', 'expiry_date',
  'expiry_source', 'status', 'note', 'created_at', 'updated_at', 'status_changed_at',
] as const satisfies readonly (keyof ProductRow)[];

export function createProductRepository(
  getDb: () => Promise<SqlExecutor>,
  newId: () => string,
  now: () => number = Date.now,
): ProductRepository {
  return {
    async listActive() {
      const rows = await (await getDb()).getAllAsync<ProductRow>(
        `SELECT * FROM products WHERE status = 'active' ORDER BY expiry_date, created_at`,
        [],
      );
      return rows.map(rowToProduct);
    },

    async getById(id) {
      const row = await (await getDb()).getFirstAsync<ProductRow>('SELECT * FROM products WHERE id = ?', [id]);
      return row ? rowToProduct(row) : null;
    },

    async add(input) {
      const t = now();
      const product: Product = {
        ...input,
        id: newId(),
        status: 'active',
        createdAt: t,
        updatedAt: t,
        statusChangedAt: null,
      };
      const row = productToRow(product);
      await (await getDb()).runAsync(
        `INSERT INTO products (${COLUMNS.join(', ')}) VALUES (${COLUMNS.map(() => '?').join(', ')})`,
        COLUMNS.map((c) => row[c]),
      );
      return product;
    },

    async update(id, p) {
      await (await getDb()).runAsync(
        `UPDATE products SET name = ?, normalized_name = ?, catalog_id = ?, category = ?, icon_key = ?,
           quantity = ?, unit = ?, expiry_date = ?, expiry_source = ?, note = ?, updated_at = ?
         WHERE id = ?`,
        [p.name, p.normalizedName, p.catalogId, p.category, p.iconKey, p.quantity, p.unit, p.expiryDate, p.expirySource, p.note, now(), id],
      );
    },

    async setStatus(id, status) {
      const t = now();
      await (await getDb()).runAsync('UPDATE products SET status = ?, status_changed_at = ?, updated_at = ? WHERE id = ?', [
        status,
        status === 'active' ? null : t,
        t,
        id,
      ]);
    },
  };
}
