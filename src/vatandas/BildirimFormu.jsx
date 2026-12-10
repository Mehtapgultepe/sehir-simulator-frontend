import { useState } from 'react'
import { api } from '../api'
import { fotoKucult, kuyruk } from './depo'

// "Yol kapalı" bildirimi: konum + tür + kısa açıklama + isteğe bağlı fotoğraf. Ad, telefon istenmez.
export default function BildirimFormu({ nokta, turler, cevrimici, onKonum, onHaritadan, onBitti, onKapat }) {
  const [tur, setTur] = useState('yol_kapali')
  const [aciklama, setAciklama] = useState('')
  const [foto, setFoto] = useState(null)
  const [gonderiliyor, setGonderiliyor] = useState(false)
  const [hata, setHata] = useState(null)

  const fotoSec = async (e) => {
    const d = e.target.files?.[0]
    if (!d) return
    try { setFoto(await fotoKucult(d)); setHata(null) } catch (er) { setHata(er.message) }
  }

  const gonder = async () => {
    if (!nokta) { setHata('Önce konumu seçin.'); return }
    const govde = { lat: nokta.lat, lon: nokta.lng, tur, aciklama: aciklama.trim(), foto }
    setGonderiliyor(true); setHata(null)
    try {
      await api.bildirimGonder(govde)
      onBitti('Bildiriminiz alındı. Yetkililer doğruladıktan sonra rotalarda kapalı yol olarak kullanılacak.', false)
    } catch (e) {
      if (e instanceof TypeError || !cevrimici) {
        kuyruk.ekle(govde)
        onBitti('İnternet yok: bildiriminiz bu telefonda saklandı, bağlantı gelince kendiliğinden gönderilecek.', true)
      } else setHata(e.message)
    } finally { setGonderiliyor(false) }
  }

  return (
    <div className="v-ortu" role="dialog" aria-modal="true" aria-labelledby="bildir-baslik">
      <div className="v-pencere">
        <h2 id="bildir-baslik">Yol kapalı bildir</h2>
        <p className="v-not">Enkaz, çökme ya da engel nedeniyle geçilemeyen yolu bildirin. Adınız ve telefonunuz istenmez;
          fotoğrafın konum ve cihaz bilgileri silinir.</p>

        <div className="v-alan">
          <div className="v-etiket">Konum</div>
          {nokta ? <div>{nokta.lat.toFixed(5)}, {nokta.lng.toFixed(5)}</div> : <div className="v-not">Seçilmedi</div>}
          <div className="v-satir">
            <button className="v-buton ikincil" onClick={onKonum}>📍 Konumum</button>
            <button className="v-buton ikincil" onClick={onHaritadan}>🗺 Haritada seç</button>
          </div>
        </div>

        <fieldset className="v-alan">
          <legend className="v-etiket">Ne var?</legend>
          {Object.entries(turler).map(([k, ad]) => (
            <label key={k} className="v-secenek"><input type="radio" name="tur" checked={tur === k} onChange={() => setTur(k)} /> {ad}</label>
          ))}
        </fieldset>

        <label className="v-alan">
          <span className="v-etiket">Kısa açıklama (isteğe bağlı)</span>
          <textarea maxLength={280} rows={3} value={aciklama} onChange={(e) => setAciklama(e.target.value)}
            placeholder="Ör. Bina yola yıkıldı, araç geçemiyor" />
          <span className="v-not">{aciklama.length}/280</span>
        </label>

        <label className="v-alan">
          <span className="v-etiket">Fotoğraf (isteğe bağlı)</span>
          <input type="file" accept="image/*" capture="environment" onChange={fotoSec} />
          {foto && <img src={foto} alt="Seçilen fotoğraf" className="v-onizleme" />}
        </label>

        {hata && <p className="v-mesaj hata">{hata}</p>}
        <div className="v-satir">
          <button className="v-buton" onClick={gonder} disabled={gonderiliyor || !nokta}>{gonderiliyor ? 'Gönderiliyor…' : 'Gönder'}</button>
          <button className="v-buton ikincil" onClick={onKapat}>Vazgeç</button>
        </div>
        <p className="v-not">Can güvenliği tehlikedeyse önce <a href="tel:112">112</a>'yi arayın.</p>
      </div>
    </div>
  )
}
