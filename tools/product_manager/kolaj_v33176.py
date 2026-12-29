"""Ana sayfa girişi: ürün kolajı (v3.3.176). Her kurulumda katalogdan yeniden üretilir.
Yeni ürün, fiyat, indirim, yayından kaldırma, yeni kategori ve paneldeki "Öne çıkar" sırası kendiliğinden gelir; burada elle liste tutulmaz.
Betik ve stil assets/giris/ içinde hazır durur (kaynak: depo dışındaki giris-3b/, paketleyen giris-3b/derle.py)."""
import html, json, re

import isimli_v33143 as IS
import litofan_v33116 as LT

# İlk açılıştaki 14 yer, öne çıkma sırasıyla: ((x%, y%, genişlik, açı) yatay ekran, (x%, y%, genişlik, açı) dikey ekran). Son iki yer telefonda yok.
YER = [((21.9, 43.5, 285, -8), (20.5, 22.5, 124, -7)), ((78, 45.5, 290, 8), (80, 71, 128, 7)), ((84.9, 80.5, 238, -7), (82.5, 85.5, 100, -6)), ((9.3, 78, 230, 10), (13.5, 70, 90, 8)), ((28.5, 79.5, 198, -8), (44.5, 71.5, 98, -6)),
       ((8.3, 17, 195, -7), (14, 9, 96, -7)), ((91.3, 17.6, 195, 12), (87.5, 23.5, 88, 9)), ((64.2, 82.5, 192, 7), (49, 85.5, 96, 5)), ((69.2, 11.6, 188, -8), (84, 8.5, 100, 7)), ((28.7, 13.2, 178, 5), (47, 7, 98, 4)), ((45.6, 87.3, 180, 8), (17, 84, 100, -7)),
       ((94.2, 49, 152, -6), (56, 20.5, 82, -5)), ((49.7, 8.8, 150, -3), None), ((4.9, 45.5, 150, 7), None)]
# Panelde 14'ten az ürün öne çıkarılmışsa kalan yerler bu sırayla dolar (yayından kalkan atlanır), sonra katalog sırası.
YEDEK = ('litofan-lamba', 'isimli-makyaj-organizeri', 'isimli-kalemlik', 'dekoratif-lale', 'spiral-masa-lambasi', 'kitsune-kurt-maske-boyanabilir', 'cerceveli-dalga-lamba', 'dekoratif-mumluk', 'heykel-bust-masa-lambasi', 'dekoratif-tavsan-obje', 'kaktus-kulaklik-saat-standi', 'taki-aksesuar-tepsisi', 'dekoratif-kus-obje', 'flexi-kopekbaligi-anahtarlik')
# Müşterinin sitede tasarladığı ürünler: düğmede "Tasarla" yazar.
OZEL = {'litofan-lamba': 'Fotoğrafların gece lambasının yüzlerine işlenir, ışık yanınca ortaya çıkar.', 'isimli-kalemlik': 'Önü isminin harflerinden oluşan masa kalemliği.', 'isimli-makyaj-organizeri': 'Fırçalar arkada, rujlar önde, ismin ortada.',
        'isimli-taki-standi': 'Baş harfin küpe panosu, ismin önünde.', 'bebek-dogum-harfi': 'Doğum tarihi, saati, boyu ve kilosu baş harfinde.'}
# Kategori çubuğundaki kısa adlar (anahtar, kısa ad, tam ad). Burada olmayan yeni kategori çubuğa kendi adıyla eklenir.
KAT = {a: (b, t) for a, b, t in (('dekoratif-duvar', 'Dekor', 'Dekoratif & Duvar'), ('aydinlatma', 'Aydınlatma', 'Aydınlatma'), ('hediye-kisiye-ozel', 'Hediye', 'Hediye & Kişiye Özel'), ('gaming-masaustu', 'Masaüstü', 'Gaming & Masaüstü'), ('anahtarlik-aksesuar', 'Anahtarlık', 'Anahtarlık & Aksesuar'), ('pratik-fonksiyonel', 'Pratik', 'Pratik & Fonksiyonel'), ('ev-duzen', 'Ev', 'Ev & Düzen'), ('taki-makyaj', 'Makyaj', 'Takı & Makyaj'), ('oyun-pet', 'Oyuncak ve pet', 'Oyuncak & Pet'))}
BIRLIK = {'oyun-oyuncak': 'oyun-pet', 'pet-urunleri': 'oyun-pet'}

_e = lambda s: html.escape(str(s), quote=True)
_tl = lambda n: f'{int(n):,}'.replace(',', '.')
_duz = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).strip()
_ik = lambda yol, sinif='': f'<svg{f" class={chr(34)}{sinif}{chr(34)}" if sinif else ""} viewBox="0 0 24 24" aria-hidden="true">{yol}</svg>'


def _fiyat(ad, p, kart):
    """(kart üstündeki kısa fiyat, penceredeki tam fiyat). Katalog kartında ne yazıyorsa o; indirimde yeni fiyat öne geçer."""
    fy = re.search(r'catalog-card-price">(.*?)</span>\s*(?:<a|</div>)', kart, re.S)[1]
    eski = re.search(r'<(del|s)\b.*?</\1>', fy, re.S)
    tam = kisa = _duz(re.sub(r'<(del|s)\b.*?</\1>', '', fy, flags=re.S))
    if eski:
        kisa = re.search(r'[\d.]+(?:–[\d.]+)? TL', tam)[0]
        tam = f'{kisa} (indirimden önce {_duz(eski[0])})'
    if 'başlayan' in tam:
        f = {'isimli-kalemlik': [x[1] for x in IS.FIYAT['kalemlik']], 'litofan-lamba': list(LT.PRICES.values())}.get(ad) or [int(m.replace('.', '')) for o in p.get('options') or [] for m in re.findall(r'([\d.]+) TL', o)]
        kisa = f'{re.search(r"[\d.]+", tam)[0]} TL’den başlayan' if not f else f'{_tl(min(f))}–{_tl(max(f))} TL' if min(f) != max(f) else f'{_tl(f[0])} TL'
    return kisa, tam


def urunler(root):
    """Ürünler sayfasındaki kartlar: yeni kurulan katalogla aynı ürün, ad, fiyat ve görsel."""
    katalog = (root / 'urunler/index.html').read_text(encoding='utf-8')
    veri = {p['slug']: p for p in json.loads((root / 'data/products.json').read_text(encoding='utf-8'))}
    cikti = []
    for a in re.findall(r'<article\b.*?</article>', katalog, re.S):
        yol = re.search(r'href="\.\./([^"]+)"', a)[1]
        ad = yol.strip('/').split('/')[-1]
        p = veri.get(ad, {})
        kat = re.search(r'data-category="([^" ]+)[^"]*"', a)[1]      # ilk yazılan asıl kategoridir
        kisa, tam = _fiyat(ad, p, a)
        gorsel = re.search(r'srcset="([^"]+)"', a) or re.search(r'<img[^>]*\ssrc="([^"]+)"', a)
        cikti.append(dict(ad=ad, yol=yol, kat=BIRLIK.get(kat, kat), etiket=_duz(re.search(r'catalog-card-category">(.*?)</span>', a, re.S)[1]), isim=_duz(re.search(r'<h3>(.*?)</h3>', a, re.S)[1]), kisa=kisa, tam=tam,
                          gorsel=gorsel[1].replace('../', ''), acik=_duz(p.get('card_description') or p.get('description') or OZEL.get(ad, '')), one='data-featured="1"' in a, sira=p.get('featured_order'), kno=int(re.search(r'data-order="(\d+)"', a)[1])))
    return cikti


def vitrin(U):
    """İlk açılıştaki ürünler: önce panelde öne çıkarılanlar (panelde verilen sırayla), boş kalan yerlere YEDEK, sonra katalog sırası."""
    one = sorted((u for u in U if u['one']), key=lambda u: (0, int(u['sira']), 0) if str(u['sira'] or '').isdigit() else (1, 0, u['kno']))
    ad = {u['ad']: u for u in U}
    return list(dict.fromkeys(u['ad'] for u in one + [ad[x] for x in YEDEK if x in ad] + U))[:len(YER)]


def _kart(u, i, yer):
    ilk = u['gorsel'].split(' ')[0]
    ort = f'alt="{_e(u["isim"])}" width="1000" height="760" sizes="(max-width:760px) 40vw, 19vw"'
    if yer:                                                       # ilk açılışta görünen: resmi sayfayla birlikte iner
        y, d = yer
        sinif = 'kj-k kj-v' + ('' if d else ' kj-gz')
        stil = (f' style="--x:{y[0]};--y:{y[1]};--w:{y[2]};--r:{y[3]};' + (f'--px:{d[0]};--py:{d[1]};--pw:{d[2]};--r2:{d[3]};' if d else '')
                + f'--fx:{3 + i * 7 % 5};--fy:{5 + i * 5 % 5};--fr:{.5 + i * 3 % 4 * .3:.1f};--sure:{5.2 + i * 11 % 9 * .45:.2f}s;--bas:-{i * 1.7 % 9:.1f}s"')
        im = f'<img src="{ilk}" srcset="{_e(u["gorsel"])}" {ort} decoding="sync"' + (' fetchpriority="high"' if y[2] > 280 else '') + ('' if d else ' loading="lazy"') + '>'
    else:                                                         # ötekiler: betik gerekince indirir
        sinif, stil, im = 'kj-k kj-y is-yok', '', f'<img data-src="{ilk}" data-srcset="{_e(u["gorsel"])}" {ort} decoding="async" loading="eager">'
    ek = (f' data-tam="{_e(u["tam"])}"' if u['tam'] != u['kisa'] else '') + (' data-git="Tasarla"' if u['ad'] in OZEL else '')
    return (f'<li class="{sinif}" data-t="{_e(u["kat"])}"{" data-lamba" if u["ad"] == "litofan-lamba" else ""}{stil}><span class="kj-iy"><a class="kj-a" href="{_e(u["yol"])}" data-ad="{_e(u["isim"])}" data-acik="{_e(u["acik"])}"{ek}>'
            f'<span class="kj-yuz">{im}<span class="kj-fiyat">{_e(u["kisa"])}</span></span></a></span></li>')


def bolum(root):
    U = urunler(root); V = vitrin(U); n = len(U)
    var = {u['kat'] for u in U}
    kat = [(a, *KAT[a]) for a in KAT if a in var] + [(a, b, b) for a, b in {u['kat']: u['etiket'] for u in U if u['kat'] not in KAT}.items()]
    dugme = f'<button type="button" data-k="" aria-pressed="true">Tümü <i>{n}</i></button>' + ''.join(f'<button type="button" data-k="{_e(a)}" data-ad="{_e(t)}" aria-pressed="false">{_e(b)} <i>{sum(u["kat"] == a for u in U)}</i></button>' for a, b, t in kat)
    sirali = sorted(U, key=lambda u: V.index(u['ad']) if u['ad'] in V else len(YER))
    kartlar = ''.join(_kart(u, i, YER[i] if i < len(V) else None) for i, u in enumerate(sirali))
    foto = ''.join(f'<label><input type="radio" name="kj-adet" value="{x}" data-fiyat="{_tl(LT.PRICES[x])} TL"{" checked" if x == 5 else ""}>{x} fotoğraf</label>' for x in (4, 5))
    ac, kapa = '<path d="M3 8V3h5"/><path d="M16 3h5v5"/><path d="M21 16v5h-5"/><path d="M8 21H3v-5"/>', '<path d="M8 3v5H3"/><path d="M21 8h-5V3"/><path d="M16 21v-5h5"/><path d="M3 16h5v5"/>'
    return f'''<section class="kj" data-kolaj aria-labelledby="kj-bas"><div class="kj-sahne">
<div class="kj-halka" aria-hidden="true"></div><div class="kj-orta"><div class="kj-basl"><h1 id="kj-bas">Atölyeden <em>çıkanlar.</em><span class="sr-only"> Kuşadası’ndan kişiye özel 3D baskı</span></h1><p class="kj-secili" aria-live="polite"><em></em><span></span></p></div><button class="kj-dug" type="button" aria-expanded="false">{_ik(ac, "kj-ik")}<span class="kj-et"><span>{n} ürünü gör</span><span>Vitrine dön</span><span>{n} ürüne dön</span></span></button><a class="kj-tasarla" href="#tasarla">Kendin tasarla</a></div>
<ul class="kj-kartlar">{kartlar}</ul>
<div class="kj-alt"><p>{_ik('<path d="M12 21.500s7-6.200 7-11.500a7 7 0 1 0-14 0c0 5.300 7 11.500 7 11.500z"/><circle cx="12" cy="10" r="2.400"/>')}Kuşadası’nda 3D baskı atölyesi</p><button class="kj-dur" type="button" aria-label="Hareketi durdur">{_ik('<path d="M9 7v10M15 7v10"/>', "du")}{_ik('<path d="M9 7l8 5-8 5z"/>', "oy")}</button></div></div>
<button class="kj-daha" type="button" hidden></button><a class="kj-son" href="urunler/">Ürünler sayfasında ara</a>
<div class="kj-katray"><div class="kj-kat" role="group" aria-label="Kategori seç"><button class="kj-vit" type="button">{_ik(kapa)}Vitrine dön</button>{dugme}</div></div>
<div class="kj-ray"><button class="kj-don" type="button">Vitrine dön</button></div>
<dialog class="kj-d" aria-labelledby="kj-d-ad"><div class="kj-perde"></div><div class="kj-d-ic"><div class="kj-d-foto"><img class="kj-d-img" width="1000" height="760" alt="" draggable="false"><img class="kj-kapali" width="1200" height="800" alt="" draggable="false" data-src="assets/images/litofan/ev-kapali.webp"><button class="kj-isik" type="button" role="switch" aria-checked="false"><span>Işığı yak</span><i aria-hidden="true"></i></button></div><div class="kj-d-yazi"><h2 id="kj-d-ad"></h2><p class="kj-d-acik"></p><fieldset class="kj-adet"><legend class="sr-only">Kaç fotoğraf</legend>{foto}</fieldset><p class="kj-d-fiyat" aria-live="polite"></p><a class="kj-git" href="urunler/">Ürünü incele</a></div></div><div class="kj-ust"><p class="kj-sira"></p><button type="button" data-gec="-1" aria-label="Önceki ürün">{_ik('<path d="M15 5l-7 7 7 7"/>')}</button><button type="button" data-gec="1" aria-label="Sonraki ürün">{_ik('<path d="M9 5l7 7-7 7"/>')}</button><button class="kj-kapat" type="button" aria-label="Kapat">{_ik('<path d="M5 5l14 14M19 5L5 19"/>')}</button></div></dialog></section>'''
