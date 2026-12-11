import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { gorevliAdresi, vatandasAdresi } from '../api'
import { RENKLER } from '../bicim'

// Vatandaş sayfasının QR kodu: sunumda ve afişte telefonla okutulur
function VatandasQR() {
  const adres = vatandasAdresi()
  const [qr, setQr] = useState(null)
  useEffect(() => {
    QRCode.toDataURL(adres, { width: 220, margin: 1, errorCorrectionLevel: 'M' }).then(setQr).catch(() => setQr(null))
  }, [adres])
  return (
    <div className="vatandas-qr">
      {qr && <img src={qr} width="132" height="132" alt="Vatandaş sayfası QR kodu" />}
      <div>
        <p>Telefonla okutun ya da paylaşın: <a href={adres} target="_blank" rel="noreferrer">{adres}</a></p>
        <p className="not">Konumdan en yakın güvenli toplanma alanına yürüyüş rotası, adım adım ve sesli tarif,
          2 yedek rota, açık hastane, yaşlı / tekerlekli sandalye seçeneği, duyurular, “yol kapalı” bildirimi ve
          kısa anket. Ana ekrana eklenebilir; internet kesilince son rota, toplanma alanları ve duyurular görünmeye
          devam eder.</p>
      </div>
    </div>
  )
}

export default function YardimPaneli({ bilgi }) {
  const a = bilgi.sure_araliklari
  return (
    <div className="panel-icerik">
      <div className="bolum">
        <h3>Bu sistem ne yapar?</h3>
        <p>Yollar kapandığında (deprem, sel, yol çalışması, etkinlik) hangi mahallelerin hastaneden ve toplanma
          alanından koptuğunu <b>kriz anında değil, önceden</b> hesaplar. Afet ve acil durum yönetimi kurumlarının ve yerel yönetimlerin planlaması içindir.</p>
      </div>
      <div className="bolum">
        <h3>Nasıl kullanılır?</h3>
        <ol className="yardim-listesi">
          <li><b>Senaryo:</b> saati seçin, haritada yollara tıklayarak kapatın. Üstteki kartlar ve mahalle tablosu anında değişir.</li>
          <li><b>Kısmi kapatma:</b> tıklama yalnızca o parçayı (iki kavşak arası) kapatır. Bir caddenin iki sokak arasını ad ile ya da haritada <b>↔ Bölüm</b> ile, bir noktanın çevresini <b>◎ Çevre</b> ile kapatın.</li>
          <li><b>Senaryo kaydetme:</b> kapalı yolları ve saati bir adla kaydedin; listeden tek tıkla yeniden açın.</li>
          <li><b>Tahliye:</b> haritanın üstündeki araç çubuğundan ⚑ Tahliye modunu seçip bir noktaya tıklayın.</li>
          <li><b>Afet planlama araçları:</b> toplanma alanı (büyüklükler düzenlenebilir) ve hastane kapasitesi, afet sonrası yol kapanması, yeni tesis yeri önerisi.</li>
          <li><b>Kırılgan gruplar:</b> 65 yaş üstü nüfusu yüksek ve toplanma alanına uzak mahalleler (Planlama sekmesi).</li>
          <li><b>Vatandaş bildirimleri:</b> vatandaşların gönderdiği kapalı yolları inceleyin, onaylayın; onaylananlar rotalardan çıkar ve senaryoya eklenebilir.</li>
          <li><b>Saha yönetimi:</b> afet anında toplanma alanlarını dolu / kapalı işaretleyin (vatandaş rotaları oraya gitmez), vatandaşlara duyuru yayınlayın, alan görevlilerinden gelen kişi sayısı ve ihtiyaçları (su, gıda, çadır, ilaç…) izleyin.</li>
          <li><b>Arama-kurtarma:</b> enkaz bildirimleri öncelik puanıyla sıralanır (enkaz altında kalan olabilir mi, aynı yerden kaç bildirim, çevredeki nüfus); ekip atayın, durumu izleyin.</li>
          <li><b>Pilot ve geri bildirim:</b> vatandaş sayfasının hızı, rota bulunma oranı, bildirim karar süresi ve kullanıcı anketi sonuçları.</li>
          <li><b>Analizler:</b> kritik yollar, hastane bağımlılığı (bir hastane devre dışı kalırsa ne olur, ona giden kritik yollar), dayanıklılık eğrisi, 24 saatlik erişim.</li>
          <li><b>Rapor:</b> yönetici özeti oluşturun; ekrandaki tüm tabloları Excel olarak indirin. Tahliye rotası seçiliyse rotalar da (süre, uzunluk, rota noktaları) eklenir.</li>
        </ol>
      </div>
      <div className="bolum">
        <h3>Vatandaş sayfası</h3>
        <VatandasQR />
      </div>
      <div className="bolum">
        <h3>Saha görevlisi sayfası</h3>
        <p className="not">Toplanma alanı görevlileri ve arama-kurtarma ekipleri için telefon sayfası:{' '}
          <a href={gorevliAdresi()} target="_blank" rel="noreferrer">{gorevliAdresi()}</a>. Backend'de GOREVLI_ANAHTARI
          verilmişse bu anahtarla (ya da yönetici anahtarıyla) açılır.</p>
      </div>
      <div className="bolum">
        <h3>Harita renkleri</h3>
        <ul className="lejant-liste">
          {a.map((s, i) => <li key={s}><span style={{ background: RENKLER[i] }} /> Hastaneye {i ? a[i - 1] : 0}–{s} dakika</li>)}
          <li><span style={{ background: RENKLER[3] }} /> {a[a.length - 1]} dakikadan fazla</li>
          <li><span style={{ background: '#5e3c99' }} /> Hastaneye hiç ulaşılamıyor</li>
          <li><span style={{ background: '#111' }} /> Kapalı yol</li>
          <li><span style={{ background: '#2166ac' }} /> Kritik yol</li>
        </ul>
      </div>
      <div className="bolum">
        <h3>Veri kaynakları</h3>
        <p className="not">OpenStreetMap (yol ağı, hastaneler, toplanma alanları, binalar) · büyükşehir açık veri portalı (saatlik trafik) ·
          Adrese Dayalı Nüfus Kayıt Sistemi (mahalle nüfusları ve yaş dağılımı) · İBB Deprem Senaryosu Analiz Sonuçları
          (yüklenmişse: mahalle hasar ve yaralı tahmini). Varsayımlar ekranda "varsayım" olarak belirtilir.</p>
      </div>
    </div>
  )
}
