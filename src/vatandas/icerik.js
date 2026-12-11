// Uzun metinler (afet bilgisi, KVKK aydınlatma metni) üç dilde. **kalın** işaretli kısımlar kalın yazılır.

export const AFET_BILGISI = {
  tr: {
    baslik: 'Depremde ne yapmalıyım?',
    bolumler: [
      ['Sarsıntı sırasında', [
        '**Çök, kapan, tutun:** sağlam bir masa ya da koltuğun yanına çökün, başınızı ve ensenizi koruyun, tutunun.',
        'Merdiven ve asansör kullanmayın; pencere, cam ve devrilebilecek eşyalardan uzak durun.',
        'Dışarıdaysanız binalardan, ağaçlardan ve elektrik direklerinden uzaklaşın.',
      ]],
      ['Sarsıntıdan sonra', [
        'Gaz, elektrik ve suyu kapatın; kibrit ya da çakmak yakmayın.',
        'Hasarlı binalara girmeyin. Bu sayfadaki rotayla **yürüyerek** toplanma alanına gidin.',
        'Aracınızı kullanmayın ve yolda bırakmayın: yollar ambulans ve itfaiye için açık kalmalı.',
        "Telefonla kısa konuşun, mümkünse mesaj yazın; hatları meşgul etmeyin. Acil durumda 112'yi arayın.",
        'Geçilemeyen bir yol görürseniz bu sayfadan **“Yol kapalı bildir”** ile haber verin.',
      ]],
      ['Önceden hazırlık: afet çantası', [
        'Su, bozulmayan yiyecek, ilk yardım malzemesi, düzenli kullandığınız ilaçlar',
        'Düdük, el feneri ve yedek pil, şarj aleti / taşınabilir şarj cihazı',
        'Kimlik ve önemli belgelerin kopyaları, bir miktar nakit',
      ]],
    ],
    kaynak: "Kaynak: AFAD (afad.gov.tr) deprem anı ve afet çantası önerileri. Toplanma alanınızı e-Devlet'teki “Afet ve Acil Durum Toplanma Alanı Sorgulama” hizmetinden de doğrulayın.",
  },
  en: {
    baslik: 'What should I do in an earthquake?',
    bolumler: [
      ['During the shaking', [
        '**Drop, cover, hold on:** get down next to a sturdy table or sofa, protect your head and neck, and hold on.',
        'Do not use stairs or lifts; stay away from windows, glass and furniture that could fall.',
        'If you are outside, move away from buildings, trees and power poles.',
      ]],
      ['After the shaking', [
        'Turn off gas, electricity and water; do not light matches or lighters.',
        'Do not enter damaged buildings. Go to the assembly area **on foot** using the route on this page.',
        'Do not use your car or leave it on the road: roads must stay open for ambulances and fire engines.',
        'Keep phone calls short and send messages if you can; do not block the lines. In an emergency, call 112.',
        'If you see a road that cannot be passed, use **“Report a blocked road”** on this page.',
      ]],
      ['Prepare in advance: emergency bag', [
        'Water, non-perishable food, first-aid supplies, the medicines you take regularly',
        'Whistle, torch and spare batteries, charger / power bank',
        'Copies of your ID and important documents, some cash',
      ]],
    ],
    kaynak: 'Source: AFAD (afad.gov.tr) guidance for earthquakes and emergency bags. You can also check your assembly area with the “Disaster and Emergency Assembly Area” query on e-Devlet.',
  },
  ar: {
    baslik: 'ماذا أفعل عند حدوث زلزال؟',
    bolumler: [
      ['أثناء الهزة', [
        '**انخفض، احتمِ، تمسّك:** انخفض بجانب طاولة أو أريكة متينة، احمِ رأسك ورقبتك، وتمسّك.',
        'لا تستخدم الدرج أو المصعد؛ ابتعد عن النوافذ والزجاج والأثاث الذي قد يسقط.',
        'إذا كنت في الخارج، ابتعد عن المباني والأشجار وأعمدة الكهرباء.',
      ]],
      ['بعد الهزة', [
        'أغلق الغاز والكهرباء والماء؛ لا تُشعل عود ثقاب أو ولاعة.',
        'لا تدخل المباني المتضررة. اذهب إلى منطقة التجمع **سيرًا على الأقدام** باتباع الطريق في هذه الصفحة.',
        'لا تستخدم سيارتك ولا تتركها على الطريق: يجب أن تبقى الطرق مفتوحة لسيارات الإسعاف والإطفاء.',
        'اجعل مكالماتك قصيرة وأرسل رسائل إن أمكن؛ لا تُشغل الخطوط. في حالة الطوارئ اتصل بالرقم 112.',
        'إذا رأيت طريقًا لا يمكن عبوره، أبلغ عنه من هذه الصفحة عبر **«الإبلاغ عن طريق مغلق»**.',
      ]],
      ['الاستعداد المسبق: حقيبة الطوارئ', [
        'ماء، طعام لا يفسد، مستلزمات الإسعافات الأولية، الأدوية التي تتناولها بانتظام',
        'صفارة، مصباح يدوي وبطاريات احتياطية، شاحن / بطارية متنقلة',
        'نسخ من الهوية والوثائق المهمة، وبعض النقود',
      ]],
    ],
    kaynak: 'المصدر: إرشادات AFAD (afad.gov.tr) الخاصة بالزلازل وحقيبة الطوارئ. يمكنك أيضًا التحقق من منطقة التجمع الخاصة بك عبر خدمة الاستعلام عن مناطق التجمع في e-Devlet.',
  },
}

// p: { dk: istemci adresinin bellekte tutulduğu dakika }
export const GIZLILIK = {
  tr: (p) => ({
    baslik: 'Kişisel verileriniz (KVKK aydınlatma metni)',
    giris: 'Bu sayfa, afet anında en yakın güvenli toplanma alanına yürüyüş rotası göstermek için hazırlanmış bir pilot uygulamadır. 6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında hangi verilerin neden işlendiği aşağıdadır. Sizden ad, soyad, T.C. kimlik numarası ya da telefon numarası istenmez.',
    bolumler: [
      ['Konumunuz', [
        '“Konumumu kullan” ya da haritaya dokunduğunuzda konumunuz yalnız rotayı hesaplamak için sunucuya gönderilir; sunucuda **kaydedilmez**.',
        'Rota çevrimdışı da görünsün diye son rotanız **yalnız bu cihazda** saklanır.',
        'Sayfa, rota hızını ölçmek için konum içermeyen anonim sayaçlar tutar (hesaplama süresi, seçilen yürüme profili).',
      ]],
      ['“Yol kapalı” bildirimleri', [
        'Bildirdiğiniz noktanın konumu, türü, açıklaması ve isteğe bağlı fotoğraf, yetkililerin inceleyip onaylaması için saklanır.',
        'Enkaz bildirimlerinde “enkaz altında kalan olabilir mi” yanıtınız ve bildirim, arama-kurtarma ekipleriyle paylaşılır.',
        'Fotoğrafın içindeki konum ve cihaz bilgileri (EXIF) gönderilmeden önce silinir.',
        `Kötüye kullanımı önlemek için bağlantı adresiniz en fazla ${p.dk} dakika yalnız bellekte tutulur, kaydedilmez.`,
      ]],
      ['Acil uyarılar', [
        'Acil uyarıları açarsanız tarayıcınızın verdiği bildirim adresi ve seçtiğiniz dil saklanır; yalnız acil duyuruları göndermek için kullanılır. Uyarıları kapatınca silinir.',
      ]],
      ['Anket', ['Puanlarınız ve yorumunuz isimsiz saklanır. Yoruma kişisel bilgi yazmayın.']],
      ['Üçüncü taraflar', [
        'Harita görüntüleri OpenStreetMap sunucularından, adres araması OpenStreetMap Nominatim hizmetinden alınır; bu hizmetler bağlantı adresinizi görebilir. Anlık uyarılar telefonunuzun bildirim servisi (Google, Apple, Mozilla ya da Microsoft) üzerinden iletilir.',
      ]],
    ],
    haklarBaslik: 'Haklarınız',
    haklar: "KVKK'nın 11. maddesindeki haklarınızı (bilgi isteme, düzeltme, silme vb.) kullanmak için",
    iletisimli: 'adresine yazabilirsiniz.',
    iletisimsiz: 'pilot uygulamayı yürüten ekibe başvurabilirsiniz.',
    cihaz: 'Bu cihazdaki kayıtları aşağıdaki düğmeyle kendiniz silebilirsiniz.',
  }),
  en: (p) => ({
    baslik: 'Your personal data (privacy notice)',
    giris: 'This page is a pilot application that shows a walking route to the nearest safe assembly area in a disaster. Below is which data is processed and why, under the Turkish Personal Data Protection Law No. 6698 (KVKK). You are not asked for your name, ID number or phone number.',
    bolumler: [
      ['Your location', [
        'When you tap “Use my location” or the map, your location is sent to the server only to calculate the route; it is **not stored** on the server.',
        'Your last route is saved **only on this device** so that it is still visible offline.',
        'To measure route speed, the page keeps anonymous counters with no location (calculation time, chosen walking profile).',
      ]],
      ['Blocked road reports', [
        'The location, type, description and optional photo of your report are stored so the authorities can review and confirm it.',
        'For debris reports, your answer to “could someone be trapped” and the report are shared with search and rescue teams.',
        'Location and device data (EXIF) inside the photo are removed before it is sent.',
        `To prevent misuse, your connection address is kept only in memory for at most ${p.dk} minutes and is not stored.`,
      ]],
      ['Emergency alerts', [
        'If you turn on emergency alerts, the notification address your browser provides and your chosen language are stored and used only to send emergency notices. They are deleted when you turn alerts off.',
      ]],
      ['Survey', ['Your scores and comment are stored without your name. Do not write personal data in the comment.']],
      ['Third parties', [
        'Map images come from OpenStreetMap servers and address search from the OpenStreetMap Nominatim service; these services can see your connection address. Alerts are delivered through your phone’s notification service (Google, Apple, Mozilla or Microsoft).',
      ]],
    ],
    haklarBaslik: 'Your rights',
    haklar: 'To use your rights under Article 11 of KVKK (access, correction, deletion, etc.), you can write to',
    iletisimli: '.',
    iletisimsiz: 'the team running this pilot.',
    cihaz: 'You can delete the records on this device yourself with the button below.',
  }),
  ar: (p) => ({
    baslik: 'بياناتك الشخصية (إشعار الخصوصية)',
    giris: 'هذه الصفحة تطبيق تجريبي يعرض طريق المشي إلى أقرب منطقة تجمع آمنة عند وقوع كارثة. فيما يلي البيانات التي تتم معالجتها وسببها وفق قانون حماية البيانات الشخصية التركي رقم 6698 (KVKK). لا يُطلب منك الاسم أو رقم الهوية أو رقم الهاتف.',
    bolumler: [
      ['موقعك', [
        'عند لمس «استخدم موقعي» أو الخريطة، يُرسل موقعك إلى الخادم فقط لحساب الطريق؛ **ولا يُحفظ** على الخادم.',
        'يُحفظ آخر طريق لك **على هذا الجهاز فقط** حتى يبقى ظاهرًا دون اتصال.',
        'لقياس سرعة حساب الطرق، تحتفظ الصفحة بعدّادات مجهولة لا تتضمن الموقع (مدة الحساب، نوع المشي المختار).',
      ]],
      ['بلاغات الطرق المغلقة', [
        'يُحفظ موقع البلاغ ونوعه ووصفه والصورة الاختيارية لكي تراجعها السلطات وتؤكدها.',
        'في بلاغات الركام، تُشارك إجابتك عن «هل يمكن أن يكون أحد عالقًا» والبلاغ مع فرق البحث والإنقاذ.',
        'تُحذف بيانات الموقع والجهاز (EXIF) من الصورة قبل إرسالها.',
        `لمنع إساءة الاستخدام، يُحتفظ بعنوان اتصالك في الذاكرة فقط لمدة أقصاها ${p.dk} دقيقة ولا يُحفظ.`,
      ]],
      ['تنبيهات الطوارئ', [
        'إذا فعّلت تنبيهات الطوارئ، يُحفظ عنوان الإشعارات الذي يقدمه متصفحك واللغة التي اخترتها، ويُستخدمان فقط لإرسال إعلانات الطوارئ. ويُحذفان عند إيقاف التنبيهات.',
      ]],
      ['الاستبيان', ['تُحفظ تقييماتك وتعليقك دون اسم. لا تكتب بيانات شخصية في التعليق.']],
      ['أطراف ثالثة', [
        'تأتي صور الخريطة من خوادم OpenStreetMap، والبحث عن العناوين من خدمة Nominatim؛ يمكن لهذه الخدمات رؤية عنوان اتصالك. تُرسل التنبيهات عبر خدمة الإشعارات في هاتفك (Google أو Apple أو Mozilla أو Microsoft).',
      ]],
    ],
    haklarBaslik: 'حقوقك',
    haklar: 'لممارسة حقوقك وفق المادة 11 من قانون KVKK (الاطلاع والتصحيح والحذف وغيرها) يمكنك الكتابة إلى',
    iletisimli: '.',
    iletisimsiz: 'الفريق الذي يدير هذا التطبيق التجريبي.',
    cihaz: 'يمكنك حذف السجلات على هذا الجهاز بنفسك باستخدام الزر أدناه.',
  }),
}
