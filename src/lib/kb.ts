import type { Category, Grade, Role, Storage } from './types';

export const ROLES: Record<
  Role,
  { label: string; short: string; group: 'penjual' | 'pembeli'; desc: string; emoji: string }
> = {
  petani: {
    label: 'Petani',
    short: 'Petani',
    group: 'penjual',
    desc: 'Jual hasil panen yang tak terserap pasar',
    emoji: '🌱',
  },
  pedagang: {
    label: 'Pedagang Pasar',
    short: 'Pedagang',
    group: 'penjual',
    desc: 'Selamatkan stok yang belum habis terjual',
    emoji: '🏪',
  },
  distributor: {
    label: 'Distributor',
    short: 'Distributor',
    group: 'penjual',
    desc: 'Salurkan surplus gudang ke jaringan pembeli',
    emoji: '🚚',
  },
  rumah_tangga: {
    label: 'Rumah Tangga',
    short: 'Rumah Tangga',
    group: 'pembeli',
    desc: 'Belanja bahan pangan segar lebih hemat',
    emoji: '🏠',
  },
  umkm: {
    label: 'UMKM Kuliner',
    short: 'UMKM',
    group: 'pembeli',
    desc: 'Dapatkan bahan baku dengan harga kompetitif',
    emoji: '🍜',
  },
  komunitas: {
    label: 'Komunitas Sosial',
    short: 'Komunitas',
    group: 'pembeli',
    desc: 'Pasok kebutuhan dapur sosial & berbagi',
    emoji: '🤝',
  },
  peternak: {
    label: 'Peternak',
    short: 'Peternak',
    group: 'pembeli',
    desc: 'Ambil pakan ternak dengan biaya rendah',
    emoji: '🐐',
  },
};

export const GRADE_INFO: Record<
  Grade,
  {
    label: string;
    condition: string;
    purpose: string;
    short: string;
    factor: number;
    roles: Role[];
    tone: string;
  }
> = {
  A: {
    label: 'Grade A',
    condition: 'Sangat baik',
    purpose: 'Penjualan reguler',
    short: 'Penjualan reguler',
    factor: 1,
    roles: ['rumah_tangga', 'umkm'],
    tone: 'a',
  },
  B: {
    label: 'Grade B',
    condition: 'Baik',
    purpose: 'Diskon ringan',
    short: 'Diskon ringan',
    factor: 0.85,
    roles: ['rumah_tangga', 'umkm'],
    tone: 'b',
  },
  C: {
    label: 'Grade C',
    condition: 'Layak konsumsi',
    purpose: 'Diskon sedang',
    short: 'Diskon sedang',
    factor: 0.7,
    roles: ['umkm', 'komunitas', 'rumah_tangga'],
    tone: 'c',
  },
  D: {
    label: 'Grade D',
    condition: 'Menjelang akhir masa simpan',
    purpose: 'Diskon tinggi',
    short: 'Diskon tinggi',
    factor: 0.5,
    roles: ['komunitas', 'rumah_tangga'],
    tone: 'd',
  },
  E: {
    label: 'Grade E',
    condition: 'Tidak layak konsumsi manusia',
    purpose: 'Peternakan / kompos',
    short: 'Pakan & kompos',
    factor: 0.15,
    roles: ['peternak'],
    tone: 'e',
  },
};

export const GRADE_ORDER: Grade[] = ['A', 'B', 'C', 'D', 'E'];

export const STORAGE_INFO: Record<Storage, { label: string; desc: string; factor: number; emoji: string }> = {
  suhu_ruang: { label: 'Suhu ruang', desc: '25–30°C, terbuka', factor: 0.72, emoji: '🌤️' },
  kulkas: { label: 'Kulkas / chiller', desc: '2–8°C', factor: 1, emoji: '❄️' },
  freezer: { label: 'Freezer', desc: '−18°C', factor: 1.25, emoji: '🧊' },
};

export const REGIONS = [
  'Jakarta Selatan',
  'Bandung',
  'Surabaya',
  'Yogyakarta',
  'Semarang',
];

export interface Commodity {
  key: string;
  name: string;
  emoji: string;
  category: Category;
  shelfLifeDays: number;
  basePrice: number;
}

export const COMMODITIES: Commodity[] = [
  { key: 'tomat', name: 'Tomat Segar', emoji: '🍅', category: 'Sayur', shelfLifeDays: 7, basePrice: 14000 },
  { key: 'bayam', name: 'Bayam Segar', emoji: '🥬', category: 'Sayur', shelfLifeDays: 3, basePrice: 10000 },
  { key: 'cabai', name: 'Cabai Merah', emoji: '🌶️', category: 'Bumbu', shelfLifeDays: 10, basePrice: 45000 },
  { key: 'pisang', name: 'Pisang Cavendish', emoji: '🍌', category: 'Buah', shelfLifeDays: 6, basePrice: 16000 },
  { key: 'kentang', name: 'Kentang Dieng', emoji: '🥔', category: 'Sayur', shelfLifeDays: 30, basePrice: 18000 },
  { key: 'jeruk', name: 'Jeruk Medan', emoji: '🍊', category: 'Buah', shelfLifeDays: 14, basePrice: 22000 },
  { key: 'bawang', name: 'Bawang Merah', emoji: '🧅', category: 'Bumbu', shelfLifeDays: 45, basePrice: 32000 },
  { key: 'jagung', name: 'Jagung Manis', emoji: '🌽', category: 'Sayur', shelfLifeDays: 5, basePrice: 12000 },
  { key: 'telur', name: 'Telur Ayam', emoji: '🥚', category: 'Protein', shelfLifeDays: 21, basePrice: 28000 },
  { key: 'ikan', name: 'Ikan Kembung', emoji: '🐟', category: 'Protein', shelfLifeDays: 2, basePrice: 35000 },
  { key: 'roti', name: 'Roti Tawar', emoji: '🍞', category: 'Olahan', shelfLifeDays: 4, basePrice: 20000 },
  { key: 'mangga', name: 'Mangga Harum Manis', emoji: '🥭', category: 'Buah', shelfLifeDays: 6, basePrice: 25000 },
  { key: 'wortel', name: 'Wortel Brastagi', emoji: '🥕', category: 'Sayur', shelfLifeDays: 21, basePrice: 15000 },
  { key: 'beras', name: 'Beras Medium', emoji: '🌾', category: 'Beras & Biji', shelfLifeDays: 120, basePrice: 13000 },
];

export function commodityByKey(key: string): Commodity | undefined {
  return COMMODITIES.find((c) => c.key === key);
}

export const GRADE_THRESHOLD: Record<Grade, number> = { A: 85, B: 70, C: 55, D: 40, E: 0 };

export function gradeFromScore(score: number): Grade {
  if (score >= 85) return 'A';
  if (score >= 70) return 'B';
  if (score >= 55) return 'C';
  if (score >= 40) return 'D';
  return 'E';
}

export function priceFor(basePrice: number, grade: Grade): number {
  return Math.round((basePrice * GRADE_INFO[grade].factor) / 100) * 100;
}

export function nextGrade(grade: Grade): Grade | null {
  const i = GRADE_ORDER.indexOf(grade);
  return i < GRADE_ORDER.length - 1 ? GRADE_ORDER[i + 1] : null;
}

/**
 * Food Rescue Timer: estimasi jam sebelum produk turun ke grade berikutnya.
 * Menggabungkan Food Health Score dengan knowledge base umur simpan komoditas
 * dan kondisi penyimpanan.
 */
export function rescueHours(
  score: number,
  grade: Grade,
  shelfLifeDays: number,
  storage: Storage,
): number {
  const life = shelfLifeDays * STORAGE_INFO[storage].factor;
  // Penurunan skor 60 poin (100 → 40) sepanjang 90% umur simpan efektif.
  const scorePerHour = 60 / (life * 24 * 0.9);
  if (grade === 'E') return Math.max(3, life * 24 * 0.12);
  const target = GRADE_THRESHOLD[grade];
  const hours = (score - target) / scorePerHour;
  return Math.max(1.2, Math.round(hours * 10) / 10);
}

export function scoreAfterDowngrade(grade: Grade): number {
  return Math.max(18, GRADE_THRESHOLD[grade] - 1);
}

export interface MatchCandidate {
  role: Role;
  label: string;
  score: number;
  reason: string;
}

/** Smart Matching: jenis pengguna terbaik untuk tiap grade. */
export function recommendedRoles(grade: Grade, region: string): MatchCandidate[] {
  const base = GRADE_INFO[grade].roles;
  const list = base.map((role, i) => ({
    role,
    label: ROLES[role].label,
    score: 96 - i * 9,
    reason:
      role === 'peternak'
        ? 'Cocok sebagai pakan ternak, biaya per kg paling rendah'
        : role === 'umkm'
          ? 'Prioritas jalur pengolahan bahan baku kuliner'
          : role === 'komunitas'
            ? 'Dapur sosial dapat menyalurkan dalam porsi besar'
            : `Kebutuhan rumah tangga di ${region} tinggi`,
  }));
  return list;
}

export const BASE_DEMAND: Record<string, number> = {
  'Jakarta Selatan': 95,
  Bandung: 120,
  Surabaya: 82,
  Yogyakarta: 70,
  Semarang: 58,
};
