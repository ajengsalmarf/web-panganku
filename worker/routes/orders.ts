/**
 * Rute pesanan: membuat pesanan, pembayaran, dan progres status.
 *
 * Status pesanan hanya berubah lewat aksi yang sah dan dicatat pada
 * `order_events`, sehingga riwayat progres benar-benar tersimpan di database.
 */

import { PAYMENT_METHODS, SHIPPING_FEE } from '../../src/lib/order';
import { priceFor } from '../../src/lib/kb';
import type { PaymentMethod } from '../../src/lib/types';
import { asString, HttpError, json, readJson, uid } from '../lib/http';
import { buildState, requireUser } from '../state';

interface Env {
  DB: any;
}

interface OrderRow {
  id: string;
  user_id: string;
  status: string;
  mode: string;
  payment_method: string;
  payment_status: string;
}

const PAYMENT_KEYS = PAYMENT_METHODS.map((method) => method.key);

function validPaymentMethod(value: unknown): PaymentMethod {
  if (typeof value !== 'string' || !PAYMENT_KEYS.includes(value as PaymentMethod)) {
    throw new HttpError(400, 'Metode pembayaran tidak valid');
  }
  return value as PaymentMethod;
}

function isOwnerStatus(status: string): boolean {
  return status === 'menunggu_pembayaran' || status === 'diproses';
}

/** Catat perubahan status + satu baris riwayat dalam satu transaksi batch. */
async function applyStatus(
  env: Env,
  order: OrderRow,
  next: { status?: string; paymentStatus?: string; label: string },
  extra: any[] = [],
): Promise<void> {
  const now = Date.now();
  const status = next.status ?? order.status;
  const paymentStatus = next.paymentStatus ?? order.payment_status;
  await env.DB.batch([
    env.DB.prepare('UPDATE orders SET status = ?, payment_status = ?, updated_at = ? WHERE id = ?')
      .bind(status, paymentStatus, now, order.id),
    env.DB.prepare(
      'INSERT INTO order_events (id,order_id,status,label,created_at) VALUES (?,?,?,?,?)',
    ).bind(uid('evt'), order.id, status, next.label, now),
    ...extra,
  ]);
}

async function createOrder(request: Request, env: Env, data: any): Promise<Response> {
  const user = await requireUser(env, request);
  const mode = data.mode === 'kirim' ? 'kirim' : 'ambil';
  const address = asString(data.address ?? '', 'Alamat', 0, 240);
  const phone = asString(data.phone ?? user.phone ?? '', 'Nomor WhatsApp', 8, 30);
  const note = asString(data.note ?? '', 'Catatan', 0, 240);
  const paymentMethod = validPaymentMethod(data.paymentMethod);
  if (mode === 'kirim' && address.length < 8) {
    throw new HttpError(400, 'Alamat pengiriman minimal 8 karakter');
  }

  const rows = await env.DB.prepare(
    `SELECT p.*, c.qty AS cart_qty FROM cart_items c
     JOIN products p ON p.id = c.product_id WHERE c.user_id = ?`,
  )
    .bind(user.id)
    .all();
  const lines = rows.results ?? [];
  if (!lines.length) throw new HttpError(400, 'Keranjang masih kosong');

  const now = Date.now();
  const items = lines.map((row: any) => {
    const qty = Math.min(row.cart_qty, row.stock_kg);
    if (qty <= 0) throw new HttpError(409, `Stok ${row.name} sudah habis`);
    const unitPrice = priceFor(row.base_price, row.grade);
    return { row, qty, unitPrice, savings: (row.base_price - unitPrice) * qty };
  });

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const savings = items.reduce((sum, item) => sum + item.savings, 0);
  const shipping = mode === 'kirim' ? SHIPPING_FEE : 0;
  const status = paymentMethod === 'cod' ? 'diproses' : 'menunggu_pembayaran';
  const paymentStatus = paymentMethod === 'cod' ? 'cod' : 'belum_bayar';
  const orderId = uid('ord');
  const code = `PNK-${Math.floor(1000 + Math.random() * 9000)}`;

  const statements: any[] = [
    env.DB.prepare(
      `INSERT INTO orders
       (id,user_id,code,total,savings,status,mode,address,buyer_name,payment_method,payment_status,shipping,phone,note,updated_at,created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    ).bind(
      orderId,
      user.id,
      code,
      subtotal,
      savings,
      status,
      mode,
      address,
      user.name,
      paymentMethod,
      paymentStatus,
      shipping,
      phone,
      note,
      now,
      now,
    ),
    env.DB.prepare(
      'INSERT INTO order_events (id,order_id,status,label,created_at) VALUES (?,?,?,?,?)',
    ).bind(uid('evt'), orderId, status, 'Pesanan dibuat', now),
  ];
  for (const line of items) {
    statements.push(
      env.DB.prepare(
        `INSERT INTO order_items (id,order_id,product_id,name,emoji,grade,qty,unit_price,savings)
         VALUES (?,?,?,?,?,?,?,?,?)`,
      ).bind(
        uid('oi'),
        orderId,
        line.row.id,
        line.row.name,
        line.row.emoji,
        line.row.grade,
        line.qty,
        line.unitPrice,
        line.savings,
      ),
      env.DB.prepare('UPDATE products SET stock_kg = MAX(0, stock_kg - ?) WHERE id = ?').bind(
        line.qty,
        line.row.id,
      ),
    );
  }
  statements.push(env.DB.prepare('DELETE FROM cart_items WHERE user_id = ?').bind(user.id));
  await env.DB.batch(statements);

  const state = await buildState(env, user);
  return json({
    ...state,
    order: (state.orders as any[]).find((order) => order.id === orderId) ?? null,
  });
}

/**
 * Aksi status:
 *   pay      — pembeli menandai sudah membayar (non-COD)
 *   verify   — penjual mengonfirmasi pembayaran diterima
 *   ready    — penjual menandai pesanan siap
 *   ship     — penjual mengirim pesanan (mode kirim)
 *   complete — pembeli mengonfirmasi pesanan diterima
 *   cancel   — pembeli membatalkan pesanan yang belum dibayar
 */
async function updateStatus(
  request: Request,
  env: Env,
  orderId: string,
  data: any,
): Promise<Response> {
  const user = await requireUser(env, request);
  const action = asString(data.action, 'Aksi', 2, 20);

  const order: OrderRow | null = await env.DB.prepare('SELECT * FROM orders WHERE id = ?')
    .bind(orderId)
    .first();
  if (!order) throw new HttpError(404, 'Pesanan tidak ditemukan');

  const isBuyer = order.user_id === user.id;
  const asSeller = await env.DB.prepare(
    `SELECT 1 AS ok FROM order_items oi
     JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = ? AND p.seller_id = ? LIMIT 1`,
  )
    .bind(order.id, user.id)
    .first();

  if (action === 'pay') {
    if (!isBuyer) throw new HttpError(403, 'Hanya pembeli yang dapat menandai pembayaran');
    if (order.payment_method === 'cod') {
      throw new HttpError(400, 'Pesanan COD dibayar saat pesanan diterima');
    }
    if (order.status !== 'menunggu_pembayaran' || order.payment_status !== 'belum_bayar') {
      throw new HttpError(409, 'Pembayaran pesanan ini sudah diproses');
    }
    await applyStatus(env, order, {
      paymentStatus: 'menunggu_verifikasi',
      label: 'Pembeli menandai pembayaran sudah dikirim',
    });
  } else if (action === 'verify') {
    if (!asSeller) throw new HttpError(403, 'Hanya penjual pesanan ini yang dapat mengonfirmasi');
    if (order.payment_status !== 'menunggu_verifikasi') {
      throw new HttpError(409, 'Tidak ada pembayaran yang menunggu konfirmasi');
    }
    await applyStatus(env, order, {
      status: 'diproses',
      paymentStatus: 'dibayar',
      label: 'Pembayaran dikonfirmasi penjual',
    });
  } else if (action === 'ready') {
    if (!asSeller) throw new HttpError(403, 'Hanya penjual pesanan ini yang dapat menyiapkan');
    if (order.status !== 'diproses') {
      throw new HttpError(409, 'Pesanan belum siap untuk disiapkan');
    }
    if (order.payment_method !== 'cod' && order.payment_status !== 'dibayar') {
      throw new HttpError(409, 'Pembayaran belum dikonfirmasi');
    }
    await applyStatus(env, order, { status: 'siap', label: 'Pesanan disiapkan penjual' });
  } else if (action === 'ship') {
    if (!asSeller) throw new HttpError(403, 'Hanya penjual pesanan ini yang dapat mengirim');
    if (order.mode !== 'kirim' || order.status !== 'siap') {
      throw new HttpError(409, 'Pesanan belum siap dikirim');
    }
    await applyStatus(env, order, { status: 'dikirim', label: 'Pesanan dikirim penjual' });
  } else if (action === 'complete') {
    if (!isBuyer) throw new HttpError(403, 'Hanya pembeli yang dapat mengonfirmasi penerimaan');
    if (order.status !== 'siap' && order.status !== 'dikirim') {
      throw new HttpError(409, 'Pesanan belum siap diterima');
    }
    await applyStatus(env, order, {
      status: 'selesai',
      paymentStatus: order.payment_status === 'dibayar' ? 'dibayar' : order.payment_status,
      label: 'Pesanan diterima pembeli',
    });
  } else if (action === 'cancel') {
    if (!isBuyer) throw new HttpError(403, 'Hanya pembeli yang dapat membatalkan pesanan');
    if (!isOwnerStatus(order.status)) {
      throw new HttpError(409, 'Pesanan pada tahap ini tidak dapat dibatalkan');
    }
    if (order.payment_status === 'dibayar') {
      throw new HttpError(409, 'Pesanan yang sudah dibayar tidak dapat dibatalkan');
    }
    const items = await env.DB.prepare(
      'SELECT product_id, qty FROM order_items WHERE order_id = ?',
    )
      .bind(order.id)
      .all();
    const restore = (items.results ?? []).map((item: any) =>
      env.DB.prepare('UPDATE products SET stock_kg = stock_kg + ? WHERE id = ?').bind(
        item.qty,
        item.product_id,
      ),
    );
    await applyStatus(
      env,
      order,
      { status: 'dibatalkan', label: 'Pesanan dibatalkan pembeli' },
      restore,
    );
  } else {
    throw new HttpError(400, 'Aksi pesanan tidak dikenal');
  }

  return json(await buildState(env, user));
}

export async function handleOrderRoute(
  request: Request,
  env: Env,
  path: string,
  method: string,
): Promise<Response | null> {
  if (path === '/api/orders' && method === 'POST') {
    return createOrder(request, env, await readJson(request));
  }

  const match = path.match(/^\/api\/orders\/([^/]+)\/status$/);
  if (match && method === 'POST') {
    return updateStatus(request, env, decodeURIComponent(match[1]), await readJson(request));
  }

  return null;
}
