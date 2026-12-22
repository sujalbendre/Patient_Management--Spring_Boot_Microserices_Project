import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/auth/': 'http://localhost:4004',
      '/api/': 'http://localhost:4004',
      '/hospitals': 'http://localhost:4004',
      '/branches': 'http://localhost:4004',
      '/doctors': 'http://localhost:4004',
      '/nurses': 'http://localhost:4004',
      '/billing': 'http://localhost:4004',
      '/analytics': 'http://localhost:4004',
      '/notifications': 'http://localhost:4004',
      '/oauth2/authorization/': 'http://localhost:4004',
      '/login/oauth2/': 'http://localhost:4004',
    },
  },
})
