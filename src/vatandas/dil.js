// Vatandaş sayfasının dilleri: Türkçe, İngilizce, Arapça (sağdan sola).
// Metinler anahtarla alınır: t('anahtar') ya da parametreli t('anahtar', { n: 3 }).
// Bir çeviri eksikse Türkçesi gösterilir. Yetkililerin yazdığı duyurular ve yer adları çevrilmez.
import { createContext, useContext } from 'react'

export const DILLER = {
  tr: { ad: 'Türkçe', kisa: 'TR', yon: 'ltr', yerel: 'tr-TR', ses: 'tr-TR' },
  en: { ad: 'English', kisa: 'EN', yon: 'ltr', yerel: 'en-GB', ses: 'en-GB' },
  ar: { ad: 'العربية', kisa: 'ع', yon: 'rtl', yerel: 'ar-u-nu-latn', ses: 'ar-SA' },
}
const DIL_ANAHTARI = 'guvenli-yol-dil'

export function dilBul() {
  try {
    const k = localStorage.getItem(DIL_ANAHTARI)
    if (k && DILLER[k]) return k
  } catch (e) { /* izin yok */ }
  const tarayici = (navigator.languages || [navigator.language || 'tr']).map((d) => d.slice(0, 2).toLowerCase())
  return tarayici.find((d) => DILLER[d]) || 'tr'
}
export function dilKaydet(dil) {
  try { localStorage.setItem(DIL_ANAHTARI, dil) } catch (e) { /* izin yok */ }
}

// ------------------------------------------------------------------ metinler
const tr = {
  marka: 'Güvenli Yol',
  altBaslik: ({ ilce }) => `${ilce} · Afette toplanma alanı rotası`,
  cevrimici: 'Çevrimiçi', cevrimdisi: 'Çevrimdışı',
  tatbikat: 'TATBİKAT', tatbikatAciklama: 'Şu an bir afet tatbikatı yapılıyor; gerçek bir afet değildir.',
  dilSec: 'Dil', gorunum: 'Görünüm', buyukYazi: 'Büyük yazı', yuksekKontrast: 'Yüksek kontrast',
  yukleniyor: 'Yükleniyor…', sunucuYok: 'Sunucuya ulaşılamadı ve bu cihazda kayıtlı bilgi yok.', tekrarDene: 'Tekrar dene',
  acil112: "📞 Acil durumda 112'yi arayın",
  profil_standart: 'Standart', profil_yasli: 'Yaşlı / yavaş', profil_tekerlekli: 'Tekerlekli sandalye',
  yurumeDurumu: 'Yürüme durumu',
  internetGeldi: ({ n }) => `İnternet geldi: bekleyen ${n} bildiriminiz gönderildi.`,
  internetYokRotaYok: 'İnternet bağlantısı yok ve kayıtlı bir rota bulunmuyor.',
  konumDesteklenmiyor: 'Tarayıcınız konum bilgisini desteklemiyor; haritada bir noktaya dokunun.',
  konumAliniyor: 'Konumunuz alınıyor…',
  konumIzinYok: 'Konum izni verilmedi. Haritada bulunduğunuz yere dokunabilirsiniz.',
  konumAlinamadi: 'Konum alınamadı. Haritada bulunduğunuz yere dokunun.',
  konumDisarida: 'Bu konum ilçenin yol ağının dışında. Haritada ilçe içinde bir nokta seçin.',
  alternatif: ({ i, dk, hedef }) => `${i}. alternatif: ${dk} dk → ${hedef}`,
  kisiYaklasik: ({ n }) => `≈${n} kişi`,
  suAn: ({ durum }) => `şu an ${durum}`, alan_dolu: 'dolu', alan_kapali: 'kapalı',
  baslangic: 'Başlangıç',
  kapaliYolaDokun: 'Kapalı yolun üzerine dokunun', vazgec: 'Vazgeç',
  duyuru_acil: 'ACİL', duyuru_uyari: 'Uyarı', duyuru_bilgi: 'Duyuru',
  internetYok: 'İnternet yok. Kayıtlı son rota ve harita gösteriliyor; bildirimleriniz internet gelince gönderilir.',
  bekleyenBildirim: ({ n }) => `Gönderilmeyi bekleyen ${n} bildirim var.`,
  konumumuKullan: '📍 Konumumu kullan',
  adresYer: 'Ya da adres yazın (cadde, sokak)', adres: 'Adres', ara: 'Ara', adresBulunamadi: 'Adres bulunamadı.',
  haritayaDokun: 'Ya da haritada bulunduğunuz yere dokunun.',
  rotaHesaplaniyor: 'Rota hesaplanıyor…',
  eskiRota: ({ tarih }) => `${tarih} tarihinde kaydedilen rota gösteriliyor.`,
  enYakinAlan: 'En yakın güvenli toplanma alanı',
  dkYuruyus: ({ dk }) => `${dk} dk`, yuruyus: 'yürüyüş',
  profilHizi: ({ profil, kmh }) => `${profil} yürüyüşüyle (saatte ${kmh} km)`,
  alanKisilik: ({ n }) => `alan ≈ ${n} kişilik`,
  merdivenVar: 'Bu rotada merdiven var.',
  yedekRotalar: ({ n }) => `Yol kapalıysa: ${n} yedek rota`, merdivenli: 'merdivenli',
  hastaneBaslik: 'Ulaşılabilen en yakın hastane', aracla: ({ dk }) => `araçla ≈ ${dk} dk`,
  uyari_alan_kullanilamaz: ({ n }) => `Yetkililerce dolu ya da kapalı bildirilen ${n} toplanma alanı rotalara alınmadı.`,
  uyari_merdiven_bilinmiyor: 'Yaya yolu verisi yüklenmediği için merdivenler bilinmiyor; rotada merdiven olabilir.',
  uyari_rota_yok: "Açık bir yürüyüş yolu bulunamadı. Yetkililerin yönlendirmesini bekleyin ve 112'yi arayın.",
  uyari_hastane_yok: 'Bu noktadan araçla hiçbir hastaneye ulaşılamıyor.',
  kapaliHesaba: 'Yetkililerin doğruladığı kapalı yollar (kırmızı kesikli) hesaba katıldı.',
  anketDavet: 'Bu sayfa işinize yaradı mı? 30 saniyelik anketle bize söyleyin.', ankeKatil: 'Ankete katıl',
  yolKapaliBildir: '⚠ Yol kapalı bildir', afetteNe: 'ℹ Afette ne yapmalıyım?', telefonaEkle: '📲 Telefona ekle',
  rotaOneri: 'Rota bir öneridir; yetkililerin ve görevlilerin yönlendirmesine uyun.',
  veriler: ({ tarih }) => `Veriler: OpenStreetMap, belediye açık verileri · Güncelleme: ${tarih}`,
  gizlilikLink: 'Gizlilik ve kişisel veriler (KVKK)', gorusBildir: 'Görüşünüzü bildirin',
  duyuruDili: 'Duyurular yetkililerin yazdığı dilde gösterilir.',
  // anlık uyarı
  uyariAc: '🔔 Acil uyarıları aç', uyariAcik: '🔔 Acil uyarılar açık', uyariKapat: 'Uyarıları kapat',
  uyariAcildi: 'Acil duyurular bu telefona bildirim olarak gelecek.',
  uyariKapandi: 'Acil uyarılar kapatıldı.',
  uyariIzinYok: 'Bildirim izni verilmedi. Telefonun ayarlarından bu site için bildirimlere izin verebilirsiniz.',
  uyariSunucuKapali: 'Bu sunucuda anlık uyarı kurulu değil.',
  uyariHata: 'Uyarılar açılamadı; internet bağlantınızı kontrol edip tekrar deneyin.',
  uyariIos: "iPhone'da uyarılar için önce Paylaş → Ana Ekrana Ekle ile sayfayı ekleyin, oradan açın.",
  // bildirim formu
  bildirBaslik: 'Yol kapalı bildir',
  bildirAciklama: 'Enkaz, çökme ya da engel nedeniyle geçilemeyen yolu bildirin. Adınız ve telefonunuz istenmez; fotoğrafın konum ve cihaz bilgileri silinir.',
  konum: 'Konum', secilmedi: 'Seçilmedi', konumum: '📍 Konumum', haritadaSec: '🗺 Haritada seç',
  neVar: 'Ne var?', tur_yol_kapali: 'Yol kapalı', tur_enkaz: 'Enkaz / çökme', tur_diger: 'Diğer engel',
  mahsurSoru: 'Enkaz altında kalan biri olabilir mi?', mahsur_evet: 'Evet', mahsur_hayir: 'Hayır', mahsur_bilinmiyor: 'Bilmiyorum',
  mahsurNot: 'Ses, çağrı ya da yakınlarından haber varsa “Evet” seçin; arama-kurtarma ekipleri önce bunlara gider.',
  kisaAciklama: 'Kısa açıklama (isteğe bağlı)', kisaAciklamaYer: 'Ör. Bina yola yıkıldı, araç geçemiyor',
  foto: 'Fotoğraf (isteğe bağlı)', fotoAlt: 'Seçilen fotoğraf', onceKonum: 'Önce konumu seçin.', fotoHata: 'Fotoğraf açılamadı; başka bir fotoğraf deneyin.',
  bildirimAlindi: 'Bildiriminiz alındı. Yetkililer doğruladıktan sonra rotalarda kapalı yol olarak kullanılacak.',
  bildirimKuyrukta: 'İnternet yok: bildiriminiz bu telefonda saklandı, bağlantı gelince kendiliğinden gönderilecek.',
  gonder: 'Gönder', gonderiliyor: 'Gönderiliyor…',
  canGuvenligi: "Can güvenliği tehlikedeyse önce 112'yi arayın.",
  // tarif
  tarifBaslik: ({ n }) => `Adım adım tarif (${n} adım)`, sesliOku: '🔊 Sesli oku', okumayiDurdur: '■ Okumayı durdur',
  tarifGiris: ({ hedef }) => `${hedef} toplanma alanına yürüme tarifi.`,
  mesafeNotu: 'Mesafeler yaklaşıktır; tabelalara ve görevlilerin yönlendirmesine uyun.',
  // anket
  anketBaslik: 'Görüşünüz bizim için önemli',
  anketAciklama: '30 saniye sürer, isim istenmez. Yanıtlar sayfayı geliştirmek için kullanılır.',
  soru_kolay: 'Rotayı bulmak kolay mıydı?', soru_guven: 'Gösterilen rotaya güvenir miydiniz?',
  soru_kullanir: 'Gerçek bir afette bu sayfayı kullanır mıydınız?',
  olcek1: 'Hiç', olcek2: 'Az', olcek3: 'Orta', olcek4: 'İyi', olcek5: 'Çok',
  yorumEtiket: 'Ne zorladı, ne eklenmeli? (isteğe bağlı)', yorumYer: 'Lütfen ad, telefon ya da adres yazmayın',
  anketIntYok: 'İnternet yok; anket bağlantı gelince gönderilebilir.',
  anketIntYokHata: 'İnternet yok; bağlantı gelince yeniden deneyin.',
  tesekkur: 'Teşekkürler! Yanıtınız kaydedildi.', kapat: 'Kapat',
  // gizlilik
  verileriSil: 'Bu cihazdaki verilerimi sil',
  verilerSilindi: 'Bu cihazdaki kayıtlar (son rota, bekleyen bildirimler, çevrimdışı harita, uyarı aboneliği) silindi.',
}

const en = {
  marka: 'Safe Route',
  altBaslik: ({ ilce }) => `${ilce} · Route to an assembly area in a disaster`,
  cevrimici: 'Online', cevrimdisi: 'Offline',
  tatbikat: 'DRILL', tatbikatAciklama: 'A disaster drill is under way; this is not a real disaster.',
  dilSec: 'Language', gorunum: 'Display', buyukYazi: 'Large text', yuksekKontrast: 'High contrast',
  yukleniyor: 'Loading…', sunucuYok: 'The server cannot be reached and nothing is saved on this device.', tekrarDene: 'Try again',
  acil112: '📞 In an emergency, call 112',
  profil_standart: 'Standard', profil_yasli: 'Older / slow', profil_tekerlekli: 'Wheelchair',
  yurumeDurumu: 'How you walk',
  internetGeldi: ({ n }) => `Back online: ${n} waiting report(s) sent.`,
  internetYokRotaYok: 'No internet connection and no saved route.',
  konumDesteklenmiyor: 'Your browser does not support location; tap a point on the map.',
  konumAliniyor: 'Getting your location…',
  konumIzinYok: 'Location permission was not given. You can tap where you are on the map.',
  konumAlinamadi: 'Could not get your location. Tap where you are on the map.',
  konumDisarida: "This point is outside the district's road network. Choose a point inside the district.",
  alternatif: ({ i, dk, hedef }) => `Alternative ${i}: ${dk} min → ${hedef}`,
  kisiYaklasik: ({ n }) => `≈${n} people`,
  suAn: ({ durum }) => `now ${durum}`, alan_dolu: 'full', alan_kapali: 'closed',
  baslangic: 'Start',
  kapaliYolaDokun: 'Tap on the blocked road', vazgec: 'Cancel',
  duyuru_acil: 'URGENT', duyuru_uyari: 'Warning', duyuru_bilgi: 'Notice',
  internetYok: 'No internet. Showing your last saved route and map; your reports will be sent when you are back online.',
  bekleyenBildirim: ({ n }) => `${n} report(s) waiting to be sent.`,
  konumumuKullan: '📍 Use my location',
  adresYer: 'Or type an address (street)', adres: 'Address', ara: 'Search', adresBulunamadi: 'Address not found.',
  haritayaDokun: 'Or tap where you are on the map.',
  rotaHesaplaniyor: 'Finding a route…',
  eskiRota: ({ tarih }) => `Showing the route saved on ${tarih}.`,
  enYakinAlan: 'Nearest safe assembly area',
  dkYuruyus: ({ dk }) => `${dk} min`, yuruyus: 'walk',
  profilHizi: ({ profil, kmh }) => `${profil} pace (${kmh} km/h)`,
  alanKisilik: ({ n }) => `area for ≈ ${n} people`,
  merdivenVar: 'This route has stairs.',
  yedekRotalar: ({ n }) => `If the road is blocked: ${n} backup route(s)`, merdivenli: 'with stairs',
  hastaneBaslik: 'Nearest reachable hospital', aracla: ({ dk }) => `≈ ${dk} min by car`,
  uyari_alan_kullanilamaz: ({ n }) => `${n} assembly area(s) reported full or closed by the authorities were left out.`,
  uyari_merdiven_bilinmiyor: 'Footpath data is not loaded, so stairs are unknown; the route may have stairs.',
  uyari_rota_yok: 'No open walking route was found. Wait for directions from the authorities and call 112.',
  uyari_hastane_yok: 'No hospital can be reached by car from this point.',
  kapaliHesaba: 'Blocked roads confirmed by the authorities (red dashed) were avoided.',
  anketDavet: 'Was this page useful? Tell us in a 30-second survey.', ankeKatil: 'Take the survey',
  yolKapaliBildir: '⚠ Report a blocked road', afetteNe: 'ℹ What to do in an earthquake', telefonaEkle: '📲 Add to phone',
  rotaOneri: 'The route is a suggestion; follow the directions of the authorities and staff.',
  veriler: ({ tarih }) => `Data: OpenStreetMap, municipal open data · Updated: ${tarih}`,
  gizlilikLink: 'Privacy and personal data', gorusBildir: 'Give feedback',
  duyuruDili: 'Notices are shown in the language the authorities wrote them in.',
  uyariAc: '🔔 Turn on emergency alerts', uyariAcik: '🔔 Emergency alerts on', uyariKapat: 'Turn off alerts',
  uyariAcildi: 'Emergency notices will arrive on this phone as notifications.',
  uyariKapandi: 'Emergency alerts turned off.',
  uyariIzinYok: 'Notification permission was not given. You can allow notifications for this site in your phone settings.',
  uyariSunucuKapali: 'Alerts are not set up on this server.',
  uyariHata: 'Alerts could not be turned on; check your internet connection and try again.',
  uyariIos: 'On iPhone, first add this page with Share → Add to Home Screen and open it from there.',
  bildirBaslik: 'Report a blocked road',
  bildirAciklama: 'Report a road that cannot be passed because of debris, collapse or another obstacle. Your name and phone number are not asked; location and device data are removed from the photo.',
  konum: 'Location', secilmedi: 'Not chosen', konumum: '📍 My location', haritadaSec: '🗺 Choose on map',
  neVar: 'What is there?', tur_yol_kapali: 'Road blocked', tur_enkaz: 'Debris / collapse', tur_diger: 'Other obstacle',
  mahsurSoru: 'Could someone be trapped under the debris?', mahsur_evet: 'Yes', mahsur_hayir: 'No', mahsur_bilinmiyor: 'I don’t know',
  mahsurNot: 'Choose “Yes” if you hear voices or calls, or relatives say someone is missing; rescue teams go there first.',
  kisaAciklama: 'Short description (optional)', kisaAciklamaYer: 'E.g. a building fell onto the road, cars cannot pass',
  foto: 'Photo (optional)', fotoAlt: 'Selected photo', onceKonum: 'Choose the location first.', fotoHata: 'The photo could not be opened; try another one.',
  bildirimAlindi: 'Report received. Once the authorities confirm it, routes will avoid this road.',
  bildirimKuyrukta: 'No internet: your report is saved on this phone and will be sent automatically when you are online.',
  gonder: 'Send', gonderiliyor: 'Sending…',
  canGuvenligi: 'If lives are in danger, call 112 first.',
  tarifBaslik: ({ n }) => `Step-by-step directions (${n} steps)`, sesliOku: '🔊 Read aloud', okumayiDurdur: '■ Stop reading',
  tarifGiris: ({ hedef }) => `Walking directions to ${hedef} assembly area.`,
  mesafeNotu: 'Distances are approximate; follow signs and the directions of staff.',
  anketBaslik: 'Your opinion matters to us',
  anketAciklama: 'It takes 30 seconds and asks for no name. Answers are used to improve this page.',
  soru_kolay: 'Was it easy to find the route?', soru_guven: 'Would you trust the route shown?',
  soru_kullanir: 'Would you use this page in a real disaster?',
  olcek1: 'Not at all', olcek2: 'A little', olcek3: 'Somewhat', olcek4: 'Yes', olcek5: 'Very much',
  yorumEtiket: 'What was hard, what should be added? (optional)', yorumYer: 'Please do not write names, phone numbers or addresses',
  anketIntYok: 'No internet; you can send the survey when you are back online.',
  anketIntYokHata: 'No internet; try again when you are online.',
  tesekkur: 'Thank you! Your answer was saved.', kapat: 'Close',
  verileriSil: 'Delete my data on this device',
  verilerSilindi: 'Records on this device (last route, waiting reports, offline map, alert subscription) were deleted.',
}

const ar = {
  marka: 'الطريق الآمن',
  altBaslik: ({ ilce }) => `${ilce} · طريق إلى منطقة التجمع عند الكوارث`,
  cevrimici: 'متصل', cevrimdisi: 'غير متصل',
  tatbikat: 'تمرين', tatbikatAciklama: 'يجري الآن تمرين على الكوارث؛ هذه ليست كارثة حقيقية.',
  dilSec: 'اللغة', gorunum: 'العرض', buyukYazi: 'خط كبير', yuksekKontrast: 'تباين عالٍ',
  yukleniyor: 'جارٍ التحميل…', sunucuYok: 'تعذّر الوصول إلى الخادم ولا توجد بيانات محفوظة على هذا الجهاز.', tekrarDene: 'حاول مرة أخرى',
  acil112: '📞 في حالة الطوارئ اتصل بالرقم 112',
  profil_standart: 'عادي', profil_yasli: 'كبار السن / مشي بطيء', profil_tekerlekli: 'كرسي متحرك',
  yurumeDurumu: 'طريقة المشي',
  internetGeldi: ({ n }) => `عاد الاتصال: تم إرسال ${n} من بلاغاتك المنتظرة.`,
  internetYokRotaYok: 'لا يوجد اتصال بالإنترنت ولا يوجد طريق محفوظ.',
  konumDesteklenmiyor: 'متصفحك لا يدعم تحديد الموقع؛ المس نقطة على الخريطة.',
  konumAliniyor: 'جارٍ تحديد موقعك…',
  konumIzinYok: 'لم يتم منح إذن الموقع. يمكنك لمس مكانك على الخريطة.',
  konumAlinamadi: 'تعذّر تحديد موقعك. المس مكانك على الخريطة.',
  konumDisarida: 'هذه النقطة خارج شبكة طرق المنطقة. اختر نقطة داخل المنطقة.',
  alternatif: ({ i, dk, hedef }) => `البديل ${i}: ${dk} دقيقة ← ${hedef}`,
  kisiYaklasik: ({ n }) => `≈${n} شخص`,
  suAn: ({ durum }) => `الآن ${durum}`, alan_dolu: 'ممتلئة', alan_kapali: 'مغلقة',
  baslangic: 'نقطة البداية',
  kapaliYolaDokun: 'المس الطريق المغلق', vazgec: 'إلغاء',
  duyuru_acil: 'عاجل', duyuru_uyari: 'تحذير', duyuru_bilgi: 'إعلان',
  internetYok: 'لا يوجد إنترنت. يُعرض آخر طريق محفوظ والخريطة؛ سترسل بلاغاتك عند عودة الاتصال.',
  bekleyenBildirim: ({ n }) => `يوجد ${n} بلاغ بانتظار الإرسال.`,
  konumumuKullan: '📍 استخدم موقعي',
  adresYer: 'أو اكتب العنوان (الشارع)', adres: 'العنوان', ara: 'بحث', adresBulunamadi: 'لم يتم العثور على العنوان.',
  haritayaDokun: 'أو المس مكانك على الخريطة.',
  rotaHesaplaniyor: 'جارٍ حساب الطريق…',
  eskiRota: ({ tarih }) => `يُعرض الطريق المحفوظ بتاريخ ${tarih}.`,
  enYakinAlan: 'أقرب منطقة تجمع آمنة',
  dkYuruyus: ({ dk }) => `${dk} دقيقة`, yuruyus: 'مشيًا',
  profilHizi: ({ profil, kmh }) => `بسرعة مشي «${profil}» (${kmh} كم/ساعة)`,
  alanKisilik: ({ n }) => `تتسع لنحو ${n} شخص`,
  merdivenVar: 'يوجد درج في هذا الطريق.',
  yedekRotalar: ({ n }) => `إذا كان الطريق مغلقًا: ${n} طرق بديلة`, merdivenli: 'فيه درج',
  hastaneBaslik: 'أقرب مستشفى يمكن الوصول إليه', aracla: ({ dk }) => `نحو ${dk} دقيقة بالسيارة`,
  uyari_alan_kullanilamaz: ({ n }) => `تم استبعاد ${n} من مناطق التجمع التي أبلغت السلطات أنها ممتلئة أو مغلقة.`,
  uyari_merdiven_bilinmiyor: 'بيانات ممرات المشاة غير محمّلة، لذلك الدرج غير معروف؛ قد يحتوي الطريق على درج.',
  uyari_rota_yok: 'لم يُعثر على طريق مشي مفتوح. انتظر توجيهات السلطات واتصل بالرقم 112.',
  uyari_hastane_yok: 'لا يمكن الوصول إلى أي مستشفى بالسيارة من هذه النقطة.',
  kapaliHesaba: 'تم تجنّب الطرق المغلقة التي أكدتها السلطات (الخط الأحمر المتقطع).',
  anketDavet: 'هل كانت هذه الصفحة مفيدة؟ أخبرنا في استبيان مدته 30 ثانية.', ankeKatil: 'شارك في الاستبيان',
  yolKapaliBildir: '⚠ الإبلاغ عن طريق مغلق', afetteNe: 'ℹ ماذا أفعل عند الزلزال؟', telefonaEkle: '📲 أضف إلى الهاتف',
  rotaOneri: 'الطريق مجرد اقتراح؛ اتبع توجيهات السلطات والعاملين.',
  veriler: ({ tarih }) => `البيانات: OpenStreetMap وبيانات البلدية المفتوحة · آخر تحديث: ${tarih}`,
  gizlilikLink: 'الخصوصية والبيانات الشخصية', gorusBildir: 'أرسل رأيك',
  duyuruDili: 'تُعرض الإعلانات باللغة التي كتبتها بها السلطات.',
  uyariAc: '🔔 تفعيل تنبيهات الطوارئ', uyariAcik: '🔔 تنبيهات الطوارئ مفعّلة', uyariKapat: 'إيقاف التنبيهات',
  uyariAcildi: 'ستصل إعلانات الطوارئ إلى هذا الهاتف كإشعارات.',
  uyariKapandi: 'تم إيقاف تنبيهات الطوارئ.',
  uyariIzinYok: 'لم يتم منح إذن الإشعارات. يمكنك السماح بها لهذا الموقع من إعدادات الهاتف.',
  uyariSunucuKapali: 'التنبيهات غير مفعّلة على هذا الخادم.',
  uyariHata: 'تعذّر تفعيل التنبيهات؛ تحقّق من الاتصال بالإنترنت وحاول مرة أخرى.',
  uyariIos: 'على iPhone، أضف الصفحة أولًا عبر مشاركة ← إضافة إلى الشاشة الرئيسية، ثم افتحها من هناك.',
  bildirBaslik: 'الإبلاغ عن طريق مغلق',
  bildirAciklama: 'أبلغ عن طريق لا يمكن عبوره بسبب الركام أو الانهيار أو عائق آخر. لا يُطلب اسمك أو رقم هاتفك، وتُحذف بيانات الموقع والجهاز من الصورة.',
  konum: 'الموقع', secilmedi: 'لم يُحدَّد', konumum: '📍 موقعي', haritadaSec: '🗺 اختر على الخريطة',
  neVar: 'ماذا يوجد؟', tur_yol_kapali: 'طريق مغلق', tur_enkaz: 'ركام / انهيار', tur_diger: 'عائق آخر',
  mahsurSoru: 'هل يمكن أن يكون أحد عالقًا تحت الركام؟', mahsur_evet: 'نعم', mahsur_hayir: 'لا', mahsur_bilinmiyor: 'لا أعرف',
  mahsurNot: 'اختر «نعم» إذا سمعت أصواتًا أو نداءات أو أخبرك الأقارب بوجود مفقود؛ فرق الإنقاذ تذهب إلى هذه البلاغات أولًا.',
  kisaAciklama: 'وصف قصير (اختياري)', kisaAciklamaYer: 'مثال: سقط مبنى على الطريق ولا تمر السيارات',
  foto: 'صورة (اختياري)', fotoAlt: 'الصورة المختارة', onceKonum: 'اختر الموقع أولًا.', fotoHata: 'تعذّر فتح الصورة؛ جرّب صورة أخرى.',
  bildirimAlindi: 'تم استلام بلاغك. بعد تأكيد السلطات ستتجنّب الطرق المقترحة هذا الطريق.',
  bildirimKuyrukta: 'لا يوجد إنترنت: تم حفظ بلاغك على هذا الهاتف وسيُرسل تلقائيًا عند عودة الاتصال.',
  gonder: 'إرسال', gonderiliyor: 'جارٍ الإرسال…',
  canGuvenligi: 'إذا كانت هناك أرواح في خطر، اتصل بالرقم 112 أولًا.',
  tarifBaslik: ({ n }) => `الاتجاهات خطوة بخطوة (${n} خطوات)`, sesliOku: '🔊 القراءة بصوت', okumayiDurdur: '■ إيقاف القراءة',
  tarifGiris: ({ hedef }) => `اتجاهات المشي إلى منطقة التجمع ${hedef}.`,
  mesafeNotu: 'المسافات تقريبية؛ اتبع اللافتات وتوجيهات العاملين.',
  anketBaslik: 'رأيك يهمّنا',
  anketAciklama: 'يستغرق 30 ثانية ولا يُطلب فيه اسم. تُستخدم الإجابات لتحسين الصفحة.',
  soru_kolay: 'هل كان العثور على الطريق سهلًا؟', soru_guven: 'هل كنت ستثق بالطريق المعروض؟',
  soru_kullanir: 'هل كنت ستستخدم هذه الصفحة في كارثة حقيقية؟',
  olcek1: 'إطلاقًا', olcek2: 'قليلًا', olcek3: 'متوسط', olcek4: 'نعم', olcek5: 'كثيرًا',
  yorumEtiket: 'ما الصعب، وماذا يجب أن يُضاف؟ (اختياري)', yorumYer: 'يُرجى عدم كتابة أسماء أو أرقام هواتف أو عناوين',
  anketIntYok: 'لا يوجد إنترنت؛ يمكنك إرسال الاستبيان عند عودة الاتصال.',
  anketIntYokHata: 'لا يوجد إنترنت؛ حاول مرة أخرى عند عودة الاتصال.',
  tesekkur: 'شكرًا لك! تم حفظ إجابتك.', kapat: 'إغلاق',
  verileriSil: 'احذف بياناتي من هذا الجهاز',
  verilerSilindi: 'تم حذف السجلات على هذا الجهاز (آخر طريق، البلاغات المنتظرة، الخريطة دون اتصال، اشتراك التنبيهات).',
}

const METIN = { tr, en, ar }

// ------------------------------------------------------------------ adım adım tarif (yapısal adımdan metin)
const YOL_TURLERI = {
  tr: { footway: 'yaya yolu', pedestrian: 'yaya bölgesi', steps: 'merdiven', path: 'patika', cycleway: 'bisiklet yolu',
    living_street: 'yaya öncelikli sokak', service: 'servis yolu', track: 'toprak yol', corridor: 'geçit', '': 'isimsiz yol' },
  en: { footway: 'footpath', pedestrian: 'pedestrian area', steps: 'stairs', path: 'path', cycleway: 'cycle path',
    living_street: 'shared street', service: 'service road', track: 'track', corridor: 'passage', '': 'unnamed road' },
  ar: { footway: 'ممر المشاة', pedestrian: 'منطقة المشاة', steps: 'الدرج', path: 'المسار', cycleway: 'مسار الدراجات',
    living_street: 'الشارع المشترك', service: 'طريق الخدمة', track: 'الطريق الترابي', corridor: 'الممر', '': 'طريق بلا اسم' },
}
const DONUSLER = {
  en: { duz: 'Continue straight', sag: 'Turn right', sol: 'Turn left', hafif_sag: 'Bear right', hafif_sol: 'Bear left', geri: 'Turn back' },
  ar: { duz: 'تابع مباشرةً', sag: 'انعطف يمينًا', sol: 'انعطف يسارًا', hafif_sag: 'انحرف قليلًا إلى اليمين', hafif_sol: 'انحرف قليلًا إلى اليسار', geri: 'عُد إلى الخلف' },
}

function uzunluk(dil, m) {
  const yerel = DILLER[dil].yerel
  if (m >= 1000) {
    const km = (m / 1000).toLocaleString(yerel, { maximumFractionDigits: 1, minimumFractionDigits: 1 })
    return dil === 'ar' ? `${km} كم` : `${km} km`
  }
  const r = Math.max(10, Math.round(m / 10) * 10)
  return dil === 'ar' ? `${r} م` : `${r} m`
}

export function adimMetni(dil, a, hedef) {
  if (dil === 'tr' || !a.tip) return a.metin // Türkçe metni sunucu yazar; eski kayıtlarda yapı yok
  const m = uzunluk(dil, a.mesafe_m)
  if (a.tip === 'yaklas') {
    return dil === 'ar' ? `اتجه أولًا إلى أقرب شارع (نحو ${m}).` : `First, walk to the nearest street (about ${m}).`
  }
  if (a.tip === 'var') {
    return dil === 'ar' ? `لقد وصلت إلى منطقة التجمع ${hedef}.` : `You have arrived at ${hedef} assembly area.`
  }
  const ad = a.ad || YOL_TURLERI[dil][a.yol_turu || ''] || YOL_TURLERI[dil]['']
  const merdivenEk = a.merdiven && a.yol_turu !== 'steps' ? (dil === 'ar' ? ' (يوجد درج)' : ' (with stairs)') : ''
  let govde
  if (dil === 'ar') {
    govde = a.yol_turu === 'steps' && !a.ad ? `استخدم الدرج لمسافة ${m}` : `امشِ ${m} على ${ad}${merdivenEk}`
  } else {
    govde = a.yol_turu === 'steps' && !a.ad ? `take the stairs for ${m}`
      : a.ad ? `walk ${m} along ${ad}${merdivenEk}` : `walk ${m} on the ${ad}${merdivenEk}`
  }
  if (a.yon === 'basla') return dil === 'ar' ? `${govde}.` : `${govde[0].toUpperCase()}${govde.slice(1)}.`
  const donus = DONUSLER[dil][a.yon] || DONUSLER[dil].duz
  return dil === 'ar' ? `${donus}، ثم ${govde}.` : `${donus}, then ${govde}.`
}

// ------------------------------------------------------------------ çevirmen
export function cevirmen(dil) {
  const m = METIN[dil] || tr
  const t = (anahtar, p) => {
    const v = m[anahtar] ?? tr[anahtar] ?? anahtar
    return typeof v === 'function' ? v(p || {}) : v
  }
  const yerel = DILLER[dil]?.yerel || 'tr-TR'
  t.dil = dil
  t.yon = DILLER[dil]?.yon || 'ltr'
  t.sayi = (x, ondalik = 0) => (x == null ? '—' : Number(x).toLocaleString(yerel, { maximumFractionDigits: ondalik, minimumFractionDigits: ondalik }))
  t.mesafe = (mt) => (mt >= 1000 ? `${t.sayi(mt / 1000, 1)} ${dil === 'ar' ? 'كم' : 'km'}` : `${Math.round(mt)} ${dil === 'ar' ? 'م' : 'm'}`)
  t.tarih = (iso) => new Date(iso).toLocaleString(yerel, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
  t.adim = (a, hedef) => adimMetni(dil, a, hedef)
  return t
}

export const DilBaglami = createContext(cevirmen('tr'))
export const useT = () => useContext(DilBaglami)
