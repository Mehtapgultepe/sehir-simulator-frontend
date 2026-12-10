import { useState } from 'react'
import { api } from '../api'

// Senaryonun karar vericiye yönelik kısa metin özeti. Sayılar her zaman modelden gelir; yapay zekâ yalnızca
// (backend'de anahtar verilmişse) metni akıcılaştırır ve uydurma sayı içeren yanıt reddedilir.
export default function YoneticiOzeti({ kapali, saat, bilgi, sonuc: r, setSonuc }) {
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState(null)
  const [kopyalandi, setKopyalandi] = useState(false)
  const olustur = async () => {
    setYukleniyor(true); setHata(null); setKopyalandi(false)
    try { setSonuc(await api.yoneticiOzeti(kapali, saat)) } catch (e) { setHata(e.message) } finally { setYukleniyor(false) }
  }
  const metin = r ? [...r.paragraflar, '', 'Öneriler:', ...r.oneriler.map((o) => `• ${o}`)].join('\n') : ''
  const kopyala = async () => {
    try { await navigator.clipboard.writeText(metin); setKopyalandi(true) } catch (e) { setHata('Panoya kopyalanamadı; metni seçip kopyalayın.') }
  }
  return (
    <section className="kart">
      <h2>Yönetici özeti</h2>
      <p className="not">Ekrandaki senaryoyu (kapalı yollar, saat) karar vericinin okuyacağı birkaç paragrafa çevirir.
        {bilgi.yapay_zeka_ozeti
          ? ' Metin yapay zekâyla yazılır; içindeki her sayı modelin sonucuyla karşılaştırılır, tutmazsa kural tabanlı metin kullanılır.'
          : ' Kural tabanlı üretilir (yapay zekâ için backend\'de ANTHROPIC_API_KEY verilebilir).'}</p>
      <button onClick={olustur} disabled={yukleniyor}>{yukleniyor ? 'Hazırlanıyor…' : 'Özeti oluştur'}</button>
      {hata && <p className="mesaj hata">{hata}</p>}
      {r && (
        <div className="ozet-metni">
          {r.paragraflar.map((p, i) => <p key={i}>{p}</p>)}
          {r.oneriler.length > 0 && (<><h3>Öneriler</h3><ul>{r.oneriler.map((o, i) => <li key={i}>{o}</li>)}</ul></>)}
          <div className="satir">
            <span className="not">{r.kaynak === 'yapay_zeka' ? 'Yapay zekâ ile yazıldı · sayılar doğrulandı' : 'Kural tabanlı'}</span>
            <button className="ikincil" onClick={kopyala}>{kopyalandi ? 'Kopyalandı' : 'Metni kopyala'}</button>
          </div>
        </div>
      )}
    </section>
  )
}
