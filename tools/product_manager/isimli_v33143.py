"""İsme özel ürünlerin tasarım sayfaları: /isimli-kalemlik/, /isimli-taki-standi/, /bebek-dogum-harfi/ (v3.3.143).

Sipariş, litofan lambayla aynı yoldan gelir (assets/js/isimlik-tasarla.js). Fiyat henüz yok; sayfa, fiyatın WhatsApp'tan
yazılacağını söyler. YAYINDA False iken sayfalar üretilir ama arama motorlarına kapalıdır ve menüde, site haritasında yer almaz.
"""
import json
import re
from pathlib import Path

YAYINDA = False

MODEL = '''<fieldset><legend class="isk-etiket">Model</legend><div class="isk-model">
<label><input type="radio" name="isk-model" value="kalemlik" checked><span><svg viewBox="0 0 64 40" aria-hidden="true"><path d="M3 13 10 4h51v23l-7 9M3 13h51v23H3zM54 13l7-9M20 13l7-9M37 13l7-9"/><path class="d" d="M9 18h8v3h-4.500v2H16v3h-2.500v2H17v3H9zM22 18h4v10h5v3h-9zM34 18h4v13h-4zM42 18h8v3h-4.500v2.500H49v3h-3.500V31H42z"/></svg><b>Kalemlik</b></span></label>
<label><input type="radio" name="isk-model" value="organizer"><span><svg viewBox="0 0 64 40" aria-hidden="true"><path d="M3 9 10 2h46v13l5 0-7 7H3zM3 22v15h51l7-7V15M54 22v15M3 9h46v13M49 9l7-7M18.300 9l7-7M33.700 9l7-7M16 37V22M29 37V22M41.500 37V22"/><path class="d" d="M14 13h5v5h-5zM22 13h5v5h-5zM30 13h5v5h-5z"/></svg><b>Makyaj organizeri</b></span></label>
</div></fieldset>'''
WA_SVG = '''<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2Zm0 18.200a8.200 8.200 0 0 1-4.200-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8s-.4-.1-.6.100-.6.800-.8 1-.3.200-.5.100a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.300-.4.700-1.300a.5.500 0 0 0 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.300 2.900 2.900 0 0 0-.9 2.200 5.100 5.100 0 0 0 1.100 2.700 11.600 11.600 0 0 0 4.400 3.900c1.600.7 2.300.8 3.100.6a2.600 2.600 0 0 0 1.700-1.200 2.100 2.100 0 0 0 .2-1.200c-.1-.1-.3-.2-.6-.3Z"/></svg>'''
SAYFA = {
    'kalemlik': dict(yol='/isimli-kalemlik/', menu='Kalemlik', baslik='İsimli kalemliğini tasarla', giris='Adını yaz, rengini seç. Harfler kutunun önünü boydan boya kaplar, üstünden de biraz taşar. Beğendiğinde WhatsApp’tan gönder.',
                     yer='ADINI YAZ', buyuk='characters', ic=('Dolu', 'Boş'), sekme='Harfler',
                     title='İsimli Kalemlik ve Makyaj Organizeri Tasarla | BG Studio 3D', aciklama='İsmini yaz, rengini seç; isimli kalemliğini ya da makyaj organizerini 3B gör ve WhatsApp’tan gönder.'),
    'taki': dict(yol='/isimli-taki-standi/', menu='Takı standı', baslik='Baş harfinden takı standı', giris='Küpelerin harfin deliklerine, kolyelerin üstteki çentiklere asılır. Adını yaz, renklerini seç, her yönden bak.',
                 yer='Adını yaz', buyuk='words', ic=('Takılı', 'Boş'), sekme='İsim',
                 title='Harfli Takı Standı Tasarla | BG Studio 3D', aciklama='Baş harfin ve adınla küpe ve kolye standını tasarla, renklerini seç, 3B gör ve WhatsApp’tan gönder.'),
    'bebek': dict(yol='/bebek-dogum-harfi/', menu='Bebek harfi', baslik='Bebeğin ilk gününü anlatan harf', giris='Adı, doğum tarihi, saati, boyu ve kilosu harfin üzerinde kabartma olur. Bilgileri yaz, harfin şekline göre kendisi yerleşir.',
                  yer='Bebeğin adı', buyuk='words', ic=None, sekme='Kabartma',
                  title='Doğum Bilgili Bebek Harfi Tasarla | BG Studio 3D', aciklama='Bebeğin adı, doğum tarihi, saati, boyu ve kilosuyla 30 cm’lik harfi tasarla, 3B gör ve WhatsApp’tan gönder.'),
}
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
    harfler = f' data-harfler="{prefix}assets/data/isimlik-harfler.json{v}"' if k == 'kalemlik' else ''
    menu = ''.join(f'<a href="{prefix}{x["yol"][1:]}"{" aria-current=page" if n == k else ""}>{x["menu"]}</a>' for n, x in SAYFA.items())
    ic = (f'<div class="isk-ikili isk-ic" role="group" aria-label="Önizleme"><button type="button" data-isk-ic="dolu" aria-pressed="true">{s["ic"][0]}</button>'
          f'<button type="button" data-isk-ic="bos" aria-pressed="false">{s["ic"][1]}</button></div>') if s['ic'] else ''
    alanlar = _bilgiler() if k == 'bebek' else _harf_sec() if k == 'taki' else ''
    veri = json.dumps(renkler(root), ensure_ascii=False).replace('</', '<\\/')
    return f'''<link rel="stylesheet" href="{prefix}assets/css/isimlik.css{v}">
<script type="importmap">{{"imports":{{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}}}</script>
<section class="isk isk-{k}" data-isimlik="{k}"{harfler} data-upload-endpoint="{esc(endpoint)}" aria-labelledby="isk-baslik">
<div class="shell">
<nav class="isk-urunler" aria-label="Kendin tasarla">{menu}</nav>
<div class="isk-bas"><h1 id="isk-baslik">{s["baslik"]}</h1>
<p>{s["giris"]}</p></div>
<div class="isk-arac" id="tasarla">
<div class="isk-sahne"><canvas data-isk="tuval" role="application" tabindex="0" aria-label="Ürünün 3B önizlemesi"></canvas>
<p class="isk-yuk" data-isk="yukleniyor" role="status" hidden>3B görünüm yükleniyor…</p>
<p class="isk-ornek" data-isk="ornek">Örnek isimle gösteriliyor</p>
<p class="isk-ipucu" data-isk="ipucu">Sürükle, çevir</p>
{ic}</div>
<form class="isk-panel" action="#" novalidate>
<div class="isk-kaydir">
{MODEL if k == "kalemlik" else ""}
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
<div class="isk-son"><p class="isk-olcu" data-isk="olcu"></p>
<div class="isk-ikiser isk-kim"><div class="isk-alan"><label class="isk-etiket" for="isk-kisi">Ad Soyad</label><input id="isk-kisi" class="isk-kutu" data-isk="kisi" type="text" autocomplete="name" maxlength="45" placeholder="Ayşe Yılmaz" aria-describedby="isk-durum"></div>
<div class="isk-alan"><label class="isk-etiket" for="isk-telefon">WhatsApp numaran</label><input id="isk-telefon" class="isk-kutu" data-isk="telefon" type="tel" inputmode="tel" autocomplete="tel" maxlength="60" placeholder="0532 123 45 67" aria-describedby="isk-durum"></div></div>
<button type="submit" class="isk-gonder" data-isk="gonder">{WA_SVG}<span>WhatsApp’tan gönder</span></button>
<p class="isk-durum" id="isk-durum" data-isk="durum" role="status" aria-live="polite">Fiyatı ve teslim süresini WhatsApp’tan yazarız. Tasarımın, adın ve numaran BG Studio’nun özel klasörüne kaydedilir. <a href="{prefix}kvkk/">KVKK</a></p></div>
</form></div></div>
<script type="application/json" data-isk-renkler>{veri}</script>
</section>
<script type="module" src="{prefix}assets/js/isimlik-tasarla.js{v}"></script>'''


def robots(html):
    """Yayına açılana kadar arama motorlarına kapalı."""
    return html if YAYINDA else re.sub(r'<meta name="robots"[^>]*>', '<meta name="robots" content="noindex,follow">', html, count=1)
