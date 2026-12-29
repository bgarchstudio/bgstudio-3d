"""v3.3.154 — /teklif/ sayfasının NFC + QR görünümü.

NFC düğmesinden gelen (?tur=nfc ya da ?paket=…) ziyaretçi STL alanını, çalışma tiplerini ve dosya notunu görmez:
sayfa <html class="teklif-nfc"> ile açılır (GIRIS_JS boyamadan önce koyar), gerisini styles.css "teklif-nfc" gizler.
Fiyatlar her şey dahildir; ek kalemler Premium Feedback'e ve karta eklenen dijital menü ile kartla alınan Kasa Wi-Fi standıdır.
Sistem düğmeleri ve masa listesi yalnızca #quote-nfc-package seçimini değiştirir; fiyatı assets/js/quote-center.js yazar.
"""
import kur_v33194 as KUR
import nfc_fiyat as NF

GIRIS_JS = "if(/[?&](tur=nfc|paket=)/i.test(location.search))document.documentElement.classList.add('teklif-nfc')"
# Başlık tek h1 kalsın diye NFC görünümünde metni yerinde değişir (boyamadan önce).
BASLIK_JS = ("if(document.documentElement.classList.contains('teklif-nfc')){var k=document.querySelector('[data-teklif-giris]');"
             "k.querySelector('.eyebrow').outerHTML='<p class=\"nx-yol\"><a href=\"../nfc-qr/\">NFC + QR</a><span aria-hidden=\"true\">/</span><b>Teklif</b></p>';"
             "k.querySelector('h1').textContent='NFC + QR teklifinizi hazırlayın.';"
             "k.querySelector('.lead').textContent='Sistemi ve kapasiteyi seçin, fiyatı hemen görün. Özet WhatsApp’ta açılır, siz gönderirsiniz.';"
             "k.insertAdjacentHTML('beforeend','<a class=\"tk-baska\" href=\"./\">Başka bir iş için teklif alın</a>')}")


def sistem(pricing, tl, package_options, duo_options, kapasiteler):
    kr = NF.ilk(pricing, NF.kart_grubu('qr-duo'))
    p, duo, trio, ek = pricing['packages'], NF.ilk(pricing, 'feedback_duo_packages'), NF.ilk(pricing, 'feedback_trio_packages'), pricing['extras']['trio_menu']
    kart = ''.join(f'<button type="button" data-nfc-sistem="{k}" aria-pressed="false"><strong>{a}</strong><span>{t}</span><b>{f}</b></button>' for k, a, t, f in (
        ('restoran', 'Restoran ve kafe', 'Masa başına seçtiğiniz 3 bağlantı. Dijital menü ve web sitesi dahil.', f'10 masa {tl(p["baslangic"]["price"])}'),
        ('kart', 'Masa Erişim Kartı', 'Masaya sabitlenen kart. 2 ya da 3 QR, isterseniz NFC’li.', f'{kr["cards"]} kart {tl(kr["price"])}'),
        ('feedback-duo', 'Premium Feedback Duo', 'Hesapla masaya gelir. Stand başına 2 NFC ve 2 QR.', f'{duo["stands"]} stand {tl(duo["price"])}'),
        ('feedback-trio', 'Premium Feedback Trio', 'Hesapla masaya gelir. Stand başına 3 NFC ve 3 QR.', f'{trio["stands"]} stand {tl(trio["price"])}'),
        ('hizli-stand', 'Hızlı Bağlantı Standı', 'Kasada ya da bankoda durur. Seçtiğiniz 3 ya da 4 bağlantı.', f'3 bağlantı {tl(p["hizli_stand"]["price"])}')))
    masa = ''.join(f'<option value="{v}">{m} masa</option>' for v, m in [('baslangic', 10), ('profesyonel', 15), ('premium', 20)] + [(f'ozel-kapasite-{m}', m) for m in kapasiteler])
    menu = (f'<label data-nfc-ek="nfc_menu"><input type="checkbox" id="nfc_menu" name="nfc_menu" data-nfc-option><span><strong>Dijital menü</strong>'
            f'<small data-nfc-menu-metin>+{tl(ek["price"])}, yıllık yenilemeye {tl(ek["renewal"])} ekler. Standdaki bağlantılardan biri 10 dilde menünüzü ve web sitenizi açar.</small></span></label>'
            f'<label data-nfc-ek="nfc_wifi"><input type="checkbox" id="nfc_wifi" name="nfc_wifi" data-nfc-option><span><strong>Kasa Wi-Fi standı</strong><small>+{tl(pricing["extras"]["wifi_stand_card"]["price"])}, tek ödeme. Kasada durur, okutan misafir şifre sormadan bağlanır. {KUR.WIFI_NOT}</small></span></label>')
    bag = ''.join(f'<option value="{i}">{KUR.ADLAR[i][0]}</option>' for i in KUR.SIRA)
    bag = ''.join(f'<div class="field" hidden><label for="tk-bag-{i}">{i + 1}. bağlantı</label><select id="tk-bag-{i}" data-nfc-bag disabled><option value="">Henüz seçmedim</option>{bag}</select></div>' for i in range(4))
    model = ''.join(f'<option value="kart-{k}">{v[0]}, {v[1]} QR{f" ve {v[2]} NFC" if v[2] else ""}</option>' for k, v in NF.KART_MODEL.items())
    adet = ''.join(f'<option value="{n}">{n} kart</option>' for n in NF.KARTLAR)
    return (f'<section class="tk-sistem" data-nfc-quote-config hidden data-quote-scope="nfc" aria-labelledby="tk-baslik"><h2 id="tk-baslik">Hangi sistemi kuralım?</h2>'
            f'<div class="tk-secim" role="group" aria-labelledby="tk-baslik">{kart}</div>'
            f'<div class="sr-only" aria-hidden="true"><label for="quote-nfc-package">Sistem / paket</label><select id="quote-nfc-package" name="nfc_paket" required tabindex="-1">{package_options}</select></div>'
            f'<div class="quote-form-grid tk-kapasite"><div class="field" data-nfc-masa-alan hidden><label for="tk-masa">Kaç masa?</label><select id="tk-masa" data-nfc-masa>{masa}<option value="ozel-kapasite-custom">Farklı bir sayı</option></select></div>'
            f'<div class="field" data-feedback-capacity-wrap hidden><label for="quote-feedback-capacity">Kaç stand?</label><select id="quote-feedback-capacity" name="feedback_duo_capacity">{duo_options}</select></div>'
            f'<div class="field" data-nfc-kart-alan hidden><label for="tk-kart-model">Hangi model?</label><select id="tk-kart-model" data-nfc-kart-model>{model}</select></div>'
            f'<div class="field" data-nfc-kart-alan hidden><label for="tk-kart">Kaç kart?</label><select id="tk-kart" data-nfc-kart>{adet}</select></div>'
            f'<div class="field" data-nfc-hizli-alan hidden><label for="tk-hizli">Kaç bağlantı?</label><select id="tk-hizli" data-nfc-hizli><option value="hizli-stand">3 bağlantı, {tl(p["hizli_stand"]["price"])}</option><option value="hizli-stand-4">4 bağlantı, {tl(p["hizli_stand_4"]["price"])}</option></select></div>'
            f'<div class="field" data-nfc-adet-alan hidden><label for="tk-adet">Kaç stand?</label><input id="tk-adet" name="nfc_adet" type="number" inputmode="numeric" min="1" max="9999" placeholder="Örn. 130"></div></div>'
            f'<fieldset class="tk-bag" data-nfc-baglar hidden><legend>Hangi bağlantılar olsun?</legend><p data-nfc-bag-not></p><div class="quote-form-grid">{bag}</div></fieldset>'
            f'<fieldset class="tk-ek" data-nfc-ekler hidden><legend>Eklemek ister misiniz?</legend>{menu}</fieldset></section>'
            '<aside class="tk-ozet" data-quote-scope="nfc" hidden aria-label="Teklif özetiniz" aria-live="polite"><p class="tk-bos" data-nfc-bos>Sistemi seçin, fiyat burada görünür.</p>'
            '<div data-nfc-package-summary hidden><strong class="tk-ad" data-nfc-package-title></strong><p data-nfc-package-capacity></p><dl data-nfc-kalem></dl>'
            '<p class="tk-toplam"><span>Toplam</span><strong data-nfc-toplam></strong></p><p data-nfc-package-renewal></p></div></aside>'
            '<h2 class="tk-iletisim" data-quote-scope="nfc" hidden>Size nasıl hitap edelim?</h2>')
