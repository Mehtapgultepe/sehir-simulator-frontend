import { useCallback, useEffect, useRef, useState } from 'react'
import { api, gorevliAdresi } from '../api'
import { sayi } from '../bicim'
import Gosterge from './Gosterge'

const zaman = (s) => (s ? new Date(s).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '')
const dk = (x) => (x == null ? '—' : `${sayi(x, 1)} dk`)
const MAHSUR = { evet: 'Enkaz altında kalan olabilir', hayir: 'Kimse kalmamış', bilinmiyor: 'Bilinmiyor' }
const YENILEME_MS = 30000

// Arama-kurtarma koordinasyonu: enkaz bildirimleri öncelik puanıyla sıralı; merkez ekip atar, ekipler sahadan durum günceller
export default function AramaKurtarmaYonetimi({ veri, setVeri }) {
  const [hata, setHata] = useState(null)
  const [filtre, setFiltre] = useState('acik')
  const [ekipler, setEkipler] = useState({})
  const [notlar, setNotlar] = useState({})
  const [fotolar, setFotolar] = useState({})
  const fotoRef = useRef({})
  fotoRef.current = fotolar
  useEffect(() => () => Object.values(fotoRef.current).forEach((u) => URL.revokeObjectURL(u)), [])

  const yukle = useCallback(async () => {
    try { setVeri(await api.aramaKurtarma()); setHata(null) } catch (e) { setHata(e.message) }
  }, [setVeri])
  useEffect(() => {
    yukle()
    const z = setInterval(yukle, YENILEME_MS)
    return () => clearInterval(z)
  }, [yukle])

  const guncelle = async (b, durum) => {
    try {
      const ekip = (ekipler[b.id] ?? b.ekip ?? '').trim()
      await api.aramaKurtarmaGuncelle(b.id, { durum, ekip: ekip || null, not: (notlar[b.id] || '').trim() })
      setNotlar({ ...notlar, [b.id]: '' })
      yukle()
    } catch (e) { setHata(e.message) }
  }
  const fotoGoster = async (id) => {
    try { const b = await api.bildirimFoto(id); setFotolar((f) => ({ ...f, [id]: URL.createObjectURL(b) })) } catch (e) { setHata(e.message) }
  }

  const s = veri?.sayilar
  const liste = (veri?.bildirimler || []).filter((b) => (filtre === 'acik' ? b.ak_durum !== 'tamamlandi' : filtre === 'hepsi' || b.ak_durum === filtre))

  return (
    <>
      <p className="not">Vatandaşların “enkaz / çökme” bildirimleri burada öncelik puanıyla sıralanır: enkaz altında kalan
        olabileceği söylenen yer, aynı noktadan gelen başka bildirimler, çevredeki nüfus ve fotoğraf puanı artırır.
        Ekipler <a href={gorevliAdresi()} target="_blank" rel="noreferrer">saha sayfasından</a> işi üstlenip durumunu
        günceller; buradan da ekip atayabilirsiniz. Puan yalnız sıralama içindir, ekip kararının yerine geçmez.</p>
      {hata && <p className="mesaj hata">{hata}</p>}
      {s && (
        <div className="gostergeler">
          <Gosterge baslik="Ekip bekleyen" deger={sayi(s.yeni)} aciklama="Henüz kimse üstlenmedi" />
          <Gosterge baslik="Atandı / müdahalede" deger={`${sayi(s.atandi)} / ${sayi(s.mudahalede)}`} />
          <Gosterge baslik="Tamamlanan" deger={sayi(s.tamamlandi)} />
          <Gosterge baslik="Ekip atama (medyan)" deger={dk(veri.atama_medyan_dk)}
            aciklama={`Bildirimden tamamlanmaya medyan ${dk(veri.tamamlama_medyan_dk)}`} />
        </div>
      )}
      {veri && (
        <div className="secim yatay">
          {[['acik', 'Açık işler'], ...Object.entries(veri.durumlar), ['hepsi', 'Hepsi']].map(([k, ad]) => (
            <label key={k}><input type="radio" checked={filtre === k} onChange={() => setFiltre(k)} />
              {ad}{k === 'acik' ? ` (${s.yeni + s.atandi + s.mudahalede})` : s[k] != null ? ` (${s[k]})` : ''}</label>
          ))}
        </div>
      )}
      {veri && !liste.length && <p className="not">Bu listede enkaz bildirimi yok.</p>}
      <datalist id="ak-ekipler">{(veri?.ekipler || []).map((x) => <option key={x} value={x} />)}</datalist>
      <ul className="bildirim-listesi">
        {liste.map((b) => (
          <li key={b.id} className={b.mahsur === 'evet' && b.ak_durum !== 'tamamlandi' ? 'ak-mahsur' : b.ak_durum === 'tamamlandi' ? 'bildirim-reddedildi' : ''}>
            <div className="bildirim-ust">
              <span className="ak-puan" title="Öncelik puanı">{b.oncelik}</span>
              <b>{b.yol_adi || `${b.lat.toFixed(5)}, ${b.lon.toFixed(5)}`}</b>
              <span className={`durum-etiketi ${b.ak_durum === 'tamamlandi' ? 'onaylandi' : b.ak_durum === 'yeni' ? '' : 'reddedildi'}`}>
                {veri.durumlar[b.ak_durum]}{b.ekip ? ` · ${b.ekip}` : ''}</span>
            </div>
            <div className="not">{zaman(b.olusturma)} · {MAHSUR[b.mahsur] || 'Belirtilmemiş'}
              {b.durum === 'onaylandi' ? ' · merkez doğruladı' : ''} · <a href={`https://www.openstreetmap.org/?mlat=${b.lat}&mlon=${b.lon}#map=18/${b.lat}/${b.lon}`} target="_blank" rel="noreferrer">haritada aç</a></div>
            {b.aciklama && <p className="bildirim-metin">{b.aciklama}</p>}
            {b.gerekce?.length > 0 && <p className="not">Puan: {b.gerekce.join(' · ')}</p>}
            {b.foto && (fotolar[b.id]
              ? <img className="bildirim-foto" src={fotolar[b.id]} alt="Bildirim fotoğrafı" />
              : <button className="ikincil" onClick={() => fotoGoster(b.id)}>Fotoğrafı göster</button>)}
            {b.ak_gecmis?.length > 0 && (
              <details><summary>Geçmiş ({b.ak_gecmis.length})</summary>
                <ul className="not">
                  {b.ak_gecmis.map((g, i) => <li key={i}>{zaman(g.zaman)} · {veri.durumlar[g.durum]}{g.ekip ? ` · ${g.ekip}` : ''}{g.not ? ` · ${g.not}` : ''}</li>)}
                </ul>
              </details>
            )}
            <div className="satir bildirim-eylem">
              <input type="text" list="ak-ekipler" maxLength={40} placeholder="Ekip" style={{ maxWidth: 140 }}
                value={ekipler[b.id] ?? b.ekip ?? ''} onChange={(e) => setEkipler({ ...ekipler, [b.id]: e.target.value })} />
              <input type="text" maxLength={200} placeholder="Not (isteğe bağlı)" value={notlar[b.id] || ''}
                onChange={(e) => setNotlar({ ...notlar, [b.id]: e.target.value })} />
              {Object.entries(veri.durumlar).filter(([k]) => k !== b.ak_durum).map(([k, ad]) => (
                <button key={k} className={k === 'tamamlandi' ? '' : 'ikincil'} onClick={() => guncelle(b, k)}
                  disabled={k === 'atandi' && !(ekipler[b.id] ?? b.ekip ?? '').trim()}>{k === 'yeni' ? 'Geri al' : ad}</button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
