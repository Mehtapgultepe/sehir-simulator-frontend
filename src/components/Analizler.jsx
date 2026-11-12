import { useState } from 'react'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { api } from '../api'
import Tablo from './Tablo'

const KRITIK_ADLARI = {
  yol: 'Yol', kisi_dakika_kaybi: 'Kişi-dakika kaybı', etkilenen_nufus: 'Etkilenen nüfus', kopan_nufus: 'Kopan nüfus',
  zarar_puani: 'Zarar puanı', etkilenen_kavsak: 'Etkilenen kavşak', kopan_kavsak: 'Kopan kavşak', darbogaz_skoru: 'Darboğaz skoru',
}

export function KritikYollar({ kritik }) {
  if (!kritik?.var) return null
  const satirlar = kritik.yollar.map((r, i) => {
    const s = { '#': i + 1 }
    Object.entries(KRITIK_ADLARI).forEach(([k, ad]) => { if (r[k] !== undefined) s[ad] = r[k] })
    return s
  })
  return (
    <section className="kart">
      <h2>Kapanırsa en çok zarar verecek yollar</h2>
      <p className="not">Her ana cadde tek başına kapatılıp tüm kavşakların hastaneye erişimi yeniden hesaplandı.
        Kişi-dakika kaybı = etkilenen her kişinin süresindeki artışın toplamı (kopan kişi 30 dk sayılır). Darboğaz
        skoru: yolun en kısa rotalarda ne kadar sık kullanıldığı. (Sabit ×{kritik.trafik_carpani} trafik çarpanıyla.)</p>
      <Tablo satirlar={satirlar} />
    </section>
  )
}

export function Simulasyon({ saat, nufusVar, sonuc, setSonuc }) {
  const [oranlar, setOranlar] = useState([5, 10, 20, 30])
  const [tekrar, setTekrar] = useState(10)
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState(null)
  const birim = nufusVar ? 'nüfus' : 'kavşak'
  const degistir = (o) => setOranlar(oranlar.includes(o) ? oranlar.filter((x) => x !== o) : [...oranlar, o].sort((a, b) => a - b))
  const calistir = async () => {
    setYukleniyor(true); setHata(null)
    try { setSonuc(await api.simulasyon(oranlar, tekrar, saat)) } catch (e) { setHata(e.message) } finally { setYukleniyor(false) }
  }
  const satirlar = sonuc?.map((r) => ({
    'Kapalı yol (%)': r.kapali_yol_yuzde,
    [`Hastaneden kopan ${birim}, ortalama (%)`]: r.ort_kopan_yuzde,
    [`Hastaneden kopan ${birim}, en kötü (%)`]: r.en_kotu_kopan_yuzde,
    'Ulaşabilenlerin ortalama süresi (dk)': r.ort_sure_dk,
  }))
  return (
    <section className="kart">
      <h2>Çoklu senaryo simülasyonu (dayanıklılık eğrisi)</h2>
      <p className="not">Yolların belirli bir yüzdesi rastgele kapatılır; her oran birçok kez tekrarlanıp ortalama alınır (Monte Carlo).</p>
      <div className="iki-kolon">
        <div>
          <label>Kapalı yol oranları (%)</label>
          <div className="secim yatay">
            {[5, 10, 20, 30, 40, 50].map((o) => (
              <label key={o}><input type="checkbox" checked={oranlar.includes(o)} onChange={() => degistir(o)} /> {o}</label>
            ))}
          </div>
        </div>
        <div>
          <label>Her oran için tekrar: {tekrar}</label>
          <input type="range" min="3" max="30" value={tekrar} onChange={(e) => setTekrar(Number(e.target.value))} />
        </div>
      </div>
      <button onClick={calistir} disabled={!oranlar.length || yukleniyor}>{yukleniyor ? 'Çalışıyor…' : 'Simülasyonu çalıştır'}</button>
      {hata && <p className="mesaj hata">{hata}</p>}
      {sonuc && (
        <>
          <div className="grafik">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={sonuc} margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
                <CartesianGrid stroke="#e3e0d8" />
                <XAxis dataKey="kapali_yol_yuzde" unit="%" />
                <YAxis unit="%" />
                <Tooltip />
                <Legend />
                <Line dataKey="ort_kopan_yuzde" name={`Kopan ${birim}, ortalama`} stroke="#2166ac" strokeWidth={2} />
                <Line dataKey="en_kotu_kopan_yuzde" name={`Kopan ${birim}, en kötü`} stroke="#b4501a" strokeWidth={2} strokeDasharray="5 4" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <Tablo satirlar={satirlar} />
        </>
      )}
    </section>
  )
}

export function Saatlik({ kapali, saat, sonuc, setSonuc }) {
  const [yukleniyor, setYukleniyor] = useState(false)
  const calistir = async () => {
    setYukleniyor(true)
    try { setSonuc(await api.saatlik(kapali, saat)) } finally { setYukleniyor(false) }
  }
  const senaryoVar = sonuc?.some((r) => r.senaryo_dk !== undefined)
  return (
    <section className="kart">
      <h2>Günün saatine göre hastaneye erişim</h2>
      <p className="not">24 saatin her biri için ilçe ortalaması (kişi başı dakika); kapalı yol varsa senaryo da çizilir.</p>
      <button onClick={calistir} disabled={yukleniyor}>{yukleniyor ? 'Hesaplanıyor…' : '24 saati hesapla'}</button>
      {sonuc && (
        <div className="grafik">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={sonuc} margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
              <CartesianGrid stroke="#e3e0d8" />
              <XAxis dataKey="saat" tickFormatter={(h) => `${String(h).padStart(2, '0')}:00`} />
              <YAxis unit=" dk" />
              <Tooltip labelFormatter={(h) => `${String(h).padStart(2, '0')}:00`} />
              <Legend />
              <Line dataKey="normal_dk" name="Normal" stroke="#2166ac" strokeWidth={2} dot={false} />
              {senaryoVar && <Line dataKey="senaryo_dk" name="Senaryo" stroke="#b4501a" strokeWidth={2} dot={false} />}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}
