import { useCallback, useEffect, useMemo, useState } from 'react'
import L from 'leaflet'
import {
  CircleMarker, GeoJSON, MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap, useMapEvents,
} from 'react-leaflet'
import { adresAra, api } from '../api'
import AfetBilgisi from './AfetBilgisi'
import Anket from './Anket'
import BildirimFormu from './BildirimFormu'
import Gizlilik from './Gizlilik'
import Tarif from './Tarif'
import { anket, gorunum as gorunumDepo, kuyruk, paket as paketDepo, profil as profilDepo, sonRota } from './depo'
import { DILLER, DilBaglami, cevirmen, dilBul, dilKaydet } from './dil'
import { iosKurulumGerekli, uyariAc, uyariDestekli, uyariDiliniGuncelle, uyariDurumu, uyariKapat } from './uyari'

const PROFILLER = [
  { id: 'standart', simge: '🚶' },
  { id: 'yasli', simge: '🧓' },
  { id: 'tekerlekli', simge: '♿' },
]
const hastaneIkon = L.divIcon({ className: 'v-ikon v-hastane', html: '+', iconSize: [16, 16] })
const hedefHastaneIkon = L.divIcon({ className: 'v-ikon v-hastane v-hastane-hedef', html: '+', iconSize: [28, 28] })
const benIkon = L.divIcon({ className: 'v-ikon v-ben', html: '', iconSize: [20, 20] })
const bildirimIkon = L.divIcon({ className: 'v-ikon v-bildirim', html: '!', iconSize: [24, 24] })
// Toplanma alanı durumu (yetkililer işaretler): dolu ya da kapalı alanlar rotaya alınmaz
const ALAN_RENGI = { acik: '#15803d', dolu: '#b45309', kapali: '#6b7280' }
const PAKET_YENILEME_MS = 60000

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
  const [dil, setDil] = useState(dilBul)
  const t = useMemo(() => cevirmen(dil), [dil])
  const [gorunum, setGorunum] = useState(gorunumDepo.al)
  const [ayarlar, setAyarlar] = useState(false)
  const [uyariAcik, setUyariAcik] = useState(false)
  const [uyariBekle, setUyariBekle] = useState(false)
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

  // ---------------------------------------------------------------- dil, görünüm, uyarı
  useEffect(() => {
    document.documentElement.lang = dil
    document.documentElement.dir = DILLER[dil].yon
    document.title = `${t('marka')} · ${t('altBaslik', { ilce: '' }).replace(/^ · /, '')}`
  }, [dil, t])
  const dilSec = (d) => { setDil(d); dilKaydet(d); if (uyariAcik) uyariDiliniGuncelle(d) }
  const gorunumDegistir = (k) => { const g = { ...gorunum, [k]: !gorunum[k] }; setGorunum(g); gorunumDepo.koy(g) }
  useEffect(() => { uyariDurumu().then(setUyariAcik).catch(() => {}) }, [])
  const uyariDegistir = async () => {
    setUyariBekle(true); setHata(null); setMesaj(null)
    try {
      if (uyariAcik) { await uyariKapat(); setUyariAcik(false); setMesaj(t('uyariKapandi')) } else {
        await uyariAc(dil); setUyariAcik(true); setMesaj(t('uyariAcildi'))
      }
    } catch (e) {
      setHata(t({ izin: 'uyariIzinYok', sunucu: 'uyariSunucuKapali' }[e.kod] || 'uyariHata'))
    } finally { setUyariBekle(false) }
  }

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
      if (r.gonderilen) setMesaj(t('internetGeldi', { n: r.gonderilen }))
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
  }, [paketYukle, t])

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
          setHata(e instanceof TypeError ? t('internetYokRotaYok') : e.durum === 400 ? t('konumDisarida') : e.message)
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
    if (!navigator.geolocation) { setHata(t('konumDesteklenmiyor')); return }
    setHata(null); setMesaj(t('konumAliniyor'))
    navigator.geolocation.getCurrentPosition(
      (k) => { setMesaj(null); sonra({ lat: k.coords.latitude, lng: k.coords.longitude }) },
      (e) => {
        setMesaj(null)
        setHata(t(e.code === 1 ? 'konumIzinYok' : 'konumAlinamadi'))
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
    setMesaj(t(sonucMesaji))
    if (kuyrukta) setBekleyen(kuyruk.liste().length)
  }

  const enIyi = sonuc?.rotalar?.[0]
  const kapaliYollar = paket?.kapali_yollar
  const kapaliSayisi = kapaliYollar?.features?.length || 0
  const rotaKoord = useMemo(() => enIyi?.koordinatlar, [enIyi])

  const sinif = `v-uygulama${gorunum.buyuk ? ' v-buyuk-yazi' : ''}${gorunum.kontrast ? ' v-kontrast' : ''}`

  if (paketHatasi && !paket) {
    return (
      <DilBaglami.Provider value={t}>
        <div className="v-ortala">
          <h1>{t('marka')}</h1>
          <p>{t('sunucuYok')}</p>
          <p className="v-not" lang="tr">{paketHatasi}</p>
          <button className="v-buton" onClick={paketYukle}>{t('tekrarDene')}</button>
          <p><a className="v-acil" href="tel:112">{t('acil112')}</a></p>
        </div>
      </DilBaglami.Provider>
    )
  }
  if (!paket) return <div className="v-ortala"><p>{t('yukleniyor')}</p></div>

  const uyariGoster = paket.anlik_uyari && uyariDestekli()
  return (
    <DilBaglami.Provider value={t}>
    <div className={sinif}>
      <header className="v-ust">
        <div>
          <div className="v-marka">{t('marka')}</div>
          <div className="v-alt">{t('altBaslik', { ilce: paket.ilce.split(',')[0] })}</div>
        </div>
        <div className="v-ust-sag">
          {paket.tatbikat && <span className="v-hap tatbikat" title={t('tatbikatAciklama')}>{t('tatbikat')}</span>}
          <span className={`v-hap ${cevrimici ? 'iyi' : 'kotu'}`} role="status">{cevrimici ? t('cevrimici') : t('cevrimdisi')}</span>
          <select className="v-dil" value={dil} onChange={(e) => dilSec(e.target.value)} aria-label={t('dilSec')}>
            {Object.entries(DILLER).map(([k, d]) => <option key={k} value={k} lang={k}>{d.ad}</option>)}
          </select>
          <button className="v-ayar" aria-expanded={ayarlar} aria-label={t('gorunum')} onClick={() => setAyarlar(!ayarlar)}>Aa</button>
        </div>
      </header>
      {ayarlar && (
        <div className="v-ayarlar" role="group" aria-label={t('gorunum')}>
          <button aria-pressed={!!gorunum.buyuk} className={gorunum.buyuk ? 'secili' : ''} onClick={() => gorunumDegistir('buyuk')}>{t('buyukYazi')}</button>
          <button aria-pressed={!!gorunum.kontrast} className={gorunum.kontrast ? 'secili' : ''} onClick={() => gorunumDegistir('kontrast')}>{t('yuksekKontrast')}</button>
        </div>
      )}

      <main className="v-govde">
        <div className="v-harita">
          <MapContainer center={paket.merkez} zoom={14} className="v-harita-ic" preferCanvas>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" crossOrigin="anonymous"
              attribution="&copy; OpenStreetMap" />
            {kapaliYollar && kapaliSayisi > 0 && (
              <GeoJSON key={kapaliSayisi} data={kapaliYollar} interactive={false}
                style={{ color: '#b91c1c', weight: 6, opacity: 0.9, dashArray: '6 6' }} />
            )}
            {sonuc?.rotalar?.slice(1).map((r, i) => (
              <Polyline key={`a${i}`} positions={r.koordinatlar} pathOptions={{ color: '#475569', weight: 5, opacity: 0.7, dashArray: '8 8' }}>
                <Tooltip sticky>{t('alternatif', { i: i + 1, dk: t.sayi(r.dakika, 1), hedef: r.hedef })}</Tooltip>
              </Polyline>
            ))}
            {enIyi && <Polyline positions={enIyi.koordinatlar} pathOptions={{ color: '#15803d', weight: 8, opacity: 0.95 }} />}
            {paket.toplanma.map((a, i) => (
              <CircleMarker key={`t${i}`} center={a.konum} radius={9}
                pathOptions={{ color: '#fff', weight: 2, fillColor: ALAN_RENGI[a.durum] || ALAN_RENGI.acik, fillOpacity: 1 }}>
                <Tooltip>{a.ad}{a.kapasite_kisi ? ` · ${t('kisiYaklasik', { n: t.sayi(a.kapasite_kisi) })}` : ''}
                  {a.durum && a.durum !== 'acik' ? ` · ${t('suAn', { durum: t(`alan_${a.durum}`) })}` : ''}</Tooltip>
              </CircleMarker>
            ))}
            {paket.hastaneler.map((h, i) => (
              <Marker key={`h${i}`} position={h.konum} zIndexOffset={sonuc?.hastane?.ad === h.ad ? 500 : -500}
                icon={sonuc?.hastane?.ad === h.ad ? hedefHastaneIkon : hastaneIkon}><Tooltip>{h.ad}</Tooltip></Marker>
            ))}
            {sonuc?.baslangic && <Marker position={sonuc.baslangic} icon={benIkon}><Tooltip>{t('baslangic')}</Tooltip></Marker>}
            {bildirimNokta && <Marker position={bildirimNokta} icon={bildirimIkon} />}
            <Sigdir koordinatlar={rotaKoord} />
            <Tiklama onTik={onTik} />
          </MapContainer>
          {mod === 'bildir' && !form && (
            <div className="v-ipucu" role="status">{t('kapaliYolaDokun')}
              <button className="v-kucuk" onClick={() => { setMod('rota'); setBildirimNokta(null) }}>{t('vazgec')}</button>
            </div>
          )}
        </div>

        <section className="v-panel" aria-live="polite">
          {paket.tatbikat && <p className="v-mesaj uyari">{t('tatbikatAciklama')}</p>}
          {paket.duyurular?.map((d) => (
            <div key={d.id} className={`v-duyuru ${d.seviye}`} role={d.seviye === 'acil' ? 'alert' : 'status'}>
              <span className="v-duyuru-etiket">{t(`duyuru_${d.seviye}`)}</span>
              <span lang="tr" dir="auto">{d.metin}</span>
              <span className="v-duyuru-zaman">{t.tarih(d.olusturma)}</span>
            </div>
          ))}
          {dil !== 'tr' && paket.duyurular?.length > 0 && <p className="v-not v-kucuk-yazi">{t('duyuruDili')}</p>}
          {!cevrimici && <p className="v-mesaj uyari">{t('internetYok')}</p>}
          {bekleyen > 0 && <p className="v-mesaj bilgi">{t('bekleyenBildirim', { n: bekleyen })}</p>}
          {mesaj && <p className="v-mesaj basari">{mesaj}</p>}
          {hata && <p className="v-mesaj hata">{hata}</p>}

          <div className="v-profiller" role="group" aria-label={t('yurumeDurumu')}>
            {PROFILLER.map((p) => (
              <button key={p.id} aria-pressed={profil === p.id} className={profil === p.id ? 'secili' : ''} onClick={() => profilSec(p.id)}>
                <span aria-hidden="true">{p.simge}</span> {t(`profil_${p.id}`)}
              </button>
            ))}
          </div>

          <div className="v-satir">
            <button className="v-buton" onClick={() => konumumuKullan(setNokta)}>{t('konumumuKullan')}</button>
          </div>
          <form className="v-adres" onSubmit={adresBul}>
            <input value={adres} onChange={(e) => setAdres(e.target.value)} placeholder={t('adresYer')} aria-label={t('adres')} />
            <button type="submit" className="v-buton ikincil" disabled={!cevrimici}>{t('ara')}</button>
          </form>
          {adresSonuc && (
            <ul className="v-liste">
              {adresSonuc.length === 0 && <li className="v-not">{t('adresBulunamadi')}</li>}
              {adresSonuc.map((a, i) => (
                <li key={i}><button className="v-baglanti" onClick={() => { setNokta({ lat: a.lat, lng: a.lng }); setAdresSonuc(null) }}>{a.ad}</button></li>
              ))}
            </ul>
          )}
          {!nokta && !sonuc && <p className="v-not">{t('haritayaDokun')}</p>}

          {yukleniyor && <p className="v-not">{t('rotaHesaplaniyor')}</p>}
          {sonuc && !yukleniyor && (
            <>
              {eskiZaman && <p className="v-mesaj uyari">{t('eskiRota', { tarih: t.tarih(eskiZaman) })}</p>}
              {enIyi ? (
                <div className="v-kart v-hedef">
                  <div className="v-etiket">{t('enYakinAlan')}</div>
                  <div className="v-buyuk">{enIyi.hedef}</div>
                  <div className="v-sure"><b>{t('dkYuruyus', { dk: t.sayi(enIyi.dakika, 1) })}</b> {t('yuruyus')} · {t.mesafe(enIyi.mesafe_m)}</div>
                  <div className="v-not">{t('profilHizi', { profil: t(`profil_${sonuc.profil}`), kmh: t.sayi(sonuc.hiz_kmh, 1) })}
                    {enIyi.kapasite_kisi ? ` · ${t('alanKisilik', { n: t.sayi(enIyi.kapasite_kisi) })}` : ''}</div>
                  {enIyi.merdiven && <div className="v-mesaj uyari">{t('merdivenVar')}</div>}
                </div>
              ) : null}
              {enIyi && <Tarif adimlar={enIyi.tarif} hedef={enIyi.hedef} />}
              {sonuc.rotalar?.length > 1 && (
                <details className="v-kart">
                  <summary>{t('yedekRotalar', { n: sonuc.rotalar.length - 1 })}</summary>
                  <ol className="v-liste">
                    {sonuc.rotalar.slice(1).map((r, i) => (
                      <li key={i}><b>{r.hedef}</b> · {t('dkYuruyus', { dk: t.sayi(r.dakika, 1) })} · {t.mesafe(r.mesafe_m)}{r.merdiven ? ` · ${t('merdivenli')}` : ''}</li>
                    ))}
                  </ol>
                </details>
              )}
              {sonuc.hastane && (
                <div className="v-kart">
                  <div className="v-etiket">{t('hastaneBaslik')}</div>
                  <div><b>{sonuc.hastane.ad}</b> · {t('aracla', { dk: t.sayi(sonuc.hastane.dakika, 1) })}</div>
                </div>
              )}
              {(sonuc.uyari_kodlari
                ? sonuc.uyari_kodlari.map((u) => t(`uyari_${u.kod}`, u))
                : sonuc.uyarilar || []).map((u, i) => <p key={i} className="v-mesaj uyari">{u}</p>)}
              {sonuc.kapali_parca_sayisi > 0 && <p className="v-not">{t('kapaliHesaba')}</p>}
              {enIyi && !eskiZaman && !anketYapildi && (
                <div className="v-kart v-anket-davet">
                  <div>{t('anketDavet')}</div>
                  <button className="v-buton ikincil" onClick={() => setAnketAcik(true)}>{t('ankeKatil')}</button>
                </div>
              )}
            </>
          )}

          <div className="v-eylemler">
            <button className="v-buton uyari" onClick={bildirBasla}>{t('yolKapaliBildir')}</button>
            <button className="v-buton ikincil" onClick={() => setBilgi(true)}>{t('afetteNe')}</button>
            <a className="v-buton acil" href="tel:112">📞 112</a>
            {uyariGoster && (
              <button className={`v-buton ${uyariAcik ? 'ikincil' : 'ikincil v-uyari-ac'}`} onClick={uyariDegistir}
                disabled={uyariBekle || !cevrimici} aria-pressed={uyariAcik}>
                {uyariAcik ? `${t('uyariAcik')} · ${t('uyariKapat')}` : t('uyariAc')}
              </button>
            )}
            {kurulum && <button className="v-buton ikincil" onClick={() => { kurulum.prompt(); setKurulum(null) }}>{t('telefonaEkle')}</button>}
          </div>
          {uyariGoster && !uyariAcik && iosKurulumGerekli() && <p className="v-not v-kucuk-yazi">{t('uyariIos')}</p>}
          <p className="v-not v-kucuk-yazi">{t('rotaOneri')} {t('veriler', { tarih: t.tarih(paket.guncelleme) })}</p>
          <p className="v-alt-baglantilar">
            <button className="v-baglanti" onClick={() => setGizlilik(true)}>{t('gizlilikLink')}</button>
            {!anketYapildi && <button className="v-baglanti" onClick={() => setAnketAcik(true)}>{t('gorusBildir')}</button>}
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
          onKapat={() => setGizlilik(false)} onSilindi={() => setUyariAcik(false)} />
      )}
    </div>
    </DilBaglami.Provider>
  )
}
