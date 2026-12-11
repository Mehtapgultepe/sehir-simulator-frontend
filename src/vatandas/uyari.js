// Telefona anlık uyarı (Web Push): acil duyurular sayfa kapalıyken de bildirim olarak gelir.
import { api } from '../api'

export const uyariDestekli = () =>
  'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && window.isSecureContext

// iPhone/iPad'de uyarı yalnız ana ekrana eklenmiş sayfada çalışır
export const iosKurulumGerekli = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) && !window.matchMedia('(display-mode: standalone)').matches

function anahtarBaytlari(b64) {
  const dolgu = '='.repeat((4 - (b64.length % 4)) % 4)
  const ham = atob((b64 + dolgu).replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(ham, (c) => c.charCodeAt(0))
}

const kayit = () => navigator.serviceWorker.getRegistration('/vatandas/')

export async function uyariDurumu() {
  if (!uyariDestekli()) return false
  const r = await kayit()
  return !!(r && (await r.pushManager.getSubscription()))
}

// Hata kodları: 'izin' (kullanıcı izin vermedi), 'sunucu' (sunucuda kurulu değil), 'ag' (diğer)
export async function uyariAc(dil) {
  const { acik, anahtar } = await api.uyariAnahtari().catch(() => { throw Object.assign(new Error('ag'), { kod: 'ag' }) })
  if (!acik) throw Object.assign(new Error('sunucu'), { kod: 'sunucu' })
  if ((await Notification.requestPermission()) !== 'granted') throw Object.assign(new Error('izin'), { kod: 'izin' })
  try {
    const r = await navigator.serviceWorker.ready
    const ab = (await r.pushManager.getSubscription())
      || (await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: anahtarBaytlari(anahtar) }))
    await api.abonelik(ab.toJSON(), dil)
  } catch (e) {
    throw Object.assign(new Error(e.message), { kod: 'ag' })
  }
}

// Dil değişince sunucudaki abonelik yeni dille güncellenir (uyarı başlığı o dilde gelir)
export async function uyariDiliniGuncelle(dil) {
  const r = await kayit()
  const ab = r && (await r.pushManager.getSubscription())
  if (ab) await api.abonelik(ab.toJSON(), dil).catch(() => {})
}

export async function uyariKapat() {
  const r = uyariDestekli() ? await kayit() : null
  const ab = r && (await r.pushManager.getSubscription())
  if (!ab) return
  await api.abonelikSil(ab.endpoint).catch(() => {})
  await ab.unsubscribe().catch(() => {})
}
