/**
 * PANGANKU backend — Cloudflare Worker + D1.
 *
 * Semua data (akun, sesi login, produk, keranjang, pesanan, Food Request)
 * disimpan di database SQL, bukan di browser.
 *
 * Struktur:
 *   worker/lib/*      utilitas HTTP, kriptografi, dan validasi
 *   worker/db.ts      skema D1 + data awal
 *   worker/state.ts   sesi pengguna dan snapshot state
 *   worker/routes/*   penanganan rute API
 */

import { ensureSchema } from './db';
import {
  asNumber,
  asString,
  CATEGORIES,
  GRADES,
  HttpError,
  json,
  readJson,
  STORAGES,
  uid,
  validRole,
} from './lib/http';
import { handleAuthRoute } from './routes/auth';
import { handleOrderRoute } from './routes/orders';
import { buildState, requireUser } from './state';

interface Env {
  DB: any;
  ASSETS: { fetch: (request: Request) => Promise<Response> };
}

/**
 * Perlindungan CSRF:
 * - Cookie sesi memakai SameSite=Lax sehingga tidak terkirim pada permintaan lintas situs.
 * - Semua endpoint tulis hanya menerima body JSON (application/json), yang memicu preflight
 *   CORS di browser. Server tidak pernah mengirim header CORS, jadi permintaan lintas origin
 *   tidak akan pernah dieksekusi.
 * Pemeriksaan Origin berbasis host tidak dipakai karena di balik proxy preview Host/Origin
 * bisa berbeda dari origin internal Worker.
 */
async function handleApi(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/api';
  const method = request.method.toUpperCase();

  if (method === 'OPTIONS') return new Response(null, { status: 204 });

  const authResponse = await handleAuthRoute(request, env, path, method);
  if (authResponse) return authResponse;

  const orderResponse = await handleOrderRoute(request, env, path, method);
  if (orderResponse) return orderResponse;

  /* ---------- State & profil ---------- */

  if (path === '/api/state' && method === 'GET') {
    const user = await requireUser(env, request);
    return json(await buildState(env, user));
  }

  if (path === '/api/me' && (method === 'PATCH' || method === 'PUT')) {
    const user = await requireUser(env, request);
    const data = await readJson(request);
    const name = asString(data.name ?? user.name, 'Nama', 2, 80);
    const region = asString(data.region ?? user.region, 'Wilayah', 2, 80);
    const org = asString(data.org ?? user.org, 'Pasar / usaha', 0, 80);
    const phone = asString(data.phone ?? user.phone, 'Nomor WhatsApp', 0, 30);
    const role = data.role === undefined ? user.role : validRole(data.role);
    await env.DB.prepare('UPDATE users SET name=?,region=?,org=?,phone=?,role=? WHERE id=?')
      .bind(name, region, org, phone, role, user.id)
      .run();
    const fresh = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(user.id).first();
    return json(await buildState(env, fresh));
  }

  /* ---------- Keranjang ---------- */

  if (path === '/api/cart' && method === 'POST') {
    const user = await requireUser(env, request);
    const data = await readJson(request);
    const productId = asString(data.productId, 'Produk', 1, 80);
    const qty = asNumber(data.qty ?? 1, 'Jumlah', 0.5, 1000);
    const product = await env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(productId).first();
    if (!product) throw new HttpError(404, 'Produk tidak ditemukan');
    if (product.stock_kg <= 0) throw new HttpError(409, 'Stok produk ini sudah habis');
    const existing = await env.DB.prepare(
      'SELECT qty FROM cart_items WHERE user_id = ? AND product_id = ?',
    )
      .bind(user.id, productId)
      .first();
    const next = Math.min(product.stock_kg, (existing?.qty ?? 0) + qty);
    await env.DB.prepare(
      `INSERT INTO cart_items (user_id,product_id,qty) VALUES (?,?,?)
       ON CONFLICT(user_id,product_id) DO UPDATE SET qty = excluded.qty`,
    )
      .bind(user.id, productId, next)
      .run();
    return json(await buildState(env, user));
  }

  if (path.startsWith('/api/cart/') && (method === 'PATCH' || method === 'PUT')) {
    const user = await requireUser(env, request);
    const productId = decodeURIComponent(path.slice('/api/cart/'.length));
    const data = await readJson(request);
    const qty = asNumber(data.qty, 'Jumlah', 1, 1000);
    const product = await env.DB.prepare('SELECT stock_kg FROM products WHERE id = ?')
      .bind(productId)
      .first();
    if (!product) throw new HttpError(404, 'Produk tidak ditemukan');
    const clean = Math.max(1, Math.min(qty, product.stock_kg));
    await env.DB.prepare('UPDATE cart_items SET qty = ? WHERE user_id = ? AND product_id = ?')
      .bind(clean, user.id, productId)
      .run();
    return json(await buildState(env, user));
  }

  if (path.startsWith('/api/cart/') && method === 'DELETE') {
    const user = await requireUser(env, request);
    const productId = decodeURIComponent(path.slice('/api/cart/'.length));
    await env.DB.prepare('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?')
      .bind(user.id, productId)
      .run();
    return json(await buildState(env, user));
  }

  if (path === '/api/cart' && method === 'DELETE') {
    const user = await requireUser(env, request);
    await env.DB.prepare('DELETE FROM cart_items WHERE user_id = ?').bind(user.id).run();
    return json(await buildState(env, user));
  }

  /* ---------- Produk ---------- */

  if (path === '/api/products' && method === 'POST') {
    const user = await requireUser(env, request);
    const data = await readJson(request);
    const name = asString(data.name, 'Nama produk', 2, 80);
    const emoji = asString(data.emoji ?? '🥕', 'Emoji', 1, 8);
    const category = (CATEGORIES as readonly string[]).includes(data.category)
      ? data.category
      : 'Sayur';
    const region = asString(data.region ?? user.region, 'Wilayah', 2, 80);
    const basePrice = Math.round(asNumber(data.basePrice, 'Harga', 500, 10000000));
    const stockKg = asNumber(data.stockKg, 'Stok', 0.5, 100000);
    const grade = (GRADES as readonly string[]).includes(data.grade) ? data.grade : 'B';
    const healthScore = asNumber(data.healthScore ?? 75, 'Skor', 0, 100);
    const storage = (STORAGES as readonly string[]).includes(data.storage) ? data.storage : 'kulkas';
    const shelfLifeDays = asNumber(data.shelfLifeDays ?? 7, 'Umur simpan', 0.5, 3650);
    const note = asString(data.note ?? '', 'Catatan', 0, 500);
    const rescueAt = asNumber(data.rescueAt ?? Date.now() + 24 * 3600000, 'Timer', 0, 9e15);
    const id = uid('p');
    await env.DB.prepare(
      `INSERT INTO products
       (id,name,emoji,category,seller_id,seller_name,seller_role,region,base_price,stock_kg,initial_stock_kg,grade,health_score,storage,shelf_life_days,created_at,rescue_at,note,wishlist,is_seed)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,0,0)`,
    )
      .bind(
        id,
        name,
        emoji,
        category,
        user.id,
        user.name,
        user.role,
        region,
        basePrice,
        stockKg,
        stockKg,
        grade,
        healthScore,
        storage,
        shelfLifeDays,
        Date.now(),
        rescueAt,
        note,
      )
      .run();
    const state = await buildState(env, user);
    return json({ ...state, productId: id }, 201);
  }

  if (path.startsWith('/api/products/') && (method === 'PATCH' || method === 'PUT')) {
    const user = await requireUser(env, request);
    const productId = decodeURIComponent(path.slice('/api/products/'.length));
    const product = await env.DB.prepare('SELECT * FROM products WHERE id = ? AND seller_id = ?')
      .bind(productId, user.id)
      .first();
    if (!product) throw new HttpError(404, 'Produk tidak ditemukan di etalase Anda');
    const data = await readJson(request);
    const stockKg =
      data.stockKg === undefined ? product.stock_kg : asNumber(data.stockKg, 'Stok', 0, 100000);
    const basePrice =
      data.basePrice === undefined
        ? product.base_price
        : Math.round(asNumber(data.basePrice, 'Harga', 500, 10000000));
    await env.DB.prepare('UPDATE products SET stock_kg = ?, base_price = ? WHERE id = ?')
      .bind(stockKg, basePrice, productId)
      .run();
    return json(await buildState(env, user));
  }

  if (path.startsWith('/api/products/') && method === 'DELETE') {
    const user = await requireUser(env, request);
    const productId = decodeURIComponent(path.slice('/api/products/'.length));
    const product = await env.DB.prepare('SELECT id FROM products WHERE id = ? AND seller_id = ?')
      .bind(productId, user.id)
      .first();
    if (!product) throw new HttpError(404, 'Produk tidak ditemukan di etalase Anda');
    await env.DB.batch([
      env.DB.prepare('DELETE FROM cart_items WHERE product_id = ?').bind(productId),
      env.DB.prepare('DELETE FROM wishlist WHERE product_id = ?').bind(productId),
      env.DB.prepare('DELETE FROM products WHERE id = ?').bind(productId),
    ]);
    return json(await buildState(env, user));
  }

  /* ---------- Food Request ---------- */

  if (path === '/api/requests' && method === 'POST') {
    const user = await requireUser(env, request);
    const data = await readJson(request);
    const commodityKey = asString(data.commodityKey, 'Komoditas', 1, 40);
    const commodityName = asString(data.commodityName, 'Nama komoditas', 2, 80);
    const emoji = asString(data.emoji ?? '🥕', 'Emoji', 1, 8);
    const qtyKg = asNumber(data.qtyKg, 'Jumlah', 0.5, 100000);
    const maxPrice = Math.round(asNumber(data.maxPrice, 'Harga maksimum', 100, 10000000));
    const region = asString(data.region, 'Wilayah', 2, 80);
    const neededAt = asNumber(data.neededAt, 'Tanggal dibutuhkan', 0, 9e15);
    const note = asString(data.note ?? '', 'Catatan', 0, 500);
    const id = uid('req');
    await env.DB.prepare(
      `INSERT INTO requests
       (id,user_id,buyer_name,role,commodity_key,commodity_name,emoji,qty_kg,max_price,region,needed_at,note,status,created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    )
      .bind(
        id,
        user.id,
        user.name,
        user.role,
        commodityKey,
        commodityName,
        emoji,
        qtyKg,
        maxPrice,
        region,
        neededAt,
        note,
        'terbuka',
        Date.now(),
      )
      .run();
    return json(await buildState(env, user), 201);
  }

  if (path.startsWith('/api/requests/') && method === 'PATCH') {
    const user = await requireUser(env, request);
    const requestId = decodeURIComponent(path.slice('/api/requests/'.length));
    const row = await env.DB.prepare('SELECT * FROM requests WHERE id = ? AND user_id = ?')
      .bind(requestId, user.id)
      .first();
    if (!row) throw new HttpError(404, 'Food Request tidak ditemukan');
    const next = row.status === 'terbuka' ? 'terpenuhi' : 'terbuka';
    await env.DB.prepare('UPDATE requests SET status = ? WHERE id = ?').bind(next, requestId).run();
    return json(await buildState(env, user));
  }

  if (path.startsWith('/api/requests/') && method === 'DELETE') {
    const user = await requireUser(env, request);
    const requestId = decodeURIComponent(path.slice('/api/requests/'.length));
    const row = await env.DB.prepare('SELECT id FROM requests WHERE id = ? AND user_id = ?')
      .bind(requestId, user.id)
      .first();
    if (!row) throw new HttpError(404, 'Food Request tidak ditemukan');
    await env.DB.prepare('DELETE FROM requests WHERE id = ?').bind(requestId).run();
    return json(await buildState(env, user));
  }

  /* ---------- Wishlist ---------- */

  if (path.startsWith('/api/wishlist/') && method === 'POST') {
    const user = await requireUser(env, request);
    const productId = decodeURIComponent(path.slice('/api/wishlist/'.length));
    const existing = await env.DB.prepare(
      'SELECT 1 AS ok FROM wishlist WHERE user_id = ? AND product_id = ?',
    )
      .bind(user.id, productId)
      .first();
    if (existing) {
      await env.DB.batch([
        env.DB.prepare('DELETE FROM wishlist WHERE user_id = ? AND product_id = ?').bind(
          user.id,
          productId,
        ),
        env.DB.prepare('UPDATE products SET wishlist = MAX(0, wishlist - 1) WHERE id = ?').bind(
          productId,
        ),
      ]);
    } else {
      await env.DB.batch([
        env.DB.prepare('INSERT OR IGNORE INTO wishlist (user_id,product_id) VALUES (?,?)').bind(
          user.id,
          productId,
        ),
        env.DB.prepare('UPDATE products SET wishlist = wishlist + 1 WHERE id = ?').bind(productId),
      ]);
    }
    return json(await buildState(env, user));
  }

  throw new HttpError(404, 'Endpoint tidak ditemukan');
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) {
      return env.ASSETS.fetch(request);
    }

    try {
      await ensureSchema(env);
      return await handleApi(request, env);
    } catch (error) {
      if (error instanceof HttpError) {
        return json({ error: error.message }, error.status);
      }
      console.error('panganku-api', error);
      return json({ error: 'Terjadi kesalahan pada server. Coba lagi.' }, 500);
    }
  },
};
