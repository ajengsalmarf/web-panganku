/**
 * Skema database D1 + data awal.
 * `ensureSchema` idempoten: aman dipanggil pada setiap request API.
 */

import { priceFor } from '../src/lib/kb';
import { SEED_PRODUCTS, SEED_REQUESTS } from '../src/lib/seed';
import type { Grade } from '../src/lib/types';
import { hashPassword } from './lib/crypto';
import { uid } from './lib/http';

export const DEMO_USER_ID = 'u-demo';
export const DEMO_EMAIL = 'demo@panganku.id';
export const DEMO_PASSWORD = 'panganku123';

interface Env {
  DB: any;
}

const SCHEMA_SQL = `
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      region TEXT NOT NULL,
      org TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS recovery_codes (
      user_id TEXT PRIMARY KEY,
      code_hash TEXT NOT NULL,
      code_salt TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS throttle (
      key TEXT PRIMARY KEY,
      count INTEGER NOT NULL,
      reset_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      emoji TEXT NOT NULL,
      category TEXT NOT NULL,
      seller_id TEXT NOT NULL,
      seller_name TEXT NOT NULL,
      seller_role TEXT NOT NULL,
      region TEXT NOT NULL,
      base_price INTEGER NOT NULL,
      stock_kg REAL NOT NULL,
      initial_stock_kg REAL NOT NULL,
      grade TEXT NOT NULL,
      health_score REAL NOT NULL,
      storage TEXT NOT NULL,
      shelf_life_days REAL NOT NULL,
      created_at INTEGER NOT NULL,
      rescue_at INTEGER NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      wishlist INTEGER NOT NULL DEFAULT 0,
      is_seed INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      code TEXT NOT NULL,
      total INTEGER NOT NULL,
      savings INTEGER NOT NULL,
      status TEXT NOT NULL,
      mode TEXT NOT NULL,
      address TEXT NOT NULL DEFAULT '',
      buyer_name TEXT NOT NULL,
      payment_method TEXT NOT NULL DEFAULT 'cod',
      payment_status TEXT NOT NULL DEFAULT 'dibayar',
      shipping INTEGER NOT NULL DEFAULT 0,
      phone TEXT NOT NULL DEFAULT '',
      note TEXT NOT NULL DEFAULT '',
      updated_at INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS order_events (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      status TEXT NOT NULL,
      label TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      name TEXT NOT NULL,
      emoji TEXT NOT NULL,
      grade TEXT NOT NULL,
      qty REAL NOT NULL,
      unit_price INTEGER NOT NULL,
      savings INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cart_items (
      user_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      qty REAL NOT NULL,
      PRIMARY KEY (user_id, product_id)
    );
    CREATE TABLE IF NOT EXISTS wishlist (
      user_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      PRIMARY KEY (user_id, product_id)
    );
    CREATE TABLE IF NOT EXISTS requests (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      buyer_name TEXT NOT NULL,
      role TEXT NOT NULL,
      commodity_key TEXT NOT NULL,
      commodity_name TEXT NOT NULL,
      emoji TEXT NOT NULL,
      qty_kg REAL NOT NULL,
      max_price INTEGER NOT NULL,
      region TEXT NOT NULL,
      needed_at INTEGER NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
    CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
    CREATE INDEX IF NOT EXISTS idx_order_items_product ON order_items(product_id);
    CREATE INDEX IF NOT EXISTS idx_order_events_order ON order_events(order_id);
    CREATE INDEX IF NOT EXISTS idx_products_seller ON products(seller_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
`;

async function seed(env: Env): Promise<void> {
  const now = Date.now();
  const statements: any[] = [];

  const demoHash = await hashPassword(DEMO_PASSWORD, 'd3m0sa1t');
  statements.push(
    env.DB.prepare(
      `INSERT OR IGNORE INTO users (id,email,password_hash,password_salt,name,role,region,org,phone,created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?)`,
    ).bind(
      DEMO_USER_ID,
      DEMO_EMAIL,
      demoHash,
      'd3m0sa1t',
      'Bu Wati',
      'pedagang',
      'Bandung',
      'Pasar Kosambi',
      '0812 3456 7890',
      now,
    ),
  );

  const demoProducts: Array<{ id: string; name: string; basePrice: number; grade: Grade }> = [];
  for (const item of SEED_PRODUCTS) {
    const id = uid('p');
    const sellerId = item.sellerId === 'me' ? DEMO_USER_ID : item.sellerId;
    if (item.sellerId === 'me') {
      demoProducts.push({
        id,
        name: item.name,
        basePrice: item.basePrice,
        grade: item.grade,
      });
    }
    statements.push(
      env.DB.prepare(
        `INSERT OR IGNORE INTO products
         (id,name,emoji,category,seller_id,seller_name,seller_role,region,base_price,stock_kg,initial_stock_kg,grade,health_score,storage,shelf_life_days,created_at,rescue_at,note,wishlist,is_seed)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`,
      ).bind(
        id,
        item.name,
        item.emoji,
        item.category,
        sellerId,
        item.sellerName,
        item.sellerRole,
        item.region,
        item.basePrice,
        item.stockKg,
        item.stockKg,
        item.grade,
        item.score,
        item.storage,
        item.shelfLifeDays,
        now - item.ageHours * 3600000,
        now + item.leftHours * 3600000,
        item.note,
        item.wishlist ?? 0,
      ),
    );
  }

  for (const request of SEED_REQUESTS) {
    statements.push(
      env.DB.prepare(
        `INSERT INTO requests
         (id,user_id,buyer_name,role,commodity_key,commodity_name,emoji,qty_kg,max_price,region,needed_at,note,status,created_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      ).bind(
        uid('req'),
        null,
        request.buyerName,
        request.role,
        request.commodityKey,
        request.commodityName,
        request.emoji,
        request.qtyKg,
        request.maxPrice,
        request.region,
        now + request.needsInHours * 3600000,
        request.note,
        'terbuka',
        now - (2 + Math.floor(Math.random() * 6)) * 3600000,
      ),
    );
  }

  // Riwayat pesanan contoh untuk akun demo agar halaman pesanan tidak kosong.
  const pick = (name: string) => demoProducts.find((p) => p.name === name);
  const samples = [
    { product: pick('Tomat Segar'), qty: 3, status: 'selesai', mode: 'ambil', address: 'Pasar Kosambi, Bandung', ageMs: 2 * 86400000, code: 'PNK-2481' },
    { product: pick('Cabai Merah'), qty: 2, status: 'siap', mode: 'kirim', address: 'Jl. Ahmad Yani No. 24, Bandung', ageMs: 86400000, code: 'PNK-2482' },
  ];
  for (const sample of samples) {
    if (!sample.product) continue;
    const orderId = uid('ord');
    const unitPrice = priceFor(sample.product.basePrice, sample.product.grade);
    const lineSavings = (sample.product.basePrice - unitPrice) * sample.qty;
    const shipping = sample.mode === 'kirim' ? 8000 : 0;
    statements.push(
      env.DB.prepare(
        `INSERT INTO orders
         (id,user_id,code,total,savings,status,mode,address,buyer_name,payment_method,payment_status,shipping,phone,note,updated_at,created_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      ).bind(
        orderId,
        DEMO_USER_ID,
        sample.code,
        unitPrice * sample.qty,
        lineSavings,
        sample.status,
        sample.mode,
        sample.address,
        'Bu Wati',
        'cod',
        'cod',
        shipping,
        '0812 3456 7890',
        '',
        now - sample.ageMs,
        now - sample.ageMs,
      ),
      env.DB.prepare(
        `INSERT INTO order_items (id,order_id,product_id,name,emoji,grade,qty,unit_price,savings)
         VALUES (?,?,?,?,?,?,?,?,?)`,
      ).bind(
        uid('oi'),
        orderId,
        sample.product.id,
        sample.product.name,
        '🍅',
        sample.product.grade,
        sample.qty,
        unitPrice,
        lineSavings,
      ),
    );
  }

  statements.push(
    env.DB.prepare('INSERT INTO meta (key,value) VALUES (?,?)').bind('seeded_v1', String(now)),
  );
  await env.DB.batch(statements);
}

/** Kolom orders yang ditambahkan setelah versi pertama database. */
const ORDER_COLUMNS: Array<[string, string]> = [
  ['payment_method', "TEXT NOT NULL DEFAULT 'cod'"],
  ['payment_status', "TEXT NOT NULL DEFAULT 'dibayar'"],
  ['shipping', 'INTEGER NOT NULL DEFAULT 0'],
  ['phone', "TEXT NOT NULL DEFAULT ''"],
  ['note', "TEXT NOT NULL DEFAULT ''"],
  ['updated_at', 'INTEGER NOT NULL DEFAULT 0'],
];

/** Tambahkan kolom baru pada database lama tanpa menghapus data. */
async function migrateOrders(env: Env): Promise<void> {
  const info = await env.DB.prepare('PRAGMA table_info(orders)').all();
  const existing = new Set((info.results ?? []).map((column: any) => column.name));
  let changed = false;
  for (const [name, definition] of ORDER_COLUMNS) {
    if (existing.has(name)) continue;
    try {
      await env.DB.prepare(`ALTER TABLE orders ADD COLUMN ${name} ${definition}`).run();
      changed = true;
    } catch (error) {
      // Permintaan bersamaan bisa mencoba menambah kolom yang sama; abaikan hanya kasus itu.
      const message = error instanceof Error ? error.message : String(error);
      if (!/duplicate column/i.test(message)) throw error;
    }
  }
  if (changed) {
    await env.DB.prepare('UPDATE orders SET updated_at = created_at WHERE updated_at = 0').run();
  }
  // Pesanan COD baru lunas saat diterima; rapikan data lama yang tersimpan 'dibayar'.
  await env.DB.prepare(
    `UPDATE orders SET payment_status = 'cod'
     WHERE payment_method = 'cod' AND payment_status = 'dibayar' AND status != 'selesai'`,
  ).run();
}

export async function ensureSchema(env: Env): Promise<void> {
  await env.DB.batch(
    SCHEMA_SQL.split(';')
      .map((statement) => statement.trim())
      .filter(Boolean)
      .map((statement) => env.DB.prepare(statement)),
  );
  await migrateOrders(env);

  const seeded = await env.DB.prepare('SELECT value FROM meta WHERE key = ?')
    .bind('seeded_v1')
    .first();
  if (!seeded) await seed(env);
}
