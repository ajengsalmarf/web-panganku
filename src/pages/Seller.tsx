import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { EmptyState, GradeBadge, Modal, RescueTimer } from '../components/ui';
import { GRADE_INFO, ROLES } from '../lib/kb';
import { matchesForProduct } from '../lib/matching';
import { orderStatusMeta, paymentMethodInfo, paymentStatusLabel } from '../lib/order';
import { photoForName } from '../lib/media';
import { priceFor, useStore } from '../lib/store';
import type { Product } from '../lib/types';
import { formatDateTime, formatIDR, formatKg } from '../lib/utils';

export function Seller() {
  const {
    products,
    requests,
    sales,
    user,
    patchProduct,
    removeProduct,
    setRole,
    updateOrder,
    notify,
    now,
  } = useStore();
  const [editing, setEditing] = useState<Product | null>(null);
  const [editStock, setEditStock] = useState('0');
  const [editPrice, setEditPrice] = useState('0');
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);

  const mine = products.filter((p) => p.sellerId === user.id);
  const active = mine.filter((p) => p.stockKg > 0);
  const stockValue = active.reduce((s, p) => s + priceFor(p.basePrice, p.grade) * p.stockKg, 0);
  const urgent = active.filter((p) => p.rescueAt - now <= 12 * 3600000);
  const sold = mine.reduce((s, p) => s + Math.max(0, p.initialStockKg - p.stockKg), 0);
  const avgScore = active.length
    ? Math.round(active.reduce((s, p) => s + p.healthScore, 0) / active.length)
    : 0;

  const opportunities = active
    .slice()
    .sort((a, b) => a.rescueAt - b.rescueAt)
    .flatMap((p) =>
      matchesForProduct(p, requests)
        .slice(0, 2)
        .map((m) => ({ product: p, match: m })),
    )
    .slice(0, 4);

  const openEdit = (p: Product) => {
    setEditing(p);
    setEditStock(String(p.stockKg));
    setEditPrice(String(p.basePrice));
  };

  const saveEdit = () => {
    if (!editing) return;
    const stock = Number(editStock);
    const price = Number(editPrice) || editing.basePrice;
    if (!Number.isFinite(stock) || stock < 0) {
      notify('Jumlah stok tidak valid', 'error');
      return;
    }
    patchProduct(editing.id, { stockKg: stock, basePrice: price });
    notify('Detail produk diperbarui');
    setEditing(null);
  };

  return (
    <div className="page-wrap seller-page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Pusat penjual</p>
          <h1>Etalase saya</h1>
          <p className="page-sub">
            {user.name} · {ROLES[user.role].label} · {user.region}. Kelola surplus, pantau Food Rescue
            Timer, dan tangkap peluang Smart Matching.
          </p>
        </div>
        <div className="page-head-actions">
          <Link to="/pindai" className="btn btn-primary btn-sm">
            <Icon name="scan" size={16} />
            Pindai produk
          </Link>
        </div>
      </header>

      {ROLES[user.role].group !== 'penjual' && (
        <div className="notice notice-amber">
          <Icon name="info" size={16} />
          Akun ini sedang memakai peran pembeli. Produk hasil pemindaian tetap bisa dikelola, namun
          untuk pengalaman penuh kamu bisa beralih ke peran penjual.
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRole('pedagang')}>
            Beralih ke pedagang
          </button>
        </div>
      )}

      <div className="seller-stats">
        <div className="stat-card">
          <span className="stat-icon"><Icon name="package" size={18} /></span>
          <div>
            <span>Produk aktif</span>
            <strong>{active.length}</strong>
            <small>{formatKg(active.reduce((s, p) => s + p.stockKg, 0))} tersedia</small>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon"><Icon name="chart" size={18} /></span>
          <div>
            <span>Nilai stok</span>
            <strong>{formatIDR(stockValue)}</strong>
            <small>harga sesuai grade saat ini</small>
          </div>
        </div>
        <div className="stat-card stat-urgent">
          <span className="stat-icon"><Icon name="clock" size={18} /></span>
          <div>
            <span>Mendesak</span>
            <strong>{urgent.length} produk</strong>
            <small>turun grade &lt; 12 jam</small>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon"><Icon name="leaf" size={18} /></span>
          <div>
            <span>Terselamatkan</span>
            <strong>{formatKg(sold)}</strong>
            <small>rata-rata skor {avgScore}/100</small>
          </div>
        </div>
      </div>

      <section className="panel seller-orders">
        <div className="panel-head">
          <div>
            <h2>Pesanan masuk</h2>
            <p>Pesanan pembeli yang memuat produkmu. Konfirmasi pembayaran dan siapkan pesanan di sini.</p>
          </div>
          <span className="pill pill-soft">{sales.length} pesanan</span>
        </div>

        {sales.length === 0 ? (
          <p className="empty-inline">
            Belum ada pesanan masuk. Produk yang tayang di etalase akan muncul di sini saat dibeli.
          </p>
        ) : (
          <div className="sales-list">
            {sales.map((order) => {
              const meta = orderStatusMeta(order);
              const paid = order.paymentStatus === 'dibayar' || order.paymentStatus === 'cod';
              const kg = order.items.reduce((sum, item) => sum + item.qty, 0);
              return (
                <article className="sale-row" key={order.id}>
                  <div className="sale-main">
                    <div className="sale-top">
                      <strong>{order.code}</strong>
                      <span className={`status-badge status-${meta.tone}`}>{meta.label}</span>
                    </div>
                    <span>
                      {order.buyerName} · {kg} kg · {formatDateTime(order.createdAt)}
                    </span>
                    <span>
                      {paymentMethodInfo(order.paymentMethod).label} ·{' '}
                      {paymentStatusLabel(order)}
                    </span>
                  </div>
                  <strong className="sale-total">{formatIDR(order.grandTotal)}</strong>
                  <div className="sale-actions">
                    {order.paymentStatus === 'menunggu_verifikasi' && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() =>
                          void updateOrder(
                            order.id,
                            'verify',
                            'Pembayaran dikonfirmasi. Pesanan masuk proses.',
                          )
                        }
                      >
                        Konfirmasi bayar
                      </button>
                    )}
                    {order.status === 'diproses' && paid && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => void updateOrder(order.id, 'ready', 'Pesanan ditandai siap.')}
                      >
                        Tandai siap
                      </button>
                    )}
                    {order.status === 'siap' && order.mode === 'kirim' && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() =>
                          void updateOrder(order.id, 'ship', 'Pesanan ditandai sedang dikirim.')
                        }
                      >
                        Kirim
                      </button>
                    )}
                    <Link to={`/pesanan/${order.id}`} className="btn btn-ghost btn-sm">
                      Detail
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <div className="seller-grid">
        <section className="panel seller-list">
          <div className="panel-head">
            <div>
              <h2>Produk di etalase</h2>
              <p>Harga dan jalur distribusi mengikuti grade secara otomatis.</p>
            </div>
          </div>

          {mine.length === 0 ? (
            <EmptyState
              icon="store"
              title="Etalase masih kosong"
              text="Pindai surplus pertamamu untuk mendapatkan Food Health Score, grade, dan Food Rescue Timer."
              action={{ label: 'Pindai produk', to: '/pindai' }}
            />
          ) : (
            <div className="seller-products">
              {mine.map((p) => {
                const info = GRADE_INFO[p.grade];
                const price = priceFor(p.basePrice, p.grade);
                const low = p.stockKg <= 5;
                return (
                  <article className="seller-product" key={p.id}>
                    <img className={`seller-emoji grade-${info.tone}`} src={photoForName(p.name)} alt="" />
                    <div className="seller-product-main">
                      <div className="seller-product-title">
                        <Link to={`/produk/${p.id}`}>{p.name}</Link>
                        <GradeBadge grade={p.grade} />
                      </div>
                      <div className="seller-product-meta">
                        <span>{p.region}</span>
                        <span>Skor {Math.round(p.healthScore)}/100</span>
                        <span>Ditayangkan {formatDateTime(p.createdAt)}</span>
                      </div>
                      <div className="seller-product-timer">
                        <RescueTimer to={p.rescueAt} grade={p.grade} showLabel />
                        <span className={low ? 'stock stock-low' : 'stock'}>
                          Sisa {formatKg(p.stockKg)}
                        </span>
                      </div>
                    </div>
                    <div className="seller-product-price">
                      <strong>{formatIDR(price)}</strong>
                      <span>/kg · {info.purpose}</span>
                    </div>
                    <div className="seller-product-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Sunting ${p.name}`}
                        onClick={() => openEdit(p)}
                      >
                        <Icon name="edit" size={17} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-danger"
                        aria-label={`Hapus ${p.name}`}
                        onClick={() => setConfirmDelete(p)}
                      >
                        <Icon name="trash" size={17} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <aside className="seller-side">
          <section className="panel matching-panel">
            <div className="panel-head">
              <div>
                <h2>Peluang Smart Matching</h2>
                <p>Food Request yang menunggu produkmu.</p>
              </div>
            </div>
            {opportunities.length === 0 ? (
              <p className="empty-inline">
                Belum ada permintaan yang cocok. Tambah produk atau pantau Food Request.
              </p>
            ) : (
              <div className="opportunity-list">
                {opportunities.map(({ product, match }) => (
                  <div className="opportunity" key={`${product.id}-${match.request.id}`}>
                    <div className="opportunity-head">
                      <span className="opportunity-emoji">{product.emoji}</span>
                      <div>
                        <strong>{product.name}</strong>
                        <span>
                          untuk {match.request.buyerName} · {match.request.region}
                        </span>
                      </div>
                      <span className="match-score">{match.score}%</span>
                    </div>
                    <div className="opportunity-need">
                      <span>
                        Butuh {match.request.qtyKg} kg · maks {formatIDR(match.request.maxPrice)}/kg
                      </span>
                      <RescueTimer to={product.rescueAt} grade={product.grade} compact />
                    </div>
                    <div className="opportunity-reasons">
                      {match.reasons.slice(0, 2).map((reason) => (
                        <span key={reason}>
                          <Icon name="check" size={11} />
                          {reason}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <Link to="/kebutuhan" className="link-arrow">
              Lihat semua Food Request
              <Icon name="arrow-right" size={15} />
            </Link>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>Food Rescue Timer</h2>
                <p>Mekanisme prioritas redistribusi.</p>
              </div>
            </div>
            <p className="prose">
              Setiap produk memiliki timer hingga grade berikutnya. Saat timer habis, sistem menurunkan
              grade, menyesuaikan harga, dan mengarahkan produk ke jalur distribusi baru.
            </p>
            <div className="sim-box">
              <div>
                <strong>Timer berjalan nyata</strong>
                <span>Grade dan harga turun otomatis mengikuti waktu sebenarnya, tanpa simulasi.</span>
              </div>
              <Icon name="clock" size={18} />
            </div>
            <div className="timer-legend">
              <span><i className="dot-calm" /> &gt; 24 jam</span>
              <span><i className="dot-warn" /> 6–24 jam</span>
              <span><i className="dot-critical" /> &lt; 6 jam</span>
            </div>
          </section>
        </aside>
      </div>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Sunting produk" eyebrow="Etalase" width={460}>
        {editing && (
          <div className="form-stack">
            <div className="edit-preview">
              <img
                className={`seller-emoji grade-${GRADE_INFO[editing.grade].tone}`}
                src={photoForName(editing.name)}
                alt=""
              />
              <div>
                <strong>{editing.name}</strong>
                <span>
                  Grade {editing.grade} · {GRADE_INFO[editing.grade].purpose}
                </span>
              </div>
            </div>
            <label className="field">
              <span>Stok tersedia (kg)</span>
              <input
                type="number"
                min={0}
                step={0.5}
                value={editStock}
                onChange={(e) => setEditStock(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Harga pasar / kg</span>
              <input
                type="number"
                min={500}
                step={500}
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value)}
              />
              <small>
                Harga jual otomatis: {formatIDR(priceFor(Number(editPrice) || editing.basePrice, editing.grade))}
                /kg untuk grade {editing.grade}.
              </small>
            </label>
            <button type="button" className="btn btn-primary btn-block" onClick={saveEdit}>
              Simpan perubahan
            </button>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title="Hapus produk dari etalase?"
        eyebrow="Konfirmasi"
        width={420}
      >
        {confirmDelete && (
          <div className="form-stack">
            <p className="prose">
              {confirmDelete.name} akan dihapus dari etalase dan tidak bisa dibeli lagi. Produk tetap
              tercatat pada riwayat pesanan yang sudah ada.
            </p>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setConfirmDelete(null)}>
                Batal
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  removeProduct(confirmDelete.id);
                  setConfirmDelete(null);
                }}
              >
                Hapus produk
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
