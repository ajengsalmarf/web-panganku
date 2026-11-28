import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { GradeBadge } from '../components/ui';
import { useAuth } from '../lib/auth';
import { api } from '../lib/api';
import { REGIONS, ROLES } from '../lib/kb';
import { useStore } from '../lib/store';
import type { Role } from '../lib/types';
import { formatIDR, initials } from '../lib/utils';

export function Account() {
  const { user, updateUser, setRole, personalImpact, notify, orders, products } = useStore();
  const { logout, changePassword } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user.name);
  const [org, setOrg] = useState(user.org);
  const [region, setRegion] = useState(user.region);
  const [phone, setPhone] = useState(user.phone);
  const [signingOut, setSigningOut] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState<string | null>(null);
  const [recoveryBusy, setRecoveryBusy] = useState(false);

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      notify('Nama minimal 2 karakter', 'error');
      return;
    }
    updateUser({ name: name.trim(), org: org.trim(), region, phone: phone.trim() });
    notify('Profil berhasil diperbarui');
  };

  const mine = products.filter((p) => p.sellerId === user.id);

  const savePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentPassword) return notify('Isi kata sandi saat ini', 'error');
    if (newPassword.length < 8) return notify('Kata sandi baru minimal 8 karakter', 'error');
    if (newPassword !== confirmPassword) return notify('Konfirmasi kata sandi tidak sama', 'error');

    setPasswordBusy(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      notify('Kata sandi diperbarui. Sesi di perangkat lain sudah diakhiri.');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Gagal mengganti kata sandi', 'error');
    } finally {
      setPasswordBusy(false);
    }
  };

  const createRecoveryCode = async () => {
    setRecoveryBusy(true);
    try {
      const result = await api.newRecoveryCode();
      setRecoveryCode(result.code);
      notify('Kode pemulihan baru dibuat');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Gagal membuat kode pemulihan', 'error');
    } finally {
      setRecoveryBusy(false);
    }
  };

  const signOut = async () => {
    setSigningOut(true);
    try {
      await logout();
      navigate('/masuk', { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="page-wrap account-page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Akun &amp; preferensi</p>
          <h1>Profil saya</h1>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={signOut} disabled={signingOut}>
          <Icon name="logout" size={15} />
          {signingOut ? 'Keluar…' : 'Keluar'}
        </button>
      </header>

      <div className="account-grid">
        <div className="account-main">
          <section className="profile-card">
            <div className="profile-head">
              <span className="avatar avatar-lg">{initials(user.name)}</span>
              <div>
                <h2>{user.name}</h2>
                <p>
                  {ROLES[user.role].emoji} {ROLES[user.role].label} · {user.org || 'Belum diisi'}
                </p>
                <p className="profile-email">{user.email}</p>
                <span className="profile-region">
                  <Icon name="map-pin" size={14} /> {user.region}
                </span>
              </div>
              <span className="profile-score">
                <strong>{personalImpact.kg}</strong>
                <span>kg diselamatkan</span>
              </span>
            </div>

            <div className="profile-stats">
              <div>
                <span>Food Rescue</span>
                <strong>{orders.filter((o) => o.status === 'selesai').length} pesanan</strong>
              </div>
              <div>
                <span>Penghematan</span>
                <strong>{formatIDR(personalImpact.savings)}</strong>
              </div>
              <div>
                <span>CO₂e dihindari</span>
                <strong>{personalImpact.co2} kg</strong>
              </div>
              <div>
                <span>Produk di etalase</span>
                <strong>{mine.filter((p) => p.stockKg > 0).length}</strong>
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>Peran di ekosistem</h2>
                <p>Peran mempengaruhi rekomendasi Smart Matching dan grade.</p>
              </div>
            </div>
            <div className="role-switch">
              {(Object.keys(ROLES) as Role[]).map((key) => {
                const r = ROLES[key];
                return (
                  <button
                    type="button"
                    key={key}
                    className={`role-chip ${user.role === key ? 'is-active' : ''}`}
                    onClick={() => setRole(key)}
                  >
                    <span>{r.emoji}</span>
                    <div>
                      <strong>{r.label}</strong>
                      <small>{r.group === 'penjual' ? 'Penjual' : 'Pembeli'}</small>
                    </div>
                    {user.role === key && <Icon name="check" size={15} />}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>Detail profil</h2>
                <p>Digunakan untuk pencocokan wilayah dan identitas transaksi.</p>
              </div>
            </div>
            <form onSubmit={save} className="form-grid">
              <label className="field">
                <span>Nama</span>
                <input value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              <label className="field">
                <span>Nomor WhatsApp</span>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} />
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
                <span>Pasar / komunitas / usaha</span>
                <input value={org} onChange={(e) => setOrg(e.target.value)} />
              </label>
              <div className="form-actions field-full">
                <button type="submit" className="btn btn-primary">
                  Simpan profil
                </button>
              </div>
            </form>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>Ganti kata sandi</h2>
                <p>Masukkan kata sandi saat ini untuk memastikan perubahan aman.</p>
              </div>
            </div>
            <form onSubmit={savePassword} className="form-grid">
              <label className="field field-full">
                <span>Kata sandi saat ini</span>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </label>
              <label className="field">
                <span>Kata sandi baru</span>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Minimal 8 karakter"
                />
              </label>
              <label className="field">
                <span>Ulangi kata sandi baru</span>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                />
              </label>
              <div className="form-actions field-full">
                <button type="submit" className="btn btn-primary" disabled={passwordBusy}>
                  {passwordBusy ? 'Menyimpan…' : 'Simpan kata sandi'}
                </button>
              </div>
            </form>
          </section>
        </div>

        <aside className="account-side">
          <section className="panel quick-panel">
            <h2>Pintasan</h2>
            <Link className="quick-link" to="/penjual">
              <Icon name="store" size={18} />
              <span>Etalase saya</span>
              <Icon name="chevron-right" size={15} />
            </Link>
            <Link className="quick-link" to="/pindai">
              <Icon name="scan" size={18} />
              <span>Pindai produk</span>
              <Icon name="chevron-right" size={15} />
            </Link>
            <Link className="quick-link" to="/kebutuhan">
              <Icon name="route" size={18} />
              <span>Food Request</span>
              <Icon name="chevron-right" size={15} />
            </Link>
            <Link className="quick-link" to="/peta">
              <Icon name="chart" size={18} />
              <span>Peta pasokan</span>
              <Icon name="chevron-right" size={15} />
            </Link>
            <Link className="quick-link" to="/dampak">
              <Icon name="leaf" size={18} />
              <span>Dampak saya</span>
              <Icon name="chevron-right" size={15} />
            </Link>
          </section>

          <section className="panel">
            <h2>Keamanan akun</h2>
            <p className="prose">
              Akunmu tersimpan di server PANGANKU. Setiap perangkat yang masuk memakai sesi aman
              berdurasi 30 hari, dan keluar akan mengakhiri sesi tersebut.
            </p>
            <dl className="account-facts">
              <div>
                <dt>Email</dt>
                <dd>{user.email}</dd>
              </div>
              <div>
                <dt>Status sesi</dt>
                <dd>
                  <span className="status-badge status-success">Aktif</span>
                </dd>
              </div>
              <div>
                <dt>Kode pemulihan</dt>
                <dd>{recoveryCode ? 'Baru dibuat' : 'Belum ditampilkan'}</dd>
              </div>
            </dl>
            {recoveryCode && (
              <div className="recovery-box compact">
                <span className="recovery-label">Kode pemulihan baru</span>
                <strong className="recovery-code">{recoveryCode}</strong>
                <p className="prose small">
                  Simpan sekarang — kode ini tidak bisa dilihat lagi setelah halaman ditutup.
                </p>
              </div>
            )}
            <button
              type="button"
              className="btn btn-ghost btn-block btn-sm"
              onClick={createRecoveryCode}
              disabled={recoveryBusy}
            >
              <Icon name="shield" size={15} />
              {recoveryBusy
                ? 'Membuat…'
                : recoveryCode
                  ? 'Buat kode pemulihan lain'
                  : 'Buat kode pemulihan'}
            </button>
            <p className="prose small">
              Kode pemulihan dipakai di halaman “Lupa sandi”. Membuat kode baru otomatis
              membatalkan kode sebelumnya.
            </p>
            <button
              type="button"
              className="btn btn-ghost btn-block btn-sm"
              onClick={signOut}
              disabled={signingOut}
            >
              <Icon name="logout" size={15} />
              {signingOut ? 'Keluar…' : 'Keluar dari akun'}
            </button>
          </section>

          <section className="panel grade-ref-panel">
            <h2>Panduan grade</h2>
            <div className="grade-ref-list">
              {(['A', 'B', 'C', 'D', 'E'] as const).map((g) => (
                <div className="grade-ref" key={g}>
                  <GradeBadge grade={g} />
                  <span className="grade-ref-target">
                    {g === 'E' ? 'Pakan / kompos' : 'Rumah tangga'}
                  </span>
                </div>
              ))}
            </div>
            <p className="prose small">
              Produk grade A–D aman untuk manusia. Grade E hanya untuk pakan ternak atau kompos.
            </p>
          </section>
        </aside>
      </div>

    </div>
  );
}
