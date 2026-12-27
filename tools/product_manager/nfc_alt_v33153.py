"""v3.3.153 — NFC alt sayfaları: /nfc-qr/restoran/, /nfc-qr/feedback/, /nfc-qr/hizli-baglanti/.

Ana NFC sayfasının (nfc_v33152) parçalarını kullanır. Fiyatlar panelden, işletmeler kayıtlardan gelir; burada fiyat yazılmaz.
Stand şeması, standın arka yüzü ve panelin modül listesi bilerek gösterilmez (rakiplere yol göstermemek için).
data-* adları main.js ve nfc-hub.js içindeki hesapların kancalarıdır, değiştirilmez.
"""
import content_v3396 as C
import nfc_v33152 as NX
import kazanim_v33137 as KZ
import review_stand_v33118 as RS

P = '../../'
TEKLIF = P + 'teklif/?tur=nfc'
_MENU = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v7a2.5 2.5 0 0 0 5 0V3M9.500 3v18M17 21v-7h-2.500V7c0-2.500 1.200-4 2.500-4z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'


def _fiyat(pricing):
    paket = pricing.get('packages') or {}
    return {'yil': str(pricing.get('year') or '2026'), 'packages': {k: paket.get(k) or {} for k in ('baslangic', 'profesyonel', 'premium', 'hizli_stand', 'feedback_duo')},
            'qr': int(pricing.get('qr_unit') or 0), 'menu': int(pricing.get('menu_design') or 0), 'logo': int(pricing.get('logo_design') or 0), 'ozel': pricing.get('special_restaurant_packages') or {}}


def _giris(ad, yol, h1, lead, dugme, fiyat, medya, anahtar, alt):
    foto = NX._foto((medya.get(anahtar) or {}).get('image'), alt, P, '(max-width:900px) 100vw, 52vw').replace('loading="lazy"', 'fetchpriority="high"')
    return (f'<section class="nx-alt nx-alt-{ad}"><div class="nx-alt-yazi"><nav class="nx-yol" aria-label="Sayfa yolu"><a href="../">NFC + QR</a><span aria-hidden="true">/</span><b>{yol}</b></nav>'
            f'<h1>{h1}</h1><p class="nx-alt-lead">{lead}</p><div class="hero-actions">{dugme}</div><p class="nx-alt-fiyat">{fiyat}</p></div><div class="nx-alt-foto">{foto}</div></section>')


def _btn(tur, adres, yazi):
    return f'<a class="nx-btn nx-btn-{tur}" href="{adres}">{yazi}</a>'


def _sss(baslik, soru):
    return f'''<section class="nx-sss" id="sss"><div class="shell nx-sss-ic"><h2>{baslik}</h2><div>{''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in soru)}</div></div></section>'''


def _son(baslik, metin, adres, yazi, mesaj):
    return (f'<section class="nx-son"><div class="shell"><h2>{baslik}</h2><p>{metin}</p><div class="hero-actions">{_btn("koyu", adres, yazi)}'
            f'<a class="nx-btn nx-btn-cizgi" href="{NX.WA}{NX.quote(mesaj)}" target="_blank" rel="noopener">WhatsApp’tan yazın</a></div></div></section>')


def _ornekler(items, b, tur, baslik=''):
    """tur: kayıttaki sistem adına göre süzer; başlık verilmezse kazanılan yorumların toplamı yazar (sayılar canlı güncellenir)."""
    def hangi(x):
        k = str(x.get('category') or '').lower()
        return 'feedback' if 'feedback' in k else 'hizli' if 'hızlı' in k else 'restoran'
    sec = [x for x in items if hangi(x) == tur]
    if not sec:
        return ''
    s = NX._sonuclar(sec, b, P).replace('<!-- CONTENT_MANAGER:NFC_START -->\n', '').replace('\n<!-- CONTENT_MANAGER:NFC_END -->', '').replace('id="sahadan-isler"', 'id="saha"')
    if baslik:
        i, j = s.index('<h2'), s.index('</h2>')
        s = s[:i] + f'<h2>{baslik}' + s[j:]
    return s


# ---------------------------------------------------------------- Restoran
REST_SSS = [
    ('Google yorumundan önce kendi sorularımı sorabilir miyim?', 'Evet, bu bir seçenektir. İsterseniz Google yorumunun önüne değerlendirme ekranı eklenir; istediğiniz soruları sorar, yanıtları anlık alırsınız. İstemezseniz misafir doğrudan Google yorum sayfasına gider.'),
    ('Zaten web sitem varsa ne olur?', 'Bağlantıyı kendi web sitenize yönlendirebiliriz. Web siteniz yoksa pakete dahil olan sayfa kullanılır, ayrıca alan adı almanız gerekmez.'),
    ('QR zorunlu mu?', 'Hayır. QR opsiyoneldir. Seçilirse masa başına 3 QR eklenir ve QR bedeli paket plan bedelinden ayrı hesaplanır.'),
    ('Uzaktan yönetim hangi pakette?', 'Başlangıç, Profesyonel, Premium ve 25–120 masa Özel Restoran Hazır Paketlerinde mevcut ortak sistem özelliğidir.'),
    ('Menü Tasarımı neleri kapsar?', 'Tek bir dijital menü hazırlanır. Türkçe ve İngilizcenin yanında 8 dile daha çevrilir; her ürünün içindekiler, 14 alerjen ve yaklaşık kalori bilgisi girilir.'),
    ('Stand yeniden basılmadan bağlantı değişebilir mi?', 'Dijital hedefler sistem yapısına göre uzaktan yönetilebilir. Fiziksel ürünün yeniden üretilmesi her bağlantı değişikliğinde gerekmez.'),
]


# Dijital Menü: maddeler NFC sistemindeki çalışan özelliklerden yazıldı (15-premium-menu-page.js, 25-menu-assistant.js).
DILLER = [('tr', 'Türkçe'), ('en', 'English'), ('de', 'Deutsch'), ('fr', 'Français'), ('es', 'Español'), ('it', 'Italiano'), ('ru', 'Русский'), ('ar', 'العربية'), ('ja', '日本語'), ('zh', '中文')]
MENU_OZELLIK = [
    ('Her ürünün bilgisi yanında', 'Görsel, içindekiler, 14 alerjen ve yaklaşık kalori aynı yerde. Misafir kendisine dokunan alerjenleri seçer, o ürünler menüden gizlenir.'),
    ('“Ne yesem?” diyene yapay zekâ önerir', 'Misafir canının ne istediğini, bütçesini ve alerjisini yazar; asistan menünüzden ürün seçer. İsteyen işletmede açılır.'),
    ('Yanında ne iyi gider, menü söyler', 'Seçtiğiniz ürünler birbirinin yanında önerilir. Şefin önerileri de ayrıca öne çıkar.'),
    ('Wi-Fi şifresini sormaz', 'Ağ adı ve şifre menüde durur; misafir tek dokunuşla kopyalayıp bağlanır. Şifre yalnız masadan açılan menüde görünür.'),
    ('Garsonu ve hesabı menüden çağırır', 'Garson Çağır ve Hesap İste düğmeleri masa numarasıyla size ulaşır. İsteyen işletmede açılır.'),
    ('Siparişini garsona gösterir', 'Beğendiklerini listeye ekler, adedini ve notunu yazar, tek ekranda garsona uzatır.'),
    ('Arkadaşını tek bağlantıyla çağırır', 'Bağlantınızı açan kişi konumunuzu, yol tarifini ve çalışma saatlerini görür, WhatsApp’tan masa ayırtır.'),
    ('Günlük fiyatı siz yazarsınız', 'Balık gibi fiyatı her gün değişen ürünlerin o günkü fiyatını panelden girersiniz.'),
    ('Değişikliği panelden yaparsınız', 'Ürün ya da fiyat değişince menüyü yeniden yayınlarsınız. Standa ve QR koda dokunmak gerekmez.'),
]


def _dijital_menu():
    dil = ''.join(f'<li lang="{k}"><bdi>{a}</bdi></li>' for k, a in DILLER)
    return (f'<section class="nx-menu" id="dijital-menu"><div class="shell"><h2>Tek dijital menü, misafirinizin dilinde.</h2><ul class="nx-diller" aria-label="Menünün açıldığı 10 dil">{dil}</ul>'
            f'<div class="nx-menu-liste">{"".join(f"<div><h3>{a}</h3><p>{t}</p></div>" for a, t in MENU_OZELLIK)}</div></div></section>')


def _web_sitesi():
    madde = [('Google işletme sayfanıza eklersiniz', 'Sizi haritada bulan kişi web sitesi düğmesine basınca sayfanız açılır.'),
             ('Instagram biyografinize koyarsınız', 'Aynı bağlantı WhatsApp, Facebook ve TikTok’ta da kullanılır. Adresi hiç değişmez.'),
             ('Nereden geldiklerini görürsünüz', 'Panel; web sitesi ve menü açılışlarını Instagram, Google, WhatsApp, Facebook ve doğrudan bağlantı diye ayırır. Masadaki NFC ve QR okutmaları ayrı sayılır.')]
    return (f'<section class="nx-ne" id="web-sitesi"><div class="shell nx-ne-ic"><div><h2>Pakete web siteniz de dahil.</h2><p>Telefon, WhatsApp, rezervasyon, konum, galeri, Google yorumları ve çalışma saatleri tek sayfada durur. Sayfa Google aramalarına açıktır.</p>'
            f'<p>İsterseniz web sitesinde menüyü ya da fiyatları gizlersiniz; masadan açılan menü değişmez.</p></div><ul>{"".join(f"<li><h3>{a}</h3><p>{t}</p></li>" for a, t in madde)}</ul></div></section>')


def restoran(pricing, items, medya, b):
    f, tl = _fiyat(pricing), b['tl']
    is_ = [('Menünüzü açar', 'Dijital Menü telefonda web sitesi gibi açılır. Uygulama indirmek gerekmez.'),
           ('Google yorumu toplar', 'Google yorum sayfanızı açar. İsterseniz öncesine bir değerlendirme ekranı ekleriz: soruları siz seçersiniz, yanıtları anlık görürsünüz.'),
           ('Seçtiğiniz sayfaya götürür', 'Üçüncü nokta Instagram, WhatsApp, web siteniz ya da başka bir bağlantı olabilir. Hedefi sonradan siz değiştirirsiniz.')]
    ne = f'''<section class="nx-ne" id="nasil-calisir"><div class="shell nx-ne-ic"><div><h2>Masadaki stand üç iş görür.</h2><p id="stand">Stand işletmenize özel tasarlanıp 3D basılır; logonuz, renginiz ve masa numaranız ona göre hazırlanır.</p><p>QR isteğe bağlıdır. Seçerseniz NFC’si olmayan telefonlar da aynı yere kamerayla ulaşır.</p></div><ul>{''.join(f'<li><h3>{a}</h3><p>{t}</p></li>' for a, t in is_)}</ul></div></section>'''
    paket = NX._paketler(f, tl, P).replace('id="paket-karsilastirma"', 'id="paketler"').replace('id="fiyat-hesap"', 'id="kapasite"')
    return '\n'.join([
        _giris('restoran', 'Restoran Sistemleri', 'Restoranınız için NFC ve QR menü tek standda.', 'Misafir telefonunu masadaki standa yaklaştırır, menünüz açılır. Değerlendirme, raporlar ve bağlantılar aynı sistemde toplanır.',
               _btn('acik', '#paketler', 'Paketleri görün') + _btn('cizgi', TEKLIF + '&amp;paket=baslangic', 'Teklif alın'),
               f'10 masalık paket {tl(f["packages"]["baslangic"].get("price"))}. 120 masaya kadar ölçeklenir.', medya, 'restaurant_packages', 'Restoran için basılmış masa numaralı NFC + QR standlar'),
        ne, _dijital_menu(), _web_sitesi(), paket, NX._panel(), _ornekler(items, b, 'restoran', 'Restoranlarda çalışan örnekler.'), _sss('Restoran sistemi hakkında', REST_SSS),
        _son('Masa sayınızı yazın, restoranınızın hesabını hazırlayalım.', '10 masadan 120 masaya kadar aynı sistem kurulur.', TEKLIF + '&amp;paket=baslangic', 'Restoran için teklif alın', 'Merhaba BG Studio 3D, restoranım için NFC + QR menü sistemi hakkında bilgi almak istiyorum.')])


# ---------------------------------------------------------------- Premium Feedback
def _duo_hesap(pricing, tl):
    satir = pricing.get('feedback_duo_packages') if isinstance(pricing.get('feedback_duo_packages'), dict) else {}
    satir = sorted((r for r in satir.values() if isinstance(r, dict)), key=lambda r: int(r.get('stands') or 0))
    if not satir:
        return ''
    qr, sayi = int(pricing.get('qr_unit') or 0), lambda v: str(int(v)) if v is not None else ''
    say = [(int(r.get('stands') or 0), int(r.get('nfc') or int(r.get('stands') or 0) * 2), r) for r in satir]
    s, n, ilk = say[0]
    dugme = ''.join(f'<button type="button" data-duo-capacity data-duo-stands="{a}" data-duo-nfc="{c}" data-duo-price="{sayi(r.get("price"))}" data-duo-renewal="{sayi(r.get("renewal"))}" aria-pressed="{"true" if i == 0 else "false"}">{a}</button>' for i, (a, c, r) in enumerate(say))
    tablo = ''.join(f'<tr><th scope="row">{a} stand</th><td>{c} NFC</td><td>{tl(r.get("price"))}</td><td>{tl(r.get("renewal"))}</td></tr>' for a, c, r in say)
    return f'''<section class="nx-fiyat" id="fiyat"><div class="shell"><div class="nx-hesap nx-hesap-tek" data-duo-calculator data-qr-unit="{qr}" data-offer-base="{P}teklif/"><div class="nx-hesap-sol"><h2>Duo için fiyatınızı hesaplayın.</h2><p>Stand sayısını kaydırın. QR eklerseniz stand başına 2 QR ayrıca hesaplanır.</p>
<div class="nx-adim"><button type="button" data-duo-prev aria-label="Stand sayısını azalt">−</button><p><strong data-duo-stands-display>{s}</strong> stand<span data-duo-nfc-display>{n} NFC</span></p><button type="button" data-duo-next aria-label="Stand sayısını artır">+</button></div>
<input class="nx-kaydir" data-duo-range type="range" min="0" max="{len(say) - 1}" step="1" value="0" aria-label="Duo stand sayısı"><p class="nx-olcek"><span>{s}</span><span>{say[-1][0]} stand</span></p><div hidden>{dugme}</div>
<details class="nx-hepsi"><summary>{len(say)} hazır kapasitenin tüm fiyatları</summary><div class="nx-tablo" tabindex="0" role="region" aria-label="Tüm Duo fiyatları"><table><thead><tr><th scope="col">Stand</th><th scope="col">NFC</th><th scope="col">Paket plan bedeli</th><th scope="col">Yıllık yenileme</th></tr></thead><tbody>{tablo}</tbody></table></div></details></div>
<div class="nx-hesap-sag"><div class="nx-taban"><p><span>{pricing.get('year') or '2026'} paket plan bedeli</span><small data-duo-renewal>Yıllık yenileme: {tl(ilk.get('renewal'))}</small></p><b data-duo-base>{tl(ilk.get('price'))}</b></div>
<div class="nx-secenek"><button type="button" data-duo-qr-toggle aria-pressed="false"><i>{NX._TIK}</i><span>QR sistemi<small data-duo-qr-copy>{n} QR × {tl(qr)} / QR</small></span><b data-duo-qr-price>+{tl(n * qr)}</b></button></div>
<p class="nx-toplam" aria-live="polite"><span>Toplam satış</span><strong data-duo-total>{tl(ilk.get('price'))}</strong></p><a class="nx-btn nx-btn-acik" data-duo-offer href="{TEKLIF}&amp;paket=feedback-duo&amp;masa={s}">{s} stand için bu kapsamla teklif al</a></div></div></div></section>'''


def _akis():
    adim = [('Çalışanınız adisyonu standa takar', 'Hesap zaten masaya gidecek. Kâğıt, standın tutucu bölümüne yerleşir.'),
            ('Stand hesapla birlikte masaya gelir', 'Müşteri hesabına bakarken Google ve Instagram simgelerini de görür.'),
            ('Müşteri telefonunu yaklaştırır', 'Google yorum sayfanız ya da Instagram hesabınız açılır. İşletmenizi internette aratması gerekmez.'),
            ('Siz panelden izlersiniz', 'Hangi stand kaç kez okutuldu, Google mı Instagram mı açıldı, yeni yorum geldi mi; hepsi tek ekranda.')]
    return (f'<section class="nx-ne nx-akis" id="nasil-calisir"><div class="shell nx-ne-ic"><div><h2>Hesap masaya gelirken yorum ve takip de istenir.</h2><p>Çalışanınızın ayrıca rica etmesi gerekmez. Hesabı getirdiği stand, Google yorumunu ve Instagram takibini kendisi ister.</p></div>'
            f'<ol>{"".join(f"<li><h3>{a}</h3><p>{t}</p></li>" for a, t in adim)}</ol></div></section>')


# Başlangıç günü NFC sistemindeki "Etki başlangıcı" kaydıdır (27.12.2026'da okundu). Sayılar canlı güncellenir.
ORNEK_BASLANGIC = '16 Eylül 2026'


def _circolo():
    s = KZ.sayilar('circolo-kusadasi')
    if not s or not s['bas'] or s['fark'] <= 0:
        return ''
    kat = f"{s['simdi'] / s['bas']:.1f}".replace('.', ',').removesuffix(',0')
    return f'''<section class="nx-kazanc" id="ornek" data-kazanim="{KZ.anahtar('circolo-kusadasi')}" style="--oran:{s['bas'] / s['simdi']:.4f}"><div class="shell nx-kazanc-ic"><div><h2>Circolo Kuşadası’nın Google yorumu <span class="nx-tek"><span data-k="kat">{kat}</span> katına</span> çıktı.</h2>
<p>{ORNEK_BASLANGIC}’da 5 adisyon tutuculu Duo stand ile başladı. O günden bugüne toplam yorum sayısı yüzde <span data-k="yuzde">{round(s['fark'] / s['bas'] * 100)}</span> arttı, standlar <span data-k="okutma">{KZ.tr(s['okutma'])}</span> kez okutuldu.</p><a class="nx-btn nx-btn-cizgi" href="{P}projeler/circolo-kusadasi/">Circolo projesini inceleyin</a></div>
<div class="nx-kazanc-grafik"><dl><div><dt>{ORNEK_BASLANGIC}</dt><dd><i></i><b data-k="bas">{KZ.tr(s['bas'])}</b></dd></div><div class="is-son"><dt>Bugün</dt><dd><i></i><b data-k="simdi">{KZ.tr(s['simdi'])}</b></dd></div></dl><p>İşletmenin toplam Google yorum sayısıdır, başka yollardan yazılan yorumlar da içindedir. Sayılar sistemden otomatik güncellenir.</p></div></div></section>'''


def feedback(pricing, items, medya, b):
    tl, satir = b['tl'], pricing.get('feedback_duo_packages') or {}
    ilk = min((r for r in satir.values() if isinstance(r, dict)), key=lambda r: int(r.get('stands') or 0), default={})
    s, yil = int(ilk.get('stands') or 10), str(pricing.get('year') or '2026')
    nokta = [(RS._G, 'Google yorumu', 'Doğrudan açılır. İsterseniz önce kendi sorularınız gelir.'), (RS._IG, 'Sosyal ya da iletişim', 'Instagram, WhatsApp ya da seçtiğiniz hesap.'), (_MENU, 'Menü ya da bağlantı', 'Dijital menünüz, web siteniz ya da özel bir adres.')]
    dizi = lambda k: '<ol>' + ''.join(f'<li>{i}<div><b>{a}</b><span>{t}</span></div></li>' for i, a, t in nokta[:k]) + '</ol>'
    kars = f'''<section class="nx-ikili" id="duo-trio"><div class="shell"><div class="nx-bas"><h2>Duo iki, Trio üç temas noktası taşır.</h2><p>İkisi de adisyon tutucuyla birlikte gelir, raporları işletme panelinde görürsünüz. QR ikisinde de isteğe bağlıdır ve pakete dahil değildir.</p></div><div class="nx-ikili-izgara">
<article><h3>Duo</h3><p class="nx-ikili-alt">2 NFC / stand</p>{dizi(2)}<p class="nx-ikili-fiyat"><strong>{tl(ilk.get('price'))}</strong><span>{yil} paket plan bedeli, {s} stand</span></p>{_btn('koyu', f'{TEKLIF}&amp;paket=feedback-duo&amp;masa={s}', 'Duo için teklif alın')}</article>
<article class="is-trio"><h3>Trio</h3><p class="nx-ikili-alt">3 NFC / stand</p>{dizi(3)}<p class="nx-ikili-fiyat"><strong>Teklif kapsamında</strong><span>İşletmenizin ihtiyacına göre netleşir</span></p>{_btn('acik', TEKLIF, 'Trio için teklif alın')}</article></div></div></section>'''
    soru = '''<section class="nx-ne nx-soru" id="degerlendirme"><div class="shell nx-ne-ic"><div><h2>İsterseniz müşteri önce size anlatır.</h2><p>Bu bir seçenektir. İsteyen işletmede Google yorumunun önüne bir değerlendirme ekranı ekleriz.</p></div><ul><li><h3>Soruları siz seçersiniz</h3><p>Servis, lezzet, temizlik ya da işletmeniz için önemli olan başka bir konu.</p></li><li><h3>Yanıtlar anında gelir</h3><p>Müşteri daha masadayken ne düşündüğünü görürsünüz.</p></li><li><h3>Sonra Google adımı açılır</h3><p>Ekranı istemezseniz müşteri doğrudan Google yorum sayfanıza gider.</p></li></ul></div></section>'''
    return '\n'.join([
        _giris('feedback', 'Premium Feedback', 'Adisyon tutucunuz Google yorumu da toplasın.', 'Premium Feedback Duo ve Trio, adisyon tutucu ile değerlendirme standını birleştirir. Hesap masaya gelir, müşteri telefonunu yaklaştırır, Google yorumunuz ya da Instagram hesabınız açılır.',
               _btn('acik', '#fiyat', 'Fiyatı hesaplayın') + _btn('cizgi', TEKLIF + '&amp;paket=feedback-duo', 'Teklif alın'), f'{s} standlık Duo paketi {tl(ilk.get("price"))}.', medya, 'feedback_duo', 'Adisyon tutuculu Premium Feedback Duo standı'),
        _akis(), _circolo(), _ornekler(items, b, 'feedback'), kars, soru, _duo_hesap(pricing, tl), NX._panel(),
        _son('Stand sayınızı yazın, Duo mu Trio mu birlikte seçelim.', 'Kafe, restoran, otel ya da adisyon veren başka bir işletme.', TEKLIF + '&amp;paket=feedback-duo', 'Premium Feedback için teklif alın', 'Merhaba BG Studio 3D, Premium Feedback Duo ve Trio hakkında bilgi almak istiyorum.')])


# ---------------------------------------------------------------- Hızlı Bağlantı
HEDEFLER = ['Instagram', 'Google', 'WhatsApp', 'Web sitesi', 'Facebook', 'TikTok', 'Menü ya da özel URL', 'IBAN ve ödeme bilgileri', 'diğer bağlantılar']


def _hizli_hesap(pricing, tl):
    r = (pricing.get('packages') or {}).get('hizli_stand') or {}
    qr, logo, taban, n = int(pricing.get('qr_unit') or 0), int(pricing.get('logo_design') or 0), r.get('price'), 3
    sec = lambda k, ad, alt, tutar, a='', c='', d='': f'<button type="button" data-package-option="{k}" aria-pressed="false"><i>{NX._TIK}</i><span><em{a}>{ad}</em><small{d}>{alt}</small></span><b{c}>+{tl(tutar)}</b></button>'
    return f'''<section class="nx-fiyat" id="fiyat"><div class="shell"><div class="nx-hesap nx-hesap-tek" data-nfc-package-calculator data-offer-base="{P}teklif/" data-package-code="hizli-stand" data-package-label="Hızlı Bağlantı Standı" data-tables="1" data-base-price="{int(taban) if taban is not None else ''}" data-qr-count="{n}" data-qr-unit="{qr}" data-menu-price="0" data-logo-price="{logo}">
<div class="nx-hesap-sol"><h2>Standınızın fiyatını hesaplayın.</h2><p>Paket plan bedeli bağlantı sayısıyla değişmez. QR isterseniz her bağlantı için bir QR eklenir. Menü Tasarımı bu standın kapsamında yoktur.</p>
<div class="nx-adet" role="group" aria-labelledby="nx-adet-ad"><p id="nx-adet-ad">Bağlantı sayısı</p><div>{''.join(f'<button type="button" data-link-count="{k}" aria-pressed="{str(k == n).lower()}">{k}</button>' for k in range(2, 7))}</div></div></div>
<div class="nx-hesap-sag"><div class="nx-taban"><p><span>{pricing.get('year') or '2026'} paket plan bedeli</span><small>Yıllık yenileme: {tl(r.get('renewal'))}</small></p><b>{tl(taban)}</b></div>
<div class="nx-secenek">{sec('qr', f'{n} QR ekle', f'{n} × {tl(qr)} / QR', n * qr, ' data-qr-title', ' data-qr-cost', ' data-qr-copy')}{sec('logo', 'Logo Tasarımı', 'İşletmeye özel logo tasarımı', logo)}</div>
<p class="nx-toplam" aria-live="polite"><span>Toplam satış</span><strong data-package-total>{tl(taban)}</strong></p><p class="nx-dokum" data-package-breakdown>Paket plan bedeli dahil · Ek hizmet seçilmedi</p><a class="nx-btn nx-btn-acik" data-package-offer href="{TEKLIF}&amp;paket=hizli-stand">Bu kapsamla teklif al</a></div></div></div></section>'''


def hizli(pricing, items, medya, b, sema):
    tl, r = b['tl'], (pricing.get('packages') or {}).get('hizli_stand') or {}
    hedef = f'''<section class="nx-hedef" id="baglantilar"><div class="shell"><h2>Standınıza koyabileceğiniz bağlantılar</h2><ul>{''.join(f'<li>{x}</li>' for x in HEDEFLER)}</ul><p>Standart stand 3 bağlantılıdır, 1 ile 6 arasında bağlantı kurulur. Instagram hesabınız ya da kampanya sayfanız değişirse hedefi panelden değiştirirsiniz, stand yeniden basılmaz.</p></div></section>'''
    kim = f'''<section class="nx-ne nx-kim"><div class="shell nx-ne-ic"><div><h2>Bankoda, kasada, masada durur.</h2><p>Tek noktadan birkaç kanala yönlendirmek isteyen her işletmeye uyar. İşletmenize özel tasarlanıp 3D basılır, hazır pleksi üzerine etiket değildir.</p></div><ul>{''.join(f'<li><h3>{a}</h3><p>{t}</p></li>' for a, t in C.QUICK_FOR)}</ul></div></section>'''
    return '\n'.join([
        _giris('hizli', 'Hızlı Bağlantı', 'Instagram, Google ve WhatsApp tek standda.', 'Müşteri telefonunu yaklaştırır, istediği sayfanız tarayıcıda açılır. Web sitenizi ya da IBAN bilgilerinizi de ekleyebilirsiniz.',
               _btn('koyu', '#fiyat', 'Fiyatı hesaplayın') + _btn('cizgi', TEKLIF + '&amp;paket=hizli-stand', 'Teklif alın'), f'Stand {tl(r.get("price"))}, yıllık yenileme {tl(r.get("renewal"))}.', medya, 'quick_stand', 'Koala Petshop için basılmış hızlı bağlantı standı'),
        hedef, _hizli_hesap(pricing, tl), kim, _ornekler(items, b, 'hizli', 'Sahada çalışan bir örnek.'), _sss('Hızlı Bağlantı Standı hakkında', C.QUICK_QA), sema,
        _son('Bağlantılarınızı yazın, standınızı hazırlayalım.', 'Kafe, petshop, kuaför, ofis ya da farklı bir işletme.', TEKLIF + '&amp;paket=hizli-stand', 'Hızlı stand için teklif alın', 'Merhaba BG Studio 3D, Hızlı Bağlantı Standı hakkında bilgi almak istiyorum.')])
