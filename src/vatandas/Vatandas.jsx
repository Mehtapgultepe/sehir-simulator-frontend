import { useCallback, useEffect, useMemo, useState } from 'react'
import L from 'leaflet'
import {
  CircleMarker, GeoJSON, MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap, useMapEvents,
} from 'react-leaflet'
import { adresAra, api } from '../api'
import { mesafe, sayi } from '../bicim'
import AfetBilgisi from './AfetBilgisi'
import Anket from './Anket'
import BildirimFormu from './BildirimFormu'
import Gizlilik from './Gizlilik'
import Tarif from './Tarif'
import { anket, kuyruk, paket as paketDepo, profil as profilDepo, sonRota } from './depo'

const PROFILLER = [
  { id: 'standart', ad: 'Standart', simge: '🚶' },
  { id: 'yasli', ad: 'Yaşlı / yavaş', simge: '🧓' },
  { id: 'tekerlekli', ad: 'Tekerlekli sandalye', simge: '♿' },
]
const hastaneIkon = L.divIcon({ className: 'v-ikon v-hastane', html: '+', iconSize: [16, 16] })
const hedefHastaneIkon = L.divIcon({ className: 'v-ikon v-hastane v-hastane-hedef', html: '+', iconSize: [28, 28] })
const benIkon = L.divIcon({ className: 'v-ikon v-ben', html: '', iconSize: [20, 20] })
const bildirimIkon = L.divIcon({ className: 'v-ikon v-bildirim', html: '!', iconSize: [24, 24] })
// Toplanma alanı durumu (yetkililer işaretler): dolu ya da kapalı alanlar rotaya alınmaz
const ALAN_RENGI = { acik: '#15803d', dolu: '#b45309', kapali: '#6b7280' }
const ALAN_DURUMU = { dolu: 'dolu', kapali: 'kapalı' }
const PAKET_YENILEME_MS = 60000
const tarih = (iso) => new Date(iso).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

function Tiklama({ onTik }) {
  useMapEvents({ click: (e) => onTik(e.latlng) })
  return null
}

// Rota gelince haritayı rotaya sığdırır
function Sigdir({ koordinatlar }) {
  const map = useMap()
  useEffect(() => {
    if (koordinatlar?.length > 1) map.fitBounds(L.latLngBounds(koordinatlar), { padding: [40, 40], maxZoom: 17 })
  }, [koordinatlar, map])
  return null
}

export default function Vatandas() {
  const [paket, setPaket] = useState(null)
  const [paketHatasi, setPaketHatasi] = useState(null)
  const [cevrimici, setCevrimici] = useState(navigator.onLine)
  const [profil, setProfil] = useState(profilDepo.al())
  const [nokta, setNokta] = useState(null)
  const [sonuc, setSonuc] = useState(null)
  const [eskiZaman, setEskiZaman] = useState(null) // çevrimdışı gösterilen son rotanın tarihi
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState(null)
  const [mesaj, setMesaj] = useState(null)
  const [mod, setMod] = useState('rota') // 'rota' | 'bildir'
  const [bildirimNokta, setBildirimNokta] = useState(null)
  const [form, setForm] = useState(false)
  const [bilgi, setBilgi] = useState(false)
  const [adres, setAdres] = useState('')
  const [adresSonuc, setAdresSonuc] = useState(null)
  const [kurulum, setKurulum] = useState(null)
  const [bekleyen, setBekleyen] = useState(kuyruk.liste().length)
  const [anketAcik, setAnketAcik] = useState(false)
  const [anketYapildi, setAnketYapildi] = useState(anket.yapildi())
  const [gizlilik, setGizlilik] = useState(false)

  // ---------------------------------------------------------------- paket ve bağlantı
  const paketYukle = useCallback(() => {
    api.vatandasPaket()
      .then((p) => { setPaket(p); paketDepo.koy(p); setPaketHatasi(null) })
      .catch((e) => {
        const kayitli = paketDepo.al()
        if (kayitli) setPaket(kayitli)
        else setPaketHatasi(e.message)
      })
  }, [])
  useEffect(paketYukle, [paketYukle])

  // Çevrimiçiyken paket dakikada bir yenilenir: yeni duyurular, alan durumları ve kapalı yollar gelir
  useEffect(() => {
    if (!cevrimici) return undefined
    const z = setInterval(paketYukle, PAKET_YENILEME_MS)
    return () => clearInterval(z)
  }, [cevrimici, paketYukle])

  useEffect(() => {
    const kuyrukGonder = async () => {
      if (!kuyruk.liste().length) return
      const r = await kuyruk.gonder()
      setBekleyen(r.kalan)
      if (r.gonderilen) setMesaj(`İnternet geldi: bekleyen ${r.gonderilen} bildiriminiz gönderildi.`)
    }
    const acik = () => { setCevrimici(true); kuyrukGonder(); paketYukle() }
    const kapali = () => setCevrimici(false)
    window.addEventListener('online', acik)
    window.addEventListener('offline', kapali)
    const kur = (e) => { e.preventDefault(); setKurulum(e) }
    window.addEventListener('beforeinstallprompt', kur)
    if (navigator.onLine) kuyrukGonder()
    return () => {
      window.removeEventListener('online', acik)
      window.removeEventListener('offline', kapali)
      window.removeEventListener('beforeinstallprompt', kur)
    }
  }, [paketYukle])

  // ---------------------------------------------------------------- rota
  useEffect(() => {
    if (!nokta) return
    let iptal = false
    setYukleniyor(true); setHata(null)
    api.vatandasRota(nokta.lat, nokta.lng, profil)
      .then((s) => {
        if (iptal) return
        setSonuc(s); setEskiZaman(null)
        sonRota.koy({ sonuc: s, profil, nokta })
      })
      .catch((e) => {
        if (iptal) return
        const son = sonRota.al()
        if (e instanceof TypeError && son) {
          setSonuc(son.sonuc); setEskiZaman(son.zaman)
        } else {
          setHata(e instanceof TypeError ? 'İnternet bağlantısı yok ve kayıtlı bir rota bulunmuyor.' : e.message)
        }
      })
      .finally(() => { if (!iptal) setYukleniyor(false) })
    return () => { iptal = true }
  }, [nokta, profil])

  // İlk açılışta kayıtlı son rotayı göster (internet yoksa bile)
  useEffect(() => {
    const son = sonRota.al()
    if (son) { setSonuc(son.sonuc); setEskiZaman(son.zaman) }
  }, [])

  const profilSec = (p) => { setProfil(p); profilDepo.koy(p) }

  const konumumuKullan = (sonra) => {
    if (!navigator.geolocation) { setHata('Tarayıcınız konum bilgisini desteklemiyor; haritada bir noktaya dokunun.'); return }
    setHata(null); setMesaj('Konumunuz alınıyor…')
    navigator.geolocation.getCurrentPosition(
      (k) => { setMesaj(null); sonra({ lat: k.coords.latitude, lng: k.coords.longitude }) },
      (e) => {
        setMesaj(null)
        setHata(e.code === 1 ? 'Konum izni verilmedi. Haritada bulunduğunuz yere dokunabilirsiniz.'
          : 'Konum alınamadı. Haritada bulunduğunuz yere dokunun.')
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    )
  }

  const adresBul = async (e) => {
    e.preventDefault()
    if (adres.trim().length < 3 || !paket) return
    try { setAdresSonuc(await adresAra(adres, paket.merkez)) } catch (er) { setHata(er.message) }
  }

  const onTik = (ll) => {
    if (mod === 'bildir') { setBildirimNokta(ll); setForm(true) } else setNokta(ll)
  }

  const bildirBasla = () => {
    setMod('bildir'); setBildirimNokta(nokta); setForm(true)
  }
  const bildirimBitti = (sonucMesaji, kuyrukta) => {
    setForm(false); setMod('rota'); setBildirimNokta(null)
    setMesaj(sonucMesaji)
    if (kuyrukta) setBekleyen(kuyruk.liste().length)
  }

  const enIyi = sonuc?.rotalar?.[0]
  const kapaliYollar = paket?.kapali_yollar
  const kapaliSayisi = kapaliYollar?.features?.length || 0
  const rotaKoord = useMemo(() => enIyi?.koordinatlar, [enIyi])

  if (paketHatasi && !paket) {
    return (
      <div className="v-ortala">
        <h1>Güvenli Yol</h1>
        <p>Sunucuya ulaşılamadı ve bu cihazda kayıtlı bilgi yok.</p>
        <p className="v-not">{paketHatasi}</p>
        <button className="v-buton" onClick={paketYukle}>Tekrar dene</button>
        <p><a className="v-acil" href="tel:112">📞 Acil durumda 112'yi arayın</a></p>
      </div>
    )
  }
  if (!paket) return <div className="v-ortala"><p>Yükleniyor…</p></div>

  return (
    <div className="v-uygulama">
      <header className="v-ust">
        <div>
          <div className="v-marka">Güvenli Yol</div>
          <div className="v-alt">{paket.ilce.split(',')[0]} · Afette toplanma alanı rotası</div>
        </div>
        <span className={`v-hap ${cevrimici ? 'iyi' : 'kotu'}`} role="status">{cevrimici ? 'Çevrimiçi' : 'Çevrimdışı'}</span>
      </header>

      <main className="v-govde">
        <div className="v-harita">
          <MapContainer center={paket.merkez} zoom={14} className="v-harita-ic" preferCanvas>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" crossOrigin="anonymous"
              attribution="&copy; OpenStreetMap katkıcıları" />
            {kapaliYollar && kapaliSayisi > 0 && (
              <GeoJSON key={kapaliSayisi} data={kapaliYollar} interactive={false}
                style={{ color: '#b91c1c', weight: 6, opacity: 0.9, dashArray: '6 6' }} />
            )}
            {sonuc?.rotalar?.slice(1).map((r, i) => (
              <Polyline key={`a${i}`} positions={r.koordinatlar} pathOptions={{ color: '#475569', weight: 5, opacity: 0.7, dashArray: '8 8' }}>
                <Tooltip sticky>{i + 1}. alternatif: {r.dakika} dk → {r.hedef}</Tooltip>
              </Polyline>
            ))}
            {enIyi && <Polyline positions={enIyi.koordinatlar} pathOptions={{ color: '#15803d', weight: 8, opacity: 0.95 }} />}
            {paket.toplanma.map((t, i) => (
              <CircleMarker key={`t${i}`} center={t.konum} radius={9}
                pathOptions={{ color: '#fff', weight: 2, fillColor: ALAN_RENGI[t.durum] || ALAN_RENGI.acik, fillOpacity: 1 }}>
                <Tooltip>{t.ad}{t.kapasite_kisi ? ` · ≈${sayi(t.kapasite_kisi)} kişi` : ''}
                  {ALAN_DURUMU[t.durum] ? ` · şu an ${ALAN_DURUMU[t.durum]}` : ''}</Tooltip>
              </CircleMarker>
            ))}
            {paket.hastaneler.map((h, i) => (
              <Marker key={`h${i}`} position={h.konum} zIndexOffset={sonuc?.hastane?.ad === h.ad ? 500 : -500}
                icon={sonuc?.hastane?.ad === h.ad ? hedefHastaneIkon : hastaneIkon}><Tooltip>{h.ad}</Tooltip></Marker>
            ))}
            {sonuc?.baslangic && <Marker position={sonuc.baslangic} icon={benIkon}><Tooltip>Başlangıç</Tooltip></Marker>}
            {bildirimNokta && <Marker position={bildirimNokta} icon={bildirimIkon} />}
            <Sigdir koordinatlar={rotaKoord} />
            <Tiklama onTik={onTik} />
          </MapContainer>
          {mod === 'bildir' && !form && (
            <div className="v-ipucu" role="status">Kapalı yolun üzerine dokunun
              <button className="v-kucuk" onClick={() => { setMod('rota'); setBildirimNokta(null) }}>Vazgeç</button>
            </div>
          )}
        </div>

        <section className="v-panel" aria-live="polite">
          {paket.duyurular?.map((d) => (
            <div key={d.id} className={`v-duyuru ${d.seviye}`} role={d.seviye === 'acil' ? 'alert' : 'status'}>
              <span className="v-duyuru-etiket">{d.seviye === 'acil' ? 'ACİL' : d.seviye === 'uyari' ? 'Uyarı' : 'Duyuru'}</span>
              <span>{d.metin}</span>
              <span className="v-duyuru-zaman">{tarih(d.olusturma)}</span>
            </div>
          ))}
          {!cevrimici && <p className="v-mesaj uyari">İnternet yok. Kayıtlı son rota ve harita gösteriliyor; bildirimleriniz internet gelince gönderilir.</p>}
          {bekleyen > 0 && <p className="v-mesaj bilgi">Gönderilmeyi bekleyen {bekleyen} bildirim var.</p>}
          {mesaj && <p className="v-mesaj basari">{mesaj}</p>}
          {hata && <p className="v-mesaj hata">{hata}</p>}

          <div className="v-profiller" role="group" aria-label="Yürüme durumu">
            {PROFILLER.map((p) => (
              <button key={p.id} aria-pressed={profil === p.id} className={profil === p.id ? 'secili' : ''} onClick={() => profilSec(p.id)}>
                <span aria-hidden="true">{p.simge}</span> {p.ad}
              </button>
            ))}
          </div>

          <div className="v-satir">
            <button className="v-buton" onClick={() => konumumuKullan(setNokta)}>📍 Konumumu kullan</button>
          </div>
          <form className="v-adres" onSubmit={adresBul}>
            <input value={adres} onChange={(e) => setAdres(e.target.value)} placeholder="Ya da adres yazın (cadde, sokak)" aria-label="Adres" />
            <button type="submit" className="v-buton ikincil" disabled={!cevrimici}>Ara</button>
          </form>
          {adresSonuc && (
            <ul className="v-liste">
              {adresSonuc.length === 0 && <li className="v-not">Adres bulunamadı.</li>}
              {adresSonuc.map((a, i) => (
                <li key={i}><button className="v-baglanti" onClick={() => { setNokta({ lat: a.lat, lng: a.lng }); setAdresSonuc(null) }}>{a.ad}</button></li>
              ))}
            </ul>
          )}
          {!nokta && !sonuc && <p className="v-not">Ya da haritada bulunduğunuz yere dokunun.</p>}

          {yukleniyor && <p className="v-not">Rota hesaplanıyor…</p>}
          {sonuc && !yukleniyor && (
            <>
              {eskiZaman && <p className="v-mesaj uyari">{tarih(eskiZaman)} tarihinde kaydedilen rota gösteriliyor.</p>}
              {enIyi ? (
                <div className="v-kart v-hedef">
                  <div className="v-etiket">En yakın güvenli toplanma alanı</div>
                  <div className="v-buyuk">{enIyi.hedef}</div>
                  <div className="v-sure"><b>{sayi(enIyi.dakika)} dk</b> yürüyüş · {mesafe(enIyi.mesafe_m)}</div>
                  <div className="v-not">{sonuc.profil_ad} yürüyüşüyle (saatte {sayi(sonuc.hiz_kmh, 1)} km)
                    {enIyi.kapasite_kisi ? ` · alan ≈ ${sayi(enIyi.kapasite_kisi)} kişilik` : ''}</div>
                  {enIyi.merdiven && <div className="v-mesaj uyari">Bu rotada merdiven var.</div>}
                </div>
              ) : null}
              {enIyi && <Tarif adimlar={enIyi.tarif} hedef={enIyi.hedef} />}
              {sonuc.rotalar?.length > 1 && (
                <details className="v-kart">
                  <summary>Yol kapalıysa: {sonuc.rotalar.length - 1} yedek rota</summary>
                  <ol className="v-liste">
                    {sonuc.rotalar.slice(1).map((r, i) => (
                      <li key={i}><b>{r.hedef}</b> · {sayi(r.dakika)} dk · {mesafe(r.mesafe_m)}{r.merdiven ? ' · merdivenli' : ''}</li>
                    ))}
                  </ol>
                </details>
              )}
              {sonuc.hastane && (
                <div className="v-kart">
                  <div className="v-etiket">Ulaşılabilen en yakın hastane</div>
                  <div><b>{sonuc.hastane.ad}</b> · araçla ≈ {sayi(sonuc.hastane.dakika)} dk</div>
                </div>
              )}
              {sonuc.uyarilar?.map((u, i) => <p key={i} className="v-mesaj uyari">{u}</p>)}
              {sonuc.kapali_parca_sayisi > 0 && (
                <p className="v-not">Yetkililerin doğruladığı kapalı yollar (kırmızı kesikli) hesaba katıldı.</p>
              )}
              {enIyi && !eskiZaman && !anketYapildi && (
                <div className="v-kart v-anket-davet">
                  <div>Bu sayfa işinize yaradı mı? <b>30 saniyelik</b> anketle bize söyleyin.</div>
                  <button className="v-buton ikincil" onClick={() => setAnketAcik(true)}>Ankete katıl</button>
                </div>
              )}
            </>
          )}

          <div className="v-eylemler">
            <button className="v-buton uyari" onClick={bildirBasla}>⚠ Yol kapalı bildir</button>
            <button className="v-buton ikincil" onClick={() => setBilgi(true)}>ℹ Afette ne yapmalıyım?</button>
            <a className="v-buton acil" href="tel:112">📞 112</a>
            {kurulum && <button className="v-buton ikincil" onClick={() => { kurulum.prompt(); setKurulum(null) }}>📲 Telefona ekle</button>}
          </div>
          <p className="v-not v-kucuk-yazi">Rota bir öneridir; yetkililerin ve görevlilerin yönlendirmesine uyun.
            Veriler: OpenStreetMap, belediye açık verileri · Güncelleme: {tarih(paket.guncelleme)}</p>
          <p className="v-alt-baglantilar">
            <button className="v-baglanti" onClick={() => setGizlilik(true)}>Gizlilik ve kişisel veriler (KVKK)</button>
            {!anketYapildi && <button className="v-baglanti" onClick={() => setAnketAcik(true)}>Görüşünüzü bildirin</button>}
          </p>
        </section>
      </main>

      {form && (
        <BildirimFormu
          nokta={bildirimNokta} turler={paket.bildirim_turleri} cevrimici={cevrimici}
          onKonum={() => konumumuKullan((ll) => setBildirimNokta(ll))}
          onHaritadan={() => setForm(false)}
          onBitti={bildirimBitti}
          onKapat={() => { setForm(false); setMod('rota'); setBildirimNokta(null) }}
        />
      )}
      {bilgi && <AfetBilgisi onKapat={() => setBilgi(false)} />}
      {anketAcik && (
        <Anket sorular={paket.anket_sorulari || {}} profil={profil} rotaGosterildi={!!enIyi} cevrimici={cevrimici}
          onKapat={() => { setAnketAcik(false); setAnketYapildi(anket.yapildi()) }} />
      )}
      {gizlilik && (
        <Gizlilik iletisim={paket.kvkk_iletisim} istemciSn={paket.veri_saklama?.bildirim_istemci_sn}
          onKapat={() => setGizlilik(false)} />
      )}
    </div>
  )
}
