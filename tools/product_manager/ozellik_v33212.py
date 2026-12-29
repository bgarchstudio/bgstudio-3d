"""v3.3.212: restoran paketinin bütün özellikleri tek bölümde. Aynı bilgi sayfanın başka yerinde liste olarak yinelenmez.

Her satır sonucu anlatır, nasıl yapıldığını anlatmaz. Baskı öncesi düzeltme, değişim ve destek NX.guvence bölümündedir.
"""

GRUP = [
    ('misafir', 'Misafirin telefonunda', 'Masadaki standa dokunan misafir bunları kullanır.', ('#dijital-menu', 'Örnek ekranları görün'), [
        ('10 dilde menü', 'Türkçe, İngilizce ve 8 dil. Yaklaşık döviz karşılığı da gösterilebilir.'),
        ('İçindekiler ve alerjen', 'Her üründe görsel, 14 alerjen ve yaklaşık kalori.'),
        ('Alerjen filtresi', 'Misafir kendisine dokunanı seçer, o ürünler gizlenir.'),
        ('“Ne yesem?” asistanı', 'Canının istediğine, bütçesine ve alerjisine göre menünüzden önerir.'),
        ('Çocuklu aileye öneri', 'Çocuk için sade bir tabak, büyükler için ayrı yemekler seçer.'),
        ('Yanında iyi gidenler', 'Seçtiğiniz eşlikçiler ve şefin önerileri öne çıkar.'),
        ('Garson çağır, hesap iste', 'Talep masa adıyla telefonunuza düşer. İsterseniz açılır.'),
        ('Garsona göster', 'Seçtiklerini, adedini ve notunu tek ekranda uzatır.'),
        ('Favoriler', 'Beğendiğini işaretler; siz en çok beğenilenleri görürsünüz.'),
        ('Rezervasyon ve yol tarifi', 'WhatsApp’tan masa ayırtır, konumunuzu açar.'),
        ('Misafir Wi-Fi', 'Ağ adını ve şifreyi garsona sormadan alır.'),
        ('İşletmenizin renkleri', 'Koyu ya da açık görünümü siz seçersiniz.')]),
    ('menu-yonetimi', 'Menünüzü yönetirken', 'İstediğiniz kadar değiştirirsiniz. Standa ve QR koda dokunmazsınız.', None, [
        ('Ürün, fiyat ve sıra', 'Ürün ekler, fiyatı değiştirir, sırayı sürüklersiniz.'),
        ('“Tükendi” işareti', 'Biten ürünü işaretler ya da menüden gizlersiniz.'),
        ('Toplu fiyat değişimi', 'Bütün menüye ya da bir kategoriye yüzdeyle. Yeni fiyatları önce görürsünüz.'),
        ('Günün fiyatı', 'Balık gibi her gün değişen ürünlerin o günkü fiyatını yazarsınız.'),
        ('Saatli indirim', 'Günü, saati ve oranı seçersiniz; kendisi başlar, kendisi biter.'),
        ('Kampanya ve etkinlik', 'Gününde menüde görünür, bitince kendiliğinden kalkar.'),
        ('Önce taslak, sonra yayın', 'Siz yayınlamadan misafir değişikliği görmez.'),
        ('Eskisine dönüş', 'Son 5 yayından istediğinize tek dokunuşla dönersiniz.'),
        ('Eksik uyarısı', 'Eksik görseli, çeviriyi, alerjeni ve fiyatı panel gösterir.')]),
    ('rapor', 'Raporlarda ve yorumlarda', 'Okutmaları, ziyaretleri ve Google yorumlarınızı tek panelden izlersiniz.', ('#yazilim', 'Örnek raporları görün'), [
        ('Masa masa kullanım', 'Hangi masa kaç kez okuttu, neyi açtı.'),
        ('En yoğun saatler', 'Personeli ve servisi buna göre planlarsınız.'),
        ('En çok bakılan ürünler', 'Neyi öne çıkaracağınızı sayılara bakarak seçersiniz.'),
        ('Misafirlerin soruları', 'Asistana en çok ne sorulduğunu konu konu görürsünüz.'),
        ('Ziyaretin kaynağı', 'Web sitenize Instagram’dan mı, Google’dan mı gelindiği.'),
        ('Google yorum takibi', 'Puanınız ve yorum sayınız izlenir, yeni yorumda haber gelir.'),
        ('Değerlendirme ekranı', 'İsterseniz Google’dan önce kendi sorularınızı sorarsınız. Düşük puanda uyarı gelir.'),
        ('Haftalık rapor ve Öneri Merkezi', 'Haftanın özeti ve ne yapabileceğinize dair kısa öneriler.'),
        ('Telefona kurulan panel', 'Uygulama gibi açılır, anlık bildirim gönderir.')]),
    ('hizmet', 'Stand, web sitesi ve hizmet', 'Bizim hazırlayıp teslim ettiklerimiz.', ('#web-sitesi', 'Web sitesini görün'), [
        ('Her masaya özel stand', 'Üzerinde 3 NFC ve 3 QR; logonuz, renginiz ve masa numaranızla.'),
        ('Logo çizimi', 'Standda, menüde ve web sitenizde aynı logo kullanılır.'),
        ('Web siteniz', 'Galeri, konum, çalışma saatleri ve rezervasyon tek adreste. Bağlantısı değişmez.'),
        ('Bağlantı değişikliği', 'Sınırsız ve ücretsiz. Stand yeniden basılmaz.'),
        ('Yılda 2 menü düzenlemesi', 'Kendiniz uğraşmak istemezseniz biz yaparız.'),
        ('İlk 12 ay', 'Yıllık yenileme ancak bu süreden sonra başlar.')]),
]


def bolum(ek, tl):
    """ek: fiyat dosyasındaki restaurant_stand. Telefonda ilk grup açık gelir, ötekiler dokununca açılır (nfc-hub.js data-oz)."""
    kutu = ''
    for kimlik, ad, alt, bag, madde in GRUP:
        git = f'<a class="y-bag" href="{bag[0]}">{bag[1]}</a>' if bag else ''
        kutu += (f'<details class="oz-g" id="{kimlik}" open><summary><h3>{ad}</h3><span>{len(madde)} özellik</span></summary><div class="oz-ic"><div class="oz-alt"><p>{alt}</p>{git}</div>'
                 f'<dl>{"".join(f"<div><dt>{a}</dt><dd>{t}</dd></div>" for a, t in madde)}</dl></div></details>')
    return (f'<section class="oz" id="ozellikler"><div class="shell"><div class="oz-bas"><h2>Pakette neler var?</h2><p>Aşağıdakilerin hepsi 10 masada da 120 masada da aynıdır ve fiyatın içindedir.</p></div>'
            f'<div data-oz>{kutu}</div><p class="oz-son"><b>Sonradan stand eklemek isterseniz: {tl(ek["price"])}</b>En çok 4 tekli stand eklenir, her biri yıllık yenilemeye {tl(ek["renewal"])} ekler. Daha fazlasında iki paketin farkını ödeyip üst pakete geçersiniz.</p></div></section>')
