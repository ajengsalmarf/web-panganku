import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { Icon } from '../components/Icon';
import { GradeScale, SectionHeader } from '../components/ui';
import { COMMODITIES, GRADE_INFO } from '../lib/kb';
import { productPhoto } from '../lib/media';
import { heatmapInsights, regionStats } from '../lib/matching';
import { useStore } from '../lib/store';
import type { Category } from '../lib/types';
import { formatKg, formatIDR } from '../lib/utils';

const CATEGORIES: Category[] = ['Sayur', 'Buah', 'Bumbu', 'Protein', 'Beras & Biji', 'Olahan'];

const FEATURES = [
  {
    icon: 'camera' as const,
    title: 'Grading berbasis AI',
    text: 'Computer vision menilai warna, kematangan, kerusakan, dan indikasi pembusukan menjadi Food Health Score.',
  },
  {
    icon: 'clock' as const,
    title: 'Food Rescue Timer',
    text: 'Prediksi sisa waktu sebelum produk turun grade, dipadukan dengan knowledge base umur simpan komoditas.',
  },
  {
    icon: 'route' as const,
    title: 'Smart Matching',
    text: 'Produk dicocokkan ke rumah tangga, UMKM, komunitas, atau peternak berdasarkan grade, lokasi, dan kebutuhan.',
  },
];

export function Home() {
  const { products, requests, user, platformImpact } = useStore();
  const active = products.filter((p) => p.stockKg > 0);
  const urgent = [...active].sort((a, b) => a.rescueAt - b.rescueAt).slice(0, 3);
  const forRole = active
    .filter((p) => GRADE_INFO[p.grade].roles.includes(user.role))
    .sort((a, b) => a.rescueAt - b.rescueAt)
    .slice(0, 3);
  const spotlight = urgent[0];
  const stats = regionStats(products, requests);
  const insights = heatmapInsights(stats);
  const totalSupply = stats.reduce((s, r) => s + r.supply, 0);

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-copy">
          <span className="hero-badge">
            <Icon name="leaf" size={14} />
            Platform ekosistem pangan nusantara
          </span>
          <h1>
            Selamatkan pangan,
            <br />
            <em>hemat belanja</em>, kurangi food waste.
          </h1>
          <p className="hero-lead">
            PANGANKU mempertemukan surplus pangan petani dan pedagang dengan rumah tangga, UMKM,
            komunitas, dan peternak — lewat penilaian kualitas dan sisa waktu penyelamatan yang
            transparan.
          </p>
          <div className="hero-actions">
            <Link to="/jelajah" className="btn btn-primary">
              Jelajahi pangan surplus
              <Icon name="arrow-right" size={17} />
            </Link>
            <Link to="/pindai" className="btn btn-ghost">
              <Icon name="scan" size={17} />
              Nilai surplus saya
            </Link>
          </div>
          <div className="hero-stats">
            <div>
              <strong>{platformImpact.kg.toLocaleString('id-ID')} kg</strong>
              <span>pangan terselamatkan</span>
            </div>
            <div>
              <strong>{platformImpact.meals.toLocaleString('id-ID')}</strong>
              <span>porsi pangan tersalurkan</span>
            </div>
            <div>
              <strong>{platformImpact.co2.toLocaleString('id-ID')} kg</strong>
              <span>emisi CO₂e dihindari</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-image-wrap">
            <img src="/images/hero-produce.jpg" alt="Surplus sayur dan buah segar dari pasar nusantara" />
            <div className="hero-image-shade" />
          </div>
          <div className="floating-card fc-grade">
            <span className="fc-icon grade-b">
              <Icon name="shield" size={16} />
            </span>
            <div>
              <span>Food Grade terverifikasi</span>
              <strong>Grade A–E · jalur distribusi otomatis</strong>
            </div>
          </div>
          {spotlight && (
            <Link to={`/produk/${spotlight.id}`} className="floating-card fc-timer">
              <img className="fc-photo" src={productPhoto(spotlight)} alt="" />
              <div>
                <span>Food Rescue · {spotlight.name}</span>
                <strong>
                  {formatKg(spotlight.stockKg)} · {formatIDR(Math.round((spotlight.basePrice * GRADE_INFO[spotlight.grade].factor) / 100) * 100)}
                  /kg
                </strong>
              </div>
              <span className={`fc-grade-pill grade-${GRADE_INFO[spotlight.grade].tone}`}>
                {spotlight.grade}
              </span>
            </Link>
          )}
        </div>
      </section>

      <section className="feature-strip" aria-label="Cara kerja inti PANGANKU">
        {FEATURES.map((f) => (
          <article className="feature-card" key={f.title}>
            <span className="feature-icon">
              <Icon name={f.icon} size={20} />
            </span>
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </article>
        ))}
      </section>

      <section className="section">
        <SectionHeader
          eyebrow="Penyelamatan mendesak"
          title="Semakin cepat diselamatkan, semakin besar nilainya"
          subtitle="Produk diurutkan berdasarkan Food Rescue Timer — sisa waktu sebelum turun ke grade berikutnya."
          action={{ label: 'Lihat semua', to: '/jelajah' }}
        />
        <div className="product-grid">
          {urgent.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <section className="section">
        <div className="category-row">
          {CATEGORIES.map((c) => (
            <Link key={c} to={`/jelajah?kategori=${encodeURIComponent(c)}`} className="category-chip">
              <span className="cat-dot" aria-hidden="true" />
              {c}
            </Link>
          ))}
          <Link to="/jelajah" className="category-chip category-chip-more">
            Semua kategori
            <Icon name="arrow-right" size={15} />
          </Link>
        </div>
      </section>

      <section className="section how-section">
        <div className="how-grid">
          <div>
            <p className="eyebrow">Sistem PANGANKU</p>
            <h2>Empat langkah, nol pangan terbuang</h2>
            <p className="section-sub">
              Setiap produk melewati penilaian kualitas, penentuan grade, prediksi waktu
              penyelamatan, lalu pencocokan pembeli yang paling tepat.
            </p>
            <ol className="steps">
              <li>
                <span className="step-num">01</span>
                <div>
                  <strong>Pindai multi-sudut</strong>
                  <p>Penjual memfoto produk; computer vision menilai kondisi visual dan knowledge base membaca umur simpan.</p>
                </div>
              </li>
              <li>
                <span className="step-num">02</span>
                <div>
                  <strong>Food Health Score → Grade</strong>
                  <p>Skor 0–100 dikonversi menjadi Grade A–E yang menentukan jalur distribusi dan diskon.</p>
                </div>
              </li>
              <li>
                <span className="step-num">03</span>
                <div>
                  <strong>Food Rescue Timer aktif</strong>
                  <p>Timer memprioritaskan produk yang paling dekat penurunan kualitas.</p>
                </div>
              </li>
              <li>
                <span className="step-num">04</span>
                <div>
                  <strong>Smart Matching</strong>
                  <p>Produk diarahkan ke rumah tangga, UMKM, komunitas, atau peternak sesuai kebutuhan.</p>
                </div>
              </li>
            </ol>
          </div>
          <aside className="grade-panel">
            <div className="grade-panel-head">
              <span className="eyebrow">Klasifikasi kualitas</span>
              <h3>Lima grade, satu tujuan: tidak ada yang terbuang</h3>
            </div>
            <GradeScale />
            <Link to="/pindai" className="btn btn-primary btn-block">
              <Icon name="camera" size={17} />
              Coba pemindaian AI
            </Link>
          </aside>
        </div>
      </section>

      {forRole.length > 0 && (
        <section className="section">
          <SectionHeader
            eyebrow="Smart Matching"
            title={`Cocok untuk ${user.name}`}
            subtitle={`Rekomendasi otomatis untuk peran ${user.role.replace('_', ' ')} di ${user.region}.`}
            action={{ label: 'Atur kebutuhan', to: '/kebutuhan' }}
          />
          <div className="product-grid">
            {forRole.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <div className="heatmap-teaser">
          <div className="heatmap-teaser-copy">
            <p className="eyebrow">Supply–Demand Heatmap</p>
            <h2>Pasokan dan kebutuhan, terpetakan per wilayah</h2>
            <p>
              Data surplus penjual dipadukan dengan Food Request, wishlist, dan riwayat pembelian.
              Smart Matching memakai peta ini untuk mengarahkan produk ke wilayah yang tepat.
            </p>
            <ul className="insight-list">
              {insights.slice(0, 2).map((insight) => (
                <li key={insight}>
                  <Icon name="sparkles" size={16} />
                  {insight}
                </li>
              ))}
            </ul>
            <Link to="/peta" className="btn btn-dark">
              Lihat peta lengkap
              <Icon name="arrow-right" size={16} />
            </Link>
          </div>
          <div className="heatmap-mini">
            <div className="heatmap-mini-head">
              <span>Total pasokan aktif</span>
              <strong>{formatKg(totalSupply)}</strong>
            </div>
            {stats.map((r) => (
              <div className="heatmap-mini-row" key={r.region}>
                <span>{r.region}</span>
                <div className="mini-bars">
                  <span className="bar bar-supply" style={{ width: `${Math.min(100, (r.supply / 300) * 100)}%` }} />
                  <span className="bar bar-demand" style={{ width: `${Math.min(100, (r.demand / 300) * 100)}%` }} />
                </div>
                <span className={`status-dot status-${r.status}`}>{r.status}</span>
              </div>
            ))}
            <div className="heatmap-legend">
              <span><i className="legend-swatch supply" /> Pasokan</span>
              <span><i className="legend-swatch demand" /> Kebutuhan</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="cta-band">
          <div>
            <p className="eyebrow light">Untuk petani, pedagang & distributor</p>
            <h2>Punya stok yang tidak terserap pasar?</h2>
            <p>Pindai produk, dapatkan grade dan harga yang wajar, lalu salurkan sebelum menjadi food waste.</p>
          </div>
          <div className="cta-actions">
            <Link to="/pindai" className="btn btn-amber">
              <Icon name="scan" size={17} />
              Mulai pindai sekarang
            </Link>
            <Link to="/penjual" className="btn btn-ghost-light">
              Buka etalase
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="commodity-strip">
          <span className="commodity-strip-label">Komoditas yang didukung</span>
          <div className="commodity-list">
            {COMMODITIES.slice(0, 10).map((c) => (
              <span key={c.key} className="commodity-pill">
                {c.name}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
