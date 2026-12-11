import { useCallback, useEffect, useState } from 'react'
import { api, gorevliAdresi } from '../api'
import { sayi } from '../bicim'
import Gosterge from './Gosterge'

const zaman = (s) => (s ? new Date(s).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '')
const YENILEME_MS = 30000

// Toplanma alanı görevlilerinin telefondan gönderdiği kişi sayısı ve ihtiyaçlar (Saha yönetimi sekmesinde)
export default function IhtiyacTablosu({ veri, setVeri }) {
  const [hata, setHata] = useState(null)
  const [hepsi, setHepsi] = useState(false)
  const yukle = useCallback(async () => {
    try { setVeri(await api.ihtiyacTablosu()); setHata(null) } catch (e) { setHata(e.message) }
  }, [setVeri])
  useEffect(() => {
    yukle()
    const z = setInterval(yukle, YENILEME_MS)
    return () => clearInterval(z)
  }, [yukle])

  if (!veri) return hata ? <p className="mesaj hata">{hata}</p> : null
  const o = veri.ozet
  const kat = veri.kategoriler
  const raporlu = veri.alanlar.filter((a) => a.zaman)
  const gosterilen = hepsi ? veri.alanlar : raporlu
  const acilKat = Object.entries(o.kategoriler).filter(([, v]) => v.acil > 0).sort((a, b) => b[1].acil - a[1].acil)

  return (
    <>
      <h3>Toplanma alanı ihtiyaçları <span className="soluk">· görevlilerden, 30 sn'de bir yenilenir</span></h3>
      <p className="not">Alan görevlileri <a href={gorevliAdresi()} target="_blank" rel="noreferrer">saha sayfasından</a> kişi
        sayısını ve ihtiyaçları gönderir. Kapasite dolunca alan kendiliğinden “dolu” işaretlenir.</p>
      {hata && <p className="mesaj hata">{hata}</p>}
      <div className="gostergeler">
        <Gosterge baslik="Raporlanan alan" deger={`${sayi(o.raporlu_alan)} / ${sayi(veri.alanlar.length)}`} />
        <Gosterge baslik="Alanlardaki kişi" deger={sayi(o.toplam_kisi)} aciklama={`${sayi(o.bakim_gereken)} kişi bakım gerektiriyor`} />
        <Gosterge baslik="Acil ihtiyaçlı alan" deger={sayi(o.acil_alan)} />
        <Gosterge baslik="En çok istenen" deger={acilKat.length ? kat[acilKat[0][0]] : '—'}
          aciklama={acilKat.length ? `${acilKat[0][1].acil} alanda acil` : ''} />
      </div>
      {acilKat.length > 0 && (
        <p className="not">Acil: {acilKat.map(([k, v]) => `${kat[k]} ${v.acil} alan`).join(' · ')}</p>
      )}
      {!raporlu.length && !hepsi && <p className="not">Henüz görevli bildirimi yok.</p>}
      {gosterilen.length > 0 && (
        <div className="tablo-kutu">
          <table>
            <thead><tr><th>Alan</th><th>Doluluk</th><th>Acil</th><th>Kişi</th><th>Kapasite</th><th>Bakım</th><th>Az</th><th>Durum</th><th>Not</th><th>Güncelleme</th></tr></thead>
            <tbody>
              {gosterilen.map((a) => {
                const acil = Object.entries(a.ihtiyaclar).filter(([, v]) => v === 2).map(([k]) => kat[k])
                const az = Object.entries(a.ihtiyaclar).filter(([, v]) => v === 1).map(([k]) => kat[k])
                return (
                  <tr key={a.dugum}>
                    <td>{a.ad}</td>
                    <td className="sag" style={a.doluluk >= 100 ? { color: 'var(--kotu)', fontWeight: 700 } : undefined}>{a.doluluk == null ? '—' : `%${a.doluluk}`}</td>
                    <td style={acil.length ? { color: 'var(--kotu)', fontWeight: 600 } : undefined}>{acil.join(', ')}</td>
                    <td className="sag">{sayi(a.kisi)}</td>
                    <td className="sag">{sayi(a.kapasite_kisi)}</td>
                    <td className="sag">{sayi(a.kirilgan)}</td>
                    <td>{az.join(', ')}</td>
                    <td>{a.durum === 'acik' ? 'Açık' : a.durum === 'dolu' ? 'Dolu' : 'Kapalı'}</td>
                    <td style={{ whiteSpace: 'normal', minWidth: 160 }}>{a.not}</td>
                    <td>{zaman(a.zaman)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      <label className="kutu"><input type="checkbox" checked={hepsi} onChange={(e) => setHepsi(e.target.checked)} /> Bildirim gelmeyen alanları da göster</label>
    </>
  )
}
