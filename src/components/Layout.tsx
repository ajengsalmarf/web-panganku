import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ROLES } from '../lib/kb';
import { useStore } from '../lib/store';
import { initials } from '../lib/utils';
import { Icon, type IconName } from './Icon';

const NAV: Array<{ to: string; label: string; icon: IconName }> = [
  { to: '/', label: 'Beranda', icon: 'home' },
  { to: '/jelajah', label: 'Jelajah', icon: 'compass' },
  { to: '/peta', label: 'Peta Pasokan', icon: 'chart' },
  { to: '/dampak', label: 'Dampak', icon: 'leaf' },
  { to: '/penjual', label: 'Toko Saya', icon: 'store' },
];

const MOBILE_NAV: Array<{ to: string; label: string; icon: IconName }> = [
  { to: '/', label: 'Beranda', icon: 'home' },
  { to: '/jelajah', label: 'Jelajah', icon: 'compass' },
  { to: '/pindai', label: 'Pindai', icon: 'scan' },
  { to: '/pesanan', label: 'Pesanan', icon: 'receipt' },
  { to: '/akun', label: 'Akun', icon: 'user' },
];

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="brand" aria-label="PANGANKU — Beranda">
      <span className="brand-mark">
        <Icon name="leaf" size={compact ? 19 : 22} strokeWidth={1.9} />
      </span>
      <span className="brand-text">
        <strong>PANGANKU</strong>
        {!compact && <span>Pangan Nusantara</span>}
      </span>
    </Link>
  );
}

export function Layout() {
  const { user, cartCount, platformImpact } = useStore();
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <Logo />
          <nav className="desktop-nav" aria-label="Navigasi utama">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => (isActive ? 'nav-link is-active' : 'nav-link')}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="topbar-actions">
            <Link to="/pindai" className="btn btn-primary btn-scan">
              <Icon name="scan" size={17} />
              Pindai Pangan
            </Link>
            <Link to="/keranjang" className="icon-btn cart-btn" aria-label="Keranjang">
              <Icon name="cart" size={20} />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>
            <Link to="/akun" className="user-chip">
              <span className="avatar">{initials(user.name)}</span>
              <span className="user-chip-text">
                <strong>{user.name}</strong>
                <span>{ROLES[user.role].short}</span>
              </span>
            </Link>
          </div>

          <div className="mobile-actions">
            <Link to="/keranjang" className="icon-btn cart-btn" aria-label="Keranjang">
              <Icon name="cart" size={20} />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>
            <Link to="/akun" className="avatar avatar-sm" aria-label="Akun">
              {initials(user.name)}
            </Link>
          </div>
        </div>
      </header>

      <main className="page">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <Logo />
            <p>
              Platform Antar Jejaring Pangan Nusantara. Menghubungkan surplus pangan dengan
              pengguna yang tepat melalui Food Grade, Food Rescue Timer, dan Smart Matching.
            </p>
            <div className="footer-impact">
              <span>
                <strong>{platformImpact.kg.toLocaleString('id-ID')} kg</strong> pangan terselamatkan
              </span>
              <span>
                <strong>{platformImpact.co2.toLocaleString('id-ID')} kg</strong> CO₂e dihindari
              </span>
            </div>
          </div>
          <div className="footer-col">
            <h4>Jelajahi</h4>
            <Link to="/jelajah">Marketplace surplus</Link>
            <Link to="/peta">Supply–Demand Heatmap</Link>
            <Link to="/dampak">Dampak &amp; SDGs</Link>
            <Link to="/kebutuhan">Food Request</Link>
          </div>
          <div className="footer-col">
            <h4>Untuk Penjual</h4>
            <Link to="/pindai">Pindai &amp; grading AI</Link>
            <Link to="/penjual">Etalase saya</Link>
            <Link to="/pesanan">Pesanan saya</Link>
            <Link to="/akun">Ganti peran</Link>
          </div>
          <div className="footer-col footer-grade">
            <h4>Food Grade</h4>
            <p>A · Sangat baik → penjualan reguler</p>
            <p>B · Baik → diskon ringan</p>
            <p>C · Layak konsumsi → diskon sedang</p>
            <p>D · Akhir masa simpan → diskon tinggi</p>
            <p>E · Tidak layak konsumsi → pakan/kompos</p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 PANGANKU · Platform ekosistem pangan sirkular</span>
          <span className="footer-sdg">SDG 2 Zero Hunger · SDG 12 Responsible Consumption</span>
        </div>
      </footer>

      <nav className="bottom-nav" aria-label="Navigasi aplikasi">
        {MOBILE_NAV.map((item) =>
          item.to === '/pindai' ? (
            <NavLink key={item.to} to={item.to} className="bottom-nav-scan">
              <span className="scan-fab">
                <Icon name={item.icon} size={22} />
              </span>
              <span>{item.label}</span>
            </NavLink>
          ) : (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => (isActive ? 'bottom-nav-item is-active' : 'bottom-nav-item')}
            >
              <Icon name={item.icon} size={21} />
              <span>{item.label}</span>
            </NavLink>
          ),
        )}
      </nav>
    </div>
  );
}
