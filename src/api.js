// Backend ile konuşan tek dosya. VITE_API_URL boşsa aynı adres (/api) kullanılır.
const TABAN = (import.meta.env.VITE_API_URL || '') + '/api'

async function istek(yol, { method = 'GET', govde } = {}) {
  const yanit = await fetch(TABAN + yol, {
    method,
    headers: govde ? { 'Content-Type': 'application/json' } : undefined,
    body: govde ? JSON.stringify(govde) : undefined,
  })
  if (!yanit.ok) {
    let mesaj = `${yanit.status} ${yanit.statusText}`
    try {
      const j = await yanit.json()
      if (j.detail) mesaj = typeof j.detail === 'string' ? j.detail : JSON.stringify(j.detail)
    } catch (e) { /* gövde JSON değil */ }
    throw new Error(mesaj)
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
  tahliye: (lat, lon, kapali, saat) => post('/tahliye', { lat, lon, kapali, saat }),
  saatlik: (kapali, saat) => post('/saatlik', { kapali, saat }),
  kritik: (adet) => json(`/kritik-yollar?adet=${adet}`),
  simulasyon: (oranlar, tekrar, saat) => post('/simulasyon', { oranlar, tekrar, saat }),
  toplanma: (kapali, saat) => post('/afad/toplanma-kapasitesi', { kapali, saat }),
  senaryolar: () => json('/senaryolar'),
  senaryoKaydet: (g) => post('/senaryolar', g),
  senaryoAc: (kimlik) => json(`/senaryolar/${encodeURIComponent(kimlik)}`),
  senaryoSil: (kimlik) => json(`/senaryolar/${encodeURIComponent(kimlik)}`, { method: 'DELETE' }),
  toplanmaAlanlari: () => json('/afad/toplanma-alanlari'),
  toplanmaAlanlariKaydet: (satirlar) => json('/afad/toplanma-alanlari', { method: 'PUT', govde: satirlar }),
  yataklar: () => json('/afad/hastane-yataklari'),
  yataklariKaydet: (satirlar) => json('/afad/hastane-yataklari', { method: 'PUT', govde: satirlar }),
  hastane: (g) => post('/afad/hastane-kapasitesi', g),
  riskler: () => json('/afad/afet-riskleri'),
  afet: (g) => post('/afad/afet', g),
  yerOneri: (g) => post('/afad/yer-oneri', g),
  rapor: async (govde) => (await istek('/rapor', { method: 'POST', govde })).blob(),
}
