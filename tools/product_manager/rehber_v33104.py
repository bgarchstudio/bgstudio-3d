"""v3.3.104 — 3D baskı rehberi (/rehber/).

Competitors (3dbaskici.com, 3dprin.tr, arti90.com) win search traffic with guide
pages that answer pre-purchase questions: price, material, file preparation.
These guides answer the same questions with BG Studio's own facts only:
FDM printing, PLA and PETG only (never list other materials), STL / 3MF / OBJ,
production 1–3 business days, Kuşadası hand delivery, cargo across Türkiye.
No numeric prices: the owner does not publish per-gram pricing.
"""

PUBLISHED = '2026-12-22'

# (alan, kısa ad, soru, [(kod, seçenek, özet)]); kodların karşılığı assets/js/malzeme-testi.js içinde
MALZEME_SORULARI = [
    ('yer', 'Yer', 'Parça nerede duracak?', [('ev', 'Evde, ofiste', 'ev ya da ofis'), ('arac', 'Araçta', 'araç içi'), ('dis', 'Dışarıda', 'dış mekân')]),
    ('isi', 'Isı', 'Isınacak mı?', [('serin', 'Hayır', 'ısınmaz'), ('gunes', 'Güneş alır ya da ısınır', 'güneş alır ya da ısınır'), ('sicak', '80 °C’yi geçer', '80 °C’yi geçer')]),
    ('nem', 'Nem', 'Suya ya da neme değecek mi?', [('kuru', 'Hayır', 'kuru'), ('islak', 'Evet', 'ıslanır ya da nemli')]),
    ('guc', 'Zorlanma', 'Zorlanacak mı?', [('sakin', 'Hayır, yerinde durur', 'yerinde durur'), ('zor', 'Takılıp çıkarılır ya da darbe alır', 'takılıp çıkarılır ya da darbe alır')]),
]


def malzeme_testi(prefix, version):
    sorular = ''.join(
        f'<fieldset data-kisa="{kisa}"><legend>{soru}</legend><div class="mt-sec">'
        + ''.join(f'<label><input type="radio" name="mt-{ad}" value="{kod}" data-kisa="{ozet}"><span>{yazi}</span></label>' for kod, yazi, ozet in secenek)
        + '</div></fieldset>' for ad, kisa, soru, secenek in MALZEME_SORULARI)
    return (f'<section class="mt" id="malzeme-testi" aria-labelledby="mt-baslik"><noscript><style>.mt{{display:none}}</style></noscript><h2 id="mt-baslik">Parçanıza hangisi uygun?</h2>'
            f'<form data-malzeme-testi>{sorular}<div class="mt-sonuc" data-mt-sonuc role="status"><p data-mt-bekle>Cevaplayınca sonuç burada çıkar.</p>'
            '<div data-mt-bitti hidden><h3></h3><ul></ul><div class="mt-dugme"><a class="primary-cta" data-mt-teklif href="../../teklif/?tur=prototip">Teklif isteyin</a>'
            '<a class="secondary-cta" data-mt-wa href="https://wa.me/905302466903" rel="noopener" target="_blank">WhatsApp’tan sorun</a></div></div></div></form></section>'
            f'<script defer src="{prefix}assets/js/malzeme-testi.js?v={version}"></script>')


GUIDES = [
    {
        'slug': '3d-baski-fiyati-ne-belirler',
        'title': '3D Baskı Fiyatı Nasıl Hesaplanır? | BG Studio 3D',
        'h1': '3D baskı fiyatı neye göre belirlenir?',
        'card': 'Gram, süre, malzeme ve adet: teklifinizi neyin oluşturduğunu ve maliyeti nasıl düşürebileceğinizi anlatıyoruz.',
        'description': '3D baskı fiyatını malzeme miktarı, baskı süresi, PLA veya PETG seçimi, adet ve modelleme belirler. Teklif öncesi bilmeniz gerekenler ve maliyeti düşürmenin yolları.',
        'lead': '3D baskıda sabit bir fiyat listesi yoktur. Aynı boyuttaki iki parçadan biri, iç yapısı ve basılma süresi yüzünden diğerinin birkaç katı tutabilir. Bu rehberde fiyatı oluşturan etkenleri ve teklif isterken işinizi hızlandıracak bilgileri anlatıyoruz.',
        'read': '6 dk',
        'sections': [
            ('Fiyatı belirleyen altı etken', '''
<ol class="rehber-factors">
<li><strong>Malzeme miktarı (gram).</strong> Parçanın hacmi ve iç doluluk oranı ne kadar filament harcanacağını belirler. Dolu bir küp ile içi petek dokulu aynı küp arasında ciddi fark vardır.</li>
<li><strong>Baskı süresi.</strong> Yazıcı katman katman çalışır; yüksek parçalar, ince katman ayarı ve çok sayıda küçük detay süreyi uzatır. Süre, fiyatın en büyük kalemlerinden biridir.</li>
<li><strong>Malzeme türü.</strong> BG Studio 3D'de PLA ve PETG kullanıyoruz. PETG ısıya ve darbeye daha dayanıklıdır, basılması daha yavaştır ve genellikle biraz daha maliyetlidir.</li>
<li><strong>Destek yapısı.</strong> Havada kalan bölümler için yazıcı geçici destek basar. Destek hem malzeme hem süre ekler, sonra da elle temizlenir.</li>
<li><strong>Adet.</strong> Aynı parçadan çok sayıda basıldığında yazıcı tablası verimli doldurulur ve hazırlık bir kez yapılır. Bu yüzden birim fiyat adet arttıkça düşer.</li>
<li><strong>Modelleme ve son işlem.</strong> Elinizde 3D dosya yoksa önce modelleme gerekir. Logo, isim, ölçüye göre uyarlama veya montaj gibi işler de ayrıca planlanır.</li>
</ol>'''),
            ('Neden sabit fiyat listesi yok?', '''
<p>Bir anahtarlık birkaç gram malzeme ve kısa bir süreyle çıkar; bir masa lambası gövdesi ise saatlerce basılır. Boyut tek başına fiyatı söylemez: içi boş bir vazo, aynı ölçüdeki dolu bir figürden ucuza gelebilir. Bu yüzden fiyatı her parça için dosyaya bakarak çıkarırız.</p>
<p>Elinizde dosya varsa <a href="../../teklif/#stl-studyo">STL Stüdyo</a> aracına yükleyip parçayı tarayıcınızda döndürebilir, yaklaşık gram ve baskı süresini anında görebilirsiniz. Bu tahmin, teklif konuşmasını hızlandırır.</p>'''),
            ('Maliyeti düşürmenin yolları', '''
<ul class="rehber-list">
<li><strong>Gereken dayanımı söyleyin.</strong> Dekoratif bir obje yüksek doluluk istemez; iç yapı hafif tutulursa gram ve süre düşer.</li>
<li><strong>Doğru malzemeyi seçin.</strong> Isıya veya dış ortama maruz kalmayacak parçalarda PLA çoğu zaman yeterlidir. Hangi durumda PETG gerektiğini <a href="../pla-mi-petg-mi/">PLA mı PETG mi?</a> rehberinde anlattık.</li>
<li><strong>Adetleri birleştirin.</strong> Aynı parçayı ileride tekrar isteyecekseniz tek seferde basmak birim maliyeti düşürür.</li>
<li><strong>Ölçüyü netleştirin.</strong> Parçayı gereğinden büyük basmamak için kullanım ölçüsünü milimetre olarak paylaşın.</li>
<li><strong>Destek gerektirmeyen tasarım.</strong> Model sizin elinizdeyse, sarkan bölümleri 45 derecenin altında tutmak destek ihtiyacını azaltır.</li>
</ul>'''),
            ('Teklif isterken bunları gönderin', '''
<ul class="rehber-check">
<li>3D dosya (STL, 3MF veya OBJ) ya da dosya yoksa fotoğraf, eskiz ve ölçüler</li>
<li>Adet ve ihtiyaç duyduğunuz tarih</li>
<li>Parçanın nerede kullanılacağı: iç mekân, dış mekân, araç içi, sıcak bir yüzey</li>
<li>Renk tercihi ve varsa logo, isim gibi kişiselleştirme</li>
<li>Teslim şekli: Kuşadası'nda elden teslim veya Türkiye geneli kargo</li>
</ul>
<p>Onaylanan siparişler genellikle 1–3 iş gününde üretilir; adetli işler ve modelleme gerektiren talepler için süreyi baştan birlikte netleştiririz.</p>'''),
        ],
        'faq': [
            ('3D baskı fiyatı gram üzerinden mi hesaplanır?', 'Gram önemli bir kalemdir ama tek başına belirleyici değildir. Baskı süresi, malzeme türü, destek ihtiyacı, adet ve modelleme de fiyata girer. Bu yüzden fiyatı dosyaya bakarak çıkarırız.'),
            ('Dosyam yoksa fiyat alabilir miyim?', 'Evet. Fotoğraf, eskiz ve ölçülerle talebinizi değerlendiririz. Modelleme gerekiyorsa bu kapsam teklifte ayrıca belirtilir.'),
            ('Adet arttıkça fiyat düşer mi?', 'Evet. Hazırlık bir kez yapılır ve yazıcı tablası verimli doldurulur; bu yüzden birim fiyat adetle birlikte düşer.'),
            ('Baskı süresini önceden görebilir miyim?', 'Dosyanızı teklif sayfasındaki STL Stüdyo aracına yükleyerek yaklaşık gram ve baskı süresini görebilirsiniz.'),
        ],
        'related': [('../../teklif/', 'Teklif al'), ('../../ozel-uretim/', 'Kişiye özel üretim'), ('../../prototip-parca/', 'Prototip ve parça üretimi')],
    },
    {
        'slug': 'pla-mi-petg-mi',
        'updated': '2026-12-26', 'top': 'malzeme_testi',
        'title': 'PLA mı PETG mi? 3D Baskı Malzeme Seçimi | BG Studio 3D',
        'h1': 'PLA mı PETG mi? Doğru malzemeyi seçmek',
        'card': 'Dört soruluk testle parçanıza uygun malzemeyi bulun; ısı, güneş, darbe ve yüzey farkını karşılaştırın.',
        'description': 'Dört soruluk testle parçanıza PLA mı PETG mi uygun, hemen görün. Isı, güneş, nem, darbe ve yüzey farkları bir arada.',
        'lead': 'BG Studio 3D\'de iki malzemeyle üretim yapıyoruz: PLA ve PETG. İkisi de FDM 3D baskının en yaygın ve güvenilir malzemeleridir, ama farklı işler için güçlüdürler. Bu rehber, parçanızın nerede kullanılacağına göre doğru seçimi yapmanıza yardım eder.',
        'read': '5 dk',
        'sections': [
            ('Kısaca fark', '''
<div class="rehber-table-wrap"><table class="rehber-table">
<thead><tr><th scope="col">Özellik</th><th scope="col">PLA</th><th scope="col">PETG</th></tr></thead>
<tbody>
<tr><th scope="row">Isı dayanımı</th><td>Düşük; yaklaşık 55–60 °C'de yumuşamaya başlar</td><td>Daha yüksek; yaklaşık 75–80 °C'ye kadar formunu korur</td></tr>
<tr><th scope="row">Güneş ve dış mekân</th><td>Uzun süreli güneşte deforme olabilir</td><td>Dış ortama ve neme daha dayanıklıdır</td></tr>
<tr><th scope="row">Darbe ve esneme</th><td>Sert ama kırılgandır</td><td>Hafif esner, darbede çatlamaya daha dirençlidir</td></tr>
<tr><th scope="row">Yüzey ve detay</th><td>Keskin detay, mat ve temiz yüzey</td><td>Hafif parlak yüzey, detayda biraz daha yumuşak</td></tr>
<tr><th scope="row">Uygun işler</th><td>Dekor, figür, maket, masaüstü ürün</td><td>Araç içi, banyo ve mutfak, fonksiyonel parça</td></tr>
</tbody></table></div>
<p class="rehber-note">Sıcaklık değerleri malzeme üreticisine ve parçanın yük altında olup olmamasına göre değişir; yaklaşık değerlerdir.</p>'''),
            ('PLA ne zaman doğru seçim?', '''
<p>PLA, detay ve görünüm önemli olduğunda öne çıkar. Dekoratif objeler, figürler, <a href="../../mimari-maket-3d-baski/">mimari maketler</a>, masaüstü düzenleyiciler ve hediyelik ürünler için çoğu zaman en iyi sonuç PLA ile alınır. Basılması hızlıdır, ölçüsü tutarlıdır ve renk seçeneği geniştir.</p>
<p>PLA'nın zayıf yanı ısıdır. Yazın kapalı bir arabanın içinde, sıcak bir cihazın yanında veya uzun süre doğrudan güneşte kalan bir PLA parça şeklini kaybedebilir.</p>'''),
            ('PETG ne zaman gerekli?', '''
<p>Parça sıcağa, neme veya darbeye maruz kalacaksa PETG seçin. Araç içi aksesuarlar, banyo ve lavabo düzenleyicileri, havuz başında kullanılan ürünler, sık takılıp çıkarılan klipsler ve kırılan bir makine parçasının yerine basılan <a href="../../prototip-parca/">yedek parçalar</a> bu gruba girer.</p>
<p>PETG daha yavaş basılır ve genellikle biraz daha maliyetlidir; bu yüzden gerçekten gerektiğinde öneriyoruz. Emin değilseniz parçanın nerede kullanılacağını yazmanız yeterli, malzemeyi birlikte seçeriz.</p>'''),
            ('Gıda ile temas hakkında', '''
<p>FDM baskının katmanlı yüzeyi, malzemenin kendisi uygun olsa bile, gözeneklerde kir tutabilir. Bu yüzden doğrudan ve sürekli gıda temasına girecek ürünleri (tabak, bardak, kesme tahtası gibi) önermiyoruz. Mama küreği veya tutucu gibi kısa süreli temas eden ürünlerde kullanım ve temizlik önerisini ürünle birlikte paylaşırız.</p>'''),
        ],
        'faq': [
            ('Araba içinde kullanılacak parça için hangisi?', 'PETG. Yazın kapalı araç içi sıcaklığı PLA\'nın yumuşama sıcaklığını aşabilir; PETG bu ortamda formunu çok daha iyi korur.'),
            ('Dekoratif ürünlerde hangisi daha güzel görünür?', 'Genellikle PLA. Detayları daha keskin basar ve yüzeyi daha temiz, mat bir görünüm verir.'),
            ('PETG daha mı pahalı?', 'Genellikle biraz daha maliyetlidir, çünkü daha yavaş basılır. Gerçekten ısı, nem veya darbe dayanımı gerektiğinde öneririz.'),
            ('Başka malzemeyle de baskı yapıyor musunuz?', 'Hayır. Üretimimizi PLA ve PETG ile yapıyoruz; ihtiyacınıza en uygun olanı birlikte seçeriz.'),
        ],
        'related': [('../../urunler/', 'Ürünleri incele'), ('../../ozel-uretim/', 'Kişiye özel üretim'), ('../../teklif/', 'Teklif al')],
    },
    {
        'slug': '3d-baski-icin-dosya-hazirlama',
        'title': '3D Baskı İçin Dosya Hazırlama: STL, 3MF | BG Studio 3D',
        'h1': '3D baskı için dosya nasıl hazırlanır?',
        'card': 'STL, 3MF ve OBJ dosyaları, ölçü birimi, duvar kalınlığı ve toleranslar. Dosyanız yoksa neler gönderebileceğinizi de anlatıyoruz.',
        'description': '3D baskıya uygun dosya hazırlama: STL, 3MF ve OBJ formatları, milimetre ölçü, kapalı model, duvar kalınlığı, geçme toleransı ve destek. Dosyanız yoksa fotoğraf ve ölçüyle üretim.',
        'lead': 'İyi hazırlanmış bir dosya, baskının ilk denemede doğru çıkmasını sağlar ve teklif süresini kısaltır. Bu rehberde kendi modelinizi baskıya hazırlarken dikkat etmeniz gerekenleri anlatıyoruz. Dosyanız yoksa da sorun değil; son bölümde neler gönderebileceğinizi yazdık.',
        'read': '7 dk',
        'sections': [
            ('Hangi dosya formatları kabul ediliyor?', '''
<ul class="rehber-list">
<li><strong>STL:</strong> 3D baskının en yaygın formatı. Yalnızca geometriyi taşır; renk ve ölçü birimi bilgisi içermez.</li>
<li><strong>3MF:</strong> Daha yeni ve daha zengin bir format. Ölçü birimini, birden fazla parçayı ve dilimleyici ayarlarını birlikte saklayabilir. Bambu Studio, OrcaSlicer ve PrusaSlicer dosyalarını da bu formatta okuyabiliyoruz.</li>
<li><strong>OBJ:</strong> Birçok modelleme programının dışa aktardığı genel format.</li>
</ul>
<p>Bu üç formatı <a href="../../teklif/#stl-studyo">STL Stüdyo</a> aracına yükleyerek modelinizi tarayıcıda döndürebilir, ölçüsünü ve yaklaşık baskı süresini görebilirsiniz.</p>'''),
            ('Ölçü birimi: milimetre', '''
<p>Dilimleyiciler dosyayı milimetre olarak okur. Modeliniz santimetre veya inç ile çizildiyse parça 10 kat küçük ya da 25 kat büyük görünebilir. Dışa aktarmadan önce birimi milimetreye ayarlayın ve parçanın en, boy, yükseklik ölçüsünü teklif mesajınıza yazın; ölçüyü iki yerden doğrularız.</p>'''),
            ('Kapalı ve temiz bir model', '''
<p>Yazıcı, içi dolu olduğu anlaşılabilen kapalı bir gövde basar. Açık kalmış yüzeyler, birbirinin içine geçmiş ayrı gövdeler veya ters çevrilmiş yüzey normalleri baskıda boşluk ve hatalara yol açar. Modelleme programınızda “kapalı” (manifold) kontrolü varsa dışa aktarmadan önce çalıştırın. Küçük hataları biz de düzeltebiliriz; büyük onarım gerekiyorsa bunu teklifte belirtiriz.</p>'''),
            ('Duvar kalınlığı ve küçük detaylar', '''
<ul class="rehber-list">
<li><strong>Duvar kalınlığı:</strong> Genel kural olarak taşıyıcı duvarları en az 1,2 mm, yük alacak parçalarda 2 mm ve üzeri tutun.</li>
<li><strong>İnce çıkıntılar:</strong> 1 mm'den ince pimler, çubuklar ve yazılar kırılgan olur ya da hiç basılmayabilir.</li>
<li><strong>Kabartma yazı:</strong> Okunur olması için en az 0,6–1 mm yükseklik ve kalın bir yazı tipi tercih edin.</li>
</ul>
<p>Mimari maketlerde ölçek küçüldükçe pencere doğramaları ve korkuluklar bu sınırların altına düşer. Bu konuyu <a href="../../mimari-maket-3d-baski/">mimari maket</a> sayfamızda ayrıca anlattık.</p>'''),
            ('Geçme parçalar ve toleranslar', '''
<p>Birbirine takılacak iki parça tam aynı ölçüde çizilirse geçmez. Geçme ve kapak gibi birleşimlerde parçalar arasında yaklaşık 0,2–0,4 mm boşluk bırakın. Vida delikleri ve mil yuvaları baskıda biraz daralabilir; hassas ölçü gereken yerleri mesajınızda belirtin, ilk parçada ölçüyü doğrulayıp seriye geçeriz.</p>'''),
            ('Destek ve baskı yönü', '''
<p>FDM yazıcı havada katman başlatamaz. Yataya göre 45 dereceden daha fazla sarkan yüzeyler ve köprüler destek ister. Destek temizlendikten sonra o yüzeyde hafif iz kalır. Görünen yüzeyin hangisi olduğunu söylerseniz parçayı o yüz temiz kalacak şekilde yönlendiririz.</p>'''),
            ('Dosyanız yoksa ne gönderebilirsiniz?', '''
<p>Çoğu talep dosyasız başlıyor. Şunlardan biri yeterli:</p>
<ul class="rehber-check">
<li>Kırılan veya kaybolan parçanın fotoğrafları ve kumpas ölçüleri</li>
<li>Elle çizilmiş bir eskiz ve temel ölçüler</li>
<li>Örnek bir ürün veya ilham aldığınız görsel</li>
<li>Logo ya da isim gibi kişiselleştirme bilgisi</li>
</ul>
<p>Modellemeyi biz yapar, üretimden önce onayınıza sunarız. Örnek işler için <a href="../../projeler/">projeler</a> sayfamıza bakabilirsiniz.</p>'''),
        ],
        'faq': [
            ('STL mi 3MF mi göndermeliyim?', 'İkisi de olur. 3MF ölçü birimini ve birden fazla parçayı birlikte taşıdığı için elinizde varsa tercih edin.'),
            ('Dosyamda hata varsa ne olur?', 'Küçük hataları baskı öncesinde düzeltiriz. Kapsamlı onarım veya yeniden modelleme gerekiyorsa bunu teklifte açıkça belirtiriz.'),
            ('Geçme parçalar için ne kadar boşluk bırakmalıyım?', 'Genel olarak 0,2–0,4 mm. Hassas ölçü gereken yerlerde ilk parçayı ölçerek doğruladıktan sonra adetli üretime geçeriz.'),
            ('Dosyam yoksa üretim yapılır mı?', 'Evet. Fotoğraf, ölçü veya eskizle modelleme yapıp üretimden önce onayınıza sunarız.'),
        ],
        'related': [('../../teklif/#stl-studyo', 'STL Stüdyo ile dosyanı yükle'), ('../../prototip-parca/', 'Prototip ve parça üretimi'), ('../../mimari-maket-3d-baski/', 'Mimari maket')],
    },
    {
        'slug': 'google-yorum-baglantisi-nasil-alinir',
        'published': '2026-12-26',
        'title': 'Google Yorum Bağlantısı Nasıl Alınır? | BG Studio 3D',
        'h1': 'Google yorum bağlantısı nasıl alınır?',
        'card': 'Müşterinin doğrudan yorum ekranına gideceği bağlantıyı İşletme Profili’nden adım adım kopyalayın.',
        'description': 'Google yorum bağlantısını İşletme Profili’nden adım adım alın: “Daha fazla yorum alın” düğmesi, doğru bağlantıyı ayırt etme, düğme görünmüyorsa yapılacaklar.',
        'lead': 'Google yorum bağlantısı, müşteriyi işletmenizi aratmadan doğrudan yorum ekranına götürür. Ücretsizdir ve İşletme Profili’nizden bir iki dakikada alınır. Nereden alacağınızı ve doğru bağlantıyı aldığınızı nasıl anlayacağınızı anlattık.',
        'read': '2 dk',
        'sections': [
            ('Bağlantıyı alma adımları', '''
<ol class="rehber-factors">
<li><strong>Doğru hesapla giriş yapın.</strong> Google’da, İşletme Profili’nizi yöneten hesabınız açık olsun.</li>
<li><strong>Profilinizi açın.</strong> Google aramasına işletmenizin adını ya da “my business” yazın. Yönetim düğmeleri arama sonucunun üstünde görünür.</li>
<li><strong>Yorumları açın.</strong> “Yorumları oku” bölümüne girin, ardından “Daha fazla yorum alın” düğmesini seçin. Bazı ekranlarda bu düğme “Yorum iste” ya da “Yorum al” adıyla çıkar.</li>
<li><strong>Bağlantıyı kopyalayın.</strong> Açılan pencerede “Kopyala” düğmesine dokunun. Aynı pencereden WhatsApp ya da e-postayla da gönderebilirsiniz.</li>
</ol>
<p class="rehber-note">Adımlar <a href="https://support.google.com/business/answer/16816815?hl=tr" rel="noopener" target="_blank">Google İşletme Profili Yardım</a> sayfasından Aralık 2026’da kontrol edildi. Google düğme adlarını zaman zaman değiştirir.</p>'''),
            ('Doğru bağlantıyı aldığınızı nasıl anlarsınız?', '''
<p>Bağlantıyı kendi telefonunuzda açın. Yıldızların ve yorum kutusunun olduğu ekran geliyorsa doğru bağlantıdır. Adresi çoğu zaman <code>https://g.page/r/…/review</code> biçimindedir.</p>
<p>İşletmenizin harita sayfası açılıyorsa, Google Haritalar’daki “Paylaş” bağlantısını kopyalamışsınızdır. O da çalışır, ama müşterinin yorum düğmesini kendisi bulması gerekir. Her ek adımda yorum bırakmaktan vazgeçen olur.</p>'''),
            ('Düğmeyi göremiyorsanız', '''
<ul class="rehber-list">
<li><strong>Başka hesaptasınız.</strong> Yönetim düğmeleri yalnızca profilin sahibine ve yöneticilerine görünür.</li>
<li><strong>Profil henüz sizin değil.</strong> İşletmeniz haritada görünse bile önce sahipliğini almanız ve doğrulamanız gerekir.</li>
<li><strong>Yetkiniz yok.</strong> Profili bir çalışan ya da ajans açtıysa sizi yönetici olarak eklemesini isteyin.</li>
</ul>'''),
            ('Bağlantıyı nerede kullanabilirsiniz?', '''
<ul class="rehber-check">
<li>Teslimattan sonra atılan WhatsApp mesajında</li>
<li>Teşekkür e-postasında ve e-posta imzasında</li>
<li>Web sitenizde ve Instagram profilinizde</li>
<li>Masada, kasada ve vitrinde, QR koda çevirerek</li>
</ul>
<p>Son madde için bağlantıyı <a href="../../nfc-qr/google-yorum-qr/">ücretsiz Google yorum QR aracına</a> yapıştırın; QR kodunuz ve yazdırılabilir kartınız hazır olur. Hangi boyutun nereye uyduğunu <a href="../yorum-qr-kodu-nasil-yapilir/">Yorum QR kodu nasıl yapılır?</a> yazısında anlattık.</p>'''),
            ('Yorum isterken dikkat edin', '''
<p>Google, yorum karşılığında indirim, hediye ya da ücretsiz ürün verilmesini yasaklar. Yorumu değiştirtmek veya olumsuz yorumu kaldırtmak için bir şey teklif etmek de buna girer. Bağlantıyı bütün müşterilerinizle aynı şekilde paylaşın.</p>'''),
        ],
        'faq': [
            ('Google yorum bağlantısı ücretli mi?', 'Hayır. Bağlantıyı İşletme Profili’nizden ücretsiz alırsınız.'),
            ('Müşterinin Google hesabı olması gerekir mi?', 'Evet. Yorum yazmak için Google hesabında oturum açmış olmak gerekir. Hesap, Gmail dışındaki bir e-posta adresiyle de açılabilir.'),
            ('Haritalar’daki “Paylaş” bağlantısı aynı şey mi?', 'Hayır. O bağlantı işletme sayfanızı açar; yorum bağlantısı ise doğrudan yorum ekranını açar.'),
            ('Birden fazla şubem varsa ne yapmalıyım?', 'Her şubenin profili ayrıdır. Her biri için ayrı bağlantı alın ve ilgili şubede o bağlantıyı kullanın.'),
        ],
        'cta': ('Bağlantınız hazırsa QR’a çevirin', 'Bağlantıyı yapıştırın; QR kodunuz ve masaya koyabileceğiniz kart hemen oluşsun. Ücretsiz, üyelik istemez.', ('../../nfc-qr/google-yorum-qr/', 'Ücretsiz QR oluştur'), ('../../nfc-qr/google-yorum-standi/', 'Yorum standını gör')),
        'related': [('../../nfc-qr/google-yorum-qr/', 'Google yorum QR oluşturucu'), ('../../nfc-qr/google-yorum-standi/', 'Google yorum standı'), ('../../nfc-qr/', 'NFC + QR sistemleri')],
    },
    {
        'slug': 'yorum-qr-kodu-nasil-yapilir',
        'published': '2026-12-26',
        'title': 'Google Yorum QR Kodu Nasıl Yapılır? | BG Studio 3D',
        'h1': 'Yorum QR kodu nasıl yapılır?',
        'card': 'Google yorum QR kodunu ücretsiz oluşturun, doğru boyutta basın ve müşterinin göreceği yere koyun.',
        'description': 'Google yorum QR kodu nasıl yapılır: ücretsiz oluşturma adımları, masa, kasa ve vitrin için baskı boyutu, okunmayan QR’ın nedenleri ve bağlantı değişirse yapılacaklar.',
        'lead': 'Yorum QR kodu, Google yorum bağlantınızın kamerayla okutulan hâlidir. Müşteri telefonunu tutar, yorum ekranı açılır. Bağlantınız hazırsa kodu ücretsiz oluşturup bugün masaya koyabilirsiniz.',
        'read': '3 dk',
        'sections': [
            ('QR kodu oluşturma adımları', '''
<ol class="rehber-factors">
<li><strong>Yorum bağlantınızı alın.</strong> İşletme Profili’nizdeki “Daha fazla yorum alın” düğmesinden kopyalayın. Yerini bulamazsanız <a href="../google-yorum-baglantisi-nasil-alinir/">Google yorum bağlantısı nasıl alınır?</a> yazısına bakın.</li>
<li><strong>Bağlantıyı araca yapıştırın.</strong> <a href="../../nfc-qr/google-yorum-qr/">Ücretsiz Google yorum QR aracı</a> kodu tarayıcınızda oluşturur; bağlantınız hiçbir yere gönderilmez.</li>
<li><strong>İşletmenizin adını yazın.</strong> Ad kartın üstünde görünür, müşteri kime yorum yazdığını bilir.</li>
<li><strong>Boyutu seçip yazdırın.</strong> Kart gerçek boyutunda basılır. Kendi tasarımınızda kullanacaksanız kodu PNG olarak indirin.</li>
<li><strong>Çoğaltmadan önce deneyin.</strong> Baskıyı bir iPhone ve bir Android telefonla okutun; yorum ekranı açılmalı.</li>
</ol>'''),
            ('Google’ın kendi QR kodu da var', '''
<p>İşletme Profili’nizdeki aynı pencerede Google da hazır bir QR kodu verir. Bu kod şu an yalnızca bilgisayar tarayıcısında çıkar, telefonda görünmez; üzerine sağ tıklayıp resim olarak kaydedersiniz.</p>
<p>Yalnızca kod gerekiyorsa o da işinizi görür. Bizim araç telefonda da çalışır, işletme adınızla birlikte yazdırmaya hazır kart ve etiket boyutları verir.</p>'''),
            ('Hangi boyut nereye?', '''
<div class="rehber-table-wrap"><table class="rehber-table">
<thead><tr><th scope="col">Boyut</th><th scope="col">Nereye uygun</th></tr></thead>
<tbody>
<tr><th scope="row">5 × 5 cm etiket</th><td>Kasa, kapı, menü</td></tr>
<tr><th scope="row">10 × 10 cm etiket</th><td>Masa, cam, tezgâh</td></tr>
<tr><th scope="row">A6 kart</th><td>Masa kartı</td></tr>
<tr><th scope="row">A5</th><td>Kasa, tezgâh</td></tr>
<tr><th scope="row">A4</th><td>Vitrin, duvar</td></tr>
<tr><th scope="row">A3</th><td>Cam afiş</td></tr>
</tbody></table></div>
<p>Müşteri koda ne kadar uzaktan bakacaksa kod o kadar büyük olmalı. Kararsız kalırsanız bir büyük boyu seçin ve duracağı yerden okutup deneyin.</p>'''),
            ('QR kod neden okunmaz?', '''
<ul class="rehber-list">
<li><strong>Kenar boşluğu kesilmiş.</strong> Kodun çevresindeki beyaz alan kodun parçasıdır. Yazı ya da çerçeve bu alana girmesin.</li>
<li><strong>Renkler ters ya da soluk.</strong> Açık zemin üzerine koyu kod kullanın.</li>
<li><strong>Yüzey parlıyor.</strong> Lamine kart ve cam, ışığı yansıtıp kamerayı zorlar. Mat baskı ve hafif bir eğim yardımcı olur.</li>
<li><strong>Görsel büyütülmüş.</strong> Küçük bir ekran görüntüsünü büyütmek kenarları bulanıklaştırır. İhtiyacınız olan boyutta yeniden oluşturun.</li>
</ul>'''),
            ('Bağlantı değişirse ne olur?', '''
<p>Ücretsiz QR kod, bağlantıyı doğrudan içinde taşır. Süresi dolmaz, ama bağlantınız değişirse eski baskılar yeni adrese gitmez; kodu yeniden oluşturup basmanız gerekir.</p>
<p>Kâğıt kart zamanla yıpranır, kaybolur. Kalıcı bir çözüm isterseniz <a href="../../nfc-qr/google-yorum-standi/">Google yorum standı</a> QR’lı 990 TL, QR ve NFC’li 1.490 TL’dir. NFC’li standda müşteri kamerayı açmadan, telefonunu dokundurarak da yorum ekranına ulaşır.</p>'''),
        ],
        'faq': [
            ('Yorum QR kodu yapmak ücretsiz mi?', 'Evet. Sitemizdeki araç ücretsizdir ve üyelik istemez.'),
            ('QR kodun süresi dolar mı?', 'Hayır. Kod, yapıştırdığınız bağlantıyı içinde taşır ve o bağlantı çalıştığı sürece çalışır.'),
            ('Müşterinin uygulama indirmesi gerekir mi?', 'Güncel telefonlarda gerekmez; telefonun kendi kamerası QR kodu okur.'),
            ('Yorum bırakana indirim yapabilir miyim?', 'Hayır. Google, yorum karşılığında indirim, hediye ya da ücretsiz ürün verilmesini yasaklar.'),
        ],
        'cta': ('QR kodunuzu şimdi oluşturun', 'Yorum bağlantınızı yapıştırın, boyutu seçin, yazdırın. Ücretsiz, üyelik istemez.', ('../../nfc-qr/google-yorum-qr/', 'Ücretsiz QR oluştur'), ('../../nfc-qr/google-yorum-standi/', 'Yorum standını gör')),
        'related': [('../../nfc-qr/google-yorum-qr/', 'Google yorum QR oluşturucu'), ('../../nfc-qr/google-yorum-standi/', 'Google yorum standı'), ('../../nfc-qr/', 'NFC + QR sistemleri')],
    },
]

HUB = {
    'title': '3D Baskı Rehberi: Fiyat, Malzeme, Dosya | BG Studio 3D',
    'h1': '3D baskı rehberi',
    'description': '3D baskı yaptırmadan önce okuyun: fiyatı ne belirler, PLA mı PETG mi, dosya nasıl hazırlanır. İşletmeler için Google yorum bağlantısı ve QR rehberleri de burada.',
    'lead': 'Teklif istemeden önce en çok sorulan soruları, Kuşadası\'ndaki atölyemizde her gün yaptığımız işlerden yola çıkarak yanıtladık. Kısa, uygulanabilir ve yalnızca kullandığımız yöntemlere dayalı.',
}
