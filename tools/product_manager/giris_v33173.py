"""Ana sayfanın "Kendin tasarla" alanı (v3.3.173). Girişteki ürün kolajı: kolaj_v33176.py.
Betik, stil ve modeller assets/giris/ içinde hazır durur; kaynağı depo dışındaki giris-3b/ klasörüdür (giris-3b/derle.py paketler).
Fiyat ve renkler buradan sayfaya yazılır: isimli_v33143.FIYAT, litofan_v33116.PRICES ve stoktaki filamentler."""
import html, json, re

import isimli_v33143 as IS
import litofan_v33116 as LT

URUN = [('kalemlik', 'Kalemlik'), ('organizer', 'Makyaj organizeri'), ('taki', 'Takı standı'), ('bebek', 'Bebek doğum harfi'), ('lamba', 'Fotoğraflı gece lambası')]

GOVDE = """<section class="ts3" id="tasarla" data-veri="__VERI__" aria-labelledby="ts3-bas">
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


def bolum(root):
    veri = {'fiyat': {**IS.FIYAT, 'lamba': LT.PRICES}, 'renk': IS.renkler(root)}
    urun = ''.join(f'<label><input type="radio" name="ts3-urun" value="{k}"{" checked" if k == "kalemlik" else ""}><b>{ad}</b></label>' for k, ad in URUN)
    kare = ''.join(f'<label><input type="file" accept="image/*" multiple aria-label="{i}. fotoğrafı seç"></label>' for i in range(1, 6))
    f = GOVDE
    for a, b in {'__VERI__': html.escape(json.dumps(veri, ensure_ascii=False, separators=(',', ':')), quote=True), '__URUN__': urun, '__KARE__': kare, '__FIYAT__': IS.tl(IS.FIYAT['kalemlik'][1][1])}.items():
        f = f.replace(a, b)
    return f


def baglantilar(sayfa, surum):
    """Yalnız ana sayfa: stil başa, betik sona; yeniden derlemede tek kopya kalır."""
    sayfa = re.sub(r'<link\b[^>]*assets/giris/[^>]*>|<script\b[^>]*assets/giris/[^>]*></script>', '', sayfa)
    sayfa = sayfa.replace('</head>', f'<link rel="preload" as="font" type="font/woff2" href="assets/giris/yazi-italik.woff2" crossorigin><link rel="stylesheet" href="assets/giris/giris.css?v={surum}"></head>', 1)
    betik = ''.join(f'<script type="module" src="assets/giris/{x}.js?v={surum}"></script>' for x in ('kolaj', 'giris'))
    return sayfa.replace('</body>', f'{betik}</body>', 1)
