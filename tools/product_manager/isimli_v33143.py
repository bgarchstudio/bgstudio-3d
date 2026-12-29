"""İsme özel ürünler: dört tasarım sayfası ve hepsini gösteren /isme-ozel-hediyeler/ sayfası (v3.3.144).

Sipariş, litofan lambayla aynı yoldan gelir (assets/js/isimlik-tasarla.js).
FIYAT boşken fiyat yazılmaz ve Google'a ürün fiyatı verilmez; sayı yazılınca kartta, sayfada, sorularda ve şemada birlikte çıkar.
YAYINDA False iken sayfalar üretilir ama arama motorlarına kapalıdır; menüde, ana sayfada, ürünler sayfasında ve site haritasında yer almaz.
Görseller tasarım sayfasındaki 3B modelin Blender çekiminden, Gemini'de sahnelendi (taslaklar/isimli-urunler/gorsel-araclari/foto_koy.py).
"""
import json
import re
from pathlib import Path

YAYINDA = True      # 25.12.2026'da kullanıcının onayıyla açıldı
# TL, kargo hariç; kullanıcı 25.12.2026'da belirledi. Harf sayısına göre değişen üründe [(en çok kaç harf, fiyat), ...], tek fiyatta sayı, bilinmiyorsa None.
FIYAT = {'kalemlik': [(3, 799), (5, 899), (8, 999)], 'organizer': 899, 'taki': 999, 'bebek': 1999}

WA_SVG = '''<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2Zm0 18.200a8.200 8.200 0 0 1-4.200-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8s-.4-.1-.6.100-.6.800-.8 1-.3.200-.5.100a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.300-.4.700-1.300a.5.500 0 0 0 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.300 2.900 2.900 0 0 0-.9 2.200 5.100 5.100 0 0 0 1.100 2.700 11.600 11.600 0 0 0 4.400 3.900c1.600.7 2.300.8 3.100.6a2.600 2.600 0 0 0 1.700-1.200 2.100 2.100 0 0 0 .2-1.200c-.1-.1-.3-.2-.6-.3Z"/></svg>'''
GORSEL = 'assets/images/isimli/'
SAYFA = {
    'kalemlik': dict(
        yol='/isimli-kalemlik/', menu='Kalemlik', etiket='Çalışma masası', h1='İsimli kalemlik',
        title='İsimli Kalemlik: Harflerden 3D Masa Kalemliği | BG Studio 3D',
        aciklama='Kutunun önü isminin harflerinden oluşan kişiye özel kalemlik. Adını yaz, rengini seç, 3B çevirip gör, WhatsApp’tan sipariş ver.',
        giris='Kutunun önünü isminin harfleri kaplar, üstünden de biraz taşar. Adını yaz, rengini seç, her yönden bak.',
        kart='Önü isminin harflerinden oluşan masa kalemliği.', yer='ADINI YAZ', buyuk='characters', ic=('Dolu', 'Boş'), sekme='Harfler',
        foto=('Bebek mavisi, DENIZ yazılı isimli kalemlik; içinde kalemler, makas ve cetvel', 'Sarı üzerine siyah harflerle EMRE yazılı isimli kalemlik'),
        ozellik=('Kalemliğin ayrıntıları', [('Harfler boydan boya', 'İsim kutunun üzerine yazılmaz; ön yüzü harflerin kendisi oluşturur.'), ('Boyu isme göre', '3 harfte 12 cm, 4 harfte 15 cm, 5 harfte 18,5 cm, 6 harfte 21,5 cm, 7 ve 8 harfte 24 cm.'), ('Bölmeli', '4 harfe kadar 3, 5 ve 6 harfte 4, daha uzun isimlerde 5 göz.'), ('Tek ya da iki renk', 'Harfler gövdeyle aynı renkte olabilir ya da öne çıkan ikinci bir renkte.')]),
        olcu=[('Genişlik', '12–24 cm, harf sayısına göre'), ('Derinlik', '7,8 cm'), ('Yükseklik', '7,9 cm'), ('İsim', 'En çok 8 karakter')],
        soru=[('Türkçe harf yazabilir miyim?', 'Yazabilirsin; harfler düz basılır: AYŞE, AYSE olur. Yazarken önizlemede aynen görürsün.'), ('Uzun isimler sığar mı?', 'En çok 8 karakter sığar. Daha uzun isimlerde kısaltma ya da lakap güzel durur.')]),
    'organizer': dict(
        yol='/isimli-makyaj-organizeri/', menu='Organizer', etiket='Makyaj masası', h1='İsimli makyaj organizeri',
        title='İsimli Makyaj Organizeri, Kişiye Özel 3D | BG Studio 3D',
        aciklama='İsmin kabartma yazılı, iki katlı ve 7 gözlü makyaj organizeri. Fırça, ruj ve maskaranı düzenle; adını yaz, rengini seç, 3B gör.',
        giris='Arkada fırçalar, önde rujlar ve küçük şeyler. İsmin tam ortada kabartma. Adını yaz, rengini seç, her yönden bak.',
        kart='Fırçalar arkada, rujlar önde, ismin ortada.', yer='ADINI YAZ', buyuk='characters', ic=('Dolu', 'Boş'), sekme='Harfler',
        foto=('Pembe, SELIN yazılı isimli makyaj organizeri; içinde fırçalar, rujlar ve oje', 'Kırık beyaz üzerine altın harflerle NAZ yazılı makyaj organizeri'),
        ozellik=('Organizerin ayrıntıları', [('İki kat, 7 göz', 'Arkada uzun fırçalar için 3 derin göz, önde ruj, oje ve küçük ürünler için 4 göz.'), ('Kabartma isim', 'İsim arka katın ortasında durur, önü dolunca da okunur.'), ('Masada da işe yarar', 'Kalem, not kâğıdı ve ataş için çalışma masasında da kullanılır.'), ('Tek ya da iki renk', 'İsim gövdeyle aynı renkte ya da ikinci bir renkte basılır.')]),
        olcu=[('Genişlik', '20 cm'), ('Derinlik', '11,2 cm'), ('Yükseklik', '10 cm, ön kat 4,6 cm'), ('İsim', 'En çok 8 karakter')],
        soru=[('Türkçe harf yazabilir miyim?', 'Yazabilirsin; harfler düz basılır: GÜL, GUL olur. Yazarken önizlemede aynen görürsün.'), ('Fırçalar ve makyaj ürünleri dahil mi?', 'Hayır. Görsellerdeki ürünler nasıl kullanıldığını göstermek için; sana organizer gelir.')]),
    'taki': dict(
        yol='/isimli-taki-standi/', menu='Takı standı', etiket='Takılar', h1='İsimli takı standı',
        title='İsimli Takı Standı: Küpe ve Kolye Askısı | BG Studio 3D',
        aciklama='Baş harfin küpe panosu, ismin önünde. 25 cm’lik kişiye özel takı standını tasarla, renklerini seç, 3B gör, WhatsApp’tan sipariş ver.',
        giris='Küpelerin harfin deliklerine, kolyelerin üstteki çentiklere asılır; ismin önünde durur. Adını yaz, renklerini seç.',
        kart='Baş harfin küpe panosu, ismin önünde.', yer='Adını yaz', buyuk='words', ic=('Takılı', 'Boş'), sekme='İsim',
        foto=('Yeşil M harfi üzerinde küpe ve kolyeler, önünde beyaz Melis yazılı isimli takı standı', 'Lila A harfi biçiminde, Ada yazılı isimli takı standı'),
        ozellik=('Standın ayrıntıları', [('Harfin her yeri küpelik', 'Delik sayısı harfe göre değişir; tasarımını yapınca kaç delik olduğu yazar.'), ('Kolye çentikleri', 'Kolyeler harfin üst kenarındaki çentiklere asılır, birbirine dolanmaz.'), ('Türkçe isim', 'Öndeki isim ğ, ş, ç gibi harflerle yazılır; büyük harf düzdür: Şule için S.'), ('Vidasız', 'Harf ve isim tabandaki yuvalara geçer, yapıştırıcı gerekmez.')]),
        olcu=[('Yükseklik', '25 cm'), ('Genişlik', 'Harfe göre değişir, tasarlarken yazar'), ('Parça', 'Taban, harf ve isim'), ('İsim', 'En çok 12 karakter')],
        soru=[('Hangi küpeler takılır?', 'Çivili küpeler harfin deliklerine takılır.'), ('Takılar dahil mi?', 'Hayır. Görsellerdeki küpe ve kolyeler örnek; sana stand gelir.')]),
    'bebek': dict(
        yol='/bebek-dogum-harfi/', menu='Bebek harfi', etiket='Bebek odası', h1='Doğum bilgili bebek harfi',
        title='Doğum Bilgili Bebek Harfi, Kişiye Özel | BG Studio 3D',
        aciklama='Bebeğin adı, doğum tarihi, saati, boyu ve kilosu 30 cm’lik baş harfinin üzerinde kabartma. Bilgileri yaz, 3B gör, WhatsApp’tan sipariş ver.',
        giris='Adı, doğum tarihi, saati, boyu ve kilosu harfin üzerinde kabartma olur. Bilgileri yaz, harfin şekline göre kendisi yerleşir.',
        kart='Doğum tarihi, saati, boyu ve kilosu baş harfinde.', yer='Bebeğin adı', buyuk='words', ic=None, sekme='Kabartma',
        foto=('Pembe M harfi üzerinde Mira adı, doğum tarihi, saati, boyu, kilosu ve uyuyan tavşan', 'Mavi A harfi üzerinde Atlas adı, doğum bilgileri ve uyuyan ayıcık'),
        ozellik=('Harfin üzerinde neler var?', [('Adı', 'El yazısıyla, harfin önünden geçer; Türkçe harfler korunur.'), ('Tarih, saat ve burç', 'Saatin kolları doğum anını gösterir, burç tarihten kendiliğinden gelir.'), ('Boy ve kilo', 'Boyu cetvelin, kilosu minik ayak izlerinin yanında.'), ('Uyuyan arkadaşı', 'Kedi, ayıcık ya da tavşan; istersen hiçbiri. Boş bıraktığın bilgi basılmaz.')]),
        olcu=[('Yükseklik', '30 cm'), ('Kalınlık', '3 cm, isim biraz daha önde'), ('Genişlik', 'Harfe göre, en çok 28 cm'), ('Duruş', 'Rafta kendi başına durur, tek parça')],
        soru=[('Doğum bilgilerinin hepsi gerekli mi?', 'Hayır. Bilmediğin ya da istemediğin alanı boş bırak, o bilgi harfe basılmaz.'), ('Ç, Ş gibi harflerle başlayan isimlerde ne olur?', 'Büyük harf düz basılır (Çınar için C), önündeki isim Türkçe harfiyle yazılır.')]),
}
HUB = dict(yol='/isme-ozel-hediyeler/', title='İsme Özel Hediyeler: 3D İsimli Tasarımlar | BG Studio 3D', h1='İsme özel hediyeler',
           aciklama='İsimli kalemlik, makyaj organizeri, takı standı ve doğum bilgili bebek harfi. Adını yaz, rengini seç, 3B gör, WhatsApp’tan sipariş ver.',
           giris='Adını yaz, rengini seç, ekranda çevirip gör. Beğendiğin tasarımı Kuşadası’ndaki atölyemizde senin için basalım.')


def tl(n):
    return f'{n:,}'.replace(',', '.') + ' TL'


def dilimler(k):
    """[('3 harf', 799), ('4–5 harf', 899), ...]; tek fiyatlı üründe boş liste."""
    if not isinstance(FIYAT[k], list):
        return []
    alt = [3] + [n + 1 for n, _ in FIYAT[k][:-1]]
    return [(f'{a} harf' if a == n else f'{a}–{n} harf', f) for a, (n, f) in zip(alt, FIYAT[k])]


def fiyat_kisa(k):
    """Kartta: '899 TL' ya da '799 TL’den başlayan fiyatlarla'."""
    return f'{tl(FIYAT[k][0][1])}’den <small class="fiyat-bas">başlayan fiyatlarla</small>' if dilimler(k) else tl(FIYAT[k])


KARGO = 'Siparişin onaylandıktan sonra en geç 3 iş günü içinde kargoya verilir.'      # kullanıcı, 25.12.2026


def sorular(k):
    tutar = ', '.join(f'{a} {tl(f)}' for a, f in dilimler(k)) or (FIYAT[k] and tl(FIYAT[k]))
    ucret = f'{tutar}. Kargo ücreti alıcıya aittir.' if FIYAT[k] else 'Fiyatı tasarımın gelince WhatsApp’tan yazarız.'
    return [('Nasıl sipariş veririm?', 'Tasarımını yap, adını ve WhatsApp numaranı yazıp “WhatsApp’tan gönder”e bas. Tasarımın bize ulaşır, onaylaşınca basmaya başlarız.'),
            ('Fiyatı nedir, ne zaman kargoya verilir?', f'{ucret} {KARGO}')] + SAYFA[k]['soru'] + [
            ('Ürün ekrandakiyle aynı mı olur?', 'Önizleme, baskıya gönderdiğimiz modelin kendisidir. Ekran ayarına göre renk tonu biraz değişebilir; yakından bakınca ince katman çizgileri görünür.')]


def foto_html(k, n, prefix, sizes, ek=''):
    g, alt = f'{prefix}{GORSEL}{k}{"" if n == 0 else "-2"}', SAYFA[k]['foto'][n]
    return f'<img src="{g}.webp" srcset="{g}-720.webp 720w, {g}.webp 1600w" sizes="{sizes}" width="1600" height="1200" alt="{alt}" {ek}decoding="async">'


def kartlar(prefix, haric=None, baslik='h3'):
    k_ = [k for k in SAYFA if k != haric]
    ic = ''.join(f'<a class="ozk-kart" href="{prefix}{SAYFA[k]["yol"][1:]}"><div class="ozk-foto">' + foto_html(k, 0, prefix, '(max-width:760px) 46vw, (max-width:1100px) 46vw, 24vw', 'loading="lazy" ' if haric or baslik == 'h3' else '')
                 + f'<span>{SAYFA[k]["etiket"]}</span></div><div class="ozk-ic"><{baslik}>{SAYFA[k]["h1"]}</{baslik}><p>{SAYFA[k]["kart"]}</p>'
                 f'<div class="ozk-alt">{"<strong>" + fiyat_kisa(k) + "</strong>" if FIYAT[k] else ""}<span>Tasarla</span></div></div></a>' for k in k_)
    return f'<div class="ozk-kartlar{" uc" if haric else ""}">{ic}</div>'


ADIMLAR = ('<ol class="ozk-adim"><li><b>İsmini yaz</b>Her harfte model yeniden kurulur; nasıl basılacağını o an görürsün.</li>'
           '<li><b>Rengini seç</b>Gövdeye bir renk, yazıya bir renk. Stoktaki filament renkleri listelenir.</li>'
           '<li><b>Gönder</b>Tasarımın koduyla bize ulaşır, WhatsApp’tan onaylaşır, basıp yollarız.</li></ol>')


def hub_html(prefix, version):
    return (f'<link rel="stylesheet" href="{prefix}assets/css/isimlik.css?v={version}">'
            f'<section class="shell ozk ozk-ust"><div class="ozk-bas"><h1>{HUB["h1"]}</h1><p>{HUB["giris"]}</p></div></section>'
            f'<section class="shell ozk" style="padding-top:0">{kartlar(prefix, baslik="h2")}<p class="ozk-kaynak">Görseller, basılacak 3B modellerden yapay zekâyla sahnelendi.</p></section>'
            f'<section class="shell ozk" aria-labelledby="ozk-nasil"><h2 id="ozk-nasil">Nasıl tasarlanıyor?</h2>{ADIMLAR}</section>')


ETIKET = {'kalemlik': ['Kalem kutusu', 'Çalışma masası', 'Öğretmen hediyesi'], 'organizer': ['Makyaj düzenleyici', 'Fırça', 'Ruj'],
          'taki': ['Küpelik', 'Kolye askısı', 'Takı askısı'], 'bebek': ['Bebek odası', 'Yenidoğan', 'Doğum hediyesi', 'Baş harf']}

# Ürünler sayfasında 'Hediye & Kişiye Özel' yanında bu kategorilerde de çıkar (kullanıcı, 29.12.2026)
EK_KATEGORI = {'kalemlik': ['gaming-masaustu', 'ev-duzen'], 'organizer': ['taki-makyaj'], 'taki': ['taki-makyaj'], 'bebek': ['dekoratif-duvar']}


def katalog():
    """Ürünler sayfasındaki kartlar; litofan lamba gibi ayrı ürün sayfası açılmaz, karta basan tasarım sayfasına gider."""
    if not YAYINDA:
        return []
    return [{'name': ' '.join(w[0].upper() + w[1:] for w in s['h1'].split()), 'slug': s['yol'].strip('/'), 'page_path': s['yol'][1:], 'category': 'hediye-kisiye-ozel', 'ek_kategoriler': EK_KATEGORI.get(k, []), 'card_description': s['kart'],
             'main_image': f'{GORSEL}{k}.webp', 'main_image_width': 1600, 'main_image_height': 1200, 'price_value': str(dilimler(k)[0][1] if dilimler(k) else FIYAT[k] or ''),
             'price_text': tl(FIYAT[k][0][1]) + '’den başlayan fiyatlarla' if dilimler(k) else tl(FIYAT[k]) if FIYAT[k] else '', 'material_ids': ['pla'],
             'tags': ['İsme özel', 'İsimli', 'Hediye'] + ETIKET[k], 'features': [], 'personalizable': True, 'sort_order': 2} for k, s in SAYFA.items()]


def alt_menu(prefix):
    """Alt bilgideki bağlantı."""
    return f'<a href="{prefix}isme-ozel-hediyeler/">İsme Özel Hediyeler</a>' if YAYINDA else ''


def alt_html(esc, k, prefix, renk_sayisi):
    s = SAYFA[k]
    ozellik = ''.join(f'<li><b>{a}</b>{b}</li>' for a, b in s['ozellik'][1])
    olcu = ''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in s['olcu'] + [('Malzeme', 'PLA, 3D baskı'), ('Renk', f'{renk_sayisi} renk')])
    faq = ''.join(f'<details{" open" if i == 0 else ""}><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for i, (q, a) in enumerate(sorular(k)))
    return f'''<section class="shell ozk" aria-label="Ürün görselleri"><div class="ozk-iki"><figure>{foto_html(k, 0, prefix, "(max-width:760px) 94vw, 48vw", 'loading="lazy" ')}</figure><figure>{foto_html(k, 1, prefix, "(max-width:760px) 94vw, 48vw", 'loading="lazy" ')}</figure></div>
<p class="ozk-kaynak">Görseller, basılacak 3B modelden yapay zekâyla sahnelendi; içindekiler ve çevresindeki eşyalar dahil değildir.</p></section>
<section class="shell ozk ozk-bilgi"><div><h2>{s["ozellik"][0]}</h2><ul>{ozellik}</ul></div>
<div><h2>Ölçü ve malzeme</h2><dl>{olcu}</dl><p>Kuru ya da hafif nemli bezle sil. PLA ısıyla yumuşar; kaloriferin üstüne ve güneşte kalan arabaya koyma. Kişiye özel üretildiği için <a href="{prefix}teslimat-iade/">kişiye özel ürün koşulları</a> geçerlidir.</p></div></section>
<section class="shell ozk ozk-soru"><h2>Sık sorulanlar</h2><div class="ltf-faq">{faq}</div></section>
<section class="shell ozk" aria-labelledby="ozk-diger"><h2 id="ozk-diger">Diğer isme özel ürünler</h2>{kartlar(prefix, k)}</section>'''


FIGUR = [('kedi', 'Kedi'), ('ayi', 'Ayıcık'), ('tavsan', 'Tavşan'), ('yok', 'Yok')]


def _harf_sec():
    return '<div class="isk-alan"><label class="isk-etiket" for="isk-harf">Büyük harf</label><select id="isk-harf" class="isk-kutu" data-isk="harf-sec"><option value="">İsmin baş harfi</option></select></div>'


def _bilgiler():
    def g(k, ad, tur, ek=''):
        return (f'<div class="isk-alan"><label class="isk-etiket" for="isk-{k}">{ad}</label><input id="isk-{k}" class="isk-kutu" data-isk="{k}" data-isk-yaz type="{tur}" '
                f'autocomplete="off" aria-describedby="isk-bilgi-not" {ek}></div>')
    figur = ''.join(f'<label><input type="radio" name="isk-figur" value="{k}"{" checked" if k == "kedi" else ""}><span>{a}</span></label>' for k, a in FIGUR)
    return ('<fieldset class="isk-bilgi"><legend class="isk-etiket">Doğum bilgileri</legend><div class="isk-ikiser">' + g('tarih', 'Tarih', 'date', 'min="1900-01-01"') + g('saat', 'Saat', 'time')
            + g('boy', 'Boy (cm)', 'text', 'inputmode="decimal" placeholder="52"') + g('kilo', 'Kilo (gram)', 'text', 'inputmode="decimal" placeholder="3370"')
            + '</div><p class="isk-not is-bad" id="isk-bilgi-not" data-isk="bilgi-not" role="status" hidden></p></fieldset>'
            '<div class="isk-ikiser"><div class="isk-alan"><label class="isk-etiket" for="isk-burc">Burç</label><select id="isk-burc" class="isk-kutu" data-isk="burc"><option value="">Tarihe göre</option></select></div>' + _harf_sec() + '</div>'
            f'<fieldset><legend class="isk-etiket">Uyuyan figür</legend><div class="isk-secenek">{figur}</div></fieldset>'
            '<p class="isk-not is-bad" data-isk="sigma" role="status" hidden></p>')


def renkler(root):
    """Stoktaki filament renkleri; panelden değişince sayfa da değişir."""
    satir = json.loads((Path(root) / 'data/colors.json').read_text(encoding='utf-8'))
    return [{k: r[k] for k in ('id', 'name', 'hex')} for r in sorted(satir, key=lambda r: r['sort_order']) if r['in_stock']]


def body_html(esc, prefix, version, endpoint, k, root):
    s, v = SAYFA[k], f'?v={version}'
    harfler = f' data-harfler="{prefix}assets/data/isimlik-harfler.json{v}"' if k in ('kalemlik', 'organizer') else ''
    menu = ''.join(f'<a href="{prefix}{x["yol"][1:]}"{" aria-current=page" if n == k else ""}>{x["menu"]}</a>' for n, x in SAYFA.items())
    ic = (f'<div class="isk-ikili isk-ic" role="group" aria-label="Önizleme"><button type="button" data-isk-ic="dolu" aria-pressed="true">{s["ic"][0]}</button>'
          f'<button type="button" data-isk-ic="bos" aria-pressed="false">{s["ic"][1]}</button></div>') if s['ic'] else ''
    alanlar = _bilgiler() if k == 'bebek' else _harf_sec() if k == 'taki' else ''
    kutu = ''.join(f'<li><span>{a}</span><b>{tl(f)}</b></li>' for a, f in dilimler(k))
    fiyat = (f'<ul class="isk-dilim" data-isk="dilim" aria-label="Harf sayısına göre fiyat">{kutu}</ul>' if kutu else '') + (f'<p class="isk-fiyat" aria-live="polite"><strong data-isk="fiyat">{fiyat_kisa(k).split(" <small")[0]}</strong> <span data-isk="fiyatEk">{"başlayan fiyatlarla, " if dilimler(k) else ""}kargo hariç</span></p>' if FIYAT[k] else '')
    ucret = esc(json.dumps(FIYAT[k] if dilimler(k) else [[99, FIYAT[k]]])) if FIYAT[k] else ''
    soz = KARGO + ' ' + ('Adın, numaran ve bebeğin yazdığın bilgileri' if k == 'bebek' else 'Tasarımın, adın ve numaran')
    veri = json.dumps(renkler(root), ensure_ascii=False).replace('</', '<\\/')
    cdn = 'https://cdn.jsdelivr.net/npm/three@0.170.0/'      # sahne dosyaları art arda değil, birlikte iner
    dosya = [cdn + 'build/three.module.js', cdn + 'examples/jsm/environments/RoomEnvironment.js', cdn + 'examples/jsm/utils/BufferGeometryUtils.js', f'{prefix}assets/js/isimlik-sahne.js', f'{prefix}assets/js/yuzey.js']
    onyukle = ''.join(f'<link rel="modulepreload" href="{u}">' for u in dosya)
    return f'''<link rel="stylesheet" href="{prefix}assets/css/isimlik.css{v}">
<script type="importmap">{{"imports":{{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}}}</script>{onyukle}
<section class="isk isk-{k}" data-isimlik="{k}"{harfler} data-fiyat="{ucret}" data-upload-endpoint="{esc(endpoint)}" aria-labelledby="isk-baslik">
<div class="shell">
<nav class="isk-urunler" aria-label="Kendin tasarla">{menu}</nav>
<div class="isk-bas"><h1 id="isk-baslik">{s["h1"]}</h1>
<p>{s["giris"]}</p></div>
<div class="isk-arac" id="tasarla">
<div class="isk-sahne"><canvas data-isk="tuval" role="application" tabindex="0" aria-label="Ürünün 3B önizlemesi"></canvas>
<p class="isk-yuk" data-isk="yukleniyor" role="status" hidden>3B görünüm yükleniyor…</p>
<p class="isk-ornek" data-isk="ornek">Örnek isimle gösteriliyor</p>
<p class="isk-ipucu" data-isk="ipucu">Sürükle, çevir</p>
{ic}</div>
<form class="isk-panel" action="#" novalidate>
<div class="isk-kaydir">
<div class="isk-ad"><label class="isk-etiket" for="isk-ad">İsim <span data-isk="sayac"></span></label>
<input id="isk-ad" data-isk="ad" data-isk-yaz type="text" autocomplete="off" autocapitalize="{s["buyuk"]}" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="{s["yer"]}" aria-describedby="isk-not">
<p class="isk-not" id="isk-not" data-isk="not" role="status"></p></div>
{alanlar}
<div role="group" aria-labelledby="isk-renk"><p class="isk-etiket" id="isk-renk">Renk <span data-isk="renk-ad"></span></p>
<div class="isk-sekme"><button type="button" data-isk="govde-sekme" aria-pressed="true"><i data-isk="govde-nokta"></i><b>Gövde</b><small data-isk="govde-ad"></small></button><button type="button" data-isk="harf-sekme" aria-pressed="false"><i data-isk="harf-nokta"></i><b>{s["sekme"]}</b><small data-isk="harf-ad"></small></button></div>
<div class="isk-renkler" data-isk="govde-renkler" role="radiogroup" aria-label="Gövde rengi"></div>
<div class="isk-renkler" data-isk="harf-renkler" role="radiogroup" aria-label="{s["sekme"]} rengi" hidden></div>
<p class="isk-not" data-isk="renk-not" role="status" hidden></p></div>
</div>
<div class="isk-son"><p class="isk-olcu" data-isk="olcu"></p>{fiyat}
<div class="isk-ikiser isk-kim"><div class="isk-alan"><label class="isk-etiket" for="isk-kisi">Ad Soyad</label><input id="isk-kisi" class="isk-kutu" data-isk="kisi" type="text" autocomplete="name" maxlength="45" placeholder="Ayşe Yılmaz" aria-describedby="isk-durum"></div>
<div class="isk-alan"><label class="isk-etiket" for="isk-telefon">WhatsApp numaran</label><input id="isk-telefon" class="isk-kutu" data-isk="telefon" type="tel" inputmode="tel" autocomplete="tel" maxlength="60" placeholder="0532 123 45 67" aria-describedby="isk-durum"></div></div>
<button type="submit" class="isk-gonder" data-isk="gonder">{WA_SVG}<span>WhatsApp’tan gönder</span></button>
<p class="isk-durum" id="isk-durum" data-isk="durum" role="status" aria-live="polite">{soz} BG Studio’nun özel klasörüne kaydedilir. <a href="{prefix}kvkk/">KVKK</a></p></div>
</form></div></div>
<script type="application/json" data-isk-renkler>{veri}</script>
</section>
{alt_html(esc, k, prefix, len(renkler(root)))}
<script type="module" src="{prefix}assets/js/isimlik-tasarla.js{v}"></script>'''


def robots(html):
    """Yayına açılana kadar arama motorlarına kapalı."""
    return html if YAYINDA else re.sub(r'<meta name="robots"[^>]*>', '<meta name="robots" content="noindex,follow">', html, count=1)
