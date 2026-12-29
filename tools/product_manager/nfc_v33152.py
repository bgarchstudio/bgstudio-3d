"""v3.3.152 — NFC + QR ana sayfası (/nfc-qr/).

Fiyatlar panelden (active_nfc_pricing), işletmeler panel kayıtlarından, yorum ve okutma sayıları NFC sisteminden gelir;
burada fiyat ya da sayı yazılmaz. Rakiplere yol göstermemek için bu sayfada standın iç yapısı, arka yüzü ve panelin
ekran görüntüsü gösterilmez; görseller de büyütülmez. Özellikler yazıyla anlatılır (kaynak: BG Studio - NFC/3D-SITE-NFC-GUNCELLEME.md).
"""
import hashlib
import html
import re
from pathlib import Path
from urllib.parse import quote

import kazanim_v33137 as KZ
import nfc_fiyat as NF
import review_stand_v33118 as RS

ROOT = Path(__file__).resolve().parents[2]
REF, URUN, VITRIN = 'assets/images/references/', 'assets/images/nfc/products/', 'assets/images/nfc/vitrin/'

# Yazılı posterlerin yazısız kareleri: kaynak görsel -> (md5 başı, kare, büyük boyun ölçüsü ya da None).
# Panelden yeni görsel yüklenirse md5 tutmaz ve yüklenen görsel olduğu gibi kullanılır.
# Kareleri üreten betik: taslaklar/nfc-vitrin/kareleri-uret.py
KARE = {
    REF + 'circolo-kusadasi.webp': ('a7fa5a1a6b52', 'circolo-kusadasi', None),
    REF + 'planet-yucca.webp': ('c40d0e52a198', 'planet-yucca', None),
    REF + 'yenipazar-pidecisi.webp': ('955bacc53193', 'yenipazar-pidecisi', None),
    REF + 'istavrit-restaurant.webp': ('e9b79f8c8dcd', 'istavrit-restaurant', (1000, 667)),
    REF + 'yusuf-sef.webp': ('45f03001c3a1', 'yusuf-sef', None),
    REF + 'koala-petshop.webp': ('1e94fd8b1ae9', 'koala-petshop', (1000, 667)),
    REF + 'naz-balik-restaurant.webp': ('de83dc3e29fe', 'naz-balik-restaurant', None),
    URUN + 'feedback-duo.webp': ('3d6b1655b46b', 'duo', (1000, 667)),
    URUN + 'restaurant-packages.webp': ('30ed9a02c76b', 'yusuf-sef-set', (1000, 667)),
    URUN + 'quick-stand.webp': ('0046836ed648', 'koala-petshop', (1000, 667)),
}
KAPASITE = [25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 110, 120]
PAKET = [('baslangic', 'Başlangıç', 10, 30), ('profesyonel', 'Profesyonel', 15, 45), ('premium', 'Premium', 20, 60)]
MENU_KAPSAM = '10 dilde tek dijital menü (Türkçe, İngilizce ve 8 dile çeviri), her üründe içindekiler, 14 alerjen ve yaklaşık kalori'
LOGO_KAPSAM = 'Logonuzu biz hazırlarız; standda, menüde ve web sitenizde kullanılır'
HEDEF = {'restaurant_packages': 'restoran/', 'quick_stand': 'hizli-baglanti/', 'feedback_duo': 'feedback/'}
WA = 'https://wa.me/905302466903?text='
# Kamera ekranındaki kodlar (29x29, satır başına onaltılık; 1 = açık kare). Standdaki kodların görünümünden çizildi,
# okutulunca bir yere gitmesin ve işletmenin okutma sayısı artmasın diye kareleri bilerek değiştirildi.
KODLAR = {
    'instagram': '1fdf1e7f 10469c41 1759145d 1751a85d 1753fa5d 1049a241 1fd5557f 00030a00 1e59099d 0e9cbe69 1bd25037 0e2f94f9 0fefcae9 181e234d 075103ff 17111452 0552ffb8 0489d786 0077dc96 0884b9d5 0c5b9bf0 001ec91d 1fcf3550 1040b91d 174c5bf4 175732e8 175f852c 105c771a 1fd12e77',
    'google': '1fcf5b7f 105a0241 1742005d 175eb05d 17471d5d 10567541 1fd5557f 0001cb00 1f7f56aa 089c5cfa 056a7180 1d1b056e 1bf4064c 03ad9bb9 05f0042c 1ea91046 1fe0a25e 163d163b 16c738d5 10be55fe 11723bff 0010051f 1fd2b750 10420b14 175a6df7 175810f9 1751777e 1050071b 1fdce8ec',
    'menu': '1fc58a7f 10564941 174e595d 1753e45d 174dbf5d 1052f041 1fd5557f 00086200 1f7ed2aa 1b9b1c21 14690f97 1e06b7a7 1e7eb069 02a0f359 0af2614c 1d315547 07418c4c 0e1c5202 004fb8c7 08867ddf 1bde5bfd 0010a71e 1fd4ef5c 104c0f1f 175875f5 175c1da6 175b7677 10566b08 1fd6fa30',
}
_TIK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
_OK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
_YILDIZ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.500l6.5-.9z"/></svg>'


def esc(t):
    return html.escape(str(t or ''))


def _kod_ciz(ad):
    yol = ''
    for y, satir in enumerate(KODLAR[ad].split()):
        for m in re.finditer('1+', format(int(satir, 16), '029b')):
            yol += f'M{m.start()} {y}h{len(m[0])}v1h-{len(m[0])}z'
    return f'<svg data-kod="{ad}" viewBox="0 0 29 29" shape-rendering="crispEdges"><path fill="currentColor" d="{yol}"/></svg>'


def _foto(kaynak, alt, prefix, sizes, dik=''):
    """dik: kareye yakın alanın ekran koşulu; o ekranda varsa ürünün kare çekimi gösterilir, geniş görsel kenarından kesilmez."""
    kaynak = str(kaynak or '').replace('\\', '/').lstrip('/')
    dosya = ROOT / kaynak
    if not kaynak or not dosya.is_file():
        return ''
    ozet, kare, boy = KARE.get(kaynak, ('', '', None))
    if kare and hashlib.md5(dosya.read_bytes()).hexdigest().startswith(ozet):
        kucuk = f'{prefix}{VITRIN}{kare}-480.webp'
        kaynakca = f'<source media="{dik}" srcset="{prefix}{VITRIN}{kare}-kare-{240 if "max" in dik else 1000}.webp">' if dik and (ROOT / f'{VITRIN}{kare}-kare-1000.webp').is_file() else ''
        sar = lambda g: f'<picture>{kaynakca}{g}</picture>' if kaynakca else g
        if boy:
            return sar(f'<img src="{prefix}{VITRIN}{kare}.webp" srcset="{kucuk} 480w, {prefix}{VITRIN}{kare}.webp {boy[0]}w" sizes="{sizes}" '
                    f'width="{boy[0]}" height="{boy[1]}" alt="{esc(alt)}" loading="lazy" decoding="async">')
        return f'<img src="{kucuk}" width="480" height="320" alt="{esc(alt)}" loading="lazy" decoding="async">'
    from PIL import Image
    with Image.open(dosya) as m:
        w, h = m.size
    return f'<img src="{prefix}{esc(kaynak)}" width="{w}" height="{h}" alt="{esc(alt)}" loading="lazy" decoding="async">'


def _giris(fiyat, tl, prefix):
    p = fiyat['packages']

    def nokta(ad, etiket, secili):
        return (f'<button type="button" class="nx-nokta nx-nokta-{ad}" data-nx-sec="{ad}" aria-pressed="{"true" if secili else "false"}" aria-controls="nx-ekran">'
                f'<span>{etiket}</span></button>')

    def kod(ad, etiket):
        return (f'<button type="button" class="nx-nokta nx-kod nx-kod-{ad}" data-nx-sec="{ad}" data-nx-qr aria-pressed="false" aria-controls="nx-ekran">'
                f'<span>{etiket}</span></button>')

    from nfc_menu_v33154 import _CUBUK      # restoran sayfasındaki telefonla aynı alt çubuk

    def yemek(ad):
        return f'<img src="{prefix}assets/images/nfc/menu/{ad}-160.webp" width="160" height="160" alt="" loading="lazy" decoding="async">'

    def satir(foto, ad, alt):
        return f'<li>{yemek(foto)}<span><b>{ad}</b><i>{alt}</i></span></li>'

    return f'''<section class="nx-giris" data-nfc-hub-v3167="main" data-nx-giris><div class="shell nx-giris-yazi"><h1>NFC standa yaklaşan telefon menünüzü açar.</h1>
<p class="nx-giris-lead">İşletmenize özel tasarlayıp 3D bastığımız stand masada durur. Misafir telefonunu yaklaştırır ya da QR kodu okutur; menünüz, Google yorumunuz veya Instagram sayfanız açılır.</p>
<div class="hero-actions"><a class="nx-btn nx-btn-acik" href="#sistemler">Sisteminizi seçin</a><a class="nx-btn nx-btn-cizgi" href="#paket-karsilastirma">Restoran paketleri</a></div>
<p class="nx-giris-fiyat">3 bağlantılı stand {tl(p['hizli_stand'].get('price'))}, 10 masalık restoran paketi {tl(p['baslangic'].get('price'))}. QR kodlar ve logo çizimi fiyatın içinde.</p></div>
<div class="nx-sahne"><img class="nx-sahne-foto" src="{prefix}{VITRIN}giris.webp" srcset="{prefix}{VITRIN}giris-960.webp 960w, {prefix}{VITRIN}giris.webp 1600w" sizes="(max-width:1100px) 155vw, 97vw" width="1600" height="900" alt="Restoran masasında Yusuf Şef için basılmış siyah NFC + QR stand; üzerinde Instagram, Google ve menü simgeleri" fetchpriority="high" decoding="async">
<div role="group" aria-label="Standdaki QR kodlar ve simgeler">{kod('instagram', 'Instagram QR kodunu okut')}{kod('google', 'Google yorum QR kodunu okut')}{kod('menu', 'Menü QR kodunu okut')}{nokta('instagram', 'Instagram’ı aç', False)}{nokta('google', 'Google yorumunu aç', False)}{nokta('menu', 'Menüyü aç', True)}</div>
<div class="nx-telefon"><div class="nx-ekran" id="nx-ekran" aria-live="polite">
<div class="nx-ek" data-nx-ek="menu"><p class="nx-ek-ust"><b>Menü</b><span>TR</span></p><ul class="nx-ek-liste">{satir('levrek', 'Levrek ızgara', 'Alerjen: balık')}{satir('kofte', 'Izgara köfte', 'Alerjen: gluten')}{satir('salata', 'Çoban salata', 'Yaklaşık 180 kcal')}{satir('sutlac', 'Fırın sütlaç', 'Alerjen: süt')}</ul><p class="nx-ek-cubuk">{_CUBUK}</p></div>
<div class="nx-ek" data-nx-ek="google" hidden><p class="nx-ek-logo">{RS._G}</p><p class="nx-ek-soru">Deneyiminiz nasıldı?</p><p class="nx-ek-yildiz">{_YILDIZ * 5}</p><p class="nx-ek-kutu">Birkaç cümle yazın</p><p class="nx-ek-dugme">Yorumu gönder</p></div>
<div class="nx-ek" data-nx-ek="instagram" hidden><p class="nx-ek-logo">{RS._IG}</p><p class="nx-ek-soru">İşletmenizin sayfası</p><p class="nx-ek-dugme">Takip et</p><p class="nx-ek-izgara">{''.join(yemek(y) for y in ('levrek', 'latte', 'salata', 'tavuk', 'sutlac', 'kofte'))}</p></div>
<div class="nx-kamera" data-nx-kamera hidden aria-hidden="true"><i>{''.join(_kod_ciz(k) for k in KODLAR)}</i><p>QR kod okutuluyor</p></div>
</div></div></div>
<div class="shell nx-ipucu"><span>Standdaki simgelere ya da QR kodlara dokunun, telefonda ne açıldığını görün. Ekranlar örnektir.</span></div></section>'''


def _isletme(item, b, prefix):
    ad, slug = str(item.get('name') or ''), item.get('slug')
    tur, _, sistem = str(item.get('category') or '').partition('•')
    sistem = (sistem or tur).strip()
    etiket = b['etiket']([str(x) for x in (item.get('tags') or [])], ad, item.get('headline'), item.get('category'))
    etiket = [t for t in etiket if t not in ('Kuşadası', 'NFC + QR')][:4]
    bag, ton, kimlik = esc(b['proje_url'](item, prefix)), b['ton'](item, legacy_alternate=False), b['kimlik'](item)
    s, sayi = KZ.sayilar(slug), ''
    if s:
        yorum, okutma = ('' if s['fark'] > 0 else ' hidden'), ('' if s['okutma'] >= KZ.EN_AZ_OKUTMA else ' hidden')
        sayi = (f'<div class="nx-is-sayi" data-kazanim="{esc(KZ.anahtar(slug))}"><p class="nx-is-fark" data-k-yorum{yorum}><b data-k="fark">+{KZ.tr(s["fark"])}</b> <span>Google yorumu</span></p>'
                f'<p class="nx-is-yol" data-k-yorum{yorum}><span data-k="bas">{KZ.tr(s["bas"])}</span> yorumla başladı, bugün <span data-k="simdi">{KZ.tr(s["simdi"])}</span>.</p>'
                f'<p class="nx-is-okutma" data-k-okutma{okutma}><span data-k="okutma">{KZ.tr(s["okutma"])}</span> okutma</p></div>')
    profil = str(item.get('profile_image') or '').lstrip('/')
    logo = f'<img class="nx-is-logo" src="{prefix}{esc(profil)}" width="44" height="44" alt="" loading="lazy" decoding="async">' if profil and (ROOT / profil).is_file() else ''
    return (f'<article class="nx-is" id="referans-{kimlik}" data-reference-key="referans-{kimlik}" {b["oznitelik"](item)} data-card-theme="{ton}" data-ton="theme-{ton}">'
            f'<div class="nx-is-foto">{_foto(item.get("image"), ad + " için hazırlanan " + sistem, prefix, "240px", "(max-width:760px)")}</div>'
            f'<div class="nx-is-ad">{logo}<div><h3><a href="{bag}">{esc(ad)}</a></h3><p>{esc(sistem)}</p></div></div>'
            f'<p class="nx-is-etiket">{esc(", ".join(etiket))}</p>{sayi}<span class="nx-is-ok">{_OK}</span></article>')


def _sonuclar(items, b, prefix):
    satir = [(KZ.anahtar(x.get('slug')), KZ.sayilar(x.get('slug'))) for x in items]
    satir = [(k, s) for k, s in satir if s and s['fark'] > 0]
    baslik = '<h2>Sahada çalışan örnekler.</h2>'
    if len(satir) > 1:
        baslik = (f'<h2 data-kazanim-toplam="{esc(",".join(k for k, _ in satir))}"><span data-k="adet">{len(satir)}</span> işletme, '
                  f'<span class="nx-tek" data-k="toplam">+{KZ.tr(sum(s["fark"] for _, s in satir))}</span> yeni Google yorumu.</h2>')
    kart = '\n'.join(_isletme(x, b, prefix) for x in items)
    return f'''<section class="nx-sonuc" id="sahadan-isler"><div class="shell"><div class="nx-bas">{baslik}<p>Sahada çalışan kurulumlar ve BG Studio NFC’ye geçtikleri günden bugüne kazandıkları yorumlar. Sayılar sistemden otomatik güncellenir.</p></div>
<div class="nx-is-liste"><!-- CONTENT_MANAGER:NFC_START -->
{kart}
<!-- CONTENT_MANAGER:NFC_END --></div></div></section>'''


def _sistemler(fiyat, medya, ton, tl, prefix):
    p, yil = fiyat['packages'], fiyat['yil']

    def koyu(k):
        return ' is-koyu' if ton(k) == 'dark' else ''

    def aile(k):
        return f'data-family-key="{k}" data-family-theme="{ton(k)}"'

    def foto(k, alt, sizes):
        return f'<div class="nx-sis-foto">{_foto((medya.get(k) or {}).get("image"), alt, prefix, sizes)}</div>'

    def liste(*x):
        return '<ul>' + ''.join(f'<li>{_TIK}{t}</li>' for t in x) + '</ul>'

    return f'''<section class="nx-sistem" id="sistemler"><div class="shell"><div class="nx-bas"><h2>Hangi sistem işletmenize uyuyor?</h2><p>Masalarınız varsa restoran sistemi, masada stand istemiyorsanız kart, tek kasa ya da tezgâh varsa hızlı bağlantı, asıl hedef yorum toplamaksa Duo ve Trio.</p></div>
<div class="nx-sis-izgara">
<article class="nx-sis nx-sis-genis{koyu('restaurant_packages')}" id="restoran-sistemleri" {aile('restaurant_packages')}>{foto('restaurant_packages', 'Restoran için basılmış masa numaralı NFC + QR standlar', '(max-width:1000px) 94vw, 58vw')}<div class="nx-sis-govde"><h3>Restoran sistemi</h3><p class="nx-sis-fiyat">{tl(p['baslangic'].get('price'))}’den <small>başlayan fiyatlarla, {yil}</small></p><p>10 dilde Dijital Menü, pakete dahil web sitesi, 14 alerjen, yaklaşık kalori, Google yorumu, isteğe bağlı değerlendirme ekranı ve raporlar.</p>{liste('Stand başına 3 NFC ve 3 QR', 'Menü, logo çizimi ve kurulum dahil', '10 masadan 120 masaya kadar')}<a class="nx-btn nx-btn-koyu" href="{HEDEF['restaurant_packages']}">Restoran sistemini inceleyin</a></div></article>
<article class="nx-sis{koyu('quick_stand')}" {aile('quick_stand')}>{foto('quick_stand', 'Koala Petshop’un Hızlı Bağlantı Standı, güncel tasarım: üç NFC noktası ve üç QR kod aynı gövdede', '(max-width:1000px) 94vw, 44vw')}<div class="nx-sis-govde"><h3>Hızlı Bağlantı Standı</h3><p class="nx-sis-fiyat">{tl(p['hizli_stand'].get('price'))}’den <small>başlayan fiyatlarla</small></p><p>Instagram, Google, WhatsApp, web ya da seçtiğiniz başka hedefler tek standda birleşir.</p>{liste(f"3 bağlantı {tl(p['hizli_stand'].get('price'))}, 4 bağlantı {tl(p['hizli_stand_4'].get('price'))}", 'QR, logo çizimi ve ilk 12 ay dahil', 'Bağlantı değişikliği ücretsiz')}<a class="nx-btn nx-btn-cizgi" href="{HEDEF['quick_stand']}">Hızlı Bağlantı Standı’nı inceleyin</a></div></article>
<article class="nx-sis{koyu('feedback_duo')}" {aile('feedback_duo')}>{foto('feedback_duo', 'Adisyon tutuculu Premium Feedback Duo standı', '(max-width:1000px) 94vw, 44vw')}<div class="nx-sis-govde"><h3>Premium Feedback Duo ve Trio</h3><p class="nx-sis-fiyat">{tl(fiyat['duo'].get('price'))}’den <small>başlayan fiyatlarla</small></p><p>Adisyon tutucu ile değerlendirme standı bir arada: Google yorumu, isteğe bağlı değerlendirme ekranı, sosyal ve iletişim hedefleri, raporlama.</p>{liste('Duo: stand başına 2 NFC ve 2 QR', 'Trio: stand başına 3 NFC ve 3 QR', 'Logo çizimi dahil')}<a class="nx-btn nx-btn-cizgi" href="{HEDEF['feedback_duo']}">Duo ve Trio’yu inceleyin</a></div></article>
{_kart_karti(fiyat, tl)}
</div><ul class="nx-ek-urun"><li><a href="google-yorum-qr/"><strong>Ücretsiz Google yorum QR kodu</strong><span>Yorum bağlantınızı yapıştırın, QR kodunuzu ve masa kartınızı indirin.</span>{_OK}</a></li><li {aile('premium_plus')}><a href="premium-plus/"><strong>Premium Plus</strong><span>Restoranlar için üst katman. Geliştiriliyor, henüz satışta değil.</span>{_OK}</a></li></ul></div></section>
{_tekli(fiyat, tl, prefix)}'''


def _tekli(fiyat, tl, prefix):
    """Paket olmayan, tek ödemeli standlar; sayfası google-yorum-standi/, fiyatı RS.PRICES ve Wi-Fi için nfc_fiyat.py."""
    wifi = fiyat['ek']['wifi_stand'].get('price')
    kart = [('google-yorum-standi', 'Google yorum standı', 'QR’ı okutan müşteri doğrudan Google yorum ekranınıza gelir.', RS.PRICES['qr'], '#yalniz-qr', 'Üstünde QR kod ve Google simgesi olan beyaz stand'),
            ('google-yorum-nfc', 'QR + NFC’li Google yorum standı', 'QR’ın yanında NFC de var; telefonunu yaklaştıran da yorum ekranını açar.', RS.PRICES['nfc'], '#qr-nfc', 'Üstünde QR kod, Google simgesi ve dokunma işareti olan beyaz stand'),
            ('wifi-standi', 'Wi-Fi QR standı', 'QR’ı okutan misafir şifre yazmadan Wi-Fi’nize bağlanır.', wifi, '#wifi', 'Üstünde QR kod ve Wi-Fi simgesi olan beyaz stand'),
            ('uclu-whatsapp', '3 QR’lı stand', 'Üç bağlantıyı siz seçersiniz: Instagram, Google yorumu, IBAN ya da başka bir sayfanız.', RS.PRICES['uc'], '#uc-qr', 'Üstünde Instagram, Google ve WhatsApp için üç QR kod olan beyaz stand'),
            ('uclu-nfc-whatsapp', '3 QR + 3 NFC’li stand', 'Aynı üç bağlantı, telefon yaklaştırılarak da açılır.', RS.PRICES['ucn'], '#uc-nfc', 'Üç QR kodu ve üç dokunma noktası olan beyaz stand')]
    d = f'{prefix}assets/images/nfc/yorum/'
    li = ''.join(f'<li><figure><img src="{d}{g}-640.webp" srcset="{d}{g}-640.webp 640w, {d}{g}-1200.webp 1200w" sizes="(max-width:600px) 94vw, (max-width:900px) 46vw, {"46vw" if i > 2 else "30vw"}" width="640" height="488" alt="{alt}" loading="lazy" decoding="async"></figure>'
                 f'<h3>{ad}</h3><p>{metin}</p><div class="nx-tekli-son"><strong>{tl(f)}</strong><a href="google-yorum-standi/{yer}" aria-label="{ad}: inceleyin">İnceleyin</a></div></li>' for i, (g, ad, metin, f, yer, alt) in enumerate(kart))
    return f'''<section class="nx-tekli" id="tekli-standlar"><div class="shell"><div class="nx-bas"><h2>Paket almadan tek stand.</h2><p>Bir kez ödersiniz, yıllık ücreti yoktur. İşletme paneli bu standlarda bulunmaz.</p></div><ul class="nx-tekli-iz">{li}</ul></div></section>'''


def _kart_karti(fiyat, tl):
    import nfc_kart_v33160 as KT      # NX parçalarını kullandığı için burada alınır
    r = fiyat['kart']
    return (f'<article class="nx-sis nx-sis-genis nx-sis-kart" id="masa-erisim-karti"><div class="nx-sis-foto">{KT.buyuk("masa-erisim-karti-trio-duo", "Yan yana iki Masa Erişim Kartı: üç QR kodlu Trio ve iki QR kodlu Duo", "../", 1600, 1006, "(max-width:900px) 100vw, 58vw")}</div><div class="nx-sis-govde"><h3>Masa Erişim Kartı</h3>'
            f'<p class="nx-sis-fiyat">{tl(r["price"])}’den <small>başlayan fiyatlarla, {r["cards"]} kart</small></p><p>Masada stand istemeyen işletme için, masaya sabitlenen kart. Google yorumu, Instagram, WhatsApp ya da menünüz ayrı ayrı açılır.</p>'
            f'<ul><li>{_TIK}Dört model: 2 ya da 3 QR, isterseniz NFC’li</li><li>{_TIK}QR ve logo çizimi dahil</li><li>{_TIK}Dijital menü eklenebilir</li></ul><a class="nx-btn nx-btn-cizgi" href="masa-erisim-karti/">Kart modellerini inceleyin</a></div></article>')


def _panel():
    m = [('İşletme paneli', 'Kaç kişinin okuttuğunu, menüde neye baktığını ve gelen yorumları tek ekrandan görürsünüz.'),
         ('Müşteri deneyimi', 'Menünüz çok dilli; alerjen ve kalori bilgisiyle birlikte, misafir telefonunu standa yaklaştırınca açılır. İsterseniz masadan garson çağırır, hesap ister.'),
         ('Raporlar ve bildirimler', 'Hangi masanın ne kadar kullanıldığını ve kaç yorum geldiğini görürsünüz. Yeni yorum geldiğinde anında haber alırsınız.'),
         ('Ücretsiz bağlantı değişikliği', 'Bağlantınız değişirse panelden yazın, biz güncelleyelim. Ücretsizdir, stand yeniden basılmaz.')]
    return f'''<section class="nx-panel" id="yazilim"><div class="shell nx-panel-ic"><div class="nx-panel-sol"><h2>Misafir okutur, siz panelden görürsünüz.</h2><p>Stand masada kalır; menünüzü ve raporlarınızı telefonunuzdan yönetirsiniz.</p><a class="nx-btn nx-btn-acik" href="{WA}{quote('Merhaba BG Studio 3D, NFC işletme panelini görmek istiyorum.')}" target="_blank" rel="noopener">Paneli görmek için yazın</a></div>
<dl>{''.join(f'<div><dt>{a}</dt><dd>{t}</dd></div>' for a, t in m)}</dl></div></section>'''


def _paketler(fiyat, tl, prefix, secim=''):
    """secim: restoran sayfasında kartların yerine gelen, siparişin de verildiği seçim alanı (nfc_alt_v33153._rest_hesap)."""
    yil, ek, kart = fiyat['yil'], fiyat['ek']['restaurant_stand'], ''
    for kod, ad, masa, nfc in PAKET:
        r, one = fiyat['packages'].get(kod) or {}, kod == 'profesyonel'
        kart += (f'<article class="nx-pk{" is-one" if one else ""}"><h3>{ad}{"<span>Öne çıkan</span>" if one else ""}</h3><p class="nx-pk-kap">{masa} masa, {masa} özel stand, {nfc} NFC</p>'
                 f'<p class="nx-pk-fiyat">{tl(r.get("price"))}</p><p class="nx-pk-not">{yil} fiyatı, her şey dahil</p>'
                 f'<dl><div><dt>Yıllık yenileme <small>İlk 12 ay fiyatın içinde</small></dt><dd>{tl(r.get("renewal"))}</dd></div>'
                 f'<div><dt>QR kod <small>Masa başına 3</small></dt><dd>{nfc} adet dahil</dd></div></dl>'
                 f'<a class="nx-btn {"nx-btn-acik" if one else "nx-btn-cizgi"}" href="restoran/#masa-{masa}">{ad} paketini seçin</a></article>')
    ortak = ['Stand başına 3 NFC', '10 dilde Dijital Menü', 'Pakete dahil web sitesi', 'Misafir Wi-Fi ekranı', 'İşletme müşteri paneli', 'Masa bazlı raporlar', 'İsteğe bağlı değerlendirme ekranı', 'Garson çağır ve hesap iste', 'Anlık bildirimler', 'Ücretsiz bağlantı değişikliği']
    # Restoran sayfasında özellikler tek yerde, ozellik_v33212 bölümündedir.
    alt = f'''<div class="nx-pk-alt"><div><h3>Üç pakette de var</h3><ul class="nx-tikli">{''.join(f'<li>{_TIK}{t}</li>' for t in ortak)}</ul></div>
<div><h3>Fiyatın içinde</h3><dl class="nx-ekler"><div><dt>Dijital menü<small>{MENU_KAPSAM}</small></dt><dd>Dahil</dd></div><div><dt>Logo çizimi<small>{LOGO_KAPSAM}</small></dt><dd>Dahil</dd></div><div><dt>Kurulum ve ilk 12 ay</dt><dd>Dahil</dd></div><div><dt>Sonradan tekli stand<small>En çok 4 adet, her biri yıllık yenilemeye {tl(ek['renewal'])} ekler. Daha fazlasında iki paketin farkı ödenir, üst pakete geçilir.</small></dt><dd>{tl(ek['price'])}</dd></div></dl></div></div>
{_hesap(fiyat, tl, prefix)}'''
    return f'''<section class="nx-fiyat" id="paket-karsilastirma"><div class="shell">{secim or f'''<div class="nx-bas"><h2>Üç pakette özellikler aynı, masa sayısı farklı.</h2><p>Başlangıç, Profesyonel ve Premium arasındaki fark masa, stand ve NFC kapasitesidir. Ayrıca QR, menü ya da logo ücreti çıkmaz.</p></div>
<div class="nx-pk-izgara">{kart}</div>'''}
{'' if secim else alt}</div></section>'''


def rest_ileti(masa, fiyat, ad='', sira=''):
    """Restoran paketinin WhatsApp mesajı; main.js ve nfc-hub.js aynı cümleyi kurar. Son satırı sipariş penceresi doldurur."""
    return WA + quote(f'Merhaba BG Studio 3D, {ad + " restoran paketi, " + str(masa) + " masa" if ad else str(masa) + " masalık restoran paketi"} ({fiyat}) istiyorum.{chr(10) + 'Soldan sağa sıra:' + chr(10) + sira if sira else ''}\nİşletmemin adı: ')


def _hesap(fiyat, tl, prefix):
    """25–120 masa hesabı. Hesabı main.js ve nfc-hub.js yapar; data-* adları oradaki kancalardır, değiştirilmez."""
    rows, yil = fiyat['ozel'], fiyat['yil']
    ilk, n = KAPASITE[0], KAPASITE[0] * 3

    def al(t, k):
        return (rows.get(str(t)) or {}).get(k)

    def num(v):
        return str(int(v)) if v is not None else ''

    dugme = ''.join(f'<button type="button" data-special-capacity="{t}" data-special-nfc="{t * 3}" data-special-price="{num(al(t, "price"))}" data-special-renewal="{num(al(t, "renewal"))}" aria-pressed="{"true" if t == ilk else "false"}"><small>{tl(al(t, "price"))}</small></button>' for t in KAPASITE)
    tablo = ''.join(f'<tr><th scope="row">{t} masa</th><td>{t * 3} NFC</td><td>{tl(al(t, "price"))}</td><td>{tl(al(t, "renewal"))}</td></tr>' for t in KAPASITE)
    return f'''<div class="nx-hesap" id="fiyat-hesap" data-capacity-stepper-root><div class="nx-hesap-sol"><h3>25 masa ve üzeri için fiyatınızı görün.</h3><p>Masa sayısını kaydırın, fiyat hemen değişir.</p>
<div class="nx-adim"><button type="button" data-capacity-prev aria-label="Masa sayısını azalt">−</button><p><strong data-capacity-display>{ilk}</strong> masa<span data-capacity-nfc-display>{n} NFC</span></p><button type="button" data-capacity-next aria-label="Masa sayısını artır">+</button></div>
<input class="nx-kaydir" data-capacity-range type="range" min="0" max="{len(KAPASITE) - 1}" step="1" value="0" aria-label="Masa kapasitesi"><p class="nx-olcek"><span>{KAPASITE[0]}</span><span>{KAPASITE[-1]} masa</span></p><div hidden>{dugme}</div>
<details class="nx-hepsi"><summary>{len(KAPASITE)} hazır kapasitenin tüm fiyatları</summary><div class="nx-tablo" tabindex="0" role="region" aria-label="Tüm fiyatlar"><table><thead><tr><th scope="col">Kapasite</th><th scope="col">NFC</th><th scope="col">{yil} fiyatı</th><th scope="col">Yıllık yenileme</th></tr></thead><tbody>{tablo}</tbody></table></div></details></div>
<div class="nx-hesap-sag" data-special-package-calculator>{tutar(yil, tl(al(ilk, 'price')), tl(al(ilk, 'renewal')), 'data-special-base-price', 'data-special-renewal')}
{dahil(f'<span data-special-qr>{n}</span> QR kod', '10 dilde dijital menü ve web sitesi', 'Logo çizimi ve kurulum', 'İlk 12 ay')}<a class="nx-btn nx-btn-acik" data-special-offer href="{rest_ileti(ilk, tl(al(ilk, 'price')))}" target="_blank" rel="noopener">WhatsApp’tan isteyin</a></div></div>'''


def tutar(yil, fiyat, yenileme, kanca='', kanca2=''):
    return (f'<p class="nx-toplam nx-toplam-ust" aria-live="polite"><span>{yil} fiyatı<small {kanca2}>Yıllık yenileme: {yenileme}</small></span><strong {kanca}>{fiyat}</strong></p>')


def dahil(*madde):
    return '<p class="nx-dahil-ad">Fiyatın içinde</p><ul class="nx-tikli nx-dahil">' + ''.join(f'<li>{_TIK}<span>{t}</span></li>' for t in madde) + '</ul>'


def guvence(tur='menu'):
    """tur: 'menu' (dijital menü olan paketler), 'ana' (hepsi), 'stand', 'kart'."""
    urun = 'kart' if tur == 'kart' else 'stand'
    m = [('Baskıdan önce 2 düzeltme', 'Tasarımı baskıdan önce görürsünüz, 2 düzeltme ücretsizdir.'),
         ('12 ay ücretsiz değişim', f'Üretim hatası olan ya da okumayan {urun} 12 ay ücretsiz değişir. Kırılma ve kaybolma buna girmez.'),
         ('Destek ve yeni özellikler', 'Yıllık yenileme sürdükçe uzaktan destek ve yeni özellikler ücretsizdir.')]
    baslik = 'Teslimden sonra da yanınızdayız.'
    if tur in ('menu', 'ana'):
        baslik = 'Menünüzü biz gireriz, siz onaylarsınız.'
        m.insert(0, ('Kurulumu biz yaparız', ('Dijital menü olan paketlerde ü' if tur == 'ana' else 'Ü') + 'rünlerinizi, içeriklerini, çevirileri ve görselleri biz gireriz; siz kontrol edip onaylarsınız.'))
    return f'<section class="nx-guven" id="guvence"><div class="shell"><h2>{baslik}</h2><dl>{"".join(f"<div><dt>{a}</dt><dd>{t}</dd></div>" for a, t in m)}</dl></div></section>'


SSS = [
    ('NFC her telefonda çalışır mı?', 'NFC’si olan Android telefonlar ile iPhone XS ve sonrası dokunarak açar. Diğerleri aynı yerdeki QR kodu okutur, uygulama gerekmez.'),
    ('QR kodlar sonradan değişir mi?', 'Basılı QR kod değişmez, açtığı adres değişir. Değişiklik sınırsız ve ücretsizdir.'),
    ('Her masa için ayrı QR olabilir mi?', 'Evet. Masa bazlı menü veya takip senaryolarında her masa için ayrı QR akışı kurgulanabilir.'),
    ('Sadece menü için mi kullanılır?', 'Hayır. Menü, Google yorumu ve Instagram hazır gelen öneridir, zorunlu değildir. Her bağlantıyı siz seçersiniz; IBAN, WhatsApp, Tripadvisor ya da web siteniz de olur.'),
]


def _kapanis(prefix):
    return f'''<section class="nx-sss nfc-faq"><div class="shell nx-sss-ic"><h2>Sık sorulanlar</h2><div>{''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in SSS)}</div></div></section>
<section class="nx-son"><div class="shell"><h2>Sisteminizi seçin, siparişini aynı sayfada verin.</h2><p>Restoran, kafe, petshop, kuaför, otel ya da farklı bir işletme.</p><div class="hero-actions"><a class="nx-btn nx-btn-koyu" href="#sistemler">Sisteminizi seçin</a><a class="nx-btn nx-btn-cizgi" href="{WA}{quote('Merhaba BG Studio 3D, işletmem için NFC + QR stand hakkında bilgi almak istiyorum.')}" target="_blank" rel="noopener">WhatsApp’tan yazın</a></div></div></section>'''


def ozet(pricing):
    return {'yil': pricing['year'], 'packages': pricing['packages'], 'ozel': pricing['special_restaurant_packages'], 'ek': pricing['extras'],
            'kart': NF.ilk(pricing, NF.kart_grubu('qr-duo')), 'duo': NF.ilk(pricing, 'feedback_duo_packages'), 'trio': NF.ilk(pricing, 'feedback_trio_packages')}


def sayfa(html_text, pricing, items, medya, ton, b, prefix='../', surum=''):
    """nfc-qr/index.html içindeki <main> gövdesini baştan kurar; başlık, menü ve alt bilgiye dokunmaz."""
    fiyat = ozet(pricing)
    tl = b['tl']
    govde = '\n'.join(['<!-- NFC_PLATFORM_V167_START -->', _giris(fiyat, tl, prefix), _sonuclar(items, b, prefix), _sistemler(fiyat, medya, ton, tl, prefix), _panel(),
                       _paketler(fiyat, tl, prefix), guvence('ana'), _kapanis(prefix), f'<script defer src="{prefix}assets/js/nfc-vitrin.js?v={surum}"></script>', '<!-- NFC_PLATFORM_V167_END -->'])
    son = re.sub(r'(<main\b[^>]*>).*?(</main>)', lambda m: m[1] + '\n' + govde + '\n' + m[2], html_text, count=1, flags=re.S)
    if son.count('NFC_PLATFORM_V167_START') != 1:
        raise RuntimeError('NFC ana sayfası: <main> bulunamadı.')
    return son


# Premium Plus: yalnızca bugün hiçbir pakette olmayanlar. NFC sisteminde çalışan bir özellik buraya yazılmaz;
# kaynak: BG Studio - NFC/src/01-smart-menu-pricing.js içindeki PACKAGE_SHARED_FEATURES.
PP_YENI = [
    ('Masadan doğrudan sipariş', 'Misafir ürünlerini menüden seçecek, sipariş oturduğu masadan işletmeye düşecek.'),
    ('Misafir profili ve CRM', 'İzin veren misafirin ziyaretleri ve tercihleri tek profilde toplanacak.'),
    ('Sadakat, puan ve ziyaret ödülleri', 'Ziyarete göre ödül, puan ve işletmeye özel ayrıcalıklar tanımlanabilecek.'),
    ('VIP ve tekrar gelen misafir', 'İlk kez gelen, tekrar gelen ve sadık misafir, izinli kayıtlardan ayırt edilecek.'),
    ('Misafir grupları ve geri kazanım', 'Davranışa göre gruplar oluşacak, uzun süredir gelmeyene kampanya hazırlanabilecek.'),
]
PP_MEVCUT = [
    '10 dilde Dijital Menü', 'Ürün içerikleri, 14 alerjen, yaklaşık kalori', 'Sipariş listesi, sipariş notu ve “Garsona göster”',
    'WhatsApp ile rezervasyon formu', 'Birlikte iyi giden ürün önerileri', 'Panelde günlük özet ve veriye dayalı öneriler',
    'Google performansı ve müşteri değerlendirmesi', 'Garson çağır ve hesap iste',
]


def premium_plus(ton='dark'):
    yeni = ''.join(f'<div><dt>{a}</dt><dd>{t}</dd></div>' for a, t in PP_YENI)
    var = ''.join(f'<li>{_TIK}{t}</li>' for t in PP_MEVCUT)
    acik = '' if ton == 'dark' else ' is-acik'
    aile = f'data-family-key="premium_plus" data-family-theme="{ton}"'
    return f'''<section class="nx-panel nx-pp-giris{acik}" {aile}><div class="shell"><p class="nx-pp-durum">Geliştiriliyor, henüz satışta değil</p><h1>Premium Plus ile sipariş masadan gelecek, misafiriniz tanınacak.</h1><p class="nx-pp-lead">Restoran paketlerinin üzerine eklenecek ayrı bir katman. Çıkış tarihi, kesin kapsam ve fiyat netleşince burada duyurulacak.</p></div></section>
<section class="nx-panel nx-pp-yeni{acik}" id="yol-haritasi"><div class="shell"><h2>Eklenecek olanlar</h2><dl>{yeni}</dl></div></section>
<section class="nx-pp-var"><div class="shell nx-pp-var-ic"><div><h2>Bunlar için beklemeyin, bugün bütün restoran paketlerinde var.</h2><p>Premium Plus, paketinizde olan bir özelliği yeniden satmaz.</p><div class="hero-actions"><a class="nx-btn nx-btn-koyu" href="../restoran/">Restoran paketlerini inceleyin</a><a class="nx-btn nx-btn-cizgi" href="../">NFC + QR ana sayfası</a></div></div><ul class="nx-tikli">{var}</ul></div></section>'''
