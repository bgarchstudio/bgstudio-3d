"""Standın bağlantılarını müşterinin seçtiği bölümler (kullanıcı isteği, 29.12.2026): Hızlı Bağlantı Standı'nda #baglantilar, 3'lü QR standında kartın içi, Premium Feedback'te #fiyat (Duo ya da Trio, bağlantılar, stand sayısı ve fiyat tek yerde).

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
# Premium Feedback: Duo'da simge eğik karoda, Trio'da dildeki halkanın içinde durur. Merkez, en, boy (%) ve eğim; masa/fb/fbisle.py yazar
FB_YER = {2: ((35.274, 65.876, 21.547, 22.229, .0066, -.0094), (65.114, 66.083, 21.8, 22.363, .0066, .016)),
          3: ((20.506, 84.526, 14.827, 8.687, 0, -.0953), (49.98, 84.526, 14.826, 8.686, 0, 0), (79.485, 84.524, 14.825, 8.686, 0, .0955))}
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


def uclu(fiyat, fiyat_nfc, image):
    """3'lü stand: yalnız QR ya da QR + NFC, bağlantılar ve fiyat tek kartta. data-uc=0 yalnız QR, data-uc=1 NFC'li; hangisinin göründüğünü CSS'teki :has seçer, JS kapalıyken de çalışır.
    #uc-nfc eski bağlantılar ve NFC + QR sayfası için durur, nfc-hub.js o adresle gelene NFC'liyi seçili açar."""
    yuva = ''.join(_yuva(i, f"left:{x}%;top:{y}%;width:{w}%;height:{h}%;--atlas:url('../../assets/images/nfc/kur/uclu-{i + 1}.webp')") for i, (x, y, w, h) in enumerate(UCLU_YER))
    foto = lambda n, dosya, alt: f'<div class="kur-yuz" data-yuz="{n}">' + image(f'assets/images/nfc/kur/{dosya}.webp', alt, '(max-width:900px) 92vw, 50vw', False) + '</div>'
    tur = ((0, '3 QR’lı stand', fiyat, 'Yalnız QR', 'Müşteri istediği QR kodu telefonunun kamerasıyla okutur.'), (1, '3 QR + 3 NFC’li stand', fiyat_nfc, 'QR + NFC', 'Müşteri telefonunu simgeye yaklaştırır ya da üstündeki QR’ı okutur.'))
    sec = ''.join(f'<label><input type="radio" name="uc-tur" value="{n}" autocomplete="off"{"" if n else " checked"}><span>{ad}</span></label>' for n, _, _, ad, _ in tur)
    al = ''.join(f'<div data-uc="{n}"><p class="ys-price"><b>{f}</b> <span>tek ödeme</span></p><a class="primary-cta" data-kur-git data-urun="{urun}" data-fiyat="{f}" href="{WA}{quote(mesaj(urun, f))}" rel="noopener" target="_blank">WhatsApp’tan isteyin</a></div>' for n, urun, f, _, _ in tur)
    return (f'<article class="ys-uc" id="uc-qr" data-kur="uclu"><span class="kur-capa" id="uc-nfc"></span><div class="ys-uc-foto"><div class="kur-foto">'
            + foto(0, 'stand-uclu', 'Üstünde üç QR kod olan beyaz stand; seçtiğiniz simgeler soldan sağa dizilir') + foto(1, 'stand-uclu-nfc', '') + yuva
            + '</div></div><div class="ys-uc-yazi"><h3>3 bağlantılı stand</h3><p>Google yorum, Instagram, IBAN ya da başka bir sayfanız. Üç bağlantıyı ve sırasını siz seçersiniz.</p>'
            f'<fieldset class="ys-uc-sec"><legend>Nasıl açılsın?</legend>{sec}</fieldset>' + ''.join(f'<p class="kur-nasil" data-uc="{n}">{m}</p>' for n, _, _, _, m in tur) + '</div>'
            f'<div class="kur-secim">{_dugme("is-simge")}{_sira()}<p class="kur-durum" aria-live="polite" data-kur-durum></p></div><div class="kur-al">{al}</div></article>')


def feedback(pricing, tl):
    """Premium Feedback Duo ve Trio. Fiyatlar panelden; davranış nfc-hub.js data-kur-fb. #duo-trio eski bağlantılar için durur."""
    duo, trio, ek = pricing['feedback_duo_packages'], pricing['feedback_trio_packages'], pricing['extras']
    cift = lambda r: f'{int(r["price"])}|{int(r["renewal"])}'
    say = sorted(int(k) for k in duo); s, ilk, g, secim = say[0], duo[str(say[0])], '../../assets/images/nfc/kur/', FB_ILK[:2]
    adet = json.dumps([[n, cift(duo[str(n)]), cift(trio[str(n)])] for n in say], separators=(',', ':'))
    yer = json.dumps(FB_YER, separators=(',', ':'))
    stil = lambda x, y, w, h, b, k: f'left:{x}%;top:{y}%;--w:{w}%;--h:{h}%;--m:matrix(1,{b},{k},1,0,0)'
    yuva = ''.join(_yuva(i, stil(*(FB_YER[2] + FB_YER[3][2:])[i]), secim) for i in range(3))
    foto = lambda n, alt: f'<img data-g="{n}" src="{g}fb-{n}.webp" srcset="{g}fb-{n}-640.webp 640w, {g}fb-{n}.webp 1280w" sizes="(max-width:900px) 230px, 620px" width="1280" height="1224" alt="{alt}" loading="lazy" decoding="async">'
    tablo = ''.join(f'<tr><th scope="row">{n} stand</th>' + ''.join(f'<td>{tl(k[str(n)]["price"])}</td><td>{tl(k[str(n)]["renewal"])}</td>' for k in (duo, trio)) + '</tr>' for n in say)
    ileti = f'Merhaba BG Studio 3D, {s} adet Premium Feedback Duo ({tl(ilk["price"])}) istiyorum.\nSoldan sağa sıra:\n' + '\n'.join(f'{i}. {ADLAR[k][0]}' for i, k in enumerate(secim, 1)) + '\nİşletmemin adı: '
    return f'''<section class="kur kur-fb" id="fiyat" data-kur-fb data-menu="{cift(ek['trio_menu'])}" data-menu-buyuk="{cift(ek['trio_menu_25'])}" data-adet='{adet}' data-yer='{yer}' style="--atlas:url('{g}fb-kart.webp');--yuva:url('{g}fb-yuva.webp')"><span class="kur-capa" id="duo-trio"></span><div class="shell">
<div class="kur-kol"><div class="kur-bas"><h2>Standınızı kurun, fiyatını görün.</h2><p>Duo iki, Trio üç bağlantı taşır. Her bağlantının bir dokunma noktası, bir de QR kodu olur; ikisi de adisyonu tutar.</p></div>
<div class="kur-liste"><div class="kur-tur" role="group" aria-label="Model"><button type="button" data-fb-model="2" aria-pressed="true">Duo<span>2 bağlantı</span></button><button type="button" data-fb-model="3" aria-pressed="false">Trio<span>3 bağlantı</span></button></div>{_dugme('is-nesne', secim)}<ol class="kur-sira" aria-label="Soldan sağa sıra">{''.join(f'<li data-kur-ad="{i}">{ADLAR[k][0]}</li>' for i, k in enumerate(secim))}<li data-kur-ad="2" hidden></li></ol><p class="kur-durum" aria-live="polite" data-kur-durum></p></div>
<div class="kur-son"><p class="kur-not">Fiyata QR kodlar, logo çizimi, işletme paneli, raporlar ve ilk 12 ay dahildir. Renkler işletmenize göre seçilir; görseldeki QR kodlar ve adisyon örnektir.</p>
<details class="nx-hepsi"><summary>Bütün stand sayılarının fiyatı</summary><div class="nx-tablo" tabindex="0" role="region" aria-label="Tüm Duo ve Trio fiyatları"><table><thead><tr><th scope="col">Stand</th><th scope="col">Duo</th><th scope="col">Duo yenileme</th><th scope="col">Trio</th><th scope="col">Trio yenileme</th></tr></thead><tbody>{tablo}</tbody></table></div></details></div></div>
<div class="kur-kol"><div class="kur-sahne"><div class="kur-stand">{foto(2, 'Adisyon tutuculu Premium Feedback standı; seçtiğiniz bağlantılar önünde soldan sağa dizilir')}{foto(3, '')}{yuva}</div></div>
<div class="kur-kontrol"><div class="nx-adim"><button type="button" data-fb-az aria-label="Stand sayısını azalt">−</button><p><strong data-fb-sayi>{s}</strong> stand<span data-fb-nokta>{s * 2} NFC ve {s * 2} QR</span></p><button type="button" data-fb-cok aria-label="Stand sayısını artır">+</button></div>
<input class="nx-kaydir" data-fb-kaydir type="range" min="0" max="{len(say) - 1}" step="1" value="0" autocomplete="off" aria-label="Stand sayısı"><p class="nx-olcek"><span>{s}</span><span>{say[-1]} stand</span></p>
<div class="kur-ek" data-fb-menu-alan hidden><button type="button" data-fb-menu aria-pressed="false"><i aria-hidden="true"></i><span>Dijital menüyü biz hazırlayalım<em data-fb-menu-not>10 dilde menü ve web sitesi. Yıllık yenilemeye {tl(ek['trio_menu']['renewal'])} ekler.</em></span><b data-fb-menu-tutar>+{tl(ek['trio_menu']['price'])}</b></button><a href="../restoran/#dijital-menu">Menünün özelliklerini görün</a></div>
<div class="kur-alt"><p class="kur-fiyat"><span data-fb-tutar>{tl(ilk['price'])}</span><span data-kur-adet data-fb-yenileme>Yıllık yenileme {tl(ilk['renewal'])}</span></p><a class="nx-btn nx-btn-koyu" data-fb-git href="{WA}{quote(ileti)}" rel="noopener" target="_blank">WhatsApp’tan isteyin</a></div></div></div>
</div></section>'''
