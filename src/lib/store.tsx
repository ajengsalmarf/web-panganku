import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { api, type ServerState } from './api';
import { nextGrade, priceFor, rescueHours, scoreAfterDowngrade } from './kb';
import type { FoodRequest, Order, PaymentMethod, Product, Role, State, User } from './types';
import { uid } from './utils';

export interface CartDetails {
  product: Product;
  qty: number;
  subtotal: number;
}

export interface Impact {
  kg: number;
  meals: number;
  co2: number;
  savings: number;
}

interface Toast {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}

type CheckoutInput = {
  mode: 'ambil' | 'kirim';
  address: string;
  paymentMethod: PaymentMethod;
  phone: string;
  note: string;
};
type NewRequest = Omit<FoodRequest, 'id' | 'buyerName' | 'role' | 'status' | 'createdAt'>;

interface Store extends State {
  now: number;
  toasts: Toast[];
  cartDetails: CartDetails[];
  cartSubtotal: number;
  cartSavings: number;
  cartCount: number;
  personalImpact: Impact;
  platformImpact: Impact;
  setRole: (role: Role) => void;
  updateUser: (patch: Partial<Pick<User, 'name' | 'region' | 'org' | 'phone'>>) => void;
  addToCart: (productId: string, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  checkout: (input: CheckoutInput) => Promise<Order | null>;
  updateOrder: (orderId: string, action: string, message?: string) => Promise<boolean>;
  addProduct: (product: Product) => Promise<boolean>;
  patchProduct: (id: string, patch: Partial<Product>) => void;
  removeProduct: (id: string) => void;
  addRequest: (request: NewRequest) => void;
  fulfillRequest: (id: string) => void;
  removeRequest: (id: string) => void;
  toggleWishlist: (productId: string) => void;
  notify: (message: string, tone?: Toast['tone']) => void;
}

const AppContext = createContext<Store | null>(null);

function impactFrom(orders: Order[]): Impact {
  const completed = orders.filter((order) => order.status === 'selesai');
  const kg = completed.reduce(
    (sum, order) => sum + order.items.reduce((lineSum, item) => lineSum + item.qty, 0),
    0,
  );
  const savings = completed.reduce((sum, order) => sum + order.savings, 0);
  return {
    kg: Math.round(kg * 10) / 10,
    meals: Math.round(kg * 2.5),
    co2: Math.round(kg * 1.8 * 10) / 10,
    savings,
  };
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Terjadi kesalahan. Coba lagi.';
}

/** Toast sementara; timer dibersihkan saat provider dilepas. */
function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<number[]>([]);

  const notify = useCallback((message: string, tone: Toast['tone'] = 'success') => {
    const id = uid('toast');
    setToasts((prev) => [...prev, { id, message, tone }]);
    const timer = window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
      timers.current = timers.current.filter((t) => t !== timer);
    }, 3600);
    timers.current.push(timer);
  }, []);

  useEffect(() => {
    return () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
      timers.current = [];
    };
  }, []);

  return { toasts, notify };
}

/**
 * State dari server + sinkronisasi berkala.
 * Semua mutasi mengembalikan snapshot penuh, jadi state di sini selalu
 * mencerminkan database — tidak ada perhitungan lokal untuk harga/stok.
 */
function useServerState() {
  const [state, setState] = useState<ServerState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    setError(null);
    try {
      const next = await api.state();
      if (alive.current) setState(next);
    } catch (cause) {
      if (alive.current) setError(errorMessage(cause));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const ready = state !== null;

  useEffect(() => {
    if (!ready) return;
    const sync = async () => {
      try {
        const next = await api.state();
        if (alive.current) setState(next);
      } catch {
        // Sesi berakhir ditangani lewat event `panganku:session-expired`.
      }
    };
    const timer = window.setInterval(sync, 60000);
    const onFocus = () => void sync();
    window.addEventListener('focus', onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [ready]);

  return { state, setState, error, load };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const { toasts, notify } = useToasts();
  const { state, setState, error: loadError, load } = useServerState();

  /** Jalankan mutasi; hasilnya snapshot baru dari server. */
  const run = useCallback(
    async (work: Promise<ServerState>): Promise<ServerState | null> => {
      try {
        const next = await work;
        setState(next);
        return next;
      } catch (error) {
        notify(errorMessage(error), 'error');
        return null;
      }
    },
    [notify, setState],
  );

  const now = Date.now() + (state?.clockOffset ?? 0);

  const derived = useMemo(() => {
    if (!state) {
      return {
        cartDetails: [] as CartDetails[],
        cartSubtotal: 0,
        cartSavings: 0,
        cartCount: 0,
        personalImpact: impactFrom([]),
      };
    }

    const cartDetails = state.cart.flatMap((line) => {
      const product = state.products.find((item) => item.id === line.productId);
      if (!product) return [];
      const qty = Math.min(line.qty, product.stockKg);
      if (qty <= 0) return [];
      return [{ product, qty, subtotal: priceFor(product.basePrice, product.grade) * qty }];
    });

    return {
      cartDetails,
      cartSubtotal: cartDetails.reduce((sum, line) => sum + line.subtotal, 0),
      cartSavings: cartDetails.reduce(
        (sum, line) => sum + (line.product.basePrice - priceFor(line.product.basePrice, line.product.grade)) * line.qty,
        0,
      ),
      cartCount: cartDetails.reduce((sum, line) => sum + line.qty, 0),
      personalImpact: impactFrom(state.orders),
    };
  }, [state]);

  const platformImpact = useMemo<Impact>(
    () => ({
      kg: state?.platform?.kg ?? 0,
      meals: state?.platform?.meals ?? 0,
      co2: state?.platform?.co2 ?? 0,
      savings: derived.personalImpact.savings,
    }),
    [state?.platform, derived.personalImpact],
  );

  if (!state) {
    return (
      <div className="app-splash">
        <div className="splash-inner">
          <span className="brand-mark splash-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 20c0-8 5-13 16-16 0 11-5 16-13 16" />
              <path d="M4 20c2-5 5-8 9-10" />
            </svg>
          </span>
          {loadError ? (
            <>
              <p className="splash-text">{loadError}</p>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => void load()}>
                Coba lagi
              </button>
            </>
          ) : (
            <p className="splash-text">Memuat data PANGANKU…</p>
          )}
        </div>
      </div>
    );
  }

  const setRole = (role: Role) => {
    void run(api.updateMe({ role })).then((next) => {
      if (next) notify('Peran berhasil diperbarui');
    });
  };

  const updateUser = (patch: Partial<Pick<User, 'name' | 'region' | 'org' | 'phone'>>) => {
    void run(api.updateMe(patch));
  };

  const addToCart = (productId: string, qty = 1) => {
    const product = state.products.find((item) => item.id === productId);
    if (!product || product.stockKg <= 0) {
      notify('Stok produk ini sudah habis', 'error');
      return;
    }
    void run(api.addToCart(productId, qty)).then((next) => {
      if (next) notify(`${product.name} ditambahkan ke keranjang`);
    });
  };

  const setQty = (productId: string, qty: number) => {
    const product = state.products.find((item) => item.id === productId);
    const clean = Math.max(1, Math.min(qty, product?.stockKg ?? 1));
    // Perubahan langsung terasa di UI; server tetap sumber kebenaran.
    setState((prev) =>
      prev
        ? {
            ...prev,
            cart: prev.cart.map((line) =>
              line.productId === productId ? { ...line, qty: clean } : line,
            ),
          }
        : prev,
    );
    void run(api.setQty(productId, clean));
  };

  const removeFromCart = (productId: string) => {
    void run(api.removeFromCart(productId));
  };

  const clearCart = () => {
    void run(api.clearCart());
  };

  const checkout = async (input: CheckoutInput): Promise<Order | null> => {
    if (derived.cartDetails.length === 0) {
      notify('Keranjang masih kosong', 'error');
      return null;
    }
    const next = await run(api.checkout(input));
    if (!next) return null;
    notify('Pesanan berhasil dibuat. Terima kasih sudah menyelamatkan pangan!');
    return next.order ?? null;
  };

  const updateOrder = async (orderId: string, action: string, message?: string): Promise<boolean> => {
    const next = await run(api.updateOrderStatus(orderId, action));
    if (!next) return false;
    notify(message ?? 'Status pesanan diperbarui');
    return true;
  };

  const addProduct = async (product: Product): Promise<boolean> => {
    const next = await run(api.createProduct(product));
    return Boolean(next);
  };

  const patchProduct = (id: string, patch: Partial<Product>) => {
    void run(
      api.patchProduct(id, {
        ...(patch.stockKg !== undefined ? { stockKg: patch.stockKg } : {}),
        ...(patch.basePrice !== undefined ? { basePrice: patch.basePrice } : {}),
      }),
    );
  };

  const removeProduct = (id: string) => {
    void run(api.removeProduct(id)).then((next) => {
      if (next) notify('Produk dihapus dari etalase', 'info');
    });
  };

  const addRequest = (request: NewRequest) => {
    void run(api.createRequest(request)).then((next) => {
      if (next) notify('Food Request dikirim. Smart Matching akan mencarikan pasokan.');
    });
  };

  const fulfillRequest = (id: string) => {
    void run(api.fulfillRequest(id));
  };

  const removeRequest = (id: string) => {
    void run(api.removeRequest(id)).then((next) => {
      if (next) notify('Food Request dihapus', 'info');
    });
  };

  const toggleWishlist = (productId: string) => {
    void run(api.toggleWishlist(productId));
  };

  const value: Store = {
    ...state,
    now,
    toasts,
    ...derived,
    platformImpact,
    setRole,
    updateUser,
    addToCart,
    setQty,
    removeFromCart,
    clearCart,
    checkout,
    updateOrder,
    addProduct,
    patchProduct,
    removeProduct,
    addRequest,
    fulfillRequest,
    removeRequest,
    toggleWishlist,
    notify,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
      <div className="toast-stack" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div className={`toast toast-${toast.tone}`} key={toast.id}>
            <span className="toast-dot" />
            {toast.message}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useStore(): Store {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useStore harus dipakai di dalam AppProvider');
  return ctx;
}

export { priceFor, nextGrade, rescueHours, scoreAfterDowngrade };
