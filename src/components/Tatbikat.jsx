import { useCallback, useEffect, useState } from 'react'
import { api, vatandasAdresi } from '../api'
import { sayi } from '../bicim'
import Gosterge from './Gosterge'

const SIDDET = { Hafif: 0.5, Orta: 1.0, Şiddetli: 1.5 }
const zaman = (s) => (s ? new Date(s).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '')

// Tek tıkla deprem tatbikatı: afet modeli yolları kapatır; kapanmalar vatandaş rotalarına da yansır,
// en yüklü toplanma alanı dolu işaretlenir, acil duyuru ve telefonlara uyarı gider. Bitirince hepsi geri alınır.
export default function Tatbikat({ saat, onParcalariKapat, onParcalariAc, onDegisti }) {
  const [durum, setDurum] = useState(null)
  const [sonuc, setSonuc] = useState(null)
  const [siddet, setSiddet] = useState('Hafif') // sunumda harita okunur kalsın
  const [secenek, setSecenek] = useState({ dolu_alan: true, duyuru: true, uyari: true })
  const [calisiyor, setCalisiyor] = useState(false)
  const [hata, setHata] = useState(null)

  const yukle = useCallback(() => api.tatbikat().then(setDurum).catch((e) => setHata(e.message)), [])
  useEffect(() => { yukle() }, [yukle])

  const calistir = async (fn) => {
    setCalisiyor(true); setHata(null)
    try { await fn() } catch (e) { setHata(e.message) } finally { setCalisiyor(false) }
  }
  const baslat = () => calistir(async () => {
    const r = await api.tatbikatBaslat({ siddet: SIDDET[siddet], saat, ...secenek })
    setSonuc(r); setDurum(r)
    onParcalariKapat(r.parcalar, `Tatbikat: ${r.parcalar.length} yol kesimi kapandı`)
    onDegisti?.()
  })
  const bitir = () => calistir(async () => {
    const r = await api.tatbikatBitir()
    onParcalariAc(r.acilan_parcalar, 'Tatbikat bitti: kapanan yollar açıldı')
    setSonuc(null); setDurum({ aktif: false })
    onDegisti?.()
  })

  const n = sonuc?.etki?.nufus
  return (
    <section className="tatbikat-kart">
      <h3>Tatbikat <span className="soluk">· tek tıkla deprem senaryosu</span></h3>
      {!durum?.aktif && (
        <>
          <p className="not">Afet modeli bir deprem anı çeker ve yolları kapatır. Kapanmalar planlama ekranına ve
            vatandaş sayfasına birlikte yansır; böylece sunumda telefondan rotaların nasıl değiştiği gösterilebilir.</p>
          <div className="secim yatay">
            {Object.keys(SIDDET).map((s) => (
              <label key={s}><input type="radio" checked={siddet === s} onChange={() => setSiddet(s)} /> {s}</label>
            ))}
          </div>
          <label className="kutu"><input type="checkbox" checked={secenek.dolu_alan}
            onChange={(e) => setSecenek({ ...secenek, dolu_alan: e.target.checked })} /> En yüklü toplanma alanını dolu işaretle</label>
          <label className="kutu"><input type="checkbox" checked={secenek.duyuru}
            onChange={(e) => setSecenek({ ...secenek, duyuru: e.target.checked })} /> Vatandaşlara “TATBİKAT” duyurusu yayınla</label>
          <label className="kutu"><input type="checkbox" checked={secenek.duyuru && secenek.uyari} disabled={!secenek.duyuru}
            onChange={(e) => setSecenek({ ...secenek, uyari: e.target.checked })} /> Duyuruyu abone telefonlara anlık uyarı olarak gönder</label>
          <button onClick={baslat} disabled={calisiyor}>{calisiyor ? 'Başlatılıyor…' : 'Tatbikatı başlat'}</button>
        </>
      )}
      {durum?.aktif && (
        <>
          <p className="mesaj uyari">Tatbikat sürüyor ({zaman(durum.baslangic)}'den beri). Vatandaş sayfası “TATBİKAT”
            işaretiyle gösteriliyor: <a href={vatandasAdresi()} target="_blank" rel="noreferrer">vatandaş sayfasını aç</a>.</p>
          {sonuc && (
            <>
              <div className="gostergeler">
                <Gosterge baslik="Kapanan yol kesimi" deger={sayi(sonuc.parcalar.length)}
                  aciklama={sonuc.yol_adlari?.length ? `${sonuc.yol_adlari.slice(0, 3).join(', ')}${sonuc.yol_sayisi > 3 ? ` ve ${sonuc.yol_sayisi - 3} yol daha` : ''}` : ''} />
                {n && <Gosterge baslik="Hastaneye ort. süre" deger={`${sayi(n.ort_sure_sonra_dk, 1)} dk`}
                  aciklama={`Tatbikattan önce ${sayi(n.ort_sure_once_dk, 1)} dk`} />}
                {n && <Gosterge baslik="Hastaneden kopan nüfus" deger={sayi(n.kopan_nufus)} />}
                <Gosterge baslik="Telefonlara uyarı" deger={sayi(sonuc.uyari_gonderilen)} aciklama="abone telefon" />
              </div>
              {sonuc.alan && <p className="not">{sonuc.alan.ad} toplanma alanı “dolu” işaretlendi; vatandaşlar başka alanlara yönlendiriliyor.</p>}
              {sonuc.duyuru && <p className="not">Duyuru: {sonuc.duyuru.metin}</p>}
            </>
          )}
          <div className="satir">
            {!sonuc && <button className="ikincil" onClick={() => onParcalariKapat(durum.parcalar, 'Tatbikat kapanmaları senaryoya uygulandı')}>Kapanmaları haritada göster</button>}
            <button className="tehlike" onClick={bitir} disabled={calisiyor}>{calisiyor ? 'Bitiriliyor…' : 'Tatbikatı bitir, her şeyi geri al'}</button>
          </div>
        </>
      )}
      {hata && <p className="mesaj hata">{hata}</p>}
    </section>
  )
}
