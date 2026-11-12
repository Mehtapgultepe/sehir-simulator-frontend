# Şehir Dayanıklılık Simülatörü – Frontend

React + Vite + Leaflet arayüzü. Veriyi `sehir-simulator-backend` API'sinden alır.

## Çalıştırma
```bash
npm install
npm run dev        # http://localhost:5173  (/api istekleri localhost:8000'e gider)
```
Backend başka adresteyse: `VITE_PROXY_HEDEF=http://adres:8000 npm run dev`

## Yapı
- `src/App.jsx` – durum yönetimi ve sayfa düzeni
- `src/api.js` – tüm API çağrıları
- `src/components/` – `Harita`, `Kenar`, `Gostergeler`, `AfadSekmeleri`, `Analizler`, `RaporButonu`, `Tablo`
- `Dockerfile` + `nginx.conf` – üretim derlemesi
