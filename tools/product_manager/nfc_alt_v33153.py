"""v3.3.153 — NFC alt sayfaları: /nfc-qr/restoran/, /nfc-qr/feedback/, /nfc-qr/hizli-baglanti/.

Ana NFC sayfasının (nfc_v33152) parçalarını kullanır. Fiyatlar panelden, işletmeler kayıtlardan gelir; burada fiyat yazılmaz.
Stand şeması, standın arka yüzü ve panelin ekran görüntüsü bilerek gösterilmez (rakiplere yol göstermemek için).
data-* adları main.js ve nfc-hub.js içindeki hesapların kancalarıdır, değiştirilmez.
"""
import json
from datetime import date

import content_v3396 as C
import nfc_menu_v33154 as NM
import nfc_v33152 as NX
import kazanim_v33137 as KZ
import review_stand_v33118 as RS
import kur_v33194 as KUR

P = '../../'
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
        ('Menü ya da Google yorumu yerine başka bir bağlantı koyabilir miyim?', 'Evet, üç bağlantıyı da siz seçersiniz. Menü, Google yorumu ve Instagram hazır gelen öneridir, hiçbiri zorunlu değildir. Örneğin Tripadvisor, menü ve IBAN yan yana durabilir. Seçim fiyatı değiştirmez.'),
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


# v3.3.191 Örnek web sitesi: dizüstü ve telefon ekranı. Defne uydurma örnek işletmedir; yorum, puan ve fiyat yazılmaz.
W = '../../assets/images/nfc/web/'
_ik = lambda d: f'<svg viewBox="0 0 24 24"><path d="{d}"/></svg>'
_DEFNE = '<svg class="ws-dal" viewBox="0 0 24 24"><path d="M12 21V8M12 13c-4 0-6-2-6.500-5.500C9 7.500 12 9.500 12 13zM12 10c4 0 6-2 6.500-5.500C15 4.500 12 6.500 12 10zM12 18c4 0 6-2 6.500-5.500C15 12.500 12 14.500 12 18z"/></svg>'
_HARITA = '<svg class="ws-harita" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice"><path fill="#e8ebe6" d="M0 0h320v180H0z"/><path fill="#c9dbe4" d="M0 128c70-22 120 8 190-6s90-24 130-14v72H0z"/><path fill="#d3dfcd" d="M0 0h84v52H0zM236 18h84v48h-84z"/><path d="M-5 84 130 72l200 18M108-5l22 130M222-5l-16 128" fill="none" stroke="#fff" stroke-width="9"/><path d="M165 100c-15-17-22-27-22-37a22 22 0 0 1 44 0c0 10-7 20-22 37z" fill="#2c5443"/><circle cx="165" cy="63" r="8" fill="#fff"/></svg>'
_SAAT = '<p><i>Pazartesi–Perşembe</i><b>09.00–23.00</b></p><p><i>Cuma–Pazar</i><b>09.00–00.00</b></p>'


def _web_ekran():
    y = lambda ad, m: f'<li><img src="{NM.G}{ad}-160.webp" width="160" height="160" alt="" loading="lazy" decoding="async"><b>{m}</b></li>'
    kapak = lambda boy, w, h: f'<img src="{W}kapak{boy}.webp" width="{w}" height="{h}" alt="" loading="lazy" decoding="async">'
    galeri = ''.join(f'<img src="{W}{ad}.webp" width="640" height="480" alt="" loading="lazy" decoding="async">' for ad in ('kahvalti', 'masa'))
    genis = (f'<div class="ws-ust"><b>{_DEFNE}Defne</b><span>Menü</span><span>Galeri</span><span>Konum</span><em>Rezervasyon</em></div>'
             f'<div class="ws-kapak">{kapak("", 1344, 768)}<div><b>Defne Kahve &amp; Mutfak</b><p><u></u>Şu an açık, kapanış 23.00</p><p class="ws-dugme"><em>Menüyü gör</em><em class="is-acik">Yol tarifi</em></p></div></div>'
             f'<div class="ws-bolum"><b>Menüden</b><ul>{y("levrek", "Levrek ızgara")}{y("kofte", "Izgara köfte")}{y("salata", "Çoban salata")}{y("sutlac", "Fırın sütlaç")}</ul></div>'
             f'<div class="ws-bolum ws-galeri"><b>Galeri</b><div>{galeri}</div></div>'
             f'<div class="ws-bolum ws-son"><div>{_HARITA}</div><div class="ws-saat"><b>Çalışma saatleri</b>{_SAAT}<p class="ws-dugme"><em>Google yorumları</em></p></div></div>')
    ikon = [('Ara', 'M6 3h3l2 5-2.500 1.500a12 12 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z'),
            ('WhatsApp', 'M4 20l1.200-4A8 8 0 1 1 8 18.800zM9 9c0 3.500 2.500 6 6 6'),
            ('Konum', 'M12 21c-5-6-7-9-7-12a7 7 0 0 1 14 0c0 3-2 6-7 12zM12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z'),
            ('Menü', 'M7 3v7a2.500 2.500 0 0 0 5 0V3M9.500 3v18M17 21v-7h-2.500V7c0-2.500 1.200-4 2.500-4z')]
    dar = (f'<div class="ws-kapak">{kapak("-dar", 640, 720)}<div>{_DEFNE}<b>Defne Kahve &amp; Mutfak</b><p><u></u>Şu an açık, kapanış 23.00</p></div></div>'
           f'<ul class="ws-ikon">{"".join(f"<li>{_ik(p)}<span>{a}</span></li>" for a, p in ikon)}</ul>'
           '<div class="ws-bolum ws-form"><b>Masa ayırtın</b><p><i>Tarih</i><b>Cuma</b></p><p><i>Saat</i><b>20.00</b></p><p><i>Kişi</i><b>4</b></p><p class="ws-dugme"><em>WhatsApp’tan gönder</em></p></div>'
           f'<div class="ws-bolum ws-saat"><b>Çalışma saatleri</b>{_SAAT}</div><div class="ws-bolum">{_HARITA}</div>')
    return (f'<div class="ws-sahne" aria-hidden="true"><div class="ws-cihazlar"><div class="ws-pc"><div class="ws-ekran"><div class="ws-sayfa">{genis}</div></div></div>'
            f'<div class="ws-tel"><div class="ws-ekran"><div class="ws-sayfa">{dar}</div></div></div></div></div>')


def _web_sitesi():
    madde = [('Google işletme sayfanıza eklersiniz', 'Sizi haritada bulan kişi web sitesi düğmesine basınca sayfanız açılır.'),
             ('Instagram biyografinize koyarsınız', 'Aynı bağlantı WhatsApp, Facebook ve TikTok’ta da kullanılır. Adresi hiç değişmez.'),
             ('Nereden geldiklerini görürsünüz', 'Panel; web sitesi ve menü açılışlarını Instagram, Google, WhatsApp, Facebook ve doğrudan bağlantı diye ayırır. Masadaki NFC ve QR okutmaları ayrı sayılır.')]
    return (f'<section class="nx-ne nx-ws" id="web-sitesi"><div class="shell nx-ne-ic"><div><h2>Pakete web siteniz de dahil.</h2><p>Telefon, WhatsApp, rezervasyon, konum, galeri, Google yorumları ve çalışma saatleri tek sayfada durur. Sayfa Google aramalarına açıktır.</p>'
            f'<p>İsterseniz web sitesinde menüyü ya da fiyatları gizlersiniz; masadan açılan menü değişmez.</p><p class="ws-not">Ekranlar temsilidir; Defne örnek bir işletmedir.</p></div>{_web_ekran()}<ul>{"".join(f"<li><h3>{a}</h3><p>{t}</p></li>" for a, t in madde)}</ul></div></section>')


def rest_sorular(pricing, tl):
    """Sayfadaki sorular; arama motoruna giden FAQPage verisi de buradan üretilir."""
    return _rest_sss(NX.ozet(pricing), tl)


def _rest_hesap(f, tl):
    """10-120 masa tek kaydırıcıda; üç paket kısa yoldur. Davranış nfc-hub.js data-rest-hesap, adres #masa-25 biçiminde seçili açar."""
    p = [[m, int(f['packages'][k]['price']), int(f['packages'][k]['renewal']), ad] for k, ad, m, _ in NX.PAKET]
    say = p + [[m, int(f['ozel'][str(m)]['price']), int(f['ozel'][str(m)]['renewal']), ''] for m in NX.KAPASITE]
    m, fiyat, yenileme, ad = say[0]
    kisa = ''.join(f'<button type="button" data-rest-paket="{i}" aria-pressed="{"false" if i else "true"}">{x[3]}<span>{x[0]} masa</span></button>' for i, x in enumerate(p))
    tablo = ''.join(f'<tr><th scope="row">{x[0]} masa</th><td>{x[0] * 3} NFC ve {x[0] * 3} QR</td><td>{tl(x[1])}</td><td>{tl(x[2])}</td></tr>' for x in say)
    return f'''<div class="nx-hesap nx-hesap-tek" data-rest-hesap data-adet='{json.dumps(say, ensure_ascii=False, separators=(",", ":"))}'><span class="kur-capa" id="kapasite"></span><div class="nx-hesap-sol"><h2>Masa sayınızı seçin, fiyatını görün.</h2><p>Bütün paketlerde özellikler aynıdır, yalnız masa sayısı değişir.</p>
<div class="nx-adet nx-model nx-model-paket" role="group" aria-label="Paket"><div>{kisa}</div></div>
<div class="nx-adim"><button type="button" data-rest-az aria-label="Masa sayısını azalt">−</button><p><strong data-rest-sayi>{m}</strong> masa<span data-rest-nokta>{m * 3} NFC ve {m * 3} QR</span></p><button type="button" data-rest-cok aria-label="Masa sayısını artır">+</button></div>
<input class="nx-kaydir" data-rest-kaydir type="range" min="0" max="{len(say) - 1}" step="1" value="0" autocomplete="off" aria-label="Masa sayısı"><p class="nx-olcek"><span>{m}</span><span>{say[-1][0]} masa</span></p>
<div class="nx-bag"><h3>Standda hangi üç bağlantı olsun?</h3><p>Üçü de değişir, fiyat değişmez.</p>{KUR._bagla(KUR.ILK_MASA)}</div>
<details class="nx-hepsi"><summary>Bütün masa sayılarının fiyatı</summary><div class="nx-tablo" tabindex="0" role="region" aria-label="Tüm fiyatlar"><table><thead><tr><th scope="col">Masa</th><th scope="col">Dokunma noktası</th><th scope="col">{f['yil']} fiyatı</th><th scope="col">Yıllık yenileme</th></tr></thead><tbody>{tablo}</tbody></table></div></details></div>
<div class="nx-hesap-sag">{NX.tutar(f['yil'], tl(fiyat), tl(yenileme), 'data-rest-tutar', 'data-rest-yenileme')}
{NX.dahil(f'<span data-rest-stand>{m} özel stand, masa başına 3 NFC ve 3 QR</span>', '10 dilde dijital menü ve web sitesi', 'Logo çizimi ve kurulum', 'İşletme paneli ve raporlar', 'İlk 12 ay')}<a class="nx-btn nx-btn-acik" data-rest-git href="{NX.rest_ileti(m, tl(fiyat), ad, KUR.sirali(KUR.ILK_MASA))}" target="_blank" rel="noopener">WhatsApp’tan isteyin</a></div></div>'''


def restoran(pricing, items, medya, b):
    f, tl = NX.ozet(pricing), b['tl']
    is_ = [('Menünüzü açar', 'Dijital Menü telefonda web sitesi gibi açılır. Uygulama indirmek gerekmez.'),
           ('Google yorumu toplar', 'Google yorum sayfanızı açar. İsterseniz öncesine bir değerlendirme ekranı ekleriz: soruları siz seçersiniz, yanıtları anlık görürsünüz.'),
           ('Başka bir bağlantı da olur', 'Menü ve Google yorumu zorunlu değildir. Örneğin Tripadvisor, menü ve IBAN seçebilirsiniz. Bağlantı sonradan ücretsiz değişir, stand yeniden basılmaz.')]
    ne = f'''<section class="nx-ne" id="nasil-calisir"><div class="shell nx-ne-ic"><div><h2>Masadaki standda üç bağlantı, üçünü de siz seçersiniz.</h2><p id="stand">Stand işletmenize özel tasarlanıp 3D basılır; logonuz, renginiz ve masa numaranız ona göre hazırlanır.</p><p>Her NFC noktasının yanında QR kodu da vardır; NFC’si olmayan telefon aynı yere kamerayla ulaşır.</p></div><ul>{''.join(f'<li><h3>{a}</h3><p>{t}</p></li>' for a, t in is_)}</ul></div></section>'''
    paket = NX._paketler(f, tl, P, _rest_hesap(f, tl)).replace('id="paket-karsilastirma"', 'id="paketler"')
    return '\n'.join([
        _giris('restoran', 'Restoran Sistemleri', 'Restoranınız için NFC ve QR menü tek standda.', 'Misafir telefonunu masadaki standa yaklaştırır, menünüz açılır. Değerlendirme, raporlar ve bağlantılar aynı sistemde toplanır.',
               _btn('acik', '#paketler', 'Paketinizi seçin') + _btn('cizgi', '#dijital-menu', 'Menüyü görün'),
               f'10 masalık paket {tl(f["packages"]["baslangic"].get("price"))}, QR ve dijital menü dahil. 120 masaya kadar ölçeklenir.', medya, 'restaurant_packages', 'Restoran için basılmış masa numaralı NFC + QR standlar'),
        ne, NM.dijital_menu(), NM.menu_yonetimi(), _web_sitesi(), paket, NX.guvence('menu'), NM.panel('restoran'), _ornekler(items, b, 'restoran', 'Restoranlarda çalışan örnekler.'), _sss('Restoran sistemi hakkında', _rest_sss(f, tl)),
        _son('Masa sayınızı seçin, fiyatınızı hemen görün.', '10 masadan 120 masaya kadar aynı sistem kurulur.', '#paketler', 'Paketinizi seçin', 'Merhaba BG Studio 3D, restoranım için NFC + QR menü sistemi hakkında bilgi almak istiyorum.')])


# ---------------------------------------------------------------- Premium Feedback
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
    ilk = f['duo']; s = ilk['stands']
    soru = '''<section class="nx-ne nx-soru" id="degerlendirme"><div class="shell nx-ne-ic"><div><h2>İsterseniz müşteri önce size anlatır.</h2><p>Bu bir seçenektir. İsteyen işletmede Google yorumunun önüne bir değerlendirme ekranı ekleriz.</p></div><ul><li><h3>Soruları siz seçersiniz</h3><p>Servis, lezzet, temizlik ya da işletmeniz için önemli olan başka bir konu.</p></li><li><h3>Yanıtlar anında gelir</h3><p>Müşteri daha masadayken ne düşündüğünü görürsünüz.</p></li><li><h3>Sonra Google adımı açılır</h3><p>Ekranı istemezseniz müşteri doğrudan Google yorum sayfanıza gider.</p></li></ul></div></section>'''
    return '\n'.join([
        _giris('feedback', 'Premium Feedback', 'Adisyon tutucunuz Google yorumu da toplasın.', 'Premium Feedback Duo ve Trio, adisyon tutucu ile değerlendirme standını birleştirir. Hesap masaya gelir, müşteri telefonunu yaklaştırır, Google yorumunuz ya da Instagram hesabınız açılır.',
               _btn('acik', '#fiyat', 'Standınızı kurun') + _btn('cizgi', '#saha', 'Örnekleri görün'), f'{s} standlık Duo paketi {tl(ilk["price"])}, QR ve logo çizimi dahil.', medya, 'feedback_duo', 'Adisyon tutuculu Premium Feedback Duo standı'),
        _akis(), _circolo(), _ornekler(items, b, 'feedback'), KUR.feedback(pricing, tl), soru, NM.panel('feedback'), NX.guvence('stand'),
        _son('Duo mu, Trio mu? Standınızı kurup görün.', 'Bağlantılarınızı ve stand sayınızı seçin, fiyatı hemen çıksın.', '#fiyat', 'Standınızı kurun', 'Merhaba BG Studio 3D, Premium Feedback Duo ve Trio hakkında bilgi almak istiyorum.')])


# ---------------------------------------------------------------- Hızlı Bağlantı


def _hizli_fiyat(pricing, tl):
    ne = [('QR kod', 'NFC’si olmayan telefonlar okutarak açar.', 'Her bağlantıya 1'),
          ('Bağlantı değişikliği', 'Panelden istersiniz, stand yeniden basılmaz.', 'Ücretsiz'),
          ('Yıllık yenileme', 'İlk 12 ay fiyatın içindedir.', '12 ay sonra')]
    tutar = ''.join(f'<p class="nx-toplam nx-toplam-ust"><span>{n} bağlantı<small>Yıllık yenileme: {tl(pricing["packages"][k]["renewal"])}</small></span><strong>{tl(pricing["packages"][k]["price"])}</strong></p>' for k, n in (('hizli_stand', 3), ('hizli_stand_4', 4)))
    return f'''<section class="nx-fiyat" id="fiyat"><div class="shell"><div class="nx-hesap nx-hesap-tek"><div class="nx-hesap-sol"><h2>QR, logo çizimi ve ilk 12 ay fiyatın içinde.</h2>
<dl class="nx-ekler">{''.join(f'<div><dt>{a}<small>{t}</small></dt><dd>{d}</dd></div>' for a, t, d in ne)}</dl></div>
<div class="nx-hesap-sag nx-hesap-iki">{tutar}
{NX.dahil('İşletmenize özel tasarlanan stand', 'Her bağlantıya dokunma noktası ve QR kod', 'Logo çizimi', 'Bağlantı değişikliği istediğiniz ve açılışları gördüğünüz panel')}<a class="nx-btn nx-btn-acik" href="#baglantilar">Bağlantılarınızı seçin</a></div></div></div></section>'''


# v3.3.192: 3 ve 4 bağlantılı hâl, Koala Petshop'un standıyla (kullanıcı isteği). 4 bağlantılısı örnek görünümdür, QR'lar da örnektir; ikisi de sayfada yazar.
SECENEK = (
    ('uc', '3 bağlantı', 'Standart stand. Taban genişliği yaklaşık 16&nbsp;cm.', 'Koala Petshop logolu beyaz Hızlı Bağlantı Standı: altında 3 QR kod, önünde pembe Instagram, Google ve WhatsApp dokunma noktaları'),
    ('dort', '4 bağlantı', 'IBAN ya da web siteniz için bir yer daha. Taban genişliği yaklaşık 21&nbsp;cm.', 'Aynı tasarımın 4 bağlantılı hâli: altında 4 QR kod, önünde Instagram, Google, WhatsApp ve IBAN dokunma noktaları'),
)


def _secenek(pricing, tl):
    g = '../../assets/images/nfc/vitrin/hizli-stand-'
    kart = ''.join(f'<li><img src="{g}{k}.webp" srcset="{g}{k}-800.webp 800w, {g}{k}.webp 1500w" sizes="(max-width:900px) 92vw, 46vw" width="1500" height="1000" alt="{alt}" loading="lazy" decoding="async"><h3>{ad}</h3><p>{t}</p><p class="nx-secenek-fiyat"><strong>{tl(pricing["packages"][p]["price"])}</strong><span>Yıllık yenileme {tl(pricing["packages"][p]["renewal"])}</span></p></li>' for (k, ad, t, alt), p in zip(SECENEK, ('hizli_stand', 'hizli_stand_4')))
    return f'<section class="nx-secenek" id="secenek"><div class="shell"><div class="nx-bas"><h2>3 bağlantı mı, 4 bağlantı mı?</h2><p>Her bağlantının önünde dokunma noktası, üstünde kendi QR kodu olur. İkisinde de QR kodlar, logo çizimi ve ilk 12 ay fiyatın içindedir.</p></div><ul>{kart}</ul><p class="nx-secenek-not">Koala Petshop’un standı 3 bağlantılıdır; 4 bağlantılı hâli aynı tasarımla hazırlanmış örnek görünümdür. QR kodlar da örnektir.</p></div></section>'


def hizli_soru(pricing, tl):
    a, c = pricing['packages']['hizli_stand'], pricing['packages']['hizli_stand_4']
    fiyat = f'3 bağlantılı stand {tl(a["price"])}, yıllık yenilemesi {tl(a["renewal"])}. 4 bağlantılı stand {tl(c["price"])}, yıllık yenilemesi {tl(c["renewal"])}. İkisinde de QR kodlar, logo çizimi ve ilk 12 ay fiyatın içindedir.'
    return [(q, x.replace('@HIZLI_FIYAT@', fiyat)) for q, x in C.QUICK_QA]


def hizli(pricing, items, medya, b, sema):
    tl, r, r4 = b['tl'], pricing['packages']['hizli_stand'], pricing['packages']['hizli_stand_4']
    hedef = KUR.hizli(pricing, tl)
    kim = f'''<section class="nx-ne nx-kim"><div class="shell nx-ne-ic"><div><h2>Bankoda, kasada, masada durur.</h2><p>Tek noktadan birkaç kanala yönlendirmek isteyen her işletmeye uyar. İşletmenize özel tasarlanıp 3D basılır, hazır pleksi üzerine etiket değildir.</p></div><ul>{''.join(f'<li><h3>{a}</h3><p>{t}</p></li>' for a, t in C.QUICK_FOR)}</ul></div></section>'''
    return '\n'.join([
        _giris('hizli', 'Hızlı Bağlantı', 'Instagram, Google ve WhatsApp tek standda.', 'Müşteri telefonunu yaklaştırır, istediği sayfanız tarayıcıda açılır. Web sitenizi ya da IBAN bilgilerinizi de ekleyebilirsiniz.',
               _btn('koyu', '#baglantilar', 'Standınızı kurun') + _btn('cizgi', '#fiyat', 'Fiyatı görün'), f'3 bağlantı {tl(r["price"])}, 4 bağlantı {tl(r4["price"])}. QR, logo çizimi ve ilk 12 ay dahil.', medya, 'quick_stand', 'Koala Petshop’un Hızlı Bağlantı Standı, güncel tasarım: üç NFC noktası ve üç QR kod aynı gövdede'),
        _secenek(pricing, tl), hedef, _hizli_fiyat(pricing, tl), kim, _ornekler(items, b, 'hizli', 'Sahada çalışan bir örnek.'), NX.guvence('stand'), _sss('Hızlı Bağlantı Standı hakkında', hizli_soru(pricing, tl)), sema,
        _son('Bağlantılarınızı seçin, standınızı hazırlayalım.', 'Kafe, petshop, kuaför, ofis ya da farklı bir işletme.', '#baglantilar', 'Bağlantılarınızı seçin', 'Merhaba BG Studio 3D, Hızlı Bağlantı Standı hakkında bilgi almak istiyorum.')])
