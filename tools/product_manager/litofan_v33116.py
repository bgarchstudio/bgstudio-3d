"""v3.3.116 — Fotoğraflı litofan lamba tasarım sayfası (/litofan-lamba/)."""

TITLE = 'Kişiye Özel Fotoğraflı Litofan Gece Lambası | BG Studio 3D'
PRICES = {5: 1499, 4: 1299}                                  # TL, kargo hariç; değişince sayfa, ürün kartı, şema ve asistan birlikte değişir


def tl(value):
    return f'{value:,}'.replace(',', '.') + ' TL'


PRICE_LINE = f'5 fotoğraflı lamba {tl(PRICES[5])}, 4 fotoğraflı {tl(PRICES[4])}'
DESCRIPTION = (f'4 ya da 5 fotoğrafınla küp litofan (lithophane) gece lambası, {tl(min(PRICES.values()))}’den başlayan fiyatlarla. '
               'Sitede tasarla, ışığını yakıp 3B gör, WhatsApp’tan sipariş ver.')
PATH = '/litofan-lamba/'

# Ürünler sayfasındaki kart; ayrı ürün sayfası açılmaz, karta basan tasarım sayfasına gider
CATALOG_ITEM = {
    'name': 'Fotoğraflı Litofan Gece Lambası', 'slug': 'litofan-lamba', 'page_path': 'litofan-lamba/', 'category': 'aydinlatma', 'ek_kategoriler': ['hediye-kisiye-ozel'],
    'card_description': 'Kendi 4 ya da 5 fotoğrafınla küp litofan (lithophane) lamba. Sitede tasarla, ışığını yakıp gör.',
    'main_image': 'assets/images/litofan/ev-acik.webp', 'main_image_width': 1200, 'main_image_height': 800,
    'price_value': str(min(PRICES.values())), 'price_text': f'{tl(min(PRICES.values()))}’den başlayan fiyatlarla', 'material_ids': ['pla'],
    'tags': ['Fotoğraflı lamba', 'Hediye', 'Gece lambası', 'Küp lamba'], 'features': ['LED, USB ile çalışır'], 'personalizable': True, 'sort_order': 2,
}

STEPS = [
    ('Tasarla', 'Modeli seç, fotoğraflarını yerleştir ve lambayı ışıklı, ışıksız hâliyle gör.'),
    ('Gönder', 'Tasarımın sipariş koduyla bize ulaşır. Teslim süresini WhatsApp’tan yazarız.'),
    ('Üretelim', 'Onayından sonra panelleri ve gövdeyi basar, lambanı hazırlarız.'),
]
PARTS = {
    5: [('LED kit', 'Tabandaki yuvasına oturur, kablosu arkadan çıkar.'),
        ('Yan fotoğraflar', 'Dört panel, köşe direklerinin arasına yukarıdan kayar.'),
        ('Ara tepsi', 'Yan panellerin üstüne yatar, üst fotoğrafı taşır.'),
        ('Üst fotoğraf', 'Tepsinin üstüne yatar.'),
        ('Üst çerçeve', 'Kutu kapağı gibi köşe direklerine geçer, düz çekince kalkar.')],
    4: [('LED kit', 'Tabandaki yuvasına oturur, kablosu arkadan çıkar.'),
        ('Yan fotoğraflar', 'Dört panel, köşe direklerinin arasına yukarıdan kayar.'),
        ('Kapalı kapak', 'Kutu kapağı gibi köşe direklerine geçer, düz çekince kalkar.')],
}
SPECS = [
    ('Dış ölçü', '116 × 116 × 119 mm'),
    ('Fotoğraf paneli', '100 × 100 mm'),
    ('Fotoğraf sayısı', '4 yan ve üst (5) ya da yalnızca 4 yan, üstü kapalı'),
    ('Işık', 'LED, USB ile çalışır'),
    ('Malzeme', 'PLA; paneller beyaz, gövde koyu renk'),
]
FAQ = [
    ('Nasıl sipariş veririm?',
     'Fotoğraflarını bu sayfada yerleştir, adını ve WhatsApp numaranı yaz, “Tasarımı WhatsApp’tan gönder” düğmesine bas. Tasarımın bir sipariş koduyla bize ulaşır; teslim süresini WhatsApp’tan yazarız.'),
    ('Fotoğrafım yatay ya da dikey, sorun olur mu?',
     'Olmaz. Lambadaki paneller kare; istersen fotoğraf kareyi doldurur ve görünecek bölümü sürükleyerek seçersin, istersen tamamı görünür ve boş kalan kısım fotoğrafın bulanık devamıyla dolar.'),
    ('Hangi fotoğraflar daha iyi çıkar?',
     'Yüzlerin yakın ve net olduğu, aydınlık çekilmiş fotoğraflar. Çok karanlık ya da çok kalabalık karelerde ayrıntı kaybolur.'),
    ('Fiyat ve teslim süresi ne kadar?',
     f'{PRICE_LINE}. Kargo ücreti alıcıya aittir. Teslim süresini tasarımını gönderdiğinde WhatsApp’tan yazarız; sen onaylamadan üretime başlamayız.'),
    ('Lambayı nereye gönderiyorsunuz?',
     'Türkiye’nin her yerine kargoyla. Kargo ücreti alıcıya aittir ve kargo firmasına göre değişir. Kuşadası’nda elden teslim alabilirsin.'),
    ('Fotoğraf renkli mi görünür?',
     'Hayır. Lamba tek renk, sıcak bir ışık verir; fotoğraf eski bir siyah beyaz kare gibi, açık ve koyu tonlarla görünür. Renkli fotoğraf yükleyebilirsin, tonlara biz çeviririz.'),
    ('Fotoğraflarım nereye gidiyor?',
     'Tasarlarken fotoğrafların telefonunda ya da bilgisayarında kalır. Göndermeyi seçtiğinde kadrajlanmış hâlleri, adın ve telefon numaranla birlikte yalnızca BG Studio’nun açabildiği bir klasöre yüklenir.'),
    ('Lamba ekrandakiyle aynı mı olacak?',
     'Kadraj ve yerleşim aynı olur. Ton ve parlaklık, ekranına ve filamente göre biraz değişebilir.'),
]

GIFTS = [
    ('Sevgiliye ya da eşe', 'Tanıştığınız günden bugüne dört kare yanlara, en sevdiğiniz üste. Yıldönümü ve Sevgililer Günü için.'),
    ('Anneye, babaya', 'Her yüze bir çocuk ya da torun; üste herkesin bir arada olduğu kare.'),
    ('Yeni doğan bebek için', 'İlk gün, ilk gülüş, minik eller. Yakından çekilmiş, sade arka planlı kareler en net çıkar.'),
    ('Arkadaşa', 'Doğum günü, mezuniyet ya da birlikte çıktığınız o tatilden kareler.'),
    ('Evcil hayvan sahibine', 'Yüzü yakından ve gün ışığında çekilmiş fotoğraflar tüylerin ayrıntısını gösterir.'),
]

# Ölçü çizgileri görseldeki lambanın köşelerine göre 3B sahneden hesaplandı; olcu.webp değişirse yeniden hesaplanmalı
DIM_PATH = 'M35.16 90.51L38.59 94.13M81.88 75.23L86.11 77.95M37.9 93.41L85.26 77.41M11.6 66.6L6.14 67.92M33.76 90.3L27.28 92.41M7.23 67.66L28.58 91.99M81.98 74.61L86.72 73.07M85.01 11.46L90.07 10.84M85.77 73.38L89.06 10.96'
DIM_LABELS = ('<span style="left:61.6%;top:85.4%">116 mm</span><span style="left:17.9%;top:79.8%">116 mm</span><span style="left:87.4%;top:42.2%">119 mm</span>')

_BULB = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"/></svg>'
_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'


def body_html(esc, prefix, version, endpoint):
    specs = ''.join(f'<div><dt><span>{esc(a)}</span></dt><dd>{esc(b)}</dd></div>' for a, b in SPECS)
    faq = ''.join(f'<details{" open" if i == 0 else ""}><summary>{esc(q)}</summary><p>{esc(a)}</p></details>'
                  for i, (q, a) in enumerate(FAQ))
    img = f'{prefix}assets/images/litofan/'
    gifts = ''.join(f'<li><h3>{esc(a)}</h3><p>{esc(b)}</p></li>' for a, b in GIFTS)
    kucuk = ''.join(f'<img src="{img}ornek-{i}.webp" width="80" height="80" alt="" loading="lazy" decoding="async">' for i in range(1, 6))
    figures = (                                             # adımların görselleri: kadraj, giden mesaj, yanan lamba
        f'<div class="ltf-fig is-crop" aria-hidden="true"><img src="{img}ornek-3.webp" width="768" height="768" alt="" loading="lazy" decoding="async"><i></i><div class="ltf-strip">{kucuk}</div></div>',
        f'<div class="ltf-fig is-chat" aria-hidden="true"><div class="ltf-msg"><div class="ltf-strip">{kucuk}</div><p>5 fotoğraflı lamba<br>Tasarım kodu: LT-7K4M</p></div><p class="ltf-msg is-us">Tasarımın ulaştı. Teslim süresini buradan yazacağız.</p></div>',
        f'<div class="ltf-fig" aria-hidden="true"><img src="{img}yakin.webp" width="1100" height="915" alt="" loading="lazy" decoding="async"></div>')
    steps = ''.join(f'<li>{fig}<h3>{esc(a)}</h3><p>{esc(b)}</p></li>' for (a, b), fig in zip(STEPS, figures))
    cdn = 'https://cdn.jsdelivr.net/npm/three@0.170.0/'
    current = ' aria-current="step"'
    parts = ''.join(f'<ol data-model="{m}"{"" if m == 5 else " hidden"}>' + ''.join(
        f'<li><button type="button"{"" if i else current}><b>{esc(a)}</b><span>{esc(b)}</span></button></li>' for i, (a, b) in enumerate(items)) + '</ol>'
        for m, items in PARTS.items())
    urls = [f'{prefix}assets/js/litofan-lamba.js', f'{prefix}assets/js/litofan-ortak.js', cdn + 'build/three.module.js'] + [cdn + 'examples/jsm/' + m for m in (
        'controls/OrbitControls.js', 'geometries/RoundedBoxGeometry.js', 'lights/RectAreaLightUniformsLib.js',
        'postprocessing/UnrealBloomPass.js', 'postprocessing/Pass.js')]
    preload = ''.join(f'<link rel="modulepreload" fetchpriority="low" href="{u}">' for u in urls)    # önce sayfa ve hazır fotoğraf, sonra 3B
    return f'''<div class="ltf">
<section class="ltf-intro shell">
<h1>Kişiye özel fotoğraflı gece lambanı tasarla</h1>
<p class="lead">4 ya da 5 fotoğrafını yükle, küp litofan (lithophane) lambanı çevir, ışığını yakıp söndür. Beğendiğinde tasarımını WhatsApp’tan gönder. {esc(PRICE_LINE)}; kargo alıcıya ait.</p>
</section>
<section class="ltf-stage" id="tasarla" data-step="1" aria-label="Lamba tasarım aracı" data-litofan data-upload-endpoint="{esc(endpoint)}" data-oda="{img}oda/" data-room="{img}oda.webp" data-wood="{img}ceviz.webp" data-samples="{img}ornek-1.webp {img}ornek-2.webp {img}ornek-3.webp {img}ornek-4.webp {img}ornek-5.webp">
<div class="ltf-view"><picture class="ltf-poster"><source media="(max-width:900px)" srcset="{img}sahne-dar.webp" width="1200" height="1200"><img src="{img}sahne.webp" width="2808" height="1440" alt="Yüzlerinde fotoğraf olan küp litofan gece lambası, ışığı açık" fetchpriority="high" loading="eager" decoding="sync"></picture><canvas id="ltf-canvas" role="img" aria-label="Lambanın 3B önizlemesi. Sürükleyerek her yöne çevir."></canvas>
<p class="ltf-loading" id="ltf-loading" role="status" hidden>3B görünüm yükleniyor…</p>
<p class="ltf-chip" id="ltf-sample">Örnek fotoğraflarla gösteriliyor</p>
<p class="ltf-turn" id="ltf-turn"><svg viewBox="0 0 260 46" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 8c44 38 200 38 244 0"/><path d="M8 20V8h12M252 20V8h-12"/></svg><span>Sürükle, <i>lambayı </i>çevir</span></p>
<div class="ltf-led" role="group" aria-label="Lamba ışığı"><button type="button" id="ltf-on" aria-pressed="true">{_BULB}<span>Işık </span>açık</button><button type="button" id="ltf-off" aria-pressed="false">{_SUN}<span>Işık </span>kapalı</button></div>
<button type="button" class="ltf-yon" id="ltf-yon" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.500A8 8 0 1 0 17.700 17.600"/><path d="M20.500 5.500v6h-6"/></svg>Fotoğrafı çevir</button></div>
<form class="ltf-panel" id="ltf-form" action="#" novalidate>
<div class="ltf-steps" id="ltf-steps" role="group" aria-label="Tasarım adımları"><button type="button" aria-current="step">Model</button><button type="button">Fotoğraf <span id="ltf-count">0/5</span></button><button type="button">Gönder</button></div>
<div class="ltf-scroll">
<fieldset class="ltf-model"><legend>Model</legend>
<label><input type="radio" name="ltf-model" value="5" data-price="{tl(PRICES[5])}" checked><span><svg class="ltf-kup" viewBox="0 0 24 24" aria-hidden="true"><polygon class="y" points="4,7.5 12,12 12,21 4,16.5"/><polygon class="y" points="12,12 20,7.5 20,16.5 12,21"/><polygon class="y" points="12,3 20,7.5 12,12 4,7.5"/><path d="M12 3 20 7.5v9L12 21l-8-4.5v-9ZM4 7.5 12 12l8-4.5M12 12v9"/></svg><b>5 fotoğraf</b><small>4 yan ve üst</small><em>{tl(PRICES[5])}</em></span></label>
<label><input type="radio" name="ltf-model" value="4" data-price="{tl(PRICES[4])}"><span><svg class="ltf-kup" viewBox="0 0 24 24" aria-hidden="true"><polygon class="y" points="4,7.5 12,12 12,21 4,16.5"/><polygon class="y" points="12,12 20,7.5 20,16.5 12,21"/><path d="M12 3 20 7.5v9L12 21l-8-4.5v-9ZM4 7.5 12 12l8-4.5M12 12v9"/></svg><b>4 fotoğraf</b><small>Üstü kapalı</small><em>{tl(PRICES[4])}</em></span></label></fieldset>
<button type="button" class="ltf-btn ltf-go" id="ltf-next">Fotoğraf seç</button>
<div class="ltf-photos"><h2 id="ltf-photos-title">Fotoğraflar</h2>
<div class="ltf-faces" id="ltf-faces" role="group" aria-labelledby="ltf-photos-title"></div>
<div class="ltf-drop" id="ltf-drop"><div class="ltf-drop-in"><img src="{prefix}assets/brand/bgstudio3d-logo-tam.webp" width="264" height="336" alt="" decoding="async"><b>Fotoğraflarını ekle</b><p>Birden fazla seçebilirsin; Ön yüzden başlayarak sırayla yerleşir. <span>Sürükleyip buraya da bırakabilirsin.</span></p></div><button type="button" class="ltf-btn" id="ltf-pick">Fotoğraf seç</button></div>
<div class="ltf-edit" id="ltf-edit" hidden>
<div class="ltf-fit" id="ltf-fit" role="group" aria-label="Fotoğrafın kareye yerleşimi"><button type="button" id="ltf-fill" aria-pressed="true"><span>Kareyi </span>doldur</button><button type="button" id="ltf-whole" aria-pressed="false">Tamamı<span> görünsün</span></button><p id="ltf-fit-text"></p></div>
<canvas id="ltf-crop" width="560" height="560" tabindex="0" role="img" aria-label="Kadraj. Sürükleyerek ya da ok tuşlarıyla kaydır."></canvas><span class="ltf-move" aria-hidden="true">Sürükle</span>
<div class="ltf-slider"><label for="ltf-zoom">Yakınlık</label><input type="range" id="ltf-zoom" min="1" max="4" step="0.01" value="1"></div>
<div class="ltf-slider"><label for="ltf-bright">Parlaklık</label><input type="range" id="ltf-bright" min="0.5" max="1.6" step="0.01" value="1"></div>
<div class="ltf-slider"><label for="ltf-contrast">Kontrast</label><input type="range" id="ltf-contrast" min="0.5" max="2" step="0.01" value="1"></div>
<div class="ltf-row"><button type="button" class="ltf-link" id="ltf-replace">Değiştir</button><button type="button" class="ltf-link" id="ltf-reset"><span>Ayarları </span>sıfırla</button><button type="button" class="ltf-link" id="ltf-remove">Kaldır</button></div></div>
<button type="button" class="ltf-btn ltf-go" id="ltf-done" hidden>Devam et</button>
<input type="file" id="ltf-file" accept="image/*" multiple hidden></div>
</div>
<div class="ltf-send"><div class="ltf-who"><div class="ltf-field"><input id="ltf-name" type="text" autocomplete="name" maxlength="60" placeholder="Ayşe Yılmaz" aria-describedby="ltf-status"><label for="ltf-name">Ad Soyad</label><svg class="ltf-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g><circle cx="12" cy="8" r="3.6"/><path d="M5 19.5c.8-3.6 3.5-5.4 7-5.4s6.2 1.8 7 5.4"/></g><path d="m6.5 12.5 3.6 3.6 7.4-8"/></svg></div>
<div class="ltf-field"><input id="ltf-phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="60" placeholder="0532 123 45 67" aria-describedby="ltf-status"><label for="ltf-phone">WhatsApp numaran</label><svg class="ltf-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g><path d="M4.2 19.8 5.4 16A8 8 0 1 1 8.300 18.700Z"/><path d="M9.300 9c0 3.200 2.600 5.800 5.800 5.800l.9-1.700-2-1-.8.8a4.500 4.500 0 0 1-2-2l.8-.8-1-2Z"/></g><path d="m6.5 12.5 3.6 3.6 7.4-8"/></svg></div></div>
<button type="submit" class="ltf-btn" id="ltf-submit">Tasarımı WhatsApp’tan gönder</button>
<p class="ltf-status" id="ltf-status" role="status" aria-live="polite">Gönderince kadrajlanmış fotoğrafların, adın ve numaran BG Studio’nun özel klasörüne kaydedilir. <a href="{prefix}kvkk/">KVKK</a></p></div>
</form></section>
<section class="ltf-build shell" aria-labelledby="ltf-build-title" data-ltf-montaj>
<div class="ltf-build-head"><h2 id="ltf-build-title">Lamban nasıl birleşiyor?</h2>
<p>Parçalar birbirine geçer; yapıştırıcı ve vida yok.</p></div>
<div class="ltf-build-view"><img src="{img}montaj.webp" width="1600" height="1000" alt="Lambanın parçaları üst üste ayrılmış hâlde: taban, LED kit, yan fotoğraflar, ara tepsi, üst fotoğraf ve üst çerçeve" loading="lazy" decoding="async"><canvas role="img" aria-label="Lamba parçalarının 3B montajı. Sürükleyerek her yöne çevir."></canvas></div>
<div class="ltf-build-side"><div class="ltf-build-pick" role="group" aria-label="Gösterilen model"><button type="button" data-pick="5" aria-pressed="true">5 fotoğraf</button><button type="button" data-pick="4" aria-pressed="false">4 fotoğraf</button></div>
{parts}
<div class="ltf-build-ctrl"><label for="ltf-build-t"><span>Ayrık</span><span>Birleşik</span></label><input id="ltf-build-t" type="range" min="0" max="1" step="0.001" value="0" aria-label="Montaj ilerlemesi">
<button type="button" class="ltf-build-play" data-play>Montajı oynat</button></div></div>
</section>
<section class="ltf-how shell" aria-labelledby="ltf-how-title"><h2 id="ltf-how-title">Tasarımdan lambaya</h2><ol>{steps}</ol></section>
<section class="ltf-gift" aria-labelledby="ltf-gift-title"><div class="shell">
<div class="ltf-gift-img"><img src="{img}ev-acik.webp" srcset="{img}ev-acik-720.webp 720w, {img}ev-acik.webp 1200w" sizes="(max-width:900px) 92vw, 46vw" width="1200" height="800" alt="Ahşap masada yanan, yüzlerinde çift ve köpek fotoğrafı olan kişiye özel gece lambası" loading="lazy" decoding="async"></div>
<div class="ltf-gift-text"><h2 id="ltf-gift-title">Fotoğraflı hediye: kime, hangi kareler?</h2><ul>{gifts}</ul><a class="ltf-ask-btn" href="#tasarla">Lambanı tasarla</a><p class="ltf-kaynak">Görsel, lambanın 3B modelinden yapay zekâyla sahnelendi.</p></div></div></section>
<section class="ltf-what shell" aria-labelledby="ltf-what-title"><div><h2 id="ltf-what-title">Litofan (lithophane) nedir?</h2>
<p>Fotoğrafın ince, beyaz bir panele kabartma olarak basılmasıdır. İnce yerler ışığı geçirir, kalın yerler tutar. Işık kapalıyken beyaz bir kabartma görürsün; ışık yanınca fotoğraf ortaya çıkar.</p>
<p>Buradaki fotoğraf atölyemizden, gerçek bir baskı. Aynı kareyi üç ayrı ayarla basıp lambada kullandığımız LED’in önüne tuttuk. Alttaki basamaklar soldan sağa 0,8 mm’den 3 mm’ye kalınlaşıyor, ışık da o kadar azalıyor.</p></div>
<img src="{img}isik-testi.webp" width="1000" height="534" alt="Gerçek litofan baskısı: ışık önünde aynı çift fotoğrafının üç hâli ve kalınlaştıkça koyulaşan basamaklar" loading="lazy" decoding="async"></section>
<section class="ltf-spec shell" aria-labelledby="ltf-spec-title"><div class="ltf-spec-text"><h2 id="ltf-spec-title">Ölçüler ve malzeme</h2><dl>{specs}</dl>
<p>Kişiye özel üretildiği için <a href="{prefix}kisiye-ozel-urun-kosullari/">kişiye özel ürün koşulları</a> geçerlidir.</p></div>
<div class="ltf-dim"><img src="{img}olcu.webp" width="1290" height="1091" alt="Lambanın ışığı kapalı hâli; eni ve boyu 116 mm, yüksekliği 119 mm" loading="lazy" decoding="async"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="{DIM_PATH}"/></svg><div aria-hidden="true">{DIM_LABELS}</div></div></section>
<section class="ltf-ask shell" aria-labelledby="ltf-ask-title"><div class="ltf-ask-head"><h2 id="ltf-ask-title">Sık sorulanlar</h2><p>Cevabını burada bulamadıysan bize yaz.</p>
<a class="ltf-ask-btn" href="https://wa.me/905302466903?text=Merhaba%2C%20litofan%20lamba%20hakk%C4%B1nda%20bir%20sorum%20var." target="_blank" rel="noopener">WhatsApp’tan sor</a></div><div class="ltf-faq">{faq}</div></section>
</div>
<script type="importmap">{{"imports":{{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}}}</script>
{preload}
<script type="module" src="{prefix}assets/js/litofan-tasarla.js?v={version}"></script>'''
