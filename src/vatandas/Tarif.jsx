import { useEffect, useState } from 'react'

// Adım adım yürüme tarifi ve sesli okuma (yaşlılar, görme güçlüğü çekenler ve haritayı okumakta zorlananlar için)
const SIMGE = { basla: '●', duz: '↑', hafif_sag: '↗', hafif_sol: '↖', sag: '→', sol: '←', geri: '↩', var: '⚑' }
const sesVar = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window

function turkceSes() {
  const sesler = window.speechSynthesis.getVoices()
  return sesler.find((s) => s.lang?.toLowerCase().startsWith('tr')) || null
}

export default function Tarif({ adimlar, hedef }) {
  const [okunuyor, setOkunuyor] = useState(false)
  const [acik, setAcik] = useState(false)

  // Sayfa kapanınca ya da rota değişince okuma durur
  useEffect(() => () => { if (sesVar) window.speechSynthesis.cancel() }, [adimlar])

  const oku = () => {
    if (!sesVar) return
    const s = window.speechSynthesis
    s.cancel()
    const ses = turkceSes()
    const metinler = [`${hedef} toplanma alanına yürüme tarifi.`, ...adimlar.map((a) => a.metin)]
    metinler.forEach((m, i) => {
      const u = new SpeechSynthesisUtterance(m)
      u.lang = 'tr-TR'
      u.rate = 0.9  // biraz yavaş: yaşlı kullanıcılar için
      if (ses) u.voice = ses
      if (i === metinler.length - 1) { u.onend = () => setOkunuyor(false); u.onerror = () => setOkunuyor(false) }
      s.speak(u)
    })
    setOkunuyor(true)
    setAcik(true)
  }
  const durdur = () => { window.speechSynthesis.cancel(); setOkunuyor(false) }

  if (!adimlar?.length) return null
  return (
    <details className="v-kart v-tarif" open={acik} onToggle={(e) => setAcik(e.currentTarget.open)}>
      <summary>Adım adım tarif ({adimlar.length - 1} adım)</summary>
      {sesVar && (
        <button className="v-buton ikincil v-ses" onClick={okunuyor ? durdur : oku} aria-pressed={okunuyor}>
          {okunuyor ? '■ Okumayı durdur' : '🔊 Sesli oku'}
        </button>
      )}
      <ol className="v-adimlar">
        {adimlar.map((a, i) => (
          <li key={i} className={`v-adim ${a.yon}`}>
            <span className="v-adim-simge" aria-hidden="true">{SIMGE[a.yon] || '•'}</span>
            <span>{a.metin}</span>
          </li>
        ))}
      </ol>
      <p className="v-not v-kucuk-yazi">Mesafeler yaklaşıktır; tabelalara ve görevlilerin yönlendirmesine uyun.</p>
    </details>
  )
}
