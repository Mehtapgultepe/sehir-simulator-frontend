// Güvenli Yol çevrimdışı önbelleği.
// - Sayfa ve derlenmiş dosyalar: internet varsa yenisi, yoksa kayıtlı kopya.
// - /api/vatandas/paket (toplanma alanları, hastaneler, onaylı kapalı yollar): önce ağ, sonra kopya.
// - Harita karoları: yalnız görüntülenenler saklanır (toplu indirme yok), en fazla 400 karo.
// - Diğer API istekleri (rota, bildirim) önbelleğe alınmaz; sayfa son rotayı kendisi saklar.
// - Anlık uyarı: sunucudan gelen acil duyuru bildirim olarak gösterilir, dokununca sayfa açılır.
const SURUM = 'guvenli-yol-v3'
const KAROLAR = 'guvenli-yol-karolar-v1'
const EN_FAZLA_KARO = 400
const KABUK = ['/vatandas/', '/vatandas/manifest.webmanifest', '/vatandas/ikon-192.png']

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SURUM).then((c) => c.addAll(KABUK)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((adlar) => Promise.all(adlar.filter((a) => a !== SURUM && a !== KAROLAR).map((a) => caches.delete(a))))
    .then(() => self.clients.claim()))
})

async function onceAg(istek, yedekAnahtar) {
  const depo = await caches.open(SURUM)
  try {
    const yanit = await fetch(istek)
    if (yanit.ok) depo.put(yedekAnahtar || istek, yanit.clone())
    return yanit
  } catch (e) {
    const kopya = await depo.match(yedekAnahtar || istek)
    if (kopya) return kopya
    throw e
  }
}

async function onceDepo(istek, depoAdi) {
  const depo = await caches.open(depoAdi)
  const kopya = await depo.match(istek)
  if (kopya) return kopya
  const yanit = await fetch(istek)
  if (yanit.ok) {
    await depo.put(istek, yanit.clone())
    if (depoAdi === KAROLAR) {
      const anahtarlar = await depo.keys()
      for (const a of anahtarlar.slice(0, Math.max(0, anahtarlar.length - EN_FAZLA_KARO))) await depo.delete(a)
    }
  }
  return yanit
}

self.addEventListener('fetch', (e) => {
  const istek = e.request
  if (istek.method !== 'GET') return
  const url = new URL(istek.url)
  if (url.origin === self.location.origin) {
    if (url.pathname === '/api/vatandas/paket') { e.respondWith(onceAg(istek)); return }
    if (url.pathname.startsWith('/api/')) return
    if (istek.mode === 'navigate') { e.respondWith(onceAg(istek, '/vatandas/')); return }
    if (url.pathname.startsWith('/assets/')) { e.respondWith(onceDepo(istek, SURUM)); return }
    if (url.pathname.startsWith('/vatandas/')) { e.respondWith(onceAg(istek)); return }
    return
  }
  if (/(^|\.)tile\.openstreetmap\.org$/.test(url.hostname)) e.respondWith(onceDepo(istek, KAROLAR))
})

self.addEventListener('push', (e) => {
  let v = {}
  try { v = e.data ? e.data.json() : {} } catch (er) { v = { metin: e.data ? e.data.text() : '' } }
  e.waitUntil(self.registration.showNotification(v.baslik || 'Güvenli Yol', {
    body: v.metin || '',
    icon: '/vatandas/ikon-192.png',
    badge: '/vatandas/ikon-192.png',
    tag: 'guvenli-yol-duyuru',
    renotify: true,
    requireInteraction: v.seviye === 'acil',
    data: { url: v.url || '/vatandas/' },
  }))
})

self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  const hedef = new URL(e.notification.data?.url || '/vatandas/', self.location.origin).href
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((pencereler) => {
    const acik = pencereler.find((p) => p.url.startsWith(new URL('/vatandas/', self.location.origin).href))
    return acik ? acik.focus() : self.clients.openWindow(hedef)
  }))
})
