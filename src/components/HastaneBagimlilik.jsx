import { useState } from 'react'
import { api } from '../api'
import { sayi } from '../bicim'
import Gosterge from './Gosterge'
import Tablo from './Tablo'

// Bir hastane devre dışı kalırsa (hasar, kapanan yollar) ilçenin ne kaybedeceği ve hastaneye giden kritik yollar
export default function HastaneBagimlilik({ kapali, saat, nufusVar, sonuc: r, setSonuc, erisim, setErisim, onParcalariKapat, onOdak }) {
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState(null)
  const [secili, setSecili] = useState('')
  const calistir = async (fn) => {
    setYukleniyor(true); setHata(null)
    try { await fn() } catch (e) { setHata(e.message) } finally { setYukleniyor(false) }
  }
  const hesapla = () => calistir(async () => {
    const s = await api.hastaneBagimlilik(kapali, saat)
    setSonuc(s)
    if (!secili && s.hastaneler?.length) setSecili(String(s.hastaneler[0].dugum))
  })
  const yollariGoster = () => calistir(async () => {
    const e = await api.hastaneErisim(Number(secili), kapali, saat, 5)
    setErisim(e)
    if (e.konum) onOdak(e.konum)
  })
  const ilk = r?.hastaneler?.[0]
  const birim = nufusVar ? 'kişi' : 'kavşak'

  return (
    <section className="kart">
      <h2>Hastane bağımlılığı</h2>
      <p className="not">Her hastane tek tek devre dışı bırakılır: hizmet verdiği {birim} bir sonraki en yakın hastaneye
        yönlenir. Kişi-dakika kaybı = süre artışlarının toplamı (hiç hastaneye ulaşamayan {r?.kopma_cezasi_dk ?? 30} dk
        sayılır). Hangi hastanenin ve ona giden hangi yolların korunması gerektiğini gösterir.</p>
      <button onClick={hesapla} disabled={yukleniyor}>{yukleniyor && !r ? 'Hesaplanıyor…' : 'Hastane bağımlılığını hesapla'}</button>
      {hata && <p className="mesaj hata">{hata}</p>}
      {ilk && (
        <>
          <div className="gostergeler">
            <Gosterge baslik="En kritik hastane" deger={ilk.Hastane} />
            <Gosterge baslik={`Hizmet ettiği ${birim}`} deger={sayi(ilk['Hizmet ettiği nüfus'])} />
            <Gosterge baslik="Kapanırsa süre artışı" deger={`+${sayi(ilk['Süre artışı (dk)'], 1)} dk`}
              aciklama={`Yedek: ${ilk['Yedek hastane'] || 'yok'}`} />
          </div>
          <Tablo satirlar={r.hastaneler} enFazla={15} />
          {r.hastaneler.length > 15 && <p className="not">İlk 15 hastane gösteriliyor; tamamı Excel raporunda.</p>}

          <h3>Hastaneye giden kritik yollar</h3>
          <p className="not">Seçilen hastaneye en çok {birim} taşıyan yollar. Bu yollar kapanırsa hastaneye ulaşım
            en çok bunlardan etkilenir; haritada turuncu gösterilir.</p>
          <div className="satir hastane-secimi">
            <select value={secili} onChange={(e) => { setSecili(e.target.value); setErisim(null) }} aria-label="Hastane">
              {r.hastaneler.map((h) => <option key={h.dugum} value={h.dugum}>{h.Hastane}</option>)}
            </select>
            <button onClick={yollariGoster} disabled={!secili || yukleniyor}>Yolları göster</button>
          </div>
          {erisim?.yollar?.length > 0 && (
            <>
              <Tablo satirlar={erisim.yollar.map((y, i) => ({ '#': i + 1, Yol: y.yol, [`Taşınan ${birim}`]: y.tasinan_kisi }))} />
              <button className="ikincil" onClick={() => onParcalariKapat(erisim.yollar.flatMap((y) => y.parcalar),
                `${erisim.hastane} erişim yolları kapatıldı (test)`)}>Bu yolları kapat ve etkisini gör</button>
            </>
          )}
          {erisim && !erisim.yollar?.length && <p className="not">Bu hastaneye yol üzerinden ulaşan {birim} yok.</p>}
        </>
      )}
    </section>
  )
}
