"""v3.3.115 — Ücretsiz Google yorum QR oluşturucu (/nfc-qr/google-yorum-qr/)."""

TITLE = 'Ücretsiz Google Yorum QR Kodu Oluşturucu | BG Studio'
DESCRIPTION = ('Google yorum bağlantını yapıştır, QR kodunu ve masa kartını ücretsiz oluştur. '
               'Üyelik yok, bağlantın hiçbir yere gönderilmez.')            # 160 harfi geçmesin, yoksa cümle ortasından kesilir
PATH = '/nfc-qr/google-yorum-qr/'

FAQ = [
    ('Bu araç gerçekten ücretsiz mi?',
     'Evet. Üyelik istemez; QR kod tarayıcında oluşturulur ve bağlantın bize ya da başka bir yere gönderilmez.'),
    ('Google yorum bağlantımı nereden bulurum?',
     'Google Haritalar’da ya da Google aramasında işletme profilini aç, “Yorum iste” veya “Yorum al” düğmesine dokun ve çıkan bağlantıyı kopyala.'),
    ('Haritalar bağlantısı neden uyarı veriyor?',
     'Haritalar bağlantısı işletme sayfasını açar, yorum ekranını değil. Müşterinin yorum yazması için bir adım daha gerekir. En iyisi İşletme Profili’ndeki “Yorum iste” bağlantısını kullanmaktır.'),
    ('QR kodun süresi dolar mı?',
     'Hayır. QR, yapıştırdığın bağlantıyı içinde taşır. Ama bağlantı değişirse eski QR’lar yeni adrese gitmez; yeniden basman gerekir.'),
    ('Yorum karşılığında indirim verebilir miyim?',
     'Hayır. Google, yorum karşılığında indirim, hediye ya da ödül verilmesine izin vermez. Kart ve stand yalnızca yorum bırakmayı kolaylaştırır.'),
]

_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
_V = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'
_STAR = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 3 6.6 7 .7-5.3 4.8 1.5 7L12 17.6 5.8 21l1.5-7L2 9.3l7-.7z"/></svg>'

COMPARE = [
    ('Bağlantıyı yeniden basmadan değiştirme', 'Baskıya gömülü', 'Panelden istersiniz, ücretsiz'),
    ('Kaç kişi okuttu, NFC mi QR mı, hangi masa', 'Bilinmez', 'Raporlanır'),
    ('Memnuniyet formu ve düşük puanda anında bildirim', 'Yok', 'Var'),
    ('Canlı Google puanı, yorum sayısı ve son yorumlar', 'Yok', 'Panelde'),
    ('Telefonu dokundurarak açma (NFC)', 'Yok', 'Var'),
    ('Dijital menü, sosyal hesaplar, IBAN, WiFi', 'Yok', 'Pakete göre'),
]


def quick_features(q):
    """Hızlı Bağlantı Standı'nın kendi sayfasındaki özellikler; tutarlar panel ayarından gelir."""
    return [
        ('Tek standda 3 ya da 4 bağlantı', 'Standart stand 3 bağlantılıdır: Google yorum, Instagram, WhatsApp, IBAN, menü, web sitesi, Tripadvisor, TikTok, Facebook ya da başka bir bağlantı.'),
        ('Dokundurunca açılır', 'Her bağlantının kendi NFC noktası var. Müşteri uygulama indirmez.'),
        ('QR kod da üzerinde', 'NFC’si olmayan telefonlar okutarak açar. QR ve logo çizimi fiyatın içindedir.'),
        ('Bağlantı değişir, stand kalır', 'Değişikliği panelden istersiniz, ücretsiz yapılır. Yeniden basmak gerekmez.'),
        ('Panelde sayılar', 'Her bağlantının kaç kez açıldığını görürsünüz.'),
        ('IBAN tek dokunuşla kopyalanır', 'Hesaplarınızı kendi panelinizden yönetirsiniz.'),
    ]


def body_html(esc, prefix='../../', asset_version='', quick=None):
    rows = ''.join(
        f'<tr><th scope="row">{esc(a)}</th><td><span class="yqr-no">{_X}{esc(b)}</span></td>'
        f'<td><span class="yqr-yes">{_V}{esc(c)}</span></td></tr>' for a, b, c in COMPARE)
    faq = ''.join(
        f'<details{" open" if i == 0 else ""}><summary>{esc(q)}</summary><p>{esc(a)}</p></details>'
        for i, (q, a) in enumerate(FAQ))
    quick = quick or {}
    feats = ''.join(f'<li>{_V}<span><b>{esc(a)}</b>{esc(b)}</span></li>' for a, b in quick_features(quick))
    return f'''<div class="yqr" data-review-qr>
<section class="yqr-hero shell">
<nav class="nfc-breadcrumb" aria-label="Konum"><a href="{prefix}nfc-qr/">NFC + QR</a><span>/</span><b>Google Yorum QR Oluşturucu</b></nav>
<h1>Google yorum QR kodunu ücretsiz oluştur.</h1>
<p class="lead">İşletmenin Google yorum bağlantısını yapıştır; QR kodun ve masaya koyabileceğin Google yorum kartı anında hazır. Üyelik yok, bağlantın hiçbir yere gönderilmez.</p>
<div class="yqr-tool">
<form class="yqr-form" action="#" onsubmit="return false" novalidate>
<div class="yqr-field"><label for="yqr-link">Google yorum bağlantın</label>
<input id="yqr-link" type="url" inputmode="url" autocomplete="off" spellcheck="false" maxlength="600" placeholder="https://g.page/r/…/review" aria-describedby="yqr-link-hint yqr-check">
<p class="yqr-hint" id="yqr-link-hint">Google İşletme Profili’ndeki “Yorum iste” bağlantısını yapıştır.</p></div>
<p class="yqr-check" id="yqr-check" role="status" aria-live="polite" hidden></p>
<div class="yqr-field"><label for="yqr-name">Kartta görünecek işletme adı</label>
<input id="yqr-name" type="text" maxlength="40" autocomplete="organization" placeholder="Örn. Liman Kahvesi"></div>
<details class="yqr-how"><summary>Yorum bağlantımı nereden bulurum?</summary><ol>
<li>Telefonda Google Haritalar’ı ya da bilgisayarda Google’da işletmenin adını aç.</li>
<li>İşletme Profili’nde “Yorum iste” ya da “Yorum al” düğmesine dokun.</li>
<li>Çıkan bağlantıyı kopyala ve yukarıdaki kutuya yapıştır.</li></ol><p>Düğmeyi bulamadıysan: <a href="{prefix}rehber/google-yorum-baglantisi-nasil-alinir/">Google yorum bağlantısı nasıl alınır?</a></p></details>
</form>
<aside class="yqr-preview" aria-label="Kart önizlemesi">
<div class="yqr-card" id="yqr-card" data-size="a6"><div><p class="yqr-card-name" id="yqr-card-name">İşletmenin adı</p><p class="yqr-card-ask">Deneyimini Google’da paylaşır mısın?</p></div>
<div class="yqr-qr" id="yqr-qr"><div class="yqr-qr-empty">Bağlantını yapıştırınca QR burada oluşur.</div></div>
<div><div class="yqr-stars" aria-hidden="true">{_STAR * 5}</div><p class="yqr-card-foot">QR’ı telefon kamerasıyla okut</p></div></div>
<fieldset class="yqr-sizes"><legend>Baskı boyutu</legend><div class="yqr-size-grid">
<label><input type="radio" name="yqr-size" value="s5"><span><b>5×5 cm</b><small>Etiket: kasa, kapı, menü</small></span></label>
<label><input type="radio" name="yqr-size" value="s10"><span><b>10×10 cm</b><small>Etiket: masa, cam, tezgâh</small></span></label>
<label><input type="radio" name="yqr-size" value="a6" checked><span><b>A6</b><small>Masa kartı</small></span></label>
<label><input type="radio" name="yqr-size" value="a5"><span><b>A5</b><small>Kasa, tezgâh</small></span></label>
<label><input type="radio" name="yqr-size" value="a4"><span><b>A4</b><small>Vitrin, duvar</small></span></label>
<label><input type="radio" name="yqr-size" value="a3"><span><b>A3</b><small>Cam afiş</small></span></label>
</div></fieldset>
<div class="yqr-actions">
<button class="yqr-btn" type="button" id="yqr-png" disabled><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0 5-5m-5 5-5-5M4 21h16"/></svg>QR’ı indir (PNG)</button>
<button class="yqr-btn ghost" type="button" id="yqr-print" disabled>Kartı yazdır</button></div>
<p class="yqr-note" id="yqr-size-note" aria-live="polite">A4 kâğıda gerçek boyutunda basılır; kesik çizgiden kes.</p><p class="yqr-note">QR sabittir: bağlantı değişirse yeniden basman gerekir.</p>
</aside></div></section>
<section class="yqr-next shell" aria-labelledby="yqr-next-title">
<h2 id="yqr-next-title">Kâğıt kart masada kaybolur. Stand kalır.</h2>
<p>QR kodun hazır. Müşterinin gözü önünde durması ve dokunarak da açılması için onu işletmene özel bir standa dönüştürelim.</p>
<div class="yqr-stand"><div class="yqr-stand-art"><picture><source media="(min-width:901px)" srcset="{prefix}assets/images/yenileme/koala-stand-kare.webp"><img src="{prefix}assets/images/yenileme/koala-stand.webp" alt="Koala Petshop’un Hızlı Bağlantı Standı, güncel tasarım: üç NFC noktası ve üç QR kod aynı gövdede" loading="lazy" decoding="async" width="1600" height="1067"></picture></div>
<div class="yqr-stand-copy"><h3>Hızlı Bağlantı Standı</h3><p>Google yorumun yanında öteki bağlantılarınızı da tek standda toplar. İşletmeniz için 3D tasarlanıp Kuşadası’ndaki atölyemizde üretilir.</p>
<ul class="yqr-feats">{feats}</ul>
<div class="yqr-buy"><p><b>{esc(quick.get("price", ""))}</b><span>3 bağlantılı stand, yıllık yenileme {esc(quick.get("renewal", ""))}. 4 bağlantılısı {esc(quick.get("price4", ""))}, yıllık yenileme {esc(quick.get("renewal4", ""))}.</span></p><div class="hero-actions"><a class="primary-cta" href="{prefix}teklif/?tur=nfc&amp;paket=hizli-stand">Stand için teklif al ↗</a><a class="secondary-cta" href="{prefix}nfc-qr/hizli-baglanti/">Fiyatı gör</a></div></div></div></div>
<div class="yqr-plain"><div><h3>Yalnızca Google yorumu yeterli mi?</h3><p>Tek hedefli Google yorum standı: QR’lı 990 TL, QR + NFC’li 1.490 TL. Sosyal medya ve WhatsApp ya da IBAN’la birlikte 3 QR’lısı 1.990 TL, 3 QR + 3 NFC’lisi 2.990 TL. Tek ödeme, yıllık ücret ve panel yok.</p></div><a class="secondary-cta" href="{prefix}nfc-qr/google-yorum-standi/#fiyat">Seçenekleri gör</a></div>
<div class="yqr-compare"><table><caption class="sr-only">Ücretsiz QR ile BG Studio NFC karşılaştırması</caption>
<thead><tr><th scope="col">Özellik</th><th scope="col">Ücretsiz QR</th><th scope="col">BG Studio NFC</th></tr></thead><tbody>{rows}</tbody></table>
<div class="yqr-compare-foot"><p>Her müşteriye aynı Google butonu gösterilir; yalnızca memnun olanı yoruma yönlendirmeyiz. Bu, Google’ın kurallarına uygun çalışmanın yoludur.</p><a class="primary-cta" href="{prefix}nfc-qr/">BG Studio NFC paketlerini incele ↗</a></div></div>
</section>
<section class="yqr-guide shell" aria-labelledby="yqr-guide-title"><div class="yqr-guide-grid"><div><h2 id="yqr-guide-title">Sık sorulanlar</h2><p>Boyut seçimi ve baskı için: <a href="{prefix}rehber/yorum-qr-kodu-nasil-yapilir/">Yorum QR kodu nasıl yapılır?</a></p></div><div class="yqr-faq">{faq}</div></div></section>
</div>
<script defer src="https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js" integrity="sha384-8FWZA6BGMXhsfO+BLtrJK0We6gg5o1JyO8xQm6peWDEUs17ACA5ziE/NIAkl9z2k" crossorigin="anonymous"></script>
<script defer src="{prefix}assets/js/review-qr.js?v={asset_version}"></script>'''
