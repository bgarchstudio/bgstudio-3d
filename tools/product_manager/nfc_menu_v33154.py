"""v3.3.154 — Dijital Menü tanıtımı (dokununca telefondaki ekran değişir) ve panelde görülenlerin örnek kutuları.

Maddeler NFC sisteminde çalışan özelliklerdir (15-premium-menu-page.js, 25-menu-assistant.js, 26-daily-prices.js,
redesign/mods). Telefondaki yemekler ve paneldeki sayılar örnektir, sayfada da böyle yazar; gerçek işletme verisi konmaz.
Ekran değişimini assets/js/nfc-hub.js yapar (data-dm, data-dm-dil, data-dm-ek). JS kapalıyken bütün metinler açık durur.
"""
import nfc_v33152 as NX

G = '../../assets/images/nfc/menu/'
YEMEK = ('levrek', 'kofte', 'salata', 'sutlac')
# kod: (dilin kendi adı, menü sözcüğü, dört yemek, dört bilgi satırı)
DIL = {
    'tr': ('Türkçe', 'Menü', ('Levrek ızgara', 'Izgara köfte', 'Çoban salata', 'Fırın sütlaç'), ('Alerjen: balık', 'Alerjen: gluten', 'Yaklaşık 180 kcal', 'Alerjen: süt')),
    'en': ('English', 'Menu', ('Grilled sea bass', 'Grilled meatballs', 'Shepherd’s salad', 'Baked rice pudding'), ('Allergen: fish', 'Allergen: gluten', 'Approx. 180 kcal', 'Allergen: milk')),
    'de': ('Deutsch', 'Speisekarte', ('Gegrillter Wolfsbarsch', 'Gegrillte Hackbällchen', 'Hirtensalat', 'Gebackener Milchreis'), ('Allergen: Fisch', 'Allergen: Gluten', 'Ca. 180 kcal', 'Allergen: Milch')),
    'fr': ('Français', 'Carte', ('Bar grillé', 'Boulettes grillées', 'Salade du berger', 'Riz au lait au four'), ('Allergène : poisson', 'Allergène : gluten', 'Env. 180 kcal', 'Allergène : lait')),
    'es': ('Español', 'Carta', ('Lubina a la parrilla', 'Albóndigas a la parrilla', 'Ensalada del pastor', 'Arroz con leche al horno'), ('Alérgeno: pescado', 'Alérgeno: gluten', 'Aprox. 180 kcal', 'Alérgeno: leche')),
    'it': ('Italiano', 'Menù', ('Branzino alla griglia', 'Polpette alla griglia', 'Insalata del pastore', 'Budino di riso al forno'), ('Allergene: pesce', 'Allergene: glutine', 'Circa 180 kcal', 'Allergene: latte')),
    'ru': ('Русский', 'Меню', ('Сибас на гриле', 'Котлеты на гриле', 'Пастуший салат', 'Запечённый рисовый пудинг'), ('Аллерген: рыба', 'Аллерген: глютен', 'Около 180 ккал', 'Аллерген: молоко')),
    'ar': ('العربية', 'القائمة', ('قاروص مشوي', 'كفتة مشوية', 'سلطة الراعي', 'أرز بالحليب في الفرن'), ('مسبب حساسية: سمك', 'مسبب حساسية: غلوتين', 'حوالي 180 سعرة', 'مسبب حساسية: حليب')),
    'ja': ('日本語', 'メニュー', ('スズキのグリル', 'キョフテのグリル', '羊飼いのサラダ', '焼きライスプディング'), ('アレルゲン：魚', 'アレルゲン：グルテン', '約180 kcal', 'アレルゲン：乳')),
    'zh': ('中文', '菜单', ('烤鲈鱼', '烤肉丸', '牧羊人沙拉', '烤米布丁'), ('过敏原：鱼', '过敏原：麸质', '约180千卡', '过敏原：奶')),
}
OZELLIK = [
    ('dil', 'Misafirinizin dilinde açılır', 'Tek menü; Türkçe, İngilizce ve 8 dile çevrilir. Yabancı dilde açan misafire yaklaşık döviz karşılığı da gösterilebilir. Bir dile dokunun.'),
    ('urun', 'Her ürünün bilgisi yanında', 'Görsel, içindekiler, 14 alerjen ve yaklaşık kalori aynı yerde. Misafir kendisine dokunan alerjenleri seçer, o ürünler menüden gizlenir.'),
    ('asistan', '“Ne yesem?” diyene yapay zekâ önerir', 'Misafir canının ne istediğini, bütçesini ve alerjisini yazar; asistan menünüzden ürün seçer. İsteyen işletmede açılır.'),
    ('cocuk', 'Ailece gelene hazır cevap', '“Çocuğa ne söylesek?” sorusunu artık menünüz de cevaplıyor. Misafir “2\u00a0yetişkin 1\u00a0çocuk geldik” yazar; asistan menünüzden çocuk için sade ve tanıdık bir tabak, büyükler için ayrı yemekler seçer. Çocuk için acılı, çiğ ve kafeinli ürünleri önermez. 10 dilde çalışır.'),
    ('indirim', 'Boş saatleriniz dolsun', 'Öğleden sonra masalar boş mu kalıyor? Gününü, saatini ve bölümünü seçin, oranı yazın. O saat gelince menüde eski fiyatın yanında indirimli fiyat görünür, süre bitince kendiliğinden eski hâline döner. Siz hiçbir şeye dokunmazsınız.'),
    ('yaninda', 'Yanında ne iyi gider, menü söyler', 'Seçtiğiniz ürünler birbirinin yanında önerilir. Şefin önerileri de ayrıca öne çıkar.'),
    ('wifi', 'Wi-Fi şifresini kimse sormaz', 'Ağ adı ve şifre menüde durur; misafir tek dokunuşla kopyalayıp bağlanır. Şifre yalnız masadan açılan menüde görünür.'),
    ('garson', 'Masadan garson çağırır, hesap ister', 'Bir dokunuş yeter. Talep masa adıyla telefonunuza bildirim olarak düşer. İsteyen işletmede açılır, ek ücreti yoktur.'),
    ('liste', 'Siparişini garsona gösterir', 'Beğendiklerini listeye ekler, adedini ve notunu yazar, tek ekranda garsona uzatır.'),
    ('konum', 'Arkadaşını tek bağlantıyla çağırır', 'Bağlantınızı açan kişi konumunuzu, yol tarifini ve çalışma saatlerini görür, WhatsApp’tan masa ayırtır.'),
    ('gunluk', 'Günün fiyatı her gün doğru', 'Balık gibi fiyatı değişen ürünlerin o günkü fiyatını panelden yazarsınız, menüde o görünür. Standa ve QR koda dokunmazsınız.'),
    ('kampanya', 'Kampanyanız gününde görünür, gününde kalkar', 'Kampanyanızı ya da canlı müzik gecenizi yazarsınız; başlangıç gününde menüde görünür, bitince kendiliğinden kalkar.'),
    ('begeni', 'En çok neyin beğenildiğini görürsünüz', 'Misafir beğendiği ürünü işaretler, favorilerine döner. Siz en çok beğenilenleri görürsünüz.'),
    ('gorunum', 'Menü işletmenizin renkleriyle açılır', 'Koyu ya da açık görünümü siz seçersiniz; isterseniz saate göre kendisi değişir.'),
]

# Maddenin altındaki küçük not
NOT = {'cocuk': 'Porsiyon, acı ve kılçık için misafiri garsona yönlendirir.',
       'indirim': 'Alkollü içkilere ve günlük fiyatlı ürünlere uygulanmaz.'}


def _img(ad, boy):
    return f'<img src="{G}{ad}-{boy}.webp" width="{boy}" height="{boy}" alt="" loading="lazy" decoding="async">'


_CUBUK = ''.join(f'<svg viewBox="0 0 24 24"><path d="{d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' for d in (
    'M7 3v7a2.5 2.5 0 0 0 5 0V3M9.500 3v18M17 21v-7h-2.500V7c0-2.500 1.200-4 2.500-4z', 'M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11z',
    'M4 10a12 12 0 0 1 16 0M7 13.500a7.500 7.500 0 0 1 10 0M10 17a3 3 0 0 1 4 0', 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4'))


def _ekranlar():
    ad = DIL['tr'][2]
    mini = lambda i, alt='': f'<li>{_img(YEMEK[i], 160)}<span><b>{ad[i]}</b><i>{alt or DIL["tr"][3][i]}</i></span></li>'
    diller = ''.join(
        f'<div data-dm-dilek="{k}" lang="{k}"{" dir=rtl" if k == "ar" else ""}{"" if k == "tr" else " hidden"}><p class="dm-bas"><b>{menu}</b><em>{k.upper()}</em></p><ul class="dm-liste">'
        + ''.join(f'<li>{_img(YEMEK[i], 160)}<span><b>{y[i]}</b><i>{b[i]}</i></span></li>' for i in range(4)) + '</ul></div>' for k, (_, menu, y, b) in DIL.items())
    ekran = {
        'dil': diller,
        'urun': f'<div class="dm-foto">{_img("levrek", 640)}</div><p class="dm-ad">{ad[0]}</p><p class="dm-ek">Levrek, zeytinyağı, limon, roka</p><p class="dm-etiket"><span>Balık</span><span>Yaklaşık 420 kcal</span></p><p class="dm-kucuk">Gizlediğiniz alerjenler</p><p class="dm-etiket is-secim"><span>Süt</span><span>Yumurta</span><span>Susam</span></p>',
        'asistan': f'<p class="dm-bas"><b>Ne yesem?</b></p><p class="dm-balon is-ben">Balık yemiyorum, hafif bir şey olsun.</p><p class="dm-balon">Çoban salata hafif kalır. Doyurucu olsun derseniz yanına köfte ekleyin.</p><ul class="dm-liste">{mini(2)}{mini(1)}</ul>',
        'cocuk': '<p class="dm-bas"><b>Ne yesem?</b></p><p class="dm-balon is-ben">2 yetişkin 1\u00a0çocuk geldik</p><ul class="dm-liste is-adet">'
                 + f'<li>{_img("tavuk", 160)}<span><b>Tavuk Izgara</b><i class="dm-cocuk">Çocuk için</i></span></li><li>{_img("levrek", 160)}<span><b>Levrek</b><i>Izgara, roka ile</i></span></li><li>{_img("kofte", 160)}<span><b>Köfte Izgara</b><i>Közlenmiş biberle</i></span></li></ul>'
                 + '<p class="dm-not">Çocuğun porsiyonunu, acısını ve kılçığını garsona sorun.</p>',
        'indirim': '<p class="dm-bas"><b>Menü</b></p><div class="dm-indirim"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.200 2"/></svg><p><b>%20 indirim</b><span>Kahveler, Tatlılar</span></p><p><b>Şimdi</b><span>16.00–18.00</span></p></div>'
                   + f'<ul class="dm-liste"><li>{_img("latte", 160)}<span><b>Latte</b><i class="dm-fiyat"><s>180 TL</s> <b>144 TL</b></i></span></li><li>{_img("sutlac", 160)}<span><b>{ad[3]}</b><i class="dm-fiyat"><s>200 TL</s> <b>160 TL</b></i></span></li></ul>',
        'yaninda': f'<div class="dm-foto is-alcak">{_img("levrek", 640)}</div><p class="dm-ad">{ad[0]}</p><p class="dm-kucuk">Bununla iyi gider</p><ul class="dm-liste">{mini(2, "Yanına")}{mini(3, "Üstüne")}</ul>',
        'wifi': '<p class="dm-bas"><b>Misafir Wi-Fi</b></p><p class="dm-dalga"><svg viewBox="0 0 48 48"><path d="M6 19a26 26 0 0 1 36 0M12.500 26a17 17 0 0 1 23 0M19 33a8 8 0 0 1 10 0" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round"/><circle cx="24" cy="39" r="2.600" fill="currentColor"/></svg></p><p class="dm-satir"><i>Ağ</i><b>Restoran Misafir</b></p><p class="dm-satir"><i>Şifre</i><b>hosgeldiniz</b></p><p class="dm-dugme">Şifreyi kopyala</p>',
        'liste': f'<p class="dm-bas"><b>Listem</b></p><ul class="dm-liste is-adet"><li>{_img("levrek", 160)}<span><b>{ad[0]}</b><i>Az tuzlu</i></span><em>1</em></li><li>{_img("salata", 160)}<span><b>{ad[2]}</b><i>Soğansız</i></span><em>2</em></li><li>{_img("sutlac", 160)}<span><b>{ad[3]}</b><i>Sonra gelsin</i></span><em>2</em></li></ul><p class="dm-dugme">Garsona göster</p>',
        'garson': '<p class="dm-bas"><b>Bahçe 4</b></p><p class="dm-ek">Size nasıl yardımcı olalım?</p><p class="dm-dugme">Garson çağır</p><p class="dm-dugme is-acik">Hesap iste</p><p class="dm-kucuk">İşletmenin telefonuna düşen bildirim</p><p class="dm-balon"><b>Bahçe 4</b><br>Hesap istiyor</p>',
        'kampanya': f'<div class="dm-foto is-alcak">{_img("levrek", 640)}</div><p class="dm-ad">Canlı müzik gecesi</p><p class="dm-ek">Cuma akşamı bahçede. Levrek ızgaranın yanında salata ikram.</p><p class="dm-satir"><i>Başlangıç</i><b>Cuma 19.00</b></p><p class="dm-satir"><i>Bitiş</i><b>Cuma 23.30</b></p>',
        'begeni': f'<p class="dm-bas"><b>Favorilerim</b></p><ul class="dm-liste is-adet">' + ''.join(f'<li>{_img(YEMEK[i], 160)}<span><b>{ad[i]}</b><i>{DIL["tr"][3][i]}</i></span><em class="is-kalp"><svg viewBox="0 0 24 24"><path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11z" fill="currentColor"/></svg></em></li>' for i in (0, 3, 1)) + '</ul>',
        'gorunum': f'<div class="dm-koyu"><p class="dm-bas"><b>Menü</b></p><ul class="dm-liste">{"".join(mini(i) for i in range(4))}</ul></div>',
        'konum': '<div class="dm-harita"><svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice"><path fill="#e6e1d8" d="M0 0h200v150H0z"/><path fill="#cfdccb" d="M0 0h62v48H0zM138 96h62v54h-62z"/><path d="M-5 62 78 54l126 22M70-5l18 160M150-5l-14 160M-5 116l98-6 112 4" fill="none" stroke="#fff" stroke-width="9"/><path d="M100 88c-13-15-19-23-19-32a19 19 0 0 1 38 0c0 9-6 17-19 32z" fill="#8a4e0e"/><circle cx="100" cy="56" r="7" fill="#fff"/></svg></div><p class="dm-ad">Restoranınız</p><p class="dm-ek"><u></u>Şu an açık, kapanış 23.30</p><p class="dm-dugme">Yol tarifi</p><p class="dm-dugme is-acik">WhatsApp’tan masa ayırt</p>',
        'gunluk': f'<div class="dm-foto is-alcak">{_img("levrek", 640)}</div><p class="dm-ad">{ad[0]}</p><p class="dm-satir"><i>Dün</i><b>620 TL</b></p><p class="dm-satir is-bugun"><i>Bugünün fiyatı</i><b>650 TL</b></p><p class="dm-ek">Fiyatı sabah panelden siz yazdınız.</p>',
    }
    return ''.join(f'<div class="dm-ek-kap" data-dm-ek="{k}"{"" if k == "dil" else " hidden"}>{ekran[k]}</div>' for k, _, _ in OZELLIK)


def dijital_menu():
    dil = ''.join(f'<button type="button" data-dm-dil="{k}" lang="{k}" aria-pressed="{"true" if k == "tr" else "false"}"><bdi>{v[0]}</bdi></button>' for k, v in DIL.items())
    satir = ''.join(
        f'<li data-dm="{k}"{" class=is-acik" if k == "dil" else ""}><h3><button type="button" aria-expanded="{"true" if k == "dil" else "false"}" aria-controls="dm-{k}">{a}</button></h3>'
        f'<div class="nx-dm-metin" id="dm-{k}"><p>{t}</p>{f"""<p class="nx-dm-not">{NOT[k]}</p>""" if k in NOT else ""}{f"""<div class="nx-dm-dil" role="group" aria-label="Menünün dili">{dil}</div>""" if k == "dil" else ""}</div></li>' for k, a, t in OZELLIK)
    return (f'<section class="nx-dm" id="dijital-menu" data-nx-menu><div class="shell nx-dm-ic"><div><h2>Tek dijital menü, misafirinizin dilinde.</h2><ul class="nx-dm-liste">{satir}</ul></div>'
            f'<div class="nx-dm-sahne" aria-hidden="true"><div class="nx-dm-telefon"><div class="nx-dm-ekran">{_ekranlar()}<div class="dm-cubuk">{_CUBUK}</div></div></div><p>Ekranlar örnektir.</p></div></div></section>')


def menu_yonetimi():
    """Restoran sayfası: işletmenin menüsünü panelden kendisinin yönetmesi."""
    m = [('Ürün, fiyat ve sıra sizde', 'Ürün ekleyin, fiyat değiştirin, sırayı sürükleyin. Biten ürüne “Tükendi” deyin ya da menüden gizleyin.'),
         ('Toplu fiyat değişir', 'Bütün menüye ya da bir kategoriye yüzdeyle zam yapın; kaydetmeden önce yeni fiyatları görün.'),
         ('Önce taslak, sonra yayın', 'Değişiklik siz Yayınla demeden misafire görünmez. Bekleyen değişiklik varsa panel söyler.'),
         ('Eskisine dönmek tek dokunuş', 'Son 5 yayın saklanır, istediğinize geri dönersiniz.'),
         ('Menü sağlığı', 'Eksik görseli, çeviriyi, alerjeni ve fiyatı panel size gösterir.')]
    return (f'<section class="nx-ne" id="menu-yonetimi"><div class="shell nx-ne-ic"><div><h2>Menünüzü panelden siz yönetirsiniz.</h2><p>İstediğiniz kadar değiştirirsiniz, bizi beklemeniz gerekmez. Standa ve QR koda dokunmazsınız.</p></div>'
            f'<ul>{"".join(f"<li><h3>{a}</h3><p>{t}</p></li>" for a, t in m)}</ul></div></section>')


PANEL_EK = [('Haftalık rapor', 'Her hafta okutma, yorum ve öne çıkanlar tek raporda.'),
            ('Düşük puan uyarısı', 'Değerlendirme ekranında düşük puan gelirse hemen haberiniz olur.'),
            ('Öneri Merkezi', 'Panel, sayılara bakıp ne yapabileceğinizi kısa cümlelerle söyler.'),
            ('Telefona kurulur', 'Panel telefona uygulama gibi eklenir, bildirim gönderir.')]


# ---------------------------------------------------------------- Panelde görülenler
def _cubuk(satir):
    enb = max(v for _, v in satir)
    return '<ul class="nx-pb-cubuk">' + ''.join(f'<li><span>{a}</span><b>{v}</b><i style="--w:{v / enb:.3f}"></i></li>' for a, v in satir) + '</ul>'


def _saatler():
    v = [14, 31, 38, 22, 12, 10, 18, 44, 72, 81, 53, 24]
    k = ''.join(f'<i{" class=is-zirve" if x == max(v) else ""} style="--h:{x / max(v):.3f}"></i>' for x in v)
    return f'<div class="nx-pb-saat" role="img" aria-label="Örnek: okutmalar saat 21.00’de en yüksek">{k}</div><p class="nx-pb-eksen is-saat"><span>12.00</span><b>21.00</b></p>'


def _cizgi():
    return ('<svg class="nx-pb-cizgi" viewBox="0 0 320 120" role="img" aria-label="Örnek: Google yorum sayısı dört ayda artıyor"><path d="M0 119h320" stroke="rgba(255,255,255,.18)"/><path d="M2 104C40 98 62 92 88 80s54-20 84-32 44-12 72-22 46-12 66-16V119H2z" fill="#e9b679" opacity=".16"/>'
            '<path d="M2 104C40 98 62 92 88 80s54-20 84-32 44-12 72-22 46-12 66-16" fill="none" stroke="#e9b679" stroke-width="2.500" stroke-linecap="round"/><circle cx="310" cy="10" r="5" fill="#e9b679" stroke="#2a2019" stroke-width="2"/></svg><p class="nx-pb-eksen"><span>Eylül</span><span>Aralık</span></p>')


def _sorulanlar():
    """Panelde asistana sorulan konular. Sayılar örnektir; kişi değil, kaç kez sorulduğu yazılır."""
    satir = [('Glutensiz', 14, 'Menünüzde uygun 9 yemek var'), ('Pizza', 6, '6 kez öneri bulunamadı')]
    return ('<div class="nx-pb-soru"><p>Örnek ekran</p><ul class="nx-pb-cubuk">' + ''.join(f'<li><span>{a}</span><b>{n} kez</b><i style="--w:{n / 14:.3f}"></i><small>{t}</small></li>' for a, n, t in satir) + '</ul></div>')


def panel(tur):
    """tur: 'restoran' ya da 'feedback'. Hepsi işletme panelinde bulunan görünümlerdir, sayılar örnektir."""
    saat = ('is-genis', 'En yoğun saatiniz', 'Personeli ve servisi buna göre planlarsınız.', _saatler())
    yorum = ('', 'Google yorumlarınız nasıl artıyor', 'Puanınız ve yorum sayınız takip edilir, yeni yorum gelince haber alırsınız.', _cizgi())
    if tur == 'restoran':
        kutu = [saat, ('', 'Menüde en çok bakılanlar', 'Neyi öne çıkaracağınızı tahminle değil, bakılma sayısıyla seçersiniz.', _cubuk([('Levrek ızgara', 96), ('Izgara köfte', 71), ('Fırın sütlaç', 48)])),
                ('', 'Hangi masa kaç kez okutuldu', 'Masaları bahçe, teras, salon diye ayırır; her birinin menüyü mü yorumu mu açtığını görürsünüz.', _cubuk([('Bahçe 4', 38), ('Teras 2', 29), ('Salon 7', 17)])),
                ('', 'Web sitenize nereden geldiler', 'Masadaki okutmalardan ayrı sayılır.', _cubuk([('Instagram', 64), ('Google', 41), ('WhatsApp', 15)])), yorum]
        alt = 'Her okutma, menüde bakılan her ürün ve web sitenizin her ziyareti sayılır. Panel bunları işinize yarayacak bir cevaba çevirir.'
    else:
        kutu = [saat, ('', 'Google mı, Instagram mı', 'Müşterinin standdan neyi açtığını görürsünüz.', _cubuk([('Google yorumu', 84), ('Instagram', 27)])),
                ('', 'Hangi stand kaç kez okutuldu', 'Az okutulan standı fark eder, yerini değiştirirsiniz.', _cubuk([('Stand 2', 41), ('Stand 5', 33), ('Stand 1', 12)])),
                ('', 'Değerlendirme yanıtları', 'Değerlendirme ekranını seçtiyseniz puanlar ve yazılan görüşler burada durur.', _cubuk([('5 yıldız', 58), ('4 yıldız', 16), ('3 yıldız', 4)])), yorum]
        alt = 'Her okutma sayılır. Hangi standın çalıştığını, neyin açıldığını ve yorumlarınızın nasıl arttığını panelde görürsünüz.'
    soru = ('' if tur != 'restoran' else '<li class="is-tam"><div><h3>Misafirinizin aklından geçeni görün</h3><p>Misafirler asistana en çok ne soruyor, panelinizin Menü sekmesinde görün. Glutensiz kaç kez soruldu, menünüzde kaç uygun yemek var, hangi istek karşılıksız kaldı? Menünüze ne ekleyeceğinize tahminle değil, sorulanlara bakarak karar verin. En çok sorulanlar haftalık raporunuza da gelir.</p>'
            f'<p class="nx-pb-not">Yazışmalar ve kimin sorduğu kaydedilmez, yalnız konular sayılır.</p></div>{_sorulanlar()}</li>')
    ic = soru + ''.join(f'<li class="{s}"><h3>{a}</h3><p>{t}</p><div class="nx-pb-veri">{v}</div></li>' if s else f'<li><h3>{a}</h3><p>{t}</p><div class="nx-pb-veri">{v}</div></li>' for s, a, t, v in kutu)
    mesaj = NX.quote('Merhaba BG Studio 3D, NFC işletme panelini görmek istiyorum.')
    return (f'<section class="nx-panel nx-pb" id="yazilim"><div class="shell"><div class="nx-pb-bas"><h2>Misafir okutur, siz panelden görürsünüz.</h2><p>{alt}</p></div><ul class="nx-pb-izgara">{ic}</ul><dl class="nx-pb-ek">{"".join(f"<div><dt>{a}</dt><dd>{t}</dd></div>" for a, t in PANEL_EK)}</dl>'
            f'<div class="nx-pb-son"><a class="nx-btn nx-btn-acik" href="{NX.WA}{mesaj}" target="_blank" rel="noopener">Paneli görmek için yazın</a><p>Kutulardaki sayılar örnektir.</p></div></div></section>')
