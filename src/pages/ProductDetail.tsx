import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { ProductCard } from '../components/ProductCard';
import { EmptyState, GradeBadge, Price, RescueTimer, ScoreRing } from '../components/ui';
import { GRADE_INFO, ROLES, nextGrade, recommendedRoles } from '../lib/kb';
import { matchesForProduct } from '../lib/matching';
import { productPhoto } from '../lib/media';
import { priceFor, useStore } from '../lib/store';
import { formatDate, formatDateTime, formatKg, formatIDR, timeAgo } from '../lib/utils';

export function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, requests, addToCart, wishlist, toggleWishlist, now, user } = useStore();
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setQty(1);
  }, [id]);

  const product = products.find((p) => p.id === id);

  if (!product) {
    return (
      <div className="page-wrap">
        <EmptyState
          icon="package"
          title="Produk tidak ditemukan"
          text="Produk ini mungkin sudah habis diselamatkan pembeli lain."
          action={{ label: 'Kembali ke marketplace', to: '/jelajah' }}
        />
      </div>
    );
  }

  const info = GRADE_INFO[product.grade];
  const price = priceFor(product.basePrice, product.grade);
  const saved = wishlist.includes(product.id);
  const next = nextGrade(product.grade);
  const elapsed = (now - product.createdAt) / Math.max(1, product.rescueAt - product.createdAt);
  const progress = Math.max(4, Math.min(100, elapsed * 100));
  const matches = matchesForProduct(product, requests);
  const targets = recommendedRoles(product.grade, product.region);
  const similar = products
    .filter((p) => p.id !== product.id && p.stockKg > 0 && (p.category === product.category || p.region === product.region))
    .slice(0, 3);
  const soldOut = product.stockKg <= 0;

  const isFeed = product.grade === 'E';

  return (
    <div className="page-wrap detail-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/jelajah">Jelajah</Link>
        <Icon name="chevron-right" size={13} />
        <span>{product.category}</span>
        <Icon name="chevron-right" size={13} />
        <span>{product.name}</span>
      </nav>

      <div className="detail-grid">
        <div className="detail-left">
          <div className={`detail-media grade-${info.tone}`}>
            <img className="detail-photo" src={productPhoto(product)} alt={product.name} />
            <div className="detail-media-top">
              <GradeBadge grade={product.grade} />
              <button
                type="button"
                className={`wish-btn wish-btn-lg ${saved ? 'is-saved' : ''}`}
                onClick={() => toggleWishlist(product.id)}
                aria-label={saved ? 'Hapus dari favorit' : 'Simpan ke favorit'}
              >
                <Icon name="heart" size={19} />
              </button>
            </div>
            <div className="detail-media-bottom">
              <span>{info.condition}</span>
              <span>{info.purpose}</span>
            </div>
          </div>

          <div className="detail-facts">
            <div>
              <span className="fact-label">Food Health Score</span>
              <strong>{Math.round(product.healthScore)}/100</strong>
            </div>
            <div>
              <span className="fact-label">Penyimpanan</span>
              <strong>{product.storage === 'suhu_ruang' ? 'Suhu ruang' : product.storage === 'kulkas' ? 'Kulkas 2–8°C' : 'Freezer −18°C'}</strong>
            </div>
            <div>
              <span className="fact-label">Umur simpan komoditas</span>
              <strong>{product.shelfLifeDays} hari</strong>
            </div>
            <div>
              <span className="fact-label">Ditayangkan</span>
              <strong>{formatDate(product.createdAt)}</strong>
            </div>
          </div>

          <section className="detail-section">
            <h2>Catatan penjual</h2>
            <p className="prose">{product.note}</p>
          </section>

          <section className="detail-section">
            <div className="detail-section-head">
              <h2>Food Rescue Timer</h2>
              <RescueTimer to={product.rescueAt} grade={product.grade} />
            </div>
            <div className="rescue-progress">
              <span style={{ width: `${progress}%` }} className={`fill rescue-fill-${info.tone}`} />
            </div>
            <p className="prose">
              {next ? (
                <>
                  Produk ini diperkirakan bertahan di Grade {product.grade} hingga{' '}
                  {formatDateTime(product.rescueAt)}. Setelah itu sistem akan menghitung ulang grade
                  menjadi Grade {next} ({GRADE_INFO[next].purpose.toLowerCase()}) dan menyesuaikan
                  harga otomatis.
                </>
              ) : (
                <>
                  Produk ini sudah berada di Grade E — jalur akhir untuk pakan ternak atau kompos.
                  Tidak ada penurunan grade berikutnya; harga mengikuti jalur pakan/kompos.
                </>
              )}
            </p>
          </section>

          <section className="detail-section">
            <h2>Jalur distribusi hasil Smart Matching</h2>
            <p className="prose">
              Berdasarkan grade {product.grade}, wilayah {product.region}, dan tingkat urgensi,
              produk ini paling tepat disalurkan ke:
            </p>
            <div className="match-targets">
              {targets.map((t, i) => (
                <div className="match-target" key={t.role}>
                  <span className="match-target-icon">{ROLES[t.role].emoji}</span>
                  <div>
                    <strong>
                      {t.label}
                      {i === 0 && <span className="pill pill-soft">Jalur utama</span>}
                    </strong>
                    <span>{t.reason}</span>
                  </div>
                  <span className="match-score">{t.score}%</span>
                </div>
              ))}
            </div>
          </section>

          {matches.length > 0 && (
            <section className="detail-section">
              <h2>Kebutuhan yang menunggu produk ini</h2>
              <div className="match-list">
                {matches.map((m) => (
                  <div className="match-row" key={m.request.id}>
                    <span className="match-emoji">{m.request.emoji}</span>
                    <div>
                      <strong>{m.request.buyerName}</strong>
                      <span>
                        {m.request.qtyKg} kg {m.request.commodityName} · {m.request.region}
                      </span>
                    </div>
                    <span className="match-score">{m.score}% cocok</span>
                  </div>
                ))}
              </div>
              <Link to="/kebutuhan" className="link-arrow">
                Lihat Food Request
                <Icon name="arrow-right" size={15} />
              </Link>
            </section>
          )}
        </div>

        <aside className="buy-panel">
          <div className="buy-card">
            <div className="buy-head">
              <div>
                <span className="product-meta">
                  {product.category} · {product.region}
                </span>
                <h1>{product.name}</h1>
              </div>
              <span className={`buy-grade grade-${info.tone}`}>{product.grade}</span>
            </div>

            <div className="buy-seller">
              <span className="avatar avatar-sm">{product.sellerName.slice(0, 2).toUpperCase()}</span>
              <div>
                <strong>{product.sellerName}</strong>
                <span>
                  {ROLES[product.sellerRole].label} · {timeAgo(product.createdAt, now)}
                </span>
              </div>
            </div>

            <div className="buy-price">
              <Price basePrice={product.basePrice} grade={product.grade} size="lg" />
              {info.factor < 1 && (
                <span className="pill pill-save">
                  Hemat {formatIDR(product.basePrice - price)}/kg
                </span>
              )}
              <p className="buy-stock">
                Stok tersedia <strong>{formatKg(product.stockKg)}</strong> · minimum 1 kg
              </p>
            </div>

            <div className="buy-timer">
              <span>
                <Icon name="clock" size={15} />{' '}
                {next ? `Sisa waktu Grade ${product.grade}` : 'Food Rescue Timer'}
              </span>
              <RescueTimer to={product.rescueAt} grade={product.grade} />
            </div>

            <div className="qty-row">
              <span>Jumlah</span>
              <div className="stepper">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                >
                  <Icon name="minus" size={15} />
                </button>
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, product.stockKg)}
                  value={qty}
                  onChange={(e) =>
                    setQty(Math.max(1, Math.min(product.stockKg, Number(e.target.value) || 1)))
                  }
                  aria-label="Jumlah kilogram"
                />
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stockKg, q + 1))}
                  aria-label="Tambah jumlah"
                >
                  <Icon name="plus" size={15} />
                </button>
              </div>
              <strong className="qty-total">{formatIDR(price * qty)}</strong>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-block"
              disabled={soldOut}
              onClick={() => addToCart(product.id, qty)}
            >
              <Icon name="cart" size={18} />
              {soldOut ? 'Stok habis' : isFeed ? 'Ambil untuk pakan' : 'Tambah ke keranjang'}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-block"
              disabled={soldOut}
              onClick={() => {
                addToCart(product.id, qty);
                navigate('/keranjang');
              }}
            >
              Beli sekarang
            </button>

            <div className="buy-note">
              <Icon name="shield" size={15} />
              Transparansi grade &amp; timer diverifikasi sistem untuk setiap produk.
            </div>
          </div>

          {isFeed && (
            <div className="notice notice-amber">
              <Icon name="info" size={16} />
              Grade E hanya untuk pakan ternak atau kompos, bukan konsumsi manusia.
            </div>
          )}

          <div className="mini-impact">
            <div>
              <ScoreRing score={product.healthScore} grade={product.grade} size={92} />
            </div>
            <p>
              Food Health Score dihitung dari warna, kematangan, kerusakan fisik, dan indikasi
              pembusukan pada pemindaian multi-sudut.
            </p>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="section">
          <div className="section-header">
            <div>
              <p className="eyebrow">Pilihan lain</p>
              <h2>Produk serupa di sekitar {product.region}</h2>
            </div>
          </div>
          <div className="product-grid">
            {similar.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
