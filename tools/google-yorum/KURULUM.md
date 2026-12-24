# Google puanı ve yorum sayısı: kurulum

Servis, işletmenin sahibi olan Google hesabıyla kendi profilini 6 saatte bir okur; site sayıyı oradan alır.
Google bu servisi yalnızca başvurusunu onayladığı projelere açar. Ücret ve anahtar yoktur.

Koşul: işletme profili en az 60 gündür doğrulanmış ve etkin olmalı, profilde site adresi yazmalı.

## 1. Başvuru (bir kez)
Her adımda işletme profilinin sahibi olan hesapla giriş yapılmış olmalı.
1. https://console.cloud.google.com/projectcreate → ad: `bg-studio-yorum` → Oluştur.
2. Projenin ana sayfasındaki **Proje numarası**nı kopyala (yalnızca rakam).
3. https://support.google.com/business/contact/api_default → "Application for Basic API Access" → proje numarasını ve istenenleri yaz → gönder.
4. Google'ın onay e-postasını bekle. Onaydan önce servis çalışmaz.

## 2. Onaydan sonra
1. https://console.cloud.google.com/apis/library → şu üçünü etkinleştir: **Google My Business API**, **My Business Account Management API**, **My Business Business Information API**.
2. https://console.cloud.google.com/auth/overview → uygulama adı `BG Studio yorum`, kitle: Harici → oluştur. Sonra "Kitle" sayfasında **Uygulamayı yayınla** ("Test" durumunda kalırsa izin bir hafta sonra düşer).
3. https://script.google.com → Yeni proje. Proje ayarları → "appsscript.json bildirim dosyasını göster" işaretle; "Google Cloud Platform projesi" → değiştir → proje numarasını yapıştır.
4. `Code.gs` ve `appsscript.json` dosyalarının içeriğini aynı adlı dosyalara yapıştır, kaydet.
5. Üstten `kur` işlevini seç → Çalıştır → izin ver. Kayıtta "Hazır. Okunan: …" yazmalı.
6. Dağıt → Yeni dağıtım → Web uygulaması → Çalıştıran: Ben, Erişen: Herkes → Dağıt. `/exec` ile biten adresi kopyala.
7. Adres `tools/google-yorum/adres.txt` dosyasına yazılır, site yeniden üretilir. Paneldeki "★ Google puanı" düğmesi bundan sonra kendiliğinden kalkar.

## Bir şey ters giderse
Okuma başarısız olursa site son doğru sayıyı gösterir, Google hesaba hata e-postası gönderir. 30 gün okunamazsa servis sayı vermeyi keser, sitede üretim sırasındaki sayı kalır.
