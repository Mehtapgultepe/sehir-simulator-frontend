import { api } from '../api'
import { sayi } from '../bicim'
import Gosterge from './Gosterge'
import Tablo from './Tablo'

// Haritadaki mahalle dolgusu: öncelik puanının ilçedeki en yüksek değere oranı
export const KIRILGAN_RENKLERI = ['#fee5d9', '#fcae91', '#fb6a4a', '#cb181d']
export function kirilganRenkleri(sonuc) {
  if (!sonuc?.var) return null
  const satirlar = sonuc.mahalleler.filter((m) => m.osm)
  const enBuyuk = Math.max(1, ...satirlar.map((m) => m['Öncelik puanı (kişi-dk)'] || 0))
  return Object.fromEntries(satirlar.map((m) => {
    const oran = (m['Öncelik puanı (kişi-dk)'] || 0) / enBuyuk
    return [m.osm, KIRILGAN_RENKLERI[Math.min(3, Math.floor(oran * 4))]]
  }))
}

export default function KirilganGruplar({ kapali, saat, bilgi, islem, sonuc: r, setSonuc, haritada, setHaritada }) {
  const o = r?.ozet
  const esik = o?.esik_dk ?? 10
  return (
    <>
      <p className="not">Afette en çok yardıma ihtiyaç duyanlar yaşlılar ve yürüme güçlüğü çekenlerdir. Her mahallenin
        65 yaş üstü nüfusu, yavaş yürüyüşle (saatte {sayi(bilgi.yurume_profilleri?.yasli?.hiz_kmh ?? 2.6, 1)} km,
        varsayım) en yakın toplanma alanına uzaklığı ve hastaneye araç süresi birlikte değerlendirilir.
        Öncelik puanı = yaşlı nüfus × {esik} dakikayı aşan yürüyüş süresi + toplanmaya hiç ulaşamayanlar.</p>
      {!bilgi.yas_var && (
        <p className="mesaj uyari">Mahalle yaş verisi yok: 65+ oranı yerine toplam nüfus kullanılır
          (<code>veri/mahalle_yas.csv</code> ekleyin).</p>
      )}
      <button onClick={() => islem.calistir(async () => setSonuc(await api.kirilgan(kapali, saat)))}>Kırılgan grupları hesapla</button>
      {islem.yukleniyor && <p className="not">Hesaplanıyor…</p>}
      {islem.hata && <p className="mesaj hata">{islem.hata}</p>}
      {r && !r.var && <p className="mesaj uyari">{r.sorun}</p>}
      {o && (
        <>
          <div className="gostergeler">
            <Gosterge baslik="İlçede 65+ nüfus" deger={sayi(o.ilce_yasli)} aciklama={o.ilce_yasli_orani != null ? `Nüfusun %${sayi(o.ilce_yasli_orani, 1)}'i` : ''} />
            <Gosterge baslik="Öncelikli mahalle" deger={sayi(o.oncelikli_mahalle)} aciklama={`Yaşlıların yürüyüşü ${esik} dk'yı aşan`} />
            <Gosterge baslik="Yürüyüş ağı" deger={o.yaya_agi ? 'Yaya ağı' : 'Araç ağı'}
              aciklama={o.yaya_agi ? 'Merdivenler hesaba katıldı' : 'Yaya ağı indirilmedi (yaklaşık)'} />
          </div>
          {!o.yaya_agi && (
            <p className="mesaj bilgi">Yürüme süreleri araç yol ağı üzerinden yaklaşık hesaplandı. Merdiven ve yaya
              yolları için backend'de <code>python veri_indir.py --yaya</code> çalıştırın.</p>
          )}
          {o.eslesmeyen?.length > 0 && <p className="not">Yaş verisi eşleşmeyen mahalleler: {o.eslesmeyen.join(', ')}.</p>}
          <label className="kutu"><input type="checkbox" checked={haritada} onChange={(e) => setHaritada(e.target.checked)} /> Haritada mahalleleri önceliğe göre renklendir</label>
          {haritada && (
            <div className="renk-olcegi">
              <span>Düşük</span>
              {KIRILGAN_RENKLERI.map((c) => <i key={c} style={{ background: c }} />)}
              <span>Yüksek öncelik</span>
            </div>
          )}
          <Tablo satirlar={r.mahalleler} />
          <p className="not">Kaynak: mahalle yaş dağılımı {bilgi.yas_var ? '(TÜİK ADNKS, belediye açık verisi)' : 'yok'};
            yürüme hızları varsayımdır ve ekranda öyle belirtilir.</p>
        </>
      )}
    </>
  )
}
