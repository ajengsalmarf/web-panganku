/**
 * Batas percobaan gagal berbasis tabel D1.
 *
 * Aturan penting: batas hanya menahan percobaan dengan kredensial SALAH.
 * Kredensial yang benar selalu diloloskan, jadi percobaan orang lain tidak
 * bisa mengunci pemilik akun yang tahu kata sandinya.
 */

interface Env {
  DB: any;
}

export const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;

export interface AttemptState {
  count: number;
  resetAt: number;
}

/** Hapus kunci yang jendelanya sudah lewat agar tabel tidak menumpuk. */
export async function cleanupExpiredThrottle(env: Env): Promise<void> {
  await env.DB.prepare('DELETE FROM throttle WHERE reset_at <= ?').bind(Date.now()).run();
}

export async function attemptState(env: Env, key: string): Promise<AttemptState> {
  const row = await env.DB.prepare('SELECT count, reset_at FROM throttle WHERE key = ?')
    .bind(key)
    .first();
  if (!row || Number(row.reset_at) <= Date.now()) return { count: 0, resetAt: 0 };
  return { count: Number(row.count), resetAt: Number(row.reset_at) };
}

/** Kunci yang sudah mencapai batas; kembalikan waktu reset paling lama. */
export async function blockedUntil(
  env: Env,
  checks: Array<{ key: string; max: number }>,
): Promise<number> {
  let latest = 0;
  for (const { key, max } of checks) {
    const { count, resetAt } = await attemptState(env, key);
    if (count >= max) latest = Math.max(latest, resetAt);
  }
  return latest;
}

export async function recordFailure(env: Env, key: string): Promise<AttemptState> {
  const current = await attemptState(env, key);
  const next = current.count
    ? { count: current.count + 1, resetAt: current.resetAt }
    : { count: 1, resetAt: Date.now() + ATTEMPT_WINDOW_MS };
  await env.DB.prepare(
    `INSERT INTO throttle (key,count,reset_at) VALUES (?,?,?)
     ON CONFLICT(key) DO UPDATE SET count = excluded.count, reset_at = excluded.reset_at`,
  )
    .bind(key, next.count, next.resetAt)
    .run();
  return next;
}

export async function clearFailures(env: Env, keys: string[]): Promise<void> {
  const unique = [...new Set(keys)];
  if (!unique.length) return;
  await env.DB.batch(unique.map((key) => env.DB.prepare('DELETE FROM throttle WHERE key = ?').bind(key)));
}

export function minutesLeft(resetAt: number): number {
  return Math.max(1, Math.ceil((resetAt - Date.now()) / 60000));
}

export function limitMessage(resetAt: number): string {
  return `Terlalu banyak percobaan gagal. Coba lagi dalam ${minutesLeft(resetAt)} menit.`;
}
