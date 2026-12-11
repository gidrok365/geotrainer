import { defineConfig } from 'vite'
import preact from '@preact/preset-vite'
import { VitePWA } from 'vite-plugin-pwa'

const base = process.env.BASE_PATH || '/'

export default defineConfig({
  base,
  plugins: [
    preact(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon-192.png', 'icon-512.png'],
      manifest: {
        name: 'GeoTrainer — GeoGuessr training',
        short_name: 'GeoTrainer',
        description: 'Train for GeoGuessr: scripts, place names, sun and real street photos',
        theme_color: '#0f1218',
        background_color: '#0f1218',
        display: 'standalone',
        orientation: 'portrait',
        start_url: base,
        scope: base,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,woff2}'],
        globIgnores: ['photos/**'],
        navigateFallback: base + 'index.html',
        runtimeCaching: [
          { urlPattern: ({ url }) => url.pathname.includes('/photos/'),
            handler: 'CacheFirst',
            options: { cacheName: 'photos', expiration: { maxEntries: 600, maxAgeSeconds: 60 * 60 * 24 * 60 } } },
          { urlPattern: ({ url }) => url.pathname.endsWith('/photos.json'),
            handler: 'NetworkFirst', options: { cacheName: 'photo-db', networkTimeoutSeconds: 4 } },
        ],
      },
    }),
  ],
  build: { target: 'es2020' },
})
