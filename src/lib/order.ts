import type { OrderStatus, PaymentMethod, PaymentStatus } from './types';

/** Ongkos kirim tetap untuk mode kirim. Dipakai server & klien. */
export const SHIPPING_FEE = 8000;

export interface PaymentMethodInfo {
  key: PaymentMethod;
  label: string;
  desc: string;
  steps: string[];
}

/**
 * Metode pembayaran yang tersedia. Detail tujuan pembayaran (rekening / QRIS
 * penjual) dikonfirmasi penjual lewat WhatsApp karena PANGANKU tidak menyimpan
 * data rekening; status pembayaran tetap dicatat di database.
 */
export const PAYMENT_METHODS: PaymentMethodInfo[] = [
  {
    key: 'qris',
    label: 'QRIS',
    desc: 'Pindai dari semua aplikasi bank & e-wallet',
    steps: [
      'Pilih QRIS saat checkout, lalu buat pesanan.',
      'Penjual mengirim kode QRIS melalui WhatsApp beserta nominalnya.',
      'Pindai QRIS, periksa nominal, dan selesaikan pembayaran.',
      'Tekan "Saya sudah membayar" di halaman pesanan.',
    ],
  },
  {
    key: 'transfer',
    label: 'Transfer bank',
    desc: 'BCA, Mandiri, BNI, atau BRI',
    steps: [
      'Pilih transfer bank saat checkout, lalu buat pesanan.',
      'Penjual mengirim nomor rekening melalui WhatsApp.',
      'Transfer sesuai total pesanan dan cantumkan kode pesanan pada berita transfer.',
      'Tekan "Saya sudah membayar" di halaman pesanan.',
    ],
  },
  {
    key: 'ewallet',
    label: 'E-wallet',
    desc: 'GoPay, OVO, DANA, ShopeePay',
    steps: [
      'Pilih e-wallet saat checkout, lalu buat pesanan.',
      'Penjual mengirim nomor e-wallet melalui WhatsApp.',
      'Kirim dana sesuai total pesanan dan cantumkan kode pesanan.',
      'Tekan "Saya sudah membayar" di halaman pesanan.',
    ],
  },
  {
    key: 'cod',
    label: 'Bayar di tempat',
    desc: 'Tunai saat pesanan diambil atau diterima',
    steps: [
      'Pilih bayar di tempat, lalu buat pesanan.',
      'Siapkan uang tunai sejumlah total pesanan.',
      'Bayar saat pesanan diambil atau diterima.',
      'Pesanan ditandai lunas setelah pembeli mengonfirmasi penerimaan.',
    ],
  },
];

export function paymentMethodInfo(key: PaymentMethod): PaymentMethodInfo {
  return PAYMENT_METHODS.find((method) => method.key === key) ?? PAYMENT_METHODS[PAYMENT_METHODS.length - 1];
}

export const ORDER_STATUS: Record<OrderStatus, { label: string; tone: string; step: number }> = {
  menunggu_pembayaran: { label: 'Menunggu pembayaran', tone: 'warn', step: 0 },
  diproses: { label: 'Diproses penjual', tone: 'info', step: 2 },
  siap: { label: 'Siap diambil / dikirim', tone: 'info', step: 3 },
  dikirim: { label: 'Dalam pengiriman', tone: 'info', step: 3 },
  selesai: { label: 'Selesai', tone: 'success', step: 4 },
  dibatalkan: { label: 'Dibatalkan', tone: 'danger', step: -1 },
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  belum_bayar: 'Belum dibayar',
  menunggu_verifikasi: 'Menunggu konfirmasi penjual',
  dibayar: 'Sudah dibayar',
  cod: 'COD — bayar saat diterima',
};

/** Label pembayaran yang tidak menyesatkan untuk pesanan COD. */
export function paymentStatusLabel(order: {
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
}): string {
  if (order.paymentMethod === 'cod' || order.paymentStatus === 'cod') {
    return order.status === 'selesai' ? 'Lunas saat diterima (COD)' : 'COD — bayar saat diterima';
  }
  return PAYMENT_STATUS_LABEL[order.paymentStatus];
}

/**
 * Label badge status pesanan. Pesanan non-COD yang sudah ditandai pembeli
 * belum berubah statusnya, jadi badge dibuat eksplisit menunggu konfirmasi
 * penjual agar terlihat progresnya.
 */
export function orderStatusMeta(order: {
  status: OrderStatus;
  paymentStatus: PaymentStatus;
}): { label: string; tone: string; step: number } {
  const meta = ORDER_STATUS[order.status];
  if (order.status === 'menunggu_pembayaran' && order.paymentStatus === 'menunggu_verifikasi') {
    return { label: 'Menunggu konfirmasi penjual', tone: 'info', step: meta.step };
  }
  return meta;
}

/** Tahapan progres pesanan; label menyesuaikan mode ambil / kirim. */
export function orderSteps(mode: 'ambil' | 'kirim'): string[] {
  return [
    'Pesanan dibuat',
    'Pembayaran dikonfirmasi',
    'Disiapkan penjual',
    mode === 'kirim' ? 'Dikirim' : 'Siap diambil',
    'Selesai',
  ];
}

export function canCancel(order: { status: OrderStatus; paymentStatus: PaymentStatus }): boolean {
  return (
    (order.status === 'menunggu_pembayaran' || order.status === 'diproses') &&
    order.paymentStatus !== 'dibayar'
  );
}

/** Tautan WhatsApp dari nomor Indonesia (08xx → 628xx). */
export function whatsappLink(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  const intl = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${intl}?text=${encodeURIComponent(message)}`;
}

/** Pencarian lokasi di Google Maps (untuk tautan "buka di aplikasi"). */
export function googleMapsLink(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
