import { useState } from 'react'
import { api } from '../api'
import { anket } from './depo'

// 30 saniyelik anonim anket: pilotta kullanıcı geri bildirimini ölçmek için
const OLCEK = [
  { deger: 1, ad: 'Hiç' }, { deger: 2, ad: 'Az' }, { deger: 3, ad: 'Orta' }, { deger: 4, ad: 'İyi' }, { deger: 5, ad: 'Çok' },
]

export default function Anket({ sorular, profil, rotaGosterildi, cevrimici, onKapat }) {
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
      setHata(er instanceof TypeError ? 'İnternet yok; bağlantı gelince yeniden deneyin.' : er.message)
    }
  }

  return (
    <div className="v-ortu" role="dialog" aria-modal="true" aria-labelledby="anket-baslik">
      <form className="v-pencere" onSubmit={gonder}>
        <h2 id="anket-baslik">Görüşünüz bizim için önemli</h2>
        {durum === 'tamam' ? (
          <>
            <p className="v-mesaj basari">Teşekkürler! Yanıtınız kaydedildi.</p>
            <button type="button" className="v-buton" onClick={onKapat}>Kapat</button>
          </>
        ) : (
          <>
            <p className="v-not">30 saniye sürer, isim istenmez. Yanıtlar sayfayı geliştirmek için kullanılır.</p>
            {Object.entries(sorular).map(([k, soru]) => (
              <fieldset key={k} className="v-alan">
                <legend className="v-etiket">{soru}</legend>
                <div className="v-olcek" role="radiogroup" aria-label={soru}>
                  {OLCEK.map((o) => (
                    <button type="button" key={o.deger} role="radio" aria-checked={puanlar[k] === o.deger}
                      className={puanlar[k] === o.deger ? 'secili' : ''}
                      onClick={() => setPuanlar({ ...puanlar, [k]: o.deger })}>
                      <b>{o.deger}</b><span>{o.ad}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}
            <label className="v-etiket" htmlFor="anket-yorum">Ne zorladı, ne eklenmeli? (isteğe bağlı)</label>
            <textarea id="anket-yorum" rows={3} maxLength={500} value={yorum} onChange={(e) => setYorum(e.target.value)}
              placeholder="Lütfen ad, telefon ya da adres yazmayın" />
            {hata && <p className="v-mesaj hata">{hata}</p>}
            {!cevrimici && <p className="v-mesaj uyari">İnternet yok; anket bağlantı gelince gönderilebilir.</p>}
            <div className="v-eylemler">
              <button type="submit" className="v-buton" disabled={!yanitli || !cevrimici || durum === 'gonderiliyor'}>
                {durum === 'gonderiliyor' ? 'Gönderiliyor…' : 'Gönder'}
              </button>
              <button type="button" className="v-buton ikincil" onClick={onKapat}>Vazgeç</button>
            </div>
          </>
        )}
      </form>
    </div>
  )
}
