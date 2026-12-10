// Afet farkındalığı: AFAD'ın deprem anı ve sonrası için temel önerileri (kısa)
export default function AfetBilgisi({ onKapat }) {
  return (
    <div className="v-ortu" role="dialog" aria-modal="true" aria-labelledby="bilgi-baslik">
      <div className="v-pencere">
        <h2 id="bilgi-baslik">Depremde ne yapmalıyım?</h2>
        <h3>Sarsıntı sırasında</h3>
        <ul>
          <li><b>Çök, kapan, tutun:</b> sağlam bir masa ya da koltuğun yanına çökün, başınızı ve ensenizi koruyun, tutunun.</li>
          <li>Merdiven ve asansör kullanmayın; pencere, cam ve devrilebilecek eşyalardan uzak durun.</li>
          <li>Dışarıdaysanız binalardan, ağaçlardan ve elektrik direklerinden uzaklaşın.</li>
        </ul>
        <h3>Sarsıntıdan sonra</h3>
        <ul>
          <li>Gaz, elektrik ve suyu kapatın; kibrit ya da çakmak yakmayın.</li>
          <li>Hasarlı binalara girmeyin. Bu sayfadaki rotayla <b>yürüyerek</b> toplanma alanına gidin.</li>
          <li>Aracınızı kullanmayın ve yolda bırakmayın: yollar ambulans ve itfaiye için açık kalmalı.</li>
          <li>Telefonla kısa konuşun, mümkünse mesaj yazın; hatları meşgul etmeyin. Acil durumda <a href="tel:112">112</a>.</li>
          <li>Geçilemeyen bir yol görürseniz bu sayfadan <b>“Yol kapalı bildir”</b> ile haber verin.</li>
        </ul>
        <h3>Önceden hazırlık: afet çantası</h3>
        <ul>
          <li>Su, bozulmayan yiyecek, ilk yardım malzemesi, düzenli kullandığınız ilaçlar</li>
          <li>Düdük, el feneri ve yedek pil, şarj aleti / taşınabilir şarj cihazı</li>
          <li>Kimlik ve önemli belgelerin kopyaları, bir miktar nakit</li>
        </ul>
        <p className="v-not">Kaynak: AFAD (afad.gov.tr) deprem anı ve afet çantası önerileri. Toplanma alanınızı
          e-Devlet'teki “Afet ve Acil Durum Toplanma Alanı Sorgulama” hizmetinden de doğrulayın.</p>
        <button className="v-buton" onClick={onKapat}>Kapat</button>
      </div>
    </div>
  )
}
