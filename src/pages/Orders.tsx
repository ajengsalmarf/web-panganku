import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { EmptyState, GradeChip } from '../components/ui';
import { photoForName } from '../lib/media';
import { orderStatusMeta, orderSteps, paymentMethodInfo, paymentStatusLabel } from '../lib/order';
import { useStore } from '../lib/store';
import { formatDateTime, formatIDR } from '../lib/utils';

export function Orders() {
  const { orders, updateOrder, personalImpact } = useStore();
  const [tab, setTab] = useState<'semua' | 'aktif' | 'selesai'>('semua');

  const active = orders.filter((o) => o.status !== 'selesai' && o.status !== 'dibatalkan');
  const finished = orders.filter((o) => o.status === 'selesai');
  const list = tab === 'aktif' ? active : tab === 'selesai' ? finished : orders;

  return (
    <div className="page-wrap orders-page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Riwayat &amp; status</p>
          <h1>Pesanan saya</h1>
          <p className="page-sub">
            {orders.length} pesanan · {personalImpact.kg} kg pangan terselamatkan · hemat{' '}
            {formatIDR(personalImpact.savings)}
          </p>
        </div>
        <Link to="/jelajah" className="btn btn-primary btn-sm">
          <Icon name="compass" size={16} />
          Cari pangan
        </Link>
      </header>

      <div className="tabs" role="tablist">
        {[
          { key: 'semua' as const, label: 'Semua', count: orders.length },
          { key: 'aktif' as const, label: 'Aktif', count: active.length },
          { key: 'selesai' as const, label: 'Selesai', count: finished.length },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            className={`tab ${tab === t.key ? 'is-active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
            <span className="tab-count">{t.count}</span>
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon="receipt"
          title="Belum ada pesanan di tab ini"
          text="Yuk selamatkan pangan surplus pertamamu dan rasakan penghematannya."
          action={{ label: 'Jelajahi marketplace', to: '/jelajah' }}
        />
      ) : (
        <div className="order-list">
          {list.map((order) => {
            const meta = orderStatusMeta(order);
            const kg = order.items.reduce((s, i) => s + i.qty, 0);
            const steps = orderSteps(order.mode);
            return (
              <article className="order-card" key={order.id}>
                <div className="order-head">
                  <div>
                    <span className="order-code">{order.code}</span>
                    <span className={`status-badge status-${meta.tone}`}>{meta.label}</span>
                  </div>
                  <span className="order-date">{formatDateTime(order.createdAt)}</span>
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

                {order.status === 'dibatalkan' ? (
                  <div className="order-cancelled">
                    <Icon name="info" size={15} /> Pesanan dibatalkan. Stok produk sudah dikembalikan ke
                    etalase penjual.
                  </div>
                ) : (
                  <div className="order-track">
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

                <div className="order-foot">
                  <div className="order-meta">
                    <span>
                      <Icon name={order.mode === 'ambil' ? 'store' : 'truck'} size={14} />
                      {order.mode === 'ambil'
                        ? `Ambil di ${order.sellers[0]?.region ?? 'wilayah penjual'}`
                        : `Dikirim${order.address ? ` · ${order.address}` : ''}`}
                    </span>
                    <span>
                      <Icon name="receipt" size={14} /> {paymentMethodInfo(order.paymentMethod).label} ·{' '}
                      {paymentStatusLabel(order)}
                    </span>
                    <span>
                      <Icon name="leaf" size={14} /> {kg} kg diselamatkan
                    </span>
                  </div>
                  <div className="order-total">
                    <span>Total</span>
                    <strong>{formatIDR(order.grandTotal)}</strong>
                  </div>
                  <div className="order-actions">
                    <Link to={`/pesanan/${order.id}`} className="btn btn-ghost btn-sm">
                      Detail
                    </Link>
                    {order.status === 'menunggu_pembayaran' && (
                      <Link to={`/pesanan/${order.id}`} className="btn btn-primary btn-sm">
                        Bayar
                      </Link>
                    )}
                    {(order.status === 'siap' || order.status === 'dikirim') && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() =>
                          void updateOrder(
                            order.id,
                            'complete',
                            'Pesanan selesai. Dampak penyelamatan pangan tercatat.',
                          )
                        }
                      >
                        <Icon name="check" size={15} />
                        Konfirmasi diterima
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="orders-impact">
        <Icon name="leaf" size={22} />
        <div>
          <strong>Dampak pesananmu</strong>
          <p>
            {personalImpact.kg} kg pangan · {personalImpact.meals} porsi · {personalImpact.co2} kg CO₂e
            dihindari · hemat {formatIDR(personalImpact.savings)}
          </p>
        </div>
        <Link to="/dampak" className="link-arrow">
          Lihat dampak
          <Icon name="arrow-right" size={15} />
        </Link>
      </div>
    </div>
  );
}
