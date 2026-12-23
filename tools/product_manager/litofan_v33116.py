"""v3.3.116 — Fotoğraflı litofan lamba tasarım sayfası (/litofan-lamba/)."""

TITLE = 'Fotoğraflı Litofan Lamba Tasarla | BG Studio 3D'
DESCRIPTION = ('Fotoğraflarını yükle, kişiye özel litofan lambanı 3B önizle, ışığını yakıp söndür. '
               'Beğendiğin tasarımı WhatsApp’tan gönder; Kuşadası’nda üretelim.')
PATH = '/litofan-lamba/'

STEPS = [
    ('Tasarla', 'Modeli seç, fotoğraflarını yerleştir ve lambayı ışıklı, ışıksız hâliyle gör.'),
    ('Gönder', 'Tasarımın sipariş koduyla bize ulaşır. Fiyatı ve teslim süresini WhatsApp’tan yazarız.'),
    ('Üretelim', 'Onayından sonra panelleri ve gövdeyi basar, lambanı hazırlarız.'),
]
PARTS = {
    5: [('LED kit', 'Tabandaki yuvasına oturur, kablosu arkadan çıkar.'),
        ('Yan fotoğraflar', 'Dört panel, köşe direklerinin arasına yukarıdan kayar.'),
        ('Ara tepsi', 'Yan panelleri üstten tutar, üst fotoğrafı taşır.'),
        ('Üst fotoğraf', 'Tepsinin üstüne yatar.'),
        ('Üst çerçeve', 'Dört pime geçer ve bütün parçaları bir arada tutar.')],
    4: [('LED kit', 'Tabandaki yuvasına oturur, kablosu arkadan çıkar.'),
        ('Yan fotoğraflar', 'Dört panel, köşe direklerinin arasına yukarıdan kayar.'),
        ('Kapalı kapak', 'Dört pime geçer, yan panelleri üstten tutar.')],
}
SPECS = [
    ('Dış ölçü', '116 × 116 × 119 mm'),
    ('Fotoğraf paneli', '100 × 100 mm'),
    ('Fotoğraf sayısı', '4 yan ve üst (5) ya da yalnızca 4 yan, üstü kapalı'),
    ('Işık', 'LED, USB ile çalışır'),
    ('Malzeme', 'PLA; paneller beyaz, gövde koyu renk'),
]
FAQ = [
    ('Fotoğrafım yatay ya da dikey, sorun olur mu?',
     'Olmaz. Lambadaki paneller kare; istersen fotoğraf kareyi doldurur ve görünecek bölümü sürükleyerek seçersin, istersen tamamı görünür ve boş kalan kısım fotoğrafın bulanık devamıyla dolar.'),
    ('Litofan nedir?',
     'Fotoğrafın ince bir panele kabartma olarak basılmasıdır. Panelin ince yerleri ışığı geçirir, kalın yerleri tutar; arkasındaki ışık yanınca fotoğraf ortaya çıkar.'),
    ('Hangi fotoğraflar daha iyi çıkar?',
     'Yüzlerin yakın ve net olduğu, aydınlık çekilmiş fotoğraflar. Çok karanlık ya da çok kalabalık karelerde ayrıntı kaybolur. Lamba tek renk ışık verdiği için sonuç siyah beyaz fotoğrafa benzer.'),
    ('Fiyat ve teslim süresi ne kadar?',
     'Tasarımını gönderdiğinde ikisini de WhatsApp’tan yazarız. Sen onaylamadan üretime başlamayız.'),
    ('Fotoğraflarım nereye gidiyor?',
     'Tasarlarken fotoğrafların telefonunda ya da bilgisayarında kalır. Göndermeyi seçtiğinde kadrajlanmış hâlleri, adın ve telefon numaranla birlikte yalnızca BG Studio’nun açabildiği bir klasöre yüklenir.'),
    ('Lamba ekrandakiyle aynı mı olacak?',
     'Kadraj ve yerleşim aynı olur. Ton ve parlaklık, ekranına ve filamente göre biraz değişebilir.'),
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
    kucuk = ''.join(f'<img src="{img}ornek-{i}.webp" width="80" height="80" alt="" loading="lazy" decoding="async">' for i in range(1, 6))
    figures = (                                             # adımların görselleri: kadraj, giden mesaj, yanan lamba
        f'<div class="ltf-fig is-crop" aria-hidden="true"><img src="{img}ornek-3.webp" width="768" height="768" alt="" loading="lazy" decoding="async"><i></i><div class="ltf-strip">{kucuk}</div></div>',
        f'<div class="ltf-fig is-chat" aria-hidden="true"><div class="ltf-msg"><div class="ltf-strip">{kucuk}</div><p>5 fotoğraflı lamba<br>Tasarım kodu: LT-7K4M</p></div><p class="ltf-msg is-us">Tasarımın ulaştı. Fiyatı ve teslim süresini buradan yazacağız.</p></div>',
        f'<div class="ltf-fig" aria-hidden="true"><img src="{img}yakin.webp" width="1100" height="915" alt="" loading="lazy" decoding="async"></div>')
    steps = ''.join(f'<li>{fig}<h3>{esc(a)}</h3><p>{esc(b)}</p></li>' for (a, b), fig in zip(STEPS, figures))
    cdn = 'https://cdn.jsdelivr.net/npm/three@0.170.0/'
    current = ' aria-current="step"'
    parts = ''.join(f'<ol data-model="{m}"{"" if m == 5 else " hidden"}>' + ''.join(
        f'<li><button type="button"{"" if i else current}><b>{esc(a)}</b><span>{esc(b)}</span></button></li>' for i, (a, b) in enumerate(items)) + '</ol>'
        for m, items in PARTS.items())
    urls = [f'{prefix}assets/js/litofan-lamba.js', f'{prefix}assets/js/litofan-ortak.js', cdn + 'build/three.module.js'] + [cdn + 'examples/jsm/' + m for m in (
        'controls/OrbitControls.js', 'geometries/RoundedBoxGeometry.js', 'lights/RectAreaLightUniformsLib.js',
        'postprocessing/EffectComposer.js', 'postprocessing/RenderPass.js', 'postprocessing/UnrealBloomPass.js',
        'postprocessing/OutputPass.js')]
    preload = ''.join(f'<link rel="modulepreload" fetchpriority="low" href="{u}">' for u in urls)    # önce sayfa ve hazır fotoğraf, sonra 3B
    return f'''<div class="ltf">
<section class="ltf-intro shell">
<h1>Fotoğraflı litofan lambanı tasarla</h1>
<p class="lead">Fotoğraflarını yükle, lambanı çevir, ışığını yakıp söndür. Beğendiğinde tasarımını bize gönder; fiyatı ve teslim süresini WhatsApp’tan yazalım.</p>
</section>
<section class="ltf-stage" id="tasarla" aria-label="Lamba tasarım aracı" data-litofan data-upload-endpoint="{esc(endpoint)}" data-room="{img}oda.webp" data-wood="{img}ceviz.webp" data-samples="{img}ornek-1.webp {img}ornek-2.webp {img}ornek-3.webp {img}ornek-4.webp {img}ornek-5.webp">
<div class="ltf-view"><picture class="ltf-poster"><source media="(max-width:900px)" srcset="{img}sahne-dar.webp" width="1200" height="1200"><img src="{img}sahne.webp" width="2808" height="1440" alt="" fetchpriority="high" loading="eager" decoding="sync"></picture><canvas id="ltf-canvas" role="img" aria-label="Lambanın 3B önizlemesi. Yana sürükleyerek çevir."></canvas>
<p class="ltf-loading" id="ltf-loading" role="status" hidden>3B görünüm yükleniyor…</p>
<p class="ltf-chip" id="ltf-sample">Örnek fotoğraflarla gösteriliyor</p>
<div class="ltf-led" role="group" aria-label="Lamba ışığı"><button type="button" id="ltf-on" aria-pressed="true">{_BULB}Işık açık</button><button type="button" id="ltf-off" aria-pressed="false">{_SUN}Işık kapalı</button></div></div>
<form class="ltf-panel" id="ltf-form" action="#" novalidate>
<div class="ltf-scroll">
<fieldset class="ltf-model"><legend>Model</legend>
<label><input type="radio" name="ltf-model" value="5" checked><span><b>5 fotoğraf</b><small>4 yan ve üst</small></span></label>
<label><input type="radio" name="ltf-model" value="4"><span><b>4 fotoğraf</b><small>Üstü kapalı</small></span></label></fieldset>
<div class="ltf-photos"><h2 id="ltf-photos-title">Fotoğraflar</h2>
<div class="ltf-faces" id="ltf-faces" role="group" aria-labelledby="ltf-photos-title"></div>
<div class="ltf-drop" id="ltf-drop"><button type="button" class="ltf-btn" id="ltf-pick">Fotoğraf seç</button><p id="ltf-drop-text">Birden fazla seçebilirsin; sırayla yerleşir.</p></div>
<div class="ltf-edit" id="ltf-edit" hidden>
<div class="ltf-fit" id="ltf-fit" role="group" aria-label="Fotoğrafın kareye yerleşimi"><button type="button" id="ltf-fill" aria-pressed="true">Kareyi doldur</button><button type="button" id="ltf-whole" aria-pressed="false">Tamamı görünsün</button><p id="ltf-fit-text"></p></div>
<canvas id="ltf-crop" width="560" height="560" tabindex="0" role="img" aria-label="Kadraj. Sürükleyerek ya da ok tuşlarıyla kaydır."></canvas>
<div class="ltf-slider"><label for="ltf-zoom">Yakınlık</label><input type="range" id="ltf-zoom" min="1" max="4" step="0.01" value="1"></div>
<div class="ltf-slider"><label for="ltf-bright">Parlaklık</label><input type="range" id="ltf-bright" min="0.5" max="1.6" step="0.01" value="1"></div>
<div class="ltf-slider"><label for="ltf-contrast">Kontrast</label><input type="range" id="ltf-contrast" min="0.5" max="2" step="0.01" value="1"></div>
<div class="ltf-row"><button type="button" class="ltf-link" id="ltf-replace">Değiştir</button><button type="button" class="ltf-link" id="ltf-reset">Ayarları sıfırla</button><button type="button" class="ltf-link" id="ltf-remove">Kaldır</button></div></div>
<input type="file" id="ltf-file" accept="image/*" multiple hidden></div>
</div>
<div class="ltf-send"><div class="ltf-who"><div><label for="ltf-name">Ad Soyad</label><input id="ltf-name" type="text" autocomplete="name" maxlength="60" aria-describedby="ltf-status"></div>
<div><label for="ltf-phone">WhatsApp numaran</label><input id="ltf-phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="60" aria-describedby="ltf-status"></div></div>
<button type="submit" class="ltf-btn" id="ltf-submit">Tasarımı WhatsApp’tan gönder</button>
<p class="ltf-status" id="ltf-status" role="status" aria-live="polite">Gönderince kadrajlanmış fotoğrafların, adın ve numaran BG Studio’nun özel klasörüne kaydedilir. <a href="{prefix}kvkk/">KVKK</a></p></div>
</form></section>
<section class="ltf-build shell" aria-labelledby="ltf-build-title" data-ltf-montaj>
<div class="ltf-build-head"><h2 id="ltf-build-title">Lamban nasıl birleşiyor?</h2>
<p>Parçalar birbirine geçer; yapıştırıcı ve vida yok.</p></div>
<div class="ltf-build-view"><img src="{img}montaj.webp" width="1600" height="1000" alt="Lambanın parçaları üst üste ayrılmış hâlde: taban, LED kit, yan fotoğraflar, ara tepsi, üst fotoğraf ve üst çerçeve" loading="lazy" decoding="async"><canvas role="img" aria-label="Lamba parçalarının 3B montajı. Yana sürükleyerek çevir."></canvas></div>
<div class="ltf-build-side"><div class="ltf-build-pick" role="group" aria-label="Gösterilen model"><button type="button" data-pick="5" aria-pressed="true">5 fotoğraf</button><button type="button" data-pick="4" aria-pressed="false">4 fotoğraf</button></div>
{parts}
<div class="ltf-build-ctrl"><label for="ltf-build-t"><span>Ayrık</span><span>Birleşik</span></label><input id="ltf-build-t" type="range" min="0" max="1" step="0.001" value="0" aria-label="Montaj ilerlemesi">
<button type="button" class="ltf-build-play" data-play>Montajı oynat</button></div></div>
</section>
<section class="ltf-how shell" aria-labelledby="ltf-how-title"><h2 id="ltf-how-title">Tasarımdan lambaya</h2><ol>{steps}</ol></section>
<section class="ltf-spec shell" aria-labelledby="ltf-spec-title"><div class="ltf-spec-text"><h2 id="ltf-spec-title">Ölçüler ve malzeme</h2><dl>{specs}</dl>
<p>Kişiye özel üretildiği için <a href="{prefix}kisiye-ozel-urun-kosullari/">kişiye özel ürün koşulları</a> geçerlidir.</p></div>
<div class="ltf-dim"><img src="{img}olcu.webp" width="1290" height="1091" alt="Lambanın ışığı kapalı hâli; eni ve boyu 116 mm, yüksekliği 119 mm" loading="lazy" decoding="async"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="{DIM_PATH}"/></svg><div aria-hidden="true">{DIM_LABELS}</div></div></section>
<section class="ltf-ask shell" aria-labelledby="ltf-ask-title"><div class="ltf-ask-head"><h2 id="ltf-ask-title">Sık sorulanlar</h2><p>Cevabını burada bulamadıysan bize yaz.</p>
<a class="ltf-ask-btn" href="https://wa.me/905302466903?text=Merhaba%2C%20litofan%20lamba%20hakk%C4%B1nda%20bir%20sorum%20var." target="_blank" rel="noopener">WhatsApp’tan sor</a></div><div class="ltf-faq">{faq}</div></section>
</div>
<script type="importmap">{{"imports":{{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}}}</script>
{preload}
<script type="module" src="{prefix}assets/js/litofan-tasarla.js?v={version}"></script>'''
