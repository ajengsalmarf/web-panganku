/**
 * Foto produk komoditas. Dipakai kartu produk, detail, keranjang,
 * etalase, dan pesanan agar tampilan konsisten.
 */
const BY_NAME: Record<string, string> = {
  'Tomat Segar': 'tomat',
  'Cabai Merah': 'cabai',
  'Jeruk Medan': 'jeruk',
  'Bayam Segar': 'bayam',
  'Pisang Cavendish': 'pisang',
  'Kentang Dieng': 'kentang',
  'Telur Ayam': 'telur',
  'Roti Tawar': 'roti',
  'Jagung Manis': 'jagung',
  'Ikan Kembung': 'ikan',
  'Bawang Merah': 'bawang',
  'Mangga Harum Manis': 'mangga',
  'Wortel Brastagi': 'wortel',
  'Beras Medium': 'pasar',
};

export function photoForName(name: string): string {
  return `/images/products/${BY_NAME[name] ?? 'pasar'}.jpg`;
}

export function productPhoto(product: { name: string }): string {
  return photoForName(product.name);
}
