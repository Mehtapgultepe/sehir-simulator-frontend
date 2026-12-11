import { useState } from 'react'
import { api } from '../api'
import { useT } from './dil'
import { fotoKucult, kuyruk } from './depo'

// "Yol kapalı" bildirimi: konum + tür + kısa açıklama + isteğe bağlı fotoğraf. Ad, telefon istenmez.
export default function BildirimFormu({ nokta, turler, cevrimici, onKonum, onHaritadan, onBitti, onKapat }) {
  const t = useT()
  const [tur, setTur] = useState('yol_kapali')
  const [mahsur, setMahsur] = useState(null)
  const [aciklama, setAciklama] = useState('')
  const [foto, setFoto] = useState(null)
  const [gonderiliyor, setGonderiliyor] = useState(false)
  const [hata, setHata] = useState(null)

  const fotoSec = async (e) => {
    const d = e.target.files?.[0]
    if (!d) return
    try { setFoto(await fotoKucult(d)); setHata(null) } catch (er) { setHata(t('fotoHata')) }
  }

  const gonder = async () => {
    if (!nokta) { setHata(t('onceKonum')); return }
    const govde = { lat: nokta.lat, lon: nokta.lng, tur, aciklama: aciklama.trim(), foto }
    if (tur === 'enkaz') govde.mahsur = mahsur || 'bilinmiyor'
    setGonderiliyor(true); setHata(null)
    try {
      await api.bildirimGonder(govde)
      onBitti('bildirimAlindi', false)
    } catch (e) {
      if (e instanceof TypeError || !cevrimici) {
        kuyruk.ekle(govde)
        onBitti('bildirimKuyrukta', true)
      } else setHata(e.message)
    } finally { setGonderiliyor(false) }
  }

  return (
    <div className="v-ortu" role="dialog" aria-modal="true" aria-labelledby="bildir-baslik">
      <div className="v-pencere">
        <h2 id="bildir-baslik">{t('bildirBaslik')}</h2>
        <p className="v-not">{t('bildirAciklama')}</p>

        <div className="v-alan">
          <div className="v-etiket">{t('konum')}</div>
          {nokta ? <div dir="ltr">{nokta.lat.toFixed(5)}, {nokta.lng.toFixed(5)}</div> : <div className="v-not">{t('secilmedi')}</div>}
          <div className="v-satir">
            <button className="v-buton ikincil" onClick={onKonum}>{t('konumum')}</button>
            <button className="v-buton ikincil" onClick={onHaritadan}>{t('haritadaSec')}</button>
          </div>
        </div>

        <fieldset className="v-alan">
          <legend className="v-etiket">{t('neVar')}</legend>
          {Object.keys(turler).map((k) => (
            <label key={k} className="v-secenek"><input type="radio" name="tur" checked={tur === k} onChange={() => setTur(k)} /> {t(`tur_${k}`)}</label>
          ))}
        </fieldset>

        {tur === 'enkaz' && (
          <fieldset className="v-alan">
            <legend className="v-etiket">{t('mahsurSoru')}</legend>
            <div className="v-satir">
              {['evet', 'hayir', 'bilinmiyor'].map((k) => (
                <label key={k} className="v-secenek"><input type="radio" name="mahsur" checked={mahsur === k} onChange={() => setMahsur(k)} /> {t(`mahsur_${k}`)}</label>
              ))}
            </div>
            <p className="v-not">{t('mahsurNot')}</p>
          </fieldset>
        )}

        <label className="v-alan">
          <span className="v-etiket">{t('kisaAciklama')}</span>
          <textarea maxLength={280} rows={3} value={aciklama} onChange={(e) => setAciklama(e.target.value)}
            placeholder={t('kisaAciklamaYer')} dir="auto" />
          <span className="v-not">{aciklama.length}/280</span>
        </label>

        <label className="v-alan">
          <span className="v-etiket">{t('foto')}</span>
          <input type="file" accept="image/*" capture="environment" onChange={fotoSec} />
          {foto && <img src={foto} alt={t('fotoAlt')} className="v-onizleme" />}
        </label>

        {hata && <p className="v-mesaj hata">{hata}</p>}
        <div className="v-satir">
          <button className="v-buton" onClick={gonder} disabled={gonderiliyor || !nokta}>{gonderiliyor ? t('gonderiliyor') : t('gonder')}</button>
          <button className="v-buton ikincil" onClick={onKapat}>{t('vazgec')}</button>
        </div>
        <p className="v-not"><a href="tel:112">{t('canGuvenligi')}</a></p>
      </div>
    </div>
  )
}
