"""Standın bağlantılarını müşterinin seçtiği bölümler (kullanıcı isteği, 29.12.2026): Hızlı Bağlantı Standı'nda #baglantilar; Premium Feedback, Google Yorum Standı ve Masa Erişim Kartı'nda #fiyat (model, bağlantılar, sayı ve fiyat tek yerde).

Seçim standın üstünde görünür, WhatsApp mesajına soldan sağa numaralı yazılır. Davranış nfc-hub.js sonundadır (data-kur); JS kapalıyken ilk seçim ve bağlantısı çalışır.
3'lü standın görselleri taslaklar/site-yenileme/standini-kur, Hızlı standın stüdyo görselleri taslaklar/site-yenileme/model-cekim/masa/on/atlas.py ile asıl baskı dosyalarından üretildi; atlaslardaki sıra ADLAR sırasıdır, araya ad eklenmez.
"""
import json
from urllib.parse import quote

WA = 'https://wa.me/905302466903?text='
# Paneldeki platform listesiyle aynı tutulur: (ad, müşteri okutunca ne olur)
ADLAR = [('Google yorum', 'Müşteri doğrudan yorum ekranına gelir.'), ('Instagram', 'Hesabınız açılır.'), ('WhatsApp', 'Size yazılacak sohbet açılır.'), ('IBAN', 'Ödeme bilgileriniz açılır.'),
         ('Dijital menü', 'Menünüz telefonda açılır.'), ('Web sitesi', 'Siteniz açılır.'), ('Tripadvisor', 'Tripadvisor sayfanız açılır.'), ('Facebook', 'Sayfanız açılır.'), ('TikTok', 'Profiliniz açılır.'),
         ('X', 'Profiliniz açılır.'), ('YouTube', 'Kanalınız açılır.'), ('LinkedIn', 'Sayfanız açılır.'), ('Pinterest', 'Panolarınız açılır.'), ('Threads', 'Profiliniz açılır.'),
         ('Telegram', 'Kanalınız ya da sohbetiniz açılır.'), ('Snapchat', 'Profiliniz açılır.'), ('Başka bağlantı', 'İstediğiniz sayfa açılır.')]
ILK = (0, 1, 2)
# 3'lü standın fotoğrafında simge yerleri: sol, üst, en, boy (%)
# Hızlı standda kart yüzlerinin yeri: 3 ve 4 bağlantı için sol, üst (%); aynı sayılar nfc-hub.js place içinde
HIZLI_YER = {3: ((30.08, 63.02), (45.66, 63.02), (61.08, 63.02)), 4: ((22.41, 71.15), (37.92, 71.15), (53.39, 71.15), (68.71, 71.15))}
# Premium Feedback: 2 Duo, 3 Trio; s "simge önde" (simge eğik karoda, QR kodlar arkada), q "QR önde" (simge dokunma halkasında). Merkez, en, boy (%) ve eğim; masa/fb/fbisle.py yazar
FB_YER = {'2s': ((35.274, 65.876, 21.547, 22.229, .0066, -.0094), (65.114, 66.083, 21.8, 22.363, .0066, .016)),
          '2q': ((35.001, 84.942, 14.848, 8.711, 0, -.0485), (64.991, 84.938, 14.842, 8.709, 0, .0486)),
          '3s': ((21.323, 64.865, 21.128, 21.49, -.002, -.0147), (49.824, 64.807, 21.159, 21.505, -.002, -.001), (78.399, 64.748, 21.191, 21.521, -.002, .0127)),
          '3q': ((20.506, 84.526, 14.827, 8.687, 0, -.0953), (49.98, 84.526, 14.826, 8.686, 0, 0), (79.485, 84.524, 14.825, 8.686, 0, .0955))}
FB_GORSEL = {'2s': 'fb-2', '2q': 'fb-2q', '3s': 'fb-3s', '3q': 'fb-3'}
FB_TASARIM = (('s', 'Simge önde', 'QR kodlar standın arkasında'), ('q', 'QR önde', 'Simge dokunma noktasında'))
FB_ILK = (0, 1, 4)
UCLU_YER = ((16.5, 50.667, 11.0, 16.583), (38.625, 54.0, 12.062, 17.5), (61.875, 58.167, 13.125, 18.417))


def mesaj(urun, fiyat, secim=ILK):
    """nfc-hub.js içindeki mesaj() ile aynı metin."""
    return f'Merhaba BG Studio 3D, {urun} ({fiyat}) istiyorum.\nSoldan sağa sıra:\n' + '\n'.join(f'{i}. {ADLAR[k][0]}' for i, k in enumerate(secim, 1)) + '\nİşletmemin adı: \nStand adedi: '


def _dugme(sinif, secim=ILK):
    return f'<ul class="kur-kart {sinif}">' + ''.join(
        f'<li><button type="button" aria-pressed="{"true" if i in secim else "false"}" data-kur-k="{i}" data-acilir="{t}" style="--n:{i}"><i><b>{secim.index(i) + 1 if i in secim else ""}</b></i><span>{a}</span></button></li>'
        for i, (a, t) in enumerate(ADLAR)) + '</ul>'


def _yuva(i, stil='', secim=ILK):
    dolu = i < len(secim)
    return (f'<button type="button" class="kur-yuva" data-kur-yuva="{i}" style="{stil}"{"" if dolu else " hidden"} aria-label="{f"{i + 1}. sıra: {ADLAR[secim[i]][0]}. Çıkarmak için dokunun" if dolu else ""}">'
            f'<u{" class=\"var\"" if dolu else ""} style="--n:{secim[i] if dolu else 0}"></u></button>')


def _sira():
    return '<ol class="kur-sira" aria-label="Soldan sağa sıra">' + ''.join(f'<li data-kur-ad="{i}">{ADLAR[k][0]}</li>' for i, k in enumerate(ILK)) + '<li data-kur-ad="3" hidden></li></ol>'


def hizli(pricing, tl, prefix='../../'):
    g, p3, p4 = f'{prefix}assets/images/nfc/kur/', *(tl(pricing['packages'][k]['price']) for k in ('hizli_stand', 'hizli_stand_4'))
    yuva = ''.join(_yuva(i, 'left:{}%;top:{}%'.format(*HIZLI_YER[3][min(i, 2)])) for i in range(4))
    foto = lambda n, alt: f'<img data-g="{n}" src="{g}stand-{n}.webp" srcset="{g}stand-{n}-640.webp 640w, {g}stand-{n}.webp 1280w" sizes="(max-width:900px) 210px, 620px" width="1280" height="1224" alt="{alt}" loading="lazy" decoding="async">'
    return f'''<section class="kur" id="baglantilar" data-kur="hizli" data-fiyat3="{p3}" data-fiyat4="{p4}" style="--atlas:url('{g}kart.webp');--yuva:url('{g}yuva.webp')"><div class="shell">
<div class="kur-bas"><h2>Standınıza hangi bağlantılar gelsin?</h2><p>Kartlara dokunun, standda yerini alsın. Üç bağlantı standart, isterseniz dördüncüsü eklenir.</p></div>
<div class="kur-sag"><div class="kur-stand">{foto(3, 'Koala Petshop tasarımıyla örnek stand; seçtiğiniz bağlantılar önünde soldan sağa dizilir')}{foto(4, '')}{yuva}</div>
<div class="kur-alt"><p class="kur-fiyat"><span data-kur-fiyat>{p3}</span><span data-kur-adet>3 bağlantı, ilk 12 ay dahil</span></p><a class="nx-btn nx-btn-koyu" data-kur-git href="{WA}{quote(mesaj('3 bağlantılı Hızlı Bağlantı Standı', p3))}" rel="noopener" target="_blank">WhatsApp’tan isteyin</a></div></div>
<div class="kur-liste">{_dugme('is-nesne')}{_sira()}<p class="kur-durum" aria-live="polite" data-kur-durum></p><p class="kur-not">Seçtiğiniz sıra WhatsApp mesajına kendiliğinden yazılır. Bağlantınız sonradan değişirse panelden istersiniz, biz güncelleriz; stand yeniden basılmaz. Görseldeki renkler Koala Petshop’un standından; QR kodlar örnektir.</p></div>
</div></section>'''


def _sahne(yuvalar, *fotolar):
    """Sağdaki örnek görsel: (anahtar, dosya, açıklama), ilki görünür. yuvalar: simge yerleri."""
    return '<div class="kur-sahne"><div class="kur-stand">' + ''.join(
        f'<img{" class=\"var\"" if not i else ""} data-g="{k}" src="{d}.webp" srcset="{d}-640.webp 640w, {d}.webp {en}w" sizes="(max-width:900px) 270px, 620px" width="{en}" height="{en * 3 // 4}" alt="{alt}" loading="lazy" decoding="async">' for i, (k, d, en, alt) in enumerate(fotolar)) + yuvalar + '</div></div>'


def _secenek(ad, etiket, *dugme):
    return f'<div class="kur-tur" role="group" aria-label="{etiket}">' + ''.join(f'<button type="button" data-{ad}="{k}" aria-pressed="{"false" if i else "true"}">{a}<span>{n}</span></button>' for i, (k, a, n) in enumerate(dugme)) + '</div>'


def _bagla(secim, *satir):
    """Bağlantı düğmeleri, seçilen sıra ve durum satırı."""
    return f'{_dugme("is-simge", secim)}<ol class="kur-sira" aria-label="Soldan sağa sıra">' + ''.join(f'<li data-kur-ad="{i}"{"" if i < len(secim) else " hidden"}>{ADLAR[secim[i]][0] if i < len(secim) else ""}</li>' for i in range(3)) + '</ol><p class="kur-durum" aria-live="polite" data-kur-durum></p>'


def yorum(p, tl, wifi, iste):
    """Panelsiz stand ailesi tek ekranda: Google yorum (1 bağlantı), 3 bağlantı, Wi-Fi; yalnız QR ya da QR + NFC. Davranış nfc-hub.js data-kur-yorum.
    #yalniz-qr, #qr-nfc, #uc-qr, #uc-nfc ve #wifi eski bağlantılar için durur. iste(tür): sipariş adresi."""
    g = '../../assets/images/'
    yuva = ''.join(_yuva(i, f"left:{x + w / 2:.3f}%;top:{y + h / 2:.3f}%;--w:{w}%;--h:{h}%;--m:none;--yuva:url('{g}nfc/kur/uclu-{i + 1}.webp')", ()) for i, (x, y, w, h) in enumerate(UCLU_YER))
    satir = [('Google yorum standı', 'Yalnız QR, 1 bağlantı', p['qr']), ('Google yorum standı', 'QR + NFC, 1 bağlantı', p['nfc']), ('3 bağlantılı stand', '3 QR', p['uc']), ('3 bağlantılı stand', '3 QR + 3 NFC', p['ucn'])] + ([('Kasa Wi-Fi standı', 'Yalnız QR', wifi[0])] if wifi else [])
    tablo = ''.join(f'<tr><th scope="row">{a}</th><td>{b}</td><td>{tl(c)}</td></tr>' for a, b, c in satir)
    fiyat = json.dumps({**{k: tl(v) for k, v in p.items()}, **({'wifi': tl(wifi[0])} if wifi else {})}, ensure_ascii=False, separators=(',', ':'))
    model = [('1', 'Google yorum', '1 bağlantı'), ('3', '3 bağlantı', 'Siz seçersiniz')] + ([('w', 'Wi-Fi', 'Misafir interneti')] if wifi else [])
    capa = ''.join(f'<span class="kur-capa" id="{k}"></span>' for k in ('yalniz-qr', 'qr-nfc', 'uc-qr', 'uc-nfc', 'wifi'))
    wifi_not = f'<p class="kur-tek" data-yorum-not="w" hidden>Kasada durur. Misafir QR’ı okutur, telefonu Wi-Fi’nize bağlanır; şifre sormaz, siz de söylemezsiniz. <a href="../masa-erisim-karti/#kasa-wifi">Masa Erişim Kartı</a> ile birlikte alırsanız <b>{tl(wifi[1])}</b>.</p>' if wifi else ''
    return f'''<section class="kur kur-fb kur-43 kur-yorum" id="fiyat" data-kur-yorum data-fiyat='{fiyat}'>{capa}<div class="shell">
<div class="kur-kol"><div class="kur-bas"><h2>Standınızı seçin, tek ödeme yapın.</h2><p>Yıllık ücret, üyelik ya da panel yok. Kargo ücreti alıcıya ait; Kuşadası’nda elden teslim alabilirsiniz.</p></div>
<div class="kur-liste">{_secenek('yorum-model', 'Stand', *model)}{_secenek('yorum-nfc', 'Nasıl açılsın?', ('0', 'Yalnız QR', 'Telefonun kamerasıyla okutulur'), ('1', 'QR + NFC', 'Telefonu yaklaştırmak da yeter'))}
<p class="kur-tek" data-yorum-not="1">Stand müşteriyi doğrudan işletmenizin Google yorum ekranına götürür. İşletmenizin adını yazmanız yeterli.</p>{wifi_not}<div data-yorum-not="3" hidden>{_bagla(ILK)}</div></div>
<div class="kur-son"><p class="kur-not">Görsellerdeki QR kodlar örnektir; sizin standınıza işletmenizin bağlantıları ve Wi-Fi bilgisi basılır.</p>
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
    fiyat = {k: pricing[grup(k)] for k in modeller}; bas = next(iter(modeller)); say = sorted(int(n) for n in fiyat[bas]); s = say[0]; ilk = fiyat[bas][str(s)]; secim = ILK[:2]
    adet = json.dumps([[n, {k: cift(r[str(n)]) for k, r in fiyat.items()}] for n in say], separators=(',', ':'))
    yuva = ''.join(_yuva(i, 'left:{}%;top:{}%;--w:{}%;--h:{}%;--m:matrix(1,{},{},1,0,0)'.format(*(KART_YER['qr-duo'] + KART_YER['qr-trio'][2:])[i]), secim) for i in range(3))
    baslik = ''.join(f'<th scope="col">{v[0]}</th>' for v in modeller.values())
    tablo = ''.join(f'<tr><th scope="row">{n} kart</th>' + ''.join(f'<td>{tl(r[str(n)]["price"])}<small>Yenileme {tl(r[str(n)]["renewal"])}</small></td>' for r in fiyat.values()) + '</tr>' for n in say)
    ileti = f'Merhaba BG Studio 3D, {s} adet {modeller[bas][0]} Masa Erişim Kartı ({tl(ilk["price"])}) istiyorum.\nSoldan sağa sıra:\n' + '\n'.join(f'{i}. {ADLAR[k][0]}' for i, k in enumerate(secim, 1)) + '\nİşletmemin adı: '
    menu, wifi = ek['card_menu'], ek['wifi_stand_card']
    ekle = lambda ad, yazi, alt, r: f'<button type="button" data-kart-{ad}="{cift(r)}" aria-pressed="false"><i aria-hidden="true"></i><span>{yazi}<em>{alt}</em></span><b>+{tl(r["price"])}</b></button>'
    return f'''<section class="kur kur-fb kur-43" id="fiyat" data-kur-kart data-adet='{adet}' data-yer='{json.dumps(KART_YER, separators=(',', ':'))}' style="--yuva:url('{g}kart-simge.webp')"><span class="kur-capa" id="modeller"></span><div class="shell">
<div class="kur-kol"><div class="kur-bas"><h2>Kartınızı kurun, fiyatını görün.</h2><p>Karttaki her bağlantı ayrı açılır. Bağlantı sayısını, nasıl açılacağını ve sırasını siz seçersiniz.</p></div>
<div class="kur-liste">{_secenek('kart-sayi-sec', 'Bağlantı sayısı', ('2', 'Duo', '2 bağlantı'), ('3', 'Trio', '3 bağlantı'))}{_secenek('kart-tur', 'Nasıl açılsın?', ('qr', 'Yalnız QR', 'Telefonun kamerasıyla okutulur'), ('hybrid', 'QR + NFC', 'Hybrid model, dokunarak da açılır'))}{_bagla(secim)}</div>
<div class="kur-son"><p class="kur-not">Fiyata QR kodlar, logo çizimi, işletme paneli, kart bazlı raporlar ve ilk 12 ay dahildir. Görseldeki kart, LuckyLand Kuşadası için hazırladığımız tasarım çalışmasıdır; sizin kartınız kendi logonuza göre tasarlanır. QR kodlar örnektir.</p>
<details class="nx-hepsi"><summary>Bütün kart sayılarının fiyatı</summary><div class="nx-tablo nx-tablo-kart" tabindex="0" role="region" aria-label="Tüm kart fiyatları"><table><thead><tr><th scope="col">Adet</th>{baslik}</tr></thead><tbody>{tablo}</tbody></table></div></details></div></div>
<div class="kur-kol">{_sahne(yuva, *((k, g + 'kart-' + k, 1280, 'Örnek Masa Erişim Kartı; seçtiğiniz bağlantılar QR kodların altında soldan sağa dizilir' if k == bas else '') for k in modeller))}
<div class="kur-kontrol"><div class="nx-adim"><button type="button" data-kart-az aria-label="Kart sayısını azalt">−</button><p><strong data-kart-sayi>{s}</strong> kart<span data-kart-icerik>{s * 2} QR</span></p><button type="button" data-kart-cok aria-label="Kart sayısını artır">+</button></div>
<input class="nx-kaydir" data-kart-kaydir type="range" min="0" max="{len(say) - 1}" step="1" value="0" autocomplete="off" aria-label="Kart sayısı"><p class="nx-olcek"><span>{s}</span><span>{say[-1]} kart</span></p>
<div class="kur-ek">{ekle('menu', 'Dijital menüyü biz hazırlayalım', f'10 dilde menü ve web sitesi. Yıllık yenilemeye {tl(menu["renewal"])} ekler, kart sayısıyla değişmez.', menu)}{ekle('wifi', 'Kasa Wi-Fi standı ekle', 'Tek ödeme, yıllık ücreti yok.', wifi)}</div>
<div class="kur-alt"><p class="kur-fiyat"><span data-kart-tutar>{tl(ilk['price'])}</span><span data-kur-adet data-kart-yenileme>Yıllık yenileme {tl(ilk['renewal'])}</span></p><a class="nx-btn nx-btn-koyu" data-kart-git href="{WA}{quote(ileti)}" rel="noopener" target="_blank">WhatsApp’tan isteyin</a></div></div></div>
</div></section>'''


def feedback(pricing, tl):
    """Premium Feedback Duo ve Trio. Fiyatlar panelden; davranış nfc-hub.js data-kur-fb. #duo-trio eski bağlantılar için durur."""
    duo, trio, ek = pricing['feedback_duo_packages'], pricing['feedback_trio_packages'], pricing['extras']
    cift = lambda r: f'{int(r["price"])}|{int(r["renewal"])}'
    say = sorted(int(k) for k in duo); s, ilk, g, secim = say[0], duo[str(say[0])], '../../assets/images/nfc/kur/', FB_ILK[:2]
    adet = json.dumps([[n, cift(duo[str(n)]), cift(trio[str(n)])] for n in say], separators=(',', ':'))
    yer = json.dumps(FB_YER, separators=(',', ':'))
    stil = lambda x, y, w, h, b, k: f'left:{x}%;top:{y}%;--w:{w}%;--h:{h}%;--m:matrix(1,{b},{k},1,0,0)'
    yuva = ''.join(_yuva(i, stil(*(FB_YER['2s'] + FB_YER['3s'][2:])[i]), secim) for i in range(3))
    foto = lambda n, alt='': f'<img{" class=\"var\"" if n == "2s" else ""} data-g="{n}" src="{g}{FB_GORSEL[n]}.webp" srcset="{g}{FB_GORSEL[n]}-640.webp 640w, {g}{FB_GORSEL[n]}.webp 1280w" sizes="(max-width:900px) 230px, 620px" width="1280" height="1224" alt="{alt}" loading="lazy" decoding="async">'
    tablo = ''.join(f'<tr><th scope="row">{n} stand</th>' + ''.join(f'<td>{tl(k[str(n)]["price"])}</td><td>{tl(k[str(n)]["renewal"])}</td>' for k in (duo, trio)) + '</tr>' for n in say)
    ileti = f'Merhaba BG Studio 3D, {s} adet Premium Feedback Duo ({tl(ilk["price"])}) istiyorum.\nTasarım: {FB_TASARIM[0][1]}\nSoldan sağa sıra:\n' + '\n'.join(f'{i}. {ADLAR[k][0]}' for i, k in enumerate(secim, 1)) + '\nİşletmemin adı: '
    tasarim = ''.join(f'<button type="button" data-fb-tasarim="{k}" aria-pressed="{"true" if k == "s" else "false"}">{ad}<span>{n}</span></button>' for k, ad, n in FB_TASARIM)
    return f'''<section class="kur kur-fb" id="fiyat" data-kur-fb data-menu="{cift(ek['trio_menu'])}" data-menu-buyuk="{cift(ek['trio_menu_25'])}" data-adet='{adet}' data-yer='{yer}' style="--atlas:url('{g}fb-kart.webp');--yuva:url('{g}fb-yuva.webp')"><span class="kur-capa" id="duo-trio"></span><div class="shell">
<div class="kur-kol"><div class="kur-bas"><h2>Standınızı kurun, fiyatını görün.</h2><p>Duo iki, Trio üç bağlantı taşır; ikisi de adisyonu tutar. Her bağlantının bir dokunma noktası, bir de QR kodu olur. Tasarım seçimi fiyatı değiştirmez.</p></div>
<div class="kur-liste"><div class="kur-tur" role="group" aria-label="Model"><button type="button" data-fb-model="2" aria-pressed="true">Duo<span>2 bağlantı</span></button><button type="button" data-fb-model="3" aria-pressed="false">Trio<span>3 bağlantı</span></button></div><div class="kur-tur is-tasarim" role="group" aria-label="Tasarım">{tasarim}</div>{_dugme('is-nesne', secim)}<ol class="kur-sira" aria-label="Soldan sağa sıra">{''.join(f'<li data-kur-ad="{i}">{ADLAR[k][0]}</li>' for i, k in enumerate(secim))}<li data-kur-ad="2" hidden></li></ol><p class="kur-durum" aria-live="polite" data-kur-durum></p></div>
<div class="kur-son"><p class="kur-not">Fiyata QR kodlar, logo çizimi, işletme paneli, raporlar ve ilk 12 ay dahildir. Renkler işletmenize göre seçilir; görseldeki QR kodlar ve adisyon örnektir.</p>
<details class="nx-hepsi"><summary>Bütün stand sayılarının fiyatı</summary><div class="nx-tablo" tabindex="0" role="region" aria-label="Tüm Duo ve Trio fiyatları"><table><thead><tr><th scope="col">Stand</th><th scope="col">Duo</th><th scope="col">Duo yenileme</th><th scope="col">Trio</th><th scope="col">Trio yenileme</th></tr></thead><tbody>{tablo}</tbody></table></div></details></div></div>
<div class="kur-kol"><div class="kur-sahne"><div class="kur-stand">{foto('2s', 'Adisyon tutuculu Premium Feedback standı; seçtiğiniz bağlantılar önünde soldan sağa dizilir')}{foto('2q')}{foto('3s')}{foto('3q')}{yuva}</div></div>
<div class="kur-kontrol"><div class="nx-adim"><button type="button" data-fb-az aria-label="Stand sayısını azalt">−</button><p><strong data-fb-sayi>{s}</strong> stand<span data-fb-nokta>{s * 2} NFC ve {s * 2} QR</span></p><button type="button" data-fb-cok aria-label="Stand sayısını artır">+</button></div>
<input class="nx-kaydir" data-fb-kaydir type="range" min="0" max="{len(say) - 1}" step="1" value="0" autocomplete="off" aria-label="Stand sayısı"><p class="nx-olcek"><span>{s}</span><span>{say[-1]} stand</span></p>
<div class="kur-ek" data-fb-menu-alan hidden><button type="button" data-fb-menu aria-pressed="false"><i aria-hidden="true"></i><span>Dijital menüyü biz hazırlayalım<em data-fb-menu-not>10 dilde menü ve web sitesi. Yıllık yenilemeye {tl(ek['trio_menu']['renewal'])} ekler.</em></span><b data-fb-menu-tutar>+{tl(ek['trio_menu']['price'])}</b></button><a href="../restoran/#dijital-menu">Menünün özelliklerini görün</a></div>
<div class="kur-alt"><p class="kur-fiyat"><span data-fb-tutar>{tl(ilk['price'])}</span><span data-kur-adet data-fb-yenileme>Yıllık yenileme {tl(ilk['renewal'])}</span></p><a class="nx-btn nx-btn-koyu" data-fb-git href="{WA}{quote(ileti)}" rel="noopener" target="_blank">WhatsApp’tan isteyin</a></div></div></div>
</div></section>'''
