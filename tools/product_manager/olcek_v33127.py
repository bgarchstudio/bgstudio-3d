"""v3.3.127 — Maket ölçek hesaplayıcı (/mimari-maket-3d-baski/olcek-hesaplayici/).
Duvar kalınlığı sınırları sitedeki dosya hazırlama rehberiyle aynıdır (1 mm altı kırılgan, 1,2 mm ve üstü taşıyıcı)."""

PATH = '/mimari-maket-3d-baski/olcek-hesaplayici/'
TITLE = 'Maket Ölçek Hesaplama: 1/50, 1/100, 1/200 | BG Studio 3D'
DESCRIPTION = 'Yapının gerçek ölçüsünü yaz, maketin 1/50, 1/100, 1/200 ve 1/500 ölçekte kaç santim olacağını çizimle gör. Ücretsiz, üyeliksiz maket ölçek hesaplama.'

SCALES = [(50, 'İç mekân ve kesit'), (100, 'Cephe'), (200, 'Kütle'), (500, 'Vaziyet'), (1000, 'Geniş çevre')]
DEFAULT = (24, 16, 12, 200)
PARTS = [('Dış duvar', 20), ('İç duvar', 10), ('Pencere çerçevesi', 6), ('Korkuluk çubuğu', 2)]

FAQ = [
    ('Maket ölçeği nasıl hesaplanır?', 'Gerçek ölçüyü santimetreye çevirip ölçeğin paydasına bölün. 24 metre 2.400 santimdir; 1/200 ölçekte 2.400 ÷ 200 = 12 santim eder.'),
    ('1/200 ölçekte 1 cm kaç metredir?', '2 metredir. 1/50’de 0,5 metre, 1/100’de 1 metre, 1/500’de 5 metre, 1/1000’de 10 metre eder.'),
    ('Hangi ölçeği seçmeliyim?', 'Vaziyet ve yakın çevre için 1/500, kütle anlatımı için 1/200, cephe için 1/100, iç mekân ve kesit için 1/50 yaygındır. Son kararı maketin nerede gösterileceğine göre birlikte veririz.'),
    ('Maket yazıcıya sığmazsa ne olur?', 'Baskı alanından büyük maketler parçalara bölünür, baskıdan sonra birleştirilir. Birleşim çizgileri maketin kurgusuna uygun yerlere gelir.'),
    ('Hesaplayıcı fiyat veriyor mu?', 'Hayır. Fiyat ölçüyle birlikte malzeme miktarına, baskı süresine ve montaj işçiliğine göre değişir. Dosyanızı gönderdiğinizde net fiyatı veririz.'),
]


def body_html(esc, prefix, asset_version):
    en, boy, yuk, scale = DEFAULT
    num = lambda v: f'{v:g}'.replace('.', ',')
    field = lambda key, label, value, unit: (f'<label class="ok-field"><span>{label}</span><span class="ok-input"><input id="ok-{key}" inputmode="decimal" autocomplete="off" maxlength="9" value="{value}" aria-describedby="ok-error"><i>{unit}</i></span></label>')
    rows = ''
    for n, use in SCALES:
        size = ' × '.join(num(round(v * 100 / n, 1)) for v in (en, boy, yuk))
        rows += (f'<label class="ok-row"><input type="radio" name="ok-scale" value="{n}"{" checked" if n == scale else ""}><span class="ok-ratio">1/{n}</span><span class="ok-use">{esc(use)}</span>'
                 f'<span class="ok-size" data-size="{n}">{size} cm</span></label>')
    parts = ''.join(f'<li data-cm="{cm}"><span>{esc(t)}</span><small>gerçekte {cm} cm</small><b>{num(round(cm * 10 / scale, 2))} mm</b><em></em></li>' for t, cm in PARTS)
    faq = ''.join(f'<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for q, a in FAQ)
    return f'''<div class="ok" data-olcek>
<section class="ok-hero shell"><nav class="nfc-breadcrumb" aria-label="Konum"><a href="{prefix}mimari-maket-3d-baski/">Mimari maket</a><span>/</span><b>Ölçek hesaplayıcı</b></nav>
<h1>Maket ölçek hesaplayıcı</h1><p class="lead">Yapının gerçek ölçüsünü metre olarak yazın; maketin masada ne kadar yer tutacağını gerçek bir A4 kâğıdın yanında görün.</p></section>
<section class="ok-tool shell" aria-label="Hesaplayıcı">
<div class="ok-form"><fieldset class="ok-dims"><legend>Yapının gerçek ölçüsü</legend>{field("en", "En", en, "m")}{field("boy", "Boy", boy, "m")}{field("yuk", "Yükseklik", yuk, "m")}</fieldset>
<p class="ok-error" id="ok-error" role="alert" hidden></p></div>
<div class="ok-stage"><p class="ok-result" role="status" aria-live="polite"><span>1/{scale} ölçekte maket</span><strong>{" × ".join(num(v * 100 / scale) for v in (en, boy, yuk))} cm</strong></p><svg class="ok-svg" viewBox="0 0 720 460" aria-hidden="true"></svg><p class="ok-legend"><span data-ok-grid>Zemindeki kareler 10 cm</span></p></div>
<fieldset class="ok-scales"><legend>Ölçek</legend>{rows}
<label class="ok-row is-custom"><input type="radio" name="ok-scale" value="ozel"><span class="ok-ratio">1/<input id="ok-ozel" inputmode="numeric" maxlength="5" value="250" aria-label="Başka ölçek"></span><span class="ok-use">Başka ölçek</span><span class="ok-size" data-size="ozel"></span></label>
<label class="ok-field ok-room"><span>Masada ayırdığınız en uzun kenar <small>isteğe bağlı</small></span><span class="ok-input"><input id="ok-yer" inputmode="decimal" autocomplete="off" maxlength="6" placeholder="Örn. 60"><i>cm</i></span></label></fieldset>
<div class="ok-act"><a class="primary-cta" data-ok-wa href="https://wa.me/905302466903" rel="noopener" target="_blank">Bu ölçüyle teklif isteyin</a><a class="secondary-cta" href="{prefix}teklif/?tur=maket#stl-studyo">Dosyanızı yükleyin</a></div>
</section>
<section class="ok-below shell"><div class="ok-thick"><h2>Bu ölçekte hangi ayrıntı kalır?</h2><p>Küçülen ayrıntı bir noktadan sonra basılamaz. Bu yüzden çok ince duvar ve çerçeveleri dosyada birlikte kalınlaştırır ya da sadeleştiririz. Sınırları <a href="{prefix}rehber/3d-baski-icin-dosya-hazirlama/">dosya hazırlama rehberinde</a> anlattık.</p><ul>{parts}</ul></div>
<div class="ok-convert"><h2>Tek bir ölçüyü çevirin</h2><p>Seçili ölçek: <b data-ok-current>1/{scale}</b></p><div>{field("gercek", "Gerçekte", 3, "m")}<span aria-hidden="true">=</span>{field("maket", "Makette", "1,5", "cm")}</div></div></section>
<section class="hb-faq shell"><h2>Sık sorulanlar</h2><div>{faq}</div></section></div>
<script defer src="{prefix}assets/js/olcek-hesaplayici.js?v={asset_version}"></script>'''
