import { useCallback, useEffect, useMemo, useState } from 'react'
import { api, yoneticiAnahtari } from '../api'

// Saha görevlisi sayfası (telefon): toplanma alanındaki kişi sayısı ve ihtiyaçlar, enkaz bildirimlerinde
// arama-kurtarma ekiplerinin durumu. Backend'de GOREVLI_ANAHTARI ya da YONETICI_ANAHTARI ile açılır.
const DUZEY = [['0', 'Yeterli'], ['1', 'Az'], ['2', 'Acil']]
const AK_SIRA = { yeni: 'atandi', atandi: 'mudahalede', mudahalede: 'tamamlandi' }
const YENILEME_MS = 30000
const yerel = {
  al: (k, v) => { try { return localStorage.getItem(k) ?? v } catch (e) { return v } },
  koy: (k, v) => { try { localStorage.setItem(k, v) } catch (e) { /* izin yok */ } },
}
const zaman = (s) => (s ? new Date(s).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '')
const sayi = (n) => (n == null ? '—' : Number(n).toLocaleString('tr-TR'))

function mesafeM(a, b) {
  const r = Math.PI / 180
  const x = (b[1] - a[1]) * r * Math.cos(((a[0] + b[0]) / 2) * r)
  const y = (b[0] - a[0]) * r
  return Math.sqrt(x * x + y * y) * 6371000
}
const mesafeYazi = (m) => (m == null ? '' : m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`)
const haritaBaglantisi = (lat, lon) => `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=18/${lat}/${lon}`

export default function Gorevli() {
  const [sekme, setSekme] = useState(yerel.al('gorevli-sekme', 'alan'))
  const [anahtarGerekli, setAnahtarGerekli] = useState(false)
  const [anahtarMetin, setAnahtarMetin] = useState('')
  const [konum, setKonum] = useState(null)
  const [konumHata, setKonumHata] = useState(null)

  const sekmeSec = (s) => { setSekme(s); yerel.koy('gorevli-sekme', s) }
  const konumAl = () => {
    if (!navigator.geolocation) { setKonumHata('Tarayıcı konumu desteklemiyor.'); return }
    navigator.geolocation.getCurrentPosition(
      (p) => { setKonum([p.coords.latitude, p.coords.longitude]); setKonumHata(null) },
      () => setKonumHata('Konum alınamadı; listeden seçebilirsiniz.'),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    )
  }
  useEffect(konumAl, [])

  const anahtarKaydet = (e) => {
    e.preventDefault()
    yoneticiAnahtari.koy(anahtarMetin.trim())
    setAnahtarMetin(''); setAnahtarGerekli(false)
  }
  const yetkiHatasi = useCallback((e) => {
    if (e.durum === 401) { setAnahtarGerekli(true); return true }
    return false
  }, [])

  return (
    <div className="v-uygulama">
      <header className="v-ust">
        <div>
          <div className="v-marka">Güvenli Yol · Saha</div>
          <div className="v-alt">Toplanma alanı görevlisi ve arama-kurtarma ekipleri</div>
        </div>
        <div className="v-ust-sag">
          <span className={`v-hap ${konum ? 'iyi' : 'kotu'}`}>{konum ? 'Konum var' : 'Konum yok'}</span>
        </div>
      </header>
      <nav className="g-sekmeler" role="tablist">
        <button role="tab" aria-selected={sekme === 'alan'} className={sekme === 'alan' ? 'secili' : ''} onClick={() => sekmeSec('alan')}>Toplanma alanım</button>
        <button role="tab" aria-selected={sekme === 'ak'} className={sekme === 'ak' ? 'secili' : ''} onClick={() => sekmeSec('ak')}>Arama-kurtarma</button>
      </nav>
      <main className="v-panel g-panel">
        {anahtarGerekli ? (
          <form className="v-kart" onSubmit={anahtarKaydet}>
            <h2>Görevli anahtarı</h2>
            <p className="v-not">Bu sayfa yalnız saha görevlileri içindir. Belediyenin verdiği anahtarı girin; anahtar yalnız bu
              sekme açıkken telefonda tutulur.</p>
            <div className="v-adres">
              <input type="password" autoComplete="off" value={anahtarMetin} onChange={(e) => setAnahtarMetin(e.target.value)} aria-label="Anahtar" />
              <button className="v-buton" type="submit" disabled={!anahtarMetin.trim()}>Gir</button>
            </div>
          </form>
        ) : sekme === 'alan'
          ? <AlanGorevlisi konum={konum} yetkiHatasi={yetkiHatasi} />
          : <AramaKurtarma konum={konum} yetkiHatasi={yetkiHatasi} />}
        {konumHata && <p className="v-not">{konumHata} <button className="v-baglanti" onClick={konumAl}>Tekrar dene</button></p>}
        <p className="v-not"><a href="tel:112">📞 Can güvenliği için önce 112</a></p>
      </main>
    </div>
  )
}

// ------------------------------------------------------------------ toplanma alanı görevlisi
function AlanGorevlisi({ konum, yetkiHatasi }) {
  const [tablo, setTablo] = useState(null)
  const [hata, setHata] = useState(null)
  const [mesaj, setMesaj] = useState(null)
  const [dugum, setDugum] = useState(yerel.al('gorevli-alan', ''))
  const [kisi, setKisi] = useState('')
  const [kirilgan, setKirilgan] = useState('')
  const [ihtiyac, setIhtiyac] = useState({})
  const [not_, setNot] = useState('')
  const [gonderiliyor, setGonderiliyor] = useState(false)

  const yukle = useCallback(async () => {
    try { setTablo(await api.ihtiyacTablosu()); setHata(null) } catch (e) { if (!yetkiHatasi(e)) setHata(e.message) }
  }, [yetkiHatasi])
  useEffect(() => { yukle() }, [yukle])

  const alanlar = useMemo(() => {
    const l = (tablo?.alanlar || []).map((a) => ({ ...a, mesafe: konum ? mesafeM(konum, a.konum) : null }))
    return konum ? l.sort((a, b) => a.mesafe - b.mesafe) : l.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'))
  }, [tablo, konum])
  const secili = alanlar.find((a) => String(a.dugum) === String(dugum))

  // Alan değişince son bildirimdeki değerlerle başla: görevli yalnız değişeni düzeltir
  useEffect(() => {
    if (!secili) return
    setKisi(secili.kisi ?? ''); setKirilgan(secili.kirilgan ?? '')
    setIhtiyac(secili.ihtiyaclar || {}); setNot('')
    // yalnız alan değişince doldur; tablo yenilenince görevlinin yazdığını silme
  }, [secili?.dugum]) // eslint-disable-line react-hooks/exhaustive-deps

  const alanSec = (d) => { setDugum(d); yerel.koy('gorevli-alan', d); setMesaj(null) }

  const gonder = async (e) => {
    e.preventDefault()
    setGonderiliyor(true); setHata(null); setMesaj(null)
    try {
      const r = await api.ihtiyacBildir(secili.dugum, {
        kisi: Number(kisi), kirilgan: kirilgan === '' ? null : Number(kirilgan),
        ihtiyaclar: Object.fromEntries(Object.entries(ihtiyac).map(([k, v]) => [k, Number(v)])), not: not_.trim(),
      })
      setMesaj(`Gönderildi (${zaman(r.zaman)}).${r.otomatik_dolu ? ' Alan kapasitesi doldu: vatandaş rotaları artık bu alana yönlendirmiyor.' : ''}`)
      yukle()
    } catch (er) { if (!yetkiHatasi(er)) setHata(er.message) } finally { setGonderiliyor(false) }
  }

  if (!tablo) return hata ? <p className="v-mesaj hata">{hata}</p> : <p className="v-not">Yükleniyor…</p>
  const kategoriler = Object.entries(tablo.kategoriler)
  return (
    <>
      <label className="v-alan">
        <span className="v-etiket">Görev yaptığınız toplanma alanı {konum ? '(yakından uzağa)' : ''}</span>
        <select className="g-secim" value={dugum} onChange={(e) => alanSec(e.target.value)}>
          <option value="">Alan seçin</option>
          {alanlar.map((a) => (
            <option key={a.dugum} value={a.dugum}>{a.ad}{a.mesafe != null ? ` · ${mesafeYazi(a.mesafe)}` : ''}{a.durum !== 'acik' ? ` · ${a.durum}` : ''}</option>
          ))}
        </select>
      </label>
      {!alanlar.length && <p className="v-not">Toplanma alanı verisi yok.</p>}

      {secili && (
        <form onSubmit={gonder} className="g-form">
          <div className="v-kart">
            <div className="v-etiket">Son durum</div>
            {secili.zaman
              ? <div>{sayi(secili.kisi)} kişi{secili.doluluk != null ? ` · doluluk %${secili.doluluk}` : ''} · {zaman(secili.zaman)}</div>
              : <div className="v-not">Bu alandan henüz bildirim yok.</div>}
            <div className="v-not">Kapasite ≈ {sayi(secili.kapasite_kisi)} kişi · alan şu an {secili.durum === 'acik' ? 'açık' : secili.durum}</div>
          </div>

          <div className="g-iki">
            <label className="v-alan"><span className="v-etiket">Alandaki kişi</span>
              <input className="g-sayi" type="number" inputMode="numeric" min={0} max={200000} required value={kisi} onChange={(e) => setKisi(e.target.value)} />
            </label>
            <label className="v-alan"><span className="v-etiket">Bakım gereken (yaşlı, engelli, yaralı)</span>
              <input className="g-sayi" type="number" inputMode="numeric" min={0} max={kisi || 200000} value={kirilgan} onChange={(e) => setKirilgan(e.target.value)} />
            </label>
          </div>

          <fieldset className="v-alan g-ihtiyaclar">
            <legend className="v-etiket">İhtiyaçlar</legend>
            {kategoriler.map(([k, ad]) => (
              <div key={k} className="g-ihtiyac">
                <span>{ad}</span>
                <div className="g-duzey" role="radiogroup" aria-label={ad}>
                  {DUZEY.map(([d, dad]) => (
                    <button type="button" key={d} role="radio" aria-checked={String(ihtiyac[k] ?? 0) === d}
                      className={`d${d}${String(ihtiyac[k] ?? 0) === d ? ' secili' : ''}`}
                      onClick={() => setIhtiyac({ ...ihtiyac, [k]: Number(d) })}>{dad}</button>
                  ))}
                </div>
              </div>
            ))}
          </fieldset>

          <label className="v-alan"><span className="v-etiket">Not (isteğe bağlı)</span>
            <input className="g-metin" type="text" maxLength={200} value={not_} onChange={(e) => setNot(e.target.value)}
              placeholder="ör. 3 diyaliz hastası var, jeneratör çalışmıyor" />
          </label>
          {hata && <p className="v-mesaj hata">{hata}</p>}
          {mesaj && <p className="v-mesaj basari">{mesaj}</p>}
          <button className="v-buton" type="submit" disabled={gonderiliyor || kisi === ''}>{gonderiliyor ? 'Gönderiliyor…' : 'Durumu gönder'}</button>
          <p className="v-not">Kişi sayısı alan kapasitesine ulaşınca alan kendiliğinden “dolu” işaretlenir; yönetici
            merkezden değiştirebilir. Kişisel bilgi (ad, TC no) yazmayın.</p>
        </form>
      )}
    </>
  )
}

// ------------------------------------------------------------------ arama-kurtarma ekibi
function AramaKurtarma({ konum, yetkiHatasi }) {
  const [veri, setVeri] = useState(null)
  const [hata, setHata] = useState(null)
  const [ekip, setEkip] = useState(yerel.al('gorevli-ekip', ''))
  const [goster, setGoster] = useState('acik')
  const [notlar, setNotlar] = useState({})
  const [fotolar, setFotolar] = useState({})
  const [bekleyen, setBekleyen] = useState(null)

  const yukle = useCallback(async () => {
    try { setVeri(await api.aramaKurtarma()); setHata(null) } catch (e) { if (!yetkiHatasi(e)) setHata(e.message) }
  }, [yetkiHatasi])
  useEffect(() => {
    yukle()
    const z = setInterval(yukle, YENILEME_MS)
    return () => clearInterval(z)
  }, [yukle])
  useEffect(() => () => Object.values(fotolar).forEach((u) => URL.revokeObjectURL(u)), []) // eslint-disable-line react-hooks/exhaustive-deps

  const ekipYaz = (v) => { setEkip(v); yerel.koy('gorevli-ekip', v) }
  const guncelle = async (b, durum) => {
    setBekleyen(b.id); setHata(null)
    try {
      await api.aramaKurtarmaGuncelle(b.id, { durum, ekip: ekip.trim() || null, not: (notlar[b.id] || '').trim() })
      setNotlar({ ...notlar, [b.id]: '' })
      await yukle()
    } catch (e) { if (!yetkiHatasi(e)) setHata(e.message) } finally { setBekleyen(null) }
  }
  const fotoAc = async (b) => {
    try {
      const blob = await api.bildirimFoto(b.id)
      setFotolar({ ...fotolar, [b.id]: URL.createObjectURL(blob) })
    } catch (e) { if (!yetkiHatasi(e)) setHata(e.message) }
  }

  if (!veri) return hata ? <p className="v-mesaj hata">{hata}</p> : <p className="v-not">Yükleniyor…</p>
  const liste = veri.bildirimler
    .filter((b) => (goster === 'acik' ? b.ak_durum !== 'tamamlandi' : goster === 'benim' ? b.ekip && b.ekip === ekip.trim() : b.ak_durum === 'tamamlandi'))
  const s = veri.sayilar
  return (
    <>
      <label className="v-alan"><span className="v-etiket">Ekibiniz</span>
        <input className="g-metin" type="text" maxLength={40} list="g-ekipler" value={ekip} onChange={(e) => ekipYaz(e.target.value)} placeholder="ör. AFAD-2, İtfaiye 3" />
        <datalist id="g-ekipler">{veri.ekipler.map((x) => <option key={x} value={x} />)}</datalist>
      </label>
      <div className="v-profiller" role="group" aria-label="Gösterilen">
        <button className={goster === 'acik' ? 'secili' : ''} onClick={() => setGoster('acik')}>Açık ({s.yeni + s.atandi + s.mudahalede})</button>
        <button className={goster === 'benim' ? 'secili' : ''} onClick={() => setGoster('benim')} disabled={!ekip.trim()}>Ekibim</button>
        <button className={goster === 'bitti' ? 'secili' : ''} onClick={() => setGoster('bitti')}>Tamamlanan ({s.tamamlandi})</button>
      </div>
      <p className="v-not">{sayi(s.yeni)} yeni · {sayi(s.atandi)} ekip atandı · {sayi(s.mudahalede)} müdahalede. Liste öncelik puanına göre
        sıralı ve 30 saniyede bir yenilenir.</p>
      {hata && <p className="v-mesaj hata">{hata}</p>}
      {!liste.length && <p className="v-not">Bu listede enkaz bildirimi yok.</p>}
      {liste.map((b) => {
        const m = konum ? mesafeM(konum, [b.lat, b.lon]) : null
        const sonraki = AK_SIRA[b.ak_durum]
        return (
          <article key={b.id} className={`v-kart g-ak g-${b.ak_durum}${b.mahsur === 'evet' ? ' g-mahsur' : ''}`}>
            <div className="g-ak-ust">
              <span className="g-puan" title="Öncelik puanı">{b.oncelik}</span>
              <div>
                <b>{veri.durumlar[b.ak_durum]}{b.ekip ? ` · ${b.ekip}` : ''}</b>
                <div className="v-not">{zaman(b.olusturma)}{m != null ? ` · ${mesafeYazi(m)} uzakta` : ''}{b.yol_adi ? ` · ${b.yol_adi}` : ''}</div>
              </div>
            </div>
            {b.mahsur === 'evet' && <p className="v-mesaj hata">Bildiren: enkaz altında kalan olabilir</p>}
            {b.aciklama && <p className="g-metin-blok">{b.aciklama}</p>}
            {b.gerekce?.length > 0 && <ul className="v-liste v-not">{b.gerekce.map((g, i) => <li key={i}>{g}</li>)}</ul>}
            {b.durum === 'onaylandi' && <p className="v-not">Merkez bu bildirimi doğruladı.</p>}
            {fotolar[b.id] && <img className="v-onizleme" src={fotolar[b.id]} alt="Bildirim fotoğrafı" />}
            <div className="v-eylemler">
              <a className="v-buton ikincil" href={haritaBaglantisi(b.lat, b.lon)} target="_blank" rel="noreferrer">Haritada aç</a>
              {b.foto && !fotolar[b.id] && <button className="v-buton ikincil" onClick={() => fotoAc(b)}>Fotoğraf</button>}
            </div>
            {b.ak_gecmis?.length > 0 && (
              <details><summary className="v-not">Geçmiş ({b.ak_gecmis.length})</summary>
                <ul className="v-liste v-not">
                  {b.ak_gecmis.map((g, i) => <li key={i}>{zaman(g.zaman)} · {veri.durumlar[g.durum]}{g.ekip ? ` · ${g.ekip}` : ''}{g.not ? ` · ${g.not}` : ''}</li>)}
                </ul>
              </details>
            )}
            {sonraki && (
              <>
                <input className="g-metin" type="text" maxLength={200} placeholder="Not (ör. 2 kişi çıkarıldı, vinç lazım)"
                  value={notlar[b.id] || ''} onChange={(e) => setNotlar({ ...notlar, [b.id]: e.target.value })} aria-label="Not" />
                <div className="v-eylemler">
                  <button className={`v-buton${sonraki === 'tamamlandi' ? '' : ' uyari'}`} disabled={bekleyen === b.id || (sonraki === 'atandi' && !ekip.trim())}
                    onClick={() => guncelle(b, sonraki)}>{sonraki === 'atandi' ? 'Bu işi üstlen' : veri.durumlar[sonraki]}</button>
                  {b.ak_durum !== 'yeni' && sonraki !== 'tamamlandi' && (
                    <button className="v-buton" disabled={bekleyen === b.id} onClick={() => guncelle(b, 'tamamlandi')}>Tamamlandı</button>
                  )}
                </div>
                {sonraki === 'atandi' && !ekip.trim() && <p className="v-not">Üstlenmek için yukarıya ekip adını yazın.</p>}
              </>
            )}
          </article>
        )
      })}
    </>
  )
}
