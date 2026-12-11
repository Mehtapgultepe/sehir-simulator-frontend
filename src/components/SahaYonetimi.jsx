import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import Tatbikat from './Tatbikat'
import IhtiyacTablosu from './IhtiyacTablosu'

const DURUMLAR = { acik: 'Açık', dolu: 'Dolu', kapali: 'Kapalı' }
const SEVIYELER = { bilgi: 'Bilgi', uyari: 'Uyarı', acil: 'Acil' }
const SURELER = [['', 'Süresiz'], ['1', '1 saat'], ['6', '6 saat'], ['24', '1 gün'], ['72', '3 gün']]
const zaman = (s) => (s ? new Date(s).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '')
const GOSTERILEN = 40

// Afet anında saha yönetimi: toplanma alanı durumu (vatandaş rotaları dolu/kapalı alana gitmez) ve vatandaşa duyuru
export default function SahaYonetimi({ alanlar, setAlanlar, duyurular, setDuyurular, saat, onParcalariKapat, onParcalariAc,
  ihtiyac, setIhtiyac }) {
  const [hata, setHata] = useState(null)
  const [mesaj, setMesaj] = useState(null)
  const [ara, setAra] = useState('')
  const [notlar, setNotlar] = useState({})
  const [metin, setMetin] = useState('')
  const [seviye, setSeviye] = useState('bilgi')
  const [sure, setSure] = useState('6')
  const [uyariGonder, setUyariGonder] = useState(true)

  const yukle = useCallback(async () => {
    try {
      const [a, d] = await Promise.all([api.toplanmaDurum(), api.duyurular(true)])
      setAlanlar(a); setDuyurular(d); setHata(null)
    } catch (e) { setHata(e.message) }
  }, [setAlanlar, setDuyurular])
  useEffect(() => { yukle() }, [yukle])

  const durumYaz = async (a, durum) => {
    try {
      await api.toplanmaDurumYaz(a.dugum, durum, notlar[a.dugum] ?? a.not ?? '')
      setMesaj(`${a.ad}: ${DURUMLAR[durum].toLowerCase()} olarak işaretlendi.${durum === 'acik' ? '' : ' Vatandaş rotaları bu alana yönlendirmeyecek.'}`)
      yukle()
    } catch (e) { setHata(e.message) }
  }
  const duyuruYayinla = async (e) => {
    e.preventDefault()
    try {
      const d = await api.duyuruEkle({ metin: metin.trim(), seviye, sure_saat: sure ? Number(sure) : null, uyari_gonder: uyariGonder })
      setMetin('')
      setMesaj(`Duyuru yayınlandı: vatandaş sayfasında en geç 1 dakikada görünür.${d.uyari_gonderilen ? ` ${d.uyari_gonderilen} telefona anlık uyarı gönderiliyor.` : ''}`)
      yukle()
    } catch (er) { setHata(er.message) }
  }
  const duyuruKaldir = async (id) => {
    try { await api.duyuruSil(id); yukle() } catch (e) { setHata(e.message) }
  }

  const liste = useMemo(() => {
    const q = ara.trim().toLocaleLowerCase('tr-TR')
    return (alanlar || []).filter((a) => !q || a.ad.toLocaleLowerCase('tr-TR').includes(q))
  }, [alanlar, ara])
  const isaretli = (alanlar || []).filter((a) => a.durum !== 'acik').length

  return (
    <>
      <p className="not">Afet anında sahadan gelen bilgiyle toplanma alanlarını işaretleyin ve vatandaşlara duyuru
        gönderin. Dolu ya da kapalı alan vatandaş rotalarına alınmaz; duyurular vatandaş sayfasının üstünde görünür
        ve internet kesilse de telefonda kalır.</p>
      {hata && <p className="mesaj hata">{hata}</p>}
      {mesaj && <p className="mesaj basari">{mesaj}</p>}

      <Tatbikat saat={saat} onParcalariKapat={onParcalariKapat} onParcalariAc={onParcalariAc} onDegisti={yukle} />

      <h3>Duyuru yayınla</h3>
      <form className="duyuru-formu" onSubmit={duyuruYayinla}>
        <textarea rows={2} maxLength={280} value={metin} onChange={(e) => setMetin(e.target.value)}
          placeholder="ör. Merkez Park toplanma alanı doldu, lütfen Spor Kompleksi'ne gidin." />
        <div className="satir">
          <select value={seviye} onChange={(e) => setSeviye(e.target.value)} aria-label="Seviye">
            {Object.entries(SEVIYELER).map(([k, ad]) => <option key={k} value={k}>{ad}</option>)}
          </select>
          <select value={sure} onChange={(e) => setSure(e.target.value)} aria-label="Süre">
            {SURELER.map(([k, ad]) => <option key={k} value={k}>{ad}</option>)}
          </select>
          <button type="submit" disabled={!metin.trim()}>Yayınla</button>
        </div>
        <label className="kutu"><input type="checkbox" checked={uyariGonder} onChange={(e) => setUyariGonder(e.target.checked)} /> Abone telefonlara anlık uyarı olarak da gönder</label>
      </form>
      {duyurular?.length > 0 && (
        <ul className="bildirim-listesi">
          {duyurular.map((d) => {
            const bitti = !d.aktif
            return (
              <li key={d.id} className={`duyuru-${d.seviye}${bitti ? ' bildirim-reddedildi' : ''}`}>
                <div className="bildirim-ust"><b>{SEVIYELER[d.seviye]}</b>
                  <span className="not">{zaman(d.olusturma)}{d.bitis ? ` → ${zaman(d.bitis)}` : ' · süresiz'}{bitti ? ' · süresi doldu' : ''}</span>
                </div>
                <p className="bildirim-metin">{d.metin}</p>
                <button className="ikincil" onClick={() => duyuruKaldir(d.id)}>Kaldır</button>
              </li>
            )
          })}
        </ul>
      )}

      <IhtiyacTablosu veri={ihtiyac} setVeri={setIhtiyac} />

      <h3>Toplanma alanı durumu <span className="soluk">· {isaretli} alan dolu / kapalı</span></h3>
      <input type="search" placeholder="Alan adı ara" value={ara} onChange={(e) => setAra(e.target.value)} />
      {alanlar && !alanlar.length && <p className="not">Toplanma alanı verisi yok.</p>}
      <ul className="bildirim-listesi">
        {liste.slice(0, GOSTERILEN).map((a) => (
          <li key={a.dugum} className={`alan-${a.durum}`}>
            <div className="bildirim-ust"><b>{a.ad}</b>
              <span className={`durum-etiketi ${a.durum === 'acik' ? 'onaylandi' : a.durum === 'dolu' ? '' : 'reddedildi'}`}>{DURUMLAR[a.durum]}</span>
            </div>
            {a.durum !== 'acik' && <div className="not">{zaman(a.zaman)}{a.not ? ` · ${a.not}` : ''}</div>}
            <div className="satir bildirim-eylem">
              <input type="text" maxLength={140} placeholder="Not (isteğe bağlı)" value={notlar[a.dugum] ?? a.not ?? ''}
                onChange={(e) => setNotlar({ ...notlar, [a.dugum]: e.target.value })} />
              {Object.entries(DURUMLAR).filter(([k]) => k !== a.durum).map(([k, ad]) => (
                <button key={k} className={k === 'acik' ? '' : 'ikincil'} onClick={() => durumYaz(a, k)}>{ad}</button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      {liste.length > GOSTERILEN && <p className="not">İlk {GOSTERILEN} alan gösteriliyor; aramayla daraltın.</p>}
    </>
  )
}
