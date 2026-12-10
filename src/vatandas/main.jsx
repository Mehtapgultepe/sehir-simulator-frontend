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

// Çevrimdışı kullanım: yalnız derlenmiş sürümde (geliştirme sunucusunda önbellek kafa karıştırır)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/vatandas/sw.js', { scope: '/vatandas/' }).catch(() => {})
  })
}
