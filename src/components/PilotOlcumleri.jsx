import { useCallback, useEffect, useState } from 'react'
import { api, vatandasAdresi } from '../api'
import { sayi } from '../bicim'
import Gosterge from './Gosterge'

const PROFIL_ADI = { standart: 'Standart', yasli: 'Yaşlı / yavaş', tekerlekli: 'Tekerlekli sandalye', bilinmiyor: 'Belirtilmemiş' }
const zaman = (s) => (s ? new Date(s).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—')
const yuzde = (x) => (x == null ? '—' : `%${sayi(x, 1)}`)

// Soru başına 1–5 dağılımı yatay çubuklarla
function Dagilim({ s }) {
  const enCok = Math.max(1, ...Object.values(s.dagilim))
  return (
    <div className="dagilim">
      {['5', '4', '3', '2', '1'].map((p) => (
        <div key={p} className="dagilim-satir">
          <span>{p}</span>
          <span className="dagilim-cubuk"><i style={{ width: `${(100 * s.dagilim[p]) / enCok}%` }} /></span>
          <span className="sag">{s.dagilim[p]}</span>
        </div>
      ))}
    </div>
  )
}

// Pilot ölçümleri ve vatandaş anketi: challenge kartındaki "hız, güvenilirlik, erişilebilirlik" ve kullanıcı geri bildirimi
export default function PilotOlcumleri({ veri, setVeri }) {
  const [hata, setHata] = useState(null)
  const [sifirOnay, setSifirOnay] = useState(false)
  const yukle = useCallback(async () => {
    try {
      const [ozet, anket] = await Promise.all([api.pilotOlcumleri(), api.geriBildirimler()])
      setVeri({ ozet, anket }); setHata(null)
    } catch (e) { setHata(e.message) }
  }, [setVeri])
  useEffect(() => { yukle() }, [yukle])

  const sifirla = async () => {
    try { const ozet = await api.pilotSifirla(); setVeri((v) => ({ ...v, ozet })); setSifirOnay(false) } catch (e) { setHata(e.message) }
  }
  const yorumSil = async (id) => {
    try { await api.geriBildirimSil(id); yukle() } catch (e) { setHata(e.message) }
  }

  const o = veri?.ozet
  const g = o?.geri_bildirim
  const yorumlar = (veri?.anket?.kayitlar || []).filter((k) => k.yorum)
  return (
    <>
      <p className="not">Vatandaş sayfasının pilot ölçümleri. Rota sayaçları konum içermez; anket isimsizdir.
        Pilot başlarken sayaçları sıfırlayın, kullanıcılara <a href={vatandasAdresi()} target="_blank" rel="noreferrer">vatandaş
        sayfasının</a> QR kodunu (Nasıl kullanılır? sayfası) verin.</p>
      <div className="satir">
        <button className="ikincil" onClick={yukle}>Yenile</button>
        {sifirOnay
          ? <><button className="tehlike" onClick={sifirla}>Rota sayaçlarını sıfırla</button><button className="ikincil" onClick={() => setSifirOnay(false)}>Vazgeç</button></>
          : <button className="ikincil" onClick={() => setSifirOnay(true)}>Pilotu başlat (sayaçları sıfırla)</button>}
      </div>
      {hata && <p className="mesaj hata">{hata}</p>}
      {o && (
        <>
          <h3>Hız ve güvenilirlik <span className="soluk">· {zaman(o.olcum.baslangic)}'den beri</span></h3>
          <div className="gostergeler">
            <Gosterge baslik="Rota isteği" deger={sayi(o.olcum.rota_istegi)} aciklama={`${sayi(o.olcum.paket_indirme)} çevrimdışı paket indirildi`} />
            <Gosterge baslik="Rota bulunma oranı" deger={yuzde(o.olcum.basari_yuzde)}
              aciklama={`${sayi(o.olcum.rota_bulunamadi)} rotasız · ${sayi(o.olcum.rota_hata)} geçersiz nokta`} />
            <Gosterge baslik="Yanıt süresi (medyan)" deger={o.olcum.yanit_medyan_ms == null ? '—' : `${sayi(o.olcum.yanit_medyan_ms)} ms`}
              aciklama={o.olcum.yanit_p95_ms == null ? '' : `İsteklerin %95'i ${sayi(o.olcum.yanit_p95_ms)} ms altında`} />
            <Gosterge baslik="Ort. yürüyüş süresi" deger={o.olcum.ort_yurume_dk == null ? '—' : `${sayi(o.olcum.ort_yurume_dk, 1)} dk`}
              aciklama="Bulunan en iyi rotalar" />
          </div>
          {Object.keys(o.olcum.profil).length > 0 && (
            <p className="not">Erişilebilirlik: {Object.entries(o.olcum.profil).map(([k, n]) => `${PROFIL_ADI[k] || k} ${sayi(n)}`).join(' · ')} rota isteği.</p>
          )}

          <h3>Vatandaş bildirimleri</h3>
          <div className="gostergeler">
            <Gosterge baslik="Bildirim" deger={sayi(o.bildirim.toplam)} aciklama={`${sayi(o.bildirim.fotografli)} fotoğraflı`} />
            <Gosterge baslik="Onaylanan / reddedilen" deger={`${sayi(o.bildirim.onaylanan)} / ${sayi(o.bildirim.reddedilen)}`}
              aciklama={`${sayi(o.bildirim.bekleyen)} bekliyor`} />
            <Gosterge baslik="Karar süresi (medyan)" deger={o.bildirim.karar_medyan_dk == null ? '—' : `${sayi(o.bildirim.karar_medyan_dk, 1)} dk`} />
            <Gosterge baslik="Çevrimdışı gönderilen" deger={sayi(o.bildirim.cevrimdisi_kuyruktan)}
              aciklama="İnternet yokken yazılıp sonra iletilen" />
            <Gosterge baslik="Anlık uyarı abonesi" deger={sayi(o.saha.anlik_uyari_abone)}
              aciklama="Acil duyuruları telefonda alan" />
          </div>

          <h3>Saha ve arama-kurtarma</h3>
          <div className="gostergeler">
            <Gosterge baslik="İhtiyaç bildiren alan" deger={sayi(o.saha.ihtiyac_raporlu_alan)}
              aciklama="Görevlisi saha sayfasından durum gönderen toplanma alanı" />
            <Gosterge baslik="Enkaz bildirimi (ekip bekleyen)" deger={sayi(o.arama_kurtarma.yeni)}
              aciklama={`${sayi(o.arama_kurtarma.atandi)} atandı · ${sayi(o.arama_kurtarma.mudahalede)} müdahalede`} />
            <Gosterge baslik="Tamamlanan" deger={sayi(o.arama_kurtarma.tamamlandi)} />
            <Gosterge baslik="Ekip atama (medyan)" deger={o.arama_kurtarma.atama_medyan_dk == null ? '—' : `${sayi(o.arama_kurtarma.atama_medyan_dk, 1)} dk`}
              aciklama={o.arama_kurtarma.tamamlama_medyan_dk == null ? '' : `Tamamlanma medyanı ${sayi(o.arama_kurtarma.tamamlama_medyan_dk, 1)} dk`} />
          </div>

          <h3>Kullanıcı geri bildirimi <span className="soluk">· {sayi(g.toplam)} yanıt</span></h3>
          {g.toplam === 0 && <p className="not">Henüz anket yanıtı yok. Vatandaş sayfasında rota gösterildikten sonra anket önerilir.</p>}
          {g.toplam > 0 && (
            <div className="anket-sorulari">
              {Object.entries(g.sorular).map(([k, s]) => (
                <div key={k} className="anket-soru">
                  <div><b>{s.soru}</b></div>
                  <div className="not">Ortalama {s.ortalama == null ? '—' : sayi(s.ortalama, 2)} / 5 · olumlu (4–5) {yuzde(s.olumlu_yuzde)} · {sayi(s.yanit)} yanıt</div>
                  {s.yanit > 0 && <Dagilim s={s} />}
                </div>
              ))}
              <p className="not">Profil: {Object.entries(g.profil).map(([k, n]) => `${PROFIL_ADI[k] || k} ${n}`).join(' · ')} ·
                Cihaz: {Object.entries(g.cihaz).map(([k, n]) => `${k} ${n}`).join(' · ')}</p>
            </div>
          )}
          {yorumlar.length > 0 && (
            <details>
              <summary>Yorumlar ({yorumlar.length})</summary>
              <ul className="bildirim-listesi">
                {yorumlar.map((k) => (
                  <li key={k.id}>
                    <div className="not">{zaman(k.zaman)} · {PROFIL_ADI[k.profil || 'bilinmiyor']}</div>
                    <p className="bildirim-metin">{k.yorum}</p>
                    <button className="ikincil" onClick={() => yorumSil(k.id)}>Sil</button>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </>
  )
}
