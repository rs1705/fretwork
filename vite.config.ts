import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // GitHub Pages serves the app from /fretwork/; local dev stays at /.
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    preact(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Fretwork — learn electric guitar',
        short_name: 'Fretwork',
        description: 'A step-by-step electric guitar course for complete beginners.',
        theme_color: '#141A3C',
        background_color: '#ffffff',
        display: 'standalone',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2}'],
        globIgnores: ['sw-reload.js'],
        // Reload open pages into a new version as soon as it activates (see public/sw-reload.js).
        importScripts: ['sw-reload.js'],
      },
    }),
  ],
  test: { environment: 'node' },
});
