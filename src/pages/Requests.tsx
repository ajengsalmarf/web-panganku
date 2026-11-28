import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Modal } from '../components/ui';
import { COMMODITIES, REGIONS, ROLES } from '../lib/kb';
import { matchesForRequest } from '../lib/matching';
import { useStore } from '../lib/store';
import { formatDate, formatIDR } from '../lib/utils';

export function Requests() {
  const { requests, products, user, addRequest, fulfillRequest, removeRequest, notify } = useStore();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'semua' | 'terbuka' | 'saya'>('semua');

  const [commodityKey, setCommodityKey] = useState(COMMODITIES[0].key);
  const [qtyKg, setQtyKg] = useState('10');
  const [maxPrice, setMaxPrice] = useState('15000');
  const [region, setRegion] = useState(user.region);
  const [needed, setNeeded] = useState(() => {
    const d = new Date(Date.now() + 2 * 86400000);
    return d.toISOString().slice(0, 10);
  });
  const [note, setNote] = useState('');

  const list = requests.filter((r) => {
    if (tab === 'terbuka') return r.status === 'terbuka';
    if (tab === 'saya') return Boolean(r.mine);
    return true;
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const commodity = COMMODITIES.find((c) => c.key === commodityKey)!;
    const qty = Number(qtyKg);
    const price = Number(maxPrice);
    if (!qty || qty <= 0 || !price || price <= 0) {
      notify('Lengkapi jumlah dan harga maksimum', 'error');
      return;
    }
    addRequest({
      commodityKey: commodity.key,
      commodityName: commodity.name,
      emoji: commodity.emoji,
      qtyKg: qty,
      maxPrice: price,
      region,
      neededAt: new Date(`${needed}T12:00:00`).getTime(),
      note: note.trim() || 'Membutuhkan pasokan pangan sesuai ketentuan.',
    });
    setOpen(false);
    setNote('');
    setTab('saya');
  };

  return (
    <div className="page-wrap requests-page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Permintaan pangan</p>
          <h1>Food Request</h1>
          <p className="page-sub">
            Sampaikan kebutuhan panganmu. Smart Matching mencarikan surplus yang paling sesuai
            berdasarkan komoditas, wilayah, harga, dan grade.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>
          <Icon name="plus" size={17} />
          Buat Food Request
        </button>
      </header>

      <div className="request-summary">
        <div>
          <strong>{requests.filter((r) => r.status === 'terbuka').length}</strong>
          <span>permintaan terbuka</span>
        </div>
        <div>
          <strong>{requests.reduce((s, r) => s + r.qtyKg, 0).toLocaleString('id-ID')} kg</strong>
          <span>total kebutuhan</span>
        </div>
        <div>
          <strong>{new Set(requests.map((r) => r.region)).size}</strong>
          <span>wilayah aktif</span>
        </div>
        <div className="request-summary-note">
          <Icon name="sparkles" size={16} />
          Demand menjadi dasar Supply–Demand Heatmap dan prioritas redistribusi.
        </div>
      </div>

      <div className="tabs" role="tablist">
        {[
          { key: 'semua', label: 'Semua' },
          { key: 'terbuka', label: 'Terbuka' },
          { key: 'saya', label: 'Permintaan saya' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            className={`tab ${tab === t.key ? 'is-active' : ''}`}
            onClick={() => setTab(t.key as typeof tab)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="request-list">
        {list.length === 0 && (
          <p className="empty-inline">Belum ada Food Request pada tab ini.</p>
        )}
        {list.map((r) => {
          const matches = matchesForRequest(r, products);
          const mine = Boolean(r.mine);
          const daysLeft = Math.ceil((r.neededAt - Date.now()) / 86400000);
          return (
            <article className={`request-card ${r.status === 'terpenuhi' ? 'is-fulfilled' : ''}`} key={r.id}>
              <div className="request-main">
                <span className="request-emoji">{r.emoji}</span>
                <div className="request-body">
                  <div className="request-title">
                    <h3>
                      {r.qtyKg} kg {r.commodityName}
                    </h3>
                    <span className={`status-badge status-${r.status === 'terbuka' ? 'success' : 'quiet'}`}>
                      {r.status === 'terbuka' ? 'Terbuka' : 'Terpenuhi'}
                    </span>
                    {mine && <span className="pill pill-soft">Milik saya</span>}
                  </div>
                  <p className="request-note">{r.note}</p>
                  <div className="request-meta">
                    <span>
                      <Icon name="user" size={14} /> {r.buyerName} · {ROLES[r.role].label}
                    </span>
                    <span>
                      <Icon name="map-pin" size={14} /> {r.region}
                    </span>
                    <span>
                      <Icon name="clock" size={14} /> butuh {daysLeft > 0 ? `${daysLeft} hari lagi` : 'segera'}
                    </span>
                    <span>
                      <Icon name="shield" size={14} /> maks {formatIDR(r.maxPrice)}/kg
                    </span>
                  </div>
                </div>
              </div>

              <div className="request-side">
                <div className="request-match">
                  <span>Smart Matching</span>
                  {matches.length > 0 ? (
                    <div className="match-preview">
                      <strong>{matches.length} produk cocok</strong>
                      <span>{matches[0].product.name} · {matches[0].score}%</span>
                    </div>
                  ) : (
                    <div className="match-preview">
                      <strong>Belum ada pasokan</strong>
                      <span>Menunggu penjual di wilayah ini</span>
                    </div>
                  )}
                </div>
                <div className="request-actions">
                  <Link
                    to={`/jelajah?q=${encodeURIComponent(r.commodityName.split(' ')[0])}`}
                    className="btn btn-ghost btn-sm"
                  >
                    Lihat produk
                  </Link>
                  {mine && (
                    <>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => fulfillRequest(r.id)}
                      >
                        {r.status === 'terbuka' ? 'Tandai terpenuhi' : 'Buka kembali'}
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="Hapus permintaan"
                        onClick={() => removeRequest(r.id)}
                      >
                        <Icon name="trash" size={16} />
                      </button>
                    </>
                  )}
                </div>
                <span className="request-date">Dibuat {formatDate(r.createdAt)}</span>
              </div>
            </article>
          );
        })}
      </div>

      <div className="how-matching">
        <div>
          <p className="eyebrow">Cara kerja Smart Matching</p>
          <h2>Empat parameter yang dipertimbangkan</h2>
        </div>
        <div className="param-grid">
          <div className="param-card">
            <Icon name="shield" size={18} />
            <strong>Food Grade</strong>
            <span>Kesesuaian grade dengan jenis pemanfaatan</span>
          </div>
          <div className="param-card">
            <Icon name="clock" size={18} />
            <strong>Food Rescue Timer</strong>
            <span>Urgensi waktu sebelum turun kualitas</span>
          </div>
          <div className="param-card">
            <Icon name="map-pin" size={18} />
            <strong>Lokasi &amp; heatmap</strong>
            <span>Selisih pasokan dan kebutuhan wilayah</span>
          </div>
          <div className="param-card">
            <Icon name="route" size={18} />
            <strong>Jenis pengguna</strong>
            <span>Rumah tangga, UMKM, komunitas, peternak</span>
          </div>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Buat Food Request" eyebrow="Kebutuhan pangan" width={560}>
        <form className="request-form" onSubmit={submit}>
          <div className="form-grid">
            <label className="field field-full">
              <span>Komoditas</span>
              <select value={commodityKey} onChange={(e) => setCommodityKey(e.target.value)}>
                {COMMODITIES.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.emoji} {c.name} — {c.category}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Jumlah (kg)</span>
              <input
                type="number"
                min={1}
                value={qtyKg}
                onChange={(e) => setQtyKg(e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Harga maksimum / kg</span>
              <input
                type="number"
                min={500}
                step={500}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Wilayah</span>
              <select value={region} onChange={(e) => setRegion(e.target.value)}>
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Dibutuhkan sebelum</span>
              <input type="date" value={needed} onChange={(e) => setNeeded(e.target.value)} required />
            </label>
            <label className="field field-full">
              <span>Catatan kebutuhan</span>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Contoh: untuk dapur umum 200 porsi, menerima grade C."
              />
            </label>
          </div>
          <button type="submit" className="btn btn-primary btn-block">
            Kirim Food Request
            <Icon name="arrow-right" size={16} />
          </button>
        </form>
      </Modal>
    </div>
  );
}
