/**
 * Rute autentikasi: masuk, daftar, keluar, ganti kata sandi,
 * kode pemulihan, dan atur ulang kata sandi.
 *
 * Perlindungan percobaan berulang memakai tabel `throttle` di D1 sehingga
 * batasnya berlaku di semua instance Worker, bukan hanya di satu proses.
 */

import {
  COOKIE,
  hashPassword,
  normalizeRecoveryCode,
  randomHex,
  randomRecoveryCode,
  randomToken,
  readCookie,
  sessionCookie,
  sha256,
  verifyPassword,
  SESSION_MS,
} from '../lib/crypto';
import {
  asString,
  HttpError,
  json,
  readJson,
  uid,
  validEmail,
  validPassword,
  validRole,
} from '../lib/http';
import {
  blockedUntil,
  cleanupExpiredThrottle,
  clearFailures,
  limitMessage,
  recordFailure,
} from '../lib/throttle';
import { publicUser, requireUser } from '../state';

interface Env {
  DB: any;
}

const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_IP_MAX_ATTEMPTS = 30;
const LOGIN_EMAIL_MAX_ATTEMPTS = 50;
const RESET_MAX_ATTEMPTS = 5;
const RESET_IP_MAX_ATTEMPTS = 20;
const RESET_EMAIL_MAX_ATTEMPTS = 50;
const PASSWORD_MAX_ATTEMPTS = 5;

function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return request.headers.get('cf-connecting-ip') ?? forwarded ?? 'lokal';
}

async function createSession(env: Env, userId: string): Promise<string> {
  const token = randomToken();
  await env.DB.prepare(
    'INSERT INTO sessions (token_hash,user_id,created_at,expires_at) VALUES (?,?,?,?)',
  )
    .bind(await sha256(token), userId, Date.now(), Date.now() + SESSION_MS)
    .run();
  return token;
}

function sessionHeaders(request: Request, token: string): Record<string, string> {
  return { 'Set-Cookie': sessionCookie(request, token, SESSION_MS / 1000) };
}

async function saveRecoveryCode(env: Env, userId: string): Promise<string> {
  const code = randomRecoveryCode();
  const salt = randomHex(16);
  await env.DB.prepare(
    `INSERT INTO recovery_codes (user_id,code_hash,code_salt,created_at) VALUES (?,?,?,?)
     ON CONFLICT(user_id) DO UPDATE SET code_hash = excluded.code_hash,
       code_salt = excluded.code_salt, created_at = excluded.created_at`,
  )
    .bind(userId, await hashPassword(normalizeRecoveryCode(code), salt), salt, Date.now())
    .run();
  return code;
}

async function findRecovery(email: string, env: Env) {
  return env.DB.prepare(
    `SELECT u.id, u.password_salt, rc.code_hash, rc.code_salt
     FROM users u JOIN recovery_codes rc ON rc.user_id = u.id
     WHERE u.email = ?`,
  )
    .bind(email)
    .first();
}

async function register(request: Request, env: Env, data: any): Promise<Response> {
  const email = validEmail(data.email);
  const password = validPassword(data.password);
  const name = asString(data.name, 'Nama', 2, 80);
  const role = validRole(data.role);
  const region = asString(data.region, 'Wilayah', 2, 80);
  const org = asString(data.org ?? '', 'Pasar / usaha', 0, 80);
  const phone = asString(data.phone ?? '', 'Nomor WhatsApp', 0, 30);

  const exists = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
  if (exists) throw new HttpError(409, 'Email sudah terdaftar. Silakan masuk.');

  const salt = randomHex(16);
  const id = uid('u');
  await env.DB.prepare(
    `INSERT INTO users (id,email,password_hash,password_salt,name,role,region,org,phone,created_at)
     VALUES (?,?,?,?,?,?,?,?,?,?)`,
  )
    .bind(id, email, await hashPassword(password, salt), salt, name, role, region, org, phone, Date.now())
    .run();

  const recoveryCode = await saveRecoveryCode(env, id);
  const user = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(id).first();
  const token = await createSession(env, id);
  return json(
    { user: publicUser(user), recoveryCode },
    201,
    sessionHeaders(request, token),
  );
}

async function login(request: Request, env: Env, data: any): Promise<Response> {
  const email = validEmail(data.email);
  const password = asString(data.password, 'Kata sandi', 1, 128);
  const ip = clientIp(request);

  // Batas dicatat per email+perangkat (dan per IP), bukan per email saja.
  // Dengan begitu percobaan gagal orang lain tidak mengunci pemilik akun.
  const pairKey = `login:${email}:${ip}`;
  const ipKey = `login-ip:${ip}`;
  const emailKey = `login-email:${email}`;
  await cleanupExpiredThrottle(env);

  const user = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
  let valid = false;
  if (user) {
    valid = await verifyPassword(password, user.password_salt, user.password_hash);
  } else {
    // Jalankan PBKDF2 juga untuk email yang tidak terdaftar agar waktu respons setara.
    await hashPassword(password, '00000000000000000000000000000000');
  }

  // Kredensial benar selalu diloloskan, bahkan bila perangkat/IP ini sudah
  // mengumpulkan percobaan gagal. Batas hanya menahan tebakan yang salah.
  if (!valid) {
    const blocked = await blockedUntil(env, [
      { key: pairKey, max: LOGIN_MAX_ATTEMPTS },
      { key: ipKey, max: LOGIN_IP_MAX_ATTEMPTS },
      { key: emailKey, max: LOGIN_EMAIL_MAX_ATTEMPTS },
    ]);
    if (blocked) throw new HttpError(429, limitMessage(blocked));

    const attempt = await recordFailure(env, pairKey);
    await Promise.all([recordFailure(env, ipKey), recordFailure(env, emailKey)]);
    const remaining = Math.max(0, LOGIN_MAX_ATTEMPTS - attempt.count);
    throw new HttpError(
      401,
      remaining > 0
        ? `Email atau kata sandi salah. Sisa ${remaining} percobaan dari perangkat ini.`
        : 'Terlalu banyak percobaan gagal dari perangkat ini. Tunggu 15 menit lalu coba lagi.',
    );
  }

  await clearFailures(env, [pairKey, ipKey, emailKey]);
  const token = await createSession(env, user.id);
  return json({ user: publicUser(user) }, 200, sessionHeaders(request, token));
}

async function changePassword(request: Request, env: Env, data: any): Promise<Response> {
  const user = await requireUser(env, request);
  const current = asString(data.currentPassword, 'Kata sandi saat ini', 1, 128);
  const next = validPassword(data.newPassword);
  const key = `password:${user.id}`;

  if (!(await verifyPassword(current, user.password_salt, user.password_hash))) {
    await cleanupExpiredThrottle(env);
    const blocked = await blockedUntil(env, [{ key, max: PASSWORD_MAX_ATTEMPTS }]);
    if (blocked) throw new HttpError(429, limitMessage(blocked));
    const attempt = await recordFailure(env, key);
    const remaining = Math.max(0, PASSWORD_MAX_ATTEMPTS - attempt.count);
    throw new HttpError(
      401,
      remaining > 0
        ? `Kata sandi saat ini salah. Sisa ${remaining} percobaan.`
        : 'Terlalu banyak percobaan gagal. Tunggu 15 menit lalu coba lagi.',
    );
  }
  if (current === next) {
    throw new HttpError(400, 'Kata sandi baru harus berbeda dari kata sandi saat ini.');
  }

  const salt = randomHex(16);
  const tokenHash = await sha256(readCookie(request, COOKIE) ?? '');
  await env.DB.batch([
    env.DB.prepare('UPDATE users SET password_hash = ?, password_salt = ? WHERE id = ?').bind(
      await hashPassword(next, salt),
      salt,
      user.id,
    ),
    // Akhiri sesi di perangkat lain; sesi yang sedang dipakai tetap hidup.
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?').bind(
      user.id,
      tokenHash,
    ),
  ]);
  await clearFailures(env, [key]);
  return json({ ok: true });
}

async function resetPassword(request: Request, env: Env, data: any): Promise<Response> {
  const email = validEmail(data.email);
  const code = normalizeRecoveryCode(asString(data.code, 'Kode pemulihan', 8, 40));
  const newPassword = validPassword(data.newPassword);
  const ip = clientIp(request);

  const pairKey = `reset:${email}:${ip}`;
  const ipKey = `reset-ip:${ip}`;
  const emailKey = `reset-email:${email}`;

  const row = await findRecovery(email, env);
  let valid = false;
  if (row) {
    valid = await verifyPassword(code, row.code_salt, row.code_hash);
  } else {
    // Waktu respons setara untuk email tanpa kode pemulihan.
    await hashPassword(code, '00000000000000000000000000000000');
  }

  if (!valid) {
    await cleanupExpiredThrottle(env);
    const blocked = await blockedUntil(env, [
      { key: pairKey, max: RESET_MAX_ATTEMPTS },
      { key: ipKey, max: RESET_IP_MAX_ATTEMPTS },
      { key: emailKey, max: RESET_EMAIL_MAX_ATTEMPTS },
    ]);
    if (blocked) throw new HttpError(429, limitMessage(blocked));
    const attempt = await recordFailure(env, pairKey);
    await Promise.all([recordFailure(env, ipKey), recordFailure(env, emailKey)]);
    const remaining = Math.max(0, RESET_MAX_ATTEMPTS - attempt.count);
    throw new HttpError(
      401,
      remaining > 0
        ? `Email atau kode pemulihan salah. Sisa ${remaining} percobaan.`
        : 'Terlalu banyak percobaan gagal. Tunggu 15 menit lalu coba lagi.',
    );
  }

  const salt = randomHex(16);
  await env.DB.batch([
    env.DB.prepare('UPDATE users SET password_hash = ?, password_salt = ? WHERE id = ?').bind(
      await hashPassword(newPassword, salt),
      salt,
      row.id,
    ),
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(row.id),
    env.DB.prepare('DELETE FROM recovery_codes WHERE user_id = ?').bind(row.id),
  ]);
  await clearFailures(env, [pairKey, ipKey, emailKey]);
  return json({ ok: true });
}

export async function handleAuthRoute(
  request: Request,
  env: Env,
  path: string,
  method: string,
): Promise<Response | null> {
  if (path === '/api/auth/register' && method === 'POST') {
    return register(request, env, await readJson(request));
  }

  if (path === '/api/auth/login' && method === 'POST') {
    return login(request, env, await readJson(request));
  }

  if (path === '/api/auth/logout' && method === 'POST') {
    const token = readCookie(request, COOKIE);
    if (token) {
      await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run();
    }
    return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie(request, '', 0) });
  }

  if (path === '/api/auth/me' && method === 'GET') {
    const user = await requireUser(env, request).catch(() => null);
    return json({ user: user ? publicUser(user) : null });
  }

  if (path === '/api/auth/change-password' && method === 'POST') {
    return changePassword(request, env, await readJson(request));
  }

  if (path === '/api/auth/recovery' && method === 'POST') {
    const user = await requireUser(env, request);
    return json({ code: await saveRecoveryCode(env, user.id) });
  }

  if (path === '/api/auth/reset' && method === 'POST') {
    return resetPassword(request, env, await readJson(request));
  }

  return null;
}
