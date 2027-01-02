"""v3.3.127 — Hediye bulucu (/hediye-bulucu/).
Ürün adı, fiyatı ve görseli ürün kaydından gelir; burada yalnızca "kime / neyi sever" eşleştirmesi ve kısa gerekçe durur.
Gerekçeler ürün kaydındaki bilgiden yazıldı. Eşleştirmesi olmayan yeni ürün, kategorisine göre kendiliğinden listeye girer."""

import json

PATH = '/hediye-bulucu/'
TITLE = 'Hediye Bulucu: Bütçene Göre Hediye Önerileri | BG Studio 3D'
DESCRIPTION = 'Kime alacağını, neyi sevdiğini ve bütçeni seç; 3D baskı hediye önerilerini fiyatıyla gör. Kişiye özel, dekoratif, masaüstü ve küçük hediyeler.'

WHO = [('es', 'Eşim ya da sevgilim'), ('anne', 'Annem'), ('baba', 'Babam'), ('arkadas', 'Arkadaşım'), ('is', 'İş arkadaşım'), ('ben', 'Kendim'),
       ('cocuk', 'Okul çağındaki bir çocuk'), ('bebek', 'Yeni doğan bebek')]
LOVES = [('ozel', 'Kişiye özel şeyleri'), ('ev', 'Evini süslemeyi'), ('oyun', 'Oyunları ve kahramanları'), ('yol', 'Araba ve motosikleti'),
         ('duzen', 'Masasını düzenli tutmayı'), ('bakim', 'Kendine bakmayı'), ('hayvan', 'Hayvanları'), ('kucuk', 'Küçük sürprizleri')]
BUDGET = [('250', '250 TL’ye kadar'), ('500', '500 TL’ye kadar'), ('1000', '1.000 TL’ye kadar'), ('1500', '1.500 TL’ye kadar'), ('2000', '2.000 TL’ye kadar'), ('0', 'esnek')]
DEFAULT = ('es', 'ozel', '0')      # ilk açılışta bütçe esnek: kişiye uyan bütün ürünler görünür, bütçe seçilince daralır
# Bu kişilerde yalnızca bu ilgiler sorulur; tek ilgi kalıyorsa soru hiç gösterilmez.
ONLY = {'cocuk': ['ozel', 'oyun', 'duzen', 'hayvan', 'kucuk'], 'bebek': ['ozel']}
# Çocuğa küçük parçalı ürün (anahtarlık, fidget, açacak) eklenmez; ürün kayıtlarında yaş uygunluğu yazmıyor.
NOTES = {'cocuk': 'Liste okul çağı içindir; daha küçük yaş için bize yazın.', 'bebek': 'Bebek odası için dekordur, oyuncak değildir.'}

# slug: (neyi sever, en çok kime, kime daha olur, gerekçe). None: hediye olarak önerilmez.
# Ürün yalnızca burada adı geçen kişilere çıkar; listede olmayan kişiye yer boş kalsa bile önerilmez (babaya makyaj kutusu gitmesin).
# "baba:oyun" = babaya yalnızca oyun seviyorsa. Yeni ürün eklerken fotoğrafına bakıp yazın.
GIFTS = {
    'arac-koku-difuzoru': ('yol', 'baba arkadas ben', 'es is anne', 'Klima ızgarasına takılır, fan görünümlü.'),
    'ataturk-imzasi': ('ev', 'baba anne is', 'es arkadas ben', 'İstenen ölçüde, siyah ya da beyaz.'),
    'cerceveli-dalga-lamba': ('ev', 'es anne ben', 'baba arkadas is', 'Katmanlı dalga formu, LED aydınlatmalı.'),
    'dekoratif-kus-obje': ('ev hayvan', 'anne arkadas', 'baba es is ben cocuk:hayvan', 'Modern çizgili, rafta tek başına durur.'),
    'dekoratif-lale': ('ev kucuk', 'es anne', 'arkadas ben', 'Solmayan lale; tekli ya da set halinde.'),
    'dekoratif-mirket-obje': ('hayvan ev kucuk', 'arkadas is', 'anne es ben cocuk:hayvan', 'Minimal mirket formu, üçlü set seçeneği var.'),
    'dekoratif-mumluk': ('ev', 'anne es', 'arkadas ben', 'Yapay pilli mumu içinde gelir.'),
    'dekoratif-tavsan-obje': ('hayvan ev kucuk', 'es arkadas', 'anne ben cocuk:hayvan bebek', 'Kalp detaylı, zarif çizgili.'),
    'havuz-icecek-tutucu': ('kucuk', 'arkadas ben', 'es baba', 'İçeceği su üstünde taşır; yaz hediyesi.'),
    'heykel-bust-masa-lambasi': ('ev', 'es ben', 'anne baba arkadas', 'Katmanlı heykel formu, sıcak ışık.'),
    'kask-askiligi': ('yol', 'baba arkadas ben', 'es', 'Kask, mont ve anahtar tek noktada.'),
    'kisiye-ozel-miknatisli-acacak': ('ozel kucuk', 'arkadas is baba', 'es ben', '6 cm çaplı mıknatıslı açacak, istediğiniz tasarımla.'),
    'renkli-masa-lambasi': ('ev', 'anne arkadas es', 'ben', 'Farklı renklerde, sıcak ışıklı.'),
    'spiral-masa-lambasi': ('ev', 'es anne ben', 'arkadas baba', 'Heykelsi spiral form, gün beyazı ışık.'),
    'kisiye-ozel-gaming-stand': ('oyun ozel', 'arkadas es ben cocuk:oyun cocuk:ozel', 'baba:oyun is:oyun anne:oyun', 'Kulaklık ve kontrolcü standı, üstünde ismi yazar.'),
    'iron-man-eli-masa-lambasi': ('oyun', 'arkadas es ben', 'baba:oyun is:oyun anne:oyun cocuk:oyun', 'Avucundan ışık veren masa lambası.'),
    'futbol-takimi-logolu-anahtarlik': ('kucuk', 'baba arkadas is', 'es ben', 'Dört takım seçeneği var.'),
    'batman-katmanli-yuz-dekor': ('oyun', 'ben arkadas', 'es:oyun baba:oyun is:oyun anne:oyun cocuk:oyun', 'Duvarda gölge yapan katmanlı yüz.'),
    'masa-alti-bardak-tutucu': ('duzen oyun', 'ben arkadas', 'es is baba:duzen baba:oyun', 'Masa altına vidalanır, bardağı klavyeden uzak tutar.'),
    'flexi-kopekbaligi-anahtarlik': ('hayvan kucuk', 'arkadas is', 'es ben anne', 'Eklemli gövdesi elde oynar.'),
    'masaustu-telefon-tutucu-stand': ('duzen', 'is baba anne', 'es arkadas ben', 'Telefonu masada dik tutar.'),
    'cok-bolmeli-masaustu-organizer': ('bakim duzen', 'anne', 'es:bakim arkadas:bakim ben:bakim', 'Fırça, kalem ve takılar için bölmeli.'),
    'iplerle-asili-insan-figuru-dekor': ('ev', 'es ben arkadas', '', 'Elden sarkan figür; sohbet başlatır.'),
    'kaktus-kulaklik-saat-standi': ('duzen oyun', 'es arkadas ben', 'cocuk:duzen', 'Kulaklık, saat ve takı için kaktüs stand.'),
    'hayvaninizin-ismine-ozel-mama-kuregi': ('hayvan', 'arkadas:hayvan anne:hayvan ben:hayvan', 'es:hayvan baba:hayvan is:hayvan cocuk:hayvan', 'Üstünde kedisinin ya da köpeğinin adı yazar.'),
    'kisiye-ozel-plaka-anahtarlik': ('yol ozel kucuk', 'baba es arkadas', 'is ben anne', 'Kendi plakası ve adıyla hazırlanır.'),
    '3-bolmeli-kumanda-duzenleyici': ('duzen', 'baba anne', 'es ben', 'Üç kumandayı tek yerde toplar.'),
    'xiaomi-smart-band-8-pro-9-pro-sarj-standi': ('duzen', 'ben:duzen is:duzen', 'arkadas:duzen es:duzen', 'Smart Band 8 Pro ve 9 Pro kullananlar için.'),
    'makyaj-pamugu-pamuklu-cubuk-organizer': ('bakim', 'anne', 'es:bakim arkadas:bakim ben:bakim', 'Pamuk ve çubuk için iki ayrı hazne.'),
    'kedili-kitap-ayraci': ('kucuk hayvan', 'arkadas es is cocuk', 'anne ben', 'Sayfaların arasından bakan kedi.'),
    'sonsuzluk-kupu-fidget-oyuncak': ('oyun kucuk', 'is arkadas ben', 'baba es', 'Masa başında elde katlanıp açılır.'),
    'taki-aksesuar-tepsisi': ('bakim kucuk', 'anne', 'es:bakim es:kucuk arkadas:bakim ben:bakim', 'Yüzük, küpe ve kolye için; tekli ya da set.'),
    'arac-guneslik-gozluk-tutucu': ('yol', 'baba is', 'anne es arkadas ben', 'Gözlüğü güneşliğe sabitler.'),
    'kemal-ataturk-imzali-anahtarlik': ('kucuk', 'baba anne is', 'es arkadas ben', 'Atatürk imzası formunda.'),
    'kisiye-ozel-telefon-standi-anahtarlik': ('ozel duzen kucuk', 'anne baba', 'is arkadas es ben', 'Çocukların adı ya da kendi adı yazılır; cepte anahtarlık, masada telefon tutucu.'),
    'doldurulabilir-ice-roller-buzlu-yuz-masaj-aparati': ('bakim', 'anne', 'es:bakim arkadas:bakim ben:bakim', 'Suyla doldurulup dondurulur, tekrar kullanılır.'),
    'cizgili-dekor-tepsi-seti': ('ev', 'anne es', 'ben', 'Tepsi, vazo, kapaklı kutu ve ev mumluk bir arada.'),
    'kitsune-kurt-maske-boyanabilir': ('oyun', 'ben arkadas', 'es:oyun is:oyun cocuk:oyun', 'Beyaz gelir, kendi renkleriyle boyar.'),
    'dis-macunu-tup-sikacagi': None,
    'drenajli-lavabo-duzenleyici': None,
    '3-lu-dis-fircasi-dis-macunu-standi': None,
    '3-bolmeli-gunluk-ilac-kutusu': None,
}
# İsme özel tasarım sayfaları (isimli_v33143.SAYFA); adı, fiyatı ve görseli oradan gelir. Ürün kaydı olmadıkları için ayrı durur.
NAMED = {
    'kalemlik': ('ozel duzen', 'is arkadas cocuk', 'es anne baba ben', 'Kutunun önü isminin harflerinden oluşur.'),
    'organizer': ('ozel bakim', 'anne es:ozel es:bakim', 'arkadas:ozel arkadas:bakim ben:ozel ben:bakim', 'Fırçalar arkada, rujlar önde, ismi tam ortada.'),
    'taki': ('ozel bakim', 'anne es:ozel es:bakim', 'arkadas:ozel arkadas:bakim ben:ozel ben:bakim', 'Küpeleri baş harfine, kolyeleri üstteki çentiklere asılır.'),
    'bebek': ('ozel ev', 'bebek', '', 'Adı, doğum tarihi, saati, boyu ve kilosu baş harfinde.'),
}
CARE_WHO = ('anne', 'es:bakim arkadas:bakim ben:bakim')      # eşleştirmesi yazılmamış takı ve makyaj ürünleri
BY_CATEGORY = {'aydinlatma': 'ev', 'dekoratif-duvar': 'ev', 'gaming-masaustu': 'oyun duzen', 'ev-duzen': 'duzen', 'taki-makyaj': 'bakim', 'hediye-kisiye-ozel': 'kucuk',
               'anahtarlik-aksesuar': 'kucuk', 'oyun-oyuncak': 'oyun', 'pet-urunleri': 'hayvan'}

FAQ = [
    ('Hediye ne zaman hazır olur?', 'Hazır katalog ürünleri sipariş onayından sonra genellikle 1–3 iş gününde üretilip kargoya verilir. Kişiye özel ürünlerde süre tasarıma göre değişir; belirli bir güne yetişmesi gerekiyorsa siparişte tarihi yazın.'),
    ('Kargo ücreti fiyata dâhil mi?', 'Hayır. Kargo ücreti teslimat sırasında alıcı tarafından ödenir. Kuşadası’nda elden teslim alabilirsiniz.'),
    ('Üstüne isim yazdırabilir miyim?', '“Kişiye özel” etiketi olan ürünlerde evet. İsim, plaka ya da fotoğrafı siparişte iletirsiniz. Kişiye özel üretilen ürünler iade kapsamında değildir.'),
    ('Çok sayıda hediye gerekiyorsa?', 'İş yeri, düğün ya da etkinlik için adetli üretim yapıyoruz. Adet ve logoyu kurumsal üretim sayfasından gönderin.'),
]


def _chips(esc, key, legend, items, chosen):
    return (f'<div class="hb-panel" id="hb-{key}" role="group" aria-label="{esc(legend)}">'
            + ''.join(f'<button type="button" data-v="{k}" aria-pressed="{"true" if k == chosen else "false"}">{esc(t[:1].upper() + t[1:])}</button>' for k, t in items) + '</div>')


def body_html(esc, cards, prefix, asset_version):
    """cards: [{slug,name,price,value,personal,featured,href,img,srcset,loves,who,also,why}]"""
    W, L, B = dict(WHO), dict(LOVES), dict(BUDGET)
    who, love, budget = DEFAULT
    limit = float(budget) or float('inf')
    suits = lambda c, k: who in c[k].split() or f'{who}:{love}' in c[k].split()
    may = lambda c: suits(c, 'who') or suits(c, 'also')
    fits = lambda c: love in c['loves'].split() and c['value'] <= limit
    cards = sorted(cards, key=lambda c: (not may(c), not fits(c), -suits(c, 'who'), -c['personal'], -c['value']))
    items = ['', '']                                          # seçime tam uyanlar, aynı kişiye uygun diğerleri
    for i, c in enumerate(cards):
        items[not (may(c) and fits(c))] += (f'<li data-s="{esc(c["loves"])}" data-k="{esc(c["who"])}" data-a="{esc(c["also"])}" data-f="{c["value"]:g}" data-o="{c["personal"]}" data-n="{c["featured"]}"{"" if may(c) and c["value"] <= limit else " hidden"}>'
                  f'<a href="{esc(c["href"])}"><img src="{esc(c["img"])}" srcset="{esc(c["srcset"])}" sizes="(max-width:760px) 46vw, (max-width:1100px) 30vw, 24vw" width="1000" height="760" alt="{esc(c["name"])}" loading="{"eager" if i < 3 else "lazy"}" decoding="async">'
                  f'<span class="hb-text"><strong>{esc(c["name"])}</strong><small>{esc(c["why"])}</small></span><span class="hb-foot"><b>{esc(c["price"]).replace(" başlayan fiyatlarla", " <small class=\"fiyat-bas\">başlayan fiyatlarla</small>")}</b>{"<em>Kişiye özel</em>" if c["personal"] else ""}</span></a></li>')
    tam = sum(may(c) and fits(c) for c in cards)
    diger = sum(may(c) and c['value'] <= limit for c in cards) - tam
    word = lambda key, text: f'<button type="button" class="hb-word" data-key="{key}" aria-controls="hb-{key}" aria-expanded="{"true" if key == "kime" else "false"}">{esc(text)}</button>'
    faq = ''.join(f'<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for q, a in FAQ)
    only, notes = (esc(json.dumps(x, ensure_ascii=False, separators=(',', ':'))) for x in (ONLY, NOTES))
    return f'''<div class="hb" data-hediye data-only="{only}" data-notes="{notes}">
<section class="hb-hero"><div class="shell"><h1>Hediye bulucu</h1><p class="hb-hint">Altı çizili yerlere dokunup değiştirin, öneriler hemen yenilenir.</p>
<p class="hb-say"><span>{word("kime", W[who])} için hediye arıyorum.</span> <span>{word("sever", L[love])} <span data-hb-verb>seviyor</span>.</span> <span>Bütçem {word("butce", B[budget])}.</span></p>
<div class="hb-panels">{_chips(esc, "kime", "Kime alıyorsunuz?", WHO, who)}{_chips(esc, "sever", "Neyi sever?", LOVES, love)}{_chips(esc, "butce", "Bütçe", BUDGET[-1:] + BUDGET[:-1], budget)}</div></div></section>
<section class="hb-results shell" aria-labelledby="hb-status"><div class="hb-head"><h2 id="hb-status" role="status" aria-live="polite">Seçiminize tam uyan {tam} hediye</h2><p data-hb-note>Fiyatlar tekli üründür, kargo alıcıya ait.</p></div>
<noscript><style>.hb-list li[hidden]{{display:block!important}}.hb-panels{{display:none}}</style></noscript>
<ul class="hb-list hb-tam">{items[0]}</ul></section>
<section class="hb-rest" aria-labelledby="hb-rest-title"><div class="shell"><div data-hb-rest><div class="hb-head"><h2 id="hb-rest-title">Aynı kişiye uygun {diger} hediye daha</h2></div>
<ul class="hb-list hb-diger">{items[1]}</ul></div>
<div class="hb-more"><p>İçinize sinen çıkmadı mı? Kime aldığınızı yazın, birlikte bulalım.</p><a class="primary-cta" data-hb-wa href="https://wa.me/905302466903" rel="noopener" target="_blank">WhatsApp’tan sorun</a><a class="secondary-cta" href="{prefix}urunler/">Tüm ürünleri görün</a></div></div></section>
<section class="hb-own shell"><h2>Listede yoksa sıfırdan yaparız.</h2><ul>
<li><a href="{prefix}litofan-lamba/"><strong>Fotoğraflarından gece lambası</strong><span>4 ya da 5 fotoğraf yükleyin, lambayı 3B görün.</span></a></li>
<li><a href="{prefix}kisiye-ozel-3d-figur/"><strong>Fotoğraftan 3D figür</strong><span>Sevdiğiniz birinin ya da hayvanınızın figürü; fiyatı teklifle.</span></a></li>
<li><a href="{prefix}ozel-uretim/"><strong>Aklınızdaki fikir</strong><span>Eskiz, fotoğraf ya da ölçüden özel üretim.</span></a></li>
<li><a href="{prefix}kurumsal/"><strong>Adetli hediye</strong><span>İş yeri, düğün ve etkinlik için logolu üretim.</span></a></li></ul></section>
<section class="hb-faq shell"><h2>Sık sorulanlar</h2><div>{faq}</div></section></div>
<script defer src="{prefix}assets/js/hediye-bulucu.js?v={asset_version}"></script>'''
