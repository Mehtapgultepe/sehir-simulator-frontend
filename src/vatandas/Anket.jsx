import { useState } from 'react'
import { api } from '../api'
import { anket } from './depo'
import { useT } from './dil'

// 30 saniyelik anonim anket: pilotta kullanıcı geri bildirimini ölçmek için
const OLCEK = [1, 2, 3, 4, 5]

export default function Anket({ sorular, profil, rotaGosterildi, cevrimici, onKapat }) {
  const t = useT()
  const [puanlar, setPuanlar] = useState({})
  const [yorum, setYorum] = useState('')
  const [durum, setDurum] = useState(null) // null | 'gonderiliyor' | 'tamam'
  const [hata, setHata] = useState(null)
  const yanitli = Object.keys(puanlar).length > 0 || yorum.trim().length > 0

  const gonder = async (e) => {
    e.preventDefault()
    setDurum('gonderiliyor'); setHata(null)
    try {
      await api.geriBildirimGonder({
        puanlar, yorum: yorum.trim(), profil, rota_gosterildi: rotaGosterildi,
        cihaz: window.matchMedia('(max-width: 900px)').matches ? 'telefon' : 'bilgisayar',
      })
      anket.isaretle()
      setDurum('tamam')
    } catch (er) {
      setDurum(null)
      setHata(er instanceof TypeError ? t('anketIntYokHata') : er.message)
    }
  }

  return (
    <div className="v-ortu" role="dialog" aria-modal="true" aria-labelledby="anket-baslik">
      <form className="v-pencere" onSubmit={gonder}>
        <h2 id="anket-baslik">{t('anketBaslik')}</h2>
        {durum === 'tamam' ? (
          <>
            <p className="v-mesaj basari">{t('tesekkur')}</p>
            <button type="button" className="v-buton" onClick={onKapat}>{t('kapat')}</button>
          </>
        ) : (
          <>
            <p className="v-not">{t('anketAciklama')}</p>
            {Object.keys(sorular).map((k) => (
              <fieldset key={k} className="v-alan">
                <legend className="v-etiket">{t(`soru_${k}`)}</legend>
                <div className="v-olcek" role="radiogroup" aria-label={t(`soru_${k}`)}>
                  {OLCEK.map((o) => (
                    <button type="button" key={o} role="radio" aria-checked={puanlar[k] === o}
                      className={puanlar[k] === o ? 'secili' : ''}
                      onClick={() => setPuanlar({ ...puanlar, [k]: o })}>
                      <b>{o}</b><span>{t(`olcek${o}`)}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}
            <label className="v-etiket" htmlFor="anket-yorum">{t('yorumEtiket')}</label>
            <textarea id="anket-yorum" rows={3} maxLength={500} value={yorum} onChange={(e) => setYorum(e.target.value)}
              placeholder={t('yorumYer')} dir="auto" />
            {hata && <p className="v-mesaj hata">{hata}</p>}
            {!cevrimici && <p className="v-mesaj uyari">{t('anketIntYok')}</p>}
            <div className="v-eylemler">
              <button type="submit" className="v-buton" disabled={!yanitli || !cevrimici || durum === 'gonderiliyor'}>
                {durum === 'gonderiliyor' ? t('gonderiliyor') : t('gonder')}
              </button>
              <button type="button" className="v-buton ikincil" onClick={onKapat}>{t('vazgec')}</button>
            </div>
          </>
        )}
      </form>
    </div>
  )
}
