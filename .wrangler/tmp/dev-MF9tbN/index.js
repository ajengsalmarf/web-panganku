var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker-build/index.js
var GRADE_INFO = {
  A: {
    label: "Grade A",
    condition: "Sangat baik",
    purpose: "Penjualan reguler",
    short: "Penjualan reguler",
    factor: 1,
    roles: ["rumah_tangga", "umkm"],
    tone: "a"
  },
  B: {
    label: "Grade B",
    condition: "Baik",
    purpose: "Diskon ringan",
    short: "Diskon ringan",
    factor: 0.85,
    roles: ["rumah_tangga", "umkm"],
    tone: "b"
  },
  C: {
    label: "Grade C",
    condition: "Layak konsumsi",
    purpose: "Diskon sedang",
    short: "Diskon sedang",
    factor: 0.7,
    roles: ["umkm", "komunitas", "rumah_tangga"],
    tone: "c"
  },
  D: {
    label: "Grade D",
    condition: "Menjelang akhir masa simpan",
    purpose: "Diskon tinggi",
    short: "Diskon tinggi",
    factor: 0.5,
    roles: ["komunitas", "rumah_tangga"],
    tone: "d"
  },
  E: {
    label: "Grade E",
    condition: "Tidak layak konsumsi manusia",
    purpose: "Peternakan / kompos",
    short: "Pakan & kompos",
    factor: 0.15,
    roles: ["peternak"],
    tone: "e"
  }
};
var GRADE_ORDER = ["A", "B", "C", "D", "E"];
var STORAGE_INFO = {
  suhu_ruang: { label: "Suhu ruang", desc: "25\u201330\xB0C, terbuka", factor: 0.72, emoji: "\u{1F324}\uFE0F" },
  kulkas: { label: "Kulkas / chiller", desc: "2\u20138\xB0C", factor: 1, emoji: "\u2744\uFE0F" },
  freezer: { label: "Freezer", desc: "\u221218\xB0C", factor: 1.25, emoji: "\u{1F9CA}" }
};
var GRADE_THRESHOLD = { A: 85, B: 70, C: 55, D: 40, E: 0 };
function priceFor(basePrice, grade) {
  return Math.round(basePrice * GRADE_INFO[grade].factor / 100) * 100;
}
__name(priceFor, "priceFor");
function nextGrade(grade) {
  const i = GRADE_ORDER.indexOf(grade);
  return i < GRADE_ORDER.length - 1 ? GRADE_ORDER[i + 1] : null;
}
__name(nextGrade, "nextGrade");
function rescueHours(score, grade, shelfLifeDays, storage) {
  const life = shelfLifeDays * STORAGE_INFO[storage].factor;
  const scorePerHour = 60 / (life * 24 * 0.9);
  if (grade === "E") return Math.max(3, life * 24 * 0.12);
  const target = GRADE_THRESHOLD[grade];
  const hours = (score - target) / scorePerHour;
  return Math.max(1.2, Math.round(hours * 10) / 10);
}
__name(rescueHours, "rescueHours");
function scoreAfterDowngrade(grade) {
  return Math.max(18, GRADE_THRESHOLD[grade] - 1);
}
__name(scoreAfterDowngrade, "scoreAfterDowngrade");
var SEED_SELLER_CONTACTS = {
  "s-rina": "0813 2177 4488",
  "s-segarjaya": "0812 3301 7745",
  "s-koperasi": "0857 2910 6634",
  "s-giwangan": "0858 4211 9032",
  "s-sinar": "0813 3988 2210",
  "s-muara": "0856 7712 4489"
};
var SEED_PRODUCTS = [
  {
    name: "Tomat Segar",
    emoji: "\u{1F345}",
    category: "Sayur",
    sellerId: "me",
    sellerName: "Bu Wati",
    sellerRole: "pedagang",
    region: "Bandung",
    basePrice: 14e3,
    stockKg: 42,
    grade: "C",
    score: 63,
    storage: "kulkas",
    shelfLifeDays: 7,
    leftHours: 48,
    ageHours: 22,
    note: "Sisa jualan pagi di Pasar Kosambi. Sebagian permukaan mulai lembek, cocok untuk olahan.",
    wishlist: 12
  },
  {
    name: "Cabai Merah",
    emoji: "\u{1F336}\uFE0F",
    category: "Bumbu",
    sellerId: "me",
    sellerName: "Bu Wati",
    sellerRole: "pedagang",
    region: "Bandung",
    basePrice: 45e3,
    stockKg: 18,
    grade: "B",
    score: 78,
    storage: "kulkas",
    shelfLifeDays: 10,
    leftHours: 120,
    ageHours: 30,
    note: "Tangkai masih segar, sebagian kecil mulai keriput. Aroma normal.",
    wishlist: 21
  },
  {
    name: "Jeruk Medan",
    emoji: "\u{1F34A}",
    category: "Buah",
    sellerId: "me",
    sellerName: "Bu Wati",
    sellerRole: "pedagang",
    region: "Bandung",
    basePrice: 22e3,
    stockKg: 60,
    grade: "A",
    score: 91,
    storage: "kulkas",
    shelfLifeDays: 14,
    leftHours: 400,
    ageHours: 8,
    note: "Sortiran manis, kulit mulus. Aman untuk penjualan reguler.",
    wishlist: 18
  },
  {
    name: "Bayam Segar",
    emoji: "\u{1F96C}",
    category: "Sayur",
    sellerId: "s-rina",
    sellerName: "Bu Rina",
    sellerRole: "petani",
    region: "Jakarta Selatan",
    basePrice: 1e4,
    stockKg: 18,
    grade: "D",
    score: 47,
    storage: "kulkas",
    shelfLifeDays: 3,
    leftHours: 36,
    ageHours: 44,
    note: "Panen kemarin, daun mulai menguning. Urgent untuk dapur sosial.",
    wishlist: 9
  },
  {
    name: "Pisang Cavendish",
    emoji: "\u{1F34C}",
    category: "Buah",
    sellerId: "s-segarjaya",
    sellerName: "CV Segar Jaya",
    sellerRole: "distributor",
    region: "Surabaya",
    basePrice: 16e3,
    stockKg: 35,
    grade: "B",
    score: 77,
    storage: "suhu_ruang",
    shelfLifeDays: 6,
    leftHours: 96,
    ageHours: 26,
    note: "Sudah matang penuh, manis. Beberapa bercak cokelat di kulit.",
    wishlist: 14
  },
  {
    name: "Kentang Dieng",
    emoji: "\u{1F954}",
    category: "Sayur",
    sellerId: "s-koperasi",
    sellerName: "Koperasi Tani Dieng",
    sellerRole: "petani",
    region: "Semarang",
    basePrice: 18e3,
    stockKg: 120,
    grade: "A",
    score: 92,
    storage: "suhu_ruang",
    shelfLifeDays: 30,
    leftHours: 720,
    ageHours: 12,
    note: "Ukuran sedang, kulit bersih, tidak bertunas.",
    wishlist: 8
  },
  {
    name: "Telur Ayam",
    emoji: "\u{1F95A}",
    category: "Protein",
    sellerId: "s-giwangan",
    sellerName: "Pasar Giwangan",
    sellerRole: "pedagang",
    region: "Yogyakarta",
    basePrice: 28e3,
    stockKg: 80,
    grade: "A",
    score: 89,
    storage: "kulkas",
    shelfLifeDays: 21,
    leftHours: 600,
    ageHours: 20,
    note: "Telur segar dari kandang mitra, kemasan rapi.",
    wishlist: 25
  },
  {
    name: "Roti Tawar",
    emoji: "\u{1F35E}",
    category: "Olahan",
    sellerId: "s-sinar",
    sellerName: "Toko Roti Sinar",
    sellerRole: "distributor",
    region: "Surabaya",
    basePrice: 2e4,
    stockKg: 12,
    grade: "D",
    score: 44,
    storage: "suhu_ruang",
    shelfLifeDays: 4,
    leftHours: 30,
    ageHours: 60,
    note: "Produksi 2 hari lalu, tekstur masih lembut. Segera salurkan.",
    wishlist: 11
  },
  {
    name: "Jagung Manis",
    emoji: "\u{1F33D}",
    category: "Sayur",
    sellerId: "s-giwangan",
    sellerName: "Pasar Giwangan",
    sellerRole: "pedagang",
    region: "Yogyakarta",
    basePrice: 12e3,
    stockKg: 50,
    grade: "B",
    score: 74,
    storage: "kulkas",
    shelfLifeDays: 5,
    leftHours: 96,
    ageHours: 18,
    note: "Biji masih padat dan manis, kelobot sedikit kering.",
    wishlist: 6
  },
  {
    name: "Ikan Kembung",
    emoji: "\u{1F41F}",
    category: "Protein",
    sellerId: "s-muara",
    sellerName: "Pasar Ikan Muara",
    sellerRole: "pedagang",
    region: "Jakarta Selatan",
    basePrice: 35e3,
    stockKg: 15,
    grade: "D",
    score: 48,
    storage: "freezer",
    shelfLifeDays: 2,
    leftHours: 30,
    ageHours: 16,
    note: "Tangkapan pagi, mata masih jernih. Prioritaskan pengolahan hari ini.",
    wishlist: 17
  },
  {
    name: "Bawang Merah",
    emoji: "\u{1F9C5}",
    category: "Bumbu",
    sellerId: "s-koperasi",
    sellerName: "Koperasi Tani Dieng",
    sellerRole: "petani",
    region: "Semarang",
    basePrice: 32e3,
    stockKg: 100,
    grade: "A",
    score: 94,
    storage: "suhu_ruang",
    shelfLifeDays: 45,
    leftHours: 1440,
    ageHours: 36,
    note: "Kering sempurna, siap simpan jangka panjang.",
    wishlist: 19
  },
  {
    name: "Mangga Harum Manis",
    emoji: "\u{1F96D}",
    category: "Buah",
    sellerId: "s-segarjaya",
    sellerName: "CV Segar Jaya",
    sellerRole: "distributor",
    region: "Surabaya",
    basePrice: 25e3,
    stockKg: 28,
    grade: "E",
    score: 30,
    storage: "suhu_ruang",
    shelfLifeDays: 6,
    leftHours: 24,
    ageHours: 90,
    note: "Sangat lembek dan berbau fermentasi. Dialihkan ke pakan ternak atau kompos.",
    wishlist: 3
  },
  {
    name: "Wortel Brastagi",
    emoji: "\u{1F955}",
    category: "Sayur",
    sellerId: "s-koperasi",
    sellerName: "Koperasi Tani Dieng",
    sellerRole: "petani",
    region: "Semarang",
    basePrice: 15e3,
    stockKg: 40,
    grade: "C",
    score: 58,
    storage: "kulkas",
    shelfLifeDays: 21,
    leftHours: 120,
    ageHours: 190,
    note: "Beberapa umbi mulai lentur, rasa masih baik untuk olahan.",
    wishlist: 7
  }
];
var SEED_REQUESTS = [
  {
    buyerName: "Rani Puspita",
    role: "rumah_tangga",
    commodityKey: "tomat",
    commodityName: "Tomat Segar",
    emoji: "\u{1F345}",
    qtyKg: 5,
    maxPrice: 12e3,
    region: "Jakarta Selatan",
    needsInHours: 24,
    note: "Untuk kebutuhan dapur mingguan, dicari yang masih layak konsumsi."
  },
  {
    buyerName: "Warung Bu Tini",
    role: "umkm",
    commodityKey: "cabai",
    commodityName: "Cabai Merah",
    emoji: "\u{1F336}\uFE0F",
    qtyKg: 15,
    maxPrice: 35e3,
    region: "Bandung",
    needsInHours: 20,
    note: "Bahan sambal harian, butuh pasokan rutin tiap pekan."
  },
  {
    buyerName: "Komunitas Berbagi",
    role: "komunitas",
    commodityKey: "bayam",
    commodityName: "Bayam Segar",
    emoji: "\u{1F96C}",
    qtyKg: 30,
    maxPrice: 6e3,
    region: "Surabaya",
    needsInHours: 8,
    note: "Untuk dapur umum hari Minggu, butuh sayuran dalam jumlah besar."
  },
  {
    buyerName: "Peternak Lembah",
    role: "peternak",
    commodityKey: "mangga",
    commodityName: "Mangga Harum Manis",
    emoji: "\u{1F96D}",
    qtyKg: 60,
    maxPrice: 4e3,
    region: "Surabaya",
    needsInHours: 12,
    note: "Pakan tambahan untuk ternak kambing, menerima buah lewat matang."
  },
  {
    buyerName: "Katering Sehat",
    role: "umkm",
    commodityKey: "kentang",
    commodityName: "Kentang Dieng",
    emoji: "\u{1F954}",
    qtyKg: 30,
    maxPrice: 15e3,
    region: "Yogyakarta",
    needsInHours: 48,
    note: "Bahan menu harian katering, prioritas harga kompetitif."
  },
  {
    buyerName: "Bu Wati",
    role: "pedagang",
    commodityKey: "jeruk",
    commodityName: "Jeruk Medan",
    emoji: "\u{1F34A}",
    qtyKg: 10,
    maxPrice: 18e3,
    region: "Bandung",
    needsInHours: 48,
    note: "Titip jual di lapak, cari jeruk dengan grade baik."
  }
];
var COOKIE = "panganku_session";
var SESSION_MS = 30 * 24 * 60 * 60 * 1e3;
var PBKDF2_ITERATIONS = 1e5;
var RECOVERY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var encoder = new TextEncoder();
function toHex(buffer) {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(toHex, "toHex");
function randomHex(bytes) {
  return toHex(crypto.getRandomValues(new Uint8Array(bytes)).buffer);
}
__name(randomHex, "randomHex");
async function sha256(value) {
  return toHex(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}
__name(sha256, "sha256");
async function hashPassword(password, saltHex) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, [
    "deriveBits"
  ]);
  const salt = new Uint8Array(saltHex.match(/.{2}/g).map((h) => parseInt(h, 16)));
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    key,
    256
  );
  return toHex(bits);
}
__name(hashPassword, "hashPassword");
function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
__name(safeEqual, "safeEqual");
async function verifyPassword(password, saltHex, expectedHash) {
  return safeEqual(await hashPassword(password, saltHex), expectedHash);
}
__name(verifyPassword, "verifyPassword");
function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
__name(randomToken, "randomToken");
function randomRecoveryCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  const chars = [...bytes].map((b) => RECOVERY_ALPHABET[b % RECOVERY_ALPHABET.length]);
  const groups = [chars.slice(0, 4), chars.slice(4, 8), chars.slice(8, 12)].map((g) => g.join(""));
  return `PNK-${groups.join("-")}`;
}
__name(randomRecoveryCode, "randomRecoveryCode");
function normalizeRecoveryCode(value) {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "");
}
__name(normalizeRecoveryCode, "normalizeRecoveryCode");
function readCookie(request, name) {
  const raw = request.headers.get("Cookie") ?? "";
  for (const part of raw.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}
__name(readCookie, "readCookie");
function sessionCookie(request, token, maxAgeSeconds) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`;
}
__name(sessionCookie, "sessionCookie");
var HttpError = class extends Error {
  static {
    __name(this, "HttpError");
  }
  status;
  constructor(status, message) {
    super(message);
    this.status = status;
  }
};
function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...extraHeaders
    }
  });
}
__name(json, "json");
async function readJson(request) {
  try {
    return await request.json();
  } catch {
    throw new HttpError(400, "Body permintaan tidak valid");
  }
}
__name(readJson, "readJson");
function uid2(prefix) {
  return `${prefix}-${crypto.randomUUID().replace(/-/g, "").slice(0, 14)}`;
}
__name(uid2, "uid2");
var ROLES = [
  "petani",
  "pedagang",
  "distributor",
  "rumah_tangga",
  "umkm",
  "komunitas",
  "peternak"
];
var GRADES = ["A", "B", "C", "D", "E"];
var STORAGES = ["suhu_ruang", "kulkas", "freezer"];
var CATEGORIES = ["Sayur", "Buah", "Beras & Biji", "Protein", "Bumbu", "Olahan"];
function asString(value, field, min = 0, max = 240) {
  if (typeof value !== "string") throw new HttpError(400, `${field} tidak valid`);
  const clean = value.trim();
  if (clean.length < min) throw new HttpError(400, `${field} minimal ${min} karakter`);
  if (clean.length > max) throw new HttpError(400, `${field} terlalu panjang`);
  return clean;
}
__name(asString, "asString");
function asNumber(value, field, min, max) {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < min || n > max) {
    throw new HttpError(400, `${field} harus antara ${min} dan ${max}`);
  }
  return n;
}
__name(asNumber, "asNumber");
function validEmail(value) {
  const email = asString(value, "Email", 5, 160).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    throw new HttpError(400, "Format email tidak valid");
  }
  return email;
}
__name(validEmail, "validEmail");
function validPassword(value) {
  if (typeof value !== "string" || value.length < 8) {
    throw new HttpError(400, "Kata sandi minimal 8 karakter");
  }
  if (value.length > 128) throw new HttpError(400, "Kata sandi terlalu panjang");
  return value;
}
__name(validPassword, "validPassword");
function validRole(value) {
  if (typeof value !== "string" || !ROLES.includes(value)) {
    throw new HttpError(400, "Peran tidak valid");
  }
  return value;
}
__name(validRole, "validRole");
var DEMO_USER_ID = "u-demo";
var DEMO_EMAIL = "demo@panganku.id";
var DEMO_PASSWORD = "panganku123";
var SCHEMA_SQL = `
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
async function seed(env) {
  const now = Date.now();
  const statements = [];
  const demoHash = await hashPassword(DEMO_PASSWORD, "d3m0sa1t");
  statements.push(
    env.DB.prepare(
      `INSERT OR IGNORE INTO users (id,email,password_hash,password_salt,name,role,region,org,phone,created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?)`
    ).bind(
      DEMO_USER_ID,
      DEMO_EMAIL,
      demoHash,
      "d3m0sa1t",
      "Bu Wati",
      "pedagang",
      "Bandung",
      "Pasar Kosambi",
      "0812 3456 7890",
      now
    )
  );
  const demoProducts = [];
  for (const item of SEED_PRODUCTS) {
    const id = uid2("p");
    const sellerId = item.sellerId === "me" ? DEMO_USER_ID : item.sellerId;
    if (item.sellerId === "me") {
      demoProducts.push({
        id,
        name: item.name,
        basePrice: item.basePrice,
        grade: item.grade
      });
    }
    statements.push(
      env.DB.prepare(
        `INSERT OR IGNORE INTO products
         (id,name,emoji,category,seller_id,seller_name,seller_role,region,base_price,stock_kg,initial_stock_kg,grade,health_score,storage,shelf_life_days,created_at,rescue_at,note,wishlist,is_seed)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`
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
        now - item.ageHours * 36e5,
        now + item.leftHours * 36e5,
        item.note,
        item.wishlist ?? 0
      )
    );
  }
  for (const request of SEED_REQUESTS) {
    statements.push(
      env.DB.prepare(
        `INSERT INTO requests
         (id,user_id,buyer_name,role,commodity_key,commodity_name,emoji,qty_kg,max_price,region,needed_at,note,status,created_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
      ).bind(
        uid2("req"),
        null,
        request.buyerName,
        request.role,
        request.commodityKey,
        request.commodityName,
        request.emoji,
        request.qtyKg,
        request.maxPrice,
        request.region,
        now + request.needsInHours * 36e5,
        request.note,
        "terbuka",
        now - (2 + Math.floor(Math.random() * 6)) * 36e5
      )
    );
  }
  const pick = /* @__PURE__ */ __name((name) => demoProducts.find((p) => p.name === name), "pick");
  const samples = [
    { product: pick("Tomat Segar"), qty: 3, status: "selesai", mode: "ambil", address: "Pasar Kosambi, Bandung", ageMs: 2 * 864e5, code: "PNK-2481" },
    { product: pick("Cabai Merah"), qty: 2, status: "siap", mode: "kirim", address: "Jl. Ahmad Yani No. 24, Bandung", ageMs: 864e5, code: "PNK-2482" }
  ];
  for (const sample of samples) {
    if (!sample.product) continue;
    const orderId = uid2("ord");
    const unitPrice = priceFor(sample.product.basePrice, sample.product.grade);
    const lineSavings = (sample.product.basePrice - unitPrice) * sample.qty;
    const shipping = sample.mode === "kirim" ? 8e3 : 0;
    statements.push(
      env.DB.prepare(
        `INSERT INTO orders
         (id,user_id,code,total,savings,status,mode,address,buyer_name,payment_method,payment_status,shipping,phone,note,updated_at,created_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
      ).bind(
        orderId,
        DEMO_USER_ID,
        sample.code,
        unitPrice * sample.qty,
        lineSavings,
        sample.status,
        sample.mode,
        sample.address,
        "Bu Wati",
        "cod",
        "cod",
        shipping,
        "0812 3456 7890",
        "",
        now - sample.ageMs,
        now - sample.ageMs
      ),
      env.DB.prepare(
        `INSERT INTO order_items (id,order_id,product_id,name,emoji,grade,qty,unit_price,savings)
         VALUES (?,?,?,?,?,?,?,?,?)`
      ).bind(
        uid2("oi"),
        orderId,
        sample.product.id,
        sample.product.name,
        "\u{1F345}",
        sample.product.grade,
        sample.qty,
        unitPrice,
        lineSavings
      )
    );
  }
  statements.push(
    env.DB.prepare("INSERT INTO meta (key,value) VALUES (?,?)").bind("seeded_v1", String(now))
  );
  await env.DB.batch(statements);
}
__name(seed, "seed");
var ORDER_COLUMNS = [
  ["payment_method", "TEXT NOT NULL DEFAULT 'cod'"],
  ["payment_status", "TEXT NOT NULL DEFAULT 'dibayar'"],
  ["shipping", "INTEGER NOT NULL DEFAULT 0"],
  ["phone", "TEXT NOT NULL DEFAULT ''"],
  ["note", "TEXT NOT NULL DEFAULT ''"],
  ["updated_at", "INTEGER NOT NULL DEFAULT 0"]
];
async function migrateOrders(env) {
  const info = await env.DB.prepare("PRAGMA table_info(orders)").all();
  const existing = new Set((info.results ?? []).map((column) => column.name));
  let changed = false;
  for (const [name, definition] of ORDER_COLUMNS) {
    if (existing.has(name)) continue;
    try {
      await env.DB.prepare(`ALTER TABLE orders ADD COLUMN ${name} ${definition}`).run();
      changed = true;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (!/duplicate column/i.test(message)) throw error;
    }
  }
  if (changed) {
    await env.DB.prepare("UPDATE orders SET updated_at = created_at WHERE updated_at = 0").run();
  }
  await env.DB.prepare(
    `UPDATE orders SET payment_status = 'cod'
     WHERE payment_method = 'cod' AND payment_status = 'dibayar' AND status != 'selesai'`
  ).run();
}
__name(migrateOrders, "migrateOrders");
async function ensureSchema(env) {
  await env.DB.batch(
    SCHEMA_SQL.split(";").map((statement) => statement.trim()).filter(Boolean).map((statement) => env.DB.prepare(statement))
  );
  await migrateOrders(env);
  const seeded = await env.DB.prepare("SELECT value FROM meta WHERE key = ?").bind("seeded_v1").first();
  if (!seeded) await seed(env);
}
__name(ensureSchema, "ensureSchema");
var ATTEMPT_WINDOW_MS = 15 * 60 * 1e3;
async function cleanupExpiredThrottle(env) {
  await env.DB.prepare("DELETE FROM throttle WHERE reset_at <= ?").bind(Date.now()).run();
}
__name(cleanupExpiredThrottle, "cleanupExpiredThrottle");
async function attemptState(env, key) {
  const row = await env.DB.prepare("SELECT count, reset_at FROM throttle WHERE key = ?").bind(key).first();
  if (!row || Number(row.reset_at) <= Date.now()) return { count: 0, resetAt: 0 };
  return { count: Number(row.count), resetAt: Number(row.reset_at) };
}
__name(attemptState, "attemptState");
async function blockedUntil(env, checks) {
  let latest = 0;
  for (const { key, max } of checks) {
    const { count, resetAt } = await attemptState(env, key);
    if (count >= max) latest = Math.max(latest, resetAt);
  }
  return latest;
}
__name(blockedUntil, "blockedUntil");
async function recordFailure(env, key) {
  const current = await attemptState(env, key);
  const next = current.count ? { count: current.count + 1, resetAt: current.resetAt } : { count: 1, resetAt: Date.now() + ATTEMPT_WINDOW_MS };
  await env.DB.prepare(
    `INSERT INTO throttle (key,count,reset_at) VALUES (?,?,?)
     ON CONFLICT(key) DO UPDATE SET count = excluded.count, reset_at = excluded.reset_at`
  ).bind(key, next.count, next.resetAt).run();
  return next;
}
__name(recordFailure, "recordFailure");
async function clearFailures(env, keys) {
  const unique = [...new Set(keys)];
  if (!unique.length) return;
  await env.DB.batch(unique.map((key) => env.DB.prepare("DELETE FROM throttle WHERE key = ?").bind(key)));
}
__name(clearFailures, "clearFailures");
function minutesLeft(resetAt) {
  return Math.max(1, Math.ceil((resetAt - Date.now()) / 6e4));
}
__name(minutesLeft, "minutesLeft");
function limitMessage(resetAt) {
  return `Terlalu banyak percobaan gagal. Coba lagi dalam ${minutesLeft(resetAt)} menit.`;
}
__name(limitMessage, "limitMessage");
function publicUser(row) {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    region: row.region,
    org: row.org ?? "",
    phone: row.phone ?? "",
    createdAt: row.created_at
  };
}
__name(publicUser, "publicUser");
function toProduct(row) {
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
    wishlist: row.wishlist
  };
}
__name(toProduct, "toProduct");
async function normalizeProductTimers(env, products) {
  const at = Date.now();
  const updates = [];
  const out = products.map((product) => {
    let current = product;
    let guard = 0;
    while (current.grade !== "E" && at >= current.rescueAt && guard < 5) {
      const grade = nextGrade(current.grade);
      if (!grade) break;
      const score = scoreAfterDowngrade(grade);
      const hours = rescueHours(score, grade, current.shelfLifeDays, current.storage);
      current = {
        ...current,
        grade,
        healthScore: score,
        rescueAt: current.rescueAt + hours * 36e5
      };
      guard += 1;
    }
    if (current !== product) {
      updates.push(
        env.DB.prepare(
          "UPDATE products SET grade = ?, health_score = ?, rescue_at = ? WHERE id = ?"
        ).bind(current.grade, current.healthScore, current.rescueAt, current.id)
      );
    }
    return current;
  });
  if (updates.length) await env.DB.batch(updates);
  return out;
}
__name(normalizeProductTimers, "normalizeProductTimers");
async function currentUser(env, request) {
  const token = readCookie(request, COOKIE);
  if (!token) return null;
  const row = await env.DB.prepare(
    `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`
  ).bind(await sha256(token), Date.now()).first();
  return row ?? null;
}
__name(currentUser, "currentUser");
async function requireUser(env, request) {
  const user = await currentUser(env, request);
  if (!user) throw new HttpError(401, "Sesi berakhir. Silakan masuk kembali.");
  return user;
}
__name(requireUser, "requireUser");
function placeholders(count) {
  return Array.from({ length: count }, () => "?").join(",");
}
__name(placeholders, "placeholders");
function sellersForOrder(items, productMap, users) {
  const seen = /* @__PURE__ */ new Set();
  const sellers = [];
  for (const item of items) {
    const product = productMap.get(item.product_id);
    if (!product || seen.has(product.sellerId)) continue;
    seen.add(product.sellerId);
    const account = users.get(product.sellerId);
    sellers.push({
      id: product.sellerId,
      name: account?.name ?? product.sellerName,
      region: product.region,
      phone: account?.phone || SEED_SELLER_CONTACTS[product.sellerId] || ""
    });
  }
  return sellers;
}
__name(sellersForOrder, "sellersForOrder");
async function buildState(env, user) {
  const productRows = await env.DB.prepare("SELECT * FROM products ORDER BY created_at DESC").all();
  const products = await normalizeProductTimers(
    env,
    (productRows.results ?? []).map(toProduct)
  );
  const productMap = new Map(products.map((product) => [product.id, product]));
  const [buyerRows, sellerRows] = await Promise.all([
    env.DB.prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC").bind(user.id).all(),
    env.DB.prepare(
      `SELECT DISTINCT o.* FROM orders o
       JOIN order_items oi ON oi.order_id = o.id
       JOIN products p ON p.id = oi.product_id
       WHERE p.seller_id = ? ORDER BY o.created_at DESC`
    ).bind(user.id).all()
  ]);
  const buyerOrders = buyerRows.results ?? [];
  const salesOrders = sellerRows.results ?? [];
  const orderIds = [...new Set([...buyerOrders, ...salesOrders].map((row) => row.id))];
  let itemRows = [];
  let eventRows = [];
  if (orderIds.length) {
    const marks = placeholders(orderIds.length);
    const [items, events] = await Promise.all([
      env.DB.prepare(`SELECT * FROM order_items WHERE order_id IN (${marks})`).bind(...orderIds).all(),
      env.DB.prepare(
        `SELECT * FROM order_events WHERE order_id IN (${marks}) ORDER BY created_at ASC`
      ).bind(...orderIds).all()
    ]);
    itemRows = items.results ?? [];
    eventRows = events.results ?? [];
  }
  const sellerIds = [
    ...new Set(
      itemRows.map((item) => productMap.get(item.product_id)?.sellerId).filter((id) => Boolean(id))
    )
  ];
  let sellerUsers = /* @__PURE__ */ new Map();
  if (sellerIds.length) {
    const rows = await env.DB.prepare(
      `SELECT id, name, phone FROM users WHERE id IN (${placeholders(sellerIds.length)})`
    ).bind(...sellerIds).all();
    sellerUsers = new Map((rows.results ?? []).map((row) => [row.id, row]));
  }
  const toOrder = /* @__PURE__ */ __name((row) => {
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
        savings: item.savings
      })),
      total: row.total,
      savings: row.savings,
      status: row.status,
      mode: row.mode,
      address: row.address,
      paymentMethod: row.payment_method ?? "cod",
      paymentStatus: row.payment_status ?? "dibayar",
      shipping,
      grandTotal: Number(row.total) + shipping,
      phone: row.phone ?? "",
      note: row.note ?? "",
      updatedAt: Number(row.updated_at) || Number(row.created_at),
      events: eventRows.filter((event) => event.order_id === row.id).map((event) => ({
        id: event.id,
        status: event.status,
        label: event.label,
        createdAt: event.created_at
      })),
      sellers: sellersForOrder(items, productMap, sellerUsers),
      createdAt: row.created_at,
      buyerName: row.buyer_name
    };
  }, "toOrder");
  const requestRows = await env.DB.prepare("SELECT * FROM requests ORDER BY created_at DESC").all();
  const cartRows = await env.DB.prepare("SELECT * FROM cart_items WHERE user_id = ?").bind(user.id).all();
  const wishRows = await env.DB.prepare("SELECT product_id FROM wishlist WHERE user_id = ?").bind(user.id).all();
  const impactRow = await env.DB.prepare(
    `SELECT COALESCE(SUM(oi.qty), 0) AS kg
     FROM order_items oi JOIN orders o ON o.id = oi.order_id
     WHERE o.status = 'selesai'`
  ).first();
  const platformKg = Math.round(Number(impactRow?.kg ?? 0) * 10) / 10;
  return {
    user: publicUser(user),
    platform: {
      kg: platformKg,
      meals: Math.round(platformKg * 2.5),
      co2: Math.round(platformKg * 1.8 * 10) / 10
    },
    products,
    orders: buyerOrders.map(toOrder),
    sales: salesOrders.map(toOrder),
    requests: (requestRows.results ?? []).map((row) => ({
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
      mine: row.user_id === user.id
    })),
    cart: (cartRows.results ?? []).map((row) => ({ productId: row.product_id, qty: row.qty })),
    wishlist: (wishRows.results ?? []).map((row) => row.product_id),
    clockOffset: 0
  };
}
__name(buildState, "buildState");
var LOGIN_MAX_ATTEMPTS = 5;
var LOGIN_IP_MAX_ATTEMPTS = 30;
var LOGIN_EMAIL_MAX_ATTEMPTS = 50;
var RESET_MAX_ATTEMPTS = 5;
var RESET_IP_MAX_ATTEMPTS = 20;
var RESET_EMAIL_MAX_ATTEMPTS = 50;
var PASSWORD_MAX_ATTEMPTS = 5;
function clientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return request.headers.get("cf-connecting-ip") ?? forwarded ?? "lokal";
}
__name(clientIp, "clientIp");
async function createSession(env, userId) {
  const token = randomToken();
  await env.DB.prepare(
    "INSERT INTO sessions (token_hash,user_id,created_at,expires_at) VALUES (?,?,?,?)"
  ).bind(await sha256(token), userId, Date.now(), Date.now() + SESSION_MS).run();
  return token;
}
__name(createSession, "createSession");
function sessionHeaders(request, token) {
  return { "Set-Cookie": sessionCookie(request, token, SESSION_MS / 1e3) };
}
__name(sessionHeaders, "sessionHeaders");
async function saveRecoveryCode(env, userId) {
  const code = randomRecoveryCode();
  const salt = randomHex(16);
  await env.DB.prepare(
    `INSERT INTO recovery_codes (user_id,code_hash,code_salt,created_at) VALUES (?,?,?,?)
     ON CONFLICT(user_id) DO UPDATE SET code_hash = excluded.code_hash,
       code_salt = excluded.code_salt, created_at = excluded.created_at`
  ).bind(userId, await hashPassword(normalizeRecoveryCode(code), salt), salt, Date.now()).run();
  return code;
}
__name(saveRecoveryCode, "saveRecoveryCode");
async function findRecovery(email, env) {
  return env.DB.prepare(
    `SELECT u.id, u.password_salt, rc.code_hash, rc.code_salt
     FROM users u JOIN recovery_codes rc ON rc.user_id = u.id
     WHERE u.email = ?`
  ).bind(email).first();
}
__name(findRecovery, "findRecovery");
async function register(request, env, data) {
  const email = validEmail(data.email);
  const password = validPassword(data.password);
  const name = asString(data.name, "Nama", 2, 80);
  const role = validRole(data.role);
  const region = asString(data.region, "Wilayah", 2, 80);
  const org = asString(data.org ?? "", "Pasar / usaha", 0, 80);
  const phone = asString(data.phone ?? "", "Nomor WhatsApp", 0, 30);
  const exists = await env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
  if (exists) throw new HttpError(409, "Email sudah terdaftar. Silakan masuk.");
  const salt = randomHex(16);
  const id = uid2("u");
  await env.DB.prepare(
    `INSERT INTO users (id,email,password_hash,password_salt,name,role,region,org,phone,created_at)
     VALUES (?,?,?,?,?,?,?,?,?,?)`
  ).bind(id, email, await hashPassword(password, salt), salt, name, role, region, org, phone, Date.now()).run();
  const recoveryCode = await saveRecoveryCode(env, id);
  const user = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(id).first();
  const token = await createSession(env, id);
  return json(
    { user: publicUser(user), recoveryCode },
    201,
    sessionHeaders(request, token)
  );
}
__name(register, "register");
async function login(request, env, data) {
  const email = validEmail(data.email);
  const password = asString(data.password, "Kata sandi", 1, 128);
  const ip = clientIp(request);
  const pairKey = `login:${email}:${ip}`;
  const ipKey = `login-ip:${ip}`;
  const emailKey = `login-email:${email}`;
  await cleanupExpiredThrottle(env);
  const user = await env.DB.prepare("SELECT * FROM users WHERE email = ?").bind(email).first();
  let valid = false;
  if (user) {
    valid = await verifyPassword(password, user.password_salt, user.password_hash);
  } else {
    await hashPassword(password, "00000000000000000000000000000000");
  }
  if (!valid) {
    const blocked = await blockedUntil(env, [
      { key: pairKey, max: LOGIN_MAX_ATTEMPTS },
      { key: ipKey, max: LOGIN_IP_MAX_ATTEMPTS },
      { key: emailKey, max: LOGIN_EMAIL_MAX_ATTEMPTS }
    ]);
    if (blocked) throw new HttpError(429, limitMessage(blocked));
    const attempt = await recordFailure(env, pairKey);
    await Promise.all([recordFailure(env, ipKey), recordFailure(env, emailKey)]);
    const remaining = Math.max(0, LOGIN_MAX_ATTEMPTS - attempt.count);
    throw new HttpError(
      401,
      remaining > 0 ? `Email atau kata sandi salah. Sisa ${remaining} percobaan dari perangkat ini.` : "Terlalu banyak percobaan gagal dari perangkat ini. Tunggu 15 menit lalu coba lagi."
    );
  }
  await clearFailures(env, [pairKey, ipKey, emailKey]);
  const token = await createSession(env, user.id);
  return json({ user: publicUser(user) }, 200, sessionHeaders(request, token));
}
__name(login, "login");
async function changePassword(request, env, data) {
  const user = await requireUser(env, request);
  const current = asString(data.currentPassword, "Kata sandi saat ini", 1, 128);
  const next = validPassword(data.newPassword);
  const key = `password:${user.id}`;
  if (!await verifyPassword(current, user.password_salt, user.password_hash)) {
    await cleanupExpiredThrottle(env);
    const blocked = await blockedUntil(env, [{ key, max: PASSWORD_MAX_ATTEMPTS }]);
    if (blocked) throw new HttpError(429, limitMessage(blocked));
    const attempt = await recordFailure(env, key);
    const remaining = Math.max(0, PASSWORD_MAX_ATTEMPTS - attempt.count);
    throw new HttpError(
      401,
      remaining > 0 ? `Kata sandi saat ini salah. Sisa ${remaining} percobaan.` : "Terlalu banyak percobaan gagal. Tunggu 15 menit lalu coba lagi."
    );
  }
  if (current === next) {
    throw new HttpError(400, "Kata sandi baru harus berbeda dari kata sandi saat ini.");
  }
  const salt = randomHex(16);
  const tokenHash = await sha256(readCookie(request, COOKIE) ?? "");
  await env.DB.batch([
    env.DB.prepare("UPDATE users SET password_hash = ?, password_salt = ? WHERE id = ?").bind(
      await hashPassword(next, salt),
      salt,
      user.id
    ),
    // Akhiri sesi di perangkat lain; sesi yang sedang dipakai tetap hidup.
    env.DB.prepare("DELETE FROM sessions WHERE user_id = ? AND token_hash != ?").bind(
      user.id,
      tokenHash
    )
  ]);
  await clearFailures(env, [key]);
  return json({ ok: true });
}
__name(changePassword, "changePassword");
async function resetPassword(request, env, data) {
  const email = validEmail(data.email);
  const code = normalizeRecoveryCode(asString(data.code, "Kode pemulihan", 8, 40));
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
    await hashPassword(code, "00000000000000000000000000000000");
  }
  if (!valid) {
    await cleanupExpiredThrottle(env);
    const blocked = await blockedUntil(env, [
      { key: pairKey, max: RESET_MAX_ATTEMPTS },
      { key: ipKey, max: RESET_IP_MAX_ATTEMPTS },
      { key: emailKey, max: RESET_EMAIL_MAX_ATTEMPTS }
    ]);
    if (blocked) throw new HttpError(429, limitMessage(blocked));
    const attempt = await recordFailure(env, pairKey);
    await Promise.all([recordFailure(env, ipKey), recordFailure(env, emailKey)]);
    const remaining = Math.max(0, RESET_MAX_ATTEMPTS - attempt.count);
    throw new HttpError(
      401,
      remaining > 0 ? `Email atau kode pemulihan salah. Sisa ${remaining} percobaan.` : "Terlalu banyak percobaan gagal. Tunggu 15 menit lalu coba lagi."
    );
  }
  const salt = randomHex(16);
  await env.DB.batch([
    env.DB.prepare("UPDATE users SET password_hash = ?, password_salt = ? WHERE id = ?").bind(
      await hashPassword(newPassword, salt),
      salt,
      row.id
    ),
    env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(row.id),
    env.DB.prepare("DELETE FROM recovery_codes WHERE user_id = ?").bind(row.id)
  ]);
  await clearFailures(env, [pairKey, ipKey, emailKey]);
  return json({ ok: true });
}
__name(resetPassword, "resetPassword");
async function handleAuthRoute(request, env, path, method) {
  if (path === "/api/auth/register" && method === "POST") {
    return register(request, env, await readJson(request));
  }
  if (path === "/api/auth/login" && method === "POST") {
    return login(request, env, await readJson(request));
  }
  if (path === "/api/auth/logout" && method === "POST") {
    const token = readCookie(request, COOKIE);
    if (token) {
      await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(token)).run();
    }
    return json({ ok: true }, 200, { "Set-Cookie": sessionCookie(request, "", 0) });
  }
  if (path === "/api/auth/me" && method === "GET") {
    const user = await requireUser(env, request).catch(() => null);
    return json({ user: user ? publicUser(user) : null });
  }
  if (path === "/api/auth/change-password" && method === "POST") {
    return changePassword(request, env, await readJson(request));
  }
  if (path === "/api/auth/recovery" && method === "POST") {
    const user = await requireUser(env, request);
    return json({ code: await saveRecoveryCode(env, user.id) });
  }
  if (path === "/api/auth/reset" && method === "POST") {
    return resetPassword(request, env, await readJson(request));
  }
  return null;
}
__name(handleAuthRoute, "handleAuthRoute");
var SHIPPING_FEE = 8e3;
var PAYMENT_METHODS = [
  {
    key: "qris",
    label: "QRIS",
    desc: "Pindai dari semua aplikasi bank & e-wallet",
    steps: [
      "Pilih QRIS saat checkout, lalu buat pesanan.",
      "Penjual mengirim kode QRIS melalui WhatsApp beserta nominalnya.",
      "Pindai QRIS, periksa nominal, dan selesaikan pembayaran.",
      'Tekan "Saya sudah membayar" di halaman pesanan.'
    ]
  },
  {
    key: "transfer",
    label: "Transfer bank",
    desc: "BCA, Mandiri, BNI, atau BRI",
    steps: [
      "Pilih transfer bank saat checkout, lalu buat pesanan.",
      "Penjual mengirim nomor rekening melalui WhatsApp.",
      "Transfer sesuai total pesanan dan cantumkan kode pesanan pada berita transfer.",
      'Tekan "Saya sudah membayar" di halaman pesanan.'
    ]
  },
  {
    key: "ewallet",
    label: "E-wallet",
    desc: "GoPay, OVO, DANA, ShopeePay",
    steps: [
      "Pilih e-wallet saat checkout, lalu buat pesanan.",
      "Penjual mengirim nomor e-wallet melalui WhatsApp.",
      "Kirim dana sesuai total pesanan dan cantumkan kode pesanan.",
      'Tekan "Saya sudah membayar" di halaman pesanan.'
    ]
  },
  {
    key: "cod",
    label: "Bayar di tempat",
    desc: "Tunai saat pesanan diambil atau diterima",
    steps: [
      "Pilih bayar di tempat, lalu buat pesanan.",
      "Siapkan uang tunai sejumlah total pesanan.",
      "Bayar saat pesanan diambil atau diterima.",
      "Pesanan ditandai lunas setelah pembeli mengonfirmasi penerimaan."
    ]
  }
];
var PAYMENT_KEYS = PAYMENT_METHODS.map((method) => method.key);
function validPaymentMethod(value) {
  if (typeof value !== "string" || !PAYMENT_KEYS.includes(value)) {
    throw new HttpError(400, "Metode pembayaran tidak valid");
  }
  return value;
}
__name(validPaymentMethod, "validPaymentMethod");
function isOwnerStatus(status) {
  return status === "menunggu_pembayaran" || status === "diproses";
}
__name(isOwnerStatus, "isOwnerStatus");
async function applyStatus(env, order, next, extra = []) {
  const now = Date.now();
  const status = next.status ?? order.status;
  const paymentStatus = next.paymentStatus ?? order.payment_status;
  await env.DB.batch([
    env.DB.prepare("UPDATE orders SET status = ?, payment_status = ?, updated_at = ? WHERE id = ?").bind(status, paymentStatus, now, order.id),
    env.DB.prepare(
      "INSERT INTO order_events (id,order_id,status,label,created_at) VALUES (?,?,?,?,?)"
    ).bind(uid2("evt"), order.id, status, next.label, now),
    ...extra
  ]);
}
__name(applyStatus, "applyStatus");
async function createOrder(request, env, data) {
  const user = await requireUser(env, request);
  const mode = data.mode === "kirim" ? "kirim" : "ambil";
  const address = asString(data.address ?? "", "Alamat", 0, 240);
  const phone = asString(data.phone ?? user.phone ?? "", "Nomor WhatsApp", 8, 30);
  const note = asString(data.note ?? "", "Catatan", 0, 240);
  const paymentMethod = validPaymentMethod(data.paymentMethod);
  if (mode === "kirim" && address.length < 8) {
    throw new HttpError(400, "Alamat pengiriman minimal 8 karakter");
  }
  const rows = await env.DB.prepare(
    `SELECT p.*, c.qty AS cart_qty FROM cart_items c
     JOIN products p ON p.id = c.product_id WHERE c.user_id = ?`
  ).bind(user.id).all();
  const lines = rows.results ?? [];
  if (!lines.length) throw new HttpError(400, "Keranjang masih kosong");
  const now = Date.now();
  const items = lines.map((row) => {
    const qty = Math.min(row.cart_qty, row.stock_kg);
    if (qty <= 0) throw new HttpError(409, `Stok ${row.name} sudah habis`);
    const unitPrice = priceFor(row.base_price, row.grade);
    return { row, qty, unitPrice, savings: (row.base_price - unitPrice) * qty };
  });
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const savings = items.reduce((sum, item) => sum + item.savings, 0);
  const shipping = mode === "kirim" ? SHIPPING_FEE : 0;
  const status = paymentMethod === "cod" ? "diproses" : "menunggu_pembayaran";
  const paymentStatus = paymentMethod === "cod" ? "cod" : "belum_bayar";
  const orderId = uid2("ord");
  const code = `PNK-${Math.floor(1e3 + Math.random() * 9e3)}`;
  const statements = [
    env.DB.prepare(
      `INSERT INTO orders
       (id,user_id,code,total,savings,status,mode,address,buyer_name,payment_method,payment_status,shipping,phone,note,updated_at,created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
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
      now
    ),
    env.DB.prepare(
      "INSERT INTO order_events (id,order_id,status,label,created_at) VALUES (?,?,?,?,?)"
    ).bind(uid2("evt"), orderId, status, "Pesanan dibuat", now)
  ];
  for (const line of items) {
    statements.push(
      env.DB.prepare(
        `INSERT INTO order_items (id,order_id,product_id,name,emoji,grade,qty,unit_price,savings)
         VALUES (?,?,?,?,?,?,?,?,?)`
      ).bind(
        uid2("oi"),
        orderId,
        line.row.id,
        line.row.name,
        line.row.emoji,
        line.row.grade,
        line.qty,
        line.unitPrice,
        line.savings
      ),
      env.DB.prepare("UPDATE products SET stock_kg = MAX(0, stock_kg - ?) WHERE id = ?").bind(
        line.qty,
        line.row.id
      )
    );
  }
  statements.push(env.DB.prepare("DELETE FROM cart_items WHERE user_id = ?").bind(user.id));
  await env.DB.batch(statements);
  const state = await buildState(env, user);
  return json({
    ...state,
    order: state.orders.find((order) => order.id === orderId) ?? null
  });
}
__name(createOrder, "createOrder");
async function updateStatus(request, env, orderId, data) {
  const user = await requireUser(env, request);
  const action = asString(data.action, "Aksi", 2, 20);
  const order = await env.DB.prepare("SELECT * FROM orders WHERE id = ?").bind(orderId).first();
  if (!order) throw new HttpError(404, "Pesanan tidak ditemukan");
  const isBuyer = order.user_id === user.id;
  const asSeller = await env.DB.prepare(
    `SELECT 1 AS ok FROM order_items oi
     JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = ? AND p.seller_id = ? LIMIT 1`
  ).bind(order.id, user.id).first();
  if (action === "pay") {
    if (!isBuyer) throw new HttpError(403, "Hanya pembeli yang dapat menandai pembayaran");
    if (order.payment_method === "cod") {
      throw new HttpError(400, "Pesanan COD dibayar saat pesanan diterima");
    }
    if (order.status !== "menunggu_pembayaran" || order.payment_status !== "belum_bayar") {
      throw new HttpError(409, "Pembayaran pesanan ini sudah diproses");
    }
    await applyStatus(env, order, {
      paymentStatus: "menunggu_verifikasi",
      label: "Pembeli menandai pembayaran sudah dikirim"
    });
  } else if (action === "verify") {
    if (!asSeller) throw new HttpError(403, "Hanya penjual pesanan ini yang dapat mengonfirmasi");
    if (order.payment_status !== "menunggu_verifikasi") {
      throw new HttpError(409, "Tidak ada pembayaran yang menunggu konfirmasi");
    }
    await applyStatus(env, order, {
      status: "diproses",
      paymentStatus: "dibayar",
      label: "Pembayaran dikonfirmasi penjual"
    });
  } else if (action === "ready") {
    if (!asSeller) throw new HttpError(403, "Hanya penjual pesanan ini yang dapat menyiapkan");
    if (order.status !== "diproses") {
      throw new HttpError(409, "Pesanan belum siap untuk disiapkan");
    }
    if (order.payment_method !== "cod" && order.payment_status !== "dibayar") {
      throw new HttpError(409, "Pembayaran belum dikonfirmasi");
    }
    await applyStatus(env, order, { status: "siap", label: "Pesanan disiapkan penjual" });
  } else if (action === "ship") {
    if (!asSeller) throw new HttpError(403, "Hanya penjual pesanan ini yang dapat mengirim");
    if (order.mode !== "kirim" || order.status !== "siap") {
      throw new HttpError(409, "Pesanan belum siap dikirim");
    }
    await applyStatus(env, order, { status: "dikirim", label: "Pesanan dikirim penjual" });
  } else if (action === "complete") {
    if (!isBuyer) throw new HttpError(403, "Hanya pembeli yang dapat mengonfirmasi penerimaan");
    if (order.status !== "siap" && order.status !== "dikirim") {
      throw new HttpError(409, "Pesanan belum siap diterima");
    }
    await applyStatus(env, order, {
      status: "selesai",
      paymentStatus: order.payment_status === "dibayar" ? "dibayar" : order.payment_status,
      label: "Pesanan diterima pembeli"
    });
  } else if (action === "cancel") {
    if (!isBuyer) throw new HttpError(403, "Hanya pembeli yang dapat membatalkan pesanan");
    if (!isOwnerStatus(order.status)) {
      throw new HttpError(409, "Pesanan pada tahap ini tidak dapat dibatalkan");
    }
    if (order.payment_status === "dibayar") {
      throw new HttpError(409, "Pesanan yang sudah dibayar tidak dapat dibatalkan");
    }
    const items = await env.DB.prepare(
      "SELECT product_id, qty FROM order_items WHERE order_id = ?"
    ).bind(order.id).all();
    const restore = (items.results ?? []).map(
      (item) => env.DB.prepare("UPDATE products SET stock_kg = stock_kg + ? WHERE id = ?").bind(
        item.qty,
        item.product_id
      )
    );
    await applyStatus(
      env,
      order,
      { status: "dibatalkan", label: "Pesanan dibatalkan pembeli" },
      restore
    );
  } else {
    throw new HttpError(400, "Aksi pesanan tidak dikenal");
  }
  return json(await buildState(env, user));
}
__name(updateStatus, "updateStatus");
async function handleOrderRoute(request, env, path, method) {
  if (path === "/api/orders" && method === "POST") {
    return createOrder(request, env, await readJson(request));
  }
  const match = path.match(/^\/api\/orders\/([^/]+)\/status$/);
  if (match && method === "POST") {
    return updateStatus(request, env, decodeURIComponent(match[1]), await readJson(request));
  }
  return null;
}
__name(handleOrderRoute, "handleOrderRoute");
async function handleApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/api";
  const method = request.method.toUpperCase();
  if (method === "OPTIONS") return new Response(null, { status: 204 });
  const authResponse = await handleAuthRoute(request, env, path, method);
  if (authResponse) return authResponse;
  const orderResponse = await handleOrderRoute(request, env, path, method);
  if (orderResponse) return orderResponse;
  if (path === "/api/state" && method === "GET") {
    const user = await requireUser(env, request);
    return json(await buildState(env, user));
  }
  if (path === "/api/me" && (method === "PATCH" || method === "PUT")) {
    const user = await requireUser(env, request);
    const data = await readJson(request);
    const name = asString(data.name ?? user.name, "Nama", 2, 80);
    const region = asString(data.region ?? user.region, "Wilayah", 2, 80);
    const org = asString(data.org ?? user.org, "Pasar / usaha", 0, 80);
    const phone = asString(data.phone ?? user.phone, "Nomor WhatsApp", 0, 30);
    const role = data.role === void 0 ? user.role : validRole(data.role);
    await env.DB.prepare("UPDATE users SET name=?,region=?,org=?,phone=?,role=? WHERE id=?").bind(name, region, org, phone, role, user.id).run();
    const fresh = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(user.id).first();
    return json(await buildState(env, fresh));
  }
  if (path === "/api/cart" && method === "POST") {
    const user = await requireUser(env, request);
    const data = await readJson(request);
    const productId = asString(data.productId, "Produk", 1, 80);
    const qty = asNumber(data.qty ?? 1, "Jumlah", 0.5, 1e3);
    const product = await env.DB.prepare("SELECT * FROM products WHERE id = ?").bind(productId).first();
    if (!product) throw new HttpError(404, "Produk tidak ditemukan");
    if (product.stock_kg <= 0) throw new HttpError(409, "Stok produk ini sudah habis");
    const existing = await env.DB.prepare(
      "SELECT qty FROM cart_items WHERE user_id = ? AND product_id = ?"
    ).bind(user.id, productId).first();
    const next = Math.min(product.stock_kg, (existing?.qty ?? 0) + qty);
    await env.DB.prepare(
      `INSERT INTO cart_items (user_id,product_id,qty) VALUES (?,?,?)
       ON CONFLICT(user_id,product_id) DO UPDATE SET qty = excluded.qty`
    ).bind(user.id, productId, next).run();
    return json(await buildState(env, user));
  }
  if (path.startsWith("/api/cart/") && (method === "PATCH" || method === "PUT")) {
    const user = await requireUser(env, request);
    const productId = decodeURIComponent(path.slice("/api/cart/".length));
    const data = await readJson(request);
    const qty = asNumber(data.qty, "Jumlah", 1, 1e3);
    const product = await env.DB.prepare("SELECT stock_kg FROM products WHERE id = ?").bind(productId).first();
    if (!product) throw new HttpError(404, "Produk tidak ditemukan");
    const clean = Math.max(1, Math.min(qty, product.stock_kg));
    await env.DB.prepare("UPDATE cart_items SET qty = ? WHERE user_id = ? AND product_id = ?").bind(clean, user.id, productId).run();
    return json(await buildState(env, user));
  }
  if (path.startsWith("/api/cart/") && method === "DELETE") {
    const user = await requireUser(env, request);
    const productId = decodeURIComponent(path.slice("/api/cart/".length));
    await env.DB.prepare("DELETE FROM cart_items WHERE user_id = ? AND product_id = ?").bind(user.id, productId).run();
    return json(await buildState(env, user));
  }
  if (path === "/api/cart" && method === "DELETE") {
    const user = await requireUser(env, request);
    await env.DB.prepare("DELETE FROM cart_items WHERE user_id = ?").bind(user.id).run();
    return json(await buildState(env, user));
  }
  if (path === "/api/products" && method === "POST") {
    const user = await requireUser(env, request);
    const data = await readJson(request);
    const name = asString(data.name, "Nama produk", 2, 80);
    const emoji = asString(data.emoji ?? "\u{1F955}", "Emoji", 1, 8);
    const category = CATEGORIES.includes(data.category) ? data.category : "Sayur";
    const region = asString(data.region ?? user.region, "Wilayah", 2, 80);
    const basePrice = Math.round(asNumber(data.basePrice, "Harga", 500, 1e7));
    const stockKg = asNumber(data.stockKg, "Stok", 0.5, 1e5);
    const grade = GRADES.includes(data.grade) ? data.grade : "B";
    const healthScore = asNumber(data.healthScore ?? 75, "Skor", 0, 100);
    const storage = STORAGES.includes(data.storage) ? data.storage : "kulkas";
    const shelfLifeDays = asNumber(data.shelfLifeDays ?? 7, "Umur simpan", 0.5, 3650);
    const note = asString(data.note ?? "", "Catatan", 0, 500);
    const rescueAt = asNumber(data.rescueAt ?? Date.now() + 24 * 36e5, "Timer", 0, 9e15);
    const id = uid2("p");
    await env.DB.prepare(
      `INSERT INTO products
       (id,name,emoji,category,seller_id,seller_name,seller_role,region,base_price,stock_kg,initial_stock_kg,grade,health_score,storage,shelf_life_days,created_at,rescue_at,note,wishlist,is_seed)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,0,0)`
    ).bind(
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
      note
    ).run();
    const state = await buildState(env, user);
    return json({ ...state, productId: id }, 201);
  }
  if (path.startsWith("/api/products/") && (method === "PATCH" || method === "PUT")) {
    const user = await requireUser(env, request);
    const productId = decodeURIComponent(path.slice("/api/products/".length));
    const product = await env.DB.prepare("SELECT * FROM products WHERE id = ? AND seller_id = ?").bind(productId, user.id).first();
    if (!product) throw new HttpError(404, "Produk tidak ditemukan di etalase Anda");
    const data = await readJson(request);
    const stockKg = data.stockKg === void 0 ? product.stock_kg : asNumber(data.stockKg, "Stok", 0, 1e5);
    const basePrice = data.basePrice === void 0 ? product.base_price : Math.round(asNumber(data.basePrice, "Harga", 500, 1e7));
    await env.DB.prepare("UPDATE products SET stock_kg = ?, base_price = ? WHERE id = ?").bind(stockKg, basePrice, productId).run();
    return json(await buildState(env, user));
  }
  if (path.startsWith("/api/products/") && method === "DELETE") {
    const user = await requireUser(env, request);
    const productId = decodeURIComponent(path.slice("/api/products/".length));
    const product = await env.DB.prepare("SELECT id FROM products WHERE id = ? AND seller_id = ?").bind(productId, user.id).first();
    if (!product) throw new HttpError(404, "Produk tidak ditemukan di etalase Anda");
    await env.DB.batch([
      env.DB.prepare("DELETE FROM cart_items WHERE product_id = ?").bind(productId),
      env.DB.prepare("DELETE FROM wishlist WHERE product_id = ?").bind(productId),
      env.DB.prepare("DELETE FROM products WHERE id = ?").bind(productId)
    ]);
    return json(await buildState(env, user));
  }
  if (path === "/api/requests" && method === "POST") {
    const user = await requireUser(env, request);
    const data = await readJson(request);
    const commodityKey = asString(data.commodityKey, "Komoditas", 1, 40);
    const commodityName = asString(data.commodityName, "Nama komoditas", 2, 80);
    const emoji = asString(data.emoji ?? "\u{1F955}", "Emoji", 1, 8);
    const qtyKg = asNumber(data.qtyKg, "Jumlah", 0.5, 1e5);
    const maxPrice = Math.round(asNumber(data.maxPrice, "Harga maksimum", 100, 1e7));
    const region = asString(data.region, "Wilayah", 2, 80);
    const neededAt = asNumber(data.neededAt, "Tanggal dibutuhkan", 0, 9e15);
    const note = asString(data.note ?? "", "Catatan", 0, 500);
    const id = uid2("req");
    await env.DB.prepare(
      `INSERT INTO requests
       (id,user_id,buyer_name,role,commodity_key,commodity_name,emoji,qty_kg,max_price,region,needed_at,note,status,created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    ).bind(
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
      "terbuka",
      Date.now()
    ).run();
    return json(await buildState(env, user), 201);
  }
  if (path.startsWith("/api/requests/") && method === "PATCH") {
    const user = await requireUser(env, request);
    const requestId = decodeURIComponent(path.slice("/api/requests/".length));
    const row = await env.DB.prepare("SELECT * FROM requests WHERE id = ? AND user_id = ?").bind(requestId, user.id).first();
    if (!row) throw new HttpError(404, "Food Request tidak ditemukan");
    const next = row.status === "terbuka" ? "terpenuhi" : "terbuka";
    await env.DB.prepare("UPDATE requests SET status = ? WHERE id = ?").bind(next, requestId).run();
    return json(await buildState(env, user));
  }
  if (path.startsWith("/api/requests/") && method === "DELETE") {
    const user = await requireUser(env, request);
    const requestId = decodeURIComponent(path.slice("/api/requests/".length));
    const row = await env.DB.prepare("SELECT id FROM requests WHERE id = ? AND user_id = ?").bind(requestId, user.id).first();
    if (!row) throw new HttpError(404, "Food Request tidak ditemukan");
    await env.DB.prepare("DELETE FROM requests WHERE id = ?").bind(requestId).run();
    return json(await buildState(env, user));
  }
  if (path.startsWith("/api/wishlist/") && method === "POST") {
    const user = await requireUser(env, request);
    const productId = decodeURIComponent(path.slice("/api/wishlist/".length));
    const existing = await env.DB.prepare(
      "SELECT 1 AS ok FROM wishlist WHERE user_id = ? AND product_id = ?"
    ).bind(user.id, productId).first();
    if (existing) {
      await env.DB.batch([
        env.DB.prepare("DELETE FROM wishlist WHERE user_id = ? AND product_id = ?").bind(
          user.id,
          productId
        ),
        env.DB.prepare("UPDATE products SET wishlist = MAX(0, wishlist - 1) WHERE id = ?").bind(
          productId
        )
      ]);
    } else {
      await env.DB.batch([
        env.DB.prepare("INSERT OR IGNORE INTO wishlist (user_id,product_id) VALUES (?,?)").bind(
          user.id,
          productId
        ),
        env.DB.prepare("UPDATE products SET wishlist = wishlist + 1 WHERE id = ?").bind(productId)
      ]);
    }
    return json(await buildState(env, user));
  }
  throw new HttpError(404, "Endpoint tidak ditemukan");
}
__name(handleApi, "handleApi");
var index_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) {
      return env.ASSETS.fetch(request);
    }
    try {
      await ensureSchema(env);
      return await handleApi(request, env);
    } catch (error) {
      if (error instanceof HttpError) {
        return json({ error: error.message }, error.status);
      }
      console.error("panganku-api", error);
      return json({ error: "Terjadi kesalahan pada server. Coba lagi." }, 500);
    }
  }
};

// node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-3XL07L/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = index_default;

// node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-3XL07L/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=index.js.map
