import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Geliştirmede /api istekleri backend'e (FastAPI, 8000) yönlenir.
// 'localhost' yerine 127.0.0.1: Node 18+ macOS'ta localhost'u IPv6'ya (::1) çözer, uvicorn ise varsayılan
// olarak yalnız 127.0.0.1'i dinler; bu da "ECONNREFUSED ::1:8000" bağlantı hatasına yol açıyordu.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: '127.0.0.1',
    proxy: {
      '/api': {
        target: process.env.VITE_PROXY_HEDEF || 'http://127.0.0.1:8000',
        changeOrigin: true,
        timeout: 600000,      // uzun simülasyonlar
        proxyTimeout: 600000,
      },
    },
  },
})
