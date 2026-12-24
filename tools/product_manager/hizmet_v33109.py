"""v3.3.109 — two service pages that Google autocomplete shows real demand for.

Demand seen on 23.12.2026 (Google TR suggestions): "3d figür yaptırma", "kişiye özel figür",
"kişiye özel figür 3d"; "google yorum standı", "google yorum standı nfc", "google yorum qr standı".

Facts used here are the owner's answers (23.12.2026: "figür yapıyoruz", "Google yorum standı tek
başına satılıyor") plus facts already published on the site: FDM printing, PLA and PETG only,
approved orders usually produced in 1–3 business days, Kuşadası hand delivery, cargo across
Türkiye, personalised items are not returnable, NFC stands are 3D-designed and printed (not a
sticker on stock acrylic). The owner has not given a price, size limit, painting option or lead
time for either page yet, so the pages state none and send the visitor to a quote instead.
"""

FIGURE = {
    'path': '/kisiye-ozel-3d-figur/',
    'title': 'Fotoğraftan Kişiye Özel 3D Figür | BG Studio 3D',
    'description': 'Fotoğraftan kişiye özel 3D figür ve biblo yaptırın: fotoğrafı gönderin, figürü modelleyip PLA ile basalım. Kuşadası\'nda elden teslim, Türkiye geneline kargo.',
    'eyebrow': 'KİŞİYE ÖZEL 3D FİGÜR',
    'h1': 'Fotoğraftan kişiye özel 3D figür.',
    'lead': 'Evet, fotoğraftan kişiye özel figür ve biblo üretiyoruz. Fotoğrafı ve istediğiniz yaklaşık boyutu gönderin; figürü 3D olarak modelleyip yazıcıda basarız. Fiyat ve süre, figürün ayrıntısına ve boyutuna göre teklifte netleşir.',
    'service_name': 'Fotoğraftan Kişiye Özel 3D Figür',
    'service_type': 'Kişiye özel 3D figür ve biblo üretimi',
    'service_desc': 'Gönderilen fotoğraftan kişiye özel figür ve biblonun 3D modellenmesi ve FDM 3D yazıcıda PLA ile üretimi.',
    'steps': [
        ('Fotoğrafı gönderin', 'Figürü yapılacak kişinin, çiftin, evcil hayvanın ya da karakterin fotoğraflarını ve istediğiniz yaklaşık boyutu paylaşın.'),
        ('Değerlendirelim', 'Fotoğrafların modellemeye yetip yetmediğine ve figürün baskıya uygunluğuna bakarız.'),
        ('Netleştirelim', 'Boyut, renk, duruş ve varsa isim ya da tarih gibi kişiselleştirme detayları belirlenir; fiyat ve süre bu aşamada netleşir.'),
        ('Üretelim', 'Onay sonrası figür basılır, kontrol edilir; Kuşadası\'nda elden teslim edilir ya da kargoyla gönderilir.'),
    ],
    'photo_tips': [
        'Yüzün net göründüğü, iyi ışıkta çekilmiş fotoğraflar',
        'Mümkünse önden ve yandan birer fotoğraf',
        'Tüm vücut figürü istiyorsanız boydan çekilmiş bir fotoğraf',
        'Kıyafet, saç ve aksesuar gibi korunmasını istediğiniz detayların açıkça göründüğü kareler',
        'Çift veya grup figüründe kişilerin nasıl durmasını istediğinize dair kısa bir not',
    ],
    'material': [
        ('PLA ile baskı', 'Figürlerde PLA kullanırız: keskin detay ve temiz, mat bir yüzey verir. Isıya ve güneşe uzun süre maruz kalacak yerler için uygun değildir.'),
        ('Renk', 'Renk, mevcut filament renklerimiz arasından seçilir. Hangi renklerin uygun olduğunu teklif aşamasında birlikte belirleriz.'),
        ('Katman dokusu', 'FDM baskıda figür katman katman oluşur; yakından bakıldığında ince katman çizgileri görülebilir. Bu, baskı yönteminin doğal bir sonucudur.'),
    ],
    'faq': [
        ('Fotoğraftan figür fiyatı ne kadar?', 'Fiyat, figürün boyutuna, ayrıntısına ve modelleme ihtiyacına göre değişir. Fotoğrafı ve istediğiniz boyutu gönderdiğinizde size net fiyat veririz.'),
        ('Figür ne kadar sürede hazır olur?', 'Onaylanan siparişler genellikle 1–3 iş gününde üretilir. Fotoğraftan figürde önce modelleme yapıldığı için toplam süreyi teklif aşamasında birlikte netleştiririz.'),
        ('Hangi fotoğrafı göndermeliyim?', 'Yüzün net göründüğü, iyi ışıkta çekilmiş, mümkünse önden ve yandan fotoğraflar en iyi sonucu verir. Tüm vücut figürü için boydan bir fotoğraf da ekleyin.'),
        ('Kişiye özel figür iade edilebilir mi?', 'Kişiye özel üretilen ürünler size göre hazırlandığı için iade kapsamında değildir. Bu yüzden detayları baskıdan önce birlikte netleştiriyoruz.'),
        ('Kargo ile gönderiyor musunuz?', 'Evet. Kuşadası\'nda elden teslim seçeneği var; Türkiye\'nin her yerine kargoyla gönderiyoruz.'),
    ],
}

REVIEW_STAND = {
    'path': '/nfc-qr/google-yorum-standi/',
    'title': 'NFC Google Yorum Standı | BG Studio 3D',
    'description': 'NFC Google yorum standı: telefon dokunur, yorum ekranı açılır. Kaç kişinin açtığını panelden görün. İşletmenize özel 3D üretim, Türkiye geneli kargo.',
    'eyebrow': 'GOOGLE YORUM STANDI',
    'h1': 'Telefonu dokundur, Google’da yorum bırak.',
    'lead': 'Müşteriniz telefonunu standa dokundurur; işletmenizin Google yorum ekranı açılır. İsterseniz standa QR kod da eklenir. Google yorum kartı gibi elden ele dolaşmaz, kasada ya da masada durur. Stand tek başına satılır ve işletmeniz için 3D olarak tasarlanıp üretilir. Hazır pleksi üzerine yapıştırılmış bir etiket değildir.',
    'service_name': 'NFC Google Yorum Standı',
    'service_type': 'NFC Google yorum standı üretimi',
    'service_desc': 'İşletmenin Google yorum ekranını NFC ile (isteğe bağlı QR ile de) açan, işletmeye özel 3D tasarlanıp üretilen masa ve kasa standı.',
    'how': [
        ('Dokun', 'NFC özellikli telefonlarda müşteri telefonu standa yaklaştırır; uygulama kurmadan bağlantı açılır.'),
        ('Okut', 'Standa QR kod eklendiyse NFC\'si kapalı ya da olmayan telefonlar QR kodu kamerayla okutur. QR isteğe bağlıdır.'),
        ('Yorum ekranı', 'İki yol da müşteriyi doğrudan işletmenizin Google yorum yazma ekranına götürür.'),
    ],
    'compare': [
        ('Google yorum standı', 'Tek hedef: Google yorum ekranı. Kasada, masada veya bankoda yalnızca yorum toplamak isteyen işletmeler için.', None),
        ('Hızlı Bağlantı Standı', 'Google\'ın yanında Instagram, WhatsApp, web sitesi gibi birden fazla bağlantıyı aynı standda toplar.', '../hizli-baglanti/'),
        ('Premium Feedback', 'Önce müşteri memnuniyetini sorar, ardından Google\'a devam akışı, analitik ve işletme paneli sunar.', '../feedback/'),
    ],
    'where': [
        ('Kasa ve banko', 'Ödeme sırasında müşterinin göz hizasında durur; yorum isteğini sözlü hatırlatmaya gerek bırakmaz.'),
        ('Masa', 'Kafe ve restoranlarda masada bekleyen müşteri için hazır bir yorum noktası olur.'),
        ('Resepsiyon', 'Kuaför, klinik, ofis ve otel resepsiyonunda işlem bittiğinde kolayca uzanılan yerde durur.'),
    ],
    'faq': [
        ('Google yorum standı fiyatı ne kadar?', 'Stand işletmeye özel tasarlanıp üretildiği için fiyatı teklifte veriyoruz. Birden fazla bağlantı istiyorsanız fiyatı sayfasında yazan Hızlı Bağlantı Standı\'na da bakabilirsiniz.'),
        ('NFC olmayan telefonlarda çalışır mı?', 'Standa QR kod eklendiğinde evet: NFC\'si olmayan ya da kapalı telefonlar QR kodu kamerayla okutarak aynı yorum ekranına ulaşır. QR, teklifte isteğe bağlı olarak eklenir.'),
        ('Müşterinin uygulama indirmesi gerekir mi?', 'Hayır. NFC dokunuşu ve QR kod, telefonun kendi özellikleriyle bağlantıyı açar.'),
        ('Stand Google yorum sayısını garanti eder mi?', 'Hayır. Stand yorum bırakmayı kolaylaştırır; yorum yazıp yazmamak müşterinin kararıdır. Google da yorum karşılığında indirim veya hediye verilmesine izin vermez.'),
        ('Türkiye geneline gönderiyor musunuz?', 'Evet. Kuşadası\'nda elden teslim seçeneği var; Türkiye\'nin her yerine kargoyla gönderiyoruz.'),
    ],
}
