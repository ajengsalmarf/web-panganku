import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { useAuth } from '../lib/auth';
import { api, ApiError } from '../lib/api';
import { REGIONS, ROLES } from '../lib/kb';
import type { Role } from '../lib/types';

type Mode = 'masuk' | 'daftar' | 'lupa';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const TABS: Array<{ key: Mode; label: string }> = [
  { key: 'masuk', label: 'Masuk' },
  { key: 'daftar', label: 'Daftar' },
  { key: 'lupa', label: 'Lupa sandi' },
];

export function Login() {
  const navigate = useNavigate();
  const { user, loading, login, register } = useAuth();

  const [mode, setMode] = useState<Mode>('masuk');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<Role>('pedagang');
  const [region, setRegion] = useState(REGIONS[1]);
  const [org, setOrg] = useState('');
  const [phone, setPhone] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (loading) {
    return (
      <div className="app-splash">
        <div className="splash-inner">
          <p className="splash-text">Memeriksa sesi…</p>
        </div>
      </div>
    );
  }

  // Kode pemulihan hanya ditampilkan sekali, tepat setelah pendaftaran.
  if (recoveryCode) {
    const copyCode = async () => {
      try {
        await navigator.clipboard.writeText(recoveryCode);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      } catch {
        setCopied(false);
      }
    };

    return (
      <div className="onboarding auth-page">
        <section className="onboarding-visual">
          <div className="onboarding-image-wrap">
            <img src="/images/hero-produce.jpg" alt="Sayur dan buah segar dari pasar Indonesia" />
          </div>
          <div className="onboarding-copy">
            <span className="hero-badge light">
              <Icon name="shield" size={14} /> Keamanan akun
            </span>
            <h1>Satu kode untuk membuka akses saat lupa sandi.</h1>
            <p>
              Simpan kode ini di tempat aman. Kode hanya ditampilkan sekali dan dipakai untuk
              mengatur ulang kata sandi bila kamu tidak bisa masuk.
            </p>
          </div>
        </section>

        <section className="onboarding-form">
          <div className="onboarding-form-inner">
            <p className="eyebrow">Akun berhasil dibuat</p>
            <h2>Simpan kode pemulihanmu</h2>
            <p className="page-sub">
              Kode ini tidak bisa dilihat lagi. Kamu masih bisa membuat kode baru dari halaman
              Akun selama masih bisa masuk.
            </p>

            <div className="recovery-box">
              <span className="recovery-label">Kode pemulihan</span>
              <strong className="recovery-code">{recoveryCode}</strong>
              <button type="button" className="btn btn-ghost btn-sm" onClick={copyCode}>
                <Icon name={copied ? 'check' : 'shield'} size={15} />
                {copied ? 'Tersalin' : 'Salin kode'}
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => navigate('/', { replace: true })}
            >
              Saya sudah menyimpan kode ini
              <Icon name="arrow-right" size={17} />
            </button>
          </div>
        </section>
      </div>
    );
  }

  if (user) return <Navigate to="/" replace />;

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setNotice(null);
    setPassword('');
    setConfirm('');
    setCode('');
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (mode === 'lupa') {
      if (!EMAIL_RE.test(email.trim())) return setError('Format email belum benar.');
      if (code.replace(/[^a-z0-9]/gi, '').length < 8) {
        return setError('Kode pemulihan belum lengkap.');
      }
      if (password.length < 8) return setError('Kata sandi baru minimal 8 karakter.');
      if (password !== confirm) return setError('Konfirmasi kata sandi tidak sama.');

      setBusy(true);
      try {
        await api.resetPassword({ email: email.trim(), code: code.trim(), newPassword: password });
        setMode('masuk');
        setPassword('');
        setConfirm('');
        setCode('');
        setNotice('Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru.');
      } catch (err) {
        setError(
          err instanceof ApiError ? err.message : 'Gagal mengatur ulang sandi. Periksa koneksi.',
        );
      } finally {
        setBusy(false);
      }
      return;
    }

    if (mode === 'masuk') {
      if (!email.trim() || !password) {
        setError('Isi email dan kata sandi terlebih dahulu.');
        return;
      }
      setBusy(true);
      try {
        await login(email.trim(), password);
        navigate('/', { replace: true });
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Gagal masuk. Periksa koneksi lalu coba lagi.');
      } finally {
        setBusy(false);
      }
      return;
    }

    if (name.trim().length < 2) return setError('Nama minimal 2 karakter.');
    if (!EMAIL_RE.test(email.trim())) return setError('Format email belum benar.');
    if (password.length < 8) return setError('Kata sandi minimal 8 karakter.');
    if (password !== confirm) return setError('Konfirmasi kata sandi tidak sama.');
    if (phone.trim() && phone.replace(/\D/g, '').length < 8) {
      return setError('Nomor WhatsApp minimal 8 digit.');
    }

    setBusy(true);
    try {
      const result = await register({
        email: email.trim(),
        password,
        name: name.trim(),
        role,
        region,
        org: org.trim(),
        phone: phone.trim(),
      });
      setRecoveryCode(result.recoveryCode);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Pendaftaran gagal. Periksa koneksi lalu coba lagi.',
      );
    } finally {
      setBusy(false);
    }
  };

  const fillDemo = () => {
    setMode('masuk');
    setError(null);
    setNotice(null);
    setEmail('demo@panganku.id');
    setPassword('panganku123');
  };

  return (
    <div className="onboarding auth-page">
      <section className="onboarding-visual">
        <div className="onboarding-image-wrap">
          <img src="/images/hero-produce.jpg" alt="Sayur dan buah segar dari pasar Indonesia" />
        </div>
        <div className="onboarding-copy">
          <span className="hero-badge light">
            <Icon name="leaf" size={14} /> Pangan Nusantara
          </span>
          <h1>Setiap pangan punya jalur terbaiknya.</h1>
          <p>
            PANGANKU menilai kualitas surplus pangan, memprediksi umur simpannya, lalu
            mencocokkannya dengan pihak yang paling tepat — sebelum menjadi food waste.
          </p>
          <ul className="onboarding-points">
            <li><Icon name="shield" size={16} /> Food Grade A–E transparan</li>
            <li><Icon name="clock" size={16} /> Food Rescue Timer prediktif</li>
            <li><Icon name="route" size={16} /> Smart Matching berbasis wilayah</li>
          </ul>
        </div>
      </section>

      <section className="onboarding-form">
        <div className="onboarding-form-inner">
          <div className="auth-tabs" role="tablist" aria-label="Masuk, daftar, atau lupa kata sandi">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={mode === tab.key}
                className={mode === tab.key ? 'is-active' : ''}
                onClick={() => switchMode(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <p className="eyebrow">
            {mode === 'masuk' ? 'Akun PANGANKU' : mode === 'daftar' ? 'Akun baru' : 'Pemulihan akses'}
          </p>
          <h2>
            {mode === 'masuk'
              ? 'Masuk ke akunmu'
              : mode === 'daftar'
                ? 'Buat akun PANGANKU'
                : 'Atur ulang kata sandi'}
          </h2>
          <p className="page-sub">
            {mode === 'masuk'
              ? 'Gunakan email dan kata sandi yang terdaftar untuk melanjutkan.'
              : mode === 'daftar'
                ? 'Peranmu menentukan rekomendasi grade dan jalur distribusi yang kamu lihat.'
                : 'Masukkan email, kode pemulihan, lalu kata sandi baru. Semua sesi lain akan diakhiri.'}
          </p>

          {notice && (
            <div className="auth-notice" role="status">
              <Icon name="check" size={16} />
              <span>{notice}</span>
            </div>
          )}

          {error && (
            <div className="auth-error" role="alert">
              <Icon name="info" size={16} />
              <span>{error}</span>
            </div>
          )}

          <form className="onboarding-fields" onSubmit={submit} noValidate>
            {mode === 'daftar' && (
              <div className="form-grid">
                <label className="field">
                  <span>Nama lengkap / usaha</span>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    placeholder="Contoh: Bu Wati"
                    required
                  />
                </label>
                <label className="field">
                  <span>Nomor WhatsApp</span>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    autoComplete="tel"
                    placeholder="0812…"
                  />
                </label>
              </div>
            )}

            <div className="form-grid">
              <label className="field field-full">
                <span>Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  placeholder="nama@email.com"
                  required
                />
              </label>

              {mode === 'lupa' && (
                <label className="field field-full">
                  <span>Kode pemulihan</span>
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    autoComplete="one-time-code"
                    placeholder="PNK-XXXX-XXXX-XXXX"
                    spellCheck={false}
                    required
                  />
                </label>
              )}

              <label className={`field ${mode === 'masuk' ? 'field-full' : ''}`}>
                <span>{mode === 'lupa' ? 'Kata sandi baru' : 'Kata sandi'}</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === 'masuk' ? 'current-password' : 'new-password'}
                  placeholder="Minimal 8 karakter"
                  required
                />
              </label>
              {mode !== 'masuk' && (
                <label className="field">
                  <span>Ulangi kata sandi</span>
                  <input
                    type="password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    autoComplete="new-password"
                    placeholder="Ketik ulang kata sandi"
                    required
                  />
                </label>
              )}
            </div>

            {mode === 'daftar' && (
              <>
                <p className="auth-section-label">Peran di ekosistem</p>
                <div className="role-grid role-grid-compact">
                  {(Object.keys(ROLES) as Role[]).map((key) => {
                    const r = ROLES[key];
                    return (
                      <button
                        type="button"
                        key={key}
                        className={`role-option ${role === key ? 'is-active' : ''}`}
                        onClick={() => setRole(key)}
                      >
                        <span className="role-emoji">{r.emoji}</span>
                        <span className="role-text">
                          <strong>{r.label}</strong>
                          <span>{r.desc}</span>
                        </span>
                        <span className="role-check">{role === key ? <Icon name="check" size={13} /> : ''}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="form-grid">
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
                    <span>Pasar / komunitas / usaha</span>
                    <input
                      value={org}
                      onChange={(e) => setOrg(e.target.value)}
                      placeholder="Contoh: Pasar Kosambi"
                    />
                  </label>
                </div>
              </>
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
              {busy
                ? 'Memproses…'
                : mode === 'masuk'
                  ? 'Masuk'
                  : mode === 'daftar'
                    ? 'Daftar & mulai'
                    : 'Simpan kata sandi baru'}
              {!busy && <Icon name="arrow-right" size={17} />}
            </button>
          </form>

          {mode === 'masuk' && (
            <p className="onboarding-note">
              <Icon name="shield" size={14} /> Sesi masuk aman dan tersimpan di server.
              <button type="button" className="text-btn auth-demo-btn" onClick={fillDemo}>
                Gunakan akun demo
              </button>
            </p>
          )}

          {mode === 'daftar' && (
            <p className="onboarding-note">
              <Icon name="shield" size={14} /> Kata sandi disimpan dalam bentuk hash (PBKDF2), bukan teks
              biasa. Kami juga membuatkan kode pemulihan untukmu.
            </p>
          )}

          {mode === 'lupa' && (
            <p className="onboarding-note">
              <Icon name="info" size={14} /> Belum punya kode pemulihan? Masuk dulu, lalu buka
              Akun → Keamanan akun untuk membuatnya.
              <button
                type="button"
                className="text-btn auth-demo-btn"
                onClick={() => switchMode('masuk')}
              >
                Kembali ke Masuk
              </button>
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
