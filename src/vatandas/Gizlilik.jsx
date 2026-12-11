import { useState } from 'react'
import { cihazdakiVerileriSil } from './depo'
import { useT } from './dil'
import { GIZLILIK } from './icerik'
import Kalin from './Kalin'
import { uyariKapat } from './uyari'

// Kişisel verilerin korunması (KVKK) aydınlatma metni: bu sayfa hangi veriyi neden işler
export default function Gizlilik({ iletisim, istemciSn, onKapat, onSilindi }) {
  const t = useT()
  const [silindi, setSilindi] = useState(false)
  const g = (GIZLILIK[t.dil] || GIZLILIK.tr)({ dk: Math.max(1, Math.round((istemciSn || 600) / 60)) })
  const sil = async () => {
    await uyariKapat()
    await cihazdakiVerileriSil()
    setSilindi(true)
    onSilindi?.()
  }
  return (
    <div className="v-ortu" role="dialog" aria-modal="true" aria-labelledby="gizlilik-baslik">
      <div className="v-pencere">
        <h2 id="gizlilik-baslik">{g.baslik}</h2>
        <p>{g.giris}</p>
        {g.bolumler.map(([baslik, maddeler]) => (
          <section key={baslik}>
            <h3>{baslik}</h3>
            <ul>{maddeler.map((m) => <li key={m}><Kalin metin={m} /></li>)}</ul>
          </section>
        ))}
        <h3>{g.haklarBaslik}</h3>
        <p>{g.haklar}{' '}
          {iletisim ? <><a href={`mailto:${iletisim}`} dir="ltr">{iletisim}</a>{g.iletisimli.startsWith('.') ? '' : ' '}{g.iletisimli}</> : g.iletisimsiz}
          {' '}{g.cihaz}</p>
        {silindi
          ? <p className="v-mesaj basari">{t('verilerSilindi')}</p>
          : <button className="v-buton ikincil" onClick={sil}>{t('verileriSil')}</button>}
        <button className="v-buton" onClick={onKapat}>{t('kapat')}</button>
      </div>
    </div>
  )
}
