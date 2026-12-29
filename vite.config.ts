import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: 'script',
      workbox: {
        globPatterns: ['**/*.{js,html,css,woff2,png,wav}'],
        skipWaiting: false,
        clientsClaim: false,
      },
      manifest: {
        name: 'Precisión',
        short_name: 'Precisión',
        lang: 'es',
        start_url: '/',
        display: 'standalone',
        theme_color: '#acf1da',
        background_color: '#f8f8f3',
        icons: [192, 512].map((size) => ({
          src: '/icon-' + size + '.png',
          sizes: size + 'x' + size,
          type: 'image/png',
        })),
      },
    }),
  ],
})
