import { Link, useParams } from 'react-router-dom';
import { GoogleMap } from '../components/GoogleMap';
import { Icon } from '../components/Icon';
import { EmptyState, GradeChip } from '../components/ui';
import { photoForName } from '../lib/media';
import {
  canCancel,
  orderStatusMeta,
  orderSteps,
  paymentMethodInfo,
  paymentStatusLabel,
  whatsappLink,
} from '../lib/order';
import { useStore } from '../lib/store';
import type { Order } from '../lib/types';
import { formatDateTime, formatIDR } from '../lib/utils';

export function OrderDetail() {
  const { orderId } = useParams();
  const { orders, sales, updateOrder, user } = useStore();
  const order = [...orders, ...sales].find((item) => item.id === orderId);

  if (!order) {
    return (
      <div className="page-wrap">
        <EmptyState
          icon="receipt"
          title="Pesanan tidak ditemukan"
          text="Pesanan ini tidak ada di akunmu, atau tautannya sudah tidak berlaku."
          action={{ label: 'Lihat pesanan saya', to: '/pesanan' }}
        />
      </div>
    );
  }

  const isBuyer = orders.some((item) => item.id === order.id);
  const isSeller = sales.some((item) => item.id === order.id);
  const meta = orderStatusMeta(order);
  const method = paymentMethodInfo(order.paymentMethod);
  const steps = orderSteps(order.mode);
  const mapQuery =
    order.mode === 'kirim'
      ? order.address || `${user.region}, Indonesia`
      : `${order.sellers[0]?.region ?? user.region}, Indonesia`;
  const seller = order.sellers[0];

  const act = (action: string, message: string) => {
    void updateOrder(order.id, action, message);
  };

  const cancel = () => {
    if (window.confirm('Batalkan pesanan ini? Stok produk akan dikembalikan ke etalase penjual.')) {
      act('cancel', 'Pesanan dibatalkan dan stok dikembalikan.');
    }
  };

  const timeline: Order['events'] =
    order.events.length > 0
      ? order.events
      : [{ id: 'awal', status: order.status, label: 'Pesanan dibuat', createdAt: order.createdAt }];

  return (
    <div className="page-wrap order-detail-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/pesanan">Pesanan saya</Link>
        <Icon name="chevron-right" size={13} />
        <span>{order.code}</span>
      </nav>

      <header className="page-head">
        <div>
          <p className="eyebrow">Detail pesanan</p>
          <h1>{order.code}</h1>
          <p className="page-sub">
            Dibuat {formatDateTime(order.createdAt)} · {order.items.length} produk ·{' '}
            {order.mode === 'ambil' ? 'ambil sendiri' : 'dikirim'}
          </p>
        </div>
        <span className={`status-badge status-${meta.tone}`}>{meta.label}</span>
      </header>

      <div className="order-detail-grid">
        <div className="order-detail-main">
          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>Progres pesanan</h2>
                <p>Status diperbarui oleh pembeli dan penjual sesuai tahapannya.</p>
              </div>
            </div>

            {order.status === 'dibatalkan' ? (
              <div className="order-cancelled">
                <Icon name="info" size={15} /> Pesanan dibatalkan. Stok produk sudah dikembalikan ke
                etalase penjual.
              </div>
            ) : (
              <div className="order-track order-track-lg">
                {steps.map((label, i) => (
                  <div className={`track-step ${i <= meta.step ? 'is-done' : ''}`} key={label}>
                    <span className="track-dot">
                      {i <= meta.step ? <Icon name="check" size={11} /> : i + 1}
                    </span>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            )}

            <ul className="order-timeline">
              {timeline.map((event) => (
                <li key={event.id}>
                  <span className="timeline-dot">
                    <Icon name="check" size={12} />
                  </span>
                  <div>
                    <strong>{event.label}</strong>
                    <span>{formatDateTime(event.createdAt)}</span>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>Rincian belanja</h2>
                <p>Harga sudah mengikuti Food Grade saat pesanan dibuat.</p>
              </div>
            </div>

            <div className="order-items">
              {order.items.map((item) => (
                <div className="order-item" key={item.productId}>
                  <img className="order-emoji" src={photoForName(item.name)} alt="" />
                  <div>
                    <strong>{item.name}</strong>
                    <span>
                      {item.qty} kg × {formatIDR(item.unitPrice)}
                    </span>
                  </div>
                  <GradeChip grade={item.grade} />
                  <strong className="order-item-total">{formatIDR(item.qty * item.unitPrice)}</strong>
                </div>
              ))}
            </div>

            <dl className="summary-lines summary-lines-boxed">
              <div>
                <dt>Subtotal produk</dt>
                <dd>{formatIDR(order.total)}</dd>
              </div>
              <div>
                <dt>Ongkos kirim</dt>
                <dd>{order.shipping === 0 ? 'Gratis' : formatIDR(order.shipping)}</dd>
              </div>
              <div className="summary-save">
                <dt>Penghematan dari harga normal</dt>
                <dd>-{formatIDR(order.savings)}</dd>
              </div>
              <div className="summary-total">
                <dt>Total bayar</dt>
                <dd>{formatIDR(order.grandTotal)}</dd>
              </div>
            </dl>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>{order.mode === 'kirim' ? 'Alamat pengiriman' : 'Titik pengambilan'}</h2>
                <p>
                  {order.mode === 'kirim'
                    ? 'Pesanan diantar ke alamat berikut.'
                    : 'Ambil pesanan di wilayah penjual yang ditunjukkan peta.'}
                </p>
              </div>
            </div>

            <dl className="order-info">
              <div>
                <dt>Nama penerima</dt>
                <dd>{order.buyerName}</dd>
              </div>
              <div>
                <dt>WhatsApp</dt>
                <dd>{order.phone}</dd>
              </div>
              <div>
                <dt>{order.mode === 'kirim' ? 'Alamat' : 'Wilayah'}</dt>
                <dd>
                  {order.mode === 'kirim'
                    ? order.address
                    : order.sellers[0]?.region || user.region}
                </dd>
              </div>
              {order.note && (
                <div>
                  <dt>Catatan</dt>
                  <dd>{order.note}</dd>
                </div>
              )}
            </dl>

            <GoogleMap
              query={mapQuery}
              title={`Lokasi ${order.mode === 'kirim' ? 'pengiriman' : 'pengambilan'} ${order.code}`}
              height={260}
            />
          </section>
        </div>

        <aside className="order-detail-side">
          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>Pembayaran</h2>
                <p>{method.label}</p>
              </div>
            </div>

            <div className="payment-status">
              <span>Status pembayaran</span>
              <strong>{paymentStatusLabel(order)}</strong>
            </div>

            <p className="payment-total">
              Total <strong>{formatIDR(order.grandTotal)}</strong>
            </p>

            <ol className="pay-instructions">
              {method.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>

            {isBuyer && order.status === 'menunggu_pembayaran' && order.paymentStatus === 'belum_bayar' && (
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={() =>
                  act('pay', 'Pembayaran ditandai. Menunggu konfirmasi penjual.')
                }
              >
                <Icon name="check" size={16} /> Saya sudah membayar
              </button>
            )}

            {isBuyer && order.status !== 'menunggu_pembayaran' && order.paymentStatus === 'cod' && (
              <p className="pay-hint">Bayar tunai sebesar total di atas saat pesanan diterima.</p>
            )}

            {canCancel(order) && isBuyer && (
              <button type="button" className="btn btn-ghost btn-block" onClick={cancel}>
                Batalkan pesanan
              </button>
            )}
          </section>

          {seller && (
            <section className="panel">
              <div className="panel-head">
                <div>
                  <h2>Penjual</h2>
                  <p>{seller.region}</p>
                </div>
              </div>
              <ul className="seller-contact">
                {order.sellers.map((item) => (
                  <li key={item.id}>
                    <span className="avatar avatar-sm">
                      {item.name
                        .trim()
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((word) => word[0])
                        .join('')
                        .toUpperCase()}
                    </span>
                    <div>
                      <strong>{item.name}</strong>
                      <span>{item.phone || 'Nomor WhatsApp belum tersedia'}</span>
                    </div>
                    {item.phone && (
                      <a
                        className="btn btn-ghost btn-sm"
                        href={whatsappLink(
                          item.phone,
                          `Halo, saya ingin konfirmasi pesanan ${order.code} di PANGANKU.`,
                        )}
                        target="_blank"
                        rel="noreferrer"
                      >
                        WhatsApp
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>Aksi pesanan</h2>
                <p>
                  {isSeller
                    ? 'Kamu penjual pada pesanan ini.'
                    : 'Aksi yang tersedia untuk pembeli.'}
                </p>
              </div>
            </div>

            <div className="order-action-stack">
              {isSeller && order.paymentStatus === 'menunggu_verifikasi' && (
                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  onClick={() => act('verify', 'Pembayaran dikonfirmasi. Pesanan masuk proses.')}
                >
                  Konfirmasi pembayaran diterima
                </button>
              )}
              {isSeller && order.status === 'diproses' && (
                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  onClick={() => act('ready', 'Pesanan ditandai siap.')}
                >
                  Tandai pesanan siap
                </button>
              )}
              {isSeller && order.status === 'siap' && order.mode === 'kirim' && (
                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  onClick={() => act('ship', 'Pesanan ditandai sedang dikirim.')}
                >
                  Kirim pesanan
                </button>
              )}
              {(order.status === 'siap' || order.status === 'dikirim') && (
                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  onClick={() =>
                    act('complete', 'Pesanan selesai. Dampak penyelamatan pangan tercatat.')
                  }
                >
                  <Icon name="check" size={16} /> Pesanan sudah saya terima
                </button>
              )}
              {!isBuyer && !isSeller && (
                <p className="pay-hint">Tidak ada aksi untuk pesanan ini.</p>
              )}
              <Link to="/pesanan" className="btn btn-ghost btn-block">
                Kembali ke daftar pesanan
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
