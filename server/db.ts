import fs from 'node:fs';
import path from 'node:path';
import { Pool } from 'pg';
import {
  SEED_BOOKINGS,
  SEED_BUNDLES,
  SEED_PRODUCTS,
  SEED_REVIEWS,
  SEED_ORDERS,
  SEED_VEHICLES,
} from './seedData.js';

export interface DbAdapter {
  engine: 'postgresql' | 'sqlite';
  isEphemeral: boolean;
  all<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  get<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T | undefined>;
  run(sql: string, params?: unknown[]): Promise<void>;
  exec(sql: string): Promise<void>;
}

function toSqliteQuery(sql: string, params: unknown[] = []): { query: string; values: unknown[] } {
  const values: unknown[] = [];
  const query = sql.replace(/\$(\d+)/g, (_, numStr) => {
    const idx = Number(numStr) - 1;
    values.push(params[idx]);
    return '?';
  });
  return { query, values };
}

async function createSqliteAdapter(): Promise<DbAdapter> {
  const sqliteMod = await import('node:sqlite');
  const isVercel = Boolean(process.env.VERCEL);
  const dbPath = isVercel
    ? '/tmp/soundmaster.db'
    : path.resolve(process.cwd(), 'data', 'soundmaster.db');

  if (!isVercel) {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new sqliteMod.DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  return {
    engine: 'sqlite',
    isEphemeral: isVercel,
    async all<T>(sql: string, params: unknown[] = []): Promise<T[]> {
      const { query, values } = toSqliteQuery(sql, params);
      const stmt = db.prepare(query);
      return stmt.all(...(values as never[])) as T[];
    },
    async get<T>(sql: string, params: unknown[] = []): Promise<T | undefined> {
      const { query, values } = toSqliteQuery(sql, params);
      const stmt = db.prepare(query);
      return stmt.get(...(values as never[])) as T | undefined;
    },
    async run(sql: string, params: unknown[] = []): Promise<void> {
      const { query, values } = toSqliteQuery(sql, params);
      const stmt = db.prepare(query);
      stmt.run(...(values as never[]));
    },
    async exec(sql: string): Promise<void> {
      db.exec(sql);
    },
  };
}

function createPostgresAdapter(connectionString: string): DbAdapter {
  const pool = new Pool({
    connectionString,
    ssl: connectionString.includes('localhost') || connectionString.includes('127.0.0.1')
      ? false
      : { rejectUnauthorized: false },
    max: 5,
  });

  return {
    engine: 'postgresql',
    isEphemeral: false,
    async all<T>(sql: string, params: unknown[] = []): Promise<T[]> {
      const res = await pool.query(sql, params);
      return res.rows as T[];
    },
    async get<T>(sql: string, params: unknown[] = []): Promise<T | undefined> {
      const res = await pool.query(sql, params);
      return res.rows[0] as T | undefined;
    },
    async run(sql: string, params: unknown[] = []): Promise<void> {
      await pool.query(sql, params);
    },
    async exec(sql: string): Promise<void> {
      await pool.query(sql);
    },
  };
}

let dbPromise: Promise<DbAdapter> | null = null;

async function ensureSchemaAndSeed(db: DbAdapter): Promise<void> {
  const idCol =
    db.engine === 'postgresql'
      ? 'SERIAL PRIMARY KEY'
      : 'INTEGER PRIMARY KEY AUTOINCREMENT';

  await db.exec(`
    CREATE TABLE IF NOT EXISTS vehicles (
      id TEXT PRIMARY KEY,
      make TEXT NOT NULL,
      model TEXT NOT NULL,
      generation TEXT NOT NULL,
      years TEXT NOT NULL,
      segment TEXT NOT NULL,
      trims_json TEXT NOT NULL,
      popular INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      handle TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      micro_spec TEXT NOT NULL,
      pillar TEXT NOT NULL,
      sub_category TEXT NOT NULL,
      pdp_type TEXT NOT NULL,
      brand TEXT NOT NULL,
      price INTEGER NOT NULL,
      compare_at INTEGER,
      image TEXT NOT NULL,
      gallery_json TEXT NOT NULL,
      compatible_vehicles_json TEXT NOT NULL,
      spec_tier TEXT NOT NULL,
      weight_kg REAL NOT NULL DEFAULT 0.9,
      shipping_tier TEXT NOT NULL DEFAULT 'standard',
      in_stock_f10 INTEGER NOT NULL DEFAULT 1,
      stock_qty INTEGER NOT NULL DEFAULT 15,
      is_featured INTEGER NOT NULL DEFAULT 0,
      badge TEXT,
      summary TEXT NOT NULL,
      highlights_json TEXT NOT NULL,
      specs_json TEXT NOT NULL,
      in_the_box_json TEXT NOT NULL,
      variants_json TEXT NOT NULL,
      has_audio_trim_check INTEGER NOT NULL DEFAULT 0,
      warranty_label TEXT NOT NULL,
      install_time TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bundles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      target_audience TEXT NOT NULL,
      vehicle_tag TEXT NOT NULL,
      included_items_json TEXT NOT NULL,
      bundle_price INTEGER NOT NULL,
      individual_price INTEGER NOT NULL,
      image TEXT NOT NULL,
      pillar TEXT NOT NULL,
      compatible_vehicles_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id ${idCol},
      order_no TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      city TEXT NOT NULL,
      address TEXT NOT NULL,
      vehicle_confirm TEXT NOT NULL,
      fulfillment_mode TEXT NOT NULL,
      slot_window TEXT,
      courier TEXT NOT NULL,
      tracking_cn TEXT NOT NULL,
      status TEXT NOT NULL,
      payment_method TEXT DEFAULT 'cod',
      advance_required INTEGER DEFAULT 0,
      advance_amount INTEGER DEFAULT 0,
      total_weight_kg REAL DEFAULT 1.0,
      payment_ref TEXT,
      subtotal INTEGER NOT NULL,
      shipping_fee INTEGER NOT NULL,
      total INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id ${idCol},
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL,
      variant_id TEXT NOT NULL,
      title TEXT NOT NULL,
      variant_label TEXT NOT NULL,
      unit_price INTEGER NOT NULL,
      qty INTEGER NOT NULL,
      audio_trim TEXT,
      image TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS studio_bookings (
      id ${idCol},
      booking_no TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      vehicle_info TEXT NOT NULL,
      service_type TEXT NOT NULL,
      booking_date TEXT NOT NULL,
      slot_window TEXT NOT NULL,
      status TEXT NOT NULL,
      notes TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id ${idCol},
      ticket_no TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      vehicle_info TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id ${idCol},
      author_name TEXT NOT NULL,
      city TEXT NOT NULL,
      car_model TEXT NOT NULL,
      service_title TEXT NOT NULL,
      rating INTEGER NOT NULL,
      quote TEXT NOT NULL,
      verified_label TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const alterMigrations = [
    `ALTER TABLE products ADD COLUMN weight_kg REAL NOT NULL DEFAULT 0.9`,
    `ALTER TABLE products ADD COLUMN shipping_tier TEXT NOT NULL DEFAULT 'standard'`,
    `ALTER TABLE orders ADD COLUMN payment_method TEXT DEFAULT 'cod'`,
    `ALTER TABLE orders ADD COLUMN advance_required INTEGER DEFAULT 0`,
    `ALTER TABLE orders ADD COLUMN advance_amount INTEGER DEFAULT 0`,
    `ALTER TABLE orders ADD COLUMN total_weight_kg REAL DEFAULT 1.0`,
    `ALTER TABLE orders ADD COLUMN payment_ref TEXT`,
  ];
  for (const sql of alterMigrations) {
    try {
      await db.exec(sql);
    } catch {
      // column already exists
    }
  }

  // Upsert vehicles & prune stale duplicate SKUs if upgrading existing DB
  const existingVehicles = await db.all<{ id: string }>('SELECT id FROM vehicles');
  const existingVehicleIds = new Set(existingVehicles.map((r) => r.id));
  for (const v of SEED_VEHICLES) {
    if (existingVehicleIds.has(v.id)) continue;
    await db.run(
      `INSERT INTO vehicles (id, make, model, generation, years, segment, trims_json, popular)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [v.id, v.make, v.model, v.generation, v.years, v.segment, JSON.stringify(v.trims), v.popular ? 1 : 0]
    );
  }

  const activeProductIds = new Set(SEED_PRODUCTS.map((p) => p.id));
  const existingProducts = await db.all<{ id: string }>('SELECT id FROM products');
  for (const r of existingProducts) {
    if (r.id.startsWith('orig-') && !activeProductIds.has(r.id)) {
      await db.run('DELETE FROM products WHERE id = $1', [r.id]);
    }
  }
  const existingProductIds = new Set(existingProducts.map((r) => r.id));
  const now = new Date().toISOString();
  if (db.engine === 'sqlite') {
    await db.exec('BEGIN');
  }
  try {
    for (const p of SEED_PRODUCTS) {
      if (existingProductIds.has(p.id)) {
        await db.run(
          `UPDATE products SET title = $1, pillar = $2, sub_category = $3, compatible_vehicles_json = $4, micro_spec = $5, weight_kg = $6, shipping_tier = $7 WHERE id = $8`,
          [
            p.title,
            p.pillar,
            p.subCategory,
            JSON.stringify(p.compatibleVehicles),
            p.microSpec,
            p.weightKg,
            p.shippingTier,
            p.id,
          ]
        );
        continue;
      }
      await db.run(
        `INSERT INTO products (
          id, handle, title, micro_spec, pillar, sub_category, pdp_type, brand, price, compare_at,
          image, gallery_json, compatible_vehicles_json, spec_tier, weight_kg, shipping_tier, in_stock_f10, stock_qty, is_featured,
          badge, summary, highlights_json, specs_json, in_the_box_json, variants_json,
          has_audio_trim_check, warranty_label, install_time, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
          $11, $12, $13, $14, $15, $16, $17, $18, $19,
          $20, $21, $22, $23, $24, $25,
          $26, $27, $28, $29
        )`,
        [
          p.id,
          p.handle,
          p.title,
          p.microSpec,
          p.pillar,
          p.subCategory,
          p.pdpType,
          p.brand,
          p.price,
          p.compareAt ?? null,
          p.image,
          JSON.stringify(p.gallery),
          JSON.stringify(p.compatibleVehicles),
          p.specTier,
          p.weightKg ?? 0.9,
          p.shippingTier ?? 'standard',
          p.inStockF10 ? 1 : 0,
          p.stockQty ?? 18,
          p.isFeatured ? 1 : 0,
          p.badge ?? null,
          p.summary,
          JSON.stringify(p.highlights),
          JSON.stringify(p.specs),
          JSON.stringify(p.inTheBox),
          JSON.stringify(p.variants),
          p.hasAudioTrimCheck ? 1 : 0,
          p.warrantyLabel,
          p.installTime ?? null,
          now,
        ]
      );
    }
    if (db.engine === 'sqlite') {
      await db.exec('COMMIT');
    }
  } catch (err) {
    if (db.engine === 'sqlite') {
      await db.exec('ROLLBACK');
    }
    throw err;
  }

  const existingBundles = await db.all<{ id: string }>('SELECT id FROM bundles');
  const existingBundleIds = new Set(existingBundles.map((r) => r.id));
  for (const b of SEED_BUNDLES) {
    if (existingBundleIds.has(b.id)) continue;
    await db.run(
      `INSERT INTO bundles (
        id, name, tagline, target_audience, vehicle_tag, included_items_json,
        bundle_price, individual_price, image, pillar, compatible_vehicles_json
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        b.id,
        b.name,
        b.tagline,
        b.targetAudience,
        b.vehicleTag,
        JSON.stringify(b.includedItems),
        b.bundlePrice,
        b.individualPrice,
        b.image,
        b.pillar,
        JSON.stringify(b.compatibleVehicles),
      ]
    );
  }

  const rCount = await db.get<{ cnt: number | string }>('SELECT COUNT(*) as cnt FROM reviews');
  if (Number(rCount?.cnt ?? 0) === 0) {
    const now = new Date().toISOString();
    for (const r of SEED_REVIEWS) {
      await db.run(
        `INSERT INTO reviews (author_name, city, car_model, service_title, rating, quote, verified_label, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [r.name, r.city, r.car, r.service, 5, r.quote, r.verified, now]
      );
    }
  }

  const oCount = await db.get<{ cnt: number | string }>('SELECT COUNT(*) as cnt FROM orders');
  if (Number(oCount?.cnt ?? 0) === 0) {
    const now = new Date().toISOString();
    for (const o of SEED_ORDERS) {
      await db.run(
        `INSERT INTO orders (
          order_no, customer_name, customer_phone, city, address, vehicle_confirm,
          fulfillment_mode, slot_window, courier, tracking_cn, status, subtotal, shipping_fee, total,
          created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
        [
          o.orderNo,
          o.customerName,
          o.customerPhone,
          o.city,
          o.address,
          o.vehicleConfirm,
          o.fulfillmentMode,
          o.slotWindow,
          o.courier,
          o.trackingCn,
          o.status,
          o.subtotal,
          o.shippingFee,
          o.total,
          now,
          now,
        ]
      );
      const inserted = await db.get<{ id: number }>(
        'SELECT id FROM orders WHERE order_no = $1',
        [o.orderNo]
      );
      if (inserted) {
        for (const item of o.items) {
          await db.run(
            `INSERT INTO order_items (order_id, product_id, variant_id, title, variant_label, unit_price, qty, audio_trim, image)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
            [
              inserted.id,
              item.productId,
              item.variantId,
              item.title,
              item.variantLabel,
              item.unitPrice,
              item.qty,
              item.audioTrim,
              item.image,
            ]
          );
        }
      }
    }
  }

  const bkCount = await db.get<{ cnt: number | string }>('SELECT COUNT(*) as cnt FROM studio_bookings');
  if (Number(bkCount?.cnt ?? 0) === 0) {
    const now = new Date().toISOString();
    for (const bk of SEED_BOOKINGS) {
      await db.run(
        `INSERT INTO studio_bookings (booking_no, customer_name, customer_phone, vehicle_info, service_type, booking_date, slot_window, status, notes, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          bk.bookingNo,
          bk.customerName,
          bk.customerPhone,
          bk.vehicleInfo,
          bk.serviceType,
          bk.bookingDate,
          bk.slotWindow,
          bk.status,
          bk.notes,
          now,
        ]
      );
    }
  }
}

export async function getDb(): Promise<DbAdapter> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const pgUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
      const adapter = pgUrl ? createPostgresAdapter(pgUrl) : await createSqliteAdapter();
      await ensureSchemaAndSeed(adapter);
      return adapter;
    })();
  }
  return dbPromise;
}
