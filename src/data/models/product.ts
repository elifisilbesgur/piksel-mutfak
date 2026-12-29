import { diffDays, parseLocalDate, today, type LocalDate } from '../../core/date/localDate';

export type ProductStatus = 'active' | 'consumed' | 'deleted';
/** ocr: etiketten okundu · shelf_life: raf ömrü tablosundan tahmin · manual: kullanıcı girdi */
export type ExpirySource = 'ocr' | 'shelf_life' | 'manual';
export type NotificationKind = 'd3' | 'd1' | 'd0';

export interface Product {
  id: string;
  name: string;
  normalizedName: string;
  catalogId: string | null;
  category: string;
  iconKey: string;
  quantity: number | null;
  unit: string | null;
  expiryDate: LocalDate;
  expirySource: ExpirySource;
  status: ProductStatus;
  note: string | null;
  createdAt: number; // UTC ms
  updatedAt: number;
  statusChangedAt: number | null;
}

/** Yeni ürün girişi: id/zaman/durum alanlarını repository doldurur. */
export type NewProduct = Omit<
  Product,
  'id' | 'status' | 'createdAt' | 'updatedAt' | 'statusChangedAt'
>;

/** DB satırı (snake_case) — yalnızca data katmanında kullanılır. */
export interface ProductRow {
  id: string;
  name: string;
  normalized_name: string;
  catalog_id: string | null;
  category: string;
  icon_key: string;
  quantity: number | null;
  unit: string | null;
  expiry_date: string;
  expiry_source: ExpirySource;
  status: ProductStatus;
  note: string | null;
  created_at: number;
  updated_at: number;
  status_changed_at: number | null;
}

export function rowToProduct(r: ProductRow): Product {
  const expiry = parseLocalDate(r.expiry_date);
  if (!expiry) throw new Error(`Bozuk expiry_date: ${r.id} -> ${r.expiry_date}`);
  return {
    id: r.id,
    name: r.name,
    normalizedName: r.normalized_name,
    catalogId: r.catalog_id,
    category: r.category,
    iconKey: r.icon_key,
    quantity: r.quantity,
    unit: r.unit,
    expiryDate: expiry,
    expirySource: r.expiry_source,
    status: r.status,
    note: r.note,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    statusChangedAt: r.status_changed_at,
  };
}

export function productToRow(p: Product): ProductRow {
  return {
    id: p.id,
    name: p.name,
    normalized_name: p.normalizedName,
    catalog_id: p.catalogId,
    category: p.category,
    icon_key: p.iconKey,
    quantity: p.quantity,
    unit: p.unit,
    expiry_date: p.expiryDate,
    expiry_source: p.expirySource,
    status: p.status,
    note: p.note,
    created_at: p.createdAt,
    updated_at: p.updatedAt,
    status_changed_at: p.statusChangedAt,
  };
}

/** 0 = bugün son gün, <0 = tarihi geçti. */
export function daysLeft(p: Pick<Product, 'expiryDate'>, now: Date = new Date()): number {
  return diffDays(today(now), p.expiryDate);
}
