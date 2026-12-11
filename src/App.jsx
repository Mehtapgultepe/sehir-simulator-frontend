import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { api } from './api'
import { mesafe } from './bicim'

// [[enlem, boylam], ...] çizgisinin uzunluğu (m)
const rotaUzunlugu = (k) => k.slice(1).reduce((t, [y2, x2], i) => {
  const [y1, x1] = k[i]
  const kx = 111320 * Math.cos(((y1 + y2) / 2) * Math.PI / 180)
  return t + Math.hypot((x2 - x1) * kx, (y2 - y1) * 110540)
}, 0)
import PlanlamaSekmeleri from './components/PlanlamaSekmeleri'
import { KritikYollar, Saatlik, Simulasyon } from './components/Analizler'
import HastaneBagimlilik from './components/HastaneBagimlilik'
import { kirilganRenkleri } from './components/KirilganGruplar'
import YoneticiOzeti from './components/YoneticiOzeti'
import Gostergeler from './components/Gostergeler'
import Harita from './components/Harita'
import RaporButonu from './components/RaporButonu'
import SenaryoPaneli from './components/SenaryoPaneli'
import Tablo from './components/Tablo'
import UstPanel from './components/UstPanel'
import YardimPaneli from './components/YardimPaneli'
import { Bildirim, HosGeldin } from './components/Bildirim'

const HOSGELDIN_ANAHTARI = 'sehir-simulator-hosgeldin'

// Pilot ölçümleri Excel'de iki sütunlu tablo olarak: Ölçüm – Değer
function pilotSatirlari(o) {
  const s = []
  const ekle = (Ölçüm, Değer) => s.push({ Ölçüm, Değer: Değer ?? '—' })
  ekle('Ölçüm başlangıcı', o.olcum.baslangic)
  ekle('Rota isteği', o.olcum.rota_istegi)
  ekle('Rota bulunma oranı (%)', o.olcum.basari_yuzde)
  ekle('Rota bulunamadı', o.olcum.rota_bulunamadi)
  ekle('Geçersiz nokta (ilçe dışı vb.)', o.olcum.rota_hata)
  ekle('Yanıt süresi medyan (ms)', o.olcum.yanit_medyan_ms)
  ekle('Yanıt süresi %95 (ms)', o.olcum.yanit_p95_ms)
  ekle('Ortalama yürüyüş süresi (dk)', o.olcum.ort_yurume_dk)
  Object.entries(o.olcum.profil).forEach(([k, n]) => ekle(`Rota isteği – ${k}`, n))
  ekle('Çevrimdışı paket indirme', o.olcum.paket_indirme)
  ekle('Bildirim (toplam)', o.bildirim.toplam)
  ekle('Bildirim onaylanan', o.bildirim.onaylanan)
  ekle('Bildirim reddedilen', o.bildirim.reddedilen)
  ekle('Bildirim karar süresi medyan (dk)', o.bildirim.karar_medyan_dk)
  ekle('Çevrimdışıyken yazılıp gönderilen bildirim', o.bildirim.cevrimdisi_kuyruktan)
  ekle('Anket yanıtı', o.geri_bildirim.toplam)
  Object.values(o.geri_bildirim.sorular).forEach((q) => {
    ekle(`${q.soru} – ortalama (1–5)`, q.ortalama)
    ekle(`${q.soru} – olumlu yanıt (%)`, q.olumlu_yuzde)
  })
  ekle('Dolu işaretli toplanma alanı', o.saha.dolu_alan)
  ekle('Kapalı işaretli toplanma alanı', o.saha.kapali_alan)
  ekle('Aktif duyuru', o.saha.aktif_duyuru)
  ekle('İhtiyaç bildiren toplanma alanı', o.saha.ihtiyac_raporlu_alan)
  ekle('Anlık uyarı abonesi', o.saha.anlik_uyari_abone)
  ekle('Arama-kurtarma: ekip bekleyen', o.arama_kurtarma.yeni)
  ekle('Arama-kurtarma: atandı / müdahalede', `${o.arama_kurtarma.atandi} / ${o.arama_kurtarma.mudahalede}`)
  ekle('Arama-kurtarma: tamamlanan', o.arama_kurtarma.tamamlandi)
  ekle('Arama-kurtarma: ekip atama medyan (dk)', o.arama_kurtarma.atama_medyan_dk)
  ekle('Arama-kurtarma: tamamlanma medyan (dk)', o.arama_kurtarma.tamamlama_medyan_dk)
  return s
}
function hosgeldinGorulduMu() {
  try { return localStorage.getItem(HOSGELDIN_ANAHTARI) === '1' } catch (e) { return false }
}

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
  const [bolumBas, setBolumBas] = useState(null)      // "Bölüm" modunda ilk tıklanan nokta
  const [yaricap, setYaricap] = useState(150)          // "Çevre" modunda kapatılacak yarıçap (m)
  const [alanIzleri, setAlanIzleri] = useState([])     // kapatılan çevreler (haritada daire)
  const [sayfa, setSayfa] = useState('senaryo')
  const [hesaplaniyor, setHesaplaniyor] = useState(false)
  const [senaryo, setSenaryo] = useState(null)
  const [mesaj, setMesaj] = useState(null)
  const [tahliyeNokta, setTahliyeNokta] = useState(null)
  const [tahliye, setTahliye] = useState(null)
  const [canli, setCanli] = useState(false)
  const [canliDurum, setCanliDurum] = useState(null)
  const [canliSurum, setCanliSurum] = useState(0)
  const [canliYenileniyor, setCanliYenileniyor] = useState(false)
  const [bildirim, setBildirim] = useState(null)
  const [odak, setOdak] = useState(null)
  const [hosgeldin, setHosgeldin] = useState(!hosgeldinGorulduMu())
  const etkinSaat = canli ? -1 : saat  // API'ye giden saat: -1 = canlı trafik
  const saatYazi = canli ? `Canlı${canliDurum?.guncelleme ? ` · ${canliDurum.guncelleme}` : ''}` : `${String(saat).padStart(2, '0')}:00`
  const kapaliRef = useRef([])
  kapaliRef.current = kapali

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
  const [kirilganSonuc, setKirilganSonuc] = useState(null)
  const [kirilganGoster, setKirilganGoster] = useState(true)
  const [bagimlilikSonuc, setBagimlilikSonuc] = useState(null)
  const [erisimSonuc, setErisimSonuc] = useState(null)
  const [ozetSonuc, setOzetSonuc] = useState(null)
  const [bildirimListe, setBildirimListe] = useState(null)
  const [bildirimGoster, setBildirimGoster] = useState(true)
  const [pilotVeri, setPilotVeri] = useState(null)
  const [alanDurumlari, setAlanDurumlari] = useState(null)
  const [ihtiyacVeri, setIhtiyacVeri] = useState(null)
  const [akVeri, setAkVeri] = useState(null)
  const [duyuruListe, setDuyuruListe] = useState(null)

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
    setHesaplaniyor(true)
    api.senaryo(kapali, etkinSaat).then((s) => {
      if (iptal) return
      setSenaryo(s)
      if (canli) api.canliDurum().then(setCanliDurum).catch(() => {})
    })
      .catch((e) => {
        if (canli) { setCanli(false); setMesaj({ tur: 'uyari', metin: `${e.message} Saat seçimine dönüldü.` }) }
        else setMesaj({ tur: 'hata', metin: e.message })
      })
      .finally(() => { if (!iptal) setHesaplaniyor(false) })
    return () => { iptal = true }
  }, [bilgi, kapali, etkinSaat, canliSurum])

  // Tahliye noktası seçiliyse senaryo değişince rotalar da güncellenir
  useEffect(() => {
    if (!tahliyeNokta) return
    api.tahliye(tahliyeNokta.lat, tahliyeNokta.lng, kapali, etkinSaat).then(setTahliye)
      .catch((e) => setMesaj({ tur: 'hata', metin: e.message }))
  }, [tahliyeNokta, kapali, etkinSaat, canliSurum])

  useEffect(() => {
    if (bilgi?.kritik_var) api.kritik(kritikAdet).then(setKritik).catch(() => setKritik(null))
  }, [bilgi, kritikAdet])

  useEffect(() => {
    if (riskGoster && !riskler) api.riskler().then((r) => setRiskler(r.siniflar)).catch(() => setRiskGoster(false))
  }, [riskGoster, riskler])

  const parcaAdlari = useMemo(() => (yollar ? yollar.features.map((f) => f.properties.ad) : []), [yollar])
  const parcaAdlariRef = useRef([])
  parcaAdlariRef.current = parcaAdlari

  // Kapatılan çevreler: parçaları hâlâ kapalı olanlar haritada daire olarak görünür
  const gorunenAlanlar = useMemo(() => {
    const k = new Set(kapali)
    return alanIzleri.filter((a) => a.parcalar.every((p) => k.has(p)))
  }, [alanIzleri, kapali])

  const kirilganRenk = useMemo(() => (kirilganGoster ? kirilganRenkleri(kirilganSonuc) : null), [kirilganGoster, kirilganSonuc])
  const vurguSet = useMemo(() => (erisimSonuc?.yollar?.length
    ? new Set(erisimSonuc.yollar.flatMap((y) => y.parcalar)) : null), [erisimSonuc])

  const kritikSet = useMemo(() => (kritikGoster && kritik?.var
    ? new Set(kritik.yollar.flatMap((y) => y.parcalar)) : null), [kritikGoster, kritik])

  // ---------------------------------------------------------------- etkileşim
  // Kapalı yolları değiştirir ve "Geri al" bildirimi gösterir
  const kapaliDegistir = useCallback((yeni, metin) => {
    const onceki = kapaliRef.current
    setKapali(yeni)
    setMesaj(null)
    setBildirim({ metin, geriAl: () => { setKapali(onceki); setBildirim(null) }, zaman: Date.now() })
  }, [])

  useEffect(() => { setBolumBas(null) }, [mod])

  const onTik = useCallback(async ({ lat, lng }) => {
    try {
      if (mod === 'tahliye') {
        setTahliyeNokta({ lat, lng })
        return
      }
      if (mod === 'bolum') {
        if (!bolumBas) { setBolumBas({ lat, lng }); return }
        setBolumBas(null)
        const r = await api.yolBolumuNokta({ lat: bolumBas.lat, lon: bolumBas.lng }, { lat, lon: lng })
        parcalariKapat(r.parcalar, `${r.ad}: bölüm kapatıldı (${mesafe(r.uzunluk_m)}, ${r.parcalar.length} parça)`)
        return
      }
      if (mod === 'alan') {
        const r = await api.alanKapat(lat, lng, yaricap)
        parcalariKapat(r.parcalar, `${r.yaricap_m} m çevre kapatıldı: ${r.parcalar.length} parça, ${r.yollar.length} yol`)
        setAlanIzleri((a) => [...a, { merkez: [lat, lng], r: r.yaricap_m, parcalar: r.parcalar }])
        return
      }
      const { parca } = await api.enYakinYol(lat, lng)
      const k = kapaliRef.current
      const ad = parcaAdlariRef.current[parca] || 'Yol'
      if (k.includes(parca)) kapaliDegistir(k.filter((p) => p !== parca), `${ad} açıldı`)
      else kapaliDegistir([...k, parca], `${ad} kapatıldı`)
    } catch (e) { setMesaj({ tur: 'hata', metin: e.message }) }
  }, [mod, kapaliDegistir, bolumBas, yaricap])

  const parcalariKapat = (parcalar, metin) =>
    kapaliDegistir(Array.from(new Set([...kapaliRef.current, ...parcalar])), metin)
  const parcalariAc = (parcalar, metin) => {
    const acilacak = new Set(parcalar)
    kapaliDegistir(kapaliRef.current.filter((p) => !acilacak.has(p)), metin)
  }

  const onSenaryoAc = (r) => {
    setCanli(false); setSaat(r.saat)
    kapaliDegistir(r.kapali, `“${r.ad}” senaryosu açıldı`)
    setTahliyeNokta(null); setTahliye(null)
  }

  const onYolBolumu = async (ad, bas, bit) => {
    try {
      const r = await api.yolBolumu(ad, bas, bit)
      parcalariKapat(r.parcalar, `${ad}: ${bas} – ${bit} arası kapatıldı (${mesafe(r.uzunluk_m)}, ${r.parcalar.length} parça)`)
    } catch (e) { setMesaj({ tur: 'hata', metin: e.message }) }
  }

  const onYolAra = async (ad) => {
    try {
      const { parcalar } = await api.yolAra(ad)
      parcalariKapat(parcalar, `${ad} kapatıldı (${parcalar.length} parça)`)
    } catch (e) { setMesaj({ tur: 'hata', metin: e.message }) }
  }

  const onHazir = async (id) => {
    try {
      if (id === 'ornek') return onYolAra(bilgi.ornek_yol)
      const n = id === 'kritik3' ? 3 : 10
      const k = await api.kritik(n)
      parcalariKapat(k.yollar.flatMap((y) => y.parcalar), `En kritik ${n} yol kapatıldı`)
    } catch (e) { setMesaj({ tur: 'hata', metin: e.message }) }
  }

  const onCanliYenile = async () => {
    setCanliYenileniyor(true)
    try { setCanliDurum(await api.canliYenile()); setCanliSurum((x) => x + 1) } catch (e) { setMesaj({ tur: 'hata', metin: e.message }) } finally { setCanliYenileniyor(false) }
  }

  const onAdresSec = (a) => {
    setOdak([a.lat, a.lng])
    setMod('tahliye')
    setTahliyeNokta({ lat: a.lat, lng: a.lng })
  }

  const hosgeldinKapat = () => {
    setHosgeldin(false)
    try { localStorage.setItem(HOSGELDIN_ANAHTARI, '1') } catch (e) { /* tarayıcı izin vermiyor */ }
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
    ['İlçe', bilgi.ilce], ['Saat', saatYazi],
    ['Trafik verisi', canli ? 'Canlı trafik ölçümü' : bilgi.trafik.kaynak === 'İBB' ? 'Geçmiş saatlik trafik ortalaması' : 'Varsayımsal saat profili'],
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
    'Kırılgan gruplar': kirilganSonuc?.var ? kirilganSonuc.mahalleler : null,
    'Hastane bağımlılığı': bagimlilikSonuc?.hastaneler,
    'Hastane erişim yolları': erisimSonuc?.yollar?.map((y, i) => ({
      Hastane: erisimSonuc.hastane, Sıra: i + 1, Yol: y.yol, 'Taşınan kişi': y.tasinan_kisi,
    })),
    'Vatandaş bildirimleri': bildirimListe?.map((b) => ({
      Tarih: b.olusturma, Durum: b.durum, Tür: b.tur_ad, Yol: b.yol_adi, Enlem: b.lat, Boylam: b.lon,
      Açıklama: b.aciklama, Fotoğraf: b.foto ? 'var' : 'yok', 'Karar notu': b.karar_notu,
    })),
    'Pilot ölçümleri': pilotVeri?.ozet ? pilotSatirlari(pilotVeri.ozet) : null,
    'Anket yanıtları': pilotVeri?.anket?.kayitlar?.map((k) => ({
      Zaman: k.zaman, 'Rota kolay mı (1–5)': k.puanlar.kolay ?? null, 'Rotaya güven (1–5)': k.puanlar.guven ?? null,
      'Afette kullanır mı (1–5)': k.puanlar.kullanir ?? null, Profil: k.profil, Cihaz: k.cihaz,
      'Rota gösterildi': k.rota_gosterildi, Yorum: k.yorum,
    })),
    'Toplanma alanı durumu': alanDurumlari?.filter((a) => a.durum !== 'acik').map((a) => ({
      Alan: a.ad, Durum: a.durum, Not: a.not, Zaman: a.zaman, Enlem: a.konum[0], Boylam: a.konum[1],
    })),
    'Toplanma alanı ihtiyaçları': ihtiyacVeri?.alanlar?.filter((a) => a.zaman).map((a) => ({
      Alan: a.ad, Durum: a.durum, Kişi: a.kisi, Kapasite: a.kapasite_kisi, 'Doluluk (%)': a.doluluk, 'Bakım gereken': a.kirilgan,
      ...Object.fromEntries(Object.entries(ihtiyacVeri.kategoriler).map(([k, ad]) => [ad, ihtiyacVeri.duzeyler[a.ihtiyaclar[k] ?? 0]])),
      Not: a.not, Güncelleme: a.zaman, Enlem: a.konum[0], Boylam: a.konum[1],
    })),
    'Arama-kurtarma': akVeri?.bildirimler?.map((b) => ({
      Öncelik: b.oncelik, Durum: akVeri.durumlar[b.ak_durum], Ekip: b.ekip || '', 'Enkaz altında kalan': b.mahsur || '',
      Bildirim: b.olusturma, 'Son güncelleme': b.ak_gecmis?.length ? b.ak_gecmis[b.ak_gecmis.length - 1].zaman : '',
      Yol: b.yol_adi, Enlem: b.lat, Boylam: b.lon, Açıklama: b.aciklama, 'Puan gerekçesi': (b.gerekce || []).join('; '),
    })),
    Duyurular: duyuruListe?.map((d) => ({
      Yayın: d.olusturma, Bitiş: d.bitis || 'süresiz', Seviye: d.seviye, Aktif: d.aktif, Metin: d.metin,
    })),
    'Yönetici özeti': ozetSonuc ? [
      ...ozetSonuc.paragraflar.map((m) => ({ Bölüm: 'Özet', Metin: m })),
      ...ozetSonuc.oneriler.map((m) => ({ Bölüm: 'Öneri', Metin: m })),
    ] : null,
    'Tahliye rotaları': tahliye?.rotalar?.map((r, i) => {
      const k = r.koordinatlar || []
      return {
        Sıra: i + 1, Hedef: r.hedef, 'Süre (dk)': r.dakika, 'Uzunluk (km)': Math.round(rotaUzunlugu(k) / 100) / 10,
        'Başlangıç enlem': k[0]?.[0], 'Başlangıç boylam': k[0]?.[1],
        'Varış enlem': k[k.length - 1]?.[0], 'Varış boylam': k[k.length - 1]?.[1],
        'Rota noktaları': k.map(([y, x]) => `${y},${x}`).join(' '),
      }
    }),
  }

  const tumunuAc = () => kapaliDegistir([], 'Tüm yollar açıldı')

  return (
    <div className="uygulama">
      <UstPanel bilgi={bilgi} sayfa={sayfa} setSayfa={setSayfa} saatYazi={saatYazi} canli={canli} kapaliSayisi={kapali.length}
        hesaplaniyor={hesaplaniyor} onTumunuAc={tumunuAc} />
      <div className="govde">
        <aside className="panel">
          {sayfa === 'senaryo' && (
            <SenaryoPaneli
              bilgi={bilgi} saat={saat} setSaat={setSaat}
              canli={canli} setCanli={setCanli} canliDurum={canliDurum} canliYenileniyor={canliYenileniyor} onCanliYenile={onCanliYenile}
              kapali={kapali} parcaAdlari={parcaAdlari} onYolAra={onYolAra} onYolBolumu={onYolBolumu} onTumunuAc={tumunuAc} onHazir={onHazir}
              onGrupAc={(ps) => kapaliDegistir(kapali.filter((p) => !ps.includes(p)), `${parcaAdlari[ps[0]] || 'Yol'} açıldı`)}
              onAdresSec={onAdresSec} mesaj={mesaj} onSenaryoAc={onSenaryoAc}
              kritikGoster={kritikGoster} setKritikGoster={setKritikGoster} kritikAdet={kritikAdet} setKritikAdet={setKritikAdet}
              mahalleGoster={mahalleGoster} setMahalleGoster={setMahalleGoster}
              riskGoster={riskGoster} setRiskGoster={setRiskGoster}
              senaryo={senaryo} tahliye={tahliye} mod={mod}
              onTahliyeTemizle={() => { setTahliyeNokta(null); setTahliye(null) }}
            />
          )}
          {sayfa === 'planlama' && (
            <div className="panel-icerik">
              <PlanlamaSekmeleri
                kapali={kapali} saat={etkinSaat} nufusVar={bilgi.nufus.var}
                toplanmaSonuc={toplanmaSonuc} setToplanmaSonuc={setToplanmaSonuc}
                hastaneSonuc={hastaneSonuc} setHastaneSonuc={setHastaneSonuc}
                afetSonuc={afetSonuc} setAfetSonuc={setAfetSonuc} riskGoster={riskGoster} setRiskGoster={setRiskGoster}
                oneriSonuc={oneriSonuc} setOneriSonuc={setOneriSonuc}
                bilgi={bilgi} kirilganSonuc={kirilganSonuc} setKirilganSonuc={setKirilganSonuc}
                kirilganGoster={kirilganGoster} setKirilganGoster={setKirilganGoster}
                bildirimListe={bildirimListe} setBildirimListe={setBildirimListe}
                bildirimGoster={bildirimGoster} setBildirimGoster={setBildirimGoster}
                onParcalariKapat={parcalariKapat} onParcalariAc={parcalariAc}
                pilotVeri={pilotVeri} setPilotVeri={setPilotVeri}
                alanDurumlari={alanDurumlari} setAlanDurumlari={setAlanDurumlari}
                ihtiyacVeri={ihtiyacVeri} setIhtiyacVeri={setIhtiyacVeri} akVeri={akVeri} setAkVeri={setAkVeri}
                duyuruListe={duyuruListe} setDuyuruListe={setDuyuruListe}
              />
            </div>
          )}
          {sayfa === 'analiz' && (
            <div className="panel-icerik">
              <KritikYollar kritik={kritik} />
              <HastaneBagimlilik kapali={kapali} saat={etkinSaat} nufusVar={bilgi.nufus.var}
                sonuc={bagimlilikSonuc} setSonuc={setBagimlilikSonuc} erisim={erisimSonuc} setErisim={setErisimSonuc}
                onParcalariKapat={parcalariKapat} onOdak={setOdak} />
              <Simulasyon saat={etkinSaat} nufusVar={bilgi.nufus.var} sonuc={simSonuc} setSonuc={setSimSonuc} />
              <Saatlik kapali={kapali} saat={saat} sonuc={saatlikSonuc} setSonuc={setSaatlikSonuc} />
            </div>
          )}
          {sayfa === 'rapor' && (
            <div className="panel-icerik">
              <section className="kart">
                <h2>Senaryo özeti</h2>
                <Tablo satirlar={ozet.map(([Bilgi, Değer]) => ({ Bilgi, Değer }))} />
                <p className="not">Rapora eklenecek tablolar: {Object.entries(sayfalar).filter(([, v]) => v && v.length).map(([k]) => k).join(', ') || 'henüz yok'}.
                  Diğer sekmelerde çalıştırdığınız analizler de rapora girer.</p>
              </section>
              <YoneticiOzeti kapali={kapali} saat={etkinSaat} bilgi={bilgi} sonuc={ozetSonuc} setSonuc={setOzetSonuc} />
              <RaporButonu ozet={ozet} sayfalar={sayfalar} dosyaAdi={`planlama_raporu_${canli ? 'canli' : `${String(saat).padStart(2, '0')}00`}.xlsx`} />
            </div>
          )}
          {sayfa === 'yardim' && <YardimPaneli bilgi={bilgi} />}
        </aside>

        <main className="harita-alani">
          {/* Göstergeler ve araç çubuğu haritanın üstünde ayrı şeritlerdir: hiçbir ekran boyutunda haritadaki öğelerle çakışmaz */}
          <div className="harita-ust">
            <Gostergeler senaryo={senaryo} />
          </div>
          <div className="arac-cubugu">
            <div className="mod-secici" role="group" aria-label="Haritaya tıklayınca">
              <button className={mod === 'kapat' ? 'aktif' : ''} onClick={() => setMod('kapat')}
                title="Tıklanan parçayı (iki kavşak arası) kapatır ya da açar">⛔ Parça<span className="uzun"> kapat / aç</span></button>
              <button className={mod === 'bolum' ? 'aktif' : ''} onClick={() => setMod('bolum')}
                title="Aynı yol üzerinde iki noktaya tıklayın: aradaki bölüm kapanır">↔ Bölüm</button>
              <button className={mod === 'alan' ? 'aktif' : ''} onClick={() => setMod('alan')}
                title="Bir noktanın çevresindeki tüm yolları kapatır (enkaz, kaza)">◎ Çevre</button>
              <button className={mod === 'tahliye' ? 'aktif' : ''} onClick={() => setMod('tahliye')}>⚑ Tahliye</button>
            </div>
            {mod === 'bolum' && (
              <div className="mod-ipucu">
                <span>{bolumBas ? <><b>2/2</b> Bölümün bitişine, aynı yol üzerinde tıklayın.</> : <><b>1/2</b> Kapatılacak bölümün başlangıcına tıklayın.</>}</span>
                {bolumBas && <button className="ikincil" onClick={() => setBolumBas(null)}>İptal</button>}
              </div>
            )}
            {mod === 'alan' && (
              <div className="mod-ipucu">
                <span>Enkaz, kaza ya da çökme noktasına tıklayın; çevresindeki tüm yollar kapanır.</span>
                <select value={yaricap} onChange={(e) => setYaricap(Number(e.target.value))} aria-label="Yarıçap">
                  {[50, 100, 150, 250, 500].map((r) => <option key={r} value={r}>{r} m</option>)}
                </select>
              </div>
            )}
            {mod === 'tahliye' && (
              <div className="mod-ipucu"><span>Haritada tahliye edilecek noktaya tıklayın.</span></div>
            )}
          </div>
          <div className="harita-sahne">
            <Harita
              bilgi={bilgi} yollar={yollar} mahalleler={mahalleGoster ? mahalleler : null}
              parcaSure={senaryo?.parca_sure} kapali={kapali} kritikSet={kritikSet}
              riskler={riskGoster ? riskler : null} tahliye={tahliye}
              toplanmaSonuc={toplanmaSonuc} hastaneSonuc={hastaneSonuc} oneriler={oneriSonuc} onTik={onTik}
              odak={odak} canliOlcumler={canli ? canliDurum?.olcumler : null}
              bolumBas={bolumBas} alanlar={gorunenAlanlar}
              kirilganMahalleler={mahalleler} kirilganRenk={kirilganRenk}
              bildirimler={bildirimGoster ? bildirimListe : null} vurguSet={vurguSet}
            />
            {bildirim && <Bildirim key={bildirim.zaman} {...bildirim} onKapat={() => setBildirim(null)} />}
          </div>
          {hosgeldin && <HosGeldin onKapat={hosgeldinKapat} onYardim={() => { hosgeldinKapat(); setSayfa('yardim') }} />}
        </main>
      </div>
    </div>
  )
}
