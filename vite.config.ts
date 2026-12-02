import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';

// Served from https://wolfer1729.github.io/V_Cypher/ on GitHub Pages (CI sets BASE_PATH from the repo name).
const base = process.env.BASE_PATH ?? '/V_Cypher/';

export default defineConfig({
  base,
  plugins: [
    preact(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icon.svg', 'data/cities.json'],
      manifest: {
        name: 'Vedic Cypher',
        short_name: 'Vedic Cypher',
        description: 'Offline Vedic astrology: Jathakam, Panchangam, marriage matching and predictions.',
        lang: 'en',
        theme_color: '#3b1f5c',
        background_color: '#faf7f2',
        display: 'standalone',
        start_url: '.',
        scope: '.',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Precache everything, including the ephemeris WASM and the city list, so the app works fully offline.
        globPatterns: ['**/*.{js,css,html,svg,png,wasm,json,woff2}'],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
      },
    }),
  ],
  optimizeDeps: {
    exclude: ['@swisseph/browser'],
  },
  test: {
    environment: 'node',
    setupFiles: ['src/engine/__tests__/setup.ts'],
  },
});
