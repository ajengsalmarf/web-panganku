import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Host tambahan untuk preview cloud (dipisahkan dengan koma pada VITE_ALLOWED_HOSTS).
 * Tidak ada hostname yang di-hardcode; produksi/development lokal tetap memakai perilaku
 * default Vite.
 */
const allowedHosts = process.env.VITE_ALLOWED_HOSTS?.split(',')
  .map((host) => host.trim())
  .filter(Boolean);

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    ...(allowedHosts?.length ? { allowedHosts } : {}),
  },
});
