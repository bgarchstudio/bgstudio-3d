"""v3.3.160 — /nfc-qr/masa-erisim-karti/: Masa Erişim Kartı (4 model) ve Kasa Wi-Fi standı.

Fiyatlar nfc_fiyat.py ve panelden gelir. Görseller (assets/images/nfc/kart) LuckyLand kartının kendi
baskı modelinden render edildi; üstlerindeki QR'lar NX.KODLAR'daki, okutulunca bir yere gitmeyen örnek kodlardır. Hesabı assets/js/nfc-hub.js yapar (data-kart-*).
"""
import nfc_alt_v33153 as NA
import nfc_fiyat as NF
import nfc_v33152 as NX

P = NA.P
GORSEL = 'assets/images/nfc/kart/'
UYAR = {'qr-duo': 'İki hedef yeter diyene, en uygun fiyat.', 'qr-trio': 'Üç hedef isteyene.',
        'hybrid-duo': 'İki hedef dokunarak da açılsın isteyene.', 'hybrid-trio': 'Üç hedef dokunarak da açılsın isteyene.'}
ALT = {'qr-duo': 'QR Duo kart: Instagram ve Google yorumu için iki QR kod', 'qr-trio': 'QR Trio kart: Instagram, Google yorumu ve menü için üç QR kod',
       'hybrid-duo': 'Hybrid Duo karta yaklaştırılan telefon, kartta iki QR kod ve iki NFC işareti', 'hybrid-trio': 'Hybrid Trio karta yaklaştırılan telefon, kartta üç QR kod ve üç NFC işareti'}


def gorsel(model):
    return f'<div class="nx-km-foto"><img src="{P}{GORSEL}{model}.webp" alt="{ALT[model]}" width="720" height="540" loading="lazy" decoding="async"></div>'


def buyuk(ad, alt, prefix, en, boy, sizes, ilk=False):
    yol = f'{prefix}{GORSEL}{ad}'
    return (f'<img src="{yol}.webp" srcset="{yol}-800.webp 800w, {yol}.webp {en}w" sizes="{sizes}" alt="{alt}" width="{en}" height="{boy}" '
            + ('loading="eager" fetchpriority="high"' if ilk else 'loading="lazy" decoding="async"') + '>')


def icerik(model):
    _, qr, nfc, *_r = NF.KART_MODEL[model]
    return f'{qr} QR ve {nfc} NFC' if nfc else f'{qr} QR'


def _satirlar(pricing, model):
    return pricing[NF.kart_grubu(model)]


def _hikaye():
    """Kartın çıkışı: LuckyLand için yapılan tasarım çalışması. Kart orada UYGULANMADI; teslim, kullanım ya da sonuç anlatılmaz, tasarımı BG Studio yaptı."""
    foto = buyuk('masa-erisim-karti-sabitleme', 'Masadaki iki çift taraflı bant şeridinin üstüne yerleşen Masa Erişim Kartı', P, 1400, 1120, '(max-width:900px) 100vw, 50vw')
    return f'''<section class="nx-hk" id="hikayesi"><div class="shell nx-hk-ic"><div class="nx-hk-foto">{foto}</div><div class="nx-hk-yazi"><h2>Çocuklar masadan alamasın diye bir kart tasarladık.</h2>
<p>LuckyLand Kuşadası, içinde çocuk oyun alanı olan bir kafe. Çocuklar oynarken ebeveynler kahvesini içiyor. Onlar için çalışırken sorunu masada gördük: Stand olsa bir çocuk onu alıp başka yere bırakabilir, oyuncak sanıp yere atabilirdi.</p>
<p>Çözümümüz, tutup kaldıracak yeri olmayan 3 mm kalınlığında bir kart oldu. Çift taraflı bantla ya da yapıştırıcıyla masaya sabitlenir, QR kodlar yerinden oynamaz.</p>
<h3>Gerçek sorunlara gerçek çözümler üreten bir stüdyoyuz.</h3><p>Karttaki sallanan at, balonlar ve fincanlar kafenin oyun ve kahve temasından geliyor. Sizin kartınız da logonuza, renklerinize ve masanızdaki ihtiyaca göre tasarlanır.</p><p class="nx-hk-ek">Çocuklu masalar için bir ürünümüz daha var: <a href="{P}kurumsal/#telefon-tutucu-anahtarlik">logolu telefon tutucu anahtarlık</a>.</p></div></div></section>'''


def _modeller(pricing, tl):
    kart = ''
    for k, v in NF.KART_MODEL.items():
        r = NF.ilk(pricing, NF.kart_grubu(k))
        kart += (f'<li>{gorsel(k)}<h3>{v[0]}</h3><p class="nx-km-ic">Kartta {icerik(k)}</p><p>{UYAR[k]}</p>'
                 f'<p class="nx-km-fiyat"><strong>{tl(r["price"])}</strong><span>{r["cards"]} kart</span></p><a class="nx-km-sec" href="#{k}">Bu modeli seçin</a></li>')
    return f'''<section class="nx-km" id="modeller"><div class="shell"><div class="nx-bas"><h2>Dört model var, fark hedef sayısı ve NFC.</h2><p>Her karttaki hedef ayrı ayrı açılır. QR kodlar ve logo çizimi hepsinde fiyatın içindedir.</p></div><ul class="nx-km-izgara">{kart}</ul><p class="nx-km-not">Görsellerdeki kart, LuckyLand Kuşadası için hazırladığımız tasarım çalışmasıdır. Sizin kartınız kendi logonuza göre tasarlanır. QR kodlar örnektir.</p></div></section>'''


def _hesap(pricing, tl):
    ek, kod = pricing['extras'], next(iter(NF.KART_MODEL))
    say = sorted((int(n) for n in _satirlar(pricing, kod)))
    cift = lambda r: f'{int(r["price"])}|{int(r["renewal"] or 0)}'
    ilk = _satirlar(pricing, kod)[str(say[0])]
    model = ''.join(f'<button type="button" data-kart-model="{k}" data-qr="{v[1]}" data-nfc="{v[2]}" aria-pressed="{"true" if k == kod else "false"}">{v[0]}</button>' for k, v in NF.KART_MODEL.items())
    boy = ''.join(f'<button type="button" data-kart-adet="{n}" ' + ' '.join(f'data-{k}="{cift(_satirlar(pricing, k)[str(n)])}"' for k in NF.KART_MODEL) + f'>{n}</button>' for n in say)
    tablo = ''.join(f'<tr><th scope="row">{n} kart</th>' + ''.join(f'<td>{tl(_satirlar(pricing, k)[str(n)]["price"])}<small>Yenileme {tl(_satirlar(pricing, k)[str(n)]["renewal"])}</small></td>' for k in NF.KART_MODEL) + '</tr>' for n in say)
    menu, wifi = ek['card_menu'], ek['wifi_stand_card']

    def secenek(ad, yazi, alt, r):
        return f'<button type="button" data-kart-{ad}="{cift(r)}" aria-pressed="false"><i>{NX._TIK}</i><span>{yazi}<small>{alt}</small></span><b>+{tl(r["price"])}</b></button>'

    return f'''<section class="nx-fiyat" id="fiyat"><div class="shell"><div class="nx-hesap nx-hesap-tek" data-kart-hesap><div class="nx-hesap-sol"><h2>Kart fiyatınızı görün.</h2><p>Modeli seçin, kart sayısını kaydırın.</p>
<div class="nx-adet nx-model nx-model-kart" role="group" aria-label="Model"><div>{model}</div></div>
<div class="nx-adim"><button type="button" data-kart-az aria-label="Kart sayısını azalt">−</button><p><strong data-kart-sayi>{say[0]}</strong> kart<span data-kart-icerik>{say[0] * 2} QR</span></p><button type="button" data-kart-cok aria-label="Kart sayısını artır">+</button></div>
<input class="nx-kaydir" data-kart-kaydir type="range" min="0" max="{len(say) - 1}" step="1" value="0" aria-label="Kart sayısı"><p class="nx-olcek"><span>{say[0]}</span><span>{say[-1]} kart</span></p><div hidden>{boy}</div>
<details class="nx-hepsi"><summary>{len(say)} hazır adedin tüm fiyatları</summary><div class="nx-tablo nx-tablo-kart" tabindex="0" role="region" aria-label="Tüm kart fiyatları"><table><thead><tr><th scope="col">Adet</th>{''.join(f'<th scope="col">{v[0]}</th>' for v in NF.KART_MODEL.values())}</tr></thead><tbody>{tablo}</tbody></table></div></details></div>
<div class="nx-hesap-sag">{NX.tutar(pricing['year'], tl(ilk['price']), tl(ilk['renewal']), 'data-kart-tutar', 'data-kart-yenileme')}
<div class="nx-secenek">{secenek('menu', 'Dijital menü ekle', f'10 dilde menü ve web sitesi. Yıllık yenilemeye {tl(menu["renewal"])} ekler, kart sayısıyla değişmez.', menu)}{secenek('wifi', 'Kasa Wi-Fi standı ekle', 'Tek ödeme, yıllık ücreti yok.', wifi)}</div>
{NX.dahil(f'<span data-kart-kod>{say[0] * 2} QR kod</span>', 'Logo çizimi', 'İşletme paneli ve kart bazlı raporlar', 'İlk 12 ay')}<a class="nx-btn nx-btn-acik" data-kart-git href="{NX.WA}{NX.quote(f'Merhaba BG Studio 3D, {say[0]} adet {NF.KART_MODEL[kod][0]} Masa Erişim Kartı ({tl(ilk["price"])}) istiyorum.' + chr(10) + 'İşletmemin adı: ')}" target="_blank" rel="noopener">WhatsApp’tan isteyin</a></div></div></div></section>'''


def _ekler(pricing, tl):
    ek = pricing['extras']
    m, w, wk = ek['card_menu'], ek['wifi_stand'], ek['wifi_stand_card']
    return f'''<section class="nx-ikili nx-ikili-ek" id="ekler"><div class="shell"><div class="nx-bas"><h2>Yanına menü ya da Wi-Fi standı ekleyin.</h2></div><div class="nx-ikili-izgara">
<article><h3>Dijital menü</h3><p>Karttaki hedeflerden biri menünüzü 10 dilde açar. Web siteniz ve “Ne yesem?” asistanı da birlikte gelir; isterseniz misafir masadan garson çağırır, hesap ister. Saatli indirim, çocuk için öneri ve misafirlerin ne sorduğunu gösteren panel ekranı da içindedir.</p><p class="nx-ikili-fiyat"><strong>+{tl(m['price'])}</strong><span>Yıllık yenilemeye {tl(m['renewal'])} ekler, kart sayısıyla değişmez</span></p>{NA._btn('cizgi', '../restoran/#dijital-menu', 'Menünün özelliklerini görün')}</article>
<article id="kasa-wifi"><h3>Kasa Wi-Fi standı</h3><p>Kasada durur, QR kodu okutan misafir Wi-Fi’ye bağlanır; şifre sorulmaz. Restoran paketi alıyorsanız gerekmez, Wi-Fi bilgisi menünün içindedir.</p><p class="nx-ikili-fiyat"><strong>{tl(wk['price'])}</strong><span>Kartla birlikte. Tek başına {tl(w['price'])}. Tek ödeme, yıllık ücreti yok</span></p><a class="nx-btn nx-btn-cizgi" href="{NX.WA}{NX.quote('Merhaba BG Studio 3D, Kasa Wi-Fi standı hakkında bilgi almak istiyorum.')}" target="_blank" rel="noopener">WhatsApp’tan yazın</a></article></div></div></section>'''


def sss(pricing, tl):
    ek = [pricing['extras'][f"card_{k.replace('-', '_')}"] for k in NF.KART_MODEL]
    return [
        ('Kart mı, stand mı almalıyım?', 'Masada stand istemiyorsanız ya da çocuklu misafiriniz çoksa kart uyar; masaya sabitlendiği için alınıp götürülmez. Menünüz de açılsın isterseniz karta dijital menü eklenir. Masada stand dursun, menü de içinde olsun derseniz restoran paketi size göredir.'),
        ('Kart masaya nasıl sabitlenir?', 'Çift taraflı bantla ya da yapıştırıcıyla. Kart ince ve düz olduğu için küçük çocukların tutup kaldıracağı bir yeri yoktur.'),
        ('Kart bizim logomuza göre mi tasarlanır?', 'Evet. Renkler, çizimler ve yerleşim logonuza göre belirlenir; sayfadaki kart, LuckyLand Kuşadası için hazırladığımız tasarım çalışmasıdır. Logo çizimi fiyatın içindedir.'),
        ('QR model ile Hybrid modelin farkı nedir?', 'QR modelde misafir kodu kamerayla okutur. Hybrid modelde QR kodun yanında NFC de vardır; NFC’si olan telefon dokunarak da açar.'),
        ('Karttaki bağlantı sonradan değişir mi?', 'Evet. Değişikliği panelden istersiniz, biz yaparız. Sınırsız ve ücretsizdir, kart yeniden basılmaz.'),
        ('Yıllık yenileme ne zaman başlar?', 'İlk 12 ay fiyatın içindedir. Sonraki her yıl, paketinizin o yılki listede yazan yenileme tutarı ödenir.'),
        ('Sonradan kart eklersem?', f'En çok 4 tekli kart eklenir. Modele göre biri {tl(min(r["price"] for r in ek))} ile {tl(max(r["price"] for r in ek))} arasındadır, her biri yıllık yenilemeye {tl(ek[0]["renewal"])} ekler. 5 ve üzeri artışta iki paketin farkını ödeyip üst pakete geçersiniz.'),
    ]


def sayfa(pricing, b, sema=''):
    tl = b['tl']
    r = NF.ilk(pricing, NF.kart_grubu('qr-duo'))
    ne = [('Masada yer kaplamaz', 'Kart masaya sabitlenir. İşletmenize özel tasarlanır, logonuz üzerinde olur.'),
          ('Her hedef ayrı açılır', 'Instagram, Google yorumu, WhatsApp, menü ya da seçtiğiniz başka bir bağlantı.'),
          ('Hangi kart okutuldu, görürsünüz', 'İşletme panelinde her kartın kaç kez okutulduğu ayrı ayrı durur.')]
    return '\n'.join([
        f'''<section class="nx-alt nx-alt-kart"><div class="nx-alt-yazi"><nav class="nx-yol" aria-label="Sayfa yolu"><a href="../">NFC + QR</a><span aria-hidden="true">/</span><b>Masa Erişim Kartı</b></nav><h1>Masanızda yer kaplamayan QR ve NFC kartı.</h1><p class="nx-alt-lead">Misafir karttaki kodu okutur ya da telefonunu yaklaştırır; Google yorumunuz, Instagram sayfanız, WhatsApp’ınız ya da menünüz açılır.</p><div class="hero-actions">{NA._btn('acik', '#fiyat', 'Kartınızı seçin')}{NA._btn('cizgi', '#modeller', 'Modelleri görün')}</div><p class="nx-alt-fiyat">{r['cards']} QR Duo kart {tl(r['price'])}, QR ve logo çizimi dahil.</p></div><div class="nx-alt-foto">{buyuk('masa-erisim-karti', 'LuckyLand Kuşadası için tasarladığımız Masa Erişim Kartı: Instagram, Google yorumu ve menü için üç QR kod', P, 1520, 1314, '(max-width:900px) 100vw, 52vw', True)}</div></section>''',
        f'''<section class="nx-ne" id="nasil-calisir"><div class="shell nx-ne-ic"><div><h2>Masada stand istemeyen işletme için.</h2><p>Masası küçük olan, standın yer değiştirmesini istemeyen ya da çocuklu misafiri çok olan kafe ve restoranlara uyar.</p></div><ul>{''.join(f'<li><h3>{a}</h3><p>{t}</p></li>' for a, t in ne)}</ul></div></section>''',
        _hikaye(), _modeller(pricing, tl), _hesap(pricing, tl), _ekler(pricing, tl), NX.guvence('kart'), NA._sss('Masa Erişim Kartı hakkında', sss(pricing, tl)), sema,
        NA._son('Modeli ve kart sayısını seçin, fiyatınızı hemen görün.', 'Kafe, restoran, otel ya da farklı bir işletme.', '#fiyat', 'Kartınızı seçin', 'Merhaba BG Studio 3D, Masa Erişim Kartı hakkında bilgi almak istiyorum.')])
