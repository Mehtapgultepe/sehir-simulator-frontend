# Şehir Dayanıklılık Simülatörü – Frontend

React + Vite + Leaflet arayüzü. Veriyi `sehir-simulator-backend` API'sinden alır.

## Çalıştırma
```bash
npm install
npm run dev        # http://localhost:5173  (/api istekleri localhost:8000'e gider)
```
Backend başka adresteyse: `VITE_PROXY_HEDEF=http://adres:8000 npm run dev` (varsayılan: http://127.0.0.1:8000)

İki sayfa: planlama arayüzü (`/`) ve telefon için vatandaş sayfası (`/vatandas/`: en yakın toplanma alanına
yürüyüş rotası, adım adım ve sesli tarif, duyurular ve telefona anlık uyarı, yol kapalı bildirimi, kısa anket,
KVKK metni; Türkçe / İngilizce / Arapça, büyük yazı ve yüksek kontrast; çevrimdışı çalışır, ana ekrana eklenebilir).

## Yapı
- `src/App.jsx` – durum yönetimi ve sayfa düzeni
- `src/api.js` – tüm API çağrıları
- `src/components/` – `Harita`, `UstPanel`, `SenaryoPaneli`, `Gostergeler`, `PlanlamaSekmeleri`, `KirilganGruplar`, `BildirimYonetimi`, `Analizler`, `HastaneBagimlilik`, `YoneticiOzeti`, `SahaYonetimi`, `Tatbikat`, `PilotOlcumleri`, `RaporButonu`, `Tablo`
- `vatandas/index.html`, `src/vatandas/` – vatandaş sayfası (`dil.js`, `icerik.js`: çeviriler) · `public/vatandas/` – service worker, manifest, ikonlar
- `Dockerfile` + `nginx.conf` – üretim derlemesi
