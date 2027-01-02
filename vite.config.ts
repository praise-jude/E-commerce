import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// The shop lives at https://vortex.royalmancloud.com/ (shop) and /admin/ (Admin Control Center). To put it in a
// folder of another website instead, build with VORTEX_BASE=/folder/.
// The PHP API in public/api is copied as-is into the build.
export default defineConfig({
  base: process.env.VORTEX_BASE || '/',
  plugins: [react()],
  build: {
    rollupOptions: {
      input: { shop: resolve(__dirname, 'index.html'), admin: resolve(__dirname, 'admin/index.html') },
    },
  },
});
