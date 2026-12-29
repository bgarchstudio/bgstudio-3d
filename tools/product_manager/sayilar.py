"""v3.3.202 Panelin "Sayılar" ekranı: ziyaret sayacının günlük toplamları ve elle girilen satışlar.

- Okuma adresi ve anahtarı bilgisayarda durur (LOCALAPPDATA/BGStudio3D/sayac.json); depoya ve siteye yazılmaz.
- Satışlar panelin kendi veritabanında 'satislar' adıyla tutulur; COLLECTIONS içinde olmadığı için siteye hiç çıkmaz.
"""
from datetime import date, datetime, timedelta
from html import unescape
from urllib.request import Request, urlopen
import json, re, uuid

from storage import APP_HOME, ROOT, create_db_backup, get_collection, set_collection

AYAR = APP_HOME / 'sayac.json'
URUN = re.compile(r'^/(?:urunler/[^/]+|nfc-qr/(?!google-yorum-qr)[^/]+|litofan-lamba|bebek-dogum-harfi|isimli-[a-z-]+|kisiye-ozel-3d-figur)/$')
KAYNAK = {'google': 'Google', 'instagram': 'Instagram', 'yapay-zeka': 'Yapay zekâ', 'facebook': 'Facebook', 'whatsapp': 'WhatsApp', 'arama': 'Diğer arama motorları',
          'shopier': 'Shopier', 'bgstudio': 'BG Studio siteleri', 'dogrudan': 'Doğrudan', 'diger': 'Diğer siteler'}

SAYFA = {'/litofan-lamba/': 'Fotoğraflı Litofan Lamba', '/bebek-dogum-harfi/': 'Bebek Doğum Harfi', '/isimli-kalemlik/': 'İsimli Kalemlik', '/isimli-makyaj-organizeri/': 'İsimli Makyaj Organizeri',
         '/isimli-taki-standi/': 'İsimli Takı Standı', '/kisiye-ozel-3d-figur/': 'Kişiye Özel 3D Figür', '/nfc-qr/hizli-baglanti/': 'Hızlı Bağlantı Standı', '/nfc-qr/masa-erisim-karti/': 'Masa Erişim Kartı',
         '/nfc-qr/restoran/': 'Restoran Sistemleri', '/nfc-qr/feedback/': 'Değerlendirme Standları'}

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
            'secenek': sorted(urunler.values(), key=str.casefold)}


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
    kalan = [s for s in hepsi if s['id'] != kimlik]
    if len(kalan) == len(hepsi):
        raise ValueError('Satış kaydı bulunamadı.')
    create_db_backup('satis-silmeden-once')
    set_collection('satislar', kalan)
