import React from 'react'
import ReactDOM from 'react-dom/client'
import 'leaflet/dist/leaflet.css'
import './vatandas.css'
import Vatandas from './Vatandas.jsx'

ReactDOM.createRoot(document.getElementById('kok')).render(
  <React.StrictMode>
    <Vatandas />
  </React.StrictMode>,
)

// Çevrimdışı kullanım ve anlık uyarı için service worker. Geliştirme sunucusunda da kaydedilir (sunumda
// `npm run dev` kullanılıyor); sayfa ve paket her zaman önce ağdan istendiği için eski sürüm takılı kalmaz.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/vatandas/sw.js', { scope: '/vatandas/' }).catch(() => {})
  })
}
