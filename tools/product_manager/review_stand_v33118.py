"""v3.3.118 — NFC Google yorum standı sayfası (/nfc-qr/google-yorum-standi/).
Panelle ilgili her cümle BG Studio NFC panelinde olan bir özelliktir; örnek paneldeki sayılar örnek veridir."""

_G = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.8h3.6c2-1.9 3.2-4.7 3.2-8.1z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.1a6.600 6.600 0 0 1 0-4.200V7.100H2.100a11 11 0 0 0 0 9.800l3.700-2.800z"/><path fill="#EA4335" d="M12 5.400c1.600 0 3.100.600 4.200 1.600l3.200-3.200A11 11 0 0 0 2.100 7.100l3.700 2.800C6.700 7.300 9.100 5.400 12 5.400z"/></svg>'
_IG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="#E4405F"/><rect x="6.2" y="6.2" width="11.6" height="11.6" rx="3.500" fill="none" stroke="#fff" stroke-width="1.800"/><circle cx="12" cy="12" r="2.800" fill="none" stroke="#fff" stroke-width="1.800"/><circle cx="16.350" cy="7.700" r="1.050" fill="#fff"/></svg>'
_WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#25D366"/><path fill="#fff" d="M17.472 14.382c-.297-.149-1.758-.867-2.030-.967-.273-.099-.471-.149-.670.149-.197.297-.767.966-.940 1.164-.173.198-.347.223-.644.074-.297-.149-1.255-.463-2.390-1.475-.883-.788-1.480-1.761-1.653-2.059-.173-.297-.018-.458.130-.606.134-.133.298-.347.446-.520.149-.174.198-.298.298-.497.099-.198.050-.371-.025-.520-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.500-.669-.510-.173-.008-.371-.010-.570-.010-.198 0-.520.074-.792.372-.272.297-1.040 1.016-1.040 2.479s1.065 2.876 1.213 3.074c.149.198 2.095 3.200 5.076 4.487.709.306 1.262.489 1.693.625.712.226 1.360.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.290.173-1.413-.074-.124-.272-.198-.570-.347"/></svg>'
_CIZ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">%s</svg>'
_BANK = _CIZ % '<path d="M4 10h16L12 4 4 10zM6 10v7M10 10v7M14 10v7M18 10v7M4 20h16"/>'
_WEB = _CIZ % '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.500 2.700 3.800 5.700 3.800 9S14.500 18.300 12 21c-2.500-2.700-3.800-5.700-3.800-9S9.500 5.700 12 3z"/>'

LINKS = [
    (_G, 'Google yorum', 'Yorum yazma ekranı doğrudan açılır.', 'Ekranın kaç kez açıldığı. Profiliniz bağlandığında puanınız, yorum sayınız ve en yeni yorumlarınız da tek ekranda.'),
    (_IG, 'Instagram', 'Hesabınız açılır, takip etmek tek dokunuş kalır.', 'Hesabınızın standdan kaç kez açıldığı.'),
    (_WA, 'WhatsApp ve duyuru kanalı', 'Size yazar ya da kampanya kanalınıza katılır.', 'Sohbetin ya da kanalın kaç kez açıldığı.'),
    (_BANK, 'IBAN ve ödeme bilgileri', 'Hesaplarınızı görür, IBAN’ı tek dokunuşla kopyalar.', 'Ödeme sayfasının kaç kez açıldığı.'),
    (_WEB, 'Web sitesi, menü, TikTok', 'Seçtiğiniz herhangi bir sayfa açılır.', 'Her bağlantının kendi açılış sayısı.'),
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

COMPARE = [
    ('Google yorum standı', 'Yalnızca yorum toplamak isteyenler', None,
     [('Bağlantı', '1, doğrudan Google yorum'), ('Açılış takibi', 'Var'), ('Memnuniyet soruları', 'Yok')]),
    ('Hızlı Bağlantı Standı', 'Yorumun yanında Instagram, WhatsApp, IBAN isteyenler', '../hizli-baglanti/',
     [('Bağlantı', '1 ile 6 arası, standart 3'), ('Açılış takibi', 'Bağlantı bağlantı'), ('Memnuniyet soruları', 'Yok')]),
    ('Premium Feedback', 'Önce memnuniyeti ölçmek isteyen restoran ve kafeler', '../feedback/',
     [('Bağlantı', 'Duo 2, Trio 3'), ('Açılış takibi', 'Stand stand'), ('Memnuniyet soruları', 'Var, ardından Google')]),
]

EXTRA_FAQ = [
    ('Kaç kişinin açtığını görebilir miyim?', 'Evet. BG Studio NFC panelinde her bağlantının kaç kez açıldığı, açılışın NFC ile mi QR ile mi geldiği, gün, saat ve cihaz dağılımı görünür.'),
    ('Kimin yorum yazdığını da görür müyüm?', 'Google profiliniz bağlandığında en yeni yorumlar yazanın adı ve puanıyla panelde görünür. Yalnızca hangi stand açılışının hangi yoruma döndüğü bilinmez; Google bu bilgiyi vermez. IBAN’da da sayfanın açılışı sayılır, ödeme yapılıp yapılmadığı bilinmez.'),
    ('Bağlantım değişirse yeni stand mı gerekir?', 'Hayır. Hedef bağlantı uzaktan güncellenir, stand aynı kalır.'),
]

QUOTE = '../../teklif/?tur=nfc&amp;paket=hizli-stand'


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


def body_html(esc, d, cases, faq_block, image):
    """cases: [(ad, tür, okutma, yorum artışı, görsel, proje adresi)]; image(raw, alt, sizes, eager) -> <img>"""
    links = ''.join(f'<li><i>{ic}</i><h3>{esc(n)}</h3><p>{esc(a)}</p><p><b>Panelde</b> {esc(b)}</p></li>' for ic, n, a, b in LINKS)
    learn = ''.join(f'<li><b>{esc(a)}</b><span>{esc(b)}</span></li>' for a, b in LEARN)
    where = ''.join(f'<li><b>{esc(a)}</b><span>{esc(b)}</span></li>' for a, b in d['where'])
    real = ''.join(
        f'<a class="ys-case" href="{esc(url)}">{image(img, f"{name} için üretilen NFC standı", "(max-width:900px) 92vw, 44vw", False)}'
        f'<span><strong>{esc(name)}</strong><small>{esc(kind)}</small></span><span class="ys-case-n"><span><b>{esc(scans)}</b> toplam okutma</span><span><b>{esc(grow)}</b> Google yorumu</span></span></a>'
        for name, kind, scans, grow, img, url in cases)
    compare = ''.join(
        f'<article><h3>{esc(n)}</h3><p>{esc(who)}</p><dl>' + ''.join(f'<div><dt>{esc(k)}</dt><dd>{esc(v)}</dd></div>' for k, v in rows) + '</dl>'
        + (f'<a class="text-cta" href="{href}">İncele ↗</a>' if href else f'<a class="text-cta" href="{QUOTE}">Teklif al ↗</a>') + '</article>'
        for n, who, href, rows in COMPARE)
    return f'''<div class="ys">
<section class="ys-hero shell"><div><nav class="nfc-breadcrumb" aria-label="Konum"><a href="../../nfc-qr/">NFC + QR</a><span>/</span><b>Google Yorum Standı</b></nav>
<h1>{esc(d["h1"])}</h1><p class="lead">{esc(d["lead"])}</p>
<div class="hero-actions"><a class="primary-cta" href="{QUOTE}">Stand için teklif al ↗</a><a class="secondary-cta" href="#takip">Panelde ne görürsünüz? ↓</a></div></div>
<figure>{image("assets/images/references/koala-petshop.webp", "Koala Petshop için üretilen, Instagram, Google ve WhatsApp noktalı beyaz NFC standı", "(max-width:1000px) 92vw, 50vw", True)}</figure></section>
<section class="section-pad-sm shell ys-why"><h2>Yorum yazacak müşteriyi yolda kaybetmeyin.</h2>
<div class="ys-paths"><div><h3>Stand yokken</h3><ol><li>Google’ı açar</li><li>İşletmenizin adını arar</li><li>Doğru profili bulur</li><li>Yorum bölümüne iner</li><li>Yorumunu yazar</li></ol></div>
<div class="is-stand"><h3>Stand varken</h3><ol><li>Telefonunu dokundurur</li><li>Yorumunu yazar</li></ol><p>Uygulama indirmez, işletmenizi aramaz. NFC’si olmayan telefon için standa QR eklenir.</p></div></div></section>
<section class="shell ys-track" id="takip"><div class="ys-track-card"><div class="ys-track-copy"><h2>Kaç kişi açtı? Panelinizde görün.</h2>
<p>Her dokunuş işletme panelinize düşer. Google’ı kaç kişi açtı, Instagram’a, WhatsApp duyuru kanalına, IBAN’a kaç kişi geçti; hepsi ayrı ayrı.</p><ul>{learn}</ul></div>
{_panel(esc)}</div><p class="ys-fine">Panel açılışları sayar; hangi açılışın yoruma ya da ödemeye döndüğünü göstermez. Görseldeki sayılar örnektir, 4 bağlantılı bir stand içindir.</p></section>
<section class="section-pad shell ys-links"><div class="split-title"><div><h2>Aynı standa başka bağlantılar da sığar.</h2></div><p>Yalnızca Google yorumuyla başlayabilir ya da bir standda 6 bağlantıya kadar çıkabilirsiniz. Bağlantı sonradan değişirse uzaktan güncellenir, stand yeniden basılmaz.</p></div><ul>{links}</ul></section>
<section class="section-pad-sm shell ys-real"><div class="split-title"><div><h2>Masalarda çalışan standlardan.</h2></div><p>İki restoranın BG Studio NFC kayıtları. Google yorumu, kurulumdan sonra işletmenin toplam yorum sayısındaki artıştır.</p></div><div class="ys-cases">{real}</div><ul class="ys-where">{where}</ul></section>
<section class="section-pad-sm shell" id="karsilastir"><div class="split-title"><div><h2>Hangi stand size göre?</h2></div><p>Önce kâğıt bir kartla denemek isterseniz <a href="../google-yorum-qr/">ücretsiz Google yorum QR oluşturucumuzu</a> kullanabilirsiniz.</p></div><div class="ys-compare">{compare}</div></section>
{faq_block}
<section class="v3169-dark-cta"><div class="shell"><div><p class="eyebrow">TEKLİF</p><h2>İşletmenizin adını ve stand adedini yazın.</h2><p>Google işletme profilinizin adı, kaç stand istediğiniz ve logonuz varsa logonuz, teklifi hızlandırır.</p></div><a class="primary-cta" href="{QUOTE}">Stand için teklif al ↗</a></div></section>
</div>'''
