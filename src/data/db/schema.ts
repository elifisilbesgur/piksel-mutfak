/**
 * SQLite şema sözleşmesi + sürümlü migration'lar.
 *
 * Kurallar:
 * - `expiry_date`: TEXT 'YYYY-MM-DD' (yerel takvim günü; saat dilimi kaymaz,
 *   sözlük sırası = kronolojik sıra).
 * - Zaman damgaları: INTEGER, UTC epoch ms.
 * - Sürüm `PRAGMA user_version` ile izlenir. Yayınlanmış migration asla değiştirilmez;
 *   yeni tablo/kolon = yeni sürüm (ör. v2: recipe_cache).
 */
export const DB_NAME = 'piksel_mutfak.db';

export const MIGRATIONS: Readonly<Record<number, string>> = {
  1: `
    CREATE TABLE products (
      id                TEXT    PRIMARY KEY NOT NULL,        -- uuid v4
      name              TEXT    NOT NULL,                    -- görünen ad ("Maydanoz")
      normalized_name   TEXT    NOT NULL,                    -- eşleştirme/arama ("maydanoz")
      catalog_id        TEXT,                                -- ingredient_catalog.json id; eşleşmezse NULL
      category          TEXT    NOT NULL,                    -- katalog kategori anahtarı
      icon_key          TEXT    NOT NULL,                    -- ekleme anında çözümlenip sabitlenir
      quantity          REAL,
      unit              TEXT,                                -- 'adet' | 'g' | 'kg' | 'ml' | 'l' | 'demet' ...
      expiry_date       TEXT    NOT NULL,                    -- 'YYYY-MM-DD'
      expiry_source     TEXT    NOT NULL
                        CHECK (expiry_source IN ('ocr','shelf_life','manual')),
      status            TEXT    NOT NULL DEFAULT 'active'
                        CHECK (status IN ('active','consumed','deleted')),
      note              TEXT,
      created_at        INTEGER NOT NULL,
      updated_at        INTEGER NOT NULL,
      status_changed_at INTEGER
    );

    CREATE INDEX idx_products_status_expiry ON products(status, expiry_date);

    -- expo-notifications string identifier kabul eder: '<productId>:<kind>'
    CREATE TABLE product_notifications (
      identifier  TEXT    PRIMARY KEY NOT NULL,
      product_id  TEXT    NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      kind        TEXT    NOT NULL CHECK (kind IN ('d3','d1','d0')),
      fire_at     INTEGER NOT NULL,                          -- UTC epoch ms
      UNIQUE (product_id, kind)
    );

    CREATE INDEX idx_notif_product ON product_notifications(product_id);
  `,
  2: `
    -- Tarif önbelleği: anahtar = aktif malzemelerin hash'i
    CREATE TABLE recipe_cache (
      cache_key   TEXT    PRIMARY KEY NOT NULL,
      payload     TEXT    NOT NULL,                          -- Recipe[] JSON
      created_at  INTEGER NOT NULL
    );
  `,
  3: `
    CREATE TABLE settings (
      key    TEXT PRIMARY KEY NOT NULL,                      -- 'install_id'
      value  TEXT NOT NULL
    );
  `,
};

export const LATEST_VERSION = Math.max(...Object.keys(MIGRATIONS).map(Number));
