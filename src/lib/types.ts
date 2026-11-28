export type Role =
  | 'petani'
  | 'pedagang'
  | 'distributor'
  | 'rumah_tangga'
  | 'umkm'
  | 'komunitas'
  | 'peternak';

export type Grade = 'A' | 'B' | 'C' | 'D' | 'E';

export type Storage = 'suhu_ruang' | 'kulkas' | 'freezer';

export type Category = 'Sayur' | 'Buah' | 'Beras & Biji' | 'Protein' | 'Bumbu' | 'Olahan';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  region: string;
  org: string;
  phone: string;
}

export interface Product {
  id: string;
  name: string;
  emoji: string;
  category: Category;
  sellerId: string;
  sellerName: string;
  sellerRole: Role;
  region: string;
  basePrice: number;
  stockKg: number;
  initialStockKg: number;
  grade: Grade;
  healthScore: number;
  storage: Storage;
  shelfLifeDays: number;
  createdAt: number;
  rescueAt: number;
  note: string;
  wishlist: number;
}

export interface CartLine {
  productId: string;
  qty: number;
}

export type OrderStatus =
  | 'menunggu_pembayaran'
  | 'diproses'
  | 'siap'
  | 'dikirim'
  | 'selesai'
  | 'dibatalkan';

export type PaymentMethod = 'qris' | 'transfer' | 'ewallet' | 'cod';

export type PaymentStatus = 'belum_bayar' | 'menunggu_verifikasi' | 'dibayar' | 'cod';

export interface OrderEvent {
  id: string;
  status: OrderStatus;
  label: string;
  createdAt: number;
}

export interface OrderSeller {
  id: string;
  name: string;
  region: string;
  phone: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  emoji: string;
  grade: Grade;
  qty: number;
  unitPrice: number;
  savings: number;
}

export interface Order {
  id: string;
  code: string;
  items: OrderItem[];
  total: number;
  savings: number;
  status: OrderStatus;
  mode: 'ambil' | 'kirim';
  address: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  shipping: number;
  grandTotal: number;
  phone: string;
  note: string;
  updatedAt: number;
  events: OrderEvent[];
  sellers: OrderSeller[];
  createdAt: number;
  buyerName: string;
}

export interface FoodRequest {
  id: string;
  buyerName: string;
  role: Role;
  commodityKey: string;
  commodityName: string;
  emoji: string;
  qtyKg: number;
  maxPrice: number;
  region: string;
  neededAt: number;
  note: string;
  status: 'terbuka' | 'terpenuhi';
  createdAt: number;
  mine?: boolean;
}

export interface State {
  user: User;
  products: Product[];
  orders: Order[];
  /** Pesanan yang berisi produk milik pengguna (sisi penjual). */
  sales: Order[];
  requests: FoodRequest[];
  cart: CartLine[];
  wishlist: string[];
  clockOffset: number;
  platform?: { kg: number; meals: number; co2: number };
}
