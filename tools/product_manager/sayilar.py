"""v3.3.202 Panelin "Sayılar" ekranı: ziyaret sayacının günlük toplamları ve elle girilen satışlar.

- Okuma adresi ve anahtarı bilgisayarda durur (LOCALAPPDATA/BGStudio3D/sayac.json); depoya ve siteye yazılmaz.
- Satışlar panelin kendi veritabanında 'satislar' adıyla tutulur; COLLECTIONS içinde olmadığı için siteye hiç çıkmaz.
"""
from datetime import date, datetime, timedelta
from html import unescape
from urllib.parse import parse_qs
from urllib.request import Request, urlopen
import base64, json, re, threading, uuid

from storage import APP_HOME, ROOT, create_db_backup, get_collection, set_collection

AYAR = APP_HOME / 'sayac.json'
URUN = re.compile(r'^/(?:urunler/[^/]+|nfc-qr/(?!google-yorum-qr)[^/]+|litofan-lamba|bebek-dogum-harfi|isimli-[a-z-]+|kisiye-ozel-3d-figur)/$')
KAYNAK = {'google': 'Google', 'instagram': 'Instagram', 'yapay-zeka': 'Yapay zekâ', 'facebook': 'Facebook', 'whatsapp': 'WhatsApp', 'arama': 'Diğer arama motorları',
          'shopier': 'Shopier', 'bgstudio': 'BG Studio siteleri', 'dogrudan': 'Doğrudan', 'diger': 'Diğer siteler'}

SAYFA = {'/litofan-lamba/': 'Fotoğraflı Litofan Lamba', '/bebek-dogum-harfi/': 'Bebek Doğum Harfi', '/isimli-kalemlik/': 'İsimli Kalemlik', '/isimli-makyaj-organizeri/': 'İsimli Makyaj Organizeri',
         '/isimli-taki-standi/': 'İsimli Takı Standı', '/kisiye-ozel-3d-figur/': 'Kişiye Özel 3D Figür', '/nfc-qr/hizli-baglanti/': 'Hızlı Bağlantı Standı', '/nfc-qr/masa-erisim-karti/': 'Masa Erişim Kartı',
         '/nfc-qr/restoran/': 'Restoran Sistemleri', '/nfc-qr/feedback/': 'Değerlendirme Standları', '/nfc-qr/google-yorum-standi/': 'Google Yorum Standı', '/nfc-qr/premium-plus/': 'Premium Plus'}
# Satış listesi: katalog ürünleri panelden kendiliğinden gelir; bunlar ürün kaydı olmayan stand ve kartlar.
STAND = ('Hızlı Bağlantı Standı', 'Google Yorum Standı', '3’lü Bağlantı Standı', 'Premium Feedback Duo', 'Premium Feedback Trio', 'Masa Erişim Kartı', 'Restoran Paketi', 'Wi-Fi Standı', 'Yıllık yenileme')


class SayacHatasi(Exception):
    pass


def _oku(bas, son):
    ayar = json.loads(AYAR.read_text(encoding='utf-8'))
    istek = Request(f"{ayar['adres']}?bas={bas}&son={son}", headers={'Authorization': 'Bearer ' + ayar['anahtar'], 'User-Agent': 'BGStudio3D-Panel'})
    try:
        with urlopen(istek, timeout=12) as cevap:
            return json.loads(cevap.read().decode('utf-8'))['satir']
    except Exception as hata:
        raise SayacHatasi('Sayaca ulaşılamadı. İnternet bağlantısını kontrol edip yeniden dene.') from hata


def _sayfa_adi(yol, urunler):
    slug = re.fullmatch(r'/urunler/([^/]+)/', yol)
    if slug and slug[1] in urunler:
        return urunler[slug[1]]
    if yol in SAYFA:
        return SAYFA[yol]
    dosya = ROOT / yol.strip('/') / 'index.html'
    baslik = re.search(r'<title>([^<]*)', dosya.read_text(encoding='utf-8')) if dosya.is_file() else None
    return re.split(r'\s+[|–]\s+', unescape(baslik[1]))[0].strip() if baslik else yol


def satislar():
    return sorted((s for s in get_collection('satislar', []) if isinstance(s, dict)), key=lambda s: (s['tarih'], s['kayit']), reverse=True)


def ozetle(satir, satis, gun, bugun, urunler):
    """Bu dönem ile hemen önceki eşit dönemin toplamları. satir: [{gun,tur,ad,adet}]"""
    bas, once = (bugun - timedelta(days=gun - 1)).isoformat(), (bugun - timedelta(days=2 * gun - 1)).isoformat()
    simdi, onceki = [r for r in satir if r['gun'] >= bas], [r for r in satir if r['gun'] < bas]
    top = lambda rs, tur, kos=lambda ad: True: sum(r['adet'] for r in rs if r['tur'] == tur and kos(r['ad']))
    urun = lambda ad: bool(URUN.match(ad))
    donem = lambda rs, s: {'ziyaret': top(rs, 'ziyaret'), 'inceleme': top(rs, 'sayfa', urun), 'whatsapp': top(rs, 'whatsapp'), 'satis': len(s), 'ciro': sum(x['tutar'] for x in s)}
    gunler = [(bugun - timedelta(days=gun - 1 - i)).isoformat() for i in range(gun)]
    gunluk = {g: 0 for g in gunler}
    kaynak, sayfa = {}, {}
    for r in simdi:
        if r['tur'] == 'ziyaret':
            gunluk[r['gun']] = gunluk.get(r['gun'], 0) + r['adet']
            kaynak[r['ad']] = kaynak.get(r['ad'], 0) + r['adet']
        elif urun(r['ad']) and r['tur'] in ('sayfa', 'whatsapp'):
            sayfa.setdefault(r['ad'], {'sayfa': 0, 'whatsapp': 0})[r['tur']] += r['adet']
    ilk = min((r['gun'] for r in satir), default=None)
    return {
        'donem': donem(simdi, [s for s in satis if s['tarih'] >= bas]),
        # Sayaç önceki dönemin tamamında çalışmadıysa karşılaştırma yanıltır, verilmez.
        'onceki': donem(onceki, [s for s in satis if once <= s['tarih'] < bas]) if ilk and ilk <= once else None,
        'gunluk': [{'gun': g, 'adet': gunluk[g]} for g in gunler],
        'kaynak': [{'ad': KAYNAK.get(k, k), 'adet': v} for k, v in sorted(kaynak.items(), key=lambda x: -x[1])],
        'yol': [top(simdi, 'sayfa', urun), top(simdi, 'tasarla', urun), top(simdi, 'siparis', urun), sum(top(simdi, t, urun) for t in ('whatsapp', 'shopier', 'telefon'))],
        'urunler': [{'yol': y, 'ad': _sayfa_adi(y, urunler), **v} for y, v in sorted(sayfa.items(), key=lambda x: (-x[1]['sayfa'], -x[1]['whatsapp']))[:12]],
    }


def ekran(gun, urun_listesi):
    gun = gun if gun in (7, 28, 84) else 7
    urunler = {p['slug']: p['name'] for p in urun_listesi if p.get('slug')}
    bugun, satis = date.today(), satislar()
    bagli = AYAR.is_file()
    satir = _oku((bugun - timedelta(days=2 * gun - 1)).isoformat(), bugun.isoformat()) if bagli else []
    return {'ok': True, 'bagli': bagli, 'gun': gun, **ozetle(satir, satis, gun, bugun, urunler), 'satislar': satis[:30],
            'secenek': sorted({*urunler.values(), *(ad for yol, ad in SAYFA.items() if not yol.startswith('/nfc-qr/')), *STAND}, key=lambda a: a.casefold().translate(str.maketrans('çğıöşü', 'cgiosu')))}


def _tutar(metin):
    t = re.sub(r'[\s₺]|TL', '', str(metin or ''), flags=re.I)
    if re.fullmatch(r'\d{1,3}(\.\d{3})+(,\d{1,2})?|\d+(,\d{1,2})?', t):
        t = t.replace('.', '').replace(',', '.')
    if not re.fullmatch(r'\d+(\.\d{1,2})?', t) or not 0 < float(t) < 10_000_000:
        raise ValueError('Tutarı rakamla yaz. Örnek: 1.499')
    return round(float(t), 2)


def satis_ekle(veri):
    urun = re.sub(r'\s+', ' ', str(veri.get('urun') or '')).strip()[:120]
    if not urun:
        raise ValueError('Satılan ürünü seç ya da yaz.')
    try:
        gun = date.fromisoformat(str(veri.get('tarih') or date.today().isoformat()))
    except ValueError:
        raise ValueError('Satış tarihini seç.') from None
    if gun > date.today():
        raise ValueError('Satış tarihi bugünden sonra olamaz.')
    kayit = {'id': uuid.uuid4().hex[:12], 'urun': urun, 'tutar': _tutar(veri.get('tutar')), 'tarih': gun.isoformat(), 'kayit': datetime.now().isoformat(timespec='seconds')}
    set_collection('satislar', satislar() + [kayit])
    return kayit


def satis_sil(kimlik):
    hepsi = satislar()
    giden = [s for s in hepsi if s['id'] == kimlik]
    if not giden:
        raise ValueError('Satış kaydı bulunamadı.')
    create_db_backup('satis-silmeden-once')
    if giden[0].get('siparis'):      # stüdyodan geleni kullanıcı sildiyse bir daha kendiliğinden eklenmez
        set_collection('satis_atlanan', get_collection('satis_atlanan', []) + [giden[0]['siparis']])
    set_collection('satislar', [s for s in hepsi if s['id'] != kimlik])


def satis_tutar(kimlik, tutar):
    """Kargo ya da indirim yüzünden gerçekte alınan para farklıysa kullanıcı tutarı düzeltir."""
    hepsi, yeni = satislar(), _tutar(tutar)
    if not any(s['id'] == kimlik for s in hepsi):
        raise ValueError('Satış kaydı bulunamadı.')
    set_collection('satislar', [{**s, 'tutar': yeni} if s['id'] == kimlik else s for s in hepsi])


# ---------------------------------------------------------------- Stüdyo: "Tamamlandı" denen sipariş satış olur
# Servis ve anahtar stüdyonun kendi dosyalarındadır; depoya yazılmaz. Müşteri adı ve telefonu alınmaz, yalnız sipariş kodu tutulur.
STUDYO = ROOT.parent / 'modeller' / 'litofan-kup-lamba' / 'baglanti-servisi' / 'anahtar.txt'
MODEL = {'kalemlik': '/isimli-kalemlik/', 'makyaj organizeri': '/isimli-makyaj-organizeri/', 'takı standı': '/isimli-taki-standi/', 'bebek harfi': '/bebek-dogum-harfi/'}

_ESLE = threading.Lock()      # iki pencere aynı siparişi iki kez eklemesin


def _servis(govde):
    adres = re.search(r'https://script\.google\.com/macros/s/[\w-]+/exec', (ROOT / 'assets/js/litofan-ortak.js').read_text(encoding='utf-8'))[0]
    istek = Request(adres, data=json.dumps({**govde, 'anahtar': STUDYO.read_text(encoding='utf-8').strip()}).encode('utf-8'), headers={'Content-Type': 'text/plain;charset=utf-8'})
    try:
        with urlopen(istek, timeout=30) as cevap:
            yanit = json.loads(cevap.read().decode('utf-8'))
    except Exception as hata:
        raise SayacHatasi('Stüdyo siparişlerine ulaşılamadı.') from hata
    if yanit.get('error') and yanit['error'] != 'yok':
        raise SayacHatasi('Stüdyo siparişleri okunamadı.')
    return yanit


def _jpeg(b):
    """Sipariş görselinin eni ve açıklama alanındaki tasarım yazısı."""
    en, not_, i = 0, '', 2
    while i + 9 < len(b) and b[i] == 0xFF and b[i + 1] != 0xDA:
        n = int.from_bytes(b[i + 2:i + 4], 'big')
        if b[i + 1] in (0xC0, 0xC1, 0xC2):
            en = int.from_bytes(b[i + 7:i + 9], 'big')
        elif b[i + 1] == 0xFE:
            not_ = b[i + 4:i + 2 + n].decode('utf-8', 'replace')
        i += 2 + n
    return en, not_


def siparis_tutari(yol, jpeg):
    """Sayfadaki güncel fiyat: litofanda fotoğraf sayısı görselin eninden (yüz başına 1000), isimli ürünlerde harf sayısı tasarımdan. Kargo hariç."""
    sayfa, (en, not_) = (ROOT / yol.strip('/') / 'index.html').read_text(encoding='utf-8'), _jpeg(jpeg)
    if yol == '/litofan-lamba/':
        fiyat = {re.search(r'value="(\d)"', x)[1]: re.search(r'data-price="([\d.]+) TL"', x)[1] for x in re.findall(r'<input[^>]*data-price="[^>]*>', sayfa)}
        tutar = fiyat.get(str(en // 1000))
        return float(tutar.replace('.', '')) if tutar else 0
    ad = (parse_qs(not_.partition('=')[2]).get('ad') or [''])[0] if not_.startswith('bg-tasarim=') else ''
    harf = len(ad.replace(' ', ''))
    return next((t for ust, t in json.loads(re.search(r'data-fiyat="([^"]*)"', sayfa)[1]) if harf <= ust), 0) if harf else 0


def studyo_esle():
    """Tamamlanan siparişleri satışa çevirir; stüdyoda silinen ya da tamamlandısı geri alınan siparişi satıştan çıkarır.
    Dönen: (eklenen, çıkan, bekleyen). Bekleyenler henüz tamamlanmamış siparişlerdir, ciroya girmez ve saklanmaz."""
    with _ESLE:
        return _esle()


def _esle():
    if not STUDYO.is_file():
        return 0, 0, []
    d, hepsi, atla = _servis({'is': 'siparisler'}), satislar(), set(get_collection('satis_atlanan', []))
    var, bitmemis, yeni, bekleyen, gorulen = {s.get('siparis') for s in hepsi}, set(), [], [], set()
    for s in d.get('siparisler', []):      # en yeni önce; aynı kod yeniden gönderildiyse son hâli geçerlidir
        if s['kod'] in gorulen:
            continue
        gorulen.add(s['kod'])
        ad = re.sub(r' · \d{8,15}$', '', s['ad'])
        model = re.search(r' \(([^()]+)\)$', ad)
        yol = MODEL.get(model[1] if model else '', '/litofan-lamba/')
        kayit = d.get('durumlar', {}).get(f"{s['kod']} {ad}") or {}
        if kayit.get('durum') != 'bitti' or kayit.get('zaman', 0) < s['zaman']:
            bitmemis.add(s['kod'])
            bekleyen.append({'urun': SAYFA[yol], 'tarih': datetime.fromtimestamp(s['zaman'] / 1000).date().isoformat(), 'siparis': s['kod']})
            continue
        if s['kod'] in var or s['kod'] in atla:
            continue
        an = datetime.fromtimestamp((kayit.get('t') or s['zaman']) / 1000)
        yeni.append({'id': uuid.uuid4().hex[:12], 'urun': SAYFA[yol], 'tutar': siparis_tutari(yol, base64.b64decode(_servis({'is': 'siparis', 'id': s['id']})['veri'])),
                     'tarih': an.date().isoformat(), 'kayit': an.isoformat(timespec='seconds'), 'siparis': s['kod'], 'dosya': s['id'], 'gonderim': s['zaman']})
        var.add(s['kod'])
    liste = d.get('siparisler', [])
    listede = {s['kod'] for s in liste}

    def silinmis(s):      # servis en yeni 40 siparişi verir; daha eskisi listede yok diye silinmiş sayılmaz, silindiği dosyadan doğrulanır
        if not s.get('siparis') or s['siparis'] in listede or (len(liste) >= 40 and s.get('gonderim', 0) <= liste[-1]['zaman']):
            return False
        return _servis({'is': 'siparis', 'id': s.get('dosya', '')}).get('error') == 'yok'
    kalan = [s for s in satislar() if not (s.get('siparis') and s['siparis'] in bitmemis) and not silinmis(s)]
    cikan = len(hepsi) - len(kalan)
    if yeni or cikan:
        set_collection('satislar', kalan + yeni)
    return len(yeni), cikan, bekleyen
