"""NFC ürünlerinin bütün özellikleri, ürün sayfası başına tek bölümde. Aynı bilgi sayfanın başka yerinde liste olarak yinelenmez.

Her satır sonucu anlatır, nasıl yapıldığını anlatmaz. Baskı öncesi düzeltme, değişim ve destek NX.guvence bölümündedir.
"""

GRUP = [
    ('misafir', 'Misafirin telefonunda', 'Masadaki standa dokunan misafir bunları kullanır.', ('#dijital-menu', 'Örnek ekranları görün'), [
        ('10 dilde menü', 'Türkçe, İngilizce ve 8 dil. Yaklaşık döviz karşılığı da gösterilebilir.'),
        ('İçindekiler ve alerjen', 'Her üründe görsel, 14 alerjen ve yaklaşık kalori.'),
        ('Alerjen filtresi', 'Misafir kendisine dokunanı seçer, o ürünler gizlenir.'),
        ('“Ne yesem?” asistanı', 'Canının istediğine, bütçesine ve alerjisine göre menünüzden önerir.'),
        ('Çocuklu aileye öneri', 'Çocuk için sade bir tabak, büyükler için ayrı yemekler seçer.'),
        ('Yanında iyi gidenler', 'Seçtiğiniz eşlikçiler ve şefin önerileri öne çıkar.'),
        ('Garson çağır, hesap iste', 'Talep masa adıyla telefonunuza düşer. İsterseniz açılır.'),
        ('Garsona göster', 'Seçtiklerini, adedini ve notunu tek ekranda uzatır.'),
        ('Favoriler', 'Beğendiğini işaretler; siz en çok beğenilenleri görürsünüz.'),
        ('Rezervasyon ve yol tarifi', 'WhatsApp’tan masa ayırtır, konumunuzu açar.'),
        ('Misafir Wi-Fi', 'Ağ adını ve şifreyi garsona sormadan alır.'),
        ('İşletmenizin renkleri', 'Koyu ya da açık görünümü siz seçersiniz.')]),
    ('menu-yonetimi', 'Menünüzü yönetirken', 'İstediğiniz kadar değiştirirsiniz. Standa ve QR koda dokunmazsınız.', None, [
        ('Ürün, fiyat ve sıra', 'Ürün ekler, fiyatı değiştirir, sırayı sürüklersiniz.'),
        ('“Tükendi” işareti', 'Biten ürünü işaretler ya da menüden gizlersiniz.'),
        ('Toplu fiyat değişimi', 'Bütün menüye ya da bir kategoriye yüzdeyle. Yeni fiyatları önce görürsünüz.'),
        ('Günün fiyatı', 'Balık gibi her gün değişen ürünlerin o günkü fiyatını yazarsınız.'),
        ('Saatli indirim', 'Günü, saati ve oranı seçersiniz; kendisi başlar, kendisi biter.'),
        ('Kampanya ve etkinlik', 'Gününde menüde görünür, bitince kendiliğinden kalkar.'),
        ('Önce taslak, sonra yayın', 'Siz yayınlamadan misafir değişikliği görmez.'),
        ('Eskisine dönüş', 'Son 5 yayından istediğinize tek dokunuşla dönersiniz.'),
        ('Eksik uyarısı', 'Eksik görseli, çeviriyi, alerjeni ve fiyatı panel gösterir.')]),
    ('rapor', 'Raporlarda ve yorumlarda', 'Okutmaları, ziyaretleri ve Google yorumlarınızı tek panelden izlersiniz.', ('#yazilim', 'Örnek raporları görün'), [
        ('Masa masa kullanım', 'Hangi masa kaç kez okuttu, neyi açtı.'),
        ('En yoğun saatler', 'Personeli ve servisi buna göre planlarsınız.'),
        ('En çok bakılan ürünler', 'Neyi öne çıkaracağınızı sayılara bakarak seçersiniz.'),
        ('Misafirlerin soruları', 'Asistana en çok ne sorulduğunu konu konu görürsünüz.'),
        ('Ziyaretin kaynağı', 'Web sitenize Instagram’dan mı, Google’dan mı gelindiği.'),
        ('Google yorum takibi', 'Puanınız ve yorum sayınız izlenir, yeni yorumda haber gelir.'),
        ('Değerlendirme ekranı', 'İsterseniz Google’dan önce kendi sorularınızı sorarsınız. Düşük puanda uyarı gelir.'),
        ('Haftalık rapor ve Öneri Merkezi', 'Haftanın özeti ve ne yapabileceğinize dair kısa öneriler.'),
        ('Telefona kurulan panel', 'Uygulama gibi açılır, anlık bildirim gönderir.')]),
    ('hizmet', 'Stand, web sitesi ve hizmet', 'Bizim hazırlayıp teslim ettiklerimiz.', ('#web-sitesi', 'Web sitesini görün'), [
        ('Her masaya özel stand', 'Üzerinde 3 NFC ve 3 QR; logonuz, renginiz ve masa numaranızla.'),
        ('Logo çizimi', 'Standda, menüde ve web sitenizde aynı logo kullanılır.'),
        ('Web siteniz', 'Galeri, konum, çalışma saatleri ve rezervasyon tek adreste. Bağlantısı değişmez.'),
        ('Bağlantı değişikliği', 'Sınırsız ve ücretsiz. Stand yeniden basılmaz.'),
        ('Yılda 2 menü düzenlemesi', 'Kendiniz uğraşmak istemezseniz biz yaparız.'),
        ('İlk 12 ay', 'Yıllık yenileme ancak bu süreden sonra başlar.')]),
]


_AD = {k: (ad, alt, bag, madde) for k, ad, alt, bag, madde in GRUP}
_UYGULAMASIZ = ('Uygulama indirmez', 'Sayfa telefonun kendi tarayıcısında açılır.')
_GOOGLE = ('Google yorumu', 'Yorum yazma ekranınız doğrudan açılır, işletmenizi aratmaz.')
_IBAN = ('IBAN ve ödeme', 'Hesaplarınızı görür, IBAN’ı tek dokunuşla kopyalar.')
_BAGLANTI = ('Bağlantı değişikliği', 'Panelden istersiniz, biz yaparız. Sınırsız ve ücretsizdir.')
_YORUM = ('Google yorum takibi', 'Puanınız ve yorum sayınız izlenir, yeni yorumda haber gelir.')
_RAPOR = ('Haftalık rapor ve Öneri Merkezi', 'Haftanın özeti ve ne yapabileceğinize dair kısa öneriler.')
_KUR = ('Telefona kurulan panel', 'Uygulama gibi açılır, anlık bildirim gönderir.')
_IBAN_YONET = ('IBAN hesaplarınız', 'Hesap ekler, değiştirir, kaldırırsınız.')
_ILK = ('İlk 12 ay', 'Yıllık yenileme ancak bu süreden sonra başlar.')


def _menu(tutar, birim, renk, renk25, tl):
    """Duo, Trio ve kartta dijital menü seçilince açılanlar. Restorandaki menünün aynısıdır; yalnız masa adı geçen satır değişir."""
    misafir = [(a, 'Talep telefonunuza düşer. İsterseniz açılır.' if a.startswith('Garson çağır') else t) for a, t in _AD['misafir'][3]]
    yonet = _AD['menu-yonetimi'][3] + [
        ('En çok bakılan ürünler', 'Neyi öne çıkaracağınızı sayılara bakarak seçersiniz.'),
        ('Misafirlerin soruları', 'Asistana en çok ne sorulduğunu konu konu görürsünüz.'),
        ('Web siteniz', 'Galeri, konum, çalışma saatleri ve rezervasyon tek adreste. Menüyle birlikte gelir.'),
        ('Yılda 2 menü düzenlemesi', 'Kendiniz uğraşmak istemezseniz biz yaparız.')]
    return [('menu-misafir', 'Menü seçerseniz misafir ne görür?', f'Bağlantılardan biri dijital menünüzü açar. Yıllık yenilemeye 20 {birim}a kadar {tl(renk)}, 25 {birim} ve üzerinde {tl(renk25)} ekler.', ('../restoran/#dijital-menu', 'Örnek ekranları görün'), misafir, f'+{tl(tutar)}'),
            ('menu-yonetimi', 'Menü seçerseniz siz ne yaparsınız?', 'Menünüzü ilk seferinde biz gireriz, siz onaylarsınız. Sonra istediğiniz kadar değiştirirsiniz.', None, yonet, 'Menüyle birlikte')]


def _ciz(gruplar, alt, son='', baslik='Pakette neler var?', ust=''):
    """Telefonda ilk grup açık gelir, ötekiler dokununca açılır (nfc-hub.js data-oz). Grup: kimlik, ad, açıklama, bağlantı, maddeler[, etiket]."""
    kutu = ''
    for kimlik, ad, not_, bag, madde, *etiket in gruplar:
        git = f'<a class="y-bag" href="{bag[0]}">{bag[1]}</a>' if bag else ''
        im = f'<em>{etiket[0]}</em>' if etiket else ''
        kutu += (f'<details class="oz-g" id="{kimlik}" open><summary><h3>{ad}</h3>{im}<span>{len(madde)} özellik</span></summary><div class="oz-ic"><div class="oz-alt"><p>{not_}</p>{git}</div>'
                 f'<dl>{"".join(f"<div><dt>{a}</dt><dd>{t}</dd></div>" for a, t in madde)}</dl></div></details>')
    return (f'<section class="oz" id="ozellikler">{ust}<div class="shell"><div class="oz-bas"><h2>{baslik}</h2><p>{alt}</p></div>'
            f'<div data-oz>{kutu}</div>{f"""<p class="oz-son">{son}</p>""" if son else ""}</div></section>')


def bolum(ek, tl):
    """Restoran. ek: fiyat dosyasındaki restaurant_stand."""
    return _ciz(GRUP, 'Aşağıdakilerin hepsi 10 masada da 120 masada da aynıdır ve fiyatın içindedir.',
                f'<b>Sonradan stand eklemek isterseniz: {tl(ek["price"])}</b>En çok 4 tekli stand eklenir, her biri yıllık yenilemeye {tl(ek["renewal"])} ekler. Daha fazlasında iki paketin farkını ödeyip üst pakete geçersiniz.')


def feedback(ek, tl):
    m = ek['trio_menu']
    return _ciz([
        ('musteri', 'Müşterinin telefonunda', 'Duo’da iki, Trio’da üç bağlantı olur. Hepsini siz seçersiniz.', None, [
            _GOOGLE, ('Instagram ve öteki hesaplar', 'Hesabınız açılır; TikTok, Facebook, YouTube ve başkaları da olur.'), _IBAN,
            ('WhatsApp, web sitesi, Tripadvisor', 'Ya da randevu ve kampanya gibi istediğiniz başka bir sayfa.'),
            ('Dokunur ya da okutur', 'NFC’si olmayan telefon aynı sayfayı QR koddan açar.'), _UYGULAMASIZ]),
        ('rapor', 'Sizin panelinizde', 'Okutmaları ve Google yorumlarınızı telefonunuzdan izlersiniz.', ('#yazilim', 'Örnek raporları görün'), [
            ('Stand stand kullanım', 'Hangi stand kaç kez okutuldu, neyi açtı.'), ('En yoğun saatler', 'Personeli ve servisi buna göre planlarsınız.'), _YORUM,
            ('Değerlendirme ekranı', 'İsterseniz Google’dan önce kendi sorularınızı sorarsınız. Düşük puanda uyarı gelir.'), _RAPOR, _KUR, _IBAN_YONET, _BAGLANTI]),
        ('hizmet', 'Stand ve hizmet', 'Bizim hazırlayıp teslim ettiklerimiz.', None, [
            ('Adisyon tutucu', 'Hesap standda durur, masaya standla birlikte gider.'), ('İşletmenize özel tasarım', 'Logonuz ve renklerinizle 3D basılır. İki tasarımdan birini seçersiniz.'),
            ('Logo çizimi', 'Logonuzu standa uygun hâle biz getiririz.'), _ILK]),
        *_menu(m['price'], 'stand', m['renewal'], ek['trio_menu_25']['renewal'], tl)],
        'İlk üç grup Duo’da da Trio’da da fiyatın içindedir. Dijital menü isteğe bağlıdır; seçerseniz son iki gruptakiler de açılır.',
        '<b>Kendi menünüz varsa</b>Hazır menü adresinizi ücretsiz bağlarız, menü eki almanız gerekmez.')


def kart(ek, tl):
    m, w, wk = ek['card_menu'], ek['wifi_stand'], ek['wifi_stand_card']
    return _ciz([
        ('musteri', 'Misafirin telefonunda', 'Kartta iki ya da üç bağlantı olur. Hepsini siz seçersiniz.', None, [
            _GOOGLE, ('Instagram ve öteki hesaplar', 'Hesabınız açılır; TikTok, Facebook, YouTube ve başkaları da olur.'), _IBAN,
            ('WhatsApp, web sitesi, Tripadvisor', 'Ya da istediğiniz başka bir sayfa.'), ('Okutur ya da dokunur', 'Her model QR kodla açılır, Hybrid modeller dokunarak da açılır.'), _UYGULAMASIZ]),
        ('rapor', 'Sizin panelinizde', 'Kartların ne kadar kullanıldığını telefonunuzdan izlersiniz.', None, [
            ('Kart kart kullanım', 'Hangi kart kaç kez okutuldu, neyi açtı.'), ('En yoğun saatler', 'Personeli ve servisi buna göre planlarsınız.'), _YORUM, _RAPOR, _KUR, _IBAN_YONET, _BAGLANTI]),
        ('hizmet', 'Kart ve hizmet', 'Bizim hazırlayıp teslim ettiklerimiz.', None, [
            ('İşletmenize özel tasarım', 'Renkler ve çizimler logonuza göre hazırlanır.'), ('Masaya sabitlenir', 'İnce ve düzdür; çocuklar tutup kaldıramasın diye tasarlandı.'),
            ('Logo çizimi', 'Logonuzu karta uygun hâle biz getiririz.'), _ILK]),
        *_menu(m['price'], 'kart', m['renewal'], ek['card_menu_25']['renewal'], tl),
        ('kasa-wifi', 'Kasa Wi-Fi standı eklerseniz', f'Kartla birlikte {tl(wk["price"])}, tek başına {tl(w["price"])}.', ('../google-yorum-standi/#wifi', 'Standı görün'), [
            ('Şifre sorulmaz', 'Misafir kasadaki QR kodu okutur, Wi-Fi’ye bağlanır.'), ('Tek ödeme', 'Yıllık ücreti yoktur.'),
            ('Restoran paketiniz varsa gerekmez', 'Wi-Fi bilgisi zaten menünün içindedir.')], f'+{tl(wk["price"])}')],
        'İlk üç grup dört modelde de fiyatın içindedir. Dijital menü ve Wi-Fi standı isteğe bağlıdır.',
        '<b>Kendi menünüz varsa</b>Hazır menü adresinizi ücretsiz bağlarız, menü eki almanız gerekmez.')


def hizli():
    return _ciz([
        ('musteri', 'Müşterinin telefonunda', 'Aşağıdakilerden 3 ya da 4 tanesini standa siz yerleştirirsiniz.', None, [
            _GOOGLE, ('Instagram', 'Hesabınız açılır, takip etmek tek dokunuş kalır.'), ('WhatsApp ve duyuru kanalı', 'Size yazar ya da kampanya kanalınıza katılır.'), _IBAN,
            ('Web sitesi', 'Web siteniz açılır.'), ('Tripadvisor', 'İşletme sayfanız açılır.'),
            ('Diğer sosyal hesaplar', 'Facebook, TikTok, X, YouTube, LinkedIn, Pinterest, Threads, Telegram ya da Snapchat.'), ('Başka bir bağlantı', 'Randevu, kampanya ya da istediğiniz başka bir sayfa.'), _UYGULAMASIZ]),
        ('rapor', 'Sizin panelinizde', 'Standın ne kadar işe yaradığını telefonunuzdan izlersiniz.', ('../google-yorum-standi/#takip', 'Örnek paneli görün'), [
            ('Bağlantı bağlantı açılış', 'Her bağlantının kaç kez açıldığı ayrı ayrı sayılır.'), ('Dokunarak mı, okutarak mı', 'NFC ve QR açılışları ayrı görünür.'),
            ('En yoğun gün ve saat', 'Müşterinin standı en çok ne zaman kullandığını görürsünüz.'), ('Google yorumlarınız', 'Profiliniz bağlandığında puanınız, yorum sayınız ve yeni yorumlarınız panelde görünür.'),
            ('Haftalık rapor', 'Haftanın özeti panelde hazır olur.'), _IBAN_YONET, _BAGLANTI]),
        ('hizmet', 'Stand ve hizmet', 'Bizim hazırlayıp teslim ettiklerimiz.', None, [
            ('İşletmenize özel tasarım', 'Logonuz ve renklerinizle 3D basılır.'), ('Dokunma noktası ve QR kod', 'Her bağlantının ikisi de vardır; NFC’si olmayan telefon QR’ı okutur.'),
            ('Logo çizimi', 'Logonuzu standa uygun hâle biz getiririz.'), _ILK])],
        '3 bağlantılı standda da 4 bağlantılı standda da aynıdır ve fiyatın içindedir.',
        '<b>Dijital menü de istiyorsanız</b>Bu standa menü eklenmez. <a href="../restoran/">Restoran sistemi</a>, <a href="../feedback/">Premium Feedback</a> ya da <a href="../masa-erisim-karti/">Masa Erişim Kartı</a> size uyar.',
        'Standda neler var?')


def yorum(tl, degisiklik):
    return _ciz([
        ('oz-yorum', 'Google yorum standı', 'Tek işi vardır: müşteriyi yorum ekranınıza götürmek.', None, [
            _GOOGLE, ('Yalnız QR ya da QR + NFC', 'NFC’li modelde telefonu yaklaştırmak da yeter.'), _UYGULAMASIZ]),
        ('oz-uclu', '3 bağlantılı stand', 'Üç bağlantıyı ve soldan sağa sırasını siz seçersiniz.', None, [
            ('Seçtiğiniz üç bağlantı', 'Instagram, Google yorumu, WhatsApp, web sitesi, Tripadvisor ve başkaları.'), _IBAN, ('Kendi menünüz', 'Hazır menü adresinizi ücretsiz bağlarız.'),
            ('Sonradan değişiklik', f'WhatsApp ve IBAN değişebilir: ilk 12 ayda 1 kez ücretsiz, sonra {tl(degisiklik)}.')]),
        ('oz-wifi', 'Kasa Wi-Fi standı', 'Misafire interneti şifre söylemeden verirsiniz.', None, [
            ('Şifre sorulmaz', 'Misafir QR kodu okutur, telefonu ağa bağlanır.'), ('Ağ bilgisi standdadır', 'Ağ adı ya da şifre değişirse stand yeniden basılır.')]),
        ('oz-hepsi', 'Bütün standlarda', 'Hangisini seçerseniz seçin bunlar değişmez.', None, [
            ('Tek ödeme', 'Yıllık ücret, üyelik ve panel yoktur.'), ('İşletmenize özel tasarım', 'Standınız işletmeniz için tasarlanıp 3D basılır.'), ('2 ücretsiz düzeltme', 'Tasarımı baskıdan önce görürsünüz.')])],
        'Dört standın yaptığı işler tek yerde.',
        '<b>Açılışları görmek, bağlantıları sonradan değiştirmek isterseniz</b>Panelli <a href="../hizli-baglanti/#ozellikler">Hızlı Bağlantı Standı’nın bütün özelliklerine</a> bakın.',
        'Hangi standda ne var?')
