// defineConfig comes from 'vitest/config' (not 'vite') so the `test` key type-checks.
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const API_TARGET = process.env.VITE_API_PROXY_TARGET ?? 'http://localhost:3350';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5190,
    strictPort: true,
    proxy: {
      // changeOrigin off: the backend checks the browser's Origin header against APP_ORIGINS.
      '/api': { target: API_TARGET, changeOrigin: false },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    // Os estudos de DSA vieram do roadpath com testes *.test.js(x).
    include: ['src/**/*.spec.ts', 'src/**/*.spec.tsx', 'src/estudos/**/*.test.js', 'src/estudos/**/*.test.jsx'],
    setupFiles: ['./src/test/setup.ts'],
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
});
