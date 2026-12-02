import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from './api'
import { sayi } from './bicim'
import AfadSekmeleri from './components/AfadSekmeleri'
import { KritikYollar, Saatlik, Simulasyon } from './components/Analizler'
import Gostergeler from './components/Gostergeler'
import Harita from './components/Harita'
import Kenar from './components/Kenar'
import RaporButonu from './components/RaporButonu'
import Tablo from './components/Tablo'

export default function App() {
  // ---------------------------------------------------------------- başlangıç verisi
  const [bilgi, setBilgi] = useState(null)
  const [yollar, setYollar] = useState(null)
  const [mahalleler, setMahalleler] = useState(null)
  const [acilisHatasi, setAcilisHatasi] = useState(null)
  const [deneme, setDeneme] = useState(0)

  // ---------------------------------------------------------------- senaryo
  const [saat, setSaat] = useState(8)
  const [kapali, setKapali] = useState([])
  const [mod, setMod] = useState('kapat')
  const [senaryo, setSenaryo] = useState(null)
  const [mesaj, setMesaj] = useState(null)
  const [tahliyeNokta, setTahliyeNokta] = useState(null)
  const [tahliye, setTahliye] = useState(null)

  // ---------------------------------------------------------------- görünüm ve analizler
  const [mahalleGoster, setMahalleGoster] = useState(true)
  const [kritikGoster, setKritikGoster] = useState(false)
  const [kritikAdet, setKritikAdet] = useState(10)
  const [kritik, setKritik] = useState(null)
  const [riskGoster, setRiskGoster] = useState(false)
  const [riskler, setRiskler] = useState(null)
  const [toplanmaSonuc, setToplanmaSonuc] = useState(null)
  const [hastaneSonuc, setHastaneSonuc] = useState(null)
  const [afetSonuc, setAfetSonuc] = useState(null)
  const [oneriSonuc, setOneriSonuc] = useState(null)
  const [simSonuc, setSimSonuc] = useState(null)
  const [saatlikSonuc, setSaatlikSonuc] = useState(null)

  // Backend yeni açıldıysa yol ağı birkaç saniye içinde yüklenir: hata verince hemen pes etme, 2 dk boyunca yeniden dene
  useEffect(() => {
    let iptal = false
    let zamanlayici
    const yukle = (n) => {
      Promise.all([api.bilgi(), api.yollar(), api.mahalleler()])
        .then(([b, y, m]) => {
          if (iptal) return
          setBilgi(b); setYollar(y); setMahalleler(m.features?.length ? m : null)
          setSaat(b.varsayilan_saat); setAcilisHatasi(null)
        })
        .catch((e) => {
          if (iptal) return
          const veriYok = /veri_indir/.test(e.message)
          if (!veriYok && n < 40) {
            setDeneme(n + 1)
            zamanlayici = setTimeout(() => yukle(n + 1), 3000)
          } else setAcilisHatasi(e.message)
        })
    }
    yukle(0)
    return () => { iptal = true; clearTimeout(zamanlayici) }
  }, [])

  // Kapalı yollar ya da saat değişince erişim yeniden hesaplanır
  useEffect(() => {
    if (!bilgi) return
    let iptal = false
    api.senaryo(kapali, saat).then((s) => { if (!iptal) setSenaryo(s) })
      .catch((e) => setMesaj({ tur: 'hata', metin: e.message }))
    return () => { iptal = true }
  }, [bilgi, kapali, saat])

  // Tahliye noktası seçiliyse senaryo değişince rotalar da güncellenir
  useEffect(() => {
    if (!tahliyeNokta) return
    api.tahliye(tahliyeNokta.lat, tahliyeNokta.lng, kapali, saat).then(setTahliye)
      .catch((e) => setMesaj({ tur: 'hata', metin: e.message }))
  }, [tahliyeNokta, kapali, saat])

  useEffect(() => {
    if (bilgi?.kritik_var) api.kritik(kritikAdet).then(setKritik).catch(() => setKritik(null))
  }, [bilgi, kritikAdet])

  useEffect(() => {
    if (riskGoster && !riskler) api.riskler().then((r) => setRiskler(r.siniflar)).catch(() => setRiskGoster(false))
  }, [riskGoster, riskler])

  const kritikSet = useMemo(() => (kritikGoster && kritik?.var
    ? new Set(kritik.yollar.flatMap((y) => y.parcalar)) : null), [kritikGoster, kritik])

  // ---------------------------------------------------------------- etkileşim
  const onTik = useCallback(async ({ lat, lng }) => {
    try {
      if (mod === 'tahliye') {
        setTahliyeNokta({ lat, lng })
        return
      }
      const { parca } = await api.enYakinYol(lat, lng)
      setKapali((k) => (k.includes(parca) ? k.filter((p) => p !== parca) : [...k, parca]))
      setMesaj(null)
    } catch (e) { setMesaj({ tur: 'hata', metin: e.message }) }
  }, [mod])

  const onSenaryoAc = (r) => {
    setKapali(r.kapali); setSaat(r.saat); setMesaj(null)
    setTahliyeNokta(null); setTahliye(null)
  }

  const onYolAra = async (ad) => {
    try {
      const { parcalar } = await api.yolAra(ad)
      setKapali((k) => Array.from(new Set([...k, ...parcalar])))
      setMesaj({ tur: 'basari', metin: `${parcalar.length} yol parçası kapatıldı.` })
    } catch (e) { setMesaj({ tur: 'hata', metin: e.message }) }
  }

  // ---------------------------------------------------------------- ekran
  if (acilisHatasi) {
    return (
      <div className="ortala">
        <h1>Backend'e ulaşılamadı</h1>
        <p>{acilisHatasi}</p>
        <p className="not">
          Backend'in çalıştığından emin olun: <code>cd sehir-simulator-backend</code> ve
          {' '}<code>uvicorn api.main:app --port 8000</code>. Docker'da: <code>make baslat</code>.
          Veri yoksa önce <code>python veri_indir.py</code>.
        </p>
        <button onClick={() => window.location.reload()}>Tekrar dene</button>
      </div>
    )
  }
  if (!bilgi || !yollar) {
    return (
      <div className="ortala">
        <p>{deneme ? `Backend bekleniyor… (${deneme}. deneme)` : 'Yol ağı yükleniyor…'}</p>
        {deneme > 0 && <p className="not">Backend açılırken yol ağını yükler; bu birkaç saniye sürebilir.</p>}
      </div>
    )
  }

  const o = senaryo?.ozet
  const nf = o?.nufus
  const ozet = [
    ['İlçe', bilgi.ilce], ['Saat', `${String(saat).padStart(2, '0')}:00`],
    ['Trafik verisi', bilgi.trafik.kaynak === 'İBB' ? 'İBB saatlik verisi' : 'Varsayımsal saat profili'],
    ['Nüfus dağılımı', bilgi.nufus.var ? bilgi.nufus.yontem : 'Yok'],
    ['Hastane sayısı', bilgi.hastaneler.length], ['Kapalı yol parçası', kapali.length],
    ...(o ? [['Hastaneye ort. süre (dk)', o.ortalama_sure_sonra_dk], ['Süresi uzayan kavşak', o.etkilenen_kavsak],
      ['Hastaneden kopan kavşak', o.hastaneden_kopan_kavsak]] : []),
    ...(nf ? [['Kişi başı ort. süre (dk)', nf.ort_sure_sonra_dk], ['Süresi uzayan nüfus', nf.uzayan_nufus],
      ['Hastaneden kopan nüfus', nf.kopan_nufus], ['Kişi-dakika kaybı', nf.kisi_dakika_kaybi]] : []),
    ...(tahliye?.rotalar?.length ? [['Tahliye (en iyi rota)', `${tahliye.rotalar[0].dakika} dk → ${tahliye.rotalar[0].hedef}`]] : []),
  ]
  const sayfalar = {
    Mahalleler: senaryo?.mahalleler,
    'Toplanma alanları': toplanmaSonuc?.alanlar,
    'Toplanma - mahalleler': toplanmaSonuc?.mahalleler,
    'Hastane kapasitesi': hastaneSonuc?.hastaneler,
    'Hastane - mahalleler': hastaneSonuc?.mahalleler,
    'Afet - mahalleler': afetSonuc?.mahalleler,
    'Afet - özet': afetSonuc ? [afetSonuc.ozet] : null,
    'Yeni tesis önerisi': oneriSonuc?.oneriler?.map((r, i) => ({ Sıra: i + 1, Mahalle: r.mahalle, Enlem: r.konum[0], Boylam: r.konum[1], ...r })),
    'Kritik yollar': kritik?.yollar,
    'Dayanıklılık eğrisi': simSonuc,
    '24 saat': saatlikSonuc,
  }

  return (
    <div className="duzen">
      <Kenar
        bilgi={bilgi} saat={saat} setSaat={setSaat} mod={mod} setMod={setMod} kapali={kapali}
        onYolAra={onYolAra} onTumunuAc={() => { setKapali([]); setMesaj(null) }}
        kritikGoster={kritikGoster} setKritikGoster={setKritikGoster} kritikAdet={kritikAdet} setKritikAdet={setKritikAdet}
        mahalleGoster={mahalleGoster} setMahalleGoster={setMahalleGoster} mesaj={mesaj}
        onSenaryoAc={onSenaryoAc}
      />
      <main className="icerik">
        <p className="baslik-not">
          {bilgi.ilce} · {bilgi.hastaneler.length} hastane · saat {String(saat).padStart(2, '0')}:00 ·
          {kapali.length ? ` ${kapali.length} yol parçası kapalı` : ' normal durum'}
        </p>
        <Gostergeler senaryo={senaryo} />

        {mod === 'tahliye' && !tahliye && <p className="mesaj bilgi">Haritada tahliye başlangıç noktasına tıklayın.</p>}
        {tahliye?.rotalar?.length > 0 && (
          <p className="mesaj bilgi">
            Tahliye: {tahliye.rotalar.map((r, i) => `${['En iyi rota', '1. alternatif', '2. alternatif'][i]}: ${sayi(r.dakika, 1)} dk → ${r.hedef}`).join(' · ')}
            {' '}<button className="baglanti" onClick={() => { setTahliyeNokta(null); setTahliye(null) }}>temizle</button>
          </p>
        )}
        {tahliye && !tahliye.rotalar?.length && <p className="mesaj hata">Bu noktadan hiçbir toplanma alanına ulaşılamıyor.</p>}

        <Harita
          bilgi={bilgi} yollar={yollar} mahalleler={mahalleGoster ? mahalleler : null}
          parcaSure={senaryo?.parca_sure} kapali={kapali} kritikSet={kritikSet}
          riskler={riskGoster ? riskler : null} tahliye={tahliye}
          toplanmaSonuc={toplanmaSonuc} hastaneSonuc={hastaneSonuc} oneriler={oneriSonuc} onTik={onTik}
        />

        {senaryo?.mahalleler?.length > 0 && (
          <section className="kart">
            <h2>Mahallelere göre hastaneye erişim</h2>
            <p className="not">Saat {String(saat).padStart(2, '0')}:00 için nüfus ağırlıklı süreler. Nüfus dağılımı: {bilgi.nufus.yontem}.</p>
            <Tablo satirlar={senaryo.mahalleler}
              gizle={kapali.length ? [] : ['Senaryoda (dk)', 'Fark (dk)', 'Süresi uzayan nüfus', 'Hastaneden kopan nüfus']} />
          </section>
        )}

        <AfadSekmeleri
          kapali={kapali} saat={saat} nufusVar={bilgi.nufus.var}
          toplanmaSonuc={toplanmaSonuc} setToplanmaSonuc={setToplanmaSonuc}
          hastaneSonuc={hastaneSonuc} setHastaneSonuc={setHastaneSonuc}
          afetSonuc={afetSonuc} setAfetSonuc={setAfetSonuc} riskGoster={riskGoster} setRiskGoster={setRiskGoster}
          oneriSonuc={oneriSonuc} setOneriSonuc={setOneriSonuc}
        />
        <KritikYollar kritik={kritik} />
        <Simulasyon saat={saat} nufusVar={bilgi.nufus.var} sonuc={simSonuc} setSonuc={setSimSonuc} />
        <Saatlik kapali={kapali} saat={saat} sonuc={saatlikSonuc} setSonuc={setSaatlikSonuc} />
        <RaporButonu ozet={ozet} sayfalar={sayfalar} dosyaAdi={`afad_raporu_${String(saat).padStart(2, '0')}00.xlsx`} />
      </main>
    </div>
  )
}
