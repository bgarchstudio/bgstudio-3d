"""v3.3.137 · İşletmelerin BG Studio NFC ile kazandığı Google yorumu ve toplam okutma.

Sayılar elle girilmez. Kaynak: NFC sisteminin herkese açık toplamları (KAYNAK). Derlemede taze sayı alınıp
data/nfc_kazanim.json içine yazılır; ulaşılamazsa dosyadaki son sayı kalır. Yayındaki sayfada da assets/js/main.js
aynı adresten güncel sayıyı alır; yazılı sayı yedektir.

Yeni işletme: NFC projesinde src/24-showcase.js listesine kısa adı eklenir. İki sistemdeki kısa ad farklıysa ESLEME'ye yazılır.
"""
import html
import json
import os
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DOSYA = ROOT / 'data' / 'nfc_kazanim.json'
KAYNAK = 'https://nfc.bgstudio.com.tr/kazanim.json'
ESLEME = {'circolo-kusadasi': 'circolo', 'luckyland-kusadasi': 'luckyland'}
UYGULANMADI = {'luckyland'}   # NFC tasarımı yapıldı ama işletmede kullanılmadı: kazanım gösterilmez
EN_AZ_OKUTMA = 50   # bunun altındaki okutma sayısı gösterilmez (main.js ile aynı)
_veri = None


def _sayi(value):
    return int(value) if isinstance(value, (int, float)) and value >= 0 else None


def _oku():
    try:
        return json.loads(DOSYA.read_text(encoding='utf-8')).get('isletmeler') or {}
    except Exception:
        return {}


def veri():
    global _veri
    if _veri is None:
        eski = _oku()
        try:
            istek = urllib.request.Request(os.environ.get('BG_KAZANIM_KAYNAK') or KAYNAK, headers={'User-Agent': 'Mozilla/5.0 (3D site derlemesi)'})
            with urllib.request.urlopen(istek, timeout=6) as yanit:
                yeni = json.loads(yanit.read().decode('utf-8')).get('isletmeler') or {}
        except Exception:
            yeni = {}
        _veri = {**eski, **yeni}
        if yeni and _veri != eski:
            DOSYA.write_text(json.dumps({'isletmeler': _veri}, ensure_ascii=False, indent=1, sort_keys=True) + '\n', encoding='utf-8')
    return _veri


def anahtar(slug):
    slug = str(slug or '')
    return ESLEME.get(slug, slug)


def sayilar(slug):
    """{'bas','simdi','fark','okutma'}; gösterilecek bir şey yoksa None."""
    if anahtar(slug) in UYGULANMADI:
        return None
    row = veri().get(anahtar(slug)) or {}
    bas, simdi, okutma = _sayi(row.get('bas')), _sayi(row.get('simdi')), _sayi(row.get('okutma')) or 0
    fark = simdi - bas if bas is not None and simdi is not None else 0
    if fark <= 0 and okutma < EN_AZ_OKUTMA:
        return None
    return {'bas': bas, 'simdi': simdi, 'fark': max(0, fark), 'okutma': okutma}


def tr(value):
    return f'{int(value or 0):,}'.replace(',', '.')


def _gizli(durum):
    return '' if durum else ' hidden'


def kart(slug):
    """Referans kartındaki satır."""
    s = sayilar(slug)
    if not s:
        return ''
    yorum, okutma = s['fark'] > 0, s['okutma'] >= EN_AZ_OKUTMA
    return (f'<div class="case-gain" data-kazanim="{html.escape(anahtar(slug))}"><p class="case-stats">'
            f'<span data-k-yorum{_gizli(yorum)}><b data-k="fark">+{tr(s["fark"])}</b> Google yorumu</span>'
            f'<span data-k-okutma{_gizli(okutma)}><b data-k="okutma">{tr(s["okutma"])}</b> okutma</span></p>'
            f'<p class="case-path" data-k-yorum{_gizli(yorum)}><span data-k="bas">{tr(s["bas"])}</span> yorumla başladı, bugün <span data-k="simdi">{tr(s["simdi"])}</span>.</p></div>')


def proje(slug):
    """Proje sayfasındaki koyu bölüm."""
    s = sayilar(slug)
    if not s:
        return ''
    yorum, okutma = s['fark'] > 0, s['okutma'] >= EN_AZ_OKUTMA
    kutu = lambda ad, deger, etiket, tur, acik: f'<article data-k-{tur}{_gizli(acik)}><strong data-k="{ad}">{deger}</strong><span>{etiket}</span></article>'
    return (f'<section class="section-pad-sm shell"><div class="project-metrics" data-kazanim="{html.escape(anahtar(slug))}"><div><p class="eyebrow">PANEL VERİSİ</p>'
            '<h2>BG Studio NFC’ye geçtikten sonra.</h2><p>Sayılar BG Studio NFC sisteminden otomatik güncellenir. Başlangıç, işletmenin sisteme geçtiği günkü Google yorum sayısıdır.</p></div>'
            '<div class="project-metric-grid">'
            + kutu('fark', '+' + tr(s['fark']), 'Yeni Google yorumu', 'yorum', yorum)
            + kutu('okutma', tr(s['okutma']), 'Toplam okutma', 'okutma', okutma)
            + kutu('bas', tr(s['bas']), 'Başlangıçtaki yorum', 'yorum', yorum)
            + kutu('simdi', tr(s['simdi']), 'Bugünkü yorum', 'yorum', yorum)
            + '</div></div></section>')


def toplam(sluglar, prefix):
    """Referansların altındaki toplam ve çağrı."""
    rows = [(anahtar(x), sayilar(x)) for x in sluglar]
    rows = [(k, s) for k, s in rows if s and s['fark'] > 0]
    if len(rows) < 2:
        return ''
    return (f'<aside class="case-total" data-kazanim-toplam="{html.escape(",".join(k for k, _ in rows))}">'
            f'<p class="case-total-n"><b data-k="toplam">+{tr(sum(s["fark"] for _, s in rows))}</b><span>Google yorumu</span></p>'
            f'<div><h3>BG Studio ile siz de kazanın.</h3><p>Yukarıdaki <span data-k="adet">{len(rows)}</span> işletmenin BG Studio NFC’ye geçtiğinden beri kazandığı toplam yorum. Sayılar sistemden otomatik güncellenir.</p></div>'
            f'<a class="primary-cta" href="{prefix}teklif/?tur=nfc&amp;paket=baslangic">Teklif al ↗</a></aside>')
