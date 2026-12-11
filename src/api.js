// Backend ile konuşan tek dosya. VITE_API_URL boşsa aynı adres (/api) kullanılır.
const TABAN = (import.meta.env.VITE_API_URL || '') + '/api'

// Yönetici anahtarı (backend'de YONETICI_ANAHTARI verilmişse bildirim yönetimi için gerekir); oturumda saklanır
const ANAHTAR = 'sehir-simulator-yonetici'
export const yoneticiAnahtari = {
  al: () => { try { return sessionStorage.getItem(ANAHTAR) || '' } catch (e) { return '' } },
  koy: (a) => { try { sessionStorage.setItem(ANAHTAR, a) } catch (e) { /* tarayıcı izin vermiyor */ } },
}

async function istek(yol, { method = 'GET', govde, yonetici = false } = {}) {
  const headers = {}
  if (govde) headers['Content-Type'] = 'application/json'
  if (yonetici && yoneticiAnahtari.al()) headers['X-Yonetici-Anahtari'] = yoneticiAnahtari.al()
  const yanit = await fetch(TABAN + yol, {
    method,
    headers,
    body: govde ? JSON.stringify(govde) : undefined,
  })
  if (!yanit.ok) {
    let mesaj = `${yanit.status} ${yanit.statusText}`
    try {
      const j = await yanit.json()
      if (j.detail) mesaj = typeof j.detail === 'string' ? j.detail : JSON.stringify(j.detail)
    } catch (e) { /* gövde JSON değil */ }
    const hata = new Error(mesaj)
    hata.durum = yanit.status  // arayüz bilinen durumlara kendi dilinde ileti gösterebilsin
    throw hata
  }
  return yanit
}

const json = (yol, secenek) => istek(yol, secenek).then((r) => r.json())
const post = (yol, govde) => json(yol, { method: 'POST', govde })

export const api = {
  saglik: () => json('/saglik'),
  bilgi: () => json('/bilgi'),
  yollar: () => json('/yollar'),
  mahalleler: () => json('/mahalleler'),
  senaryo: (kapali, saat) => post('/senaryo', { kapali, saat }),
  yolAra: (ad) => post('/yol-ara', { ad }),
  enYakinYol: (lat, lon) => post('/en-yakin-yol', { lat, lon }),
  kesisenYollar: (ad) => post('/kesisen-yollar', { ad }),
  yolBolumu: (ad, bas, bit) => post('/yol-bolumu', { ad, bas, bit }),
  yolBolumuNokta: (bas, bit) => post('/yol-bolumu-nokta', { bas, bit }),
  alanKapat: (lat, lon, yaricapM) => post('/alan-kapat', { lat, lon, yaricap_m: yaricapM }),
  tahliye: (lat, lon, kapali, saat) => post('/tahliye', { lat, lon, kapali, saat }),
  saatlik: (kapali, saat) => post('/saatlik', { kapali, saat }),
  kritik: (adet) => json(`/kritik-yollar?adet=${adet}`),
  simulasyon: (oranlar, tekrar, saat) => post('/simulasyon', { oranlar, tekrar, saat }),
  toplanma: (kapali, saat) => post('/planlama/toplanma-kapasitesi', { kapali, saat }),
  yataklar: () => json('/planlama/hastane-yataklari'),
  yataklariKaydet: (satirlar) => json('/planlama/hastane-yataklari', { method: 'PUT', govde: satirlar }),
  hastane: (g) => post('/planlama/hastane-kapasitesi', g),
  riskler: () => json('/planlama/afet-riskleri'),
  afet: (g) => post('/planlama/afet', g),
  yerOneri: (g) => post('/planlama/yer-oneri', g),
  canliDurum: () => json('/canli-trafik'),
  canliYenile: () => post('/canli-trafik/yenile', {}),
  senaryolar: () => json('/senaryolar'),
  senaryoKaydet: (g) => post('/senaryolar', g),
  senaryoAc: (kimlik) => json(`/senaryolar/${encodeURIComponent(kimlik)}`),
  senaryoSil: (kimlik) => json(`/senaryolar/${encodeURIComponent(kimlik)}`, { method: 'DELETE' }),
  toplanmaAlanlari: () => json('/planlama/toplanma-alanlari'),
  toplanmaAlanlariKaydet: (satirlar) => json('/planlama/toplanma-alanlari', { method: 'PUT', govde: satirlar }),
  rapor: async (govde) => (await istek('/rapor', { method: 'POST', govde })).blob(),
  // yeni analizler
  kirilgan: (kapali, saat) => post('/planlama/kirilgan-gruplar', { kapali, saat }),
  hastaneBagimlilik: (kapali, saat) => post('/hastane-bagimlilik', { kapali, saat }),
  hastaneErisim: (hastane, kapali, saat, adet = 5) => post('/hastane-erisim-yollari', { hastane, kapali, saat, adet }),
  yoneticiOzeti: (kapali, saat) => post('/yonetici-ozeti', { kapali, saat }),
  // vatandaş
  vatandasRota: (lat, lon, profil) => post('/vatandas/rota', { lat, lon, profil }),
  vatandasPaket: () => json('/vatandas/paket'),
  bildirimGonder: (g) => post('/bildirimler', g),
  onayliKapali: () => json('/bildirimler/onayli-kapali'),
  // bildirim yönetimi (yönetici)
  bildirimler: (durum) => json(`/bildirimler${durum ? `?durum=${durum}` : ''}`, { yonetici: true }),
  bildirimDurum: (kimlik, durum, kararNotu = '') => json(`/bildirimler/${encodeURIComponent(kimlik)}/durum`,
    { method: 'PUT', govde: { durum, karar_notu: kararNotu }, yonetici: true }),
  bildirimSil: (kimlik) => json(`/bildirimler/${encodeURIComponent(kimlik)}`, { method: 'DELETE', yonetici: true }),
  bildirimFoto: async (kimlik) => (await istek(`/bildirimler/${encodeURIComponent(kimlik)}/foto`, { yonetici: true })).blob(),
  // pilot: kullanıcı anketi, ölçümler, saha yönetimi
  geriBildirimGonder: (g) => post('/geri-bildirim', g),
  geriBildirimler: () => json('/geri-bildirim', { yonetici: true }),
  geriBildirimSil: (kimlik) => json(`/geri-bildirim/${encodeURIComponent(kimlik)}`, { method: 'DELETE', yonetici: true }),
  pilotOlcumleri: () => json('/pilot-olcumleri', { yonetici: true }),
  pilotSifirla: () => json('/pilot-olcumleri', { method: 'DELETE', yonetici: true }),
  toplanmaDurum: () => json('/toplanma-durum'),
  toplanmaDurumYaz: (dugum, durum, not = '') => json(`/toplanma-durum/${dugum}`, { method: 'PUT', govde: { durum, not }, yonetici: true }),
  duyurular: (hepsi = false) => json(`/duyurular${hepsi ? '?hepsi=true' : ''}`),
  duyuruEkle: (g) => json('/duyurular', { method: 'POST', govde: g, yonetici: true }),
  duyuruSil: (kimlik) => json(`/duyurular/${encodeURIComponent(kimlik)}`, { method: 'DELETE', yonetici: true }),
  // telefona anlık uyarı ve tatbikat
  uyariAnahtari: () => json('/anlik-uyari/anahtar'),
  abonelik: (abonelik, dil) => post('/anlik-uyari/abonelik', { abonelik, dil }),
  abonelikSil: (endpoint) => post('/anlik-uyari/abonelik-sil', { endpoint }),
  tatbikat: () => json('/tatbikat'),
  tatbikatBaslat: (g) => json('/tatbikat/baslat', { method: 'POST', govde: g, yonetici: true }),
  tatbikatBitir: () => json('/tatbikat/bitir', { method: 'POST', yonetici: true }),
  // saha: toplanma alanı ihtiyaçları ve arama-kurtarma (görevli ya da yönetici anahtarı)
  ihtiyacTablosu: () => json('/ihtiyac', { yonetici: true }),
  ihtiyacBildir: (dugum, g) => json(`/ihtiyac/${dugum}`, { method: 'POST', govde: g, yonetici: true }),
  aramaKurtarma: (durum) => json(`/arama-kurtarma${durum ? `?durum=${durum}` : ''}`, { yonetici: true }),
  aramaKurtarmaGuncelle: (kimlik, g) => json(`/arama-kurtarma/${encodeURIComponent(kimlik)}`,
    { method: 'PUT', govde: g, yonetici: true }),
}

// Arayüzün ana sayfasına göre vatandaş sayfasının adresi (QR ve bağlantı için)
export const vatandasAdresi = () => new URL('vatandas/', window.location.origin + import.meta.env.BASE_URL).href
export const gorevliAdresi = () => new URL('gorevli/', window.location.origin + import.meta.env.BASE_URL).href

// Adres arama: OpenStreetMap Nominatim (yalnızca ilçe kutusu içinde, en fazla 5 sonuç)
export async function adresAra(metin, merkez) {
  const [lat, lon] = merkez
  const kutu = [lon - 0.06, lat + 0.05, lon + 0.06, lat - 0.05].join(',')
  const url = 'https://nominatim.openstreetmap.org/search?' + new URLSearchParams({
    q: metin, format: 'json', limit: '5', viewbox: kutu, bounded: '1', 'accept-language': 'tr',
  })
  const r = await fetch(url)
  if (!r.ok) throw new Error('Adres araması şu an yapılamıyor.')
  return (await r.json()).map((x) => ({ ad: x.display_name, lat: Number(x.lat), lng: Number(x.lon) }))
}
