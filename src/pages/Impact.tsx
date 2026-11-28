import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { GRADE_ORDER } from '../lib/kb';
import { useStore } from '../lib/store';
import { formatDate, formatIDR } from '../lib/utils';

export function ImpactPage() {
  const { platformImpact, personalImpact, orders, products } = useStore();
  const completed = orders.filter((o) => o.status === 'selesai');
  const totalActive = products.filter((p) => p.stockKg > 0).length;
  const maxGrade = Math.max(
    1,
    ...GRADE_ORDER.map((g) => products.filter((p) => p.grade === g).length),
  );

  return (
    <div className="page-wrap impact-page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Dampak &amp; keberlanjutan</p>
          <h1>Setiap kilogram berarti</h1>
          <p className="page-sub">
            PANGANKU menghubungkan surplus pangan ke jalur pemanfaatan yang tepat sesuai grade —
            mendukung SDG 2 dan SDG 12.
          </p>
        </div>
        <Link to="/jelajah" className="btn btn-primary btn-sm">
          <Icon name="leaf" size={16} />
          Selamatkan lebih banyak
        </Link>
      </header>

      <section className="impact-hero">
        <div className="impact-hero-copy">
          <span className="hero-badge light">
            <Icon name="leaf" size={14} />
            Dampak ekosistem PANGANKU
          </span>
          <h2>Pangan terselamatkan, ekonomi berputar</h2>
          <p>
            Setiap produk yang disalurkan mengurangi food waste, menekan kerugian petani dan
            pedagang, serta memperluas akses pangan terjangkau.
          </p>
          <div className="impact-big-stats">
            <div>
              <strong>{platformImpact.kg.toLocaleString('id-ID')} kg</strong>
              <span>pangan terselamatkan</span>
            </div>
            <div>
              <strong>{platformImpact.meals.toLocaleString('id-ID')}</strong>
              <span>porsi pangan</span>
            </div>
            <div>
              <strong>{platformImpact.co2.toLocaleString('id-ID')} kg</strong>
              <span>CO₂e dihindari</span>
            </div>
            <div>
              <strong>{formatIDR(platformImpact.savings)}</strong>
              <span>penghematan pembeli</span>
            </div>
          </div>
        </div>
        <div className="impact-hero-art">
          <div className="impact-ring">
            <span className="impact-ring-value">{totalActive}</span>
            <span>produk aktif</span>
          </div>
          <div className="impact-float">
            <Icon name="route" size={18} />
            <span>5 jalur distribusi grade A–E</span>
          </div>
        </div>
      </section>

      <div className="impact-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Dampak pribadi</h2>
              <p>Aktivitas penyelamatan pangan yang kamu lakukan.</p>
            </div>
          </div>
          <div className="personal-impact">
            <div className="personal-scale">
              <span>{personalImpact.kg} kg</span>
              <div className="personal-bar">
                <span style={{ width: `${Math.min(100, (personalImpact.kg / 30) * 100)}%` }} />
              </div>
              <span>target 30 kg</span>
            </div>
            <div className="mini-stat-grid">
              <div>
                <span>Porsi</span>
                <strong>{personalImpact.meals}</strong>
              </div>
              <div>
                <span>CO₂e</span>
                <strong>{personalImpact.co2} kg</strong>
              </div>
              <div>
                <span>Penghematan</span>
                <strong>{formatIDR(personalImpact.savings)}</strong>
              </div>
              <div>
                <span>Pesanan selesai</span>
                <strong>{completed.length}</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Distribusi pangan berdasarkan grade</h2>
              <p>Semakin tinggi grade, semakin tinggi nilai guna.</p>
            </div>
          </div>
          <div className="grade-chart">
            {GRADE_ORDER.map((g) => {
              const count = products.filter((p) => p.grade === g).length;
              return (
                <div className="grade-chart-row" key={g}>
                  <span className={`grade-chart-letter grade-${g.toLowerCase()}`}>{g}</span>
                  <div className="grade-chart-track">
                    <span
                      className={`grade-chart-fill grade-${g.toLowerCase()}`}
                      style={{ height: `${Math.max(6, (count / maxGrade) * 100)}%` }}
                    />
                  </div>
                  <span className="grade-chart-value">{count}</span>
                </div>
              );
            })}
          </div>
          <p className="chart-note">
            Grade A–D tetap menjadi pangan manusia; hanya Grade E dialihkan ke pakan ternak atau
            kompos.
          </p>
        </section>
      </div>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Jejak penyelamatan</h2>
            <p>Riwayat pesanan yang sudah diselesaikan.</p>
          </div>
          <Link to="/pesanan" className="link-arrow">
            Semua pesanan
          </Link>
        </div>
        {completed.length === 0 ? (
          <p className="empty-inline">Belum ada pesanan selesai. Mulai selamatkan pangan hari ini.</p>
        ) : (
          <ul className="timeline">
            {completed.map((o) => {
              const kg = o.items.reduce((s, i) => s + i.qty, 0);
              return (
                <li key={o.id}>
                  <span className="timeline-dot">
                    <Icon name="leaf" size={14} />
                  </span>
                  <div>
                    <strong>
                      {kg} kg pangan diselamatkan · {o.code}
                    </strong>
                    <span>
                      {o.items.map((i) => i.name).join(', ')} · {formatDate(o.createdAt)}
                    </span>
                  </div>
                  <span className="timeline-save">
                    {o.savings > 0 ? `hemat ${formatIDR(o.savings)}` : 'nilai penuh'}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="sdg-grid">
        <article className="sdg-card sdg-2">
          <span className="sdg-num">SDG 2</span>
          <h3>Zero Hunger</h3>
          <p>
            Memperluas akses pangan layak, aman, dan terjangkau bagi rumah tangga serta komunitas yang
            terdampak penurunan daya beli.
          </p>
        </article>
        <article className="sdg-card sdg-12">
          <span className="sdg-num">SDG 12</span>
          <h3>Responsible Consumption</h3>
          <p>
            Mengurangi food waste melalui redistribusi berbasis kualitas, mendukung ekonomi sirkular
            dan produksi pangan yang bertanggung jawab.
          </p>
        </article>
      </div>
    </div>
  );
}
