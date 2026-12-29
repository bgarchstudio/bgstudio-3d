"""Standın bağlantılarını müşterinin seçtiği bölümler (kullanıcı isteği, 29.12.2026): Hızlı Bağlantı Standı'nda #baglantilar; Premium Feedback, Google Yorum Standı ve Masa Erişim Kartı'nda #fiyat (model, bağlantılar, sayı ve fiyat tek yerde).

Seçim standın üstünde görünür, WhatsApp mesajına soldan sağa numaralı yazılır. Davranış nfc-hub.js sonundadır (data-kur); JS kapalıyken ilk seçim ve bağlantısı çalışır.
3'lü standın görselleri taslaklar/site-yenileme/standini-kur, Hızlı standın stüdyo görselleri taslaklar/site-yenileme/model-cekim/masa/on/atlas.py ile asıl baskı dosyalarından üretildi; atlaslardaki sıra ADLAR sırasıdır, araya ad eklenmez. Ekranda görünen sıra SIRA'dır.
"""
import json
from urllib.parse import quote

WA = 'https://wa.me/905302466903?text='
# Paneldeki platform listesiyle aynı tutulur: (ad, müşteri okutunca ne olur)
ADLAR = [('Google yorumu', 'Müşteri doğrudan yorum ekranına gelir.'), ('Instagram', 'Hesabınız açılır.'), ('WhatsApp', 'Size yazılacak sohbet açılır.'), ('IBAN / Ödeme', 'Ödeme bilgileriniz açılır.'),
         ('Dijital Menü', 'Kendi menü adresiniz ücretsiz bağlanır.'), ('Web sitesi', 'Siteniz açılır.'), ('Tripadvisor', 'Tripadvisor sayfanız açılır.'), ('Facebook', 'Sayfanız açılır.'), ('TikTok', 'Profiliniz açılır.'),
         ('X', 'Profiliniz açılır.'), ('YouTube', 'Kanalınız açılır.'), ('LinkedIn', 'Sayfanız açılır.'), ('Pinterest', 'Panolarınız açılır.'), ('Threads', 'Profiliniz açılır.'),
         ('Telegram', 'Kanalınız ya da sohbetiniz açılır.'), ('Snapchat', 'Profiliniz açılır.'), ('Başka bağlantı', 'İstediğiniz sayfa açılır.')]
GOOGLE, INSTAGRAM, WHATSAPP, IBAN, MENU = range(5)
# Seçim listesinde görünen sıra. Hazır gelen seçimler öneridir, hepsi değişir.
SIRA = (INSTAGRAM, GOOGLE, MENU, IBAN, WHATSAPP, 7, 8, 10, 9, 13, 14, 11, 12, 15, 6, 5, 16)
ILK_MASA = (INSTAGRAM, GOOGLE, MENU)        # restoran, Trio ve kart Trio; Duo ilk ikisi
ILK_HIZLI = (INSTAGRAM, GOOGLE, WHATSAPP)   # 4 bağlantı seçilince IBAN eklenir (kullanıcı isteği, 29.12.2026: boş açılmaz)
ILK_UCLU = (INSTAGRAM, GOOGLE, WHATSAPP)
LOGO_NOT = 'Logo alanı işletmenize özel tasarlanır; buradaki logo örnektir.'
# Hızlı standda kart yüzlerinin merkezi: 3 ve 4 bağlantı için sol, üst (%)
HIZLI_YER = {3: ((34.555, 67.92), (50.135, 67.92), (65.555, 67.92)), 4: ((26.885, 76.05), (42.395, 76.05), (57.865, 76.05), (73.185, 76.05))}
# Restoran standı: kart yüzlerinin merkezi, eni, boyu (%); taslaklar/site-yenileme/model-cekim/masa/on/rest.py yazar
REST_YER = ((36.961, 71.378), (50.107, 71.383), (63.254, 71.388))
REST_EN, REST_BOY = 8.071, 12.647
# Premium Feedback: 2 Duo, 3 Trio; s "simge önde" (simge eğik karoda, QR kodlar arkada), q "QR önde" (simge dokunma halkasında). Merkez, en, boy (%) ve eğim; masa/fb/fbisle.py yazar
FB_YER = {'2s': ((35.274, 65.876, 21.547, 22.229, .0066, -.0094), (65.114, 66.083, 21.8, 22.363, .0066, .016)),
          '2q': ((35.001, 84.942, 14.848, 8.711, 0, -.0485), (64.991, 84.938, 14.842, 8.709, 0, .0486)),
          '3s': ((21.323, 64.865, 21.128, 21.49, -.002, -.0147), (49.824, 64.807, 21.159, 21.505, -.002, -.001), (78.399, 64.748, 21.191, 21.521, -.002, .0127)),
          '3q': ((20.506, 84.526, 14.827, 8.687, 0, -.0953), (49.98, 84.526, 14.826, 8.686, 0, 0), (79.485, 84.524, 14.825, 8.686, 0, .0955))}
FB_GORSEL = {'2s': 'fb-2', '2q': 'fb-2q', '3s': 'fb-3s', '3q': 'fb-3'}
FB_TASARIM = (('s', 'Simge önde', 'QR kodlar standın arkasında'), ('q', 'QR önde', 'Simge dokunma noktasında'))
WIFI_NOT = 'Şifreniz değişirse stand yeniden basılır. Misafirler için ayrı bir ağ kullanmanızı öneririz.'
UCLU_YER = ((16.5, 50.667, 11.0, 16.583), (38.625, 54.0, 12.062, 17.5), (61.875, 58.167, 13.125, 18.417))


def ad(k):
    return 'Henüz seçmedim' if k is None else ADLAR[k][0]


def sirali(secim):
    """WhatsApp mesajındaki numaralı liste; nfc-hub.js order() ile aynı."""
    return '\n'.join(f'{i}. {ad(k)}' for i, k in enumerate(secim, 1))


def mesaj(urun, fiyat, secim):
    """nfc-hub.js içindeki mesaj() ile aynı metin."""
    return f'Merhaba BG Studio 3D, {urun} ({fiyat}) istiyorum.\nSoldan sağa sıra:\n{sirali(secim)}\nİşletmemin adı: \nStand adedi: '


def _dugme(sinif, secim, haric=()):
    return f'<ul class="kur-kart {sinif}">' + ''.join(
        f'<li><button type="button" aria-pressed="{"true" if i in secim else "false"}" data-kur-k="{i}" data-acilir="{ADLAR[i][1]}" style="--n:{i}"><i><b>{secim.index(i) + 1 if i in secim else ""}</b></i><span>{ADLAR[i][0]}</span></button></li>'
        for i in SIRA if i not in haric) + '</ul>'


def _yuva(i, stil, secim):
    dolu = i < len(secim) and secim[i] is not None
    return (f'<button type="button" class="kur-yuva" data-kur-yuva="{i}" style="{stil}"{"" if dolu else " hidden"} aria-label="{f"{i + 1}. sıra: {ADLAR[secim[i]][0]}. Çıkarmak için dokunun" if dolu else ""}">'
            f'<u{" class=\"var\"" if dolu else ""} style="--n:{secim[i] if dolu else 0}"></u></button>')


def hizli(pricing, tl, prefix='../../'):
    """Hızlı Bağlantı Standı: 3 ya da 4 bağlantı üstten seçilir; hazır gelen sıra öneridir, müşteri değiştirir. Bu standda dijital menü yok. Davranış nfc-hub.js data-kur-hizli."""
    g, p3, p4 = f'{prefix}assets/images/nfc/kur/', *(tl(pricing['packages'][k]['price']) for k in ('hizli_stand', 'hizli_stand_4'))
    yuva = ''.join(_yuva(i, 'left:{}%;top:{}%;--w:8.95%;--h:9.8%;--m:matrix(1,0,0,1,0,0)'.format(*(HIZLI_YER[3] + HIZLI_YER[4][3:])[i]), ILK_HIZLI) for i in range(4))
    return f'''<section class="kur kur-fb" id="baglantilar" data-kur-hizli data-fiyat3="{p3}" data-fiyat4="{p4}" data-yer='{json.dumps(HIZLI_YER, separators=(',', ':'))}' style="--atlas:url('{g}kart.webp');--yuva:url('{g}yuva.webp')"><div class="shell">
<div class="kur-kol"><div class="kur-bas"><h2>Standınıza hangi bağlantılar gelsin?</h2><p>Önce bağlantı sayısını seçin. Hazır gelen sıra öneridir; kartlara dokunup değiştirebilirsiniz.</p></div>
<div class="kur-liste">{_secenek('hizli-sayi', 'Bağlantı sayısı', ('3', '3 bağlantı', p3), ('4', '4 bağlantı', p4))}{_bagla(ILK_HIZLI, 'is-nesne', 4, (MENU,))}</div>
<div class="kur-son"><p class="kur-not">Seçtiğiniz sıra WhatsApp mesajına kendiliğinden yazılır. Bağlantınız sonradan değişirse panelden istersiniz, biz güncelleriz; stand yeniden basılmaz. Görseldeki renkler Koala Petshop’un standından; QR kodlar örnektir.</p></div></div>
<div class="kur-kol">{_sahne(yuva, ('3', g + 'stand-3', 1280, 'Koala Petshop tasarımıyla örnek stand; seçtiğiniz bağlantılar önünde soldan sağa dizilir'), ('4', g + 'stand-4', 1280, ''), boy=1224, logo=True)}
<div class="kur-kontrol"><div class="kur-alt"><p class="kur-fiyat"><span data-hizli-fiyat>{p3}</span><span data-kur-adet data-hizli-ad>3 bağlantı, ilk 12 ay dahil</span></p><a class="nx-btn nx-btn-koyu" data-hizli-git href="{WA}{quote(mesaj('3 bağlantılı Hızlı Bağlantı Standı', p3, ILK_HIZLI))}" rel="noopener" target="_blank">WhatsApp’tan isteyin</a></div></div></div>
</div></section>'''


def _sahne(yuvalar, *fotolar, boy=None, logo=False):
    """Sağdaki örnek görsel: (anahtar, dosya, açıklama), ilki görünür. yuvalar: simge yerleri. logo: görselde bir işletmenin logosu varsa altına logonun özel tasarlandığı yazılır."""
    return '<div class="kur-sahne"><div class="kur-stand">' + ''.join(
        f'<img{" class=\"var\"" if not i else ""} data-g="{k}" src="{d}.webp" srcset="{d}-640.webp 640w, {d}.webp {en}w" sizes="(max-width:900px) 270px, 620px" width="{en}" height="{boy or en * 3 // 4}" alt="{alt}" loading="lazy" decoding="async">' for i, (k, d, en, alt) in enumerate(fotolar)) + yuvalar + '</div>' + (f'<p class="kur-logo">{LOGO_NOT}</p>' if logo else '') + '</div>'


def restoran_sahne():
    """Restoran standının önizlemesi: Yusuf Şef standının asıl modeli, seçilen bağlantılar önündeki kartlara oturur (nfc_alt_v33153._rest_hesap)."""
    g = '../../assets/images/nfc/kur/'
    yuva = ''.join(_yuva(i, f'left:{x}%;top:{y}%;--w:{REST_EN}%;--h:{REST_BOY}%;--m:none', ILK_MASA) for i, (x, y) in enumerate(REST_YER))
    return (f'<div class="kur-sahne kur-fb kur-43 kur-rest" style="--yuva:url(\'{g}rest-yuva.webp\')"><div class="kur-stand"><img class="var" src="{g}stand-restoran.webp" srcset="{g}stand-restoran-700.webp 700w, {g}stand-restoran.webp 1400w" sizes="(max-width:1000px) 330px, 620px" width="1400" height="933" '
            f'alt="Yusuf Şef için basılan restoran standı; seçtiğiniz üç bağlantı önünde soldan sağa dizilir" loading="lazy" decoding="async">{yuva}</div><p class="kur-logo">{LOGO_NOT}</p></div>')


def _secenek(ad, etiket, *dugme):
    return f'<div class="kur-tur" role="group" aria-label="{etiket}">' + ''.join(f'<button type="button" data-{ad}="{k}" aria-pressed="{"false" if i else "true"}">{a}<span>{n}</span></button>' for i, (k, a, n) in enumerate(dugme)) + '</div>'


def _bagla(secim, sinif='is-simge', yer=3, haric=()):
    """Bağlantı düğmeleri, seçilen sıra ve durum satırı."""
    return f'{_dugme(sinif, secim, haric)}<ol class="kur-sira" aria-label="Soldan sağa sıra">' + ''.join(
        f'<li data-kur-ad="{i}"{" hidden" if i >= len(secim) else " class=\"is-bos\"" if secim[i] is None else ""}>{"" if i >= len(secim) else "Boş" if secim[i] is None else ADLAR[secim[i]][0]}</li>' for i in range(yer)) + '</ol><p class="kur-durum" aria-live="polite" data-kur-durum></p>'


def yorum(p, tl, wifi, iste, degisiklik):
    """Panelsiz stand ailesi tek ekranda: Google yorum (1 bağlantı), 3 bağlantı, Wi-Fi; yalnız QR ya da QR + NFC. Davranış nfc-hub.js data-kur-yorum.
    #yalniz-qr, #qr-nfc, #uc-qr, #uc-nfc ve #wifi eski bağlantılar için durur. iste(tür): sipariş adresi. degisiklik: ücretsiz haktan sonraki WhatsApp ya da IBAN değişikliğinin ücreti."""
    g = '../../assets/images/'
    yuva = ''.join(_yuva(i, f"left:{x + w / 2:.3f}%;top:{y + h / 2:.3f}%;--w:{w}%;--h:{h}%;--m:none;--yuva:url('{g}nfc/kur/uclu-{i + 1}.webp')", ()) for i, (x, y, w, h) in enumerate(UCLU_YER))
    satir = [('Google yorum standı', 'Yalnız QR, 1 bağlantı', p['qr']), ('Google yorum standı', 'QR + NFC, 1 bağlantı', p['nfc']), ('3 bağlantılı stand', '3 QR', p['uc']), ('3 bağlantılı stand', '3 QR + 3 NFC', p['ucn'])] + ([('Kasa Wi-Fi standı', 'Yalnız QR', wifi[0])] if wifi else [])
    tablo = ''.join(f'<tr><th scope="row">{a}</th><td>{b}</td><td>{tl(c)}</td></tr>' for a, b, c in satir)
    fiyat = json.dumps({**{k: tl(v) for k, v in p.items()}, **({'wifi': tl(wifi[0])} if wifi else {})}, ensure_ascii=False, separators=(',', ':'))
    model = [('1', 'Google yorum', '1 bağlantı'), ('3', '3 bağlantı', 'Siz seçersiniz')] + ([('w', 'Wi-Fi', 'Misafir interneti')] if wifi else [])
    capa = ''.join(f'<span class="kur-capa" id="{k}"></span>' for k in ('yalniz-qr', 'qr-nfc', 'uc-qr', 'uc-nfc', 'wifi'))
    wifi_not = f'<p class="kur-tek" data-yorum-not="w" hidden>Kasada durur. Misafir QR’ı okutur, telefonu Wi-Fi’nize bağlanır; şifre sormaz, siz de söylemezsiniz. <a href="../masa-erisim-karti/#kasa-wifi">Masa Erişim Kartı</a> ile birlikte alırsanız <b>{tl(wifi[1])}</b>. {WIFI_NOT}</p>' if wifi else ''
    return f'''<section class="kur kur-fb kur-43 kur-yorum" id="fiyat" data-kur-yorum data-fiyat='{fiyat}'>{capa}<div class="shell">
<div class="kur-kol"><div class="kur-bas"><h2>Standınızı seçin, tek ödeme yapın.</h2><p>Yıllık ücret, üyelik ya da panel yok. Kargo ücreti alıcıya ait; Kuşadası’nda elden teslim alabilirsiniz.</p></div>
<div class="kur-liste">{_secenek('yorum-model', 'Stand', *model)}{_secenek('yorum-nfc', 'Nasıl açılsın?', ('0', 'Yalnız QR', 'Telefonun kamerasıyla okutulur'), ('1', 'QR + NFC', 'Telefonu yaklaştırmak da yeter'))}
<p class="kur-tek" data-yorum-not="1">Stand müşteriyi doğrudan işletmenizin Google yorum ekranına götürür. İşletmenizin adını yazmanız yeterli.</p>{wifi_not}<div data-yorum-not="3" hidden>{_bagla(ILK_UCLU)}<p class="kur-tek" data-yorum-degisir>WhatsApp ve IBAN sonradan değişebilir: ilk 12 ayda 1 kez ücretsiz, sonra {tl(degisiklik).replace(' ', '&nbsp;')}.</p></div></div>
<div class="kur-son"><p class="kur-not">Görsellerdeki QR kodlar örnektir; sizin standınıza işletmenizin bağlantıları ve Wi-Fi bilgisi basılır. Baskıdan önce 2 düzeltme ücretsizdir.</p>
<details class="nx-hepsi"><summary>Bütün standların fiyatı</summary><div class="nx-tablo" tabindex="0" role="region" aria-label="Bütün standların fiyatı"><table><thead><tr><th scope="col">Stand</th><th scope="col">İçinde</th><th scope="col">Tek ödeme</th></tr></thead><tbody>{tablo}</tbody></table></div></details></div></div>
<div class="kur-kol">{_sahne(yuva, ('1-0', g + 'nfc/kur/stand-google', 1280, 'Üstünde QR kod ve Google G simgesi olan beyaz stand; seçiminize göre değişir'), ('1-1', g + 'nfc/kur/stand-google-nfc', 1280, ''), ('3-0', g + 'nfc/kur/stand-uclu', 1600, ''), ('3-1', g + 'nfc/kur/stand-uclu-nfc', 1600, ''), *([('w-0', g + 'yenileme/stand-wifi', 1600, '')] if wifi else []))}
<div class="kur-kontrol"><div class="kur-alt"><p class="kur-fiyat"><span data-yorum-fiyat>{tl(p['qr'])}</span><span data-kur-adet data-yorum-ad>Yalnız QR, tek ödeme</span></p><a class="nx-btn nx-btn-koyu" data-yorum-git href="{iste('qr')}" rel="noopener" target="_blank">WhatsApp’tan isteyin</a></div></div></div>
</div></section>'''


# Masa Erişim Kartı'nda simge yerleri: merkez, en, boy (%) ve eğim; model-cekim/kart/yuva.py yazar
KART_YER = {'qr-duo': ((39.528, 66.936, 10.623, 11.215, -.1261, .1556), (65.815, 62.719, 10.468, 11.008, -.125, .2302)),
            'qr-trio': ((26.627, 69.246, 10.654, 11.34, -.1287, .1172), (52.626, 65.074, 10.499, 11.174, -.1276, .1896), (78.546, 60.51, 10.343, 10.883, -.1235, .2595)),
            'hybrid-duo': ((28.934, 62.53, 8.598, 9.055, -.1739, .2064), (50.258, 57.592, 8.38, 8.806, -.1747, .283)),
            'hybrid-trio': ((17.243, 65.51, 8.629, 9.097, -.1841, .1735), (38.402, 60.458, 8.443, 8.889, -.1808, .2477), (59.227, 55.182, 8.193, 8.681, -.1863, .3206))}


def kart(pricing, tl, modeller, grup):
    """Masa Erişim Kartı: 2 ya da 3 bağlantı, yalnız QR ya da QR + NFC, bağlantılar, kart sayısı, ekler ve fiyat tek ekranda. Davranış nfc-hub.js data-kur-kart.
    modeller: NF.KART_MODEL; grup(model): fiyat grubunun adı."""
    cift, ek, g = lambda r: f'{int(r["price"])}|{int(r["renewal"] or 0)}', pricing['extras'], '../../assets/images/nfc/kur/'
    fiyat = {k: pricing[grup(k)] for k in modeller}; bas = next(iter(modeller)); say = sorted(int(n) for n in fiyat[bas]); s = say[0]; ilk = fiyat[bas][str(s)]; secim = ILK_MASA[:2]
    adet = json.dumps([[n, {k: cift(r[str(n)]) for k, r in fiyat.items()}] for n in say], separators=(',', ':'))
    yuva = ''.join(_yuva(i, 'left:{}%;top:{}%;--w:{}%;--h:{}%;--m:matrix(1,{},{},1,0,0)'.format(*(KART_YER['qr-duo'] + KART_YER['qr-trio'][2:])[i]), secim) for i in range(3))
    baslik = ''.join(f'<th scope="col">{v[0]}</th>' for v in modeller.values())
    tablo = ''.join(f'<tr><th scope="row">{n} kart</th>' + ''.join(f'<td>{tl(r[str(n)]["price"])}<small>Yenileme {tl(r[str(n)]["renewal"])}</small></td>' for r in fiyat.values()) + '</tr>' for n in say)
    ileti = f'Merhaba BG Studio 3D, {s} adet {modeller[bas][0]} Masa Erişim Kartı ({tl(ilk["price"])}) istiyorum.\nSoldan sağa sıra:\n{sirali(secim)}\nİşletmemin adı: '
    menu, wifi = ek['card_menu'], ek['wifi_stand_card']
    ekle = lambda ad, yazi, alt, r: f'<button type="button" data-kart-{ad}="{cift(r)}" aria-pressed="false"><i aria-hidden="true"></i><span>{yazi}<em data-kart-{ad}-not>{alt}</em></span><b>+{tl(r["price"])}</b></button>'
    return f'''<section class="kur kur-fb kur-43" id="fiyat" data-kur-kart data-menu-buyuk="{cift(ek['card_menu_25'])}" data-adet='{adet}' data-yer='{json.dumps(KART_YER, separators=(',', ':'))}' style="--yuva:url('{g}kart-simge.webp')"><span class="kur-capa" id="modeller"></span><div class="shell">
<div class="kur-kol"><div class="kur-bas"><h2>Kartınızı kurun, fiyatını görün.</h2><p>Karttaki her bağlantı ayrı açılır. Bağlantı sayısını, nasıl açılacağını ve sırasını siz seçersiniz.</p></div>
<div class="kur-liste">{_secenek('kart-sayi-sec', 'Bağlantı sayısı', ('2', 'Duo', '2 bağlantı'), ('3', 'Trio', '3 bağlantı'))}{_secenek('kart-tur', 'Nasıl açılsın?', ('qr', 'Yalnız QR', 'Telefonun kamerasıyla okutulur'), ('hybrid', 'QR + NFC', 'Hybrid model, dokunarak da açılır'))}{_bagla(secim)}</div>
<div class="kur-son"><p class="kur-not">QR kodlar, logo çizimi, panel ve ilk 12 ay dahil. <a href="#ozellikler">Bütün özellikleri görün</a>. Görseldeki kart, LuckyLand Kuşadası için hazırladığımız tasarım çalışmasıdır; sizin kartınız kendi logonuza göre tasarlanır. QR kodlar örnektir.</p>
<details class="nx-hepsi"><summary>Bütün kart sayılarının fiyatı</summary><div class="nx-tablo nx-tablo-kart" tabindex="0" role="region" aria-label="Tüm kart fiyatları"><table><thead><tr><th scope="col">Adet</th>{baslik}</tr></thead><tbody>{tablo}</tbody></table></div></details></div></div>
<div class="kur-kol">{_sahne(yuva, *((k, g + 'kart-' + k, 1280, 'Örnek Masa Erişim Kartı; seçtiğiniz bağlantılar QR kodların altında soldan sağa dizilir' if k == bas else '') for k in modeller), logo=True)}
<div class="kur-kontrol"><div class="nx-adim"><button type="button" data-kart-az aria-label="Kart sayısını azalt">−</button><p><strong data-kart-sayi>{s}</strong> kart<span data-kart-icerik>{s * 2} QR</span></p><button type="button" data-kart-cok aria-label="Kart sayısını artır">+</button></div>
<input class="nx-kaydir" data-kart-kaydir type="range" min="0" max="{len(say) - 1}" step="1" value="0" autocomplete="off" aria-label="Kart sayısı"><p class="nx-olcek"><span>{s}</span><span>{say[-1]} kart</span></p>
<div class="kur-ek">{ekle('menu', 'Dijital menüyü biz hazırlayalım', f'10 dilde menü ve web sitesi. Yıllık yenilemeye {tl(menu["renewal"])} ekler.', menu)}{ekle('wifi', 'Kasa Wi-Fi standı ekle', f'Tek ödeme, yıllık ücreti yok. {WIFI_NOT}', wifi)}<a href="#menu-misafir">Menüyle neler açılır?</a></div>
<div class="kur-alt"><p class="kur-fiyat"><span data-kart-tutar>{tl(ilk['price'])}</span><span data-kur-adet data-kart-yenileme>Yıllık yenileme {tl(ilk['renewal'])}</span></p><a class="nx-btn nx-btn-koyu" data-kart-git href="{WA}{quote(ileti)}" rel="noopener" target="_blank">WhatsApp’tan isteyin</a></div></div></div>
</div></section>'''


def feedback(pricing, tl):
    """Premium Feedback Duo ve Trio. Fiyatlar panelden; davranış nfc-hub.js data-kur-fb. #duo-trio eski bağlantılar için durur."""
    duo, trio, ek = pricing['feedback_duo_packages'], pricing['feedback_trio_packages'], pricing['extras']
    cift = lambda r: f'{int(r["price"])}|{int(r["renewal"])}'
    say = sorted(int(k) for k in duo); s, ilk, g, secim = say[0], duo[str(say[0])], '../../assets/images/nfc/kur/', ILK_MASA[:2]
    adet = json.dumps([[n, cift(duo[str(n)]), cift(trio[str(n)])] for n in say], separators=(',', ':'))
    yer = json.dumps(FB_YER, separators=(',', ':'))
    stil = lambda x, y, w, h, b, k: f'left:{x}%;top:{y}%;--w:{w}%;--h:{h}%;--m:matrix(1,{b},{k},1,0,0)'
    yuva = ''.join(_yuva(i, stil(*(FB_YER['2s'] + FB_YER['3s'][2:])[i]), secim) for i in range(3))
    foto = lambda n, alt='': f'<img{" class=\"var\"" if n == "2s" else ""} data-g="{n}" src="{g}{FB_GORSEL[n]}.webp" srcset="{g}{FB_GORSEL[n]}-640.webp 640w, {g}{FB_GORSEL[n]}.webp 1280w" sizes="(max-width:900px) 230px, 620px" width="1280" height="1224" alt="{alt}" loading="lazy" decoding="async">'
    tablo = ''.join(f'<tr><th scope="row">{n} stand</th>' + ''.join(f'<td>{tl(k[str(n)]["price"])}</td><td>{tl(k[str(n)]["renewal"])}</td>' for k in (duo, trio)) + '</tr>' for n in say)
    ileti = f'Merhaba BG Studio 3D, {s} adet Premium Feedback Duo ({tl(ilk["price"])}) istiyorum.\nTasarım: {FB_TASARIM[0][1]}\nSoldan sağa sıra:\n{sirali(secim)}\nİşletmemin adı: '
    tasarim = ''.join(f'<button type="button" data-fb-tasarim="{k}" aria-pressed="{"true" if k == "s" else "false"}">{ad}<span>{n}</span></button>' for k, ad, n in FB_TASARIM)
    return f'''<section class="kur kur-fb" id="fiyat" data-kur-fb data-menu="{cift(ek['trio_menu'])}" data-menu-buyuk="{cift(ek['trio_menu_25'])}" data-adet='{adet}' data-yer='{yer}' style="--atlas:url('{g}fb-kart.webp');--yuva:url('{g}fb-yuva.webp')"><span class="kur-capa" id="duo-trio"></span><div class="shell">
<div class="kur-kol"><div class="kur-bas"><h2>Standınızı kurun, fiyatını görün.</h2><p>Duo iki, Trio üç bağlantı taşır; ikisi de adisyonu tutar. Her bağlantının bir dokunma noktası, bir de QR kodu olur. Tasarım seçimi fiyatı değiştirmez.</p></div>
<div class="kur-liste"><div class="kur-tur" role="group" aria-label="Model"><button type="button" data-fb-model="2" aria-pressed="true">Duo<span>2 bağlantı</span></button><button type="button" data-fb-model="3" aria-pressed="false">Trio<span>3 bağlantı</span></button></div><div class="kur-tur is-tasarim" role="group" aria-label="Tasarım">{tasarim}</div>{_dugme('is-nesne', secim)}<ol class="kur-sira" aria-label="Soldan sağa sıra">{''.join(f'<li data-kur-ad="{i}">{ADLAR[k][0]}</li>' for i, k in enumerate(secim))}<li data-kur-ad="2" hidden></li></ol><p class="kur-durum" aria-live="polite" data-kur-durum></p></div>
<div class="kur-son"><p class="kur-not">QR kodlar, logo çizimi, panel ve ilk 12 ay dahil. <a href="#ozellikler">Bütün özellikleri görün</a>. Renkler işletmenize göre seçilir; görseldeki QR kodlar ve adisyon örnektir.</p>
<details class="nx-hepsi"><summary>Bütün stand sayılarının fiyatı</summary><div class="nx-tablo" tabindex="0" role="region" aria-label="Tüm Duo ve Trio fiyatları"><table><thead><tr><th scope="col">Stand</th><th scope="col">Duo</th><th scope="col">Duo yenileme</th><th scope="col">Trio</th><th scope="col">Trio yenileme</th></tr></thead><tbody>{tablo}</tbody></table></div></details></div></div>
<div class="kur-kol"><div class="kur-sahne"><div class="kur-stand">{foto('2s', 'Adisyon tutuculu Premium Feedback standı; seçtiğiniz bağlantılar önünde soldan sağa dizilir')}{foto('2q')}{foto('3s')}{foto('3q')}{yuva}</div></div>
<div class="kur-kontrol"><div class="nx-adim"><button type="button" data-fb-az aria-label="Stand sayısını azalt">−</button><p><strong data-fb-sayi>{s}</strong> stand<span data-fb-nokta>{s * 2} NFC ve {s * 2} QR</span></p><button type="button" data-fb-cok aria-label="Stand sayısını artır">+</button></div>
<input class="nx-kaydir" data-fb-kaydir type="range" min="0" max="{len(say) - 1}" step="1" value="0" autocomplete="off" aria-label="Stand sayısı"><p class="nx-olcek"><span>{s}</span><span>{say[-1]} stand</span></p>
<div class="kur-ek"><button type="button" data-fb-menu aria-pressed="false"><i aria-hidden="true"></i><span>Dijital menüyü biz hazırlayalım<em data-fb-menu-not>10 dilde menü ve web sitesi. Yıllık yenilemeye {tl(ek['trio_menu']['renewal'])} ekler.</em></span><b data-fb-menu-tutar>+{tl(ek['trio_menu']['price'])}</b></button><a href="#menu-misafir">Menüyle neler açılır?</a></div>
<div class="kur-alt"><p class="kur-fiyat"><span data-fb-tutar>{tl(ilk['price'])}</span><span data-kur-adet data-fb-yenileme>Yıllık yenileme {tl(ilk['renewal'])}</span></p><a class="nx-btn nx-btn-koyu" data-fb-git href="{WA}{quote(ileti)}" rel="noopener" target="_blank">WhatsApp’tan isteyin</a></div></div></div>
</div></section>'''
