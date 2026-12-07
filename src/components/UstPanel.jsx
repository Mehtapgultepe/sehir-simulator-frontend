// Üst panel: marka, sayfa sekmeleri ve senaryonun durumu
export const SAYFALAR = [
  { id: 'senaryo', ad: 'Senaryo' },
  { id: 'planlama', ad: 'Planlama araçları' },
  { id: 'analiz', ad: 'Analizler' },
  { id: 'rapor', ad: 'Rapor' },
  { id: 'yardim', ad: 'Nasıl kullanılır?' },
]

export default function UstPanel({ bilgi, sayfa, setSayfa, saatYazi, canli, kapaliSayisi, hesaplaniyor, onTumunuAc }) {
  return (
    <header className="ust-panel">
      <div className="marka">
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
          <rect width="32" height="32" rx="7" fill="#24313f" />
          <path d="M6 10h20M6 22h20M11 5v22M21 5v22" stroke="#9AA5B1" strokeWidth="2" />
          <path d="M11 16h10" stroke="#F08A4B" strokeWidth="3" strokeDasharray="3 2" />
          <circle cx="21" cy="22" r="4" fill="#4a90d9" />
        </svg>
        <div>
          <div className="marka-ad">Şehir Dayanıklılık<span className="uzun"> Simülatörü</span></div>
          <div className="marka-alt">{bilgi.ilce.split(',')[0]} · Afet planlaması için karar destek</div>
        </div>
      </div>

      <nav className="sekme-cubugu">
        {SAYFALAR.map((s) => (
          <button key={s.id} className={sayfa === s.id ? 'aktif' : ''} onClick={() => setSayfa(s.id)}>{s.ad}</button>
        ))}
      </nav>

      <div className="durum-alani">
        <span className={`hap ${canli ? 'canli' : ''}`}>{canli ? <span className="canli-nokta" /> : '🕒'} {saatYazi}</span>
        {kapaliSayisi > 0 ? (
          <span className="hap uyari">
            {kapaliSayisi}<span className="uzun"> yol parçası</span> kapalı
            <button className="hap-buton" onClick={onTumunuAc} title="Tüm yolları aç" aria-label="Tüm yolları aç">×</button>
          </span>
        ) : <span className="hap iyi">Normal durum</span>}
        {hesaplaniyor && <span className="hap"><span className="donen" /><span className="uzun"> hesaplanıyor</span></span>}
      </div>
    </header>
  )
}
