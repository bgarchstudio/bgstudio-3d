"""V3.3.156 · Asistanın site bilgisi.

- NFC_REHBER ve ISLETMELER: işletmeye göre öneri. Buradaki her cümle nfc-qr sayfalarında yazandır; fiyat yazılmaz, fiyat tablodan okunur.
- bilgi_yaz: yayındaki sayfaların metnini bölüm bölüm assets/data/asistan-bilgi.json dosyasına çıkarır.
  Asistan soruya uyan birkaç bölümü yapay zekâya verir; sayfa değişince bilgi de kendiliğinden değişir.
"""
import json
import re
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path

NFC_REHBER = {
    'systems': [
        {'name': 'Restoran sistemi (Başlangıç, Profesyonel, Premium ve 25–120 masa)', 'for': 'Masası olan restoran ve kafe.',
         'what': 'Masadaki standda üç bağlantı vardır, üçünü de işletme seçer. Menü, Google yorumu ve Instagram hazır gelen öneridir, zorunlu değildir; örneğin Tripadvisor, menü ve IBAN da olur. Stand başına 3 NFC. Paketlerin özellikleri aynıdır, fark masa sayısıdır.',
         'included': 'Masa başına 3 QR, 10 dilde Dijital Menü, web sitesi, logo çizimi, kurulum ve ilk 12 ay fiyatın içindedir. Ayrıca: misafir Wi-Fi ekranı, işletme paneli, masa bazlı raporlar, isteğe bağlı değerlendirme ekranı, isteğe bağlı garson çağır ve hesap iste, “Ne yesem?” asistanı, anlık bildirimler, ücretsiz bağlantı değişikliği.'},
        {'name': 'Premium Feedback Duo ve Trio', 'for': 'Asıl isteği Google yorumu ve takip olan, hesabı masaya getiren işletme.',
         'what': 'Adisyon tutucu ile değerlendirme standı bir aradadır. Çalışan hesabı standa takıp masaya getirir; müşteri hesaba bakarken Google ve Instagram simgelerini görür, telefonunu yaklaştırır. Çalışanın ayrıca yorum rica etmesi gerekmez. Duo 2, Trio 3 bağlantı taşır; hepsini işletme seçer. İkisinde de QR ve logo çizimi fiyatın içindedir. İkisine de BG Studio’nun dijital menüsü ücretli eklenir (kurallar.menu_duo); menü bağlantılardan birinin yerini alır. İşletmenin kendi menü adresi ücretsiz bağlanır.'},
        {'name': 'Hızlı Bağlantı Standı', 'for': 'Tek kasası, bankosu ya da resepsiyonu olan işletme: kuaför, petshop, mağaza, ofis, kafe kasası.',
         'what': 'Koyulabilen bağlantılar: Instagram, Google yorumu, WhatsApp, IBAN ve ödeme bilgileri, web sitesi, Tripadvisor, Facebook, TikTok, X, YouTube, LinkedIn, Pinterest, Threads, Telegram, Snapchat ya da başka bir adres. 3 ya da 4 bağlantılı yapılır, standart 3; ikisinin fiyatı ve yıllık yenilemesi ayrıdır, QR, logo çizimi ve ilk 12 ay ikisinde de dahildir. Dijital menü bu standa eklenmez. Bağlantı değişikliği panelden istenir, sınırsız ve ücretsiz yapılır; açılışlar panelde görünür. IBAN hesaplarını işletme kendisi yönetir.'},
        {'name': 'Masa Erişim Kartı', 'for': 'Masada stand istemeyen, yer kaplamayan çözüm arayan ya da çocukların standı alıp götürebileceği (oyun alanlı kafe gibi) işletme; dijital menü isteyip stand istemeyen restoran.',
         'what': 'Çift taraflı bant ya da yapıştırıcıyla masaya sabitlenen kart; renk ve çizimleri işletmenin logosuna göre tasarlanır. Çocuklar masadan alıp götüremesin diye tasarlandı. Dört model: QR Duo 2 QR, QR Trio 3 QR, Hybrid Duo 2 QR + 2 NFC, Hybrid Trio 3 QR + 3 NFC. Bağlantıları işletme seçer: Instagram, Google yorumu, menü, IBAN, WhatsApp ya da başka bir sayfa. QR, logo çizimi, işletme paneli, kart bazlı raporlar ve ilk 12 ay dahil. İstenirse dijital menü ücretli eklenir (kurallar.menu_kart); web sitesi ve asistan da birlikte gelir. Kart ölçüsü ve malzemesi sorulursa WhatsApp’tan yazılacağını söyle.'},
        {'name': 'Kasa Wi-Fi standı', 'for': 'Kasada misafire Wi-Fi vermek isteyen, restoran paketi olmayan işletme.',
         'what': 'QR’ı okutan misafir şifre sormadan Wi-Fi’ye bağlanır. Tek ödeme, yıllık ücreti yok; kartla birlikte daha uygun. NFC’si yoktur, iPhone NFC ile Wi-Fi’ye bağlanmaz. Ağ adı ve şifre QR’ın içindedir, değişirse stand yeniden basılır. Google yorum standı sayfasında görülür. Restoran paketi alana önerme, Wi-Fi bilgisi menünün içindedir.'},
        {'name': 'Google yorum standı', 'for': 'Yalnız Google yorumu isteyen, panel ve yıllık ücret istemeyen işletme.',
         'what': 'Yalnız Google yorum ekranını açar, bağlantı seçimi yoktur. Tek ödeme, panel yok. Adres değişirse stand yeniden basılır.'},
        {'name': '3 QR’lı ve 3 QR + 3 NFC’li stand', 'for': 'Panel ve yıllık ücret istemeden seçtiği üç bağlantıyı tek standda isteyen işletme.',
         'what': 'Üç bağlantıyı ve soldan sağa sırasını işletme seçer (cevapta “sen seçersin” de): Instagram, Google yorumu, WhatsApp, IBAN, kendi menü adresi, web sitesi ve başka sayfalar; Google yorumu ve IBAN en fazla birer kez. Yalnızca QR’lısı 1.990 TL, dokundurarak da açılan 3 QR + 3 NFC’lisi 2.990 TL, tek ödeme; panel yok, IBAN bilgilerini BG Studio girer. WhatsApp ve IBAN sonradan değişebilir (kurallar.uclu_degisim), ötekiler QR’ın içindedir. Google yorum standı sayfasında satılır.'},
    ],
    'panel': 'Panelde hangi standın ya da masanın kaç kez okutulduğu, neyin açıldığı, en yoğun saat, yeni yorum bildirimi ve web sitesi ziyaretlerinin nereden geldiği görülür. Haftalık rapor, düşük puan uyarısı ve sayılara bakıp öneri yapan Öneri Merkezi vardır; panel telefona uygulama gibi eklenir. Menüyü işletme kendisi yönetir: ürün, fiyat, sıra, “Tükendi”, toplu yüzde zam, önce taslak sonra yayın, son 5 yayına geri dönüş, eksik görsel, çeviri, alerjen ve fiyat uyarısı, kampanya alanı.',
    'link_change': 'Bağlantı değişikliğini işletme panelden ister, BG Studio yapar; sınırsız ve ücretsizdir, stand ya da kart yeniden basılmaz.',
    'waiter': 'Garson çağırma ve hesap isteme VAR: misafir dijital menüde “Garson çağır” ya da “Hesap iste”ye basar, talep masa adıyla panele ve telefona bildirim olarak düşer. Dijital menüsü olan işletmede istenirse açılır, bunun için ayrıca ücret alınmaz.',
    'guarantee': 'Baskıdan önce 2 ücretsiz tasarım düzeltmesi. Üretim hatası olan ya da okumayan stand 12 ay ücretsiz değişir, kırılma ve kaybolma girmez. Yıllık yenileme sürdükçe uzaktan destek ve yeni özellikler ücretsiz. Dijital menü olan paketlerde ürünleri, içerikleri, çevirileri ve görselleri BG Studio girer, işletme onaylar.',
    'phones': 'NFC özelliği olan Android telefonlar ile iPhone XS ve sonraki modeller dokunarak açar. NFC’si olmayan ya da kapalı telefon aynı standdaki QR kodu okutur. Uygulama indirmek gerekmez.',
    'qr': 'QR paket fiyatının içindedir, ayrıca ücreti yoktur: her hedefe bir QR. 10 masa × 3 hedef = 30 QR. Yalnız Google yorum standında QR + NFC ayrı bir seçenektir.',
    'logo': 'Logo çizimi fiyatın içindedir; standda, dijital menüde ve web sitesinde kullanılır; SVG’ye çevrilir, 3D baskı için ayarlanır.',
    'design': 'Stand işletmeye özel tasarlanıp 3D basılır; logo, renk ve masa numarası işletmeye göre hazırlanır.',
    'web': 'Zaten web sitesi olan işletmede bağlantı kendi sitesine yönlendirilir. Yoksa pakete dahil sayfa kullanılır, alan adı almak gerekmez.',
    'quote_form': 'Sipariş ürünün kendi sayfasında verilir: masa, kart ya da stand sayısı seçilir, fiyat hemen görünür, işletme adı yazılır, talep WhatsApp’tan bize ulaşır.',
}

# 27.12.2026'da dijital menüye gelen üç özellik; sayfadaki anlatım nfc_menu_v33154.py içinde, sorular nfc_alt_v33153.py içinde.
MENU_YENI = {
    'saatli_indirim': 'Belirli saatlerde indirim VAR. İşletme gününü, saatini, bölümünü ve oranını seçer; o saat gelince menüde eski fiyatın yanında indirimli fiyat görünür, süre bitince kendiliğinden eski hâline döner. Alkollü içkilere ve günlük fiyatlı ürünlere uygulanmaz.',
    'cocuk_onerisi': 'Çocuklu aileye öneri VAR. Misafir “Ne yesem?” asistanına “2 yetişkin 1 çocuk geldik” yazar; asistan menüden çocuk için sade ve tanıdık bir tabak, büyükler için ayrı yemekler seçer. Çocuk için acılı, çiğ ve kafeinli ürünleri önermez. 10 dilde çalışır. Porsiyon, acı ve kılçık için misafiri garsona yönlendirir. Bebek için öneri verilmez.',
    'misafirler_ne_soruyor': 'İşletme, misafirlerin asistana en çok ne sorduğunu panelinin Menü sekmesinde, son 7 ya da 30 gün için görür: bir konu kaç kez soruldu, menüde kaç uygun yemek var, hangi istek karşılıksız kaldı. En çok sorulanlar haftalık rapora da gelir. Yazışmalar ve kimin sorduğu kaydedilmez, yalnız konular sayılır.',
    'fiyat': 'Bu üç özellik dijital menünün içindedir, menüsü olandan ayrıca ücret alınmaz. Dijital menünün kendisi restoran paketinin fiyatındadır; Duo’ya, Trio’ya ve Masa Erişim Kartına ücretli eklenir (kurallar.menu_duo).',
}

DANISMAN = [
    'Müşteri işletmesinden söz ederse danışman gibi davran: önce TEK sistem öner, neden uyduğunu müşterinin kendi işinden bir örnekle söyle, sonra fiyatı yaz.',
    'nfc.this_question varsa öneri, kapasite ve fiyat oradadır; aynen kullan, başka paket hesaplama.',
    'Masa ya da stand sayısı bilinmiyorsa en sonda yalnız onu sor. Biliniyorsa soru sorma, alttaki düğmenin paketi seçili açtığını söyle.',
    'nfc.kurallar kesin cevaplardır: menü eki, bağlantı seçimi, bağlantı değişikliği, IBAN, bozulma ve ödenmeyen yenileme sorularında oradaki bilgiyi ve tutarı aynen kullan.',
    'Kısa yaz: en çok 3 cümle. Fiyat sorusunda ilk cümle fiyattır, ürünü yeniden tanıtma. Müşteri sormadıysa cevaba Evet ya da Hayır diye başlama.',
    'Müşteriye sen diye hitap et: bağlantıyı “müşteri seçer” değil “sen seçersin” de.',
    'Yeni soruda başka ürün ya da masa sayısı geçiyorsa yalnız onu cevapla, önceki ürünü ve adedi kullanma.',
    'QR ve logo çizimi her üründe, dijital menü ve kurulum yalnız restoran paketinde fiyatın içindedir; bunlar için ayrı ücret söyleme. Duo, Trio ve karta dijital menü ücretli eklenir. DERIVED_NFC_FACTS içinde qr_cost 0 ya da qr_unit boş ise anlamı budur.',
    'Yıllık yenileme paketin o yılki listesindeki tutardır; her yıl aynı kalacağını söyleme.',
    'Site adresi yazma; ilgili sayfanın ve seçim alanının düğmesi yanıtının altında kendiliğinden çıkar.',
    'Yorum sayısı, satış artışı ya da kurulum süresi sözü verme. Google yorumu karşılığı hediye ya da indirim önerme.',
    'Garson çağırma ve hesap isteme bugün VAR; sorulursa yanıta "Evet" diye başla, isteğe bağlı açıldığını ve ek ücreti olmadığını söyle. Premium Plus’ı beklemez.',
    'Masadan sipariş gönderme, online ödeme, kasa programı bağlantısı ve paket sipariş bugün YOK; sorulursa yanıta "Hayır" diye başla. Menüdeki liste siparişi göndermez: misafir ekranını garsona gösterir.',
    'Belirli saatlerde indirim, çocuklu aileye öneri ve misafirlerin ne sorduğunu görme sorularında nfc.menu_new_2026_12 bilgisini kullan, yanıta "Evet" diye başla. Çocuk için güvenli, çocuk menüsü ya da çocuk porsiyonu var deme; “kişi sordu” değil “kez soruldu” de.',
    'Bağlantıyı işletme kendisi değiştirir deme: panelden ister, BG Studio ücretsiz yapar.',
    'Alerjen için güvenli deme: alerjen bilgisi vardır, kalori yaklaşıktır, son söz garsondadır. Görseller için gerçek ürün fotoğrafı deme, görselli menü de.',
    'Süresiz ya da yenilemesiz satıştan, KDV’den ve 2028 fiyatından söz etme.',
    'Uygun olduğunda tek bir ek fikir ver: hesabı standla getirmek, Wi-Fi şifresini menüye koymak, web sitesini Google işletme sayfasına eklemek gibi.',
]

# İşletmeye logolu telefon tutucu anahtarlık: kurumsal sayfadaki #telefon-tutucu-anahtarlik alanıyla aynı bilgi. Adetli fiyat yok, uydurulmaz.
TELEFON_TUTUCU = ('Logolu telefon tutucu anahtarlık: cepte anahtarlık, masada telefon tutucu; işletmenin logosu ve renkleriyle basılır. '
                  'Kafe ve restoranda müşteri yemek yerken ya da kahve içerken telefonunu yaslayıp video izler. Oyun alanlı, çocuklu kafelere özellikle uyar: çocuk içeceğini içerken izler, çocuk oyundayken ebeveyn izler. '
                  'Evde ve işte de kullanılır. İşletme müşterisine hediye edebilir ya da adetle satıp kazanç sağlayabilir, satış fiyatını kendisi belirler. Tek adet fiyatı products listesindedir. '
                  'Toplu siparişte birim fiyat adede göre belirlenir: tutar ya da indirim oranı uydurma, adedi sor ve kurumsal teklif formuna yönlendir. Ürüne “telefon tutucu anahtarlık” de. Tek adet isimlisi de var: anneye çocuklarının adıyla, babaya kendi adıyla; en çok 3 satır yazı.')
TEKLIF_FORMLARI = ('NFC + QR sistemleri için form doldurulmaz: müşteri ürünün sayfasında modeli ve adedi seçer, WhatsApp’tan ister. Öteki işler için teklif formu var. '
                   'Formda işe göre başlık seçilir: bina, kütle, cephe ve vaziyet maketi (fotoğraftan da olsa) Mimari Maket; figür, hediye ve kişiye özel tasarım Özel Üretim; '
                   'logolu ve adetli iş Kurumsal; kırılan, yedek ya da teknik parça Prototip / Parça; kalanı Diğer. '
                   'Formda STL, 3MF, OBJ, STEP, PDF ya da görsel eklenir. '
                   'Talep WhatsApp’tan bize ulaşır. Teklif isteyen kişiye ilgili formu öner; services.quote_button varsa düğmenin açtığı başlık odur, başka başlık adı söyleme. Formun adresini yazma, düğmesi yanıtın altında çıkar.')


def kurallar(ek, tl, tek):
    """Asistanın kesin cevapları: tarayıcı (bg-assistant.js kural) aynen yazar, yapay zekâ da bunlara uyar. Tutarlar fiyat dosyasından gelir. ek: extras, tek: tek ödemeli standların fiyatları."""
    d = lambda ad, birim, yer: (f'{yer} dijital menü {tl(ek[ad]["price"])}. Yıllık yenilemeye 20 {birim}a kadar {tl(ek[ad]["renewal"])}, 25 {birim} ve üzerinde {tl(ek[ad + "_25"]["renewal"])} ekler. Kendi hazır menü adresin varsa onu ücretsiz bağlarız.')
    return {
        'menu_duo': d('trio_menu', 'stand', 'Duo’ya ve Trio’ya'), 'menu_kart': d('card_menu', 'kart', 'Masa Erişim Kartı’na'),
        'menu_restoran': 'Dijital menü restoran paketinin fiyatındadır, ayrıca ödemezsin.',
        'menu_hizli': 'Hızlı Bağlantı Standı’na dijital menü eklenmez; kasada, bankoda ya da resepsiyonda durur. Menü istersen restoran sistemi, Feedback Duo, Trio ya da Masa Erişim Kartı uygun.',
        'menu_uclu': 'Dijital menümüz tek ödemeli standlara eklenmez. 3’lü standda kendi hazır menü adresini ücretsiz bağlarız.',
        'menu_degisim': f'Menünü panelden istediğin kadar değiştirirsin: ürün, fiyat, sıra. Bize yaptırmak istersen her yıl 2 düzenleme dahil, sonraki düzenleme {tl(ek["menu_edit"]["price"])}.',
        'secim': 'Bağlantıları sen seçersin; menü, Google yorumu ve Instagram yalnız öneridir. Seçim fiyatı değiştirmez.',
        'secilebilir': 'Instagram, Google yorumu, Dijital Menü, IBAN / Ödeme, WhatsApp, Facebook, TikTok, YouTube, X, Threads, Telegram, LinkedIn, Pinterest, Snapchat, Tripadvisor, web sitesi, başka bir bağlantı. Hızlı Bağlantı Standı’nda dijital menü yoktur.',
        'secim_yok': 'Google yorum standı yalnız Google yorumunu, Kasa Wi-Fi standı yalnız Wi-Fi’yi açar. Birkaç bağlantı istersen 3’lü stand ya da Hızlı Bağlantı Standı uygun.',
        'iban': 'Google yorum standı ve Kasa Wi-Fi standı dışında hepsine: restoran standı, Feedback Duo ve Trio, Masa Erişim Kartı, Hızlı Bağlantı Standı ve 3’lü stand. Hesaplarını işletme panelinden yönetirsin; 3’lü standda panel yoktur, bilgileri biz gireriz.',
        'google_ucret': 'Google yorum bağlantısı için ücret almıyoruz. İstersen bağlantını yapıştır, QR kodunu ve masa kartını da ücretsiz hazırla.',
        'degisim': 'Bağlantı değişikliği sınırsız ve ücretsiz. Panelden istersin, biz yaparız; stand ya da kart yeniden basılmaz.',
        'uclu_degisim': f'WhatsApp ya da IBAN değişirse stand yeniden basılmaz. İlk 12 ayda 1 değişiklik ücretsiz; sonrakiler ve 12 aydan sonrakiler {tl(ek["link_edit"]["price"])}. İkisini aynı anda istersen tek değişiklik sayılır.',
        'uclu_diger': 'Stand yeniden basılır, çünkü bu bağlantı QR’ın içindedir. 3’lü standda yalnız WhatsApp ve IBAN sonradan değişebilir. Her bağlantısı değişebilsin istersen Hızlı Bağlantı Standı uygun.',
        'yorum_degisim': 'Google yorum standında adres QR’ın içindedir, değişirse stand yeniden basılır. Sonradan değişebilsin istersen Hızlı Bağlantı Standı uygun.',
        'wifi_sifre': 'Kasa Wi-Fi standı yeniden basılır. Ağ adı ve şifre QR’ın içindedir, telefon bu sayede şifre yazmadan bağlanır. Misafirler için ayrı bir ağ kullanmanı öneririz.',
        'bozulma': 'Üretim hatası olan ya da okumayan stand ve kart 12 ay ücretsiz değişir. Kırılma ve kaybolma buna girmez.',
        'yenilenmezse': 'Kısa bir ek süreden sonra stand ya da karttaki bağlantılar ve panel durur. Ödeyince veriler kaybolmadan yeniden açılır. Tek ödemeli standlarda yıllık ücret yoktur.',
        'duzeltme': 'Baskıdan önce 2 düzeltme ücretsizdir. Tek ödemeli standlarda panel ve yıllık ücret yoktur, okutma sayılmaz.',
        'ucretsiz_qr': 'Yorum bağlantını yapıştır, QR kodun ve masa kartın ücretsiz hazırlansın. Üyelik gerekmez.',
        'yorum_fiyat': f'Google yorum standı yalnız QR’lı {tl(tek["qr"])}, QR + NFC’li {tl(tek["nfc"])}. Tek ödeme, yıllık ücret yok.',
        'uclu_fiyat': f'3 QR’lı stand {tl(tek["uc"])}, 3 QR + 3 NFC’li stand {tl(tek["ucn"])}. Tek ödeme, yıllık ücret yok. Üç bağlantıyı ve sırasını sen seçersin.',
        'wifi_fiyat': f'Kasa Wi-Fi standı {tl(ek["wifi_stand"]["price"])}, Masa Erişim Kartı ile birlikte {tl(ek["wifi_stand_card"]["price"])}. Tek ödeme, yıllık ücret yok.',
    }


# words: Türkçe harfleri sadeleştirilmiş kelime başı. plan: önerilen sistem. links: standa konacak bağlantılar.
ISLETMELER = [
    {'key': 'restoran', 'label': 'Restoran', 'words': 'restoran|restaurant|restorant|lokanta|balikci|balik ev|kebap|ocakbasi|meyhane|pideci|pide salon|pizzaci|burgerci|hamburgerci|donerci|kofteci|corbaci|bistro|steakhouse|kahvalti salon|mantici|tatlici',
     'plan': 'restoran', 'why': 'Misafir menüyü masadan açar; üç bağlantıyı da sen seçersin, örneğin menü, Google yorumu ve Instagram.', 'also': 'Hesabı masaya standla getirip yorum da toplamak istersen adisyon tutuculu Feedback Duo var.'},
    {'key': 'kafe', 'label': 'Kafe', 'words': 'kafe|cafe|kahveci|kahve dukkan|kahve zincir|coffee|pastane|firinim|firinci|dondurmaci|cay bahce|cay ocag|nargile|bar|barim|barimiz|pub|beach|plaj|bufe|food truck',
     'plan': 'restoran', 'why': 'Misafir menüyü masadan açar; Google yorumu ve Instagram aynı standda durur.', 'also': 'Masan yoksa, yalnız kasada duracaksa Hızlı Bağlantı Standı yeter.'},
    {'key': 'otel', 'label': 'Otel ve pansiyon', 'words': 'otel|hotel|pansiyon|apart|hostel|tatil koy|villa kirala|bungalov',
     'plan': 'hizli', 'links': 'WhatsApp, Google yorumu, Instagram ve web sitesi', 'why': 'Resepsiyonda duran tek stand, misafiri istediği kanala götürür.', 'also': 'Otelin restoranı varsa masalar için restoran sistemi ayrıca kurulur.'},
    {'key': 'kuafor', 'label': 'Kuaför ve güzellik salonu', 'words': 'kuafor|berber|guzellik salon|guzellik merkez|guzellik uzman|tirnak|nail|dovme|tattoo|spa|masaj salon|epilasyon|kirpik',
     'plan': 'hizli', 'links': 'randevu için WhatsApp, çalışmaların için Instagram, memnuniyet için Google yorumu', 'why': 'Müşteri kasada ödeme yaparken üçüne de tek dokunuşla ulaşır.'},
    {'key': 'magaza', 'label': 'Mağaza ve petshop', 'words': 'petshop|pet shop|magaza|butik|market(?!ing)|bakkal|manav|kasap|sarkuteri|cicekci|kuyumcu|kirtasiye|optik|gozlukcu|mobilyaci|telefoncu|giyim|ayakkabici|oyuncakci|kitapci|sahaf|galeri',
     'plan': 'hizli', 'links': 'Instagram, WhatsApp ve Google yorumu', 'why': 'Bankoda duran stand müşteriyi sosyal medyana ve iletişim hattına götürür.'},
    {'key': 'saglik', 'label': 'Klinik ve muayenehane', 'words': 'klinik|klinig|muayenehane|dis hekim|disci|doktor|veteriner|fizyoterap|psikolog|diyetisyen|eczane|poliklinik',
     'plan': 'hizli', 'links': 'randevu için WhatsApp, web sitesi ve konum', 'why': 'Resepsiyonda duran stand iletişim ve konumu tek dokunuşla verir.'},
    {'key': 'ofis', 'label': 'Ofis ve büro', 'words': 'ofisim|ofisimiz|ofisi icin|buro|burom|avukat|hukuk buro|emlak|muhasebe|sigortaci|sigorta acente|noter|mimarlik ofis|ajans',
     'plan': 'hizli', 'links': 'web sitesi, konum ve iletişim', 'why': 'Resepsiyonda ya da toplantı masasında iletişim bilgilerini tek noktada toplar.'},
    {'key': 'spor', 'label': 'Spor salonu ve kurs', 'words': 'spor salon|fitness|pilates|yoga|gym|crossfit|dans okul|dans kurs|kurs merkez|kursum|dershane|anaokul|kres|studyom',
     'plan': 'hizli', 'links': 'kayıt için WhatsApp, Instagram ve Google yorumu', 'why': 'Danışmada duran tek stand soruyu WhatsApp’a, ilgiyi Instagram’a taşır.'},
    {'key': 'oto', 'label': 'Oto hizmet', 'words': 'oto yikama|oto servis|oto galeri|oto kuafor|tamirhane|tamirci|lastikci|arac kiralama|rent a car|motor kiralama',
     'plan': 'hizli', 'links': 'WhatsApp, Google yorumu ve IBAN', 'why': 'Kasada duran stand iletişimi, yorumu ve ödeme bilgisini tek noktada toplar.'},
]

# Asistanın metin deposuna girmeyen sayfalar: yönetim, hata, taslak yasal sayfalar. Ürün sayfalarında yalnız o ürüne özgü bölümler alınır.
DISARIDA = ('admin', 'tools', 'node_modules', '404.html', 'en/', 'mesafeli-satis', 'on-bilgilendirme')
BOS = {'br', 'img', 'input', 'meta', 'link', 'hr', 'source', 'wbr', 'col', 'area', 'base', 'embed', 'track', 'param'}
ATLA = {'script', 'style', 'svg', 'template', 'select', 'textarea', 'button', 'noscript', 'nav', 'canvas', 'video'}
BLOK = {'a', 'p', 'li', 'div', 'section', 'article', 'td', 'th', 'tr', 'dt', 'dd', 'figcaption', 'ul', 'ol', 'dl', 'table', 'label', 'legend', 'small', 'strong', 'span', 'b'}


class _Metin(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.bolum, self.baslik, self.yazi, self.yigin = [], '', [], []
        self.govde = self.kapali = False
        self.h, self.sayfa, self.title = None, '', None

    def _kapat(self):
        metin = re.sub(r'(\s*\|\s*)+', ' | ', re.sub(r'\s+', ' ', ''.join(self.yazi))).strip(' |')
        if len(metin) > 30:
            self.bolum.append((self.baslik, metin))
        self.yazi = []

    def handle_starttag(self, tag, attrs):
        if tag == 'title' and not self.sayfa:
            self.title = []
        if tag == 'main':
            self.govde = True
        if not self.govde or tag in BOS:
            return
        a = dict(attrs)
        # Örnek telefon ekranları ve canlı sayılar metin değildir; sayılar NFC sisteminden ayrıca okunur.
        gizli = tag in ATLA or a.get('aria-hidden') == 'true' or 'hidden' in a or 'data-kazanim' in a or 'data-kazanim-toplam' in a or 'data-dm' in a or 'nx-pb-veri' in (a.get('class') or '')
        self.yigin.append((tag, gizli))
        if self._gizli():
            return
        if tag in ('h1', 'h2', 'h3', 'summary'):
            self._kapat()
            self.h = []
        elif tag in BLOK:
            self.yazi.append(' | ')

    def handle_endtag(self, tag):
        if tag == 'title' and self.title is not None:
            self.sayfa, self.title = re.sub(r'\s+', ' ', ''.join(self.title)).strip(), None
        if tag == 'main':
            self._kapat()
            self.govde = False
        if not self.govde or tag in BOS:
            return
        if tag in ('h1', 'h2', 'h3', 'summary') and self.h is not None:
            self.baslik, self.h = re.sub(r'\s+', ' ', ''.join(self.h)).strip(), None
        while self.yigin:
            if self.yigin.pop()[0] == tag:
                break

    def _gizli(self):
        return any(g for _, g in self.yigin)

    def handle_data(self, veri):
        if self.title is not None:
            self.title.append(veri)
        elif self.govde and not self._gizli():
            (self.h if self.h is not None else self.yazi).append(veri)


def _parcala(metin, sinir=620):
    parca = ''
    for cumle in re.split(r'(?<=[.!?])\s+|\s\|\s', metin):
        if parca and len(parca) + len(cumle) > sinir:
            yield parca
            parca = ''
        parca = f'{parca} {cumle}'.strip()
    if parca:
        yield parca


def bilgi_yaz(kok):
    kok, satirlar, gorulen = Path(kok), [], set()
    for dosya in sorted([kok / 'index.html', *kok.glob('*/**/index.html')]):
        yol = dosya.relative_to(kok).as_posix()
        if yol.startswith(DISARIDA):
            continue
        html = dosya.read_text(encoding='utf-8', errors='ignore')
        if re.search(r'<meta[^>]+name="robots"[^>]+noindex', html, re.I):
            continue
        okur = _Metin()
        okur.feed(html)
        baslik = re.split(r'\s+[|–]\s+', okur.sayfa)[0]
        for ust, metin in okur.bolum:
            for parca in _parcala(metin):
                if (ust, parca) in gorulen or len(parca) < 30:
                    continue
                gorulen.add((ust, parca))
                satirlar.append([f'/{yol[:-10]}', baslik, ust, parca])
    urun = [s for s in satirlar if s[0].startswith('/urunler/')]
    adlar, sayi = {s[1].casefold() for s in urun}, Counter(s[2] for s in urun)      # her üründe geçen bölümler ve "ilgili ürünler" kartları atılır
    satirlar = [s for s in satirlar if not s[0].startswith('/urunler/')
                or (s[0] != '/urunler/' and not s[2].startswith('Benzer bir üretim') and not (len(s[3]) < 90 and s[2].casefold() != s[1].casefold() and ('TL' in s[3] or sayi[s[2]] > 3)))]
    hedef = kok / 'assets' / 'data' / 'asistan-bilgi.json'
    hedef.write_text(json.dumps(satirlar, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    return {'pages': len({s[0] for s in satirlar}), 'rows': len(satirlar), 'bytes': hedef.stat().st_size}
