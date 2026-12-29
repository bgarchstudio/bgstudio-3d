"""Standın bağlantılarını müşterinin seçtiği bölümler (kullanıcı isteği, 29.12.2026): Hızlı Bağlantı Standı'nda #baglantilar, 3'lü QR standlarında her ürünün içi.

Seçim standın üstünde görünür, WhatsApp mesajına soldan sağa numaralı yazılır. Davranış nfc-hub.js sonundadır (data-kur); JS kapalıyken ilk seçim ve bağlantısı çalışır.
3'lü standın görselleri taslaklar/site-yenileme/standini-kur, Hızlı standın stüdyo görselleri taslaklar/site-yenileme/model-cekim/masa/on/atlas.py ile asıl baskı dosyalarından üretildi; atlaslardaki sıra ADLAR sırasıdır, araya ad eklenmez.
"""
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
HIZLI_YER = {3: ((30.22, 65.38), (45.69, 65.38), (61.07, 65.38)), 4: ((22.44, 68.4), (37.94, 68.4), (53.4, 68.4), (68.74, 68.4))}
UCLU_YER = ((16.5, 50.667, 11.0, 16.583), (38.625, 54.0, 12.062, 17.5), (61.875, 58.167, 13.125, 18.417))


def mesaj(urun, fiyat, secim=ILK):
    """nfc-hub.js içindeki mesaj() ile aynı metin."""
    return f'Merhaba BG Studio 3D, {urun} ({fiyat}) istiyorum.\nSoldan sağa sıra:\n' + '\n'.join(f'{i}. {ADLAR[k][0]}' for i, k in enumerate(secim, 1)) + '\nİşletmemin adı: \nStand adedi: '


def _dugme(sinif):
    return f'<ul class="kur-kart {sinif}">' + ''.join(
        f'<li><button type="button" aria-pressed="{"true" if i in ILK else "false"}" data-kur-k="{i}" data-acilir="{t}" style="--n:{i}"><i><b>{ILK.index(i) + 1 if i in ILK else ""}</b></i><span>{a}</span></button></li>'
        for i, (a, t) in enumerate(ADLAR)) + '</ul>'


def _yuva(i, stil=''):
    dolu = i < len(ILK)
    return (f'<button type="button" class="kur-yuva" data-kur-yuva="{i}" style="{stil}"{"" if dolu else " hidden"} aria-label="{f"{i + 1}. sıra: {ADLAR[ILK[i]][0]}. Çıkarmak için dokunun" if dolu else ""}">'
            f'<u{" class=\"var\"" if dolu else ""} style="--n:{ILK[i] if dolu else 0}"></u></button>')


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


def uclu(k, kimlik, ad, metin, fiyat, image, ters=''):
    """3'lü stand kartı. image: gövdenin görsel yardımcısı. Seçim iki kartta ortaktır."""
    dosya, nfc = ('stand-uclu-nfc', ' ve üç dokunma işareti') if k == 'ucn' else ('stand-uclu', '')
    yuva = ''.join(_yuva(i, f"left:{x}%;top:{y}%;width:{w}%;height:{h}%;--atlas:url('../../assets/images/nfc/kur/uclu-{i + 1}.webp')") for i, (x, y, w, h) in enumerate(UCLU_YER))
    return (f'<article class="ys-uc{ters}" id="{kimlik}" data-kur="uclu" data-urun="{ad}" data-fiyat3="{fiyat}"><div class="ys-uc-foto"><div class="kur-foto">'
            + image(f'assets/images/nfc/kur/{dosya}.webp', f'Üstünde üç QR kod{nfc} olan beyaz stand; seçtiğiniz simgeler soldan sağa dizilir', '(max-width:900px) 92vw, 50vw', False) + yuva
            + f'</div></div><div class="ys-uc-yazi"><h3>{ad}</h3><p>{metin}</p>{_sira()}</div>'
            f'<div class="kur-secim"><p class="kur-durum" aria-live="polite" data-kur-durum></p>{_dugme("is-simge")}</div>'
            f'<div class="kur-al"><p class="ys-price"><b>{fiyat}</b> <span>tek ödeme</span></p><a class="primary-cta" data-kur-git href="{WA}{quote(mesaj(ad + " stand" if not ad.endswith("stand") else ad, fiyat))}" rel="noopener" target="_blank">{ad} iste</a></div></article>')
