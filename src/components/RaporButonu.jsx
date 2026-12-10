import { useState } from 'react'
import { api } from '../api'
import { SIZLI } from '../bicim'

// Ekrandaki tüm tabloları tek Excel dosyasında indirir
export default function RaporButonu({ ozet, sayfalar, dosyaAdi }) {
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState(null)
  const indir = async () => {
    setYukleniyor(true); setHata(null)
    try {
      const temiz = Object.fromEntries(Object.entries(sayfalar).filter(([, v]) => v && v.length).map(([k, v]) => [
        k, v.map((r) => Object.fromEntries(Object.entries(r).filter(([a]) => !SIZLI.has(a))
          .map(([a, d]) => [a, Array.isArray(d) || (d && typeof d === 'object') ? JSON.stringify(d) : d]))),
      ]))
      const blob = await api.rapor({ ozet, sayfalar: temiz, dosya_adi: dosyaAdi })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = dosyaAdi; a.click()
      URL.revokeObjectURL(url)
    } catch (e) { setHata(e.message) } finally { setYukleniyor(false) }
  }
  return (
    <section className="kart">
      <h2>Planlama raporu</h2>
      <p className="not">Ekrandaki senaryonun bütün tablolarını tek bir Excel dosyasında indirir. Çalıştırılan analizler de eklenir.</p>
      <button onClick={indir} disabled={yukleniyor}>{yukleniyor ? 'Hazırlanıyor…' : 'Excel raporunu indir'}</button>
      {hata && <p className="mesaj hata">{hata}</p>}
    </section>
  )
}
