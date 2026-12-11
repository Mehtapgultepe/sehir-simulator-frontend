import { useEffect, useState } from 'react'
import { DILLER, useT } from './dil'

// Adım adım yürüme tarifi ve sesli okuma (yaşlılar, görme güçlüğü çekenler ve haritayı okumakta zorlananlar için)
const SIMGE = { basla: '●', duz: '↑', hafif_sag: '↗', hafif_sol: '↖', sag: '→', sol: '←', geri: '↩', var: '⚑' }
const sesVar = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window

function sesBul(dil) {
  const kod = DILLER[dil].ses.slice(0, 2)
  return window.speechSynthesis.getVoices().find((s) => s.lang?.toLowerCase().startsWith(kod)) || null
}

export default function Tarif({ adimlar, hedef }) {
  const t = useT()
  const [okunuyor, setOkunuyor] = useState(false)
  const [acik, setAcik] = useState(false)

  // Sayfa kapanınca, rota ya da dil değişince okuma durur
  useEffect(() => () => { if (sesVar) window.speechSynthesis.cancel() }, [adimlar, t])

  const metinler = (adimlar || []).map((a) => t.adim(a, hedef))
  const oku = () => {
    if (!sesVar) return
    const s = window.speechSynthesis
    s.cancel()
    const ses = sesBul(t.dil)
    const okunacak = [t('tarifGiris', { hedef }), ...metinler]
    okunacak.forEach((m, i) => {
      const u = new SpeechSynthesisUtterance(m)
      u.lang = DILLER[t.dil].ses
      u.rate = 0.9 // biraz yavaş: yaşlı kullanıcılar için
      if (ses) u.voice = ses
      if (i === okunacak.length - 1) { u.onend = () => setOkunuyor(false); u.onerror = () => setOkunuyor(false) }
      s.speak(u)
    })
    setOkunuyor(true)
    setAcik(true)
  }
  const durdur = () => { window.speechSynthesis.cancel(); setOkunuyor(false) }

  if (!adimlar?.length) return null
  return (
    <details className="v-kart v-tarif" open={acik} onToggle={(e) => setAcik(e.currentTarget.open)}>
      <summary>{t('tarifBaslik', { n: adimlar.length - 1 })}</summary>
      {sesVar && (
        <button className="v-buton ikincil v-ses" onClick={okunuyor ? durdur : oku} aria-pressed={okunuyor}>
          {okunuyor ? t('okumayiDurdur') : t('sesliOku')}
        </button>
      )}
      <ol className="v-adimlar">
        {adimlar.map((a, i) => (
          <li key={i} className={`v-adim ${a.yon}`}>
            <span className="v-adim-simge" aria-hidden="true">{SIMGE[a.yon] || '•'}</span>
            <span dir="auto">{metinler[i]}</span>
          </li>
        ))}
      </ol>
      <p className="v-not v-kucuk-yazi">{t('mesafeNotu')}</p>
    </details>
  )
}
