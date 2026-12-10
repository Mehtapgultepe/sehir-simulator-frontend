// Sayı biçimleri ve renkler (Türkçe: 1.234,5)
export const sayi = (x, ondalik = 0) =>
  x === null || x === undefined || Number.isNaN(x)
    ? '—'
    : Number(x).toLocaleString('tr-TR', { minimumFractionDigits: ondalik, maximumFractionDigits: ondalik })

export const RENKLER = ['#1a9850', '#a6d96a', '#fdae61', '#d73027'] // yeşil → kırmızı
export const ERISIM_YOK = '#5e3c99'
export const ROTA_RENKLERI = ['#1b7837', '#762a83', '#e08214']

export function sureRengi(dk, araliklar = [5, 10, 15]) {
  if (dk === null || dk === undefined) return ERISIM_YOK
  for (let i = 0; i < araliklar.length; i++) if (dk < araliklar[i]) return RENKLER[i]
  return RENKLER[RENKLER.length - 1]
}

export function dolulukRengi(d) {
  if (d === null || d === undefined) return '#7f7f7f'
  if (d >= 100) return '#b2182b'
  if (d >= 80) return '#ef8a62'
  return '#1b7837'
}

// Tablolarda ve Excel'de gösterilmeyen iç alanlar
export const SIZLI = new Set(['dugum', 'konum', 'parcalar', 'osm'])

// 850 → "850 m", 1840 → "1,8 km"
export const mesafe = (m) => (m >= 1000 ? `${sayi(m / 1000, 1)} km` : `${Math.round(m)} m`)
