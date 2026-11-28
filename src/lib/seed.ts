import { nextGrade, rescueHours, scoreAfterDowngrade } from './kb';
import type { Category, FoodRequest, Grade, Order, Product, Role, State, Storage, User } from './types';
import { uid } from './utils';

export const DEMO_USER: User = {
  id: 'u-demo',
  email: 'demo@panganku.id',
  name: 'Bu Wati',
  role: 'pedagang',
  region: 'Bandung',
  org: 'Pasar Kosambi',
  phone: '0812 3456 7890',
};

export const PLATFORM_BASE = { kg: 2847, meals: 7117, co2: 5125 };

/**
 * Kontak WhatsApp penjual contoh. Penjual seed tidak punya akun login, jadi nomornya
 * disimpan di sini dan dipakai saat pembeli butuh detail pembayaran.
 */
export const SEED_SELLER_CONTACTS: Record<string, string> = {
  's-rina': '0813 2177 4488',
  's-segarjaya': '0812 3301 7745',
  's-koperasi': '0857 2910 6634',
  's-giwangan': '0858 4211 9032',
  's-sinar': '0813 3988 2210',
  's-muara': '0856 7712 4489',
};

export interface SeedProduct {
  name: string;
  emoji: string;
  category: Category;
  sellerId: string;
  sellerName: string;
  sellerRole: Role;
  region: string;
  basePrice: number;
  stockKg: number;
  grade: Grade;
  score: number;
  storage: Storage;
  shelfLifeDays: number;
  leftHours: number;
  ageHours: number;
  note: string;
  wishlist?: number;
}

export const SEED_PRODUCTS: SeedProduct[] = [
  {
    name: 'Tomat Segar',
    emoji: '🍅',
    category: 'Sayur',
    sellerId: 'me',
    sellerName: 'Bu Wati',
    sellerRole: 'pedagang',
    region: 'Bandung',
    basePrice: 14000,
    stockKg: 42,
    grade: 'C',
    score: 63,
    storage: 'kulkas',
    shelfLifeDays: 7,
    leftHours: 48,
    ageHours: 22,
    note: 'Sisa jualan pagi di Pasar Kosambi. Sebagian permukaan mulai lembek, cocok untuk olahan.',
    wishlist: 12,
  },
  {
    name: 'Cabai Merah',
    emoji: '🌶️',
    category: 'Bumbu',
    sellerId: 'me',
    sellerName: 'Bu Wati',
    sellerRole: 'pedagang',
    region: 'Bandung',
    basePrice: 45000,
    stockKg: 18,
    grade: 'B',
    score: 78,
    storage: 'kulkas',
    shelfLifeDays: 10,
    leftHours: 120,
    ageHours: 30,
    note: 'Tangkai masih segar, sebagian kecil mulai keriput. Aroma normal.',
    wishlist: 21,
  },
  {
    name: 'Jeruk Medan',
    emoji: '🍊',
    category: 'Buah',
    sellerId: 'me',
    sellerName: 'Bu Wati',
    sellerRole: 'pedagang',
    region: 'Bandung',
    basePrice: 22000,
    stockKg: 60,
    grade: 'A',
    score: 91,
    storage: 'kulkas',
    shelfLifeDays: 14,
    leftHours: 400,
    ageHours: 8,
    note: 'Sortiran manis, kulit mulus. Aman untuk penjualan reguler.',
    wishlist: 18,
  },
  {
    name: 'Bayam Segar',
    emoji: '🥬',
    category: 'Sayur',
    sellerId: 's-rina',
    sellerName: 'Bu Rina',
    sellerRole: 'petani',
    region: 'Jakarta Selatan',
    basePrice: 10000,
    stockKg: 18,
    grade: 'D',
    score: 47,
    storage: 'kulkas',
    shelfLifeDays: 3,
    leftHours: 36,
    ageHours: 44,
    note: 'Panen kemarin, daun mulai menguning. Urgent untuk dapur sosial.',
    wishlist: 9,
  },
  {
    name: 'Pisang Cavendish',
    emoji: '🍌',
    category: 'Buah',
    sellerId: 's-segarjaya',
    sellerName: 'CV Segar Jaya',
    sellerRole: 'distributor',
    region: 'Surabaya',
    basePrice: 16000,
    stockKg: 35,
    grade: 'B',
    score: 77,
    storage: 'suhu_ruang',
    shelfLifeDays: 6,
    leftHours: 96,
    ageHours: 26,
    note: 'Sudah matang penuh, manis. Beberapa bercak cokelat di kulit.',
    wishlist: 14,
  },
  {
    name: 'Kentang Dieng',
    emoji: '🥔',
    category: 'Sayur',
    sellerId: 's-koperasi',
    sellerName: 'Koperasi Tani Dieng',
    sellerRole: 'petani',
    region: 'Semarang',
    basePrice: 18000,
    stockKg: 120,
    grade: 'A',
    score: 92,
    storage: 'suhu_ruang',
    shelfLifeDays: 30,
    leftHours: 720,
    ageHours: 12,
    note: 'Ukuran sedang, kulit bersih, tidak bertunas.',
    wishlist: 8,
  },
  {
    name: 'Telur Ayam',
    emoji: '🥚',
    category: 'Protein',
    sellerId: 's-giwangan',
    sellerName: 'Pasar Giwangan',
    sellerRole: 'pedagang',
    region: 'Yogyakarta',
    basePrice: 28000,
    stockKg: 80,
    grade: 'A',
    score: 89,
    storage: 'kulkas',
    shelfLifeDays: 21,
    leftHours: 600,
    ageHours: 20,
    note: 'Telur segar dari kandang mitra, kemasan rapi.',
    wishlist: 25,
  },
  {
    name: 'Roti Tawar',
    emoji: '🍞',
    category: 'Olahan',
    sellerId: 's-sinar',
    sellerName: 'Toko Roti Sinar',
    sellerRole: 'distributor',
    region: 'Surabaya',
    basePrice: 20000,
    stockKg: 12,
    grade: 'D',
    score: 44,
    storage: 'suhu_ruang',
    shelfLifeDays: 4,
    leftHours: 30,
    ageHours: 60,
    note: 'Produksi 2 hari lalu, tekstur masih lembut. Segera salurkan.',
    wishlist: 11,
  },
  {
    name: 'Jagung Manis',
    emoji: '🌽',
    category: 'Sayur',
    sellerId: 's-giwangan',
    sellerName: 'Pasar Giwangan',
    sellerRole: 'pedagang',
    region: 'Yogyakarta',
    basePrice: 12000,
    stockKg: 50,
    grade: 'B',
    score: 74,
    storage: 'kulkas',
    shelfLifeDays: 5,
    leftHours: 96,
    ageHours: 18,
    note: 'Biji masih padat dan manis, kelobot sedikit kering.',
    wishlist: 6,
  },
  {
    name: 'Ikan Kembung',
    emoji: '🐟',
    category: 'Protein',
    sellerId: 's-muara',
    sellerName: 'Pasar Ikan Muara',
    sellerRole: 'pedagang',
    region: 'Jakarta Selatan',
    basePrice: 35000,
    stockKg: 15,
    grade: 'D',
    score: 48,
    storage: 'freezer',
    shelfLifeDays: 2,
    leftHours: 30,
    ageHours: 16,
    note: 'Tangkapan pagi, mata masih jernih. Prioritaskan pengolahan hari ini.',
    wishlist: 17,
  },
  {
    name: 'Bawang Merah',
    emoji: '🧅',
    category: 'Bumbu',
    sellerId: 's-koperasi',
    sellerName: 'Koperasi Tani Dieng',
    sellerRole: 'petani',
    region: 'Semarang',
    basePrice: 32000,
    stockKg: 100,
    grade: 'A',
    score: 94,
    storage: 'suhu_ruang',
    shelfLifeDays: 45,
    leftHours: 1440,
    ageHours: 36,
    note: 'Kering sempurna, siap simpan jangka panjang.',
    wishlist: 19,
  },
  {
    name: 'Mangga Harum Manis',
    emoji: '🥭',
    category: 'Buah',
    sellerId: 's-segarjaya',
    sellerName: 'CV Segar Jaya',
    sellerRole: 'distributor',
    region: 'Surabaya',
    basePrice: 25000,
    stockKg: 28,
    grade: 'E',
    score: 30,
    storage: 'suhu_ruang',
    shelfLifeDays: 6,
    leftHours: 24,
    ageHours: 90,
    note: 'Sangat lembek dan berbau fermentasi. Dialihkan ke pakan ternak atau kompos.',
    wishlist: 3,
  },
  {
    name: 'Wortel Brastagi',
    emoji: '🥕',
    category: 'Sayur',
    sellerId: 's-koperasi',
    sellerName: 'Koperasi Tani Dieng',
    sellerRole: 'petani',
    region: 'Semarang',
    basePrice: 15000,
    stockKg: 40,
    grade: 'C',
    score: 58,
    storage: 'kulkas',
    shelfLifeDays: 21,
    leftHours: 120,
    ageHours: 190,
    note: 'Beberapa umbi mulai lentur, rasa masih baik untuk olahan.',
    wishlist: 7,
  },
];

function makePrice(basePrice: number, grade: Grade): number {
  const factor = { A: 1, B: 0.85, C: 0.7, D: 0.5, E: 0.15 }[grade];
  return Math.round((basePrice * factor) / 100) * 100;
}

function makeProduct(seed: SeedProduct, now: number): Product {
  return {
    id: uid('p'),
    name: seed.name,
    emoji: seed.emoji,
    category: seed.category,
    sellerId: seed.sellerId,
    sellerName: seed.sellerName,
    sellerRole: seed.sellerRole,
    region: seed.region,
    basePrice: seed.basePrice,
    stockKg: seed.stockKg,
    initialStockKg: seed.stockKg,
    grade: seed.grade,
    healthScore: seed.score,
    storage: seed.storage,
    shelfLifeDays: seed.shelfLifeDays,
    createdAt: now - seed.ageHours * 3600000,
    rescueAt: now + seed.leftHours * 3600000,
    note: seed.note,
    wishlist: seed.wishlist ?? 0,
  };
}

export const SEED_REQUESTS: Array<{
  buyerName: string;
  role: Role;
  commodityKey: string;
  commodityName: string;
  emoji: string;
  qtyKg: number;
  maxPrice: number;
  region: string;
  needsInHours: number;
  note: string;
}> = [
  {
    buyerName: 'Rani Puspita',
    role: 'rumah_tangga',
    commodityKey: 'tomat',
    commodityName: 'Tomat Segar',
    emoji: '🍅',
    qtyKg: 5,
    maxPrice: 12000,
    region: 'Jakarta Selatan',
    needsInHours: 24,
    note: 'Untuk kebutuhan dapur mingguan, dicari yang masih layak konsumsi.',
  },
  {
    buyerName: 'Warung Bu Tini',
    role: 'umkm',
    commodityKey: 'cabai',
    commodityName: 'Cabai Merah',
    emoji: '🌶️',
    qtyKg: 15,
    maxPrice: 35000,
    region: 'Bandung',
    needsInHours: 20,
    note: 'Bahan sambal harian, butuh pasokan rutin tiap pekan.',
  },
  {
    buyerName: 'Komunitas Berbagi',
    role: 'komunitas',
    commodityKey: 'bayam',
    commodityName: 'Bayam Segar',
    emoji: '🥬',
    qtyKg: 30,
    maxPrice: 6000,
    region: 'Surabaya',
    needsInHours: 8,
    note: 'Untuk dapur umum hari Minggu, butuh sayuran dalam jumlah besar.',
  },
  {
    buyerName: 'Peternak Lembah',
    role: 'peternak',
    commodityKey: 'mangga',
    commodityName: 'Mangga Harum Manis',
    emoji: '🥭',
    qtyKg: 60,
    maxPrice: 4000,
    region: 'Surabaya',
    needsInHours: 12,
    note: 'Pakan tambahan untuk ternak kambing, menerima buah lewat matang.',
  },
  {
    buyerName: 'Katering Sehat',
    role: 'umkm',
    commodityKey: 'kentang',
    commodityName: 'Kentang Dieng',
    emoji: '🥔',
    qtyKg: 30,
    maxPrice: 15000,
    region: 'Yogyakarta',
    needsInHours: 48,
    note: 'Bahan menu harian katering, prioritas harga kompetitif.',
  },
  {
    buyerName: 'Bu Wati',
    role: 'pedagang',
    commodityKey: 'jeruk',
    commodityName: 'Jeruk Medan',
    emoji: '🍊',
    qtyKg: 10,
    maxPrice: 18000,
    region: 'Bandung',
    needsInHours: 48,
    note: 'Titip jual di lapak, cari jeruk dengan grade baik.',
  },
];

export function seedState(now: number): State {
  const products = SEED_PRODUCTS.map((p) => makeProduct(p, now));

  const requests: FoodRequest[] = SEED_REQUESTS.map((r) => ({
    id: uid('req'),
    buyerName: r.buyerName,
    role: r.role,
    commodityKey: r.commodityKey,
    commodityName: r.commodityName,
    emoji: r.emoji,
    qtyKg: r.qtyKg,
    maxPrice: r.maxPrice,
    region: r.region,
    neededAt: now + r.needsInHours * 3600000,
    note: r.note,
    status: 'terbuka',
    createdAt: now - Math.floor(Math.random() * 8 + 1) * 3600000,
  }));

  const tomat = products.find((p) => p.name === 'Tomat Segar')!;
  const kentang = products.find((p) => p.name === 'Kentang Dieng')!;
  const cabai = products.find((p) => p.name === 'Cabai Merah')!;

  const orders: Order[] = [
    {
      id: uid('ord'),
      code: 'PNK-2481',
      items: [
        {
          productId: tomat.id,
          name: tomat.name,
          emoji: tomat.emoji,
          grade: tomat.grade,
          qty: 3,
          unitPrice: makePrice(tomat.basePrice, tomat.grade),
          savings: (tomat.basePrice - makePrice(tomat.basePrice, tomat.grade)) * 3,
        },
      ],
      total: makePrice(tomat.basePrice, tomat.grade) * 3,
      savings: (tomat.basePrice - makePrice(tomat.basePrice, tomat.grade)) * 3,
      status: 'selesai',
      mode: 'ambil',
      address: 'Pasar Kosambi, Bandung',
      paymentMethod: 'cod',
      paymentStatus: 'dibayar',
      shipping: 0,
      grandTotal: makePrice(tomat.basePrice, tomat.grade) * 3,
      phone: DEMO_USER.phone,
      note: '',
      updatedAt: now - 2 * 86400000,
      events: [],
      sellers: [],
      createdAt: now - 2 * 86400000,
      buyerName: DEMO_USER.name,
    },
    {
      id: uid('ord'),
      code: 'PNK-2482',
      items: [
        {
          productId: kentang.id,
          name: kentang.name,
          emoji: kentang.emoji,
          grade: kentang.grade,
          qty: 5,
          unitPrice: makePrice(kentang.basePrice, kentang.grade),
          savings: 0,
        },
      ],
      total: makePrice(kentang.basePrice, kentang.grade) * 5,
      savings: 0,
      status: 'siap',
      mode: 'kirim',
      address: 'Jl. Ahmad Yani No. 24, Bandung',
      paymentMethod: 'transfer',
      paymentStatus: 'dibayar',
      shipping: 8000,
      grandTotal: makePrice(kentang.basePrice, kentang.grade) * 5 + 8000,
      phone: DEMO_USER.phone,
      note: '',
      updatedAt: now - 86400000,
      events: [],
      sellers: [],
      createdAt: now - 86400000,
      buyerName: DEMO_USER.name,
    },
  ];

  // Pastikan stok cabai & tomat tidak negatif karena pesanan contoh.
  void cabai;

  return {
    user: { ...DEMO_USER },
    products,
    orders,
    sales: [],
    requests,
    cart: [],
    wishlist: [],
    clockOffset: 0,
  };
}

/**
 * Turunkan grade produk yang sudah melewati Food Rescue Timer,
 * lalu hitung ulang timer untuk grade berikutnya.
 */
export function normalizeProducts(products: Product[], at: number): Product[] {
  let changed = false;
  const out = products.map((product) => {
    let current = product;
    let guard = 0;
    while (current.grade !== 'E' && at >= current.rescueAt && guard < 5) {
      const ng = nextGrade(current.grade);
      if (!ng) break;
      const score = scoreAfterDowngrade(ng);
      const hours = rescueHours(score, ng, current.shelfLifeDays, current.storage);
      current = {
        ...current,
        grade: ng,
        healthScore: score,
        rescueAt: current.rescueAt + hours * 3600000,
      };
      changed = true;
      guard += 1;
    }
    return current;
  });
  if (!changed) return products;
  // grade terbaru dapat mengubah harga, harga dihitung ulang saat render
  return out;
}
