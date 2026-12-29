"""v3.3.178 ortak tasarım dili: üretilen sayfaların gövdesini tek düzene çevirir. Stil: styles.css sonundaki "ORTAK DİL" bölümü.
Sipariş, form, 3B ve NFC bağlantıları ile panelden gelen veriler aynı kalır. Bir parça bulunamazsa hangi sayfada olduğunu söyleyip durur."""
import html
import re


def bol(t, bas, son):
    """[bas, son) aralığını döndürür; bulunamazsa hata verip durur."""
    i = t.index(bas); return i, t.index(son, i)


def cikar(t, bas, son):
    i, j = bol(t, bas, son); return t[:i] + t[j:], t[i:j]


def ana(t):
    i = t.index('<main'); i = t.index('>', i) + 1; j = t.index('</main>'); return t[:i], t[i:j], t[j:]


def temiz(g):
    """Başlık üstü küçük etiketler ve bağlantı okları."""
    g = re.sub(r'<p class="eyebrow">.*?</p>', '', g, flags=re.S)
    g = re.sub(r'\s*<span[^>]*aria-hidden="true"[^>]*>\s*[↗→]\s*</span>', '', g)
    return re.sub(r'\s*↗(?=\s*<)', '', g)


KUCUK = None      # build.py verir: (yol, en) -> küçük kopyanın yolu ya da ''


def foto(p, src, alt='', etiket='', w=1600, h=1100, ek='loading="lazy" decoding="async"', olcu='(max-width:900px) 92vw, 46vw'):
    e = ''.join(f'<span class="y-etiket{" is-sag" if i else ""}">{x}</span>' for i, x in enumerate(etiket.split('|')) if x)      # "sol|sağ": aynı karede iki parça yan yanaysa her birinin adı kendi köşesinde
    s = [(KUCUK(src, x), x) for x in (640, 1200) if x < w] if KUCUK else []; s = ', '.join(f'{p}{y} {x}w' for y, x in s if y)
    s = f' srcset="{s}, {p}{src} {w}w" sizes="{olcu}"' if s else ''
    return f'<span class="y-foto"><img src="{p}{src}" alt="{alt}" width="{w}" height="{h}"{s} {ek}>{e}</span>'


Y = 'assets/images/yenileme/'
ADIM = [('Parçayı görürüz', 'Kırık parça, fotoğraf, eskiz ya da ölçü yeterli.', 'Yıpranmış orijinal testere parçası'),
        ('Çizeriz', 'Ölçüleri alır, basılabilir 3B modelini hazırlarız.', 'Aynı parçanın ölçülü çizimi'),
        ('Uyumunu deneriz', 'Gereken işlerde deneme baskısını eskisiyle karşılaştırırız.', 'Sol yarısı eski, sağ yarısı yeni parça'),
        ('Basarız', 'Malzeme ve renk netleşince katman katman üretiriz.', 'Yarısına kadar basılmış parça'),
        ('Teslim ederiz', 'Kuşadası’nda elden, Türkiye’nin her yerine kargoyla.', 'Bitmiş beyaz parça ve dişlisi')]


def adimlar(p):
    return '<ol class="y-adim">' + ''.join(f'<li>{foto(p, f"{Y}adim-{i}.webp", a, w=1000, h=1000, olcu='(max-width:1100px) 66vw, 20vw')}<h3>{b}</h3><p>{m}</p></li>' for i, (b, m, a) in enumerate(ADIM, 1)) + '</ol>'


def mimarlik(p):
    """Ana sayfa ve Hakkımızda: BG Studio'nun mimarlık kolu. Görseller o sitenin kendi projelerinden (mimarlık sitesi buraya çerçeveyle yüklenmez: 13 MB ve kendi çerez uyarısı geliyordu)."""
    ok = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    return f'''<div class="y-mim"><div class="y-mim-yazi"><h2>BG Studio <em>Architecture</em></h2><p>BG Studio’nun mimarlık kolu. Kuşadası’nda konut, villa, iç mekân ve ticari projelerde tasarımdan 3D görselleştirmeye.</p>
<ul aria-label="Mimarlık hizmetleri"><li>Mimari tasarım</li><li>Uygulama projesi</li><li>İç mekân</li><li>3D görselleştirme</li></ul>
<a class="y-mim-dug" href="https://bgstudio.com.tr" rel="noopener" target="_blank">bgstudio.com.tr{ok}<span class="sr-only"> (yeni sekmede açılır)</span></a></div>
<div class="y-mim-foto"><img src="{p}{Y}mimarlik-villa.webp" alt="Deniz manzaralı, havuzlu villa: mimari görselleştirme" width="900" height="1125" loading="lazy" decoding="async"><img src="{p}{Y}mimarlik-ic-mekan.webp" alt="Marina manzaralı salon ve mutfak: iç mekân görselleştirmesi" width="900" height="1125" loading="lazy" decoding="async"></div></div>'''


def ana_sayfa(t):
    u, g, a = ana(t)
    i, j = bol(g, '<section class="hdene', '<section class="pline'); bas, arac = g[:i], g[i:j]
    i, j = bol(g, '<div class="home-client-marquee-v3199r1"', '<section class="home-reviews'); serit = g[i:g.rindex('</section>', i, j)]
    i, j = bol(g, '<ul class="home-clients-facts-v33111"', '</ul>'); sayi = re.findall(r'<li><strong>(\d+)</strong> ([^<]+)</li>', g[i:j])
    i, j = bol(g, '<section class="home-reviews', '<section class="home-why'); yer = temiz(g[i:j])
    mimar = mimarlik('')
    m = re.search(r'<a href="hediye-bulucu/"><span[^>]*>.*?</span>', arac, re.S); assert m
    arac = arac.replace(m[0], f'<a href="hediye-bulucu/"><span aria-hidden="true" class="hdene-pics is-tek"><img src="{Y}hediye-kutusu.webp" alt="" width="1600" height="1366" loading="lazy" decoding="async"></span>', 1)
    m = re.search(r'<span[^>]*class="hdene-pics is-scale"[^>]*>.*?</span>', arac, re.S); assert m
    arac = arac.replace(m[0], f'<span aria-hidden="true" class="hdene-pics is-tek"><img src="{Y}mimari-maket.webp" alt="" width="1600" height="1280" loading="lazy" decoding="async"></span>', 1)
    m = re.search(r'(<div[^>]*class="hdene-qr"[^>]*><div>)(<b>.*?</b><span>.*?</span>)(<img[^>]*>)</div>', arac, re.S); assert m
    yildiz = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 3 6.6 7 .7-5.3 4.8 1.5 7L12 17.6 5.8 21l1.5-7L2 9.3l7-.7z"/></svg>'
    arac = arac.replace(m[0], f'{m[1]}<p class="hdene-kart-ust">{m[2]}</p>{m[3]}<p class="hdene-kart-alt"><i>{yildiz * 5}</i><span>QR’ı telefon kamerasıyla okut</span></p></div>', 1)
    yer = yer.replace('home-reviews-v3328 home-gplace-v3350 bg-section-compact', 'home-gplace-v3350 y y-yer').replace("Kuşadası'ndayız. Müşterilerimiz bizi Google'da anlatıyor.", 'Kuşadası’ndayız. Bizi müşterilerimizden dinleyin.')
    say = ''.join(f'<li><strong>{n}</strong> {m}</li>' for n, m in sayi if 'kişisel' not in m)
    yeni = f'''
<section class="y y-isletmeler is-beyaz" aria-labelledby="y-isletme-bas"><div class="shell y-bas"><h2 id="y-isletme-bas">BG Studio ile çalışan işletmeler</h2><ul class="y-sayi">{say}</ul></div>
{serit}</section>
<section class="y" id="sahadan-isler" aria-labelledby="y-is-bas"><div class="shell"><div class="y-bas"><h2 id="y-is-bas">Teslim ettiğimiz işlerden.</h2><a class="y-bag" href="projeler/">Bütün projeler</a></div>
<div class="y-isler is-ana">
<a class="y-is" href="projeler/yusuf-sef/">{foto('', Y + 'yusuf-sef.webp', 'Yusuf Şef Restaurant için hazırlanan siyah masa standı', 'Yusuf Şef Restaurant', 1600, 1067)}<h3>15 masaya logolu NFC ve QR standı</h3></a>
<a class="y-is" href="projeler/prototip-el-testeresi-bicak-kilavuz-parcasi/">{foto('', Y + 'testere-ikili.webp', 'Yıpranmış testere parçası ve 3D baskıyla üretilen yenisi', 'Eski parça|Bastığımız parça')}<h3>Bulunamayan testere parçasının yenisi</h3></a>
<a class="y-is" href="projeler/kabalci-hukuk-burosu/">{foto('', 'assets/images/references/kabalci-hukuk-burosu.webp', 'Kabalcı Hukuk Bürosu logolu anahtarlıklar', 'Kabalcı Hukuk Bürosu', 1600, 900)}<h3>30 adet logolu anahtarlık</h3></a>
</div></div></section>
<section class="y is-gri" aria-labelledby="home-process-title"><div class="shell"><div class="y-bas"><h2 id="home-process-title">Kırık parçadan yenisine beş adım.</h2><a class="y-dug" href="teklif/?tur=prototip">Parçan için teklif al</a></div>{adimlar('')}</div></section>
<section class="y" aria-labelledby="home-business-title"><div class="shell y-iki"><a class="y-foto" href="nfc-qr/hizli-baglanti/"><img src="{Y}koala-stand.webp" alt="Koala Petshop’un Hızlı Bağlantı Standı, güncel tasarım: üç NFC noktası ve üç QR kod aynı gövdede" width="1600" height="1067" loading="lazy" decoding="async"><span class="y-etiket">Koala Petshop</span></a>
<div><h2 id="home-business-title">İşletmeniz için masada çalışan stand.</h2><p>Misafiriniz telefonunu yaklaştırır ya da QR kodu okutur; menünüz, Google yorumunuz veya Instagram sayfanız açılır. Kaç kişinin okuttuğunu panelden görürsünüz.</p>
<ul class="y-satir"><li><span>3 bağlantılı stand</span><strong>3.900 TL</strong></li><li><span>10 masalık restoran paketi</span><strong>28.900 TL</strong></li></ul><div class="y-dugler"><a class="y-dug" href="nfc-qr/">NFC ve QR sistemlerini gör</a></div></div></div></section>
<section class="y is-bitisik" aria-labelledby="home-why-title"><div class="shell y-iki is-ters"><a class="y-foto" href="projeler/kusadasi-asansor/"><img src="assets/images/references/kusadasi-asansor.webp" alt="Kuşadası Asansör logolu mavi beyaz anahtarlıklar, iki katlı döner standda" width="1600" height="900" loading="lazy" decoding="async"><span class="y-etiket">Kuşadası Asansör</span></a>
<div><h2 id="home-why-title">Bir adet de basarız, yüz adet de.</h2><p>Çizim, deneme, baskı ve teslim tek stüdyoda, Kuşadası’nda yapılır.</p>
<ul class="y-satir is-sol"><li><strong>1 adet</strong><span>Elektrikli el testeresi parçası</span></li><li><strong>20 adet</strong><span>Isı kontrol cihazı kılıfı</span></li><li><strong>100 adet</strong><span>Logolu kurumsal anahtarlık</span></li></ul></div></div></section>
{arac}
{yer}
<section class="y y-mimar"><div class="shell">{mimar}</div></section>
'''
    return u + bas + yeni + a


def urun(name, lead, foto, kucukler, model, durum, kademeler, kademe_alani, secenek, secenek_dugme, renkler, fiyat, eski, indirim, fiyat_yazi, taban, ozet, not_ornek, ozellik, teknik, uretim, kisisel, sss, benzer, benzer_sayi, yorumlar):
    """Ürün sayfasının gövdesi. Bütün parçalar panelden gelir; olmayan parça (renk, set, seçenek, 3B model) yerini boş bırakmaz."""
    p = '../../'
    satir, listeler = teknik
    ozellik += ''.join(f'<li>{html.escape(a)}: {html.escape(d)}</li>' for a, d in satir)
    genel = '3D baskı ürünlerde katman dokusu üretim yönteminin doğal bir parçasıdır.'
    uretim = genel if uretim.startswith(genel) else uretim
    liste = ''.join(f'<div><h2>{b}</h2><ul>{"".join(f"<li>{html.escape(x)}</li>" for x in m)}</ul></div>' for b, m in listeler)
    baska = f'<p>Farklı bir isim, renk ya da ölçü mü lazım? <a class="y-bag" href="{p}ozel-uretim/">Kişiye özel üretim</a></p>' if kisisel else f'<p>Elinde benzer bir parça mı var? <a class="y-bag" href="{p}prototip-parca/">Parça üretimi</a></p>'
    kade = f'<div class="y-alan"><b>Kaç tane?</b><div class="set-pricing-grid">{"".join(kademeler)}</div></div>' if len(kademeler) > 1 else ''
    sec = f'<div class="y-alan"><b>{"Renk" if "renk-iki" in secenek_dugme else "Seçenek"}</b><div aria-label="{"Renk" if "renk-iki" in secenek_dugme else "Ürün seçeneği"}" class="order-option-chips" data-order-option-chips="" role="group">{secenek_dugme}</div></div>' if secenek_dugme else ''
    renk = f'<div class="order-color-section"><div class="order-color-slots" data-order-color-slots></div></div>{renkler}' if renkler else ''
    paket = kademe_alani.replace('<label class="order-field">', '<label class="order-field" data-y-paket>').replace('<select ', '<select tabindex="-1" ')
    if benzer_sayi < 4:
        benzer += f'<a class="y-kart" href="{p}isimli-kalemlik/"><span class="y-foto"><img src="{p}assets/images/feed/isimli-kalemlik.jpg" alt="İsimli kalemlik" width="1000" height="760" loading="lazy" decoding="async"></span><strong>İsimli Kalemlik</strong><span class="y-fiyat">Yazıyı ve rengi sen seçersin</span></a>'
    return f'''<section class="y-urun product-detail"><div class="shell"><div class="breadcrumb"><a href="{p}">Ana Sayfa</a><span>/</span><a href="../">Ürünler</a><span>/</span><span>{name}</span></div><div class="product-detail-grid"><div class="y-sol"><div class="product-gallery"><div aria-label="Seçili ürün görselini büyüt" class="gallery-stage zoomable-media" data-gallery-stage="" role="button" tabindex="0">{foto}</div>{model + kucukler if "data-cevir" in model else kucukler + model}</div>
<div class="y-bilgi"><div><h2>Özellikler</h2><ul>{ozellik}</ul></div><div><h2>Nasıl ilerler?</h2><p>Seçimini WhatsApp’tan gönderirsin, süreyi ve kargoyu yazışıp netleştiririz. Ürün atölyede basılır, kontrol edilir ve teslim edilir.</p><p>{uretim}</p>{baska}</div>{liste}</div></div>
<div class="product-info"><h1>{name}</h1><p class="product-lead">{lead}</p>{durum}
<div class="order-configurator" data-order-config="" data-product-name="{name}" data-product-price="{fiyat_yazi}" data-product-base-price-value="{taban}">{kade}{sec}{renk}
<div class="y-tekrar"><div class="order-controls">{secenek}{paket}<div class="order-field order-qty-field"><span>{"Kaç set?" if kade else "Adet"}</span><div class="qty-stepper"><button aria-label="Adedi azalt" data-qty-minus="" type="button">−</button><input aria-label="Adet" data-order-qty="" max="12" min="1" type="number" value="1"/><button aria-label="Adedi artır" data-qty-plus="" type="button">+</button></div></div></div><label class="order-field order-note-field"><span>Not (isteğe bağlı)</span><input data-order-note="" maxlength="160" placeholder="{not_ornek}" type="text"/></label></div>
<div class="y-ode"><div class="order-summary"><span>Seçim:</span><strong data-order-summary="">{ozet}</strong></div><div class="y-ode-sira"><span class="y-tutar">{eski}<strong data-product-price-display="">{fiyat}</strong>{indirim}</span><a class="primary-cta smart-order-whatsapp" data-order-whatsapp="" href="#" rel="noopener" target="_blank">WhatsApp’tan sipariş ver</a></div>
<p class="y-kucuk">Kuşadası’nda elden teslim, Türkiye’nin her yerine kargo. Mesajın hazır açılır, göndermeden önce görürsün.</p><button class="share-product" data-share-title="{name}" type="button">Ürün linkini paylaş</button></div></div></div></div></div></section>
{yorumlar}<section class="y"><div class="shell y-sss"><h2>Sipariş öncesi sorulanlar</h2><div>{sss}</div></div></section>
<section class="y is-bitisik"><div class="shell"><div class="y-bas"><h2>Bunlara da bak</h2><a class="y-bag" href="../">Bütün ürünler</a></div><div class="y-kart3">{benzer}</div></div></section>'''


def prototip(t, m, vurgu):
    u, g, a = ana(t); p = '../'
    ld = ''.join(re.findall(r'<script.*?</script>', g[:g.index('<section')], re.S)); faq = re.search(r'<div class="faq">(.*?)</div></section>', g, re.S)[1]
    kart = lambda s, gorsel, b, m, c='': f'<a class="y-is {c}" href="../projeler/{s}/">{gorsel}<h3>{b}</h3><p>{m}</p></a>'
    uclu = '<span class="y-uclu">' + foto(p, Y + 'mars-once.webp', 'Butonu eksik gidon kumandası', 'Buton kayıp', 1600, 1100) + foto(p, Y + 'mars-parca.webp', '3D baskıyla üretilen kırmızı marş butonu', 'Yeni parça') + foto(p, Y + 'mars-takili.webp', 'Yeni marş butonu yerine takılmış', 'Yerine takıldı', 1600, 1000) + '</span>'
    yeni = f'''{ld}<section class="y-giris"><div class="shell y-giris-ic"><div><h1>{vurgu(m['hero_title'])}</h1><p>{html.escape(m['hero_lead'])}</p><div class="y-dugler"><a class="y-dug" href="{html.escape(m['primary_url'])}">{html.escape(m['primary_label'])}</a><a class="y-dug2" href="{html.escape(m['secondary_url'])}">{html.escape(m['secondary_label'])}</a></div></div>
<div class="y-cift"><figure>{foto(p, Y + 'testere-eski.webp', 'Yıpranmış orijinal el testeresi parçası', 'Eski parça', 1200, 1200, 'fetchpriority="high" decoding="async"')}</figure><figure>{foto(p, Y + 'testere-yeni.webp', '3D baskıyla yeniden üretilen el testeresi parçası', 'Bastığımız parça', 1200, 1200, 'decoding="async"')}</figure></div></div></section>
<section class="y is-gri" aria-labelledby="y-adim-bas"><div class="shell"><div class="y-bas"><h2 id="y-adim-bas">Aynı parça, beş adım.</h2><p>Senin parçan da aynı yoldan geçer.</p></div>{adimlar(p)}</div></section>
<section class="y" id="isler" aria-labelledby="y-isler-bas"><div class="shell"><div class="y-bas"><h2 id="y-isler-bas">Yerine takılan parçalar.</h2></div><div class="y-isler">
{kart('prototip-cfmoto-450-sr-mars-butonu', uclu, 'Motosikletin kaybolan marş butonu', 'CFMOTO 450 SR’ın kaybolan butonu, orijinalinin biçimi ve bağlantı ayakları örnek alınarak çizildi ve basıldı.', 'is-genis')}
{kart('prototip-bot-sisirme-pompasi-ara-parcasi', foto(p, Y + 'valf.webp', 'İki eski bağlantı parçası ve yerine basılan tek parça', 'İki parça yerine tek parça'), 'Pompa ile şişme bot arasındaki adaptör', 'Arada eksik olan bağlantı parçası ölçüye göre çizilip çalışır hâlde basıldı.')}
{kart('prototip-cikolata-selalesi-spiral-aksami', foto(p, Y + 'spiral.webp', 'Çizilmiş eski spiral aksam ve 3D baskıyla üretilen yenisi', 'Eski parça|Bastığımız parça'), 'Çikolata şelalesinin spirali', 'Otelde kullanılan makinenin zor bulunan aksamı mevcut ölçülerine göre yeniden üretildi.')}
{kart('prototip-finnsauna-izmir', foto(p, Y + 'finnsauna.webp', 'Isı kontrol cihazı ve ona özel beyaz kılıf', '20 adet üretildi'), 'Isı kontrol cihazına özel kılıf', 'Finnsauna İzmir için cihazın ekranına ve düğmesine göre tasarlandı, PETG malzemeden basıldı.')}
{kart('prototip-burc-temali-dekoratif-tablo-uretimi', foto(p, Y + 'burc.webp', 'Koç, yengeç, akrep, yay ve terazi figürleri', 'Döküm için ana model'), 'Burç figürlerinin kalıp modelleri', 'Silikon kalıp alınacak figürler, ince kabartmaları korunarak basıldı.')}
</div></div></section>
<section class="y is-bitisik"><div class="shell"><div class="y-dosya"><div><h2>Dosyan hazırsa baskısını şimdi gör.</h2><p>STL, 3MF ya da OBJ dosyanı bırak; ölçüsünü, kaç gram malzeme gideceğini ve baskı süresini hesaplayalım. STEP ve PDF dosyalarını da teklif formuna ekleyebilirsin.</p></div><div class="y-dugler"><a class="y-dug" href="../teklif/?tur=prototip#stl-studyo">Dosyanı yükle</a></div></div></div></section>
<section class="y is-bitisik"><div class="shell"><div class="y-sss"><h2>Parça üretimi hakkında sorulanlar</h2><div>{faq}</div></div>
<nav class="y-yollar" aria-label="Diğer üretim sayfaları"><span>Başka bir iş için:</span><a class="y-bag" href="../ozel-uretim/">Kişiye özel üretim</a><a class="y-bag" href="../litofan-lamba/">Fotoğraflı gece lambası</a><a class="y-bag" href="../kisiye-ozel-3d-figur/">Fotoğraftan figür</a><a class="y-bag" href="../kurumsal/">Kurumsal üretim</a><a class="y-bag" href="../kusadasi-3d-baski/">Kuşadası 3D baskı</a></nav></div></section>'''
    return u + yeni + a


OZELLIK = [('Misafirin masada gördüğü', ['10 dilde görselli Dijital Menü', 'İçindekiler, 14 alerjen ve yaklaşık kalori', 'Alerjen filtresi', '“Ne yesem?” asistanı, çocuk için öneri', 'Şefin önerisi ve birlikte iyi gidenler', 'Garson çağır, hesap iste', 'Favoriler ve “Garsona göster” listesi', 'WhatsApp’tan rezervasyon, yol tarifi', 'Misafir Wi-Fi bilgisi']),
           ('Sizin paneliniz', ['Ürün, fiyat ve sıra değiştirme, “Tükendi” işareti', 'Bütün menüye tek seferde fiyat güncelleme', 'Saatli indirim ve kampanya duyurusu', 'Önce taslak, sonra yayın; son 5 yayına dönüş', 'Eksik görsel, çeviri ve fiyat uyarısı', 'Masa, yoğun saat ve kaynak raporları', 'Haftalık rapor ve Öneri Merkezi', 'Google yorum takibi, düşük puan uyarısı', 'Telefona uygulama gibi kurulur, anlık bildirim gönderir']),
           ('Stand ve hizmet', ['Stand başına 3 NFC ve 3 QR', 'Logo çizimi, kurulum ve ilk 12 ay', 'Pakete dahil web sitesi', 'İsteğe bağlı değerlendirme ekranı', 'Instagram, Google ve WhatsApp için kalıcı menü bağlantısı', 'Sınırsız ve ücretsiz bağlantı değişikliği', 'Yılda 2 menü düzenlemesi bizden', 'Yenileme sürdükçe uzaktan destek ve yeni özellikler'])]
STAND = [('google-yorum-standi', 'stand-google', None), ('google-yorum-nfc', 'stand-google-nfc', 'Üstünde QR kod, Google simgesi ve dokunma işareti olan beyaz stand'), ('wifi-standi', 'stand-wifi', None), ('uclu-whatsapp', 'stand-uclu', None), ('uclu-nfc-whatsapp', 'stand-uclu-nfc', 'Üç QR kodu ve üç dokunma işareti olan beyaz stand')]


def nfc(t):
    u, g, a = ana(t)
    assert 'menünüzü açar.</h1>' in g
    g = temiz(g.replace('menünüzü açar.</h1>', 'menünüzü <em>açar.</em></h1>', 1))
    for eski, yeni, alt in STAND:
        m = re.search(r'<img\b[^>]*yorum/' + eski + r'-640\.webp[^>]*>', g); assert m, eski
        et = alt or re.search(r'alt="([^"]*)"', m[0])[1]; h = 1200
        g = g.replace(m[0], f'<img src="../{Y}{yeni}.webp" alt="{et}" width="1600" height="{h}" loading="lazy" decoding="async">', 1)
    tik = re.search(r'<ul class="nx-tikli"><li>(<svg.*?</svg>)', g, re.S)[1]
    i = g.index('<div><h3>Üç pakette de var</h3>'); j = g.index('</ul></div>', i) + 11
    g = g[:i] + '<div class="y-oz"><h3>Üç pakette de var</h3><div class="y-oz-iz">' + ''.join(f'<div><h4>{b}</h4><ul class="nx-tikli">{"".join(f"<li>{tik}<span>{x}</span></li>" for x in m)}</ul></div>' for b, m in OZELLIK) + '</div></div>' + g[j:]
    return u + g + a


def teklif(t):
    u, g, a = ana(t)
    betik = g[slice(*bol(g, '<script>if(', '<section class="stl-studio"'))]; st = g[slice(*bol(g, '<section class="stl-studio"', '<section class="section-pad shell quote-center"'))]; form = g[slice(*bol(g, '<form class="quote-form', '</section><section class="quote-trust">'))]
    betik = betik.replace("k.querySelector('.eyebrow').outerHTML=", "k.insertAdjacentHTML('afterbegin',").replace("<b>Teklif</b></p>';", "<b>Teklif</b></p>');")
    assert betik.count("insertAdjacentHTML('afterbegin'") == 1 and "</b></p>');" in betik
    # Dosya önizlemesi formun içinde görünür; kendi alanları forma karışmasın diye form niteliğiyle ayrılır.
    st = temiz(st).replace('class="stl-studio"', 'class="stl-studio y-dosyaadim"').replace('Dosyanı bırak, baskısını önceden gör.</h2>', '3B dosyan var mı?</h2><p>Bırak; ölçüsünü, gramını ve baskı süresini hemen gör.</p>').replace(' required placeholder="Adınız Soyadınız"', ' aria-required="true" placeholder="Adınız Soyadınız"')
    st = re.sub(r'<(input|select)(?=[\s>])', r'<\1 form="stl-ayri"', st)
    k = form.index('<div class="quote-dynamic"'); form = form[:k] + st + form[k:]
    form = form.replace('Teklif için gereken bilgiler.', 'Birkaç bilgi'); form = re.sub(r'🔒\s*(?:</span>)?', lambda m: '</span>' if 'span' in m[0] else '', form)
    yeni = f'''<section class="y-teklif quote-center" aria-labelledby="quote-type-title"><div class="shell"><div class="y-teklif-bas" data-teklif-giris><h1 id="quote-type-title">Ne yaptırmak istiyorsun?</h1><p class="lead">Birini seç, birkaç bilgi yaz. Özet WhatsApp’ta açılır, göndermeden önce görürsün.</p></div>{betik}{temiz(form)}</div></section>'''
    return u + yeni + a


def genel(t):
    """Ayrıca çevrilmeyen sayfalar: başlık üstü etiketler, bağlantı okları ve sıra numarası rozetleri kalkar."""
    u, g, a = ana(t); parca = re.split(r'(<script\b.*?</script>)', g, flags=re.S)
    for i in range(0, len(parca), 2):
        x = temiz(parca[i]); x = re.sub(r'<span class="cap-no">\d+</span>', '', x); parca[i] = re.sub(r'(<article[^>]*>|<li>)\s*<(span|b)>0\d</\2>', r'\1', x)
    return u + ''.join(parca) + a
