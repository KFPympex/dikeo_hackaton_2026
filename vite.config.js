import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // PWA: se puede instalar en el celular y funciona sin conexión
    // (el progreso de invitado vive en el dispositivo).
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'favicon-64.png', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: 'DIKEO · Misiones por la paz',
        short_name: 'DIKEO',
        description: 'Un mundo de misiones para que niñas, niños y adolescentes aprendan sus derechos y a construir la paz jugando.',
        lang: 'es-MX',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#bfe6ff',
        theme_color: '#354f98',
        categories: ['education', 'kids'],
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [{ name: 'Mapa de Misiones', short_name: 'Misiones', url: '/misiones', icons: [{ src: 'pwa-192x192.png', sizes: '192x192' }] }],
      },
      workbox: {
        // El código de la app (incluido three.js) queda en caché para abrir sin red.
        globPatterns: ['**/*.{js,css,html,svg,png,webp,ico,woff2}'],
        // Las imágenes y audio de los juegos grandes se guardan al jugarlos, no al instalar
        globIgnores: ['juegos/**'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        navigateFallback: '/index.html',
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/juegos/'),
            handler: 'CacheFirst',
            options: { cacheName: 'dikeo-juegos', expiration: { maxEntries: 60 }, rangeRequests: true },
          },
          {
            urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com',
            handler: 'CacheFirst',
            options: { cacheName: 'dikeo-fuentes', expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 } },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      // Permite importar con '@/lib/supabase' en vez de '../../lib/supabase'
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
