/** Utilitas HTTP dan validasi payload yang dipakai semua rute API. */

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function json(
  data: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...extraHeaders,
    },
  });
}

export async function readJson(request: Request): Promise<any> {
  try {
    return await request.json();
  } catch {
    throw new HttpError(400, 'Body permintaan tidak valid');
  }
}

export function uid(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().replace(/-/g, '').slice(0, 14)}`;
}

export const ROLES = [
  'petani',
  'pedagang',
  'distributor',
  'rumah_tangga',
  'umkm',
  'komunitas',
  'peternak',
] as const;

export const GRADES = ['A', 'B', 'C', 'D', 'E'] as const;
export const STORAGES = ['suhu_ruang', 'kulkas', 'freezer'] as const;
export const CATEGORIES = ['Sayur', 'Buah', 'Beras & Biji', 'Protein', 'Bumbu', 'Olahan'] as const;

export function asString(value: unknown, field: string, min = 0, max = 240): string {
  if (typeof value !== 'string') throw new HttpError(400, `${field} tidak valid`);
  const clean = value.trim();
  if (clean.length < min) throw new HttpError(400, `${field} minimal ${min} karakter`);
  if (clean.length > max) throw new HttpError(400, `${field} terlalu panjang`);
  return clean;
}

export function asNumber(value: unknown, field: string, min: number, max: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n) || n < min || n > max) {
    throw new HttpError(400, `${field} harus antara ${min} dan ${max}`);
  }
  return n;
}

export function validEmail(value: unknown): string {
  const email = asString(value, 'Email', 5, 160).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    throw new HttpError(400, 'Format email tidak valid');
  }
  return email;
}

export function validPassword(value: unknown): string {
  if (typeof value !== 'string' || value.length < 8) {
    throw new HttpError(400, 'Kata sandi minimal 8 karakter');
  }
  if (value.length > 128) throw new HttpError(400, 'Kata sandi terlalu panjang');
  return value;
}

export function validRole(value: unknown): string {
  if (typeof value !== 'string' || !(ROLES as readonly string[]).includes(value)) {
    throw new HttpError(400, 'Peran tidak valid');
  }
  return value;
}
