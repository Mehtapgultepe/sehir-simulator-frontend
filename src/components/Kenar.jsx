import { useState } from 'react'
import { sayi } from '../bicim'
import Senaryolar from './Senaryolar'

export default function Kenar({
  bilgi, saat, setSaat, mod, setMod, kapali, onYolAra, onTumunuAc,
  kritikGoster, setKritikGoster, kritikAdet, setKritikAdet,
  mahalleGoster, setMahalleGoster, mesaj, onSenaryoAc,
}) {
  const [yolAdi, setYolAdi] = useState('')
  const profil = bilgi.trafik.profil[saat]
  const nf = bilgi.nufus

  return (
    <aside className="kenar">
      <h1>Şehir Dayanıklılık Simülatörü</h1>
      <p className="soluk">{bilgi.ilce}</p>

      <section>
        <label>Günün saati: <b>{String(saat).padStart(2, '0')}:00</b></label>
        <input type="range" min="0" max="23" value={saat} onChange={(e) => setSaat(Number(e.target.value))} />
        <p className="not">
          Trafik: {bilgi.trafik.kaynak === 'İBB' ? 'İBB saatlik verisi' : 'varsayımsal saat profili'} · yollar
          boş hâline göre ×{sayi(profil, 2)} yavaş
        </p>
      </section>

      <section>
        <label>Haritaya tıklayınca</label>
        <div className="secim">
          <label><input type="radio" checked={mod === 'kapat'} onChange={() => setMod('kapat')} /> Yol kapat / aç</label>
          <label><input type="radio" checked={mod === 'tahliye'} onChange={() => setMod('tahliye')} /> Tahliye başlangıcı seç</label>
        </div>
      </section>

      <section>
        <label>Yol adıyla kapat</label>
        <form onSubmit={(e) => { e.preventDefault(); if (yolAdi.trim()) onYolAra(yolAdi.trim()) }} className="satir">
          <input type="text" value={yolAdi} placeholder="ör. Bağdat Caddesi" onChange={(e) => setYolAdi(e.target.value)} />
          <button type="submit">Kapat</button>
        </form>
        <button className="ikincil" onClick={onTumunuAc} disabled={!kapali.length}>Tüm yolları aç</button>
        <p className="not">Kapalı yol parçası: {kapali.length}</p>
        {mesaj && <p className={`mesaj ${mesaj.tur}`}>{mesaj.metin}</p>}
      </section>

      <Senaryolar kapali={kapali} saat={saat} onAc={onSenaryoAc} />

      <section>
        <label>Kritik yollar</label>
        {bilgi.kritik_var ? (
          <>
            <label className="kutu"><input type="checkbox" checked={kritikGoster}
              onChange={(e) => setKritikGoster(e.target.checked)} /> Haritada göster</label>
            <label>Gösterilecek yol sayısı: {kritikAdet}</label>
            <input type="range" min="3" max="20" value={kritikAdet} onChange={(e) => setKritikAdet(Number(e.target.value))} />
          </>
        ) : <p className="not">Henüz hesaplanmadı. Backend'de <code>python kritik.py</code> çalıştırın.</p>}
      </section>

      <section>
        <label>Nüfus</label>
        {nf.var ? (
          <>
            <p className="not">{nf.mahalle_sayisi} mahalle · {sayi(nf.toplam)} kişi · {nf.yontem}</p>
            <label className="kutu"><input type="checkbox" checked={mahalleGoster}
              onChange={(e) => setMahalleGoster(e.target.checked)} /> Mahalle sınırlarını göster</label>
            {nf.eslesmeyen?.length > 0 && <p className="not">Nüfusu bulunamayan: {nf.eslesmeyen.join(', ')}</p>}
          </>
        ) : <p className="mesaj uyari">{nf.sorun}</p>}
      </section>
    </aside>
  )
}
