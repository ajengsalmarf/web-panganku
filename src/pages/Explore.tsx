import { useSearchParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { ProductCard } from '../components/ProductCard';
import { EmptyState } from '../components/ui';
import { GRADE_ORDER } from '../lib/kb';
import { priceFor, useStore } from '../lib/store';
import type { Category, Grade } from '../lib/types';

const CATEGORIES: Category[] = ['Sayur', 'Buah', 'Bumbu', 'Protein', 'Beras & Biji', 'Olahan'];
const SORTS = [
  { value: 'rescue', label: 'Paling mendesak' },
  { value: 'price', label: 'Harga terendah' },
  { value: 'score', label: 'Kualitas tertinggi' },
  { value: 'newest', label: 'Terbaru' },
];

export function Explore() {
  const { products, requests } = useStore();
  const [params, setParams] = useSearchParams();

  const q = params.get('q') ?? '';
  const grade = params.get('grade') ?? '';
  const category = params.get('kategori') ?? '';
  const region = params.get('wilayah') ?? '';
  const sort = params.get('urut') ?? 'rescue';

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const reset = () => setParams(new URLSearchParams(), { replace: true });
  const hasFilter = Boolean(q || grade || category || region || sort !== 'rescue');

  let list = products.filter((p) => p.stockKg > 0);
  if (q.trim()) {
    const needle = q.toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(needle) ||
        p.sellerName.toLowerCase().includes(needle) ||
        p.region.toLowerCase().includes(needle),
    );
  }
  if (grade) list = list.filter((p) => p.grade === grade);
  if (category) list = list.filter((p) => p.category === category);
  if (region) list = list.filter((p) => p.region === region);

  list = [...list].sort((a, b) => {
    if (sort === 'price') return priceFor(a.basePrice, a.grade) - priceFor(b.basePrice, b.grade);
    if (sort === 'score') return b.healthScore - a.healthScore;
    if (sort === 'newest') return b.createdAt - a.createdAt;
    return a.rescueAt - b.rescueAt;
  });

  const regions = Array.from(new Set(products.map((p) => p.region)));
  const supplyTotal = list.reduce((sum, p) => sum + p.stockKg, 0);
  const openRequests = requests.filter((r) => r.status === 'terbuka').length;

  return (
    <div className="page-wrap explore">
      <header className="page-head">
        <div>
          <p className="eyebrow">Marketplace surplus pangan</p>
          <h1>Jelajah pangan yang layak diselamatkan</h1>
          <p className="page-sub">
            {list.length} produk · {supplyTotal.toLocaleString('id-ID')} kg tersedia ·{' '}
            {openRequests} food request aktif
          </p>
        </div>
        <div className="page-head-actions">
          <div className="search-field">
            <Icon name="search" size={18} />
            <input
              type="search"
              value={q}
              onChange={(e) => setParam('q', e.target.value)}
              placeholder="Cari tomat, cabai, penjual, wilayah…"
              aria-label="Cari produk"
            />
          </div>
        </div>
      </header>

      <div className="filter-panel">
        <div className="filter-row">
          <span className="filter-label">
            <Icon name="shield" size={15} /> Grade
          </span>
          <div className="chip-scroll">
            <button
              type="button"
              className={`filter-chip ${grade === '' ? 'is-active' : ''}`}
              onClick={() => setParam('grade', '')}
            >
              Semua
            </button>
            {GRADE_ORDER.map((g: Grade) => (
              <button
                type="button"
                key={g}
                className={`filter-chip grade-chip-btn grade-${g.toLowerCase()} ${
                  grade === g ? 'is-active' : ''
                }`}
                onClick={() => setParam('grade', grade === g ? '' : g)}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-row">
          <span className="filter-label">
            <Icon name="filter" size={15} /> Kategori
          </span>
          <div className="chip-scroll">
            <button
              type="button"
              className={`filter-chip ${category === '' ? 'is-active' : ''}`}
              onClick={() => setParam('kategori', '')}
            >
              Semua
            </button>
            {CATEGORIES.map((c) => (
              <button
                type="button"
                key={c}
                className={`filter-chip ${category === c ? 'is-active' : ''}`}
                onClick={() => setParam('kategori', category === c ? '' : c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-controls">
          <label className="select-field">
            <Icon name="map-pin" size={16} />
            <select value={region} onChange={(e) => setParam('wilayah', e.target.value)} aria-label="Wilayah">
              <option value="">Semua wilayah</option>
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
          <label className="select-field">
            <Icon name="chart" size={16} />
            <select value={sort} onChange={(e) => setParam('urut', e.target.value)} aria-label="Urutkan">
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          {hasFilter && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>
              <Icon name="refresh" size={15} />
              Reset
            </button>
          )}
        </div>
      </div>

      {grade === 'E' && (
        <div className="notice notice-amber">
          <Icon name="info" size={16} />
          Grade E tidak layak konsumsi manusia — produk pada grade ini hanya untuk pakan ternak atau
          kompos.
        </div>
      )}

      {list.length > 0 ? (
        <div className="product-grid product-grid-wide">
          {list.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon="search"
          title="Belum ada produk yang cocok"
          text="Coba ubah filter grade, kategori, atau wilayah. Kamu juga bisa membuat Food Request agar penjual mencarikan pasokan."
          action={{ label: 'Buat Food Request', to: '/kebutuhan' }}
        />
      )}

      <div className="list-note">
        <Icon name="info" size={15} />
        Harga setiap produk mengikuti Food Grade: A harga normal, B hemat 15%, C hemat 30%, D hemat
        50%, E dialihkan untuk pakan/kompos.
      </div>
    </div>
  );
}
