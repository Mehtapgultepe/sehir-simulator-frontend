import { RENKLER } from '../bicim'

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
          <li><b>Analizler:</b> kritik yollar, dayanıklılık eğrisi, 24 saatlik erişim.</li>
          <li><b>Rapor:</b> ekrandaki tüm tabloları Excel olarak indirin. Tahliye rotası seçiliyse rotalar da (süre, uzunluk, rota noktaları) eklenir.</li>
        </ol>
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
          Adrese Dayalı Nüfus Kayıt Sistemi, 2025 (mahalle nüfusları). Varsayımlar ekranda "varsayım" olarak belirtilir.</p>
      </div>
    </div>
  )
}
