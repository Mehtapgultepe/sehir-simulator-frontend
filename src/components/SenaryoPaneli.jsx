import { useMemo, useState } from 'react'
import { adresAra, api } from '../api'
import { mesafe, sayi } from '../bicim'
import Senaryolar from './Senaryolar'
import Tablo from './Tablo'

// Hazır senaryolar: kritik yollar (analiz yapıldıysa) ve ilçenin örnek ana caddesi (profilde tanımlıysa)
const hazirSenaryolar = (bilgi) => [
  ...(bilgi.kritik_var ? [
    { id: 'kritik3', ad: 'En kritik 3 yol kapanırsa' },
    { id: 'kritik10', ad: 'En kritik 10 yol kapanırsa' },
  ] : []),
  ...(bilgi.ornek_yol ? [
    { id: 'ornek', ad: `${bilgi.ornek_yol} tamamı` },
    { id: 'ornek-bolum', ad: `${bilgi.ornek_yol}, bir bölümü…` },
  ] : []),
]

// Sol panel, Senaryo sekmesi: adım adım senaryo kurma
export default function SenaryoPaneli({
  bilgi, saat, setSaat, canli, setCanli, canliDurum, canliYenileniyor, onCanliYenile,
  kapali, parcaAdlari, onYolAra, onYolBolumu, onGrupAc, onTumunuAc, onHazir, mesaj,
  kritikGoster, setKritikGoster, kritikAdet, setKritikAdet, mahalleGoster, setMahalleGoster,
  riskGoster, setRiskGoster, senaryo, tahliye, onTahliyeTemizle, onAdresSec, mod, onSenaryoAc,
}) {
  const [yolAdi, setYolAdi] = useState('')
  const [kapsam, setKapsam] = useState('tamami')        // ad ile kapatma: 'tamami' | 'bolum'
  const [kesisen, setKesisen] = useState(null)          // {ad, kesisenler: [{ad, konum_m}]}
  const [bas, setBas] = useState('')
  const [bit, setBit] = useState('')
  const [bolumHata, setBolumHata] = useState(null)
  const [adres, setAdres] = useState('')
  const [adresSonuc, setAdresSonuc] = useState(null)
  const [adresHata, setAdresHata] = useState(null)
  const nf = bilgi.nufus

  const yolAdlari = useMemo(
    () => [...new Set(parcaAdlari.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'tr')), [parcaAdlari])
  const toplamParca = useMemo(() => {
    const t = {}
    parcaAdlari.forEach((ad) => { if (ad) t[ad] = (t[ad] || 0) + 1 })
    return t
  }, [parcaAdlari])

  // Yolu kesen sokakları getirir; başlangıç ve bitiş için iki liste olur
  const kesisenGetir = async (ad) => {
    setBolumHata(null)
    setKesisen(null)
    try {
      const r = await api.kesisenYollar(ad)
      const k = r.kesisenler
      setKesisen(r)
      setBas(k[Math.min(1, k.length - 1)].ad)
      setBit(k[Math.min(3, k.length - 1)].ad)
    } catch (e) { setBolumHata(e.message) }
  }

  const yolFormu = (e) => {
    e.preventDefault()
    const ad = yolAdi.trim()
    if (!ad) return
    if (kapsam === 'tamami') { onYolAra(ad); setYolAdi('') } else kesisenGetir(ad)
  }

  const hazirSec = (id) => {
    if (id !== 'ornek-bolum') return onHazir(id)
    setKapsam('bolum'); setYolAdi(bilgi.ornek_yol); kesisenGetir(bilgi.ornek_yol)
  }

  const secenekler = kesisen?.kesisenler || []
  const konumu = (ad) => secenekler.find((s) => s.ad === ad)?.konum_m
  const bolumUzunlugu = bas && bit ? Math.abs((konumu(bit) ?? 0) - (konumu(bas) ?? 0)) : 0

  // Kapalı parçaları yol adına göre grupla: "Bağdat Caddesi (24)"
  const gruplar = useMemo(() => {
    const g = {}
    kapali.forEach((p) => {
      const ad = parcaAdlari[p] || 'İsimsiz yol'
      ;(g[ad] = g[ad] || []).push(p)
    })
    return Object.entries(g).sort((a, b) => b[1].length - a[1].length)
  }, [kapali, parcaAdlari])

  const mahalleSatirlari = senaryo?.mahalleler?.map((m) => ({
    Mahalle: m.Mahalle,
    'Süre (dk)': kapali.length ? m['Senaryoda (dk)'] : m['Hastaneye ort. süre (dk)'],
    ...(kapali.length ? { 'Fark (dk)': m['Fark (dk)'], Kopan: m['Hastaneden kopan nüfus'] } : { Nüfus: m.Nüfus }),
  })).sort((a, b) => (kapali.length ? (b['Fark (dk)'] ?? 99) - (a['Fark (dk)'] ?? 99) : b['Süre (dk)'] - a['Süre (dk)']))

  const ara = async (e) => {
    e.preventDefault()
    if (!adres.trim()) return
    setAdresHata(null)
    try {
      const s = await adresAra(adres.trim(), bilgi.merkez)
      setAdresSonuc(s)
      if (!s.length) setAdresHata('Bu ilçede eşleşen adres bulunamadı.')
    } catch (h) { setAdresHata(h.message) }
  }

  return (
    <div className="panel-icerik">
      <div className="adim">
        <div className="adim-no">1</div>
        <div className="adim-govde">
          <h3>Trafik durumu</h3>
          <div className="segment">
            <button className={!canli ? 'aktif' : ''} onClick={() => setCanli(false)}>Saat seç</button>
            <button className={canli ? 'aktif' : ''} onClick={() => setCanli(true)}>
              <span className="canli-nokta" /> Şu an (canlı)
            </button>
          </div>
          {!canli ? (
            <>
              <div className="saat-satiri">
                <input type="range" min="0" max="23" value={saat} onChange={(e) => setSaat(Number(e.target.value))} />
                <b>{String(saat).padStart(2, '0')}:00</b>
              </div>
              <p className="not">
                {bilgi.trafik.kaynak === 'İBB' ? 'Geçmiş saatlik trafik ortalaması' : 'Varsayımsal saat profili'}: yollar
                boş hâline göre ×{sayi(bilgi.trafik.profil[saat], 2)} yavaş.
              </p>
            </>
          ) : !bilgi.canli_yapilandirildi ? (
            <p className="mesaj uyari">Canlı trafik için backend'de API anahtarı tanımlı değil. Kurulum: backend klasöründe
              <code>.env</code> dosyasına <code>TOMTOM_API_KEY=...</code> yazıp backend'i yeniden başlatın.</p>
          ) : (
            <div className="canli-kutu">
              {canliDurum?.guncelleme ? (
                <>
                  <p className="not">
                    Son ölçüm <b>{canliDurum.guncelleme}</b> · {canliDurum.olcum_sayisi} ana yol noktası ·
                    ilçe genelinde yollar boş hâline göre <b>×{sayi(canliDurum.medyan_oran, 2)}</b> yavaş.
                  </p>
                  {canliDurum.olcumler.some((o) => o.kapali) && (
                    <p className="mesaj uyari">Kaynak {canliDurum.olcumler.filter((o) => o.kapali).length} noktada yolu kapalı bildiriyor (haritada siyah nokta).</p>
                  )}
                </>
              ) : <p className="not">Anlık hızlar ölçülüyor…</p>}
              <button className="ikincil" onClick={onCanliYenile} disabled={canliYenileniyor}>
                {canliYenileniyor ? 'Yenileniyor…' : 'Şimdi yenile'}
              </button>
              <p className="not">Ücretsiz kota için ölçümler {canliDurum?.onbellek_dk || 10} dakika saklanır. Haritadaki
                küçük noktalar ölçüm yerleri.</p>
            </div>
          )}
        </div>
      </div>

      <div className="adim">
        <div className="adim-no">2</div>
        <div className="adim-govde">
          <h3>Yolları kapatın</h3>
          <p className="not">Haritada bir yola tıklayınca yalnızca o parça (iki kavşak arası) kapanır; tekrar tıklayınca açılır.
            Haritanın üstündeki araç çubuğundan <b>↔ Bölüm</b> ile iki nokta arasını, <b>◎ Çevre</b> ile bir noktanın çevresini kapatabilirsiniz.</p>
          <div className="segment kapsam" role="group" aria-label="Ad ile kapatma">
            <button className={kapsam === 'tamami' ? 'aktif' : ''} onClick={() => { setKapsam('tamami'); setKesisen(null); setBolumHata(null) }}>Yolun tamamı</button>
            <button className={kapsam === 'bolum' ? 'aktif' : ''} onClick={() => setKapsam('bolum')}>İki sokak arası</button>
          </div>
          <form onSubmit={yolFormu} className="satir">
            <input type="text" value={yolAdi} placeholder={`ör. ${bilgi.ornek_yol || 'cadde adı'}`} list="yol-adlari"
              onChange={(e) => { setYolAdi(e.target.value); setKesisen(null) }} />
            <datalist id="yol-adlari">{yolAdlari.map((a) => <option key={a} value={a} />)}</datalist>
            <button type="submit">{kapsam === 'tamami' ? 'Kapat' : 'Kesişimleri getir'}</button>
          </form>
          {kapsam === 'bolum' && bolumHata && <p className="mesaj hata">{bolumHata}</p>}
          {kapsam === 'bolum' && kesisen && (
            <div className="bolum-secim">
              <label>Başlangıç
                <select value={bas} onChange={(e) => setBas(e.target.value)}>
                  {secenekler.map((s) => <option key={s.ad} value={s.ad}>{s.ad} ({mesafe(s.konum_m)})</option>)}
                </select>
              </label>
              <label>Bitiş
                <select value={bit} onChange={(e) => setBit(e.target.value)}>
                  {secenekler.map((s) => <option key={s.ad} value={s.ad}>{s.ad} ({mesafe(s.konum_m)})</option>)}
                </select>
              </label>
              <button type="button" disabled={!bas || !bit || bas === bit} onClick={() => onYolBolumu(kesisen.ad, bas, bit)}>
                {bas === bit ? 'İki farklı kesişim seçin' : `${kesisen.ad}: bu bölümü kapat (≈ ${mesafe(bolumUzunlugu)})`}
              </button>
              <p className="not" style={{ gridColumn: '1 / -1', margin: 0 }}>
                Parantezdeki değer yolun başından uzaklık. Çift şeritli caddelerde iki yön birlikte kapanır.
              </p>
            </div>
          )}
          <div className="hazir">
            {hazirSenaryolar(bilgi).map((h) => (
              <button key={h.id} className="hazir-buton" onClick={() => hazirSec(h.id)}>{h.ad}</button>
            ))}
          </div>
          {mesaj && <p className={`mesaj ${mesaj.tur}`}>{mesaj.metin}</p>}
          {gruplar.length > 0 && (
            <div className="cipler">
              {gruplar.map(([ad, ps]) => (
                <span key={ad} className="cip">
                  {ad} <span className="soluk">({toplamParca[ad] && ps.length < toplamParca[ad] ? `${ps.length}/${toplamParca[ad]}` : ps.length === toplamParca[ad] ? 'tamamı' : ps.length})</span>
                  <button onClick={() => onGrupAc(ps)} title="Bu yolu aç">×</button>
                </span>
              ))}
              <button className="baglanti" onClick={onTumunuAc}>Tümünü aç</button>
            </div>
          )}
          <div className="senaryo-kutu">
            <Senaryolar kapali={kapali} saat={saat} onAc={onSenaryoAc} />
          </div>
        </div>
      </div>

      <div className="adim">
        <div className="adim-no">3</div>
        <div className="adim-govde">
          <h3>Tahliye rotası (isteğe bağlı)</h3>
          <p className="not">Adres yazın ya da haritanın üstündeki araç çubuğundan <b>⚑ Tahliye</b> modunu seçip bir noktaya tıklayın.</p>
          <form onSubmit={ara} className="satir">
            <input type="text" value={adres} placeholder="ör. cadde adı ve kapı no" onChange={(e) => setAdres(e.target.value)} />
            <button type="submit">Ara</button>
          </form>
          {adresHata && <p className="mesaj uyari">{adresHata}</p>}
          {adresSonuc?.length > 0 && (
            <ul className="adres-listesi">
              {adresSonuc.map((a, i) => (
                <li key={i}><button className="baglanti" onClick={() => { onAdresSec(a); setAdresSonuc(null) }}>{a.ad}</button></li>
              ))}
            </ul>
          )}
          {mod === 'tahliye' && !tahliye && <p className="mesaj bilgi">Haritada başlangıç noktasına tıklayın.</p>}
          {tahliye?.rotalar?.length > 0 && (
            <ol className="rota-listesi">
              {tahliye.rotalar.map((r, i) => (
                <li key={i}><span className={`rota-nokta r${i}`} /> <b>{sayi(r.dakika, 1)} dk</b> → {r.hedef}</li>
              ))}
            </ol>
          )}
          {tahliye && !tahliye.rotalar?.length && <p className="mesaj hata">Bu noktadan hiçbir toplanma alanına ulaşılamıyor.</p>}
          {tahliye && <button className="baglanti" onClick={onTahliyeTemizle}>Rotayı temizle</button>}
        </div>
      </div>

      <div className="adim">
        <div className="adim-no">4</div>
        <div className="adim-govde">
          <h3>Harita katmanları</h3>
          {nf.var && <label className="kutu"><input type="checkbox" checked={mahalleGoster} onChange={(e) => setMahalleGoster(e.target.checked)} /> Mahalle sınırları</label>}
          {bilgi.kritik_var ? (
            <>
              <label className="kutu"><input type="checkbox" checked={kritikGoster} onChange={(e) => setKritikGoster(e.target.checked)} /> Kritik yollar (mavi)</label>
              {kritikGoster && (
                <div className="saat-satiri girintili">
                  <input type="range" min="3" max="20" value={kritikAdet} onChange={(e) => setKritikAdet(Number(e.target.value))} />
                  <span>{kritikAdet} yol</span>
                </div>
              )}
            </>
          ) : <p className="not">Kritik yollar için backend'de <code>python kritik.py</code> çalıştırın.</p>}
          <label className="kutu"><input type="checkbox" checked={riskGoster} onChange={(e) => setRiskGoster(e.target.checked)} /> Enkazla kapanma riski</label>
        </div>
      </div>

      <div className="bolum">
        <h3>Mahallelere göre hastaneye erişim</h3>
        {nf.var ? (
          <>
            <p className="not">{nf.mahalle_sayisi} mahalle · {sayi(nf.toplam)} kişi · nüfus ağırlıklı süre. {kapali.length ? 'En çok etkilenen üstte.' : 'En uzak mahalle üstte.'}</p>
            <Tablo satirlar={mahalleSatirlari} />
          </>
        ) : <p className="mesaj uyari">{nf.sorun}</p>}
      </div>
    </div>
  )
}
