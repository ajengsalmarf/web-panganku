import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AuthProvider, useAuth } from './lib/auth';
import { AppProvider } from './lib/store';
import { Account } from './pages/Account';
import { Cart } from './pages/Cart';
import { Explore } from './pages/Explore';
import { Heatmap } from './pages/Heatmap';
import { Home } from './pages/Home';
import { ImpactPage } from './pages/Impact';
import { Login } from './pages/Login';
import { OrderDetail } from './pages/OrderDetail';
import { Orders } from './pages/Orders';
import { ProductDetail } from './pages/ProductDetail';
import { Requests } from './pages/Requests';
import { Scan } from './pages/Scan';
import { Seller } from './pages/Seller';

function Splash() {
  return (
    <div className="app-splash">
      <div className="splash-inner">
        <p className="splash-text">Memuat PANGANKU…</p>
      </div>
    </div>
  );
}

function ProtectedApp() {
  const { user, loading } = useAuth();
  if (loading) return <Splash />;
  if (!user) return <Navigate to="/masuk" replace />;

  return (
    <AppProvider key={user.id}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/jelajah" element={<Explore />} />
          <Route path="/produk/:id" element={<ProductDetail />} />
          <Route path="/keranjang" element={<Cart />} />
          <Route path="/pesanan" element={<Orders />} />
          <Route path="/pesanan/:orderId" element={<OrderDetail />} />
          <Route path="/kebutuhan" element={<Requests />} />
          <Route path="/peta" element={<Heatmap />} />
          <Route path="/dampak" element={<ImpactPage />} />
          <Route path="/pindai" element={<Scan />} />
          <Route path="/penjual" element={<Seller />} />
          <Route path="/akun" element={<Account />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </AppProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/masuk" element={<Login />} />
        <Route path="*" element={<ProtectedApp />} />
      </Routes>
    </AuthProvider>
  );
}
