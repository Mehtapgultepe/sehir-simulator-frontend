import { useState } from 'react'
import { cihazdakiVerileriSil } from './depo'

// Kişisel verilerin korunması (KVKK) aydınlatma metni: bu sayfa hangi veriyi neden işler
export default function Gizlilik({ iletisim, istemciSn, onKapat }) {
  const [silindi, setSilindi] = useState(false)
  const dk = Math.max(1, Math.round((istemciSn || 600) / 60))
  const sil = async () => { await cihazdakiVerileriSil(); setSilindi(true) }
  return (
    <div className="v-ortu" role="dialog" aria-modal="true" aria-labelledby="gizlilik-baslik">
      <div className="v-pencere">
        <h2 id="gizlilik-baslik">Kişisel verileriniz (KVKK aydınlatma metni)</h2>
        <p>Bu sayfa, afet anında en yakın güvenli toplanma alanına yürüyüş rotası göstermek için hazırlanmış bir
          pilot uygulamadır. 6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında hangi verilerin neden
          işlendiği aşağıdadır. Sizden ad, soyad, T.C. kimlik numarası ya da telefon numarası istenmez.</p>
        <h3>Konumunuz</h3>
        <ul>
          <li>“Konumumu kullan” ya da haritaya dokunduğunuzda konumunuz yalnız rotayı hesaplamak için sunucuya
            gönderilir; sunucuda <b>kaydedilmez</b>.</li>
          <li>Rota çevrimdışı da görünsün diye son rotanız <b>yalnız bu cihazda</b> saklanır.</li>
          <li>Sayfa, rota hızını ölçmek için konum içermeyen anonim sayaçlar tutar (hesaplama süresi, seçilen
            yürüme profili).</li>
        </ul>
        <h3>“Yol kapalı” bildirimleri</h3>
        <ul>
          <li>Bildirdiğiniz noktanın konumu, türü, açıklaması ve isteğe bağlı fotoğraf, yetkililerin inceleyip
            onaylaması için saklanır.</li>
          <li>Fotoğrafın içindeki konum ve cihaz bilgileri (EXIF) gönderilmeden önce silinir.</li>
          <li>Kötüye kullanımı önlemek için bağlantı adresiniz en fazla {dk} dakika yalnız bellekte tutulur,
            kaydedilmez.</li>
        </ul>
        <h3>Anket</h3>
        <ul>
          <li>Puanlarınız ve yorumunuz isimsiz saklanır. Yoruma kişisel bilgi yazmayın.</li>
        </ul>
        <h3>Üçüncü taraflar</h3>
        <ul>
          <li>Harita görüntüleri OpenStreetMap sunucularından, adres araması OpenStreetMap Nominatim hizmetinden
            alınır; bu hizmetler bağlantı adresinizi görebilir.</li>
        </ul>
        <h3>Haklarınız</h3>
        <p>KVKK'nın 11. maddesindeki haklarınızı (bilgi isteme, düzeltme, silme vb.) kullanmak için
          {iletisim ? <> <a href={`mailto:${iletisim}`}>{iletisim}</a> adresine yazabilirsiniz.</> : ' pilot uygulamayı yürüten ekibe başvurabilirsiniz.'}
          {' '}Bu cihazdaki kayıtları aşağıdaki düğmeyle kendiniz silebilirsiniz.</p>
        {silindi
          ? <p className="v-mesaj basari">Bu cihazdaki kayıtlar (son rota, bekleyen bildirimler, çevrimdışı harita) silindi.</p>
          : <button className="v-buton ikincil" onClick={sil}>Bu cihazdaki verilerimi sil</button>}
        <button className="v-buton" onClick={onKapat}>Kapat</button>
      </div>
    </div>
  )
}
