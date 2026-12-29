"""v3.3.118 — Google yorum standı sayfası (/nfc-qr/google-yorum-standi/).
Stand BG Studio NFC dışında satılan düz bir üründür: tek hedef (Google yorum), tek ödeme, panel yok.
Panelle ilgili her cümle BG Studio NFC panelinde olan bir özelliktir; örnek paneldeki sayılar örnek veridir."""

_G = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.8h3.6c2-1.9 3.2-4.7 3.2-8.1z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.1a6.600 6.600 0 0 1 0-4.200V7.100H2.100a11 11 0 0 0 0 9.800l3.700-2.800z"/><path fill="#EA4335" d="M12 5.400c1.600 0 3.100.600 4.200 1.600l3.200-3.200A11 11 0 0 0 2.100 7.100l3.700 2.800C6.700 7.300 9.100 5.400 12 5.400z"/></svg>'
_IG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="#E4405F"/><rect x="6.2" y="6.2" width="11.6" height="11.6" rx="3.500" fill="none" stroke="#fff" stroke-width="1.800"/><circle cx="12" cy="12" r="2.800" fill="none" stroke="#fff" stroke-width="1.800"/><circle cx="16.350" cy="7.700" r="1.050" fill="#fff"/></svg>'
_WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#25D366"/><path fill="#fff" d="M17.472 14.382c-.297-.149-1.758-.867-2.030-.967-.273-.099-.471-.149-.670.149-.197.297-.767.966-.940 1.164-.173.198-.347.223-.644.074-.297-.149-1.255-.463-2.390-1.475-.883-.788-1.480-1.761-1.653-2.059-.173-.297-.018-.458.130-.606.134-.133.298-.347.446-.520.149-.174.198-.298.298-.497.099-.198.050-.371-.025-.520-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.500-.669-.510-.173-.008-.371-.010-.570-.010-.198 0-.520.074-.792.372-.272.297-1.040 1.016-1.040 2.479s1.065 2.876 1.213 3.074c.149.198 2.095 3.200 5.076 4.487.709.306 1.262.489 1.693.625.712.226 1.360.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.290.173-1.413-.074-.124-.272-.198-.570-.347"/></svg>'
_CIZ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">%s</svg>'
_BANK = _CIZ % '<path d="M4 10h16L12 4 4 10zM6 10v7M10 10v7M14 10v7M18 10v7M4 20h16"/>'
_WEB = _CIZ % '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.500 2.700 3.800 5.700 3.800 9S14.500 18.300 12 21c-2.500-2.700-3.800-5.700-3.800-9S9.500 5.700 12 3z"/>'

PRICES = {'qr': 990, 'nfc': 1490, 'uc': 1990, 'ucn': 2990}                       # tek kaynak: sayfa, şema, sık sorulanlar, asistan ve llms.txt buradan okur
_tl = lambda n: f'{n:,}'.replace(',', '.') + ' TL'
PRICE_LINE = f"Yalnızca QR’lı stand {_tl(PRICES['qr'])}, QR + NFC’li stand {_tl(PRICES['nfc'])}, 3 QR’lı stand {_tl(PRICES['uc'])}, 3 QR + 3 NFC’li stand {_tl(PRICES['ucn'])}. Tek ödeme, yıllık ücret yok"
_WA_ORDER = 'https://wa.me/905302466903?text='


def order_link(kind, son='WhatsApp'):
    from urllib.parse import quote
    if kind == 'wifi':
        return _WA_ORDER + quote('Merhaba BG Studio 3D, Kasa Wi-Fi standı istiyorum.\nİşletmemin adı: \nStand adedi: ')
    if kind in ('uc', 'ucn'):
        ad = '3 QR’lı' if kind == 'uc' else '3 QR + 3 NFC’li'
        return _WA_ORDER + quote(f'Merhaba BG Studio 3D, {ad} stand ({_tl(PRICES[kind])}) istiyorum: sosyal medya, Google yorum, {son}.\nİşletmemin adı: \nStand adedi: ')
    name = 'QR’lı' if kind == 'qr' else 'QR + NFC’li'
    return _WA_ORDER + quote(f'Merhaba BG Studio 3D, {name} Google yorum standı ({_tl(PRICES[kind])}) istiyorum.\nİşletmemin adı: \nStand adedi: ')


_QR_ART = _CIZ % '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.500v2.500M20 14v3M14 20h2.500M19.500 19.500h.5"/>'
_NFC_ART = _CIZ % '<rect x="3" y="3" width="10" height="18" rx="2.500"/><path d="M7 18h2M16 9.500a4 4 0 0 1 0 5M18.700 7a8 8 0 0 1 0 10"/>'
OPTIONS = [
    ('qr', 'Yalnızca QR', 'Müşteri telefonunun kamerasıyla okutur, Google yorum ekranınız açılır.', [_QR_ART]),
    ('nfc', 'QR + NFC', 'Müşteri telefonunu dokundurur ya da QR’ı okutur. NFC’si olmayan telefon da açar.', [_QR_ART, _NFC_ART]),
]

_PIN = _CIZ % '<path d="M12 21c-5-6-7-9-7-12a7 7 0 0 1 14 0c0 3-2 6-7 12z"/><path d="m12 6 .95 1.900 2.100.300-1.525 1.475.375 2.075L12 10.750l-1.900 1 .375-2.075L8.950 8.200l2.100-.300z"/>'
_AG = _CIZ % '<circle cx="6" cy="12" r="2.500"/><circle cx="17.500" cy="5.500" r="2.500"/><circle cx="17.500" cy="18.500" r="2.500"/><path d="m8.200 10.800 7.100-4.100M8.200 13.200l7.100 4.100"/>'
_ZIN = _CIZ % '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>'

LINKS = [
    (_G, 'Google yorum', 'Yorum yazma ekranı doğrudan açılır.', 'Ekranın kaç kez açıldığı. Profiliniz bağlandığında puanınız, yorum sayınız ve en yeni yorumlarınız da tek ekranda.'),
    (_IG, 'Instagram', 'Hesabınız açılır, takip etmek tek dokunuş kalır.', 'Hesabınızın standdan kaç kez açıldığı.'),
    (_WA, 'WhatsApp ve duyuru kanalı', 'Size yazar ya da kampanya kanalınıza katılır.', 'Sohbetin ya da kanalın kaç kez açıldığı.'),
    (_BANK, 'IBAN ve ödeme bilgileri', 'Hesaplarınızı görür, IBAN’ı tek dokunuşla kopyalar.', 'Ödeme sayfasının kaç kez açıldığı.'),
    (_WEB, 'Dijital menü ve web sitesi', 'Var olan menünüz ya da web siteniz açılır.', 'Menünün ve sitenin ayrı açılış sayısı.'),
    (_PIN, 'Tripadvisor', 'İşletme sayfanız açılır.', 'Sayfanın kaç kez açıldığı.'),
    (_AG, 'Diğer sosyal hesaplar', 'Facebook, TikTok, X, YouTube, LinkedIn, Pinterest, Threads, Telegram ya da Snapchat.', 'Her hesabın kendi açılış sayısı.'),
    (_ZIN, 'Başka bir bağlantı', 'Randevu, kampanya ya da istediğiniz başka bir sayfa.', 'Bağlantının kaç kez açıldığı.'),
]

# Örnek panel: (etiket, tekil, [(simge, ad, açılış)], NFC, QR, saatler 10–23, iPhone %)
PERIODS = [
    ('Bugün', 19, (11, 7, 4, 2), 15, 9, (0, 1, 2, 3, 2, 1, 1, 2, 3, 4, 3, 1, 1, 0), 58),
    ('7 gün', 118, (64, 41, 23, 17), 96, 49, (3, 6, 11, 17, 13, 7, 5, 9, 16, 22, 18, 10, 6, 2), 56),
    ('30 gün', 431, (248, 171, 88, 61), 372, 196, (12, 25, 44, 66, 50, 28, 22, 37, 62, 88, 71, 36, 19, 8), 54),
]
NAMES = [(_G, 'Google yorum'), (_IG, 'Instagram'), (_WA, 'WhatsApp duyuru'), (_BANK, 'IBAN')]

LEARN = [
    ('Hangi bağlantı işe yarıyor', 'Google, Instagram, WhatsApp ve IBAN ayrı ayrı sayılır.'),
    ('Dokunarak mı, okutarak mı', 'NFC ve QR açılışları ayrı görünür.'),
    ('En yoğun gün ve saat', 'Müşterinin telefonuna en çok ne zaman uzandığını görürsünüz.'),
    ('Google puanınız nereye gidiyor', 'Profiliniz bağlandığında kurulumdan bugüne yorum ve puan değişimi izlenir.'),
    ('Yorumlarınız tek yerde', 'Profiliniz bağlandığında en yeni Google yorumlarınız panelde listelenir. Okumak için Google İşletme paneline girip çıkmazsınız.'),
    ('Haftalık rapor', 'Haftanın özeti panelde hazır olur.'),
]

def compare_rows(quick, quick4):
    """Hızlı Bağlantı fiyatı panel ayarından gelir; burada elle yazılmaz."""
    fiyat = '; '.join(f"{n} bağlantı {_tl(r['price'])}, yıllık yenileme {_tl(r['renewal'])}" for n, r in ((3, quick or {}), (4, quick4 or {})) if r.get('price') and r.get('renewal')) or 'Sayfasında'
    return [
        ('Google yorum standı', 'Yalnızca Google yorumu toplamak isteyenler', None,
         [('Fiyat', f"{_tl(PRICES['qr'])} ya da {_tl(PRICES['nfc'])}, 3’lü {_tl(PRICES['uc'])} ya da {_tl(PRICES['ucn'])}, tek ödeme"), ('Bağlantı', '1, doğrudan Google yorum; 3’lü standda 3'), ('Panel ve açılış takibi', 'Yok'), ('Memnuniyet soruları', 'Yok')]),
        ('Hızlı Bağlantı Standı', 'Yorumun yanında Instagram, WhatsApp, IBAN isteyenler', '../hizli-baglanti/',
         [('Fiyat', fiyat), ('Bağlantı', '3 ya da 4, standart 3'), ('Panel ve açılış takibi', 'Var, her bağlantı ayrı'), ('Memnuniyet soruları', 'Yok')]),
        ('Premium Feedback', 'Önce memnuniyeti ölçmek isteyen restoran ve kafeler', '../feedback/',
         [('Fiyat', 'Masa sayısına göre, sayfasında'), ('Bağlantı', 'Duo 2, Trio 3'), ('Panel ve açılış takibi', 'Var, her stand ayrı'), ('Memnuniyet soruları', 'Var, ardından Google')]),
    ]


EXTRA_FAQ = [
    ('Kaç kişinin açtığını görebilir miyim?', 'Bu standda panel yoktur; stand müşteriyi doğrudan Google yorum ekranınıza götürür. Açılışları, saatleri ve bağlantıları görmek isterseniz panelli BG Studio NFC sistemlerinden Hızlı Bağlantı Standı ya da Premium Feedback uygundur.'),
    ('Standa Instagram ya da WhatsApp da ekleyebilir miyim?', f'Evet. 3’lü standda sosyal medya hesabınız, Google yorum ekranınız ve WhatsApp ya da IBAN’ınız yan yana durur; yalnızca QR’lısı {_tl(PRICES["uc"])}, QR + NFC’lisi {_tl(PRICES["ucn"])}, tek ödeme. Bu standlarda panel yoktur, bağlantı uzaktan değişmez. Bağlantıyı uzaktan değiştirmek ya da açılışları görmek isterseniz Hızlı Bağlantı Standı uygundur.'),
    ('Wi-Fi standında neden NFC yok?', 'iPhone, NFC etiketinden Wi-Fi ağına bağlanmaz; bunu yalnız Android telefonlar yapar. QR kod ikisinde de çalışır: kamerayla okutulur, telefon ağa katılmayı sorar, onaylayınca bağlanır. Şifre yazılmaz.'),
]



def _num(n):
    return f'{n:,}'.replace(',', '.')


def _panel(esc):
    radios = panes = ''
    for i, (label, uniq, opens, nfc, qr, hours, iphone) in enumerate(PERIODS):
        total, top, peak = sum(opens), max(opens), max(hours)
        radios += f'<label><input type="radio" name="ys-donem" value="{i}"{" checked" if i == 1 else ""}><span>{esc(label)}</span></label>'
        rows = ''.join(f'<li><i>{ic}</i><span>{esc(n)}</span><b>{_num(v)}</b><em style="--w:{v / top:.3f}"></em></li>' for (ic, n), v in zip(NAMES, opens))
        bars = ''.join(f'<i style="--h:{max(h / peak, .03):.3f}"{" class=\"is-peak\"" if h == peak else ""}></i>' for h in hours)
        at = 10 + hours.index(peak)
        panes += (f'<div class="ys-pane"><p class="ys-total"><b>{_num(total)}</b> açılış <span>yaklaşık {_num(uniq)} tekil ziyaretçi</span></p><ul class="ys-rows">{rows}</ul>'
                  f'<div class="ys-two"><div><p>NFC ve QR</p><div class="ys-split"><i style="flex:{nfc}"></i><i style="flex:{qr}"></i></div><small>{_num(nfc)} NFC, {_num(qr)} QR</small></div>'
                  f'<div><p>Cihaz</p><div class="ys-split"><i style="flex:{iphone}"></i><i style="flex:{100 - iphone}"></i></div><small>%{iphone} iPhone, %{100 - iphone} Android</small></div></div>'
                  f'<div class="ys-hours"><p>Saatlere göre <small>en yoğun {at}.00</small></p><div aria-hidden="true">{bars}</div><small><span>10.00</span><span>23.00</span></small></div></div>')
    return (f'<div class="ys-panel" role="group" aria-label="İşletme paneli, örnek görünüm"><div class="ys-panel-top"><strong>Bağlantı açılışları</strong><span>Örnek veri</span></div>'
            f'<fieldset class="ys-tabs"><legend>Dönem</legend>{radios}</fieldset>{panes}</div>')


def body_html(esc, d, cases, faq_block, image, quick=None, quick4=None, wifi=None):
    """cases: [(ad, tür, okutma, yorum artışı, görsel, proje adresi, NFC kısa adı, artış)]; image(raw, alt, sizes, eager) -> <img>"""
    links = ''.join(f'<li><i>{ic}</i><h3>{esc(n)}</h3><p>{esc(a)}</p><p><b>Panelde</b> {esc(b)}</p></li>' for ic, n, a, b in LINKS)
    learn = ''.join(f'<li><b>{esc(a)}</b><span>{esc(b)}</span></li>' for a, b in LEARN)
    where = ''.join(f'<li><b>{esc(a)}</b><span>{esc(b)}</span></li>' for a, b in d['where'])
    real = ''.join(
        f'<a class="ys-case" href="{esc(url)}" data-kazanim="{esc(key)}">{image(img, f"{name} için üretilen NFC standı", "(max-width:900px) 92vw, 44vw", False)}'
        f'<span><strong>{esc(name)}</strong><small>{esc(kind)}</small></span><span class="ys-case-n"><span><b data-k="fark">{esc(grow)}</b> Google yorumu</span><span><b data-k="okutma">{esc(scans)}</b> toplam okutma</span></span></a>'
        for name, kind, scans, grow, img, url, key, _ in cases)
    compare = ''.join(
        f'<article><h3>{esc(n)}</h3><p>{esc(who)}</p><dl>' + ''.join(f'<div><dt>{esc(k)}</dt><dd>{esc(v)}</dd></div>' for k, v in rows) + '</dl>'
        + (f'<a class="text-cta" href="{href}">İncele</a>' if href else '<a class="text-cta" href="#fiyat">Fiyatlara dön</a>') + '</article>'
        for n, who, href, rows in compare_rows(quick, quick4))
    options = ''.join(
        f'<article class="ys-opt is-{k}" id="{"yalniz-qr" if k == "qr" else "qr-nfc"}"><i aria-hidden="true">{"".join(art)}</i><h3>{esc(n)}</h3><p>{esc(t)}</p><p class="ys-price"><b>{_tl(PRICES[k])}</b> <span>tek ödeme</span></p>'
        f'<a class="{"primary-cta" if k == "nfc" else "secondary-cta"}" href="{esc(order_link(k))}" rel="noopener" target="_blank">{esc(n)} stand iste</a></article>'
        for k, n, t, art in OPTIONS)
    son = ('WhatsApp', 'IBAN')

    def uclu_kart(k, kimlik, ad, metin, dosya, alt, ters=''):          # k: PRICES anahtarı; iki 3'lü stand aynı düzeni kullanır
        return (f'<article class="ys-uc{ters}" id="{kimlik}"><div class="ys-uc-foto">'
                + ''.join(f'<div data-uc="{i}">{image(f"assets/images/yenileme/{dosya}{"-iban" if i else ""}.webp", alt.format(x), "(max-width:900px) 92vw, 50vw", False)}</div>' for i, x in enumerate(son))
                + f'</div><div class="ys-uc-yazi"><h3>{esc(ad)}</h3><p>{esc(metin)}</p><fieldset class="ys-uc-sec"><legend>Üçüncü bağlantı ne olsun?</legend>'
                + ''.join(f'<label><input type="radio" name="ys-{k}" value="{i}"{" checked" if i == 0 else ""}><span>{esc(x)}</span></label>' for i, x in enumerate(son))
                + f'</fieldset><p class="ys-price"><b>{_tl(PRICES[k])}</b> <span>tek ödeme</span></p>'
                + ''.join(f'<a class="primary-cta" data-uc="{i}" href="{esc(order_link(k, x))}" rel="noopener" target="_blank">{esc(ad)} iste</a>' for i, x in enumerate(son)) + '</div></article>')
    uclu = (uclu_kart('uc', 'uc-qr', '3 QR’lı stand', 'Sosyal medya hesabınız, Google yorum ekranınız ve WhatsApp ya da IBAN’ınız yan yana. Müşteri hangisini isterse onu okutur.',
                      'stand-uclu', 'Üstünde Instagram, Google ve {} için üç QR kod olan beyaz stand')
            + uclu_kart('ucn', 'uc-nfc', '3 QR + 3 NFC’li stand', 'Aynı üç bağlantı, dokundurarak da açılır. Müşteri telefonunu istediği simgeye yaklaştırır ya da üstündeki QR’ı okutur.',
                        'stand-uclu-nfc', 'Üstünde Instagram, Google ve {} için üç QR kod ve üç dokunma işareti olan beyaz stand', ' is-ters is-nfc'))
    if wifi:                                                # v3.3.167: Kasa Wi-Fi standı; (tek başına, Masa Erişim Kartı ile) fiyatı panelin NFC listesinden gelir
        uclu += ('<article class="ys-uc is-wifi" id="wifi"><div class="ys-uc-foto"><div>'
                 + image("assets/images/yenileme/stand-wifi.webp", "Kafe tezgâhında, üstünde QR kod ve Wi-Fi simgesi olan beyaz stand", "(max-width:900px) 92vw, 50vw", False)
                 + '</div></div><div class="ys-uc-yazi"><h3>Kasa Wi-Fi standı</h3><p>Kasada durur. Misafir QR’ı okutur, telefonu Wi-Fi’nize bağlanır; şifre sormaz, siz de söylemezsiniz.</p>'
                 f'<p class="ys-price"><b>{_tl(wifi[0])}</b> <span>tek ödeme</span></p><p class="ys-uc-kart"><a href="../masa-erisim-karti/#kasa-wifi">Masa Erişim Kartı</a> ile birlikte alırsanız <b>{_tl(wifi[1])}</b></p>'
                 f'<a class="primary-cta" href="{esc(order_link("wifi"))}" rel="noopener" target="_blank">Wi-Fi standı iste</a></div></article>')
    return f'''<div class="ys">
<section class="ys-hero shell"><div><nav class="nfc-breadcrumb" aria-label="Konum"><a href="../../nfc-qr/">NFC + QR</a><span>/</span><b>Google Yorum Standı</b></nav>
<h1>{esc(d["h1"])}</h1><p class="lead">{esc(d["lead"])}</p>
<div class="hero-actions"><a class="primary-cta" href="#fiyat">Fiyatları gör</a><a class="secondary-cta" href="#karsilastir">Hangi stand size göre?</a></div></div>
<figure>{image("assets/images/yenileme/stand-google.webp", "Kafe tezgâhında, üstünde QR kod ve Google G simgesi olan beyaz Google yorum standı", "(max-width:1000px) 92vw, 50vw", True)}</figure></section>
<section class="section-pad-sm shell ys-buy" id="fiyat"><div class="split-title"><div><h2>Tek ödeme, yıllık ücret yok.</h2></div><p>Yalnız Google yorumu için iki seçenek, üç bağlantı için 3’lü stand, misafir interneti için Wi-Fi standı. Üyelik ya da panel yok. Kargo ücreti alıcıya ait; Kuşadası’nda elden teslim alabilirsiniz.</p></div>
<div class="ys-opts">{options}</div>{uclu}<p class="ys-fine">Görsellerdeki QR kodlar örnektir; sizin standınıza işletmenizin bağlantıları ve Wi-Fi bilgisi basılır.</p></section>
<section class="section-pad-sm shell ys-why"><h2>Yorum yazacak müşteriyi yolda kaybetmeyin.</h2>
<div class="ys-paths"><div><h3>Stand yokken</h3><ol><li>Google’ı açar</li><li>İşletmenizin adını arar</li><li>Doğru profili bulur</li><li>Yorum bölümüne iner</li><li>Yorumunu yazar</li></ol></div>
<div class="is-stand"><h3>Stand varken</h3><ol><li>QR’ı okutur ya da dokundurur</li><li>Yorumunu yazar</li></ol><p>Uygulama indirmez, işletmenizi aramaz. Dokundurarak açma, NFC’li seçenekte bulunur.</p></div></div><ul class="ys-where">{where}</ul></section>
<section class="section-pad-sm shell" id="karsilastir"><div class="split-title"><div><h2>Hangi stand size göre?</h2></div><p>Önce kâğıt bir kartla denemek isterseniz <a href="../google-yorum-qr/">ücretsiz Google yorum QR oluşturucumuzu</a> kullanabilirsiniz.</p></div><div class="ys-compare">{compare}</div></section>
<section class="shell ys-track" id="takip"><div class="ys-track-card"><div class="ys-track-copy"><h2>Kaç kişi açtı, görmek isterseniz: BG Studio NFC.</h2>
<p>Bu bölüm Google yorum standını değil, panelli BG Studio NFC sistemlerini anlatır. Orada her dokunuş işletme panelinize düşer; Google, Instagram, WhatsApp ve IBAN ayrı ayrı sayılır.</p><ul>{learn}</ul></div>
{_panel(esc)}</div><p class="ys-fine">Panel açılışları sayar; hangi açılışın yoruma ya da ödemeye döndüğünü göstermez. Görseldeki sayılar örnektir, 4 bağlantılı bir stand içindir.</p></section>
<section class="section-pad shell ys-links"><div class="split-title"><div><h2>Hızlı Bağlantı Standı’na neler sığar?</h2></div><p>Bir standda 3 ya da 4 bağlantı olur, standart 3’tür. Bağlantı sonradan değişirse uzaktan güncellenir, stand yeniden basılmaz. <a href="../hizli-baglanti/">Hızlı Bağlantı Standı’nı inceleyin</a>.</p></div><ul>{links}</ul></section>
<section class="section-pad-sm shell ys-real"><div class="split-title"><div><h2>BG Studio NFC kullanan işletmelerden.</h2></div><p>İki işletmenin BG Studio NFC kayıtları. Google yorumu, sisteme geçtikten sonra işletmenin toplam yorum sayısındaki artıştır.</p></div><div class="ys-cases">{real}</div></section>
{faq_block}
<section class="v3169-dark-cta"><div class="shell"><div><h2>İşletmenizin adını ve stand adedini yazın.</h2><p>{esc(PRICE_LINE)}. Google işletme profilinizin adını yazmanız yeterli.</p></div><a class="primary-cta" href="{esc(order_link("nfc"))}" rel="noopener" target="_blank">WhatsApp’tan stand iste ↗</a></div></section>
</div>'''
