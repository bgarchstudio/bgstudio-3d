"""v3.3.154 — /teklif/ sayfasının NFC + QR görünümü.

NFC düğmesinden gelen (?tur=nfc ya da ?paket=…) ziyaretçi STL alanını, çalışma tiplerini ve dosya notunu görmez:
sayfa <html class="teklif-nfc"> ile açılır (GIRIS_JS boyamadan önce koyar), gerisini styles.css "teklif-nfc" gizler.
Sistem düğmeleri ve masa listesi yalnızca #quote-nfc-package seçimini değiştirir; fiyatı assets/js/quote-center.js yazar.
"""
GIRIS_JS = "if(/[?&](tur=nfc|paket=)/i.test(location.search))document.documentElement.classList.add('teklif-nfc')"
# Başlık tek h1 kalsın diye NFC görünümünde metni yerinde değişir (boyamadan önce).
BASLIK_JS = ("if(document.documentElement.classList.contains('teklif-nfc')){var k=document.querySelector('[data-teklif-giris]');"
             "k.querySelector('.eyebrow').outerHTML='<p class=\"nx-yol\"><a href=\"../nfc-qr/\">NFC + QR</a><span aria-hidden=\"true\">/</span><b>Teklif</b></p>';"
             "k.querySelector('h1').textContent='NFC + QR teklifinizi hazırlayın.';"
             "k.querySelector('.lead').textContent='Sistemi ve kapasiteyi seçin, fiyatı hemen görün. Özet WhatsApp’ta açılır, siz gönderirsiniz.';"
             "k.insertAdjacentHTML('beforeend','<a class=\"tk-baska\" href=\"./\">Başka bir iş için teklif alın</a>')}")


def sistem(pricing, tl, package_options, duo_options, kapasiteler):
    p = pricing.get('packages') or {}
    duo = (pricing.get('feedback_duo_packages') or {}).get('10') or {}
    fiyat = lambda k: tl((p.get(k) or {}).get('price'))
    kart = ''.join(f'<button type="button" data-nfc-sistem="{k}" aria-pressed="false"><strong>{a}</strong><span>{t}</span><b>{f}</b></button>' for k, a, t, f in (
        ('restoran', 'Restoran ve kafe', 'Masalarda dijital menü, Google yorumu ve seçtiğiniz bağlantı.', f'10 masa {fiyat("baslangic")}'),
        ('feedback-duo', 'Premium Feedback Duo', 'Hesapla masaya gelir. Stand başına 2 NFC.', f'10 stand {tl(duo.get("price"))}'),
        ('feedback-trio', 'Premium Feedback Trio', 'Hesapla masaya gelir. Stand başına 3 NFC.', 'Teklif kapsamında'),
        ('hizli-stand', 'Hızlı Bağlantı Standı', 'Tek stand, üç ayrı bağlantı.', fiyat('hizli_stand'))))
    masa = ''.join(f'<option value="{v}">{m} masa</option>' for v, m in [('baslangic', 10), ('profesyonel', 15), ('premium', 20)] + [(f'ozel-kapasite-{m}', m) for m in kapasiteler])
    ek = ''.join(f'<label data-nfc-ek="{n}"><input type="checkbox" id="{n}" name="{n}" data-nfc-option><span><strong>{a}</strong><small{d}>{t}</small></span></label>' for n, a, t, d in (
        ('nfc_qr', 'QR sistemi', f'{tl(pricing.get("qr_unit"))} / QR', ' data-nfc-qr-metin'),
        ('nfc_menu_design', 'Menü Tasarımı', f'+{tl(pricing.get("menu_design"))}. Tek dijital menü, 10 dil, 14 alerjen ve yaklaşık kalori.', ''),
        ('nfc_logo_design', 'Logo Tasarımı', f'+{tl(pricing.get("logo_design"))}. <span data-nfc-logo-yer>Standda, dijital menüde ve web sitenizde</span> kullanılır. SVG’ye çevrilir, 3D baskı için özel ayarlanır.', '')))
    return (f'<section class="tk-sistem" data-nfc-quote-config hidden data-quote-scope="nfc" aria-labelledby="tk-baslik"><h2 id="tk-baslik">Hangi sistemi kuralım?</h2>'
            f'<div class="tk-secim" role="group" aria-labelledby="tk-baslik">{kart}</div>'
            f'<div class="sr-only" aria-hidden="true"><label for="quote-nfc-package">Sistem / paket</label><select id="quote-nfc-package" name="nfc_paket" required tabindex="-1">{package_options}</select></div>'
            f'<div class="quote-form-grid tk-kapasite"><div class="field" data-nfc-masa-alan hidden><label for="tk-masa">Kaç masa?</label><select id="tk-masa" data-nfc-masa>{masa}<option value="ozel-kapasite-custom">Farklı bir sayı</option></select></div>'
            f'<div class="field" data-feedback-capacity-wrap hidden><label for="quote-feedback-capacity">Kaç stand?</label><select id="quote-feedback-capacity" name="feedback_duo_capacity">{duo_options}</select></div>'
            f'<div class="field" data-nfc-adet-alan hidden><label for="tk-adet">Kaç stand?</label><input id="tk-adet" name="nfc_adet" type="number" inputmode="numeric" min="1" max="9999" placeholder="Örn. 10"></div></div>'
            f'<fieldset class="tk-ek" data-nfc-ekler hidden><legend>Eklemek ister misiniz?</legend>{ek}</fieldset></section>'
            '<aside class="tk-ozet" data-quote-scope="nfc" hidden aria-label="Teklif özetiniz" aria-live="polite"><p class="tk-bos" data-nfc-bos>Sistemi seçin, fiyat burada görünür.</p>'
            '<div data-nfc-package-summary hidden><strong class="tk-ad" data-nfc-package-title></strong><p data-nfc-package-capacity></p><dl data-nfc-kalem></dl>'
            '<p class="tk-toplam"><span>Seçili toplam</span><strong data-nfc-toplam></strong></p><p data-nfc-package-renewal></p></div></aside>'
            '<h2 class="tk-iletisim" data-quote-scope="nfc" hidden>Size nasıl hitap edelim?</h2>')
