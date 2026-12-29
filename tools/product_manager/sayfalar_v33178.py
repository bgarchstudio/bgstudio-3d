"""v3.3.178 ortak tasarım dili: katalog, projeler, kurumsal, üretim, hakkımızda ve iletişim sayfaları.
Yardımcılar ve ilk beş sayfa: dil_v33178.py. Fotoğraflar gerçek ürün ve teslim edilen iştir; uydurma görsel, sayı ya da süre yazılmaz."""
import hashlib
import html
import json
import re
from pathlib import Path

import dil_v33178 as D
from dil_v33178 import Y, foto

ROOT = Path(__file__).resolve().parents[2]
esc = lambda t: html.escape(str(t or ''))
R, U, I = 'assets/images/references/', 'assets/images/products/', 'assets/images/isimli/'

# Yazılı afiş -> aynı ürünün temiz fotoğrafı (md5 başı). Panelden yeni görsel yüklenirse md5 tutmaz, yüklenen görsel kullanılır.
TEMIZ = {
    R + 'circolo-kusadasi.webp': ('a7fa5a1a6b52', Y + 'circolo-kusadasi.webp'),
    R + 'planet-yucca.webp': ('c40d0e52a198', Y + 'planet-yucca.webp'),
    R + 'yenipazar-pidecisi.webp': ('955bacc53193', Y + 'yenipazar-pidecisi.webp'),
    R + 'istavrit-restaurant.webp': ('e9b79f8c8dcd', Y + 'istavrit-restaurant.webp'),
    R + 'yusuf-sef.webp': ('45f03001c3a1', Y + 'yusuf-sef.webp'),
    R + 'koala-petshop.webp': ('1e94fd8b1ae9', Y + 'koala-stand.webp'),
    'assets/images/prototypes/bot-sisirme-pompasi-ara-parcasi.webp': ('f42aee1e5d93', Y + 'valf.webp'),
    'assets/images/prototypes/burc-temali-dekoratif-tablo-uretimi.webp': ('2d5a7a205698', Y + 'burc.webp'),
    'assets/images/prototypes/cfmoto-450-sr-mars-butonu.webp': ('44f35b155bbf', Y + 'mars-takili.webp'),
    'assets/images/prototypes/cikolata-selalesi-spiral-aksami.webp': ('be60e9bf79fc', Y + 'spiral.webp'),
    'assets/images/prototypes/el-testeresi-bicak-kilavuz-parcasi.webp': ('04b67d148009', Y + 'testere-ikili.webp'),
    'assets/images/prototypes/finnsauna-izmir.webp': ('60e816c8df61', Y + 'finnsauna.webp'),
}
# Proje sayfasında ana görselin altında duran öteki kareler
EK = {'cfmoto-450-sr-mars-butonu': [('mars-once', 'Butonu eksik gidon kumandası', 'Buton kayıp'), ('mars-parca', '3D baskıyla üretilen kırmızı marş butonu', 'Yeni parça')],
      'el-testeresi-bicak-kilavuz-parcasi': [('testere-eski', 'Yıpranmış orijinal el testeresi parçası', 'Eski parça'), ('testere-yeni', '3D baskıyla yeniden üretilen parça', 'Bastığımız parça')]}
# Eskisi solda, yenisi sağda duran kareler
IKI = {'cikolata-selalesi-spiral-aksami': 'Eski parça|Bastığımız parça', 'el-testeresi-bicak-kilavuz-parcasi': 'Eski parça|Bastığımız parça'}
# İlk NFC işleri: teslimde QR ayrı ayaktaydı, görselleri QR'ı gövdede olan güncel tasarımı gösterir
GUNCEL = {'koala-petshop', 'istavrit-restaurant'}
_md5 = {}


def gorsel(yol):
    """Yazılı afişin yerine varsa temiz fotoğrafını verir."""
    yol = str(yol or '').strip().replace('\\', '/').lstrip('/'); ozet, temiz = TEMIZ.get(yol, ('', ''))
    if not temiz or not (ROOT / temiz).is_file() or not (ROOT / yol).is_file():
        return yol
    if yol not in _md5:
        _md5[yol] = hashlib.md5((ROOT / yol).read_bytes()).hexdigest()
    return temiz if _md5[yol].startswith(ozet) else yol


def vurgu(t):
    """Panel metni: *yıldız* arasındaki söz bronz italik olur."""
    return re.sub(r'\*([^*]+)\*', r'<em>\1</em>', esc(t))


DIS = ' rel="noopener" target="_blank"'


D_ = lambda d: f'<div class="y-dugler">{d}</div>' if d else ''


def giris(h1, metin, dugme, sag='', sinif=''):
    d = ''.join(f'<a class="{"y-dug" if i == 0 else "y-dug2"}" href="{esc(u)}"{DIS if u.startswith("http") else ""}>{esc(a)}</a>' for i, (a, u) in enumerate(dugme))
    return f'<section class="y-giris {sinif}"><div class="shell y-giris-ic"><div><h1>{h1}</h1><p>{metin}</p>{D_(d)}</div>{sag}</div></section>'


def cift(p, a, b):
    """İki fotoğraf: (yol, alt, etiket, en, boy)"""
    f = lambda x, ek: foto(p, x[0], x[1], x[2], x[3], x[4], ek, '(max-width:900px) 56vw, 28vw')
    f0 = f; f = lambda x, ek: f0(x, ek).replace('<img ', f'<img style="object-position:{x[5]}" ', 1) if len(x) > 5 else f0(x, ek)
    return f'<div class="y-cift"><figure>{f(a, 'fetchpriority="high" decoding="async"')}</figure><figure>{f(b, 'decoding="async"')}</figure></div>'


def bas(h2, p='', sag=''):
    return f'<div class="y-bas"><h2>{h2}</h2>{f"<p>{p}</p>" if p else ""}{sag}</div>'


def bolum(ic, sinif='', ek=''):
    return f'<section class="y {sinif}"{ek}><div class="shell">{ic}</div></section>'


def kol(liste, n=4, sirali=False):
    e = 'ol' if sirali else 'ul'
    return f'<{e} class="y-kol" style="--n:{n}">' + ''.join(f'<li><h3>{esc(a)}</h3><p>{t if "<a " in t else esc(t)}</p></li>' for a, t in liste) + f'</{e}>'


def isler(kartlar):
    return '<div class="y-isler is-uc">' + ''.join(kartlar) + '</div>'


def is_kart(href, resim, h3, p='', ek=''):
    return f'<a class="y-is" href="{esc(href)}"{ek}>{resim}<h3>{h3}</h3>{f"<p>{p}</p>" if p else ""}</a>'


def dosya(h2, p, dugme):
    d = ''.join(f'<a class="{"y-dug" if i == 0 else "y-dug2"}" href="{esc(x[1])}"{x[2] if len(x) > 2 else ""}>{esc(x[0])}</a>' for i, x in enumerate(dugme))
    return f'<div class="y-dosya"><div><h2>{h2}</h2><p>{p}</p></div><div class="y-dugler">{d}</div></div>'


def sss(h2, faq):
    return f'<div class="y-sss"><h2>{h2}</h2><div>' + ''.join(f'<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for q, a in faq) + '</div></div>'


YOL = [('ozel-uretim', 'Kişiye özel üretim'), ('litofan-lamba', 'Fotoğraflı gece lambası'), ('kisiye-ozel-3d-figur', 'Fotoğraftan figür'), ('prototip-parca', 'Prototip ve parça'),
       ('kurumsal', 'Kurumsal üretim'), ('mimari-maket-3d-baski', 'Mimari maket'), ('kusadasi-3d-baski', 'Kuşadası 3D baskı')]


def yollar(p, kendi):
    return '<nav class="y-yollar" aria-label="Diğer üretim sayfaları"><span>Başka bir iş için:</span>' + ''.join(f'<a class="y-bag" href="{p}{s}/">{a}</a>' for s, a in YOL if s != kendi) + '</nav>'


def _ld(g):
    return ''.join(re.findall(r'<script type="application/ld\+json".*?</script>', g, re.S))


def _faq_ld(t):
    """Görünen soru ve cevaplar sayfanın kendi FAQPage şemasından okunur; ikisi hep aynı kalır."""
    for m in re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', t, re.S):
        if '"FAQPage"' in m:
            return [(x['name'], x['acceptedAnswer']['text']) for x in json.loads(m)['mainEntity']]
    raise ValueError('FAQPage bulunamadı')


# ---------------------------------------------------------------- Katalog
def katalog(t):
    """Başlık, arama ve süzgeçler tek düzende. Kartların ve süzgeçlerin verisi aynı kalır."""
    u, g, a = D.ana(t); g = D.temiz(g)
    g = g.replace('<h1>Atölyeden çıkanlar.</h1>', '<h1>Atölyeden <em>çıkanlar.</em></h1>')
    g = re.sub(r'<a class="product-link"[^>]*>[^<]*</a>', '', g)
    g = g.replace('Hediye mi arıyorsunuz? <a href="../hediye-bulucu/">Kime ve kaça alacağınızı seçin, biz önerelim</a>', 'Hediye mi arıyorsun? <a href="../hediye-bulucu/">Kime ve kaça alacağını seç, biz önerelim</a>').replace('isme özel bir hediye tasarlayın</a>', 'isme özel bir hediye tasarla</a>')
    g = re.sub(r'<div class="catalog-custom-cta">.*?</a></div>', dosya('Aradığın burada yoksa birlikte yapalım.', 'Fotoğraf, ölçü ya da yalnızca bir fikir yeter. Yapılıp yapılmayacağını ve fiyatını söyleyelim.', [('Özel üretim iste', '../teklif/?tur=kisiye-ozel')]), g, count=1, flags=re.S)
    return u + g + a


# ---------------------------------------------------------------- Projeler
IS_ALT = {      # v3.3.193 stüdyo çekimlerinde görünen
    'naz-balik-restaurant': 'Naz Balık Restaurant’ın Google ve Tripadvisor yorum kartı, masada camın altında',
    'kabalci-hukuk-burosu': 'Kabalcı Hukuk Bürosu logolu, zincirli ve halkalı beyaz anahtarlıklar',
    'qnb-bank': 'QNB Bank için siyah tabanlı 6 mavi ATM maskot figürü',
}


def proje_foto(item, p, etiket='', ek='loading="lazy" decoding="async"', olcu='(max-width:900px) 92vw, 30vw'):
    etiket = IKI.get(str(item.get('slug')), etiket); etiket += ', güncel tasarım' if str(item.get('slug')) in GUNCEL else ''; y = gorsel(item.get('project_cover_image') or item.get('image')); ad = esc(item.get('project_client') or item.get('name') or 'BG Studio projesi')
    if not y:
        return f'<span class="y-foto is-bos"><b>{ad}</b></span>'
    from PIL import Image
    with Image.open(ROOT / y) as m:
        w, h = m.size
    return foto(p, y, IS_ALT.get(str(item.get('slug')), ad), etiket, w, h, ek, olcu)


def projeler(items, slug, tur, ld):
    k, say = [], {'all': len(items), 'nfc': 0, 'corporate': 0, 'prototype': 0}
    for x in items:
        t = tur(x); say[t] = say.get(t, 0) + 1; ad = esc(x.get('project_client') or x.get('name') or 'BG Studio'); b = esc(x.get('project_title') or x.get('headline') or x.get('name') or 'Proje')
        # teknik parçada kayıt adı parçanın adıdır; etiket yerine başlık olur
        et, h = (b.split('•')[-1].strip() if '•' in b else 'Prototip ve parça', ad) if t == 'prototype' else (ad, b)
        k.append(f'<article class="y-proje" data-project-card data-project-kind="{t}">{is_kart(slug(x) + "/", proje_foto(x, "../", et), h)}</article>')
    f = ''.join(f'<button class="project-filter{" is-active" if a == "all" else ""}" type="button" data-project-filter="{a}" aria-pressed="{str(a == "all").lower()}">{b}<span>{say[a]}</span></button>' for a, b in (('all', 'Tümü'), ('nfc', 'NFC ve QR'), ('corporate', 'Kurumsal'), ('prototype', 'Prototip ve parça')) if a == 'all' or say.get(a))
    return (ld + giris('Gerçek ihtiyaçlar. <em>Gerçek teslimler.</em>', 'Restoran masasındaki standdan motosikletin kaybolan butonuna kadar, yapıp teslim ettiğimiz işler.', [], sinif='is-tek')
            + bolum(f'<div class="project-filterbar" aria-label="Proje filtreleri" role="group">{f}<p class="project-result-count" aria-live="polite"><strong data-project-count>{len(items)}</strong> proje</p></div><div class="y-isler is-uc" data-project-grid>{"".join(k)}</div><p class="project-empty" data-project-empty hidden>Bu başlıkta yayınlanmış proje yok.</p>', 'is-bitisik')
            + bolum(dosya('Sıradaki iş seninki olsun.', 'Ne lazım olduğunu yaz, fotoğrafını ya da ölçüsünü ekle; nasıl yapılacağını ve fiyatını söyleyelim.', [('Teklif al', '../teklif/', ' data-project-index-quote')]), 'is-bitisik'))


def proje(item, ld, slug, tur, ad, baslik, ozet, bilgi, hikaye, detay, etiket, surec, galeri, rakam, benzer, benzer_slug, hizmet, teklif):
    p = '../../'; nfc = tur != 'prototype'; siz = tur in ('nfc', 'corporate')
    kucuk = lambda v: ' • '.join(x[:1] + x[1:].replace('I', 'ı').replace('İ', 'i').lower() if x.isupper() and len(x) > 4 else x for x in str(v).split(' • '))
    satir = ''.join(f'<li><span>{esc(k)}</span><strong>{esc(kucuk(v))}</strong></li>' for k, v in bilgi if v)
    et = f'<p class="y-etiketler">{esc(etiket)}</p>' if etiket else ''
    ek = EK.get(slug.replace('prototip-', ''), [])
    ek = '<div class="y-ikili">' + ''.join(foto(p, f'{Y}{a}.webp', b, c, *((1200, 1200) if 'testere' in a else (1600, 1100)), 'loading="lazy" decoding="async"', '(max-width:900px) 92vw, 44vw') for a, b, c in ek) + '</div>' if ek else ''
    yazi = ''.join(f'<h3>{esc(b)}</h3><p>{esc(m)}</p>' for b, m in hikaye) + ''.join(f'<p>{esc(m)}</p>' for m in detay)
    if slug.endswith('naz-balik-restaurant'):      # kullanıcı bildirdi (29.12.2026): kartlar ayaklı değil, masa camının altında
        yazi = yazi.replace('Misafirlerin masa üzerinden', 'Kartlar masa camının altında, düz ve sabit durur. Misafirlerin masa üzerinden', 1)
    kart = ''.join(is_kart(f'../{benzer_slug(x)}/', proje_foto(x, p, esc(x.get('project_client') or x.get('name'))), esc(x.get('project_title') or x.get('headline') or ''), ek=' data-project-related') for x in benzer)
    return (ld + f'''<section class="y-giris y-proje-giris" data-project-detail data-project-slug="{esc(slug)}" data-project-kind="{esc(tur)}" data-project-name="{esc(ad)}"><div class="shell"><nav class="project-breadcrumb breadcrumb" aria-label="İçerik yolu"><a href="../../projeler/">Projeler</a><span aria-hidden="true">/</span><b>{esc(ad)}</b></nav><div class="y-giris-ic"><div><h1>{esc(baslik).replace(' · ', '&nbsp;· ')}</h1><p>{esc(ozet)}</p><div class="y-dugler"><a class="y-dug" data-project-quote href="{teklif}">{"Benzerini seçin" if tur == "nfc" else "Benzeri için teklif al"}</a><a class="y-dug2" data-project-service href="{hizmet}">Bu hizmeti gör</a></div></div>{proje_foto(item, p, esc(ad), 'fetchpriority="high" decoding="async"', '(max-width:900px) 92vw, 48vw')}</div></div></section>'''
            + (bolum(ek, 'is-bitisik') if ek else '')
            + (bolum(f'<div class="y-proje-ic"><div><h2>İşin künyesi</h2><ul class="y-satir">{satir}</ul>{et}</div><div class="y-yazi">{yazi}</div></div>' if yazi else f'<div class="y-proje-ic is-kisa"><h2>İşin künyesi</h2><div><ul class="y-satir">{satir}</ul>{et}</div></div>', 'is-beyaz'))
            + rakam + galeri
            + bolum(bas(esc(surec[1]) if not surec[2] else esc(surec[1]), esc(surec[2])) + kol(surec[3], 4, True), 'is-gri')
            + (bolum(bas('Benzer işler', sag='<a class="y-bag" href="../../projeler/">Bütün projeler</a>') + isler([kart])) if kart else '')
            + bolum(dosya('Benzer bir iş mi lazım?' , ('Modeli ve adedi seçin, fiyatınızı hemen görün.' if tur == 'nfc' else 'Adedi, logonuzu ve nerede kullanılacağını yazın; üretim planını ve fiyatını iletelim.' if siz else 'Parçanın fotoğrafını, ölçüsünü ve nerede çalıştığını gönder; yapılıp yapılamayacağını söyleyelim.'), [('Fiyatınızı görün' if tur == 'nfc' else 'Teklif al', teklif, ' data-project-quote')]), 'is-bitisik'))


# ---------------------------------------------------------------- Kurumsal
def kurumsal(ld, m, items, slug, serit, tutucu, faq):
    p = '../'
    kart = [is_kart(f'../projeler/{slug(x)}/', proje_foto(x, p, esc(x.get('name'))), esc(x.get('headline') or x.get('name')), ek=f' id="referans-{esc(x.get("source_slug") or x.get("slug"))}"') for x in items]
    return (ld + giris(vurgu(m['hero_title']), esc(m['hero_lead']), [(m['primary_label'], m['primary_url']), (m['secondary_label'], m['secondary_url'])],
                       cift(p, (R + 'kabalci-hukuk-burosu.webp', 'Kabalcı Hukuk Bürosu logolu siyah beyaz anahtarlıklar', '30 anahtarlık', 1600, 900), (R + 'qnb-bank.webp', 'QNB Bank için ATM biçiminde maskot figürler', '6 maskot figür', 1600, 900)))
            + serit
            + bolum(bas('Logonuzdan teslimata dört adım.') + kol([('İhtiyacı konuşuruz', 'Kaç adet, nerede kullanılacak, hangi ölçü ve renk: önce bunlar netleşir.'), ('Logonuzu hazırlarız', 'Logonuz çok renkli baskıda küçük boyda da okunacak hâle getirilir, tasarım onayınıza gelir.'), ('Basarız', 'Onaylanan tasarım üretime girer. Toplu işte gerekirse önce bir numune basılır.'), ('Teslim ederiz', 'Ürünler kontrol edilip paketlenir. Kuşadası’nda elden, diğer şehirlere kargoyla.')], 4, True), 'is-gri')
            + bolum(bas('Teslim ettiğimiz işler', sag='<a class="y-bag" href="../projeler/">Bütün projeler</a>') + isler(kart))
            + tutucu
            + bolum(dosya('Kaç adet lazım?', 'Adedi, logonuzu ve ne zaman gerektiğini yazın; numune, süre ve fiyatı birlikte netleştirelim.', [('Toplu sipariş için teklif alın', '../teklif/?tur=kurumsal')]))
            + bolum(sss('Kurumsal üretim hakkında sorulanlar', faq) + yollar(p, 'kurumsal'), 'is-bitisik'))


# ---------------------------------------------------------------- Özel üretim, figür, Kuşadası
def ozel(t):
    p = '../'; u, g, a = D.ana(t); k = lambda h, y, alt, et, b, m, w=1400, hh=1050: is_kart(h, foto(p, y, alt, et, w, hh, olcu='(max-width:900px) 92vw, 30vw'), b, m)
    yeni = (giris('Aklındaki ürünü <em>sana özel</em> basarız.', 'Hazır bir 3B model gerekmez. Fotoğraf, eskiz, ölçü ya da beğendiğin bir örnek gönder; çizer, onayını alır, basarız.', [('Özel üretim iste', '../teklif/?tur=kisiye-ozel'), ('WhatsApp’tan anlat', 'https://wa.me/905302466903?text=Merhaba%20BG%20Studio%203D%2C%20%C3%B6zel%20%C3%BCretim%20i%C3%A7in%20yaz%C4%B1yorum.')],
                  cift(p, (I + 'taki.webp', 'Melis yazılı yeşil takı standı', 'İsimli takı standı', 1400, 1050), (U + 'kisiye-ozel-miknatisli-acacak.webp', 'Leonardo yazılı, aslanlı mıknatıslı açacak', 'Mıknatıslı açacak', 1000, 760)))
            + bolum(bas('Neyi özel yapabiliriz?', 'İsim, ölçü, renk ya da adet: hangisi değişecekse söyle, baskıya uygun olup olmadığına bakalım.') + isler([
                k('../isimli-kalemlik/', I + 'kalemlik.webp', 'Deniz yazılı mavi kalemlik', 'Kalemlik', 'İsimle', 'İsim, kısa yazı ya da uygun tasarımlarda logo. Bazılarını sitede kendin tasarlayıp 3B görebilirsin.'),
                k('../urunler/ataturk-imzasi/', U + 'ataturk-imzasi.webp', 'Duvar için Atatürk imzası', 'Atatürk imzası', 'Ölçüyle', 'Masana, rafına ya da duvarına göre boyu değişen ürünler.', 1000, 760),
                k('../bebek-dogum-harfi/', I + 'bebek.webp', 'Mira yazılı, doğum bilgili pembe bebek harfi', 'Bebek doğum harfi', 'Özel güne', 'İsim, tarih ve tema detaylarıyla hazırlanan hediyeler.'),
                k('../urunler/renkli-masa-lambasi/', U + 'renkli-masa-lambasi.webp', 'Pembe, yeşil ve lila masa lambaları', 'Masa lambası', 'Rengiyle', 'Elimizdeki filament renklerinden odana uyanı seçersin.', 1000, 760),
                k('../urunler/hayvaninizin-ismine-ozel-mama-kuregi/', U + 'hayvaninizin-ismine-ozel-mama-kuregi.webp', 'Mocha yazılı mavi mama küreği', 'Mama küreği', 'Evdeki dostuna', 'Hayvanının adını taşıyan, her gün kullandığın bir eşya.', 1000, 760),
                k('../projeler/kabalci-hukuk-burosu/', R + 'kabalci-hukuk-burosu.webp', 'Kabalcı Hukuk Bürosu logolu anahtarlıklar', '30 adet anahtarlık', 'Az adetle', 'Aynı tasarımı düğün, organizasyon ya da hediye için küçük seri hâlinde basarız.', 1600, 900)]))
            + bolum(bas('Nasıl ilerliyor?', 'Baskıya başlamadan önce ölçüyü, rengi ve kullanımı netleştiririz.') + kol([('Gönder', 'Fotoğraf, ölçü, eskiz, hazır model ya da ne işe yarayacağını yaz.'), ('Bakalım', 'Biçimini ve nerede kullanılacağını inceler, basılıp basılamayacağını söyleriz.'), ('Netleştirelim', 'Gerekirse modeli çizer; renk, adet ve fiyatı belirleriz.'), ('Basalım', 'Onayından sonra basar, kontrol eder ve teslim ederiz.')], 4, True), 'is-gri')
            + bolum(dosya('İlk mesajda üç şey yeter: fotoğraf, ölçü, ne işe yaradığı.', 'Nerede kullanılacağını da yazarsan doğru malzemeyi baştan seçeriz.', [('Özel üretim iste', '../teklif/?tur=kisiye-ozel'), ('Hazır ürünlere bak', '../urunler/')]))
            + bolum(sss('Özel üretim hakkında sorulanlar', _faq_ld(t)) + yollar(p, 'ozel-uretim'), 'is-bitisik'))
    return u + '\n' + yeni + '\n' + a


def figur(ld, d, wa):
    p = '../'
    return (ld + giris('Fotoğrafından kişiye özel <em>3D figür.</em>', esc(d['lead']), [('Fotoğrafı gönder, teklif al', '../teklif/?tur=ozel'), ('WhatsApp’tan yaz', wa)],
                       cift(p, (Y + 'burc.webp', 'Koç, yengeç, akrep, yay ve terazi figürleri', 'Burç figürleri', 1600, 1100, '6% 50%'), (R + 'qnb-bank.webp', 'QNB Bank için ATM biçiminde maskot figürler', 'Maskot figür', 1600, 900)))
            + bolum(bas('Fotoğraftan figüre dört adım.', 'Hemen baskıya geçmeyiz; önce fotoğrafların yetip yetmediğine bakarız.') + kol(d['steps'], 4, True), 'is-gri')
            + bolum(f'<div class="y-sss"><div><h2>Hangi fotoğraflar işe yarar?</h2><p class="y-yan">Benzerlik büyük ölçüde fotoğrafa bağlı. İlk mesajda şunları gönderirsen iş hızlanır.</p></div><ul class="y-liste">{"".join(f"<li>{esc(x)}</li>" for x in d["photo_tips"])}</ul></div>')
            + bolum(bas('Baskıdan önce bil.', 'Malzeme farkını <a class="y-bag" href="../rehber/pla-mi-petg-mi/">PLA mı PETG mi?</a> rehberinde anlattık.') + kol(d['material'], 3), 'is-bitisik')
            + bolum(sss('Figür hakkında sorulanlar', d['faq']) + yollar(p, 'kisiye-ozel-3d-figur'), 'is-beyaz')
            + bolum(dosya('Fotoğrafı ve boyunu gönder.', 'En az bir net fotoğraf ve istediğin yaklaşık yükseklik yeter; fiyatı ve süreyi buna göre söyleyelim.', [('Teklif al', '../teklif/?tur=ozel')])))


def kusadasi(t):
    p = '../'; u, g, a = D.ana(t); k = lambda h, y, alt, et, b, m, w=1000, hh=760: is_kart(h, foto(p, y, alt, et, w, hh, olcu='(max-width:900px) 92vw, 30vw'), b, m)
    f = lambda y, alt, et, w=1600, h=900: foto(p, y, alt, et, w, h, olcu='(max-width:900px) 92vw, 30vw')
    yeni = (giris('Kuşadası 3D baskı <em>stüdyosu.</em>', 'Hediyeden yedek parçaya, işletme standından toplu anahtarlığa kadar çizimi de baskıyı da Kuşadası’nda yapıyoruz. Elden teslim ediyor, Türkiye’nin her yerine gönderiyoruz.', [('3D baskı teklifi al', '../teklif/'), ('Ürünleri gör', '../urunler/')],
                  cift(p, (Y + 'koala-stand-kare.webp', 'Koala Petshop’un Hızlı Bağlantı Standı, güncel tasarım: üç NFC noktası ve üç QR kod aynı gövdede', 'Koala Petshop', 1600, 1600), (R + 'kusadasi-asansor.webp', 'Kuşadası Asansör logolu mavi beyaz anahtarlıklar', 'Kuşadası Asansör', 1600, 900)))
            + bolum(bas('Kuşadası’nda neler basıyoruz?') + isler([
                k('../urunler/', U + 'dekoratif-lale.webp', 'Pembe ve sarı dekoratif laleler', 'Dekoratif lale', 'Dekoratif ürün', 'Ev, masa ve raf için hazır tasarımlar.'),
                k('../ozel-uretim/', I + 'organizer.webp', 'Selin yazılı pembe makyaj organizeri', 'İsimli organizer', 'Kişiye özel', 'İsim, renk ve ölçüye göre hazırlanan ürünler.', 1400, 1050),
                k('../prototip-parca/', Y + 'mars-parca.webp', '3D baskıyla üretilen kırmızı marş butonu', 'Marş butonu', 'Prototip', 'Bir fikrin biçimini ve ölçüsünü elinde görmek için deneme baskısı.', 1600, 1100),
                k('../prototip-parca/', Y + 'valf.webp', 'İki eski bağlantı parçası ve yerine basılan tek parça', 'Bağlantı parçası', 'Yedek parça', 'Uygun kullanım koşullarında aparat, bağlantı ve taşıyıcı parçalar.', 1600, 1100),
                k('../kurumsal/', R + 'kabalci-hukuk-burosu.webp', 'Kabalcı Hukuk Bürosu logolu anahtarlıklar', 'Logolu anahtarlık', 'Kurumsal üretim', 'Restoran, mağaza, otel ve ofisler için logolu ürünler.', 1600, 900),
                k('../nfc-qr/', Y + 'circolo-kusadasi.webp', 'Circolo için adisyon tutuculu NFC ve QR standı', 'Circolo Kuşadası', 'NFC ve QR stand', 'Menüyü, Google yorumunu ve Instagram’ı telefonda açan standlar.', 1600, 1067)]))
            + bolum(bas('Kuşadası’nda teslim, Türkiye’ye kargo.', 'Hazır modelin varsa dosyayı, yoksa fotoğraf ve ölçüyü gönder; süreyi, malzemeyi ve fiyatı netleştirelim.') + kol([('Kuşadası’nda elden', 'Teslim zamanını siparişini onaylayınca birlikte belirleriz.'), ('Türkiye’nin her yerine', 'Boyutu ve yapısı gönderime uygun ürünler kargoyla gider.'), ('Önce WhatsApp’tan sor', 'Fotoğraf, ölçü ve ne için kullanacağını yaz, yapılıp yapılmayacağını söyleyelim.')], 3), 'is-gri')
            + '<!-- BGSTUDIO:LOCAL_PROOF_START -->' + bolum(bas('Kuşadası’nda teslim ettiklerimiz', sag='<a class="y-bag" href="../projeler/">Bütün projeler</a>') + isler([
                is_kart('../projeler/kusadasi-asansor/', f(R + 'kusadasi-asansor.webp', 'Kuşadası Asansör logolu anahtarlıklar', 'Kuşadası Asansör'), '100 adet logolu anahtarlık'),
                is_kart('../projeler/luckyland-kusadasi/', f(R + 'luckyland-kusadasi.webp', 'LuckyLand logolu telefon tutucu anahtarlıklar', 'LuckyLand Kuşadası'), '50 adet telefon tutucu anahtarlık'),
                is_kart('../projeler/yusuf-sef/', f(Y + 'yusuf-sef.webp', 'Yusuf Şef Restaurant için siyah masa standı', 'Yusuf Şef Restaurant', 1600, 1067), '15 masaya logolu NFC ve QR standı')])) + '<!-- BGSTUDIO:LOCAL_PROOF_END -->'
            + bolum(sss('Kuşadası’nda 3D baskı hakkında sorulanlar', _faq_ld(t)) + yollar(p, 'kusadasi-3d-baski'), 'is-beyaz')
            + bolum(dosya('Ne lazım, yaz.', 'Kuşadası’ndan ya da başka bir şehirden, fark etmez.', [('WhatsApp’tan yaz', 'https://wa.me/905302466903?text=Merhaba%20BG%20Studio%203D%2C%20Ku%C5%9Fadas%C4%B1%203D%20bask%C4%B1%20i%C3%A7in%20yaz%C4%B1yorum.', ' rel="noopener" target="_blank"'), ('Teklif formu', '../teklif/')])))
    return u + '\n' + yeni + '\n' + a


# ---------------------------------------------------------------- Maket
def maket(g, faq):
    p = '../'; g = D.temiz(g)
    i = g.index('<div class="maket-stage">'); sahne = g[i:g.index('</section>')]; sahne = sahne[:sahne.rindex('</div>')]
    turler = re.findall(r'<h3>(.*?)</h3><p>(.*?)</p>', g[g.index('capability-grid'):g.index('maket-scales')], re.S); olcek = g[slice(*D.bol(g, '<div class="maket-scales">', '</section>'))]
    yol = re.findall(r'<h3>(.*?)</h3><p>(.*?)</p>', g[g.index('maket-route'):g.index('class="faq"')], re.S); wa = re.search(r'href="(https://wa\.me/[^"]+)"', g)[1]
    mimar = re.search(r'<h2>Maketi, projeyi.*?</h2>(<p>.*?</p>)', g, re.S)[1]
    return ('<div class="maket-page">' + giris('Projeniz masada, <em>ölçeğinde.</em>', 'Bir mimarın kurduğu stüdyoda, dosyanızdan kütle, cephe ve vaziyet maketleri basıyoruz. Jüri, müşteri sunumu ve satış ofisi için; Kuşadası’ndan İzmir’e ve Ege’nin her yerine.', [('Dosyanızı yükleyin, ölçüsünü görün', '../teklif/?tur=maket#stl-studyo'), ('WhatsApp’tan sorun', wa)], sahne)
            + bolum(f'<div class="y-iki">{foto(p, Y + "mimari-maket.webp", "Ağaçlı arazisiyle beyaz konut maketi", "Temsili görsel", 1600, 1280)}<div><h2>Maketi, projeyi okuyabilen biri hazırlar.</h2>{mimar}</div></div>', 'is-beyaz')
            + bolum(bas('Konseptten sunum maketine.', 'Tasarımın hangi aşamasındaysanız ona uygun maketi birlikte seçeriz.') + kol([(html.unescape(a), html.unescape(b)) for a, b in turler], 3))
            + bolum(bas('Doğru ölçek, doğru anlatım.', 'Ölçeği maketin nerede ve kime gösterileceğine göre belirleriz. Büyük maketler parçalara bölünüp birleştirilir.', '<a class="y-dug2" href="olcek-hesaplayici/">Maketiniz kaç santim olur, hesaplayın</a>') + olcek, 'is-gri')
            + bolum(bas('Dosyanızdan teslimata.') + kol([(html.unescape(a), html.unescape(b)) for a, b in yol], 4, True))
            + bolum(dosya('Elinizdeki dosyayla başlayın.', 'SketchUp, Rhino, Revit veya ArchiCAD’den dışa aktardığınız STL, 3MF ya da OBJ dosyası yeterli. Bırakın; ölçüsünü ve tahmini malzeme miktarını hemen görün.', [('Dosyanızı yükleyin', '../teklif/?tur=maket#stl-studyo')]), 'is-bitisik')
            + bolum(sss('Mimari maket hakkında sorulanlar', faq) + yollar(p, 'mimari-maket-3d-baski'), 'is-bitisik') + '</div>')


# ---------------------------------------------------------------- Hakkımızda ve iletişim
def hakkimizda(m, g):
    p = '../'; mim = g[slice(*D.bol(g, '<section class="v3169-architecture', '</section>'))] + '</section>'
    ku = re.search(r'<h2>Bir mimarın kurduğu.*?</h2>(.*?)</div></div></section>', g, re.S)[1]; k = lambda h, y, alt, b, t, w=1600, hh=1100: is_kart(h, foto(p, y, alt, '', w, hh, olcu='(max-width:900px) 92vw, 30vw'), b, t)
    return (giris(vurgu(m['hero_title']), esc(m['hero_lead']), [(m['primary_label'], m['primary_url']), (m['secondary_label'], m['secondary_url'])],
                  cift(p, (U + 'dekoratif-lale.webp', 'Pembe ve sarı dekoratif laleler', 'Dekoratif lale', 1000, 760), (Y + 'testere-yeni.webp', '3D baskıyla yeniden üretilen el testeresi parçası', 'Testere parçası', 1200, 1200)))
            + bolum(f'<div class="y-proje-ic"><h2>Bir mimarın kurduğu üretim stüdyosu.</h2><div class="y-yazi">{ku}</div></div>', 'is-beyaz')
            + bolum(bas('Aynı atölyeden altı iş.', 'Hepsi aynı tasarım ve kontrol sürecinden geçer.') + isler([
                k('../urunler/', U + 'spiral-masa-lambasi.webp', 'Beyaz spiral masa lambası', 'Hazır ürünler', 'Katalogdaki dekor, aksesuar ve kullanım ürünleri. Stokta beklemez, sipariş gelince basılır.', 1000, 760),
                k('../ozel-uretim/', I + 'taki.webp', 'Melis yazılı yeşil takı standı', 'Kişiye özel ürünler', 'İsim, logo, ölçü veya renk seçimiyle hazırlanır, üretimden önce onaylanır.', 1400, 1050),
                k('../kurumsal/', R + 'kusadasi-asansor.webp', 'Kuşadası Asansör logolu anahtarlıklar', 'Kurumsal üretim', 'Logolu anahtarlık ve telefon standı gibi ürünler. 30, 50 ve 100 adetlik işler projeler sayfasında.', 1600, 900),
                k('../prototip-parca/', Y + 'spiral.webp', 'Çizilmiş eski spiral aksam ve 3D baskıyla üretilen yenisi', 'Prototip ve yedek parça', 'Bulunamayan ya da kırılan parçalar ölçüsüne göre çizilip basılır.'),
                k('../mimari-maket-3d-baski/', Y + 'mimari-maket.webp', 'Beyaz konut maketi, temsili görsel', 'Mimari maket', 'STL, 3MF veya OBJ dosyasından kütle, cephe ve vaziyet maketleri.', 1600, 1280).replace('</span><h3>', '<span class="y-etiket">Temsili görsel</span></span><h3>', 1),
                k('../nfc-qr/', Y + 'koala-stand.webp', 'Koala Petshop’un Hızlı Bağlantı Standı, güncel tasarım: üç NFC noktası ve üç QR kod aynı gövdede', 'NFC ve QR sistemleri', 'Masa standı, hızlı bağlantı standı ve masa kartı. Bağlantı sonradan ücretsiz değişir.', 1600, 1067)]))
            + bolum(bas('Modelden teslimata.', 'Ürünün nasıl görüneceği kadar nerede ve kim tarafından kullanılacağı da tasarımın parçasıdır.') + D.adimlar(p), 'is-gri')
            + bolum(bas('İki malzeme, doğru yerde.', 'Yalnızca PLA ve PETG ile çalışıyoruz. Hangisinin uygun olduğunu ürünün kullanılacağı yere göre seçeriz.') + kol([('PLA', 'İç mekân dekoru, hediyelik ürünler, maket ve sunum parçaları için. Temiz yüzey ve keskin detay verir.'), ('PETG', 'Darbeye, neme ve sıcaklığa daha dayanıklıdır; iş gören parçalarda bunu kullanırız.'), ('Çok renkli baskı', 'Logo ve yazılar boya ya da etiket değildir; baskı sırasında farklı renkte filamentle ürünün kendisine işlenir.')], 3)
                    + '<div class="y-ara"></div>' + bas('Kuşadası’ndan Türkiye’ye.') + kol([('Kuşadası', 'Üretim burada. Uygun siparişler elden teslim edilir.'), ('Ege bölgesi', 'İzmir, Aydın, Söke, Selçuk, Didim ve Bodrum’daki işletmeler ve mimarlarla çalışıyoruz.'), ('Türkiye geneli', 'Gönderime uygun ürünler her yere kargoyla ulaşır; kargo genellikle 1 hafta içinde teslim edilir.')], 3))
            + D.temiz(mim))


def iletisim(m, g, faq):
    kanal = g[slice(*D.bol(g, '<div class="iletisim-kanal">', '</section>'))]; kanal = re.sub(r'<b aria-hidden="true">↗</b>', '', kanal[:kanal.rindex('</div></div>')]); ld = _ld(g)
    talep = re.findall(r'<h3>(.*?)</h3><p>(.*?)</p>', g[g.index('capability-grid'):g.index('qa-v3396')], re.S)
    return (giris(vurgu(m['hero_title']), esc(m['hero_lead']), [], kanal, 'y-iletisim')
            + bolum(bas('İlk mesajda ne yazmalı?', 'Bunlar yazılıysa ilk cevapta fiyatı ve süreyi konuşabiliriz.') + kol([(html.unescape(a), html.unescape(b)) for a, b in talep], 3), 'is-beyaz')
            + bolum(bas('Nasıl teslim alırsın?') + kol([('Kuşadası’nda elden', 'Üretim Kuşadası’nda yapılır, uygun siparişler elden teslim edilir.'), ('Türkiye’nin her yerine kargo', 'Gönderime uygun ürünler Türkiye geneline kargolanır.')], 2) + '<div class="y-ara"></div>' + dosya('Dosyan ya da fotoğrafın varsa formdan gönder.', 'Ürün türü, adet, yaklaşık ölçü ve renk yaz; görsel ya da 3B dosya ekle.', [('Teklif formunu aç', '../teklif/')]))
            + ld + bolum(sss('İletişim ve sipariş hakkında sorulanlar', faq), 'is-bitisik'))
