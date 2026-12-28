"""Ana sayfanın 3B girişi ve "Kendin tasarla" alanı (v3.3.173).
Betik, stil ve modeller assets/giris/ içinde hazır durur; kaynağı depo dışındaki giris-3b/ klasörüdür (giris-3b/derle.py paketler).
Fiyat ve renkler buradan sayfaya yazılır: isimli_v33143.FIYAT, litofan_v33116.PRICES ve stoktaki filamentler."""
import html, json, re

import isimli_v33143 as IS
import litofan_v33116 as LT

URUN = [('kalemlik', 'Kalemlik'), ('organizer', 'Makyaj organizeri'), ('taki', 'Takı standı'), ('bebek', 'Bebek doğum harfi'), ('lamba', 'Fotoğraflı gece lambası')]

GOVDE = """<section class="gr3" data-giris aria-labelledby="gr3-bas"><div class="gr3-sabit">__ACILIS__<canvas class="gr3-tuval" aria-hidden="true"></canvas>
<div class="gr3-yazi is-on" data-durak="0"><h1 class="sr-only" id="gr3-bas">Fikrini basalım: Kuşadası’ndan kişiye özel 3D baskı</h1><p>İsmini yaz, fotoğrafını yükle ya da çizimini gönder. Ürününü önce ekranda gör, sonra biz basalım.</p><div class="gr3-dug"><a class="ts3-dug" href="#tasarla">Kendin tasarla</a><a href="urunler/">Ürünleri incele</a></div></div>
<div class="gr3-yazi" data-durak="1"><h2>İsmini yaz</h2><p>Kalemlik, makyaj organizeri, takı standı ve bebek doğum harfi. Rengini sen seç, adın ürünün üstünde basılsın.</p><div class="gr3-dug"><a class="ts3-dug" href="#tasarla" data-sec="kalemlik">İsimli ürün tasarla</a></div></div>
<div class="gr3-yazi" data-durak="2"><h2>Fotoğrafını yükle</h2><p>Fotoğrafların gece lambasının yüzlerine işlenir, ışık yanınca ortaya çıkar.</p><div class="gr3-dug"><a class="ts3-dug" href="#tasarla" data-sec="lamba">Lambanı tasarla</a></div></div>
<div class="gr3-yazi" data-durak="3"><h2>Çizimini gönder</h2><p>Çizimini, 3D dosyanı ya da aklındaki parçayı anlat. Katman katman basalım.</p><div class="gr3-dug"><a class="ts3-dug" href="ozel-uretim/">Özel üretim iste</a></div></div>
</div></section>
<section class="ts3" id="tasarla" data-veri="__VERI__" aria-labelledby="ts3-bas">
<h2 class="ts3-bas" id="ts3-bas">Kendin tasarla,<br>sipariş ver</h2>
<fieldset class="ts3-urunler"><legend class="sr-only">Ürün</legend>__URUN__</fieldset>
<div class="ts3-sahne"><canvas class="ts3-tuval" tabindex="0" role="img"></canvas><p class="ts3-yok">Bu cihazda 3B görünüm açılamadı.<br>Tasarımını yine de gönderebilirsin.</p><div class="ts3-ic" role="group" aria-label="Ürünün içi"><button type="button" data-ic="1" aria-pressed="true">Dolu</button><button type="button" data-ic="0" aria-pressed="false">Boş</button></div></div>
<div class="ts3-panel">
<div id="ts3-adalani"><label class="ts3-et" for="ts3-isim">Üzerine basılacak isim</label><input id="ts3-isim" type="text" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="İsmini yaz" aria-describedby="ts3-not"><p class="ts3-not" id="ts3-not" aria-live="polite"></p></div>
<div id="ts3-bebek" hidden><div class="ts3-iki ts3-uc"><label>Doğum tarihi<input type="date" id="ts3-tarih"></label><label>Saat<input type="time" id="ts3-saat"></label><label>Boy (cm)<input id="ts3-boy" inputmode="decimal" placeholder="50"></label><label>Kilo (gram)<input id="ts3-kilo" inputmode="numeric" placeholder="3400"></label><label>Figür<select id="ts3-figur"><option value="ayi">Ayıcık</option><option value="kedi">Kedi</option><option value="tavsan">Tavşan</option><option value="yok">Yok</option></select></label></div><p class="ts3-kotu ts3-bn" id="ts3-bilgi-not" aria-live="polite"></p></div>
<div id="ts3-foto" hidden><p class="ts3-et">Fotoğrafların<span>değiştirmek için dokun</span></p><div id="ts3-kareler">__KARE__</div><p class="ts3-not ts3-kotu" id="ts3-foto-not" aria-live="polite"></p><fieldset class="ts3-adet"><legend class="sr-only">Kaç fotoğraf</legend><label><input type="radio" name="ts3-adet" value="5" checked>5 fotoğraf</label><label><input type="radio" name="ts3-adet" value="4">4 fotoğraf</label></fieldset></div>
<fieldset class="ts3-renk" id="ts3-govdealani"><legend class="ts3-et">Gövde<span id="ts3-govde-ad"></span></legend><div id="ts3-govde"></div></fieldset>
<fieldset class="ts3-renk" id="ts3-harfalani"><legend class="ts3-et"><i id="ts3-harf-etiket" style="font-style:normal">Harfler</i><span id="ts3-harf-ad"></span></legend><div id="ts3-harf"></div></fieldset>
<div class="ts3-son"><div><p class="ts3-fiyat" aria-live="polite">__FIYAT__</p><p class="ts3-kargo">kargo hariç</p></div><p class="ts3-olcu"></p></div>
<a class="ts3-dug ts3-git" href="isimli-kalemlik/">Siparişe geç</a></div>
</section>"""


ACILIS_YAZI = 'Katman katman basılmış mavi dağların arasındaki gölde, ön yüzü “Fikrini basalım” yazan dev bir kalemlik basılıyor; arkasında isimli ürünler ve ışığı yanan fotoğraflı lambalar var'
ACILIS = (('kisa', '(orientation:landscape) and (max-height:500px)', 'max(100vw,257vh)'), ('genis', '(min-aspect-ratio:112/100)', 'max(100vw,240vh)'), ('dik', '(max-aspect-ratio:48/100)', '100vw'), ('orta', '', '110vh'))


def acilis(root):
    """Girişin bitmiş hâlinin net resmi: sayfayla birlikte görünür, canlı sahne aynı kareden başlar. Dosyaları giris-3b/arac/resimler.py üretir."""
    k = json.loads((root / 'assets/giris/dosyalar.json').read_text(encoding='utf-8'))
    dizi = lambda ad, tur: ', '.join(f'assets/giris/{f} {n}w' for n, f in sorted((int(f.rsplit('-', 1)[1].split('.')[0]), f) for f in k if f.startswith(f'acilis-{ad}-') and f.endswith(tur)))
    kaynak = ''.join(f'<source{f' media="{m}"' if m else ''} type="image/{t}" sizes="{b}" srcset="{dizi(ad, t)}">' for ad, m, b in ACILIS for t in ('avif', 'webp') if m or t == 'avif')
    son = dizi('orta', 'webp')
    return f'<picture>{kaynak}<img class="gr3-resim" src="{son.split(" ")[0]}" srcset="{son}" sizes="110vh" width="1960" height="1782" alt="{ACILIS_YAZI}" fetchpriority="high" decoding="sync"></picture>'


def bolum(root):
    veri = {'fiyat': {**IS.FIYAT, 'lamba': LT.PRICES}, 'renk': IS.renkler(root)}
    urun = ''.join(f'<label><input type="radio" name="ts3-urun" value="{k}"{" checked" if k == "kalemlik" else ""}><b>{ad}</b></label>' for k, ad in URUN)
    kare = ''.join(f'<label><input type="file" accept="image/*" multiple aria-label="{i}. fotoğrafı seç"></label>' for i in range(1, 6))
    f = GOVDE
    for a, b in {'__ACILIS__': acilis(root), '__VERI__': html.escape(json.dumps(veri, ensure_ascii=False, separators=(',', ':')), quote=True), '__URUN__': urun, '__KARE__': kare, '__FIYAT__': IS.tl(IS.FIYAT['kalemlik'][1][1])}.items():
        f = f.replace(a, b)
    return f


def baglantilar(sayfa, surum):
    """Yalnız ana sayfa: stil başa, betik sona; yeniden derlemede tek kopya kalır."""
    sayfa = re.sub(r'<link\b[^>]*assets/giris/[^>]*>|<script\b[^>]*assets/giris/[^>]*></script>', '', sayfa)
    sayfa = sayfa.replace('</head>', f'<link rel="stylesheet" href="assets/giris/giris.css?v={surum}"></head>', 1)
    return sayfa.replace('</body>', f'<script type="module" src="assets/giris/giris.js?v={surum}"></script></body>', 1)
