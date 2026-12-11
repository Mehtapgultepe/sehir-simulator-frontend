// Vatandaş sayfasının tarayıcıda sakladıkları: son rota, çevrimdışı paket, gönderilemeyen bildirimler.
// Kişisel veri saklanmaz; konum yalnız bu cihazda, son rotanın başlangıç noktası olarak durur.
import { api } from '../api'

const ANAHTARLAR = {
  rota: 'guvenli-yol-son-rota', paket: 'guvenli-yol-paket', kuyruk: 'guvenli-yol-bekleyen',
  profil: 'guvenli-yol-profil', anket: 'guvenli-yol-anket', gorunum: 'guvenli-yol-gorunum', dil: 'guvenli-yol-dil',
}

function oku(anahtar, varsayilan = null) {
  try { const x = localStorage.getItem(anahtar); return x ? JSON.parse(x) : varsayilan } catch (e) { return varsayilan }
}
function yaz(anahtar, deger) {
  try { localStorage.setItem(anahtar, JSON.stringify(deger)); return true } catch (e) { return false }
}

export const sonRota = { al: () => oku(ANAHTARLAR.rota), koy: (r) => yaz(ANAHTARLAR.rota, { ...r, zaman: new Date().toISOString() }) }
export const paket = { al: () => oku(ANAHTARLAR.paket), koy: (p) => yaz(ANAHTARLAR.paket, p) }
export const profil = { al: () => oku(ANAHTARLAR.profil, 'standart'), koy: (p) => yaz(ANAHTARLAR.profil, p) }
export const anket = { yapildi: () => oku(ANAHTARLAR.anket, false) === true, isaretle: () => yaz(ANAHTARLAR.anket, true) }
// Görünüm: büyük yazı ve yüksek kontrast. İlk açılışta telefonun "daha fazla kontrast" ayarı izlenir.
export const gorunum = {
  al: () => oku(ANAHTARLAR.gorunum, null)
    || { buyuk: false, kontrast: !!window.matchMedia?.('(prefers-contrast: more)').matches },
  koy: (g) => yaz(ANAHTARLAR.gorunum, g),
}

// "Bu cihazdaki verilerimi sil": tarayıcıda saklanan her şey ve çevrimdışı önbellek
export async function cihazdakiVerileriSil() {
  Object.values(ANAHTARLAR).forEach((a) => { try { localStorage.removeItem(a) } catch (e) { /* izin yok */ } })
  if ('caches' in window) {
    const adlar = await caches.keys()
    await Promise.all(adlar.filter((a) => a.startsWith('guvenli-yol')).map((a) => caches.delete(a)))
  }
}

// ---------------------------------------------------------------- bildirim kuyruğu (internet yokken)
export const kuyruk = {
  liste: () => oku(ANAHTARLAR.kuyruk, []),
  ekle: (b) => {
    const l = kuyruk.liste()
    // fotoğraf tarayıcı belleğini doldurmasın: kuyrukta en fazla 5 bildirim, sığmazsa fotoğrafsız sakla
    const yeni = [...l, { ...b, kuyruk_zamani: new Date().toISOString() }].slice(-5)
    return yaz(ANAHTARLAR.kuyruk, yeni) || yaz(ANAHTARLAR.kuyruk, yeni.map((x) => ({ ...x, foto: null })))
  },
  // Sırayla gönderir; ağ hatasında durur, sunucunun reddettiği bildirimi (ör. yol değil) atar
  gonder: async () => {
    let l = kuyruk.liste()
    let gonderilen = 0
    while (l.length) {
      const { kuyruk_zamani: _zaman, ...b } = l[0]
      try {
        await api.bildirimGonder({ ...b, kuyruktan: true })
        gonderilen += 1
      } catch (e) {
        if (e instanceof TypeError) break // ağ yok: sonra yeniden dene
      }
      l = l.slice(1)
      yaz(ANAHTARLAR.kuyruk, l)
    }
    return { gonderilen, kalan: l.length }
  },
}

// ---------------------------------------------------------------- fotoğrafı küçült (en uzun kenar 1280 px, JPEG)
export function fotoKucult(dosya, enUzun = 1280, kalite = 0.8) {
  return new Promise((coz, reddet) => {
    const okuyucu = new FileReader()
    okuyucu.onerror = () => reddet(new Error('Fotoğraf okunamadı.'))
    okuyucu.onload = () => {
      const img = new Image()
      img.onerror = () => reddet(new Error('Fotoğraf açılamadı.'))
      img.onload = () => {
        const o = Math.min(1, enUzun / Math.max(img.width, img.height))
        const c = document.createElement('canvas')
        c.width = Math.round(img.width * o); c.height = Math.round(img.height * o)
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
        coz(c.toDataURL('image/jpeg', kalite))
      }
      img.src = okuyucu.result
    }
    okuyucu.readAsDataURL(dosya)
  })
}
