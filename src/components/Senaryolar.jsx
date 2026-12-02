import { useEffect, useState } from 'react'
import { api } from '../api'
import { sayi } from '../bicim'

const ss = (h) => String(h).padStart(2, '0')

// Senaryo kaydetme ve yeniden açma (FR-17): kapalı yollar ve saat birlikte saklanır
export default function Senaryolar({ kapali, saat, onAc }) {
  const [liste, setListe] = useState([])
  const [ad, setAd] = useState('')
  const [durum, setDurum] = useState(null)
  const [bekle, setBekle] = useState(false)

  const yenile = () => api.senaryolar().then(setListe).catch(() => setListe([]))
  useEffect(() => { yenile() }, [])

  const kaydet = async (e) => {
    e.preventDefault()
    const temiz = ad.trim()
    if (!temiz) return
    setBekle(true)
    try {
      const k = await api.senaryoKaydet({ ad: temiz, kapali, saat })
      setAd('')
      setDurum({ tur: 'basari', metin: `“${k.ad}” kaydedildi.` })
      await yenile()
    } catch (err) {
      setDurum({ tur: 'hata', metin: err.message })
    } finally {
      setBekle(false)
    }
  }

  const ac = async (k) => {
    try {
      const r = await api.senaryoAc(k.id)
      onAc(r)
      setDurum(r.bulunamayan
        ? { tur: 'uyari', metin: `“${r.ad}” açıldı; ${r.bulunamayan} yol parçası güncel haritada bulunamadı.` }
        : { tur: 'basari', metin: `“${r.ad}” açıldı.` })
    } catch (err) {
      setDurum({ tur: 'hata', metin: err.message })
    }
  }

  const sil = async (k) => {
    try {
      await api.senaryoSil(k.id)
      setDurum({ tur: 'bilgi', metin: `“${k.ad}” silindi.` })
      await yenile()
    } catch (err) {
      setDurum({ tur: 'hata', metin: err.message })
    }
  }

  return (
    <section>
      <label>Senaryolar</label>
      <form onSubmit={kaydet} className="satir">
        <input type="text" value={ad} maxLength={80} placeholder="Senaryo adı" onChange={(e) => setAd(e.target.value)} />
        <button type="submit" disabled={!ad.trim() || bekle}>Kaydet</button>
      </form>
      <p className="not">
        Kapalı yollar ({kapali.length} parça) ve saat ({ss(saat)}:00) kaydedilir. Aynı ad öncekinin üzerine yazar.
      </p>
      {durum && <p className={`mesaj ${durum.tur}`}>{durum.metin}</p>}
      {liste.length > 0 && (
        <ul className="senaryo-listesi">
          {liste.map((k) => (
            <li key={k.id}>
              <div className="senaryo-bilgi">
                <b>{k.ad}</b>
                <span className="not">
                  {ss(k.saat)}:00 · {k.kapali?.length ?? 0} parça
                  {k.ozet?.kopan_nufus != null ? ` · kopan ${sayi(k.ozet.kopan_nufus)} kişi` : ''}
                </span>
              </div>
              <div className="satir">
                <button type="button" className="ikincil" onClick={() => ac(k)}>Aç</button>
                <button type="button" className="ikincil" onClick={() => sil(k)}>Sil</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
