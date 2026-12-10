import { useCallback, useEffect, useRef, useState } from 'react'
import { api, vatandasAdresi, yoneticiAnahtari } from '../api'

const DURUMLAR = { bekliyor: 'Bekliyor', onaylandi: 'Onaylandı', reddedildi: 'Reddedildi' }
const zaman = (s) => (s ? new Date(s).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '')

// Vatandaşların "yol kapalı" bildirimleri: yönetici inceler, onaylananlar modele kapalı yol olarak girer
export default function BildirimYonetimi({ bilgi, liste, setListe, haritada, setHaritada, onParcalariKapat }) {
  const [filtre, setFiltre] = useState('bekliyor')
  const [sayilar, setSayilar] = useState(null)
  const [hata, setHata] = useState(null)
  const [mesaj, setMesaj] = useState(null)
  const [anahtar, setAnahtar] = useState(yoneticiAnahtari.al())
  const [fotolar, setFotolar] = useState({})
  const [silinecek, setSilinecek] = useState(null)
  const [notlar, setNotlar] = useState({})

  const yukle = useCallback(async () => {
    try {
      const r = await api.bildirimler(filtre === 'hepsi' ? '' : filtre)
      setListe(r.bildirimler); setSayilar(r.sayilar); setHata(null)
    } catch (e) { setHata(e.message) }
  }, [filtre, setListe])

  // Sekme açıkken 30 saniyede bir yenilenir (yeni bildirimler görünür)
  useEffect(() => {
    yukle()
    const z = setInterval(yukle, 30000)
    return () => clearInterval(z)
  }, [yukle])

  // Açılan fotoğrafların bellek adresleri sekme kapanınca bırakılır
  const fotoRef = useRef({})
  fotoRef.current = fotolar
  useEffect(() => () => Object.values(fotoRef.current).forEach((u) => URL.revokeObjectURL(u)), [])

  const anahtarKaydet = () => { yoneticiAnahtari.koy(anahtar); yukle() }
  const fotoGoster = async (id) => {
    try { const b = await api.bildirimFoto(id); setFotolar((f) => ({ ...f, [id]: URL.createObjectURL(b) })) } catch (e) { setHata(e.message) }
  }
  const karar = async (b, durum) => {
    try {
      await api.bildirimDurum(b.id, durum, notlar[b.id] || '')
      setMesaj(durum === 'onaylandi' ? `${b.yol_adi || 'Yol'} onaylandı: vatandaş rotaları artık bu yolu kullanmaz.` : 'Bildirim güncellendi.')
      yukle()
    } catch (e) { setHata(e.message) }
  }
  const sil = async (b) => {
    try { await api.bildirimSil(b.id); setSilinecek(null); setMesaj('Bildirim silindi.'); yukle() } catch (e) { setHata(e.message) }
  }
  const senaryoyaEkle = async () => {
    try {
      const { parcalar } = await api.onayliKapali()
      if (!parcalar.length) { setMesaj('Onaylanmış kapalı yol yok.'); return }
      onParcalariKapat(parcalar, `Onaylı vatandaş bildirimlerinden ${parcalar.length} yol parçası kapatıldı`)
      setMesaj(`${parcalar.length} yol parçası senaryoya eklendi; diğer analizler bu kapanmalarla çalışır.`)
    } catch (e) { setHata(e.message) }
  }

  const yetkisiz = /yönetici anahtarı/i.test(hata || '')
  const adres = vatandasAdresi()

  return (
    <>
      <p className="not">Vatandaşlar <a href={adres} target="_blank" rel="noreferrer">vatandaş sayfasından</a> kapalı
        yolu konum, tür, kısa açıklama ve isteğe bağlı fotoğrafla bildirir (ad, telefon istenmez; fotoğrafın konum
        bilgisi silinir). Onaylanan bildirim vatandaş rotalarından hemen çıkar; isterseniz senaryoya da eklenir.</p>
      {(bilgi.yonetici_korumali || yetkisiz) && (
        <div className="satir anahtar-satiri">
          <input type="password" placeholder="Yönetici anahtarı" value={anahtar} autoComplete="off"
            onChange={(e) => setAnahtar(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && anahtarKaydet()} />
          <button className="ikincil" onClick={anahtarKaydet}>Giriş</button>
        </div>
      )}
      <div className="secim yatay">
        {[...Object.entries(DURUMLAR), ['hepsi', 'Hepsi']].map(([k, ad]) => (
          <label key={k}><input type="radio" checked={filtre === k} onChange={() => setFiltre(k)} />
            {ad}{sayilar && k !== 'hepsi' ? ` (${sayilar[k] ?? 0})` : ''}</label>
        ))}
      </div>
      <div className="satir">
        <button className="ikincil" onClick={yukle}>Yenile</button>
        <button onClick={senaryoyaEkle} disabled={!sayilar?.onaylandi}>Onaylı kapalı yolları senaryoya ekle</button>
      </div>
      <label className="kutu"><input type="checkbox" checked={haritada} onChange={(e) => setHaritada(e.target.checked)} /> Bildirimleri haritada göster</label>
      {hata && <p className="mesaj hata">{hata}</p>}
      {mesaj && <p className="mesaj basari">{mesaj}</p>}
      {!hata && liste && !liste.length && <p className="not">Bu durumda bildirim yok.</p>}
      <ul className="bildirim-listesi">
        {(liste || []).map((b) => (
          <li key={b.id} className={`bildirim-${b.durum}`}>
            <div className="bildirim-ust">
              <b>{b.tur_ad}</b> · {b.yol_adi || 'Adsız yol'}
              <span className={`durum-etiketi ${b.durum}`}>{DURUMLAR[b.durum]}</span>
            </div>
            <div className="not">{zaman(b.olusturma)} · {b.lat.toFixed(5)}, {b.lon.toFixed(5)}
              {b.parca == null && ' · yol ağıyla eşleşmedi'}</div>
            {b.aciklama && <p className="bildirim-metin">{b.aciklama}</p>}
            {b.foto && (fotolar[b.id]
              ? <img className="bildirim-foto" src={fotolar[b.id]} alt="Bildirim fotoğrafı" />
              : <button className="baglanti" onClick={() => fotoGoster(b.id)}>Fotoğrafı göster</button>)}
            {b.karar_notu && <div className="not">Not: {b.karar_notu}</div>}
            <div className="satir bildirim-eylem">
              {b.durum === 'bekliyor' && (
                <input type="text" maxLength={200} placeholder="Karar notu (isteğe bağlı)" value={notlar[b.id] || ''}
                  onChange={(e) => setNotlar({ ...notlar, [b.id]: e.target.value })} />
              )}
              {b.durum !== 'onaylandi' && <button onClick={() => karar(b, 'onaylandi')}>Onayla</button>}
              {b.durum !== 'reddedildi' && <button className="ikincil" onClick={() => karar(b, 'reddedildi')}>Reddet</button>}
              {silinecek === b.id
                ? <><button className="tehlike" onClick={() => sil(b)}>Kalıcı sil</button><button className="ikincil" onClick={() => setSilinecek(null)}>Vazgeç</button></>
                : <button className="ikincil" onClick={() => setSilinecek(b.id)}>Sil</button>}
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
