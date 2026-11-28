import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { EmptyState, GradeChip, Modal, RescueTimer } from '../components/ui';
import { productPhoto } from '../lib/media';
import { PAYMENT_METHODS, SHIPPING_FEE, paymentMethodInfo } from '../lib/order';
import { useStore } from '../lib/store';
import type { Order, PaymentMethod } from '../lib/types';
import { formatIDR } from '../lib/utils';

export function Cart() {
  const { cartDetails, cartSubtotal, cartSavings, setQty, removeFromCart, clearCart, checkout, user, notify } =
    useStore();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'ambil' | 'kirim'>('ambil');
  const [address, setAddress] = useState(`${user.org}, ${user.region}`);
  const [phone, setPhone] = useState(user.phone);
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [success, setSuccess] = useState<Order | null>(null);

  const shipping = mode === 'kirim' ? SHIPPING_FEE : 0;
  const total = cartSubtotal + shipping;
  const method = paymentMethodInfo(paymentMethod);
  const pickupRegions = [...new Set(cartDetails.map(({ product }) => product.region))];
  const pickupRegion = pickupRegions.length === 1 ? pickupRegions[0] : 'wilayah penjual';

  const submit = async () => {
    if (mode === 'kirim' && address.trim().length < 8) {
      notify('Lengkapi alamat pengiriman terlebih dahulu', 'error');
      return;
    }
    if (phone.replace(/[^\d]/g, '').length < 8) {
      notify('Isi nomor WhatsApp yang bisa dihubungi', 'error');
      return;
    }
    const order = await checkout({
      mode,
      address: mode === 'kirim' ? address.trim() : '',
      phone: phone.trim(),
      note: note.trim(),
      paymentMethod,
    });
    if (order) setSuccess(order);
  };

  return (
    <div className="page-wrap cart-page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Keranjang penyelamatan</p>
          <h1>Keranjang &amp; checkout</h1>
          <p className="page-sub">Setiap kilogram yang dibeli mengurangi potensi food waste.</p>
        </div>
        <Link to="/jelajah" className="link-arrow">
          <Icon name="arrow-left" size={15} /> Lanjut jelajah
        </Link>
      </header>

      {cartDetails.length === 0 ? (
        <EmptyState
          icon="cart"
          title="Keranjang masih kosong"
          text="Pilih pangan surplus dengan grade dan sisa waktu yang sesuai kebutuhanmu."
          action={{ label: 'Jelajahi pangan surplus', to: '/jelajah' }}
        />
      ) : (
        <div className="cart-grid">
          <div className="cart-items">
            <div className="cart-head">
              <span>{cartDetails.length} produk</span>
              <button type="button" className="text-btn" onClick={clearCart}>
                Kosongkan
              </button>
            </div>

            {cartDetails.map(({ product, qty, subtotal }) => (
              <article className="cart-item" key={product.id}>
                <img
                  className={`cart-emoji grade-${product.grade.toLowerCase()}`}
                  src={productPhoto(product)}
                  alt={product.name}
                />
                <div className="cart-item-main">
                  <div className="cart-item-title">
                    <Link to={`/produk/${product.id}`}>{product.name}</Link>
                    <GradeChip grade={product.grade} />
                  </div>
                  <p>
                    {product.sellerName} · {product.region}
                  </p>
                  <div className="cart-item-timer">
                    <RescueTimer to={product.rescueAt} grade={product.grade} compact />
                    <span>sisa stok {product.stockKg} kg</span>
                  </div>
                  <button
                    type="button"
                    className="text-btn text-danger"
                    onClick={() => removeFromCart(product.id)}
                  >
                    <Icon name="trash" size={14} /> Hapus
                  </button>
                </div>
                <div className="cart-item-side">
                  <div className="stepper">
                    <button type="button" onClick={() => setQty(product.id, qty - 1)} aria-label="Kurangi">
                      <Icon name="minus" size={14} />
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={product.stockKg}
                      value={qty}
                      onChange={(e) => setQty(product.id, Number(e.target.value) || 1)}
                      aria-label={`Jumlah ${product.name}`}
                    />
                    <button type="button" onClick={() => setQty(product.id, qty + 1)} aria-label="Tambah">
                      <Icon name="plus" size={14} />
                    </button>
                  </div>
                  <strong>{formatIDR(subtotal)}</strong>
                </div>
              </article>
            ))}

            <div className="cart-tip">
              <Icon name="leaf" size={17} />
              <span>
                Hemat <strong>{formatIDR(cartSavings)}</strong> dari harga normal, dan selamatkan{' '}
                <strong>{cartDetails.reduce((s, c) => s + c.qty, 0)} kg</strong> pangan dari food waste.
              </span>
            </div>
          </div>

          <aside className="summary-card">
            <h2>Ringkasan pesanan</h2>

            <div className="mode-toggle">
              <button
                type="button"
                className={mode === 'ambil' ? 'is-active' : ''}
                onClick={() => setMode('ambil')}
              >
                <Icon name="store" size={16} /> Ambil sendiri
              </button>
              <button
                type="button"
                className={mode === 'kirim' ? 'is-active' : ''}
                onClick={() => setMode('kirim')}
              >
                <Icon name="truck" size={16} /> Dikirim
              </button>
            </div>

            {mode === 'kirim' ? (
              <label className="field">
                <span>Alamat pengiriman</span>
                <textarea
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Nama jalan, nomor rumah, kelurahan…"
                />
              </label>
            ) : (
              <div className="pickup-note">
                <Icon name="map-pin" size={16} />
                <div>
                  <strong>Ambil di {pickupRegion}</strong>
                  <span>Alamat lengkap penjual dikirim lewat WhatsApp setelah pesanan dibuat.</span>
                </div>
              </div>
            )}

            <label className="field">
              <span>Nomor WhatsApp</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="08xx xxxx xxxx"
              />
              <small>Dipakai penjual untuk konfirmasi pesanan dan pembayaran.</small>
            </label>

            <div className="pay-picker">
              <span className="pay-picker-label">Metode pembayaran</span>
              <div className="pay-methods">
                {PAYMENT_METHODS.map((option) => (
                  <button
                    type="button"
                    key={option.key}
                    className={`pay-method ${paymentMethod === option.key ? 'is-active' : ''}`}
                    onClick={() => setPaymentMethod(option.key)}
                    aria-pressed={paymentMethod === option.key}
                  >
                    <span className="pay-radio" aria-hidden="true" />
                    <span>
                      <strong>{option.label}</strong>
                      <small>{option.desc}</small>
                    </span>
                  </button>
                ))}
              </div>
              <p className="pay-hint">
                {paymentMethod === 'cod'
                  ? 'Pesanan langsung diproses dan dibayar saat diambil/diterima.'
                  : `Setelah pesanan dibuat, bayar lewat ${method.label} lalu tandai "Saya sudah membayar".`}
              </p>
            </div>

            <label className="field">
              <span>Catatan pesanan (opsional)</span>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Contoh: ambil sore hari, tolong pisahkan per grade."
              />
            </label>

            <dl className="summary-lines">
              <div>
                <dt>Subtotal</dt>
                <dd>{formatIDR(cartSubtotal)}</dd>
              </div>
              <div>
                <dt>Ongkos kirim</dt>
                <dd>{shipping === 0 ? 'Gratis' : formatIDR(shipping)}</dd>
              </div>
              <div className="summary-save">
                <dt>Penghematan</dt>
                <dd>-{formatIDR(cartSavings)}</dd>
              </div>
              <div className="summary-total">
                <dt>Total bayar</dt>
                <dd>{formatIDR(total)}</dd>
              </div>
            </dl>

            <button type="button" className="btn btn-primary btn-block" onClick={submit}>
              Buat pesanan
              <Icon name="arrow-right" size={17} />
            </button>
            <p className="summary-foot">
              <Icon name="shield" size={14} /> Estimasi penghematan CO₂e:{' '}
              {(cartDetails.reduce((s, c) => s + c.qty, 0) * 1.8).toFixed(1)} kg
            </p>
          </aside>
        </div>
      )}

      <Modal open={Boolean(success)} onClose={() => setSuccess(null)} width={480}>
        {success && (
          <div className="success-modal">
            <span className="success-icon">
              <Icon name="check" size={30} />
            </span>
            <p className="eyebrow">Pesanan dibuat</p>
            <h2>Terima kasih sudah menyelamatkan pangan!</h2>
            <p className="modal-sub">
              Pesanan <strong>{success.code}</strong> dengan total{' '}
              <strong>{formatIDR(success.grandTotal)}</strong> tercatat. Pembayaran:{' '}
              <strong>{paymentMethodInfo(success.paymentMethod).label}</strong>. Kamu menyelamatkan{' '}
              <strong>{success.items.reduce((s, i) => s + i.qty, 0)} kg</strong> pangan.
            </p>
            <div className="success-actions">
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={() => {
                  const id = success.id;
                  setSuccess(null);
                  navigate(`/pesanan/${id}`);
                }}
              >
                Lihat detail pesanan
              </button>
              <button type="button" className="btn btn-ghost btn-block" onClick={() => setSuccess(null)}>
                Tutup
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
