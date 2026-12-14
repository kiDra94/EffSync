import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    // the dev proxy for the same-origin defaults of src/config/urls.js (M25):
    // the backend serves its routes under /api itself, and the sockets too
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/socket.io': {
        target: 'http://localhost:3000',
        ws: true,
      },
      // #49, #50: the manuals' dev server (cd docs && npm run dev)
      '/help': {
        target: 'http://localhost:5174',
        ws: true,
      },
    }
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './vitest.setup.js',
    // #147 FE17: the first test of a file imports and transforms its views
    // cold; on a busy machine that took 5 to 6 s, past the 5 s default. A
    // longer limit, same assertions (as cypress.config.js, FE16).
    // #158: measured again, the slowest test took 3.2 s with and without load
    // (it waits 3.1 s on purpose), the next 2.6 s under load; 10 s keeps a
    // threefold margin, the 5 s default would not
    testTimeout: 10000,
    coverage: {
      provider: 'v8',
      // every source file is measured, also one no test imports, so a
      // threshold can't pass silently (review M29)
      include: ['src/**/*.{js,vue}'],
      // T115, T117 (08_…:39-43, GOALS.md M29): CI fails below the targets
      thresholds: {
        'src/stores/authStore.js': { lines: 90, statements: 90, functions: 90, branches: 90 },
        'src/stores/entities/taskStore.js': { lines: 90, statements: 90, functions: 90, branches: 90 },
        'src/api/httpClient.js': { lines: 90, statements: 90, functions: 90, branches: 90 },
        'src/router/guards.js': { lines: 75, statements: 75, functions: 75, branches: 75 },
      },
    }
  }
})