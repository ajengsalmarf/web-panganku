import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GoogleMap } from '../components/GoogleMap';
import { Icon } from '../components/Icon';
import { GradeChip } from '../components/ui';
import { GRADE_ORDER } from '../lib/kb';
import { heatmapInsights, regionStats } from '../lib/matching';
import { useStore } from '../lib/store';
import { formatKg } from '../lib/utils';

function statusLabel(status: string) {
  if (status === 'surplus') return 'Kelebihan pasokan';
  if (status === 'kekurangan') return 'Kekurangan pasokan';
  return 'Seimbang';
}

export function Heatmap() {
  const { products, requests } = useStore();
  const [selectedRegion, setSelectedRegion] = useState('');
  const stats = regionStats(products, requests);
  const active = stats.find((region) => region.region === selectedRegion) ?? stats[0];
  const insights = heatmapInsights(stats);
  const max = Math.max(...stats.map((s) => Math.max(s.supply, s.demand)), 1);
  const totalSupply = stats.reduce((s, r) => s + r.supply, 0);
  const totalDemand = stats.reduce((s, r) => s + r.demand, 0);
  const urgentProducts = [...products]
    .filter((p) => p.stockKg > 0)
    .sort((a, b) => a.rescueAt - b.rescueAt)
    .slice(0, 4);

  const deficits = [...stats].sort((a, b) => a.ratio - b.ratio).slice(0, 2);
  const surpluses = [...stats].sort((a, b) => b.ratio - a.ratio).slice(0, 2);

  return (
    <div className="page-wrap heatmap-page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Supply–Demand Heatmap</p>
          <h1>Peta pasokan &amp; kebutuhan pangan</h1>
          <p className="page-sub">
            Data supply berasal dari produk surplus yang ditayangkan penjual, data demand dari Food
            Request dan riwayat kebutuhan pengguna per wilayah.
          </p>
        </div>
        <Link to="/kebutuhan" className="btn btn-primary btn-sm">
          <Icon name="plus" size={16} />
          Tambah kebutuhan
        </Link>
      </header>

      <div className="heat-stats">
        <div className="heat-stat">
          <span className="heat-icon supply"><Icon name="package" size={18} /></span>
          <div>
            <span>Pasokan aktif</span>
            <strong>{formatKg(totalSupply)}</strong>
          </div>
        </div>
        <div className="heat-stat">
          <span className="heat-icon demand"><Icon name="user" size={18} /></span>
          <div>
            <span>Kebutuhan terpetakan</span>
            <strong>{formatKg(totalDemand)}</strong>
          </div>
        </div>
        <div className="heat-stat">
          <span className="heat-icon surplus"><Icon name="chart" size={18} /></span>
          <div>
            <span>Wilayah surplus</span>
            <strong>{stats.filter((s) => s.status === 'surplus').length} wilayah</strong>
          </div>
        </div>
        <div className="heat-stat">
          <span className="heat-icon deficit"><Icon name="map-pin" size={18} /></span>
          <div>
            <span>Wilayah kekurangan</span>
            <strong>{stats.filter((s) => s.status === 'kekurangan').length} wilayah</strong>
          </div>
        </div>
      </div>

      <section className="panel map-panel">
        <div className="panel-head">
          <div>
            <h2>Peta wilayah pasokan</h2>
            <p>Lokasi nyata dari Google Maps. Pilih wilayah untuk melihat posisinya.</p>
          </div>
          <div className="map-region-tabs" role="tablist" aria-label="Pilih wilayah">
            {stats.map((region) => (
              <button
                key={region.region}
                type="button"
                role="tab"
                aria-selected={active.region === region.region}
                className={active.region === region.region ? 'is-active' : ''}
                onClick={() => setSelectedRegion(region.region)}
              >
                {region.region}
              </button>
            ))}
          </div>
        </div>

        <div className="map-layout">
          <GoogleMap
            query={`${active.region}, Indonesia`}
            title={`Peta wilayah ${active.region}`}
            height={340}
            zoom={12}
          />
          <div className="map-side">
            <span className="eyebrow">Wilayah terpilih</span>
            <h3>{active.region}</h3>
            <span
              className={`status-badge status-${
                active.status === 'surplus' ? 'warn' : active.status === 'kekurangan' ? 'danger' : 'success'
              }`}
            >
              {statusLabel(active.status)}
            </span>
            <dl className="map-stats">
              <div>
                <dt>Pasokan</dt>
                <dd>{formatKg(active.supply)}</dd>
              </div>
              <div>
                <dt>Kebutuhan</dt>
                <dd>{formatKg(active.demand)}</dd>
              </div>
              <div>
                <dt>Rasio supply/demand</dt>
                <dd>{active.ratio.toFixed(2)}×</dd>
              </div>
            </dl>
            <Link
              to={`/jelajah?wilayah=${encodeURIComponent(active.region)}`}
              className="btn btn-primary btn-sm btn-block"
            >
              Lihat produk wilayah ini
              <Icon name="arrow-right" size={15} />
            </Link>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Pasokan vs kebutuhan per wilayah</h2>
            <p>Bar oranye = pasokan surplus, bar hijau = kebutuhan pengguna.</p>
          </div>
          <div className="legend">
            <span><i className="legend-swatch supply" /> Pasokan</span>
            <span><i className="legend-swatch demand" /> Kebutuhan</span>
          </div>
        </div>

        <div className="heatmap-bars">
          {stats.map((r) => (
            <div className="heat-region" key={r.region}>
              <div className="heat-region-head">
                <span className="heat-region-name">
                  <Icon name="map-pin" size={15} />
                  {r.region}
                </span>
                <span className={`status-badge status-${r.status === 'surplus' ? 'warn' : r.status === 'kekurangan' ? 'danger' : 'success'}`}>
                  {statusLabel(r.status)}
                </span>
              </div>
              <div className="heat-bar-group">
                <div className="heat-bar-row">
                  <span className="heat-bar-label">Pasokan</span>
                  <div className="heat-bar-track">
                    <span
                      className="heat-bar supply"
                      style={{ width: `${Math.max(2, (r.supply / max) * 100)}%` }}
                    />
                  </div>
                  <span className="heat-bar-value">{formatKg(r.supply)}</span>
                </div>
                <div className="heat-bar-row">
                  <span className="heat-bar-label">Kebutuhan</span>
                  <div className="heat-bar-track">
                    <span
                      className="heat-bar demand"
                      style={{ width: `${Math.max(2, (r.demand / max) * 100)}%` }}
                    />
                  </div>
                  <span className="heat-bar-value">{formatKg(r.demand)}</span>
                </div>
              </div>
              <div className="heat-region-foot">
                <span>
                  {r.ratio >= 1
                    ? `Surplus ${formatKg(r.supply - r.demand)}`
                    : `Defisit ${formatKg(r.demand - r.supply)}`}
                </span>
                <span>Rasio supply/demand {r.ratio.toFixed(2)}×</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="heat-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Insight Smart Matching</h2>
              <p>Rekomendasi redistribusi antar wilayah.</p>
            </div>
          </div>
          <ul className="insight-list insight-list-lg">
            {insights.map((insight) => (
              <li key={insight}>
                <Icon name="sparkles" size={17} />
                {insight}
              </li>
            ))}
          </ul>

          {deficits[0] && surpluses[0] && (
            <div className="redistribute">
              <div className="redistribute-head">
                <span className="redistribute-from">{surpluses[0].region}</span>
                <Icon name="arrow-right" size={18} />
                <span className="redistribute-to">{deficits[0].region}</span>
              </div>
              <p>
                Alihkan hingga{' '}
                <strong>{formatKg(Math.max(0, Math.min(surpluses[0].supply - surpluses[0].demand, deficits[0].demand - deficits[0].supply)))}</strong>{' '}
                surplus untuk menutup defisit wilayah tujuan. Prioritaskan produk dengan Food Rescue
                Timer terpendek.
              </p>
              <Link to={`/jelajah?wilayah=${encodeURIComponent(surpluses[0].region)}`} className="link-arrow">
                Lihat produk {surpluses[0].region}
                <Icon name="arrow-right" size={15} />
              </Link>
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Prioritas penyelamatan</h2>
              <p>Produk paling dekat penurunan grade.</p>
            </div>
            <Link to="/jelajah" className="link-arrow">
              Semua
            </Link>
          </div>
          <div className="priority-list">
            {urgentProducts.map((p) => (
              <Link className="priority-row" to={`/produk/${p.id}`} key={p.id}>
                <span className="priority-emoji">{p.emoji}</span>
                <div>
                  <strong>{p.name}</strong>
                  <span>{p.region} · {formatKg(p.stockKg)}</span>
                </div>
                <GradeChip grade={p.grade} />
              </Link>
            ))}
          </div>
          <div className="grade-dist">
            <span className="grade-dist-label">Distribusi grade pasokan</span>
            {GRADE_ORDER.map((g) => {
              const count = products.filter((p) => p.grade === g && p.stockKg > 0).length;
              const total = products.filter((p) => p.stockKg > 0).length || 1;
              return (
                <div className="grade-dist-row" key={g}>
                  <span className={`grade-dist-letter grade-${g.toLowerCase()}`}>{g}</span>
                  <div className="grade-dist-track">
                    <span
                      className={`grade-dist-fill grade-${g.toLowerCase()}`}
                      style={{ width: `${Math.max(3, (count / total) * 100)}%` }}
                    />
                  </div>
                  <span>{count} produk</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <div className="list-note">
        <Icon name="info" size={15} />
        Heatmap diperbarui otomatis setiap ada produk baru, perubahan stok, atau Food Request baru.
      </div>
    </div>
  );
}
