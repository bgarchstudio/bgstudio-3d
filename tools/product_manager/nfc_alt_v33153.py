"""v3.3.153 — NFC alt sayfaları: /nfc-qr/restoran/, /nfc-qr/feedback/, /nfc-qr/hizli-baglanti/.

Ana NFC sayfasının (nfc_v33152) parçalarını kullanır. Fiyatlar panelden, işletmeler kayıtlardan gelir; burada fiyat yazılmaz.
Stand şeması, standın arka yüzü ve panelin ekran görüntüsü bilerek gösterilmez (rakiplere yol göstermemek için).
data-* adları main.js ve nfc-hub.js içindeki hesapların kancalarıdır, değiştirilmez.
"""
from datetime import date

import content_v3396 as C
import nfc_menu_v33154 as NM
import nfc_v33152 as NX
import kazanim_v33137 as KZ
import review_stand_v33118 as RS

P = '../../'
TEKLIF = P + 'teklif/?tur=nfc'
_MENU = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v7a2.5 2.5 0 0 0 5 0V3M9.500 3v18M17 21v-7h-2.500V7c0-2.500 1.200-4 2.500-4z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'


def _giris(ad, yol, h1, lead, dugme, fiyat, medya, anahtar, alt):
    foto = NX._foto((medya.get(anahtar) or {}).get('image'), alt, P, '(max-width:900px) 100vw, 45vw', '(min-width:901px)').replace('loading="lazy"', 'fetchpriority="high"')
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
def _rest_sss(f, tl):
    ek, duzen = f['ek']['restaurant_stand'], f['ek']['menu_edit']
    return [
        ('Google yorumundan önce kendi sorularımı sorabilir miyim?', 'Evet, bu bir seçenektir. İsterseniz Google yorumunun önüne değerlendirme ekranı eklenir; istediğiniz soruları sorar, yanıtları anlık alırsınız. İstemezseniz misafir doğrudan Google yorum sayfasına gider.'),
        ('Zaten web sitem varsa ne olur?', 'Bağlantıyı kendi web sitenize yönlendirebiliriz. Web siteniz yoksa pakete dahil olan sayfa kullanılır, ayrıca alan adı almanız gerekmez.'),
        ('QR, menü ya da logo için ayrıca ödeme var mı?', 'Hayır. Masa başına 3 QR, 10 dilde dijital menü, web sitesi, logo çizimi ve kurulum paket fiyatının içindedir.'),
        ('Yıllık yenileme ne zaman başlar?', 'İlk 12 ay fiyatın içindedir. Sonraki her yıl, paketinizin o yılki listede yazan yenileme tutarı ödenir.'),
        ('Sonradan masa eklersem?', f'En çok 4 tekli stand eklenir. Her biri {tl(ek["price"])}, yıllık yenilemeye {tl(ek["renewal"])} ekler. 5 masa ve üzeri artışta iki paketin farkını ödeyip üst pakete geçersiniz; yenileme tarihiniz değişmez, yeni yıllık tutar o tarihte başlar. İsteği panelinizdeki “Paketim” ekranından gönderirsiniz.'),
        ('Menüyü kim günceller?', f'Siz panelden istediğiniz kadar değiştirirsiniz. Bize yaptırmak isterseniz her yıl 2 düzenleme dahildir, biri en çok 20 ürünü kapsar. Sonraki düzenleme {tl(duzen["price"])}.'),
        ('Misafir masadan garson çağırabilir mi?', 'Evet. İsterseniz açılır, ek ücreti yoktur. Misafir “Garson çağır” ya da “Hesap iste”ye basar, talep masa adıyla panelinize ve telefonunuza bildirim olarak düşer.'),
        ('Misafir masadan sipariş verebilir mi?', 'Bugün hayır. Misafir beğendiklerini listeye ekler ve garsona gösterir; sipariş menüden gönderilmez. Masadan sipariş Premium Plus için planlanıyor.'),
        ('Belirli saatlerde indirim yapabilir miyim?', 'Evet. Günü, saati, bölümü ve oranı siz seçersiniz; süre bitince fiyat kendiliğinden eski hâline döner.'),
        ('Asistana yazılanları görebilir miyim?', 'Yazışmaları göremezsiniz, kaydedilmez. Hangi konuların kaç kez sorulduğunu görürsünüz.'),
        ('Dijital menü neleri kapsar?', 'Tek bir dijital menü hazırlanır. Türkçe ve İngilizcenin yanında 8 dile daha çevrilir; her ürünün içindekiler, 14 alerjen ve yaklaşık kalori bilgisi girilir.'),
        ('Stand yeniden basılmadan bağlantı değişebilir mi?', 'Evet. Değişikliği panelden istersiniz, biz yaparız. Sınırsız ve ücretsizdir.'),
    ]


def _web_sitesi():
    madde = [('Google işletme sayfanıza eklersiniz', 'Sizi haritada bulan kişi web sitesi düğmesine basınca sayfanız açılır.'),
             ('Instagram biyografinize koyarsınız', 'Aynı bağlantı WhatsApp, Facebook ve TikTok’ta da kullanılır. Adresi hiç değişmez.'),
             ('Nereden geldiklerini görürsünüz', 'Panel; web sitesi ve menü açılışlarını Instagram, Google, WhatsApp, Facebook ve doğrudan bağlantı diye ayırır. Masadaki NFC ve QR okutmaları ayrı sayılır.')]
    return (f'<section class="nx-ne" id="web-sitesi"><div class="shell nx-ne-ic"><div><h2>Pakete web siteniz de dahil.</h2><p>Telefon, WhatsApp, rezervasyon, konum, galeri, Google yorumları ve çalışma saatleri tek sayfada durur. Sayfa Google aramalarına açıktır.</p>'
            f'<p>İsterseniz web sitesinde menüyü ya da fiyatları gizlersiniz; masadan açılan menü değişmez.</p></div><ul>{"".join(f"<li><h3>{a}</h3><p>{t}</p></li>" for a, t in madde)}</ul></div></section>')


def rest_sorular(pricing, tl):
    """Sayfadaki sorular; arama motoruna giden FAQPage verisi de buradan üretilir."""
    return _rest_sss(NX.ozet(pricing), tl)


def restoran(pricing, items, medya, b):
    f, tl = NX.ozet(pricing), b['tl']
    is_ = [('Menünüzü açar', 'Dijital Menü telefonda web sitesi gibi açılır. Uygulama indirmek gerekmez.'),
           ('Google yorumu toplar', 'Google yorum sayfanızı açar. İsterseniz öncesine bir değerlendirme ekranı ekleriz: soruları siz seçersiniz, yanıtları anlık görürsünüz.'),
           ('Seçtiğiniz sayfaya götürür', 'Üçüncü nokta Instagram, WhatsApp, web siteniz ya da başka bir bağlantı olabilir. Hedef sonradan ücretsiz değişir, stand yeniden basılmaz.')]
    ne = f'''<section class="nx-ne" id="nasil-calisir"><div class="shell nx-ne-ic"><div><h2>Masadaki stand üç iş görür.</h2><p id="stand">Stand işletmenize özel tasarlanıp 3D basılır; logonuz, renginiz ve masa numaranız ona göre hazırlanır.</p><p>Her NFC noktasının yanında QR kodu da vardır; NFC’si olmayan telefon aynı yere kamerayla ulaşır.</p></div><ul>{''.join(f'<li><h3>{a}</h3><p>{t}</p></li>' for a, t in is_)}</ul></div></section>'''
    paket = NX._paketler(f, tl, P).replace('id="paket-karsilastirma"', 'id="paketler"').replace('id="fiyat-hesap"', 'id="kapasite"')
    return '\n'.join([
        _giris('restoran', 'Restoran Sistemleri', 'Restoranınız için NFC ve QR menü tek standda.', 'Misafir telefonunu masadaki standa yaklaştırır, menünüz açılır. Değerlendirme, raporlar ve bağlantılar aynı sistemde toplanır.',
               _btn('acik', '#paketler', 'Paketleri görün') + _btn('cizgi', TEKLIF + '&amp;paket=baslangic', 'Teklif alın'),
               f'10 masalık paket {tl(f["packages"]["baslangic"].get("price"))}, QR ve dijital menü dahil. 120 masaya kadar ölçeklenir.', medya, 'restaurant_packages', 'Restoran için basılmış masa numaralı NFC + QR standlar'),
        ne, NM.dijital_menu(), NM.menu_yonetimi(), _web_sitesi(), paket, NX.guvence('menu'), NM.panel('restoran'), _ornekler(items, b, 'restoran', 'Restoranlarda çalışan örnekler.'), _sss('Restoran sistemi hakkında', _rest_sss(f, tl)),
        _son('Masa sayınızı yazın, restoranınızın hesabını hazırlayalım.', '10 masadan 120 masaya kadar aynı sistem kurulur.', TEKLIF + '&amp;paket=baslangic', 'Restoran için teklif alın', 'Merhaba BG Studio 3D, restoranım için NFC + QR menü sistemi hakkında bilgi almak istiyorum.')])


# ---------------------------------------------------------------- Premium Feedback
def _feedback_hesap(pricing, tl):
    """Duo ve Trio aynı hesaptadır; seçimi ve toplamı nfc-hub.js yapar."""
    duo, trio, ek = pricing['feedback_duo_packages'], pricing['feedback_trio_packages'], pricing['extras']
    say = sorted((int(k) for k in duo), key=int)
    cift = lambda r: f'{int(r["price"])}|{int(r["renewal"])}'
    s, ilk = say[0], duo[str(say[0])]
    dugme = ''.join(f'<button type="button" data-fb-stand="{n}" data-duo="{cift(duo[str(n)])}" data-trio="{cift(trio[str(n)])}">{n}</button>' for n in say)
    tablo = ''.join(f'<tr><th scope="row">{n} stand</th>' + ''.join(f'<td>{tl(t[str(n)]["price"])}</td><td>{tl(t[str(n)]["renewal"])}</td>' for t in (duo, trio)) + '</tr>' for n in say)
    return f'''<section class="nx-fiyat" id="fiyat"><div class="shell"><div class="nx-hesap nx-hesap-tek" data-fb-hesap data-menu="{cift(ek['trio_menu'])}" data-menu-buyuk="{cift(ek['trio_menu_25'])}" data-offer-base="{P}teklif/"><div class="nx-hesap-sol"><h2>Duo ve Trio fiyatınızı görün.</h2><p>Modeli seçin, stand sayısını kaydırın.</p>
<div class="nx-adet nx-model" role="group" aria-label="Model"><div><button type="button" data-fb-model="duo" aria-pressed="true">Duo</button><button type="button" data-fb-model="trio" aria-pressed="false">Trio</button></div></div>
<div class="nx-adim"><button type="button" data-fb-az aria-label="Stand sayısını azalt">−</button><p><strong data-fb-sayi>{s}</strong> stand<span data-fb-nfc>{s * 2} NFC</span></p><button type="button" data-fb-cok aria-label="Stand sayısını artır">+</button></div>
<input class="nx-kaydir" data-fb-kaydir type="range" min="0" max="{len(say) - 1}" step="1" value="0" aria-label="Stand sayısı"><p class="nx-olcek"><span>{s}</span><span>{say[-1]} stand</span></p><div hidden>{dugme}</div>
<details class="nx-hepsi"><summary>{len(say)} hazır kapasitenin tüm fiyatları</summary><div class="nx-tablo" tabindex="0" role="region" aria-label="Tüm Duo ve Trio fiyatları"><table><thead><tr><th scope="col">Stand</th><th scope="col">Duo</th><th scope="col">Duo yenileme</th><th scope="col">Trio</th><th scope="col">Trio yenileme</th></tr></thead><tbody>{tablo}</tbody></table></div></details></div>
<div class="nx-hesap-sag">{NX.tutar(pricing['year'], tl(ilk['price']), tl(ilk['renewal']), 'data-fb-tutar', 'data-fb-yenileme')}
<div class="nx-secenek" data-fb-menu-alan hidden><button type="button" data-fb-menu aria-pressed="false"><i>{NX._TIK}</i><span>Dijital menü ekle<small data-fb-menu-not>10 dilde menü ve web sitesi. Yıllık yenilemeye {tl(ek['trio_menu']['renewal'])} ekler.</small></span><b data-fb-menu-tutar>+{tl(ek['trio_menu']['price'])}</b></button></div>
{NX.dahil(f'<span data-fb-qr>{s * 2}</span> QR kod', 'Logo çizimi', 'İşletme paneli ve raporlar', 'İlk 12 ay')}<a class="nx-btn nx-btn-acik" data-fb-teklif href="{TEKLIF}&amp;paket=feedback-duo&amp;masa={s}">{s} stand Duo için teklif al</a></div></div></div></section>'''


def _akis():
    adim = [('Çalışanınız adisyonu standa takar', 'Hesap zaten masaya gidecek. Kâğıt, standın tutucu bölümüne yerleşir.'),
            ('Stand hesapla birlikte masaya gelir', 'Müşteri hesabına bakarken Google ve Instagram simgelerini de görür.'),
            ('Müşteri telefonunu yaklaştırır', 'Google yorum sayfanız ya da Instagram hesabınız açılır. İşletmenizi internette aratması gerekmez.'),
            ('Siz panelden izlersiniz', 'Hangi stand kaç kez okutuldu, Google mı Instagram mı açıldı, yeni yorum geldi mi; hepsi tek ekranda.')]
    return (f'<section class="nx-ne nx-akis" id="nasil-calisir"><div class="shell nx-ne-ic"><div><h2>Hesap masaya gelirken yorum ve takip de istenir.</h2><p>Çalışanınızın ayrıca rica etmesi gerekmez. Hesabı getirdiği stand, Google yorumunu ve Instagram takibini kendisi ister.</p></div>'
            f'<ol>{"".join(f"<li><h3>{a}</h3><p>{t}</p></li>" for a, t in adim)}</ol></div></section>')


# Başlangıç günü NFC sistemindeki "Etki başlangıcı" kaydıdır (27.12.2026'da okundu). Sayılar canlı güncellenir.
ORNEK_BASLANGIC, ORNEK_GUN = '16 Eylül 2026', date(2026, 9, 16)
AYLAR = 'Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split()


def _circolo():
    s = KZ.sayilar('circolo-kusadasi')
    if not s or not s['bas'] or s['fark'] <= 0:
        return ''
    kat = f"{s['simdi'] / s['bas']:.1f}".replace('.', ',').removesuffix(',0')
    b = date.today()  # yazılı gün ve tarih yedektir, main.js her açılışta bugüne göre yeniler
    return f'''<section class="nx-kazanc" data-kazanim-gun="{ORNEK_GUN}" id="ornek" data-kazanim="{KZ.anahtar('circolo-kusadasi')}" style="--oran:{s['bas'] / s['simdi']:.4f}"><div class="shell nx-kazanc-ic"><div><h2>Circolo Kuşadası’nın Google yorumu <span class="nx-tek"><span data-k="gun">{(b - ORNEK_GUN).days}</span> günde</span> <span class="nx-tek"><span data-k="kat">{kat}</span> katına</span> çıktı.</h2>
<p>{ORNEK_BASLANGIC}’da 5 adisyon tutuculu Duo stand ile başladı. O günden bugüne toplam yorum sayısı yüzde <span data-k="yuzde">{round(s['fark'] / s['bas'] * 100)}</span> arttı, standlar <span data-k="okutma">{KZ.tr(s['okutma'])}</span> kez okutuldu.</p><a class="nx-btn nx-btn-cizgi" href="{P}projeler/circolo-kusadasi/">Circolo projesini inceleyin</a></div>
<div class="nx-kazanc-grafik"><dl><div><dt>{ORNEK_BASLANGIC}</dt><dd><i></i><b data-k="bas">{KZ.tr(s['bas'])}</b></dd></div><div class="is-son"><dt>Bugün, <span data-k="bugun">{b.day} {AYLAR[b.month - 1]} {b.year}</span></dt><dd><i></i><b data-k="simdi">{KZ.tr(s['simdi'])}</b></dd></div></dl><p>İşletmenin toplam Google yorum sayısıdır, başka yollardan yazılan yorumlar da içindedir. Sayılar sistemden otomatik güncellenir.</p></div></div></section>'''


def feedback(pricing, items, medya, b):
    f, tl = NX.ozet(pricing), b['tl']
    ilk, uc, yil = f['duo'], f['trio'], f['yil']
    s = ilk['stands']
    nokta = [(RS._G, 'Google yorumu', 'Doğrudan açılır. İsterseniz önce kendi sorularınız gelir.'), (RS._IG, 'Sosyal ya da iletişim', 'Instagram, WhatsApp ya da seçtiğiniz hesap.'), (_MENU, 'Menü ya da bağlantı', 'Dijital menünüz, web siteniz ya da özel bir adres.')]
    dizi = lambda k: '<ol>' + ''.join(f'<li>{i}<div><b>{a}</b><span>{t}</span></div></li>' for i, a, t in nokta[:k]) + '</ol>'
    kars = f'''<section class="nx-ikili" id="duo-trio"><div class="shell"><div class="nx-bas"><h2>Duo iki, Trio üç temas noktası taşır.</h2><p>İkisi de adisyon tutucuyla birlikte gelir, raporları işletme panelinde görürsünüz. QR kodlar ve logo çizimi ikisinde de fiyatın içindedir.</p></div><div class="nx-ikili-izgara">
<article><h3>Duo</h3><p class="nx-ikili-alt">Stand başına 2 NFC ve 2 QR</p>{dizi(2)}<p class="nx-ikili-fiyat"><strong>{tl(ilk.get('price'))}</strong><span>{s} stand, {yil} fiyatı</span></p>{_btn('koyu', f'{TEKLIF}&amp;paket=feedback-duo&amp;masa={s}', 'Duo için teklif alın')}</article>
<article class="is-trio"><h3>Trio</h3><p class="nx-ikili-alt">Stand başına 3 NFC ve 3 QR</p>{dizi(3)}<p class="nx-ikili-fiyat"><strong>{tl(uc['price'])}</strong><span>{uc['stands']} stand, {yil} fiyatı</span></p>{_btn('acik', f'{TEKLIF}&amp;paket=feedback-trio&amp;masa={s}', 'Trio için teklif alın')}</article></div><p class="nx-ikili-not">Trio’ya dijital menü eklerseniz saatli indirim, çocuk için öneri ve misafirlerin ne sorduğunu gösteren panel ekranı da içinde gelir. <a href="../restoran/#dijital-menu">Menünün özelliklerini görün</a></p></div></section>'''
    soru = '''<section class="nx-ne nx-soru" id="degerlendirme"><div class="shell nx-ne-ic"><div><h2>İsterseniz müşteri önce size anlatır.</h2><p>Bu bir seçenektir. İsteyen işletmede Google yorumunun önüne bir değerlendirme ekranı ekleriz.</p></div><ul><li><h3>Soruları siz seçersiniz</h3><p>Servis, lezzet, temizlik ya da işletmeniz için önemli olan başka bir konu.</p></li><li><h3>Yanıtlar anında gelir</h3><p>Müşteri daha masadayken ne düşündüğünü görürsünüz.</p></li><li><h3>Sonra Google adımı açılır</h3><p>Ekranı istemezseniz müşteri doğrudan Google yorum sayfanıza gider.</p></li></ul></div></section>'''
    return '\n'.join([
        _giris('feedback', 'Premium Feedback', 'Adisyon tutucunuz Google yorumu da toplasın.', 'Premium Feedback Duo ve Trio, adisyon tutucu ile değerlendirme standını birleştirir. Hesap masaya gelir, müşteri telefonunu yaklaştırır, Google yorumunuz ya da Instagram hesabınız açılır.',
               _btn('acik', '#fiyat', 'Fiyatı görün') + _btn('cizgi', TEKLIF + '&amp;paket=feedback-duo', 'Teklif alın'), f'{s} standlık Duo paketi {tl(ilk["price"])}, QR ve logo çizimi dahil.', medya, 'feedback_duo', 'Adisyon tutuculu Premium Feedback Duo standı'),
        _akis(), _circolo(), _ornekler(items, b, 'feedback'), kars, soru, _feedback_hesap(pricing, tl), NM.panel('feedback'), NX.guvence('stand'),
        _son('Stand sayınızı yazın, Duo mu Trio mu birlikte seçelim.', 'Kafe, restoran, otel ya da adisyon veren başka bir işletme.', TEKLIF + '&amp;paket=feedback-duo', 'Premium Feedback için teklif alın', 'Merhaba BG Studio 3D, Premium Feedback Duo ve Trio hakkında bilgi almak istiyorum.')])


# ---------------------------------------------------------------- Hızlı Bağlantı
HEDEFLER = ['Instagram', 'Google', 'WhatsApp', 'Web sitesi', 'Facebook', 'TikTok', 'Menü ya da özel URL', 'IBAN ve ödeme bilgileri', 'diğer bağlantılar']


def _hizli_fiyat(pricing, tl):
    ne = [('QR kod', 'NFC’si olmayan telefonlar okutarak açar.', 'Her bağlantıya 1'),
          ('Bağlantı değişikliği', 'Panelden istersiniz, stand yeniden basılmaz.', 'Ücretsiz'),
          ('Yıllık yenileme', 'İlk 12 ay fiyatın içindedir.', '12 ay sonra')]
    tutar = ''.join(f'<p class="nx-toplam nx-toplam-ust"><span>{n} bağlantı<small>Yıllık yenileme: {tl(pricing["packages"][k]["renewal"])}</small></span><strong>{tl(pricing["packages"][k]["price"])}</strong></p>' for k, n in (('hizli_stand', 3), ('hizli_stand_4', 4)))
    return f'''<section class="nx-fiyat" id="fiyat"><div class="shell"><div class="nx-hesap nx-hesap-tek"><div class="nx-hesap-sol"><h2>QR, logo çizimi ve ilk 12 ay fiyatın içinde.</h2>
<dl class="nx-ekler">{''.join(f'<div><dt>{a}<small>{t}</small></dt><dd>{d}</dd></div>' for a, t, d in ne)}</dl></div>
<div class="nx-hesap-sag nx-hesap-iki">{tutar}
{NX.dahil('İşletmenize özel tasarlanan stand', 'Her bağlantıya dokunma noktası ve QR kod', 'Logo çizimi', 'Bağlantı değişikliği istediğiniz ve açılışları gördüğünüz panel')}<a class="nx-btn nx-btn-acik" href="{TEKLIF}&amp;paket=hizli-stand">Hızlı stand için teklif al</a></div></div></div></section>'''


# v3.3.165: 3 ve 4 bağlantılı hâlin görseli. Defne uydurma bir örnek işletmedir, QR'lar da örnektir; ikisi de sayfada yazar.
SECENEK = (
    ('uc', '3 bağlantı', 'Standart stand. Taban genişliği yaklaşık 16&nbsp;cm.', 'Beyaz Hızlı Bağlantı Standı: örnek Defne logosu, altında 3 QR kod, önünde Instagram, Google ve WhatsApp dokunma noktaları'),
    ('dort', '4 bağlantı', 'IBAN, menü ya da web siteniz için bir yer daha. Taban genişliği yaklaşık 21&nbsp;cm.', 'Siyah Hızlı Bağlantı Standı: örnek Defne logosu, altında 4 QR kod, önünde Google, Instagram, WhatsApp ve IBAN dokunma noktaları'),
)


def _secenek(pricing, tl):
    g = '../../assets/images/nfc/vitrin/hizli-stand-'
    kart = ''.join(f'<li><img src="{g}{k}.webp" srcset="{g}{k}-800.webp 800w, {g}{k}.webp 1500w" sizes="(max-width:900px) 92vw, 46vw" width="1500" height="1000" alt="{alt}" loading="lazy" decoding="async"><h3>{ad}</h3><p>{t}</p><p class="nx-secenek-fiyat"><strong>{tl(pricing["packages"][p]["price"])}</strong><span>Yıllık yenileme {tl(pricing["packages"][p]["renewal"])}</span></p></li>' for (k, ad, t, alt), p in zip(SECENEK, ('hizli_stand', 'hizli_stand_4')))
    return f'<section class="nx-secenek" id="secenek"><div class="shell"><div class="nx-bas"><h2>3 bağlantı mı, 4 bağlantı mı?</h2><p>Her bağlantının önünde dokunma noktası, üstünde kendi QR kodu olur. İkisinde de QR kodlar, logo çizimi ve ilk 12 ay fiyatın içindedir.</p></div><ul>{kart}</ul><p class="nx-secenek-not">Görsellerdeki Defne örnek bir işletmedir, QR kodlar da örnektir.</p></div></section>'


def hizli_soru(pricing, tl):
    a, c = pricing['packages']['hizli_stand'], pricing['packages']['hizli_stand_4']
    fiyat = f'3 bağlantılı stand {tl(a["price"])}, yıllık yenilemesi {tl(a["renewal"])}. 4 bağlantılı stand {tl(c["price"])}, yıllık yenilemesi {tl(c["renewal"])}. İkisinde de QR kodlar, logo çizimi ve ilk 12 ay fiyatın içindedir.'
    return [(q, x.replace('@HIZLI_FIYAT@', fiyat)) for q, x in C.QUICK_QA]


def hizli(pricing, items, medya, b, sema):
    tl, r, r4 = b['tl'], pricing['packages']['hizli_stand'], pricing['packages']['hizli_stand_4']
    hedef = f'''<section class="nx-hedef" id="baglantilar"><div class="shell"><h2>Standınıza koyabileceğiniz bağlantılar</h2><ul>{''.join(f'<li>{x}</li>' for x in HEDEFLER)}</ul><p>Standart stand 3 bağlantılıdır, isterseniz 4 bağlantılı yapılır. Instagram hesabınız ya da kampanya sayfanız değişirse panelden istersiniz, biz güncelleriz; stand yeniden basılmaz.</p></div></section>'''
    kim = f'''<section class="nx-ne nx-kim"><div class="shell nx-ne-ic"><div><h2>Bankoda, kasada, masada durur.</h2><p>Tek noktadan birkaç kanala yönlendirmek isteyen her işletmeye uyar. İşletmenize özel tasarlanıp 3D basılır, hazır pleksi üzerine etiket değildir.</p></div><ul>{''.join(f'<li><h3>{a}</h3><p>{t}</p></li>' for a, t in C.QUICK_FOR)}</ul></div></section>'''
    return '\n'.join([
        _giris('hizli', 'Hızlı Bağlantı', 'Instagram, Google ve WhatsApp tek standda.', 'Müşteri telefonunu yaklaştırır, istediği sayfanız tarayıcıda açılır. Web sitenizi ya da IBAN bilgilerinizi de ekleyebilirsiniz.',
               _btn('koyu', '#fiyat', 'Fiyatı görün') + _btn('cizgi', TEKLIF + '&amp;paket=hizli-stand', 'Teklif alın'), f'3 bağlantı {tl(r["price"])}, 4 bağlantı {tl(r4["price"])}. QR, logo çizimi ve ilk 12 ay dahil.', medya, 'quick_stand', 'Koala Petshop’un Hızlı Bağlantı Standı, güncel tasarım: üç NFC noktası ve üç QR kod aynı gövdede'),
        _secenek(pricing, tl), hedef, _hizli_fiyat(pricing, tl), kim, _ornekler(items, b, 'hizli', 'Sahada çalışan bir örnek.'), NX.guvence('stand'), _sss('Hızlı Bağlantı Standı hakkında', hizli_soru(pricing, tl)), sema,
        _son('Bağlantılarınızı yazın, standınızı hazırlayalım.', 'Kafe, petshop, kuaför, ofis ya da farklı bir işletme.', TEKLIF + '&amp;paket=hizli-stand', 'Hızlı stand için teklif alın', 'Merhaba BG Studio 3D, Hızlı Bağlantı Standı hakkında bilgi almak istiyorum.')])
