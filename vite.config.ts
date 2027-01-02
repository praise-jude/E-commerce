import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// The shop lives at https://ewah.royalmancloud.com/shop/ (shop) and /shop/admin/ (Admin Control Center).
// The PHP API in public/api is copied as-is into the build.
export default defineConfig({
  base: '/shop/',
  plugins: [react()],
  build: {
    rollupOptions: {
      input: { shop: resolve(__dirname, 'index.html'), admin: resolve(__dirname, 'admin/index.html') },
    },
  },
});
