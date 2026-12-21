"""v3.3.104 — 3D baskı rehberi (/rehber/).

Competitors (3dbaskici.com, 3dprin.tr, arti90.com) win search traffic with guide
pages that answer pre-purchase questions: price, material, file preparation.
These guides answer the same questions with BG Studio's own facts only:
FDM printing, PLA and PETG only (never list other materials), STL / 3MF / OBJ,
production 1–3 business days, Kuşadası hand delivery, cargo across Türkiye.
No numeric prices: the owner does not publish per-gram pricing.
"""

PUBLISHED = '2026-12-22'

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
        'title': 'PLA mı PETG mi? 3D Baskı Malzeme Seçimi | BG Studio 3D',
        'h1': 'PLA mı PETG mi? Doğru malzemeyi seçmek',
        'card': 'Isı, güneş, darbe ve yüzey kalitesi: iki malzemenin farkını ve hangi işe hangisinin uygun olduğunu karşılaştırıyoruz.',
        'description': 'PLA ve PETG farkı: ısı dayanımı, dış mekân ve güneş, darbe dayanımı, yüzey görünümü. Dekor, araç içi, mutfak ve fonksiyonel parçalar için hangi malzeme seçilmeli?',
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
]

HUB = {
    'title': '3D Baskı Rehberi: Fiyat, Malzeme, Dosya | BG Studio 3D',
    'h1': '3D baskı rehberi',
    'description': '3D baskı yaptırmadan önce bilmeniz gerekenler: fiyatı ne belirler, PLA mı PETG mi, dosya nasıl hazırlanır. Kuşadası\'ndaki atölyemizin üretim deneyiminden kısa rehberler.',
    'lead': 'Teklif istemeden önce en çok sorulan soruları, Kuşadası\'ndaki atölyemizde her gün yaptığımız işlerden yola çıkarak yanıtladık. Kısa, uygulanabilir ve yalnızca kullandığımız yöntemlere dayalı.',
}
