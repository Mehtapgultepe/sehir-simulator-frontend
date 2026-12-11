import { useEffect, useState } from 'react'
import { api } from '../api'
import { sayi } from '../bicim'
import Gosterge from './Gosterge'
import Tablo from './Tablo'
import KirilganGruplar from './KirilganGruplar'
import BildirimYonetimi from './BildirimYonetimi'
import PilotOlcumleri from './PilotOlcumleri'
import SahaYonetimi from './SahaYonetimi'
import AramaKurtarmaYonetimi from './AramaKurtarmaYonetimi'

const SEKMELER = ['Toplanma alanı kapasitesi', 'Hastane kapasitesi', 'Afet sonrası yol kapanması', 'Yeni tesis yeri önerisi',
  'Kırılgan gruplar', 'Vatandaş bildirimleri', 'Saha yönetimi', 'Arama-kurtarma', 'Pilot ve geri bildirim']
const SIDDET = { Hafif: 0.5, Orta: 1.0, Şiddetli: 1.5 }

function useIslem() {
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState(null)
  const calistir = async (fn) => {
    setYukleniyor(true); setHata(null)
    try { await fn() } catch (e) { setHata(e.message) } finally { setYukleniyor(false) }
  }
  return { yukleniyor, hata, calistir }
}

const Durum = ({ islem }) => (
  <>
    {islem.yukleniyor && <p className="not">Hesaplanıyor…</p>}
    {islem.hata && <p className="mesaj hata">{islem.hata}</p>}
  </>
)

export default function PlanlamaSekmeleri(p) {
  const [sekme, setSekme] = useState(0)
  return (
    <section className="kart">
      <h2>Afet planlama araçları</h2>
      <p className="not">Hepsi seçili saat ve kapalı yollarla hesaplanır.</p>
      <div className="sekmeler">
        {SEKMELER.map((s, i) => (
          <button key={s} className={i === sekme ? 'aktif' : ''} onClick={() => setSekme(i)}>{s}</button>
        ))}
      </div>
      <div className="sekme-icerik">
        {sekme === 0 && <Toplanma {...p} />}
        {sekme === 1 && <Hastane {...p} />}
        {sekme === 2 && <Afet {...p} />}
        {sekme === 3 && <YerOneri {...p} />}
        {sekme === 4 && <Kirilgan {...p} />}
        {sekme === 5 && (
          <BildirimYonetimi bilgi={p.bilgi} liste={p.bildirimListe} setListe={p.setBildirimListe}
            haritada={p.bildirimGoster} setHaritada={p.setBildirimGoster} onParcalariKapat={p.onParcalariKapat} />
        )}
        {sekme === 6 && (
          <SahaYonetimi alanlar={p.alanDurumlari} setAlanlar={p.setAlanDurumlari}
            duyurular={p.duyuruListe} setDuyurular={p.setDuyuruListe} saat={p.saat}
            onParcalariKapat={p.onParcalariKapat} onParcalariAc={p.onParcalariAc}
            ihtiyac={p.ihtiyacVeri} setIhtiyac={p.setIhtiyacVeri} />
        )}
        {sekme === 7 && <AramaKurtarmaYonetimi veri={p.akVeri} setVeri={p.setAkVeri} />}
        {sekme === 8 && <PilotOlcumleri veri={p.pilotVeri} setVeri={p.setPilotVeri} />}
      </div>
    </section>
  )
}

function Toplanma({ kapali, saat, toplanmaSonuc: r, setToplanmaSonuc }) {
  const islem = useIslem()
  const [alanlar, setAlanlar] = useState([])
  const [kayit, setKayit] = useState(null)

  useEffect(() => { api.toplanmaAlanlari().then(setAlanlar).catch(() => setAlanlar([])) }, [])

  const degistir = (i, deger) => setAlanlar(alanlar.map((a, j) => (
    j === i ? { ...a, alan_m2: deger === '' ? null : Math.max(0, Number(deger) || 0) } : a)))
  const kaydet = async () => {
    try {
      setAlanlar(await api.toplanmaAlanlariKaydet(alanlar))
      setKayit('Kaydedildi.')
      if (r?.var) setToplanmaSonuc(await api.toplanma(kapali, saat))
    } catch (e) { setKayit(e.message) }
  }
  const bilinen = alanlar.filter((a) => a.alan_m2).length

  return (
    <>
      <p className="not">Herkes yürüyerek en yakın toplanma alanına gider. Kapasite = alan ÷ 2 m² (resmî kişi başı
        2 m² hedefi). Haritada: yeşil normal, turuncu %80 üstü, kırmızı kapasite aşımı, gri büyüklüğü bilinmiyor.</p>
      <button onClick={() => islem.calistir(async () => setToplanmaSonuc(await api.toplanma(kapali, saat)))}>Hesapla</button>
      <Durum islem={islem} />
      {r && !r.var && <p className="mesaj uyari">Toplanma alanı verisi yok (backend'de <code>python veri_indir.py --toplanma</code>).</p>}
      {r?.var && (
        <>
          {!r.alan_bilgisi_var && (
            <p className="mesaj uyari">Alan büyüklükleri bilinmiyor. Aşağıdaki tablodan girin ya da resmî listeyi
              {' '}<code>python toplanma_alan_yukle.py liste.csv</code> ile yükleyin.</p>
          )}
          <div className="gostergeler">
            <Gosterge baslik="Toplanma alanı" deger={sayi(r.ozet.alan_sayisi)} aciklama={`${r.ozet.alani_bilinen} tanesinin büyüklüğü biliniyor`} />
            <Gosterge baslik="Kişi başı alan (ilçe)" deger={r.ozet.kisi_basi_m2 != null ? `${sayi(r.ozet.kisi_basi_m2, 2)} m²` : '—'}
              fark={r.ozet.kisi_basi_m2 != null ? r.ozet.kisi_basi_m2 - r.m2_kisi : null} tersRenk={false} />
            <Gosterge baslik="Kapasitesi aşılan alan" deger={sayi(r.ozet.kapasite_asan)} />
            <Gosterge baslik="Toplanma alanına ulaşamayan" deger={sayi(r.ozet.ulasamayan)} />
          </div>
          <Tablo satirlar={r.alanlar} />
          {r.mahalleler?.length > 0 && <><h3>Mahallelere göre</h3><Tablo satirlar={r.mahalleler} /></>}
        </>
      )}
      {alanlar.length > 0 && (
        <details>
          <summary>Toplanma alanlarının büyüklükleri (düzenlenebilir) · {bilinen}/{alanlar.length} biliniyor</summary>
          <p className="not">Kaynak: kayıtlı değer, yoksa OpenStreetMap tahmini (alanın kendisi ya da 60 m içindeki park,
            meydan, okul bahçesi). Boş bırakılan alan OSM tahminine döner.</p>
          <div className="tablo-kutu">
            <table>
              <thead><tr><th>Toplanma alanı</th><th>Alan (m²)</th><th>Kaynak</th></tr></thead>
              <tbody>
                {alanlar.map((a, i) => (
                  <tr key={a.dugum}>
                    <td>{a.ad}</td>
                    <td><input type="number" min="0" step="100" value={a.alan_m2 ?? ''} onChange={(e) => degistir(i, e.target.value)} /></td>
                    <td>{a.kaynak}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button className="ikincil" onClick={kaydet}>Alan büyüklüklerini kaydet</button> {kayit && <span className="not">{kayit}</span>}
        </details>
      )}
    </>
  )
}

function Hastane({ kapali, saat, nufusVar, bilgi, hastaneSonuc: r, setHastaneSonuc }) {
  const islem = useIslem()
  const hasar = bilgi.hasar || {}
  const ibbVar = hasar.var && hasar.yarali_var
  const [kaynak, setKaynak] = useState(ibbVar ? 'ibb' : 'oran')
  const [talep, setTalep] = useState(0.5)
  const [bos, setBos] = useState(30)
  const [yataklar, setYataklar] = useState([])
  const [kayit, setKayit] = useState(null)

  useEffect(() => { api.yataklar().then(setYataklar).catch(() => setYataklar([])) }, [])
  if (!nufusVar) return <p className="mesaj uyari">Hastane kapasitesi için nüfus verisi gerekiyor.</p>

  const degistir = (i, deger) => setYataklar(yataklar.map((y, j) => (j === i ? { ...y, yatak: Number(deger) || 0 } : y)))
  const kaydet = async () => {
    try { setYataklar(await api.yataklariKaydet(yataklar)); setKayit('Kaydedildi.') } catch (e) { setKayit(e.message) }
  }
  const hesapla = () => islem.calistir(async () => setHastaneSonuc(await api.hastane({
    kapali, saat, talep_yuzde: talep, bos_yuzde: bos, talep_kaynagi: kaynak,
    yataklar: Object.fromEntries(yataklar.map((y) => [y.dugum, y.yatak])),
  })))
  const o = r?.ozet

  return (
    <>
      <p className="not">Hastaneye ihtiyaç duyan herkes en yakın hastaneye gider; dolunca bir sonraki en yakın
        hastaneye yönlenir. Hastaneye yakın olan önce yatağı alır. Haritada hastanelerin çevresindeki halka
        doluluğu gösterir.</p>
      <label>Hastaneye ihtiyaç duyan kişi sayısı</label>
      <div className="secim yatay">
        <label><input type="radio" checked={kaynak === 'oran'} onChange={() => setKaynak('oran')} /> Nüfusun belli bir oranı (varsayım)</label>
        <label title={ibbVar ? '' : 'İBB deprem senaryosu dosyası yok'}>
          <input type="radio" checked={kaynak === 'ibb'} disabled={!ibbVar} onChange={() => setKaynak('ibb')} /> İBB deprem senaryosu ağır yaralı tahmini
        </label>
      </div>
      {!ibbVar && (
        <p className="not">İBB tahmini için İBB Açık Veri Portalı'ndaki “Deprem Senaryosu Analiz Sonuçları” dosyasını
          backend'de <code>{hasar.dosya || 'veri/deprem_senaryosu.csv'}</code> olarak kaydedin.</p>
      )}
      <div className="iki-kolon">
        <div>
          {kaynak === 'oran' ? (
            <>
              <label>Hastaneye ihtiyaç duyan nüfus: %{talep.toLocaleString('tr-TR')} <span className="soluk">(varsayım)</span></label>
              <input type="range" min="0.1" max="5" step="0.1" value={talep} onChange={(e) => setTalep(Number(e.target.value))} />
            </>
          ) : (
            <p className="not">İlçede ağır yaralı tahmini: <b>{sayi(hasar.agir_yarali)}</b> kişi (mahalle mahalle dağıtılır).</p>
          )}
        </div>
        <div>
          <label>Afet anında boş yatak oranı: %{bos} <span className="soluk">(varsayım)</span></label>
          <input type="range" min="10" max="100" step="5" value={bos} onChange={(e) => setBos(Number(e.target.value))} />
        </div>
      </div>
      <details>
        <summary>Hastanelerin yatak sayıları (düzenlenebilir)</summary>
        <p className="not">Kaynak: kayıtlı değer, sonra OpenStreetMap; ikisi de yoksa varsayılan. Gerçek sayıları yazıp kaydedin.</p>
        <div className="tablo-kutu">
          <table>
            <thead><tr><th>Hastane</th><th>Yatak</th><th>Kaynak</th></tr></thead>
            <tbody>
              {yataklar.map((y, i) => (
                <tr key={y.dugum}>
                  <td>{y.ad}</td>
                  <td><input type="number" min="0" step="10" value={y.yatak} onChange={(e) => degistir(i, e.target.value)} /></td>
                  <td>{y.kaynak}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button className="ikincil" onClick={kaydet}>Yatak sayılarını kaydet</button> {kayit && <span className="not">{kayit}</span>}
      </details>
      {yataklar.length > 0 && yataklar.every((y) => y.kaynak === 'varsayım') && (
        <p className="mesaj uyari">Hiçbir hastanenin yatak sayısı bilinmiyor; hepsi varsayılan değerde. Sonuçlar bu varsayıma bağlıdır.</p>
      )}
      <button onClick={hesapla}>Hastane kapasitesini hesapla</button>
      <Durum islem={islem} />
      {o && (
        <>
          <div className="gostergeler">
            <Gosterge baslik="Hastaneye ihtiyaç duyan" deger={sayi(o.talep)} aciklama={r.talep_kaynagi} />
            <Gosterge baslik="Boş yatak (toplam)" deger={sayi(o.bos_yatak)} />
            <Gosterge baslik="Yatak bulamayan" deger={sayi(o.acikta)} aciklama={`%${o.acikta_yuzde}`} />
            <Gosterge baslik="Yatağa ort. süre" deger={`${sayi(o.ort_sure_kapasiteli, 1)} dk`}
              fark={o.ort_sure_kapasiteli - o.ort_sure_yakin} aciklama="Fark: kapasite yüzünden uzayan süre" />
          </div>
          <p className="not">{o.dolu_hastane} hastane doldu; {sayi(o.yonlenen)} kişi en yakın hastanesi dolu olduğu için uzaktaki bir hastaneye yönlendi.</p>
          <Tablo satirlar={r.hastaneler} />
          {r.mahalleler?.length > 0 && <><h3>Mahallelere göre</h3><Tablo satirlar={r.mahalleler} /></>}
        </>
      )}
    </>
  )
}

function Afet({ kapali, saat, nufusVar, bilgi, afetSonuc: r, setAfetSonuc, riskGoster, setRiskGoster }) {
  const islem = useIslem()
  const hasar = bilgi.hasar || {}
  const [hasarKullan, setHasarKullan] = useState(!!hasar.var)
  const [siddet, setSiddet] = useState('Orta')
  const [tekrar, setTekrar] = useState(15)
  const birim = nufusVar ? 'nüfus' : 'kavşak'
  const o = r?.ozet
  return (
    <>
      <p className="not">Basit risk modeli (mühendislik hasar analizi değildir): kapanma olasılığı = yol tipinin taban
        riski × yanındaki en yüksek binanın kat etkisi × afet şiddeti. Yanında bina olmayan yol kapanmaz.</p>
      <div className="iki-kolon">
        <div>
          <label>Afet şiddeti</label>
          <div className="secim yatay">
            {Object.keys(SIDDET).map((s) => (
              <label key={s}><input type="radio" checked={siddet === s} onChange={() => setSiddet(s)} /> {s}</label>
            ))}
          </div>
        </div>
        <div>
          <label>Tekrar sayısı: {tekrar}</label>
          <input type="range" min="5" max="40" value={tekrar} onChange={(e) => setTekrar(Number(e.target.value))} />
        </div>
      </div>
      <label className="kutu"><input type="checkbox" checked={riskGoster} onChange={(e) => setRiskGoster(e.target.checked)} /> Kapanma riski yüksek yolları haritada göster</label>
      <label className="kutu">
        <input type="checkbox" checked={hasarKullan && !!hasar.var} disabled={!hasar.var} onChange={(e) => setHasarKullan(e.target.checked)} />
        İBB deprem senaryosundaki mahalle hasar oranlarını kullan
      </label>
      {hasar.var
        ? <p className="not">Ağır ve çok ağır hasarlı bina sayısı ilçe ortalamasından yüksek mahallelerde yollar daha sık kapanır
          (çarpan aşırı değerlere karşı sınırlandırılır). {hasar.mahalle_sayisi} mahalle eşleşti.</p>
        : <p className="not">İBB deprem hasar tahmini için “Deprem Senaryosu Analiz Sonuçları” dosyasını backend'de
          {' '}<code>{hasar.dosya || 'veri/deprem_senaryosu.csv'}</code> olarak kaydedin.</p>}
      <button onClick={() => islem.calistir(async () => setAfetSonuc(await api.afet({
        kapali, saat, siddet: SIDDET[siddet], tekrar, hasar_kullan: hasarKullan && !!hasar.var,
      })))}>
        Afet simülasyonunu çalıştır
      </button>
      <Durum islem={islem} />
      {o && (
        <>
          {r.hasar_kaynagi && <p className="not">Hasar verisi: {r.hasar_kaynagi}.</p>}
          {!r.bina_var && <p className="mesaj uyari">Bina verisi yok: bina etkisi orta kabul edildi (<code>veri_indir.py --bina</code> önerilir).</p>}
          <div className="gostergeler">
            <Gosterge baslik="Ort. kapanan yol" deger={`%${sayi(o.ort_kapali_yol_yuzde, 1)}`} />
            <Gosterge baslik={`Hastaneden kopan ${birim} (ort.)`} deger={`%${sayi(o.ort_kopan_yuzde, 2)}`} aciklama={`Ortalama ${sayi(o.ort_kopan)}`} />
            <Gosterge baslik={`En kötü turda kopan ${birim}`} deger={`%${sayi(o.en_kotu_kopan_yuzde, 2)}`} />
            <Gosterge baslik="Ulaşabilenlerin ort. süresi" deger={`${sayi(o.ort_sure_afet, 1)} dk`} fark={o.ort_sure_afet - o.ort_sure_once} />
          </div>
          <p className="not">Çok kişi koptuğunda ulaşabilenlerin süresi düşebilir: ortalamaya sadece hastaneye yakın kalanlar girer.</p>
          {r.mahalleler?.length > 0 && <><h3>En kırılgan mahalleler</h3><Tablo satirlar={r.mahalleler} /></>}
        </>
      )}
    </>
  )
}

function YerOneri({ kapali, saat, nufusVar, oneriSonuc: r, setOneriSonuc }) {
  const islem = useIslem()
  const [tur, setTur] = useState('acil')
  const [adet, setAdet] = useState(3)
  const satirlar = r?.oneriler?.map((o, i) => ({
    'Sıra': i + 1, Mahalle: o.mahalle || '—', Enlem: o.konum[0], Boylam: o.konum[1],
    'Kazanç (kişi-dakika)': o.kazanc_kisi_dk, 'Ort. süre önce (dk)': o.ort_once,
    'Ort. süre sonra (dk)': o.ort_sonra, 'Daha yakına kalan kişi': o.iyilesen_kisi,
  }))
  return (
    <>
      <p className="not">İlçe ~400 m'lik hücrelere bölünür, her hücrenin en kalabalık noktası aday olur. Toplam
        kişi-dakika kazancı en büyük olan seçilir; süreler güncellenip sonraki yer seçilir. Acil servis araçla,
        toplanma alanı yürüyerek hesaplanır.</p>
      <div className="iki-kolon">
        <div className="secim yatay">
          <label><input type="radio" checked={tur === 'acil'} onChange={() => setTur('acil')} /> Acil servis</label>
          <label><input type="radio" checked={tur === 'toplanma'} onChange={() => setTur('toplanma')} /> Toplanma alanı</label>
        </div>
        <div>
          <label>Kaç yer önerilsin: {adet}</label>
          <input type="range" min="1" max="3" value={adet} onChange={(e) => setAdet(Number(e.target.value))} />
        </div>
      </div>
      {!nufusVar && <p className="not">Nüfus verisi yok: her kavşak eşit ağırlıkta sayılır.</p>}
      <button onClick={() => islem.calistir(async () => setOneriSonuc(await api.yerOneri({ kapali, saat, tur, adet })))}>Yer öner</button>
      <Durum islem={islem} />
      {r?.sorun && <p className="mesaj uyari">{r.sorun}</p>}
      {satirlar?.length > 0 && <><h3>Önerilen yerler (haritada mor yıldız)</h3><Tablo satirlar={satirlar} /></>}
    </>
  )
}

function Kirilgan({ kapali, saat, bilgi, kirilganSonuc, setKirilganSonuc, kirilganGoster, setKirilganGoster }) {
  const islem = useIslem()
  return (
    <KirilganGruplar kapali={kapali} saat={saat} bilgi={bilgi} islem={islem} sonuc={kirilganSonuc} setSonuc={setKirilganSonuc}
      haritada={kirilganGoster} setHaritada={setKirilganGoster} />
  )
}
