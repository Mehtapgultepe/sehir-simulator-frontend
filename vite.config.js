import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Geliştirmede /api istekleri backend'e (FastAPI, 8000) yönlenir
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': process.env.VITE_PROXY_HEDEF || 'http://127.0.0.1:8000' },
  },
})
