import { useEffect } from 'react'

// Haritanın altında kısa bildirim; "Geri al" ile son değişiklik geri alınır
export function Bildirim({ metin, geriAl, onKapat }) {
  useEffect(() => {
    const t = setTimeout(onKapat, 6000)
    return () => clearTimeout(t)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps -- her bildirim kendi key'iyle yeniden kurulur
  return (
    <div className="bildirim" role="status">
      <span>{metin}</span>
      {geriAl && <button onClick={geriAl}>Geri al</button>}
      <button className="kapat" onClick={onKapat} aria-label="Kapat">×</button>
    </div>
  )
}

// İlk açılışta kısa tanıtım kartı (bir kez gösterilir)
export function HosGeldin({ onKapat, onYardim }) {
  return (
    <div className="hosgeldin-arka">
      <div className="hosgeldin" role="dialog" aria-label="Hoş geldiniz">
        <h2>Şehir Dayanıklılık Simülatörü</h2>
        <p>Yollar kapandığında hangi mahallelerin hastaneden ve toplanma alanından koptuğunu önceden görün.</p>
        <ol>
          <li><b>Haritada bir yola tıklayın:</b> yol kapanır, süreler anında yeniden hesaplanır.</li>
          <li><b>Üstteki kartlara bakın:</b> kaç kişinin etkilendiğini gösterir.</li>
          <li><b>Hazır senaryoları deneyin:</b> Senaryo panelinde "En kritik 3 yol kapanırsa".</li>
        </ol>
        <p className="not">Renkler: yeşil yakın, kırmızı uzak, mor hastaneye ulaşılamıyor.</p>
        <div className="satir">
          <button onClick={onKapat}>Başla</button>
          <button className="ikincil" onClick={onYardim}>Nasıl kullanılır?</button>
        </div>
      </div>
    </div>
  )
}
