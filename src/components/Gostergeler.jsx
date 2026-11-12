import Gosterge from './Gosterge'
import { sayi } from '../bicim'

export default function Gostergeler({ senaryo, esik = 1 }) {
  if (!senaryo) return <div className="gostergeler"><div className="gosterge yukleniyor">Hesaplanıyor…</div></div>
  const o = senaryo.ozet
  const nf = o.nufus
  const etkFark = o.etkilenen_kavsak ? o.etkilenen_ort_sonra_dk - o.etkilenen_ort_once_dk : null
  return (
    <>
      <div className="gostergeler">
        {nf ? (
          <>
            <Gosterge baslik="İlçe ortalaması (kişi başı)" deger={`${sayi(nf.ort_sure_sonra_dk, 1)} dk`}
              aciklama="Nüfus ağırlıklı: kalabalık mahalleler ortalamayı daha çok etkiler." />
            <Gosterge baslik={`Süresi ${esik}+ dk uzayan nüfus`} deger={sayi(nf.uzayan_nufus)}
              aciklama={`${o.etkilenen_kavsak} kavşak`} />
          </>
        ) : (
          <>
            <Gosterge baslik="İlçe ortalaması" deger={`${sayi(o.ortalama_sure_sonra_dk, 1)} dk`} />
            <Gosterge baslik={`Etkilenen kavşak (${esik}+ dk)`} deger={sayi(o.etkilenen_kavsak)} />
          </>
        )}
        <Gosterge baslik="Etkilenen bölgede ortalama" deger={`${sayi(o.etkilenen_ort_sonra_dk, 1)} dk`} fark={etkFark} />
        <Gosterge baslik={nf ? 'Hastaneden kopan nüfus' : 'Hastaneden kopan kavşak'}
          deger={sayi(nf ? nf.kopan_nufus : o.hastaneden_kopan_kavsak)} />
      </div>
      {o.etkilenen_kavsak > 0 && (
        <p className="not">
          En kötü etkilenen noktada süre {sayi(o.en_buyuk_artis_dk, 1)} dk uzadı.
          {nf && ` Toplam kayıp: ${sayi(nf.kisi_dakika_kaybi)} kişi-dakika.`}
        </p>
      )}
    </>
  )
}
