import { useT } from './dil'
import { AFET_BILGISI } from './icerik'
import Kalin from './Kalin'

// Afet farkındalığı: AFAD'ın deprem anı ve sonrası için temel önerileri (kısa)
export default function AfetBilgisi({ onKapat }) {
  const t = useT()
  const b = AFET_BILGISI[t.dil] || AFET_BILGISI.tr
  return (
    <div className="v-ortu" role="dialog" aria-modal="true" aria-labelledby="bilgi-baslik">
      <div className="v-pencere">
        <h2 id="bilgi-baslik">{b.baslik}</h2>
        {b.bolumler.map(([baslik, maddeler]) => (
          <section key={baslik}>
            <h3>{baslik}</h3>
            <ul>{maddeler.map((m) => <li key={m}><Kalin metin={m} /></li>)}</ul>
          </section>
        ))}
        <p className="v-not">{b.kaynak}</p>
        <p><a className="v-acil" href="tel:112">{t('acil112')}</a></p>
        <button className="v-buton" onClick={onKapat}>{t('kapat')}</button>
      </div>
    </div>
  )
}
