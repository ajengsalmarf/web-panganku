import type { FoodRequest, Order, PaymentMethod, Product, Role, State, User } from './types';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const AUTH_ATTEMPT_PATHS = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/change-password',
  '/api/auth/reset',
];

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { ...(init.headers as Record<string, string>) };
  if (init.body) headers['content-type'] = 'application/json';

  const res = await fetch(path, { credentials: 'same-origin', ...init, headers });
  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    // 401 dari percobaan masuk/ganti sandi berarti kredensial salah, bukan sesi berakhir.
    if (res.status === 401 && !AUTH_ATTEMPT_PATHS.includes(path)) {
      window.dispatchEvent(new Event('panganku:session-expired'));
    }
    throw new ApiError(data?.error ?? 'Permintaan gagal. Coba lagi.', res.status);
  }
  return data as T;
}

export interface ServerState extends State {
  order?: Order | null;
  productId?: string;
}

export const api = {
  me: () => request<{ user: User | null }>('/api/auth/me'),

  login: (email: string, password: string) =>
    request<{ user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (payload: {
    email: string;
    password: string;
    name: string;
    role: Role;
    region: string;
    org: string;
    phone: string;
  }) =>
    request<{ user: User; recoveryCode: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: () => request<{ ok: true }>('/api/auth/logout', { method: 'POST' }),

  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ ok: true }>('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  resetPassword: (payload: { email: string; code: string; newPassword: string }) =>
    request<{ ok: true }>('/api/auth/reset', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  newRecoveryCode: () => request<{ code: string }>('/api/auth/recovery', { method: 'POST' }),

  state: () => request<ServerState>('/api/state'),

  updateMe: (patch: Partial<Pick<User, 'name' | 'role' | 'region' | 'org' | 'phone'>>) =>
    request<ServerState>('/api/me', { method: 'PATCH', body: JSON.stringify(patch) }),

  addToCart: (productId: string, qty = 1) =>
    request<ServerState>('/api/cart', { method: 'POST', body: JSON.stringify({ productId, qty }) }),

  setQty: (productId: string, qty: number) =>
    request<ServerState>(`/api/cart/${encodeURIComponent(productId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ qty }),
    }),

  removeFromCart: (productId: string) =>
    request<ServerState>(`/api/cart/${encodeURIComponent(productId)}`, { method: 'DELETE' }),

  clearCart: () => request<ServerState>('/api/cart', { method: 'DELETE' }),

  checkout: (input: {
    mode: 'ambil' | 'kirim';
    address: string;
    paymentMethod: PaymentMethod;
    phone: string;
    note: string;
  }) => request<ServerState>('/api/orders', { method: 'POST', body: JSON.stringify(input) }),

  updateOrderStatus: (orderId: string, action: string) =>
    request<ServerState>(`/api/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'POST',
      body: JSON.stringify({ action }),
    }),

  createProduct: (product: Product) =>
    request<ServerState>('/api/products', {
      method: 'POST',
      body: JSON.stringify({
        name: product.name,
        emoji: product.emoji,
        category: product.category,
        region: product.region,
        basePrice: product.basePrice,
        stockKg: product.stockKg,
        grade: product.grade,
        healthScore: product.healthScore,
        storage: product.storage,
        shelfLifeDays: product.shelfLifeDays,
        rescueAt: product.rescueAt,
        note: product.note,
      }),
    }),

  patchProduct: (id: string, patch: { stockKg?: number; basePrice?: number }) =>
    request<ServerState>(`/api/products/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  removeProduct: (id: string) =>
    request<ServerState>(`/api/products/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  createRequest: (
    payload: Omit<FoodRequest, 'id' | 'buyerName' | 'role' | 'status' | 'createdAt'>,
  ) =>
    request<ServerState>('/api/requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  fulfillRequest: (id: string) =>
    request<ServerState>(`/api/requests/${encodeURIComponent(id)}`, { method: 'PATCH' }),

  removeRequest: (id: string) =>
    request<ServerState>(`/api/requests/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  toggleWishlist: (productId: string) =>
    request<ServerState>(`/api/wishlist/${encodeURIComponent(productId)}`, { method: 'POST' }),
};
