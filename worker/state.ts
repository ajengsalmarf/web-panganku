/**
 * Lapisan baca: sesi pengguna, normalisasi timer grade, dan snapshot state
 * yang dikirim ke frontend. Semua angka otoritatif dihitung di sini.
 */

import { nextGrade, rescueHours, scoreAfterDowngrade } from '../src/lib/kb';
import { SEED_SELLER_CONTACTS } from '../src/lib/seed';
import type { OrderSeller, Product } from '../src/lib/types';
import { COOKIE, readCookie, sha256 } from './lib/crypto';
import { HttpError } from './lib/http';

interface Env {
  DB: any;
}

export function publicUser(row: any) {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    region: row.region,
    org: row.org ?? '',
    phone: row.phone ?? '',
    createdAt: row.created_at,
  };
}

function toProduct(row: any): Product {
  return {
    id: row.id,
    name: row.name,
    emoji: row.emoji,
    category: row.category,
    sellerId: row.seller_id,
    sellerName: row.seller_name,
    sellerRole: row.seller_role,
    region: row.region,
    basePrice: row.base_price,
    stockKg: row.stock_kg,
    initialStockKg: row.initial_stock_kg,
    grade: row.grade,
    healthScore: row.health_score,
    storage: row.storage,
    shelfLifeDays: row.shelf_life_days,
    createdAt: row.created_at,
    rescueAt: row.rescue_at,
    note: row.note,
    wishlist: row.wishlist,
  };
}

/** Turunkan grade produk yang sudah melewati timer, lalu simpan perubahan ke DB. */
async function normalizeProductTimers(env: Env, products: Product[]): Promise<Product[]> {
  const at = Date.now();
  const updates: any[] = [];
  const out = products.map((product) => {
    let current = product;
    let guard = 0;
    while (current.grade !== 'E' && at >= current.rescueAt && guard < 5) {
      const grade = nextGrade(current.grade);
      if (!grade) break;
      const score = scoreAfterDowngrade(grade);
      const hours = rescueHours(score, grade, current.shelfLifeDays, current.storage);
      current = {
        ...current,
        grade,
        healthScore: score,
        rescueAt: current.rescueAt + hours * 3600000,
      };
      guard += 1;
    }
    if (current !== product) {
      updates.push(
        env.DB.prepare(
          'UPDATE products SET grade = ?, health_score = ?, rescue_at = ? WHERE id = ?',
        ).bind(current.grade, current.healthScore, current.rescueAt, current.id),
      );
    }
    return current;
  });
  if (updates.length) await env.DB.batch(updates);
  return out;
}

export async function currentUser(env: Env, request: Request): Promise<any | null> {
  const token = readCookie(request, COOKIE);
  if (!token) return null;
  const row = await env.DB.prepare(
    `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`,
  )
    .bind(await sha256(token), Date.now())
    .first();
  return row ?? null;
}

export async function requireUser(env: Env, request: Request) {
  const user = await currentUser(env, request);
  if (!user) throw new HttpError(401, 'Sesi berakhir. Silakan masuk kembali.');
  return user;
}

function placeholders(count: number): string {
  return Array.from({ length: count }, () => '?').join(',');
}

function sellersForOrder(items: any[], productMap: Map<string, Product>, users: Map<string, any>) {
  const seen = new Set<string>();
  const sellers: OrderSeller[] = [];
  for (const item of items) {
    const product = productMap.get(item.product_id);
    if (!product || seen.has(product.sellerId)) continue;
    seen.add(product.sellerId);
    const account = users.get(product.sellerId);
    sellers.push({
      id: product.sellerId,
      name: account?.name ?? product.sellerName,
      region: product.region,
      phone: account?.phone || SEED_SELLER_CONTACTS[product.sellerId] || '',
    });
  }
  return sellers;
}

export async function buildState(env: Env, user: any) {
  const productRows = await env.DB.prepare('SELECT * FROM products ORDER BY created_at DESC').all();
  const products = await normalizeProductTimers(
    env,
    (productRows.results ?? []).map(toProduct),
  );
  const productMap = new Map(products.map((product) => [product.id, product]));

  // Pesanan sebagai pembeli dan sebagai penjual (pesanan yang memuat produk saya).
  const [buyerRows, sellerRows] = await Promise.all([
    env.DB.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC')
      .bind(user.id)
      .all(),
    env.DB.prepare(
      `SELECT DISTINCT o.* FROM orders o
       JOIN order_items oi ON oi.order_id = o.id
       JOIN products p ON p.id = oi.product_id
       WHERE p.seller_id = ? ORDER BY o.created_at DESC`,
    )
      .bind(user.id)
      .all(),
  ]);
  const buyerOrders: any[] = buyerRows.results ?? [];
  const salesOrders: any[] = sellerRows.results ?? [];
  const orderIds = [...new Set([...buyerOrders, ...salesOrders].map((row) => row.id))];

  let itemRows: any[] = [];
  let eventRows: any[] = [];
  if (orderIds.length) {
    const marks = placeholders(orderIds.length);
    const [items, events] = await Promise.all([
      env.DB.prepare(`SELECT * FROM order_items WHERE order_id IN (${marks})`)
        .bind(...orderIds)
        .all(),
      env.DB.prepare(
        `SELECT * FROM order_events WHERE order_id IN (${marks}) ORDER BY created_at ASC`,
      )
        .bind(...orderIds)
        .all(),
    ]);
    itemRows = items.results ?? [];
    eventRows = events.results ?? [];
  }

  const sellerIds = [
    ...new Set(
      itemRows
        .map((item) => productMap.get(item.product_id)?.sellerId)
        .filter((id): id is string => Boolean(id)),
    ),
  ];
  let sellerUsers = new Map<string, any>();
  if (sellerIds.length) {
    const rows = await env.DB.prepare(
      `SELECT id, name, phone FROM users WHERE id IN (${placeholders(sellerIds.length)})`,
    )
      .bind(...sellerIds)
      .all();
    sellerUsers = new Map((rows.results ?? []).map((row: any) => [row.id, row]));
  }

  const toOrder = (row: any) => {
    const items = itemRows.filter((item) => item.order_id === row.id);
    const shipping = Number(row.shipping ?? 0);
    return {
      id: row.id,
      code: row.code,
      items: items.map((item) => ({
        productId: item.product_id,
        name: item.name,
        emoji: item.emoji,
        grade: item.grade,
        qty: item.qty,
        unitPrice: item.unit_price,
        savings: item.savings,
      })),
      total: row.total,
      savings: row.savings,
      status: row.status,
      mode: row.mode,
      address: row.address,
      paymentMethod: row.payment_method ?? 'cod',
      paymentStatus: row.payment_status ?? 'dibayar',
      shipping,
      grandTotal: Number(row.total) + shipping,
      phone: row.phone ?? '',
      note: row.note ?? '',
      updatedAt: Number(row.updated_at) || Number(row.created_at),
      events: eventRows
        .filter((event) => event.order_id === row.id)
        .map((event) => ({
          id: event.id,
          status: event.status,
          label: event.label,
          createdAt: event.created_at,
        })),
      sellers: sellersForOrder(items, productMap, sellerUsers),
      createdAt: row.created_at,
      buyerName: row.buyer_name,
    };
  };

  const requestRows = await env.DB.prepare('SELECT * FROM requests ORDER BY created_at DESC').all();
  const cartRows = await env.DB.prepare('SELECT * FROM cart_items WHERE user_id = ?')
    .bind(user.id)
    .all();
  const wishRows = await env.DB.prepare('SELECT product_id FROM wishlist WHERE user_id = ?')
    .bind(user.id)
    .all();

  // Dampak platform dihitung dari pesanan selesai milik seluruh pengguna.
  const impactRow = await env.DB.prepare(
    `SELECT COALESCE(SUM(oi.qty), 0) AS kg
     FROM order_items oi JOIN orders o ON o.id = oi.order_id
     WHERE o.status = 'selesai'`,
  ).first();
  const platformKg = Math.round(Number((impactRow as any)?.kg ?? 0) * 10) / 10;

  return {
    user: publicUser(user),
    platform: {
      kg: platformKg,
      meals: Math.round(platformKg * 2.5),
      co2: Math.round(platformKg * 1.8 * 10) / 10,
    },
    products,
    orders: buyerOrders.map(toOrder),
    sales: salesOrders.map(toOrder),
    requests: (requestRows.results ?? []).map((row: any) => ({
      id: row.id,
      buyerName: row.buyer_name,
      role: row.role,
      commodityKey: row.commodity_key,
      commodityName: row.commodity_name,
      emoji: row.emoji,
      qtyKg: row.qty_kg,
      maxPrice: row.max_price,
      region: row.region,
      neededAt: row.needed_at,
      note: row.note,
      status: row.status,
      createdAt: row.created_at,
      mine: row.user_id === user.id,
    })),
    cart: (cartRows.results ?? []).map((row: any) => ({ productId: row.product_id, qty: row.qty })),
    wishlist: (wishRows.results ?? []).map((row: any) => row.product_id),
    clockOffset: 0,
  };
}
