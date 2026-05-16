import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'bp-app-icon.svg', 'bp-app-icon-maskable.svg'],
      manifest: {
        name: 'BP Lov i Ribolov',
        short_name: 'BP',
        description: 'Loyalty program for BP Lov i Ribolov, Lazarevac',
        lang: 'sr-Latn',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#1f2a20',
        theme_color: '#1f2a20',
        icons: [
          { src: '/bp-app-icon.svg', sizes: 'any', type: 'image/svg+xml' },
          { src: '/bp-app-icon-maskable.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' }
        ]
      },
      workbox: {
        navigateFallback: '/index.html',
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/storage/v1/object/public/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'supabase-storage',
              expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 * 14 }
            }
          }
        ]
      }
    })
  ],
  server: { port: 5173, host: true }
});
