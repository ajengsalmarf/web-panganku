import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { GradeBadge, ScoreRing } from '../components/ui';
import { photoForName } from '../lib/media';
import {
  COMMODITIES,
  GRADE_INFO,
  ROLES,
  STORAGE_INFO,
  commodityByKey,
  gradeFromScore,
  priceFor,
  recommendedRoles,
  rescueHours,
} from '../lib/kb';
import { useStore } from '../lib/store';
import type { Grade, Product, Storage } from '../lib/types';
import { formatIDR, uid } from '../lib/utils';

const ANGLES = [
  { key: 'depan', label: 'Tampak depan' },
  { key: 'samping', label: 'Samping' },
  { key: 'atas', label: 'Dari atas' },
];

const FRESHNESS = [
  { value: 1, label: 'Sangat layu' },
  { value: 2, label: 'Layu' },
  { value: 3, label: 'Cukup segar' },
  { value: 4, label: 'Segar' },
  { value: 5, label: 'Sangat segar' },
];

const RIPENESS = [
  { value: 'muda', label: 'Belum matang' },
  { value: 'pas', label: 'Matang pas' },
  { value: 'lewat', label: 'Terlalu matang' },
];

const DAMAGE = [
  { value: 0, label: 'Tidak ada' },
  { value: 1, label: 'Ringan' },
  { value: 2, label: 'Sedang' },
  { value: 3, label: 'Parah' },
];

const GRADE_NOTE: Record<Grade, string> = {
  A: 'Kondisi sangat baik. Produk aman dijual dengan harga reguler ke rumah tangga dan UMKM.',
  B: 'Kondisi baik dengan cacat visual ringan. Disarankan diskon ringan untuk mempercepat penyaluran.',
  C: 'Masih layak konsumsi. Prioritaskan UMKM dan komunitas dengan diskon sedang.',
  D: 'Menjelang akhir masa simpan. Salurkan segera ke komunitas dengan diskon tinggi.',
  E: 'Tidak layak konsumsi manusia. Alihkan ke peternak atau fasilitas kompos.',
};

interface ScanResult {
  score: number;
  grade: Grade;
  hours: number;
  price: number;
}

export function Scan() {
  const navigate = useNavigate();
  const { user, addProduct, notify } = useStore();

  const [step, setStep] = useState(1);
  const [commodityKey, setCommodityKey] = useState(COMMODITIES[0].key);
  const [storage, setStorage] = useState<Storage>('kulkas');
  const [stock, setStock] = useState('20');
  const [basePrice, setBasePrice] = useState(String(COMMODITIES[0].basePrice));
  const [note, setNote] = useState('');

  const [angles, setAngles] = useState<string[]>([]);
  const [activeAngle, setActiveAngle] = useState(ANGLES[0].key);
  const [capturing, setCapturing] = useState(false);

  const [freshness, setFreshness] = useState(4);
  const [ripeness, setRipeness] = useState('pas');
  const [damage, setDamage] = useState(0);
  const [spoilage, setSpoilage] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);

  const commodity = commodityByKey(commodityKey)!;
  const allCaptured = angles.length === ANGLES.length;

  const pickCommodity = (key: string) => {
    setCommodityKey(key);
    const c = commodityByKey(key);
    if (c) setBasePrice(String(c.basePrice));
  };

  const capture = () => {
    if (capturing) return;
    setCapturing(true);
    window.setTimeout(() => {
      setAngles((prev) => (prev.includes(activeAngle) ? prev : [...prev, activeAngle]));
      setCapturing(false);
      const remaining = ANGLES.find((a) => a.key !== activeAngle && !angles.includes(a.key));
      if (remaining) setActiveAngle(remaining.key);
    }, 950);
  };

  const analyze = () => {
    setAnalyzing(true);
    window.setTimeout(() => {
      let score = 55 + (freshness - 1) * 8;
      if (ripeness === 'pas') score += 10;
      else if (ripeness === 'muda') score -= 4;
      else score -= 8;
      score += [8, 2, -12, -25][damage];
      score += spoilage ? -35 : 5;
      if (storage === 'kulkas') score += 4;
      if (storage === 'freezer') score += 2;
      score = Math.max(5, Math.min(100, score));

      const grade = gradeFromScore(score);
      const hours = rescueHours(score, grade, commodity.shelfLifeDays, storage);
      const price = priceFor(Number(basePrice) || commodity.basePrice, grade);

      setResult({ score, grade, hours, price });
      setAnalyzing(false);
      setStep(4);
    }, 1900);
  };

  const publish = async () => {
    if (!result) return;
    const now = Date.now();
    const product: Product = {
      id: uid('p'),
      name: commodity.name,
      emoji: commodity.emoji,
      category: commodity.category,
      sellerId: user.id,
      sellerName: user.name,
      sellerRole: user.role,
      region: user.region,
      basePrice: Number(basePrice) || commodity.basePrice,
      stockKg: Math.max(0.5, Number(stock) || 1),
      initialStockKg: Math.max(0.5, Number(stock) || 1),
      grade: result.grade,
      healthScore: result.score,
      storage,
      shelfLifeDays: commodity.shelfLifeDays,
      createdAt: now,
      rescueAt: now + result.hours * 3600000,
      note: note.trim() || GRADE_NOTE[result.grade],
      wishlist: 0,
    };
    const saved = await addProduct(product);
    if (!saved) return;
    notify(`${product.name} Grade ${product.grade} sudah tayang di etalase`);
    navigate('/penjual');
  };

  const reset = () => {
    setStep(1);
    setAngles([]);
    setResult(null);
    setFreshness(4);
    setRipeness('pas');
    setDamage(0);
    setSpoilage(false);
    setNote('');
    setActiveAngle(ANGLES[0].key);
  };

  const targets = result ? recommendedRoles(result.grade, user.region) : [];

  return (
    <div className="page-wrap scan-page">
      <header className="page-head scan-head">
        <div>
          <p className="eyebrow">AI food grading</p>
          <h1>Pindai &amp; nilai surplus pangan</h1>
          <p className="page-sub">
            Computer vision membaca kondisi visual dari beberapa sudut, lalu knowledge base
            menghitung Food Health Score dan Food Rescue Timer.
          </p>
        </div>
        <span className="scan-role">
          <Icon name="store" size={16} />
          {user.name} · {ROLES[user.role].label} · {user.region}
        </span>
      </header>

      <ol className="scan-steps">
        {['Detail produk', 'Pemindaian', 'Penilaian', 'Hasil & terbit'].map((label, i) => (
          <li className={`${step === i + 1 ? 'is-active' : ''} ${step > i + 1 ? 'is-done' : ''}`} key={label}>
            <span className="scan-step-num">{step > i + 1 ? <Icon name="check" size={12} /> : i + 1}</span>
            <span>{label}</span>
          </li>
        ))}
      </ol>

      {step === 1 && (
        <div className="scan-grid">
          <section className="scan-card">
            <div className="scan-card-head">
              <div>
                <h2>Pilih komoditas</h2>
                <p>Knowledge base umur simpan dan harga acuan mengikuti komoditas.</p>
              </div>
            </div>
            <div className="commodity-picker">
              {COMMODITIES.map((c) => (
                <button
                  type="button"
                  key={c.key}
                  className={`commodity-option ${commodityKey === c.key ? 'is-active' : ''}`}
                  onClick={() => pickCommodity(c.key)}
                >
                  <img className="commodity-photo" src={photoForName(c.name)} alt="" loading="lazy" />
                  <strong>{c.name}</strong>
                  <small>{c.category}</small>
                </button>
              ))}
            </div>

            <div className="scan-card-head mt">
              <div>
                <h2>Kondisi penyimpanan</h2>
                <p>Mempengaruhi prediksi sisa umur simpan.</p>
              </div>
            </div>
            <div className="storage-options">
              {(Object.keys(STORAGE_INFO) as Storage[]).map((key) => {
                const s = STORAGE_INFO[key];
                return (
                  <button
                    type="button"
                    key={key}
                    className={`storage-option ${storage === key ? 'is-active' : ''}`}
                    onClick={() => setStorage(key)}
                  >
                    <span className="storage-emoji">{s.emoji}</span>
                    <strong>{s.label}</strong>
                    <small>{s.desc}</small>
                  </button>
                );
              })}
            </div>
          </section>

          <aside className="scan-side">
            <div className="scan-card">
              <h2>Detail stok</h2>
              <div className="form-stack">
                <label className="field">
                  <span>Jumlah surplus (kg)</span>
                  <input
                    type="number"
                    min={0.5}
                    step={0.5}
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                  />
                </label>
                <label className="field">
                  <span>Harga pasar / kg</span>
                  <input
                    type="number"
                    min={500}
                    step={500}
                    value={basePrice}
                    onChange={(e) => setBasePrice(e.target.value)}
                  />
                  <small>Harga acuan sebelum penyesuaian grade.</small>
                </label>
                <label className="field">
                  <span>Catatan produk (opsional)</span>
                  <textarea
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Contoh: sisa jualan pagi, permukaan sedikit lembek."
                  />
                </label>
              </div>

              <div className="scan-preview">
                <img className="scan-preview-emoji" src={photoForName(commodity.name)} alt="" />
                <div>
                  <strong>{commodity.name}</strong>
                  <span>
                    Umur simpan acuan {commodity.shelfLifeDays} hari · {STORAGE_INFO[storage].label}
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-block"
                disabled={!stock || Number(stock) <= 0}
                onClick={() => setStep(2)}
              >
                <Icon name="camera" size={17} />
                Lanjut ke pemindaian
              </button>
            </div>
            <div className="notice">
              <Icon name="info" size={16} />
              Pemindaian berjalan sebagai simulasi computer vision. Hasil penilaian tetap dihitung
              oleh model grading PANGANKU.
            </div>
          </aside>
        </div>
      )}

      {step === 2 && (
        <div className="scan-grid">
          <section className="scan-card scan-camera-card">
            <div className="scan-card-head">
              <div>
                <h2>Pindai 3 sudut pandang</h2>
                <p>Pastikan pencahayaan cukup dan produk memenuhi bingkai.</p>
              </div>
              <span className="scan-count">{angles.length}/3 sudut</span>
            </div>

            <div className={`camera-frame ${capturing ? 'is-capturing' : ''}`}>
              <div className="camera-grid" />
              <img className="camera-emoji" src={photoForName(commodity.name)} alt={commodity.name} />
              {capturing && <span className="scan-line" />}
              <span className="camera-angle-label">
                {ANGLES.find((a) => a.key === activeAngle)?.label}
              </span>
              <span className="camera-corner tl" />
              <span className="camera-corner tr" />
              <span className="camera-corner bl" />
              <span className="camera-corner br" />
            </div>

            <div className="angle-options">
              {ANGLES.map((a) => {
                const done = angles.includes(a.key);
                return (
                  <button
                    type="button"
                    key={a.key}
                    className={`angle-option ${activeAngle === a.key ? 'is-active' : ''} ${done ? 'is-done' : ''}`}
                    onClick={() => setActiveAngle(a.key)}
                  >
                    <span className="angle-state">{done ? <Icon name="check" size={13} /> : '○'}</span>
                    {a.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="btn btn-dark btn-block"
              onClick={capture}
              disabled={capturing || angles.includes(activeAngle)}
            >
              <Icon name="camera" size={17} />
              {capturing ? 'Merekam…' : angles.includes(activeAngle) ? 'Sudut ini sudah diambil' : 'Ambil gambar'}
            </button>
          </section>

          <aside className="scan-side">
            <div className="scan-card">
              <h2>Ringkasan pemindaian</h2>
              <ul className="capture-list">
                {ANGLES.map((a) => {
                  const done = angles.includes(a.key);
                  return (
                    <li key={a.key} className={done ? 'is-done' : ''}>
                      <span className="capture-thumb">
                        {done ? (
                          <Icon name="check" size={15} />
                        ) : (
                          <img src={photoForName(commodity.name)} alt="" />
                        )}
                      </span>
                      <div>
                        <strong>{a.label}</strong>
                        <span>{done ? 'Gambar terekam · dianalisis' : 'Menunggu pengambilan'}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="scan-nav">
                <button type="button" className="btn btn-ghost" onClick={() => setStep(1)}>
                  <Icon name="arrow-left" size={16} />
                  Kembali
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!allCaptured}
                  onClick={() => setStep(3)}
                >
                  Lanjut penilaian
                  <Icon name="arrow-right" size={16} />
                </button>
              </div>
              {!allCaptured && <p className="scan-hint">Ambil ketiga sudut untuk melanjutkan.</p>}
            </div>
          </aside>
        </div>
      )}

      {step === 3 && (
        <div className="scan-grid">
          <section className="scan-card">
            <div className="scan-card-head">
              <div>
                <h2>Verifikasi kondisi produk</h2>
                <p>Hasil analisis visual dilengkapi pemeriksaan manual oleh penjual.</p>
              </div>
            </div>

            <div className="checklist">
              <div className="check-block">
                <div className="check-label">
                  <strong>Tingkat kesegaran</strong>
                  <span>{FRESHNESS.find((f) => f.value === freshness)?.label}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={freshness}
                  onChange={(e) => setFreshness(Number(e.target.value))}
                  className="range"
                  aria-label="Tingkat kesegaran"
                />
                <div className="range-labels">
                  <span>Layu</span>
                  <span>Segar</span>
                </div>
              </div>

              <div className="check-block">
                <div className="check-label">
                  <strong>Tingkat kematangan</strong>
                </div>
                <div className="segmented">
                  {RIPENESS.map((r) => (
                    <button
                      type="button"
                      key={r.value}
                      className={ripeness === r.value ? 'is-active' : ''}
                      onClick={() => setRipeness(r.value)}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="check-block">
                <div className="check-label">
                  <strong>Kerusakan fisik</strong>
                </div>
                <div className="segmented">
                  {DAMAGE.map((d) => (
                    <button
                      type="button"
                      key={d.value}
                      className={damage === d.value ? 'is-active' : ''}
                      onClick={() => setDamage(d.value)}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="check-block check-inline">
                <div className="check-label">
                  <strong>Indikasi pembusukan</strong>
                  <span>Bau tidak sedap, jamur, atau lendir</span>
                </div>
                <div className="segmented segmented-sm">
                  <button
                    type="button"
                    className={!spoilage ? 'is-active' : ''}
                    onClick={() => setSpoilage(false)}
                  >
                    Tidak ada
                  </button>
                  <button
                    type="button"
                    className={spoilage ? 'is-active is-danger' : ''}
                    onClick={() => setSpoilage(true)}
                  >
                    Ada
                  </button>
                </div>
              </div>
            </div>

            <div className="scan-nav">
              <button type="button" className="btn btn-ghost" onClick={() => setStep(2)}>
                <Icon name="arrow-left" size={16} />
                Kembali
              </button>
              <button type="button" className="btn btn-primary" onClick={analyze} disabled={analyzing}>
                <Icon name="sparkles" size={16} />
                {analyzing ? 'Menganalisis…' : 'Jalankan analisis AI'}
              </button>
            </div>
          </section>

          <aside className="scan-side">
            <div className="scan-card">
              <h2>Data pemindaian</h2>
              <dl className="scan-summary">
                <div>
                  <dt>Komoditas</dt>
                  <dd>{commodity.emoji} {commodity.name}</dd>
                </div>
                <div>
                  <dt>Jumlah</dt>
                  <dd>{stock} kg</dd>
                </div>
                <div>
                  <dt>Penyimpanan</dt>
                  <dd>{STORAGE_INFO[storage].label}</dd>
                </div>
                <div>
                  <dt>Sudut terekam</dt>
                  <dd>{angles.length}/3</dd>
                </div>
                <div>
                  <dt>Harga pasar</dt>
                  <dd>{formatIDR(Number(basePrice) || 0)}/kg</dd>
                </div>
              </dl>
              <div className="notice">
                <Icon name="shield" size={16} />
                Penjual bertanggung jawab atas kebenaran kondisi produk. Grade yang salah dapat
                mempengaruhi kepercayaan pembeli.
              </div>
            </div>
          </aside>
        </div>
      )}

      {step === 4 && result && (
        <div className="scan-result">
          <section className="result-card">
            <div className="result-top">
              <div className="result-score">
                <ScoreRing score={result.score} grade={result.grade} size={140} />
                <div className="result-score-copy">
                  <p className="eyebrow">Hasil analisis AI</p>
                  <h2>{commodity.name}</h2>
                  <p>
                    {angles.length} sudut dianalisis · {storage === 'suhu_ruang' ? 'suhu ruang' : storage === 'kulkas' ? 'kulkas 2–8°C' : 'freezer −18°C'} · knowledge base{' '}
                    {commodity.shelfLifeDays} hari
                  </p>
                  <GradeBadge grade={result.grade} size="lg" />
                </div>
              </div>
              <img
                className={`result-glyph grade-${GRADE_INFO[result.grade].tone}`}
                src={photoForName(commodity.name)}
                alt=""
              />
            </div>

            <p className="result-note">{GRADE_NOTE[result.grade]}</p>

            <div className="result-metrics">
              <div>
                <span>Food Grade</span>
                <strong>Grade {result.grade}</strong>
                <small>{GRADE_INFO[result.grade].condition}</small>
              </div>
              <div>
                <span>Food Rescue Timer</span>
                <strong>{Math.round(result.hours)} jam</strong>
                <small>
                  sebelum turun ke grade berikutnya
                </small>
              </div>
              <div>
                <span>Harga sistem</span>
                <strong>{formatIDR(result.price)}/kg</strong>
                <small>
                  {GRADE_INFO[result.grade].factor === 1
                    ? 'harga normal'
                    : `diskon ${Math.round((1 - GRADE_INFO[result.grade].factor) * 100)}% dari ${formatIDR(Number(basePrice) || 0)}`}
                </small>
              </div>
              <div>
                <span>Stok disiapkan</span>
                <strong>{stock} kg</strong>
                <small>{note.trim() ? 'catatan penjual ditambahkan' : 'catatan otomatis sistem'}</small>
              </div>
            </div>

            <div className="distribution-box">
              <div className="distribution-head">
                <Icon name="route" size={18} />
                <div>
                  <strong>Jalur distribusi optimal</strong>
                  <span>{GRADE_INFO[result.grade].purpose}</span>
                </div>
              </div>
              <div className="distribution-targets">
                {targets.map((t) => (
                  <div className="distribution-target" key={t.role}>
                    <span>{ROLES[t.role].emoji}</span>
                    <div>
                      <strong>{t.label}</strong>
                      <small>{t.reason}</small>
                    </div>
                    <span className="match-score">{t.score}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="scan-nav scan-nav-end">
              <button type="button" className="btn btn-ghost" onClick={reset}>
                <Icon name="refresh" size={16} />
                Pindai ulang
              </button>
              <button type="button" className="btn btn-primary" onClick={publish}>
                <Icon name="store" size={16} />
                Terbitkan ke etalase
              </button>
            </div>
          </section>

          <aside className="scan-side">
            <div className="scan-card">
              <h2>Ringkasan penilaian</h2>
              <ul className="check-summary">
                <li>
                  <span>Kesegaran</span>
                  <strong>{FRESHNESS.find((f) => f.value === freshness)?.label}</strong>
                </li>
                <li>
                  <span>Kematangan</span>
                  <strong>{RIPENESS.find((r) => r.value === ripeness)?.label}</strong>
                </li>
                <li>
                  <span>Kerusakan</span>
                  <strong>{DAMAGE.find((d) => d.value === damage)?.label}</strong>
                </li>
                <li>
                  <span>Pembusukan</span>
                  <strong>{spoilage ? 'Terindikasi' : 'Tidak terindikasi'}</strong>
                </li>
                <li>
                  <span>Health Score</span>
                  <strong>{result.score}/100</strong>
                </li>
              </ul>
              <div className="notice">
                <Icon name="clock" size={16} />
                Timer akan berjalan otomatis. Saat waktunya habis, grade dan harga produk turun
                mengikuti jalur distribusi berikutnya.
              </div>
            </div>
          </aside>
        </div>
      )}

      {analyzing && (
        <div className="analyzing-overlay">
          <div className="analyzing-card">
            <span className="analyzing-spinner">
              <Icon name="scan" size={26} />
            </span>
            <h3>Menganalisis citra produk…</h3>
            <p>Membaca warna, kematangan, kerusakan fisik, dan indikasi pembusukan.</p>
            <div className="analyzing-bar">
              <span />
            </div>
            <ul className="analyzing-steps">
              <li>Ekstraksi fitur visual 3 sudut</li>
              <li>Pencocokan knowledge base komoditas</li>
              <li>Konversi Food Health Score → Food Grade</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
