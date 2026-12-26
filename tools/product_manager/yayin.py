"""Panelden yayın: hazır siteyi kaydeder, GitHub'a gönderir, canlıya çıkmasını bekler.

Kurallar
- Yalnızca kullanıcı panelde "Siteye yayınla"ya basınca çalışır.
- .github/ altındaki yerel değişiklik (iş akışı kaydı) hiçbir zaman gönderilmez; yerelde kalır.
- Araç dosyalarında bitmemiş iş, tanınmayan yeni dosya, uzakta yeni kayıt ya da gizli anahtar varsa durur.
- Yerel geçmiş ancak gönderme başarılı olunca güncellenir; önceki hâli refs/yedek/ altında saklanır.
"""
from pathlib import Path
import json, os, re, subprocess, tempfile, time, urllib.request

DEPO = 'bgarchstudio/bgstudio-3d'
UZAK, DAL = 'origin', 'main'
ARAC_KLASORLERI = ('tools/', 'launcher/', '.github/')
# Site üretiminin kendisinin yazdığı dosyalar; bitmemiş iş sayılmaz.
URETILEN_ARAC_DOSYALARI = ('tools/product_manager/sitemap_lastmod.json', 'tools/product_manager/reports/')


class YayinHatasi(Exception):
    """Kullanıcıya olduğu gibi gösterilen, Türkçe hata."""


def git(kok, *args, env=None, hata=None, ham=False):
    son = subprocess.run(['git', *args], cwd=kok, capture_output=True, stdin=subprocess.DEVNULL,
                         env={**os.environ, 'GIT_TERMINAL_PROMPT': '0', **(env or {})},
                         creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0))
    if son.returncode:
        ayrinti = (son.stderr or son.stdout).decode('utf-8', 'replace').strip()
        if 'could not read Username' in ayrinti or 'Authentication failed' in ayrinti:
            raise YayinHatasi('Bu bilgisayarda GitHub girişi yapılmamış; site değişmedi. Terminalde “gh auth login” ile bir kez giriş yap, sonra yeniden dene.')
        raise YayinHatasi(f'{hata or "Git komutu çalışmadı: " + args[0]}\n{ayrinti[-600:]}')
    if ham:
        return son.stdout
    metin = son.stdout.decode('utf-8', 'replace')
    return metin if '-z' in args else metin.strip()   # -z çıktısında baştaki boşluk durum kodunun parçasıdır


def _satirlar(metin):
    return [s for s in metin.split('\0') if s]


def _degisenler(kok):
    """Kaydedilmemiş dosyalar: [(durum, yol)]; durum '??' yeni, 'D' silinmiş, 'M' değişmiş."""
    sonuc = []
    for satir in _satirlar(git(kok, 'status', '--porcelain', '-z', '--no-renames', '--untracked-files=all')):
        kod, yol = satir[:2], satir[3:]
        sonuc.append(('??' if kod == '??' else 'D' if 'D' in kod else 'M', yol))
    return sonuc


def _engeller(kok, degisen):
    arac = [y for _, y in degisen if y.startswith(ARAC_KLASORLERI) and not y.startswith(URETILEN_ARAC_DOSYALARI)]
    if arac:
        return ('Sitenin kodunda henüz bitmemiş bir değişiklik var. Claude işi bitirip kaydettikten sonra yayınlayabilirsin.\n'
                + ', '.join(arac[:4]))
    # Depo herkese açık: klasöre yanlışlıkla konan dosya yayına karışmasın.
    taninan = {y.split('/')[0] for y in _satirlar(git(kok, 'ls-files', '-z'))}
    yabanci = [y for d, y in degisen if d == '??' and y.split('/')[0] not in taninan]
    if yabanci:
        return ('Site klasöründe tanımadığım dosya var; yanlışlıkla yayınlanmasın diye durdum: '
                + ', '.join(yabanci[:4]))
    return ''


def _bekleyenler(kok):
    return [s.split('\t', 1) for s in git(kok, 'log', '--reverse', '--format=%H%x09%s', f'{UZAK}/{DAL}..HEAD').splitlines() if s]


def ozet(kok, urun_adlari=None):
    """Yayına ne gideceğini söyler; hiçbir şeyi değiştirmez."""
    kok, adlar = Path(kok), urun_adlari or {}
    degisen = _degisenler(kok)
    yollar = {y: d for d, y in degisen}
    parca = _satirlar(git(kok, 'diff', '--name-status', '--no-renames', '-z', f'{UZAK}/{DAL}', 'HEAD'))
    for durum, yol in zip(parca[::2], parca[1::2]):
        yollar.setdefault(yol, {'A': '??', 'D': 'D'}.get(durum, 'M'))
    site = {y: d for y, d in yollar.items() if not y.startswith(ARAC_KLASORLERI)}
    yeni, silinen = [], []
    for yol, durum in site.items():
        m = re.fullmatch(r'urunler/([^/]+)/index\.html', yol)
        if m and durum != 'M':
            (yeni if durum == '??' else silinen).append(adlar.get(m[1], m[1]))
    return {
        'degisiklik': bool(site),
        'yeni_urunler': sorted(yeni), 'kaldirilan_urunler': sorted(silinen),
        'sayfa': sum(y.endswith('.html') for y in site),
        'gorsel': sum(y.lower().endswith(('.webp', '.jpg', '.jpeg', '.png', '.svg', '.avif')) for y in site),
        # Claude'un yerelde kaydedip henüz yayınlanmamış işleri; düğme bunları da gönderir.
        'bekleyen_isler': [baslik for sha, baslik in _bekleyenler(kok) if not _yalniz_is_akisi(kok, sha)],
        'engel': _engeller(kok, degisen),
    }


def _dosyalari(kok, sha):
    return _satirlar(git(kok, 'show', '--format=', '--name-only', '--no-renames', '-z', sha))


def _yalniz_is_akisi(kok, sha):
    yollar = _dosyalari(kok, sha)
    return bool(yollar) and all(y.startswith('.github/') for y in yollar)


def _kopya_kayit(kok, sha, agac, ust):
    """Bir kaydı yeni ağaç ve üstle, yazarı ve iletisiyle birlikte yeniden yazar (çalışma klasörüne dokunmaz)."""
    ad, posta, tarih = git(kok, 'show', '-s', '--format=%an%n%ae%n%aI', sha).split('\n')
    ileti = git(kok, 'show', '-s', '--format=%B', sha)
    return git(kok, 'commit-tree', agac, '-p', ust, '-m', ileti,
               env={'GIT_AUTHOR_NAME': ad, 'GIT_AUTHOR_EMAIL': posta, 'GIT_AUTHOR_DATE': tarih})


def _is_akissiz_agac(kok, sha, taban):
    """sha'nın ağacı, .github klasörü uzaktakiyle aynı olacak şekilde."""
    with tempfile.TemporaryDirectory() as gecici:
        env = {'GIT_INDEX_FILE': str(Path(gecici) / 'index')}
        git(kok, 'read-tree', sha, env=env)
        git(kok, 'rm', '--cached', '-r', '-q', '--ignore-unmatch', '--', '.github', env=env)
        if git(kok, 'ls-tree', taban, '.github'):
            git(kok, 'read-tree', '--prefix=.github/', f'{taban}:.github', env=env)
        return git(kok, 'write-tree', env=env)


def _gonderilecek(kok, taban, bas):
    """İş akışı değişikliği içermeyen gönderilecek zinciri ve yerelde kalacak yeni ucu verir."""
    if git(kok, 'rev-list', '--merges', f'{taban}..{bas}'):
        raise YayinHatasi('Yerel geçmişte birleştirme kaydı var; bunu Claude yayınlasın.')
    if not git(kok, 'diff', '--name-only', taban, bas, '--', '.github'):
        return bas, bas
    ust, akis = taban, None
    for sha in git(kok, 'rev-list', '--reverse', f'{taban}..{bas}').splitlines():
        if any(y.startswith('.github/') for y in _dosyalari(kok, sha)):
            akis = sha
        agac = _is_akissiz_agac(kok, sha, taban)
        if agac != git(kok, 'rev-parse', f'{ust}^{{tree}}'):
            ust = _kopya_kayit(kok, sha, agac, ust)
    # Yeni yerel uç: aynı ağaç, üstünde yalnızca iş akışı farkı. Çalışma klasörü ve dizin değişmez.
    return ust, _kopya_kayit(kok, akis, git(kok, 'rev-parse', f'{bas}^{{tree}}'), ust)


def _gizli_kontrol(kok, taban, uc, gizli_dosya):
    if not gizli_dosya or not Path(gizli_dosya).exists():
        return
    anahtar = re.sub(rb'\s', b'', Path(gizli_dosya).read_bytes())
    if len(anahtar) > 10 and anahtar in git(kok, 'log', '-p', '--text', '--format=%B', f'{taban}..{uc}', ham=True):
        raise YayinHatasi('Yayına gidecek dosyalardan birinde gizli anahtar geçiyor. Hiçbir şey gönderilmedi; Claude’a haber ver.')


def gonder(kok, baslik, gizli_dosya=None, ilerle=lambda asama: None):
    """Kaydeder ve gönderir. Gönderilen kaydın kimliğini, gönderecek bir şey yoksa None döndürür."""
    kok = Path(kok)
    if git(kok, 'branch', '--show-current') != DAL:
        raise YayinHatasi(f'Site klasörü "{DAL}" dalında değil; bunu Claude yayınlasın.')
    ilerle('kontrol')
    git(kok, 'fetch', '-q', UZAK, DAL, hata='GitHub’a ulaşılamadı. İnternet bağlantını kontrol edip yeniden dene.')
    taban = git(kok, 'rev-parse', f'{UZAK}/{DAL}')
    if git(kok, 'rev-list', '--count', f'HEAD..{taban}') != '0':
        raise YayinHatasi('GitHub’da bu bilgisayarda olmayan yeni bir kayıt var. Üstüne yazmamak için durdum; bunu Claude yayınlasın.')
    degisen = _degisenler(kok)
    engel = _engeller(kok, degisen)
    if engel:
        raise YayinHatasi(engel)
    if degisen:
        ilerle('kaydet')
        git(kok, 'add', '-A')
        if git(kok, 'diff', '--cached', '--name-only'):
            git(kok, 'commit', '-q', '-m', baslik, hata='Değişiklikler kaydedilemedi; hiçbir şey gönderilmedi.')
    bas = git(kok, 'rev-parse', 'HEAD')
    uc, yeni_yerel = _gonderilecek(kok, taban, bas)
    if uc == taban:
        return None
    _gizli_kontrol(kok, taban, uc, gizli_dosya)
    git(kok, 'update-ref', f'refs/yedek/panel-{time.strftime("%Y%m%d-%H%M%S")}', bas)
    ilerle('gonder')
    git(kok, 'push', '-q', UZAK, f'{uc}:refs/heads/{DAL}', hata='GitHub’a gönderilemedi; site değişmedi.')
    if yeni_yerel != bas:
        git(kok, 'update-ref', '-m', 'panelden yayın', f'refs/heads/{DAL}', yeni_yerel, bas)
    return uc


def canliyi_bekle(sha, sure=240):
    """GitHub'ın siteyi yayınlamasını bekler. True: yayında, False: yayın hata verdi, None: süre doldu / öğrenilemedi."""
    adres = f'https://api.github.com/repos/{DEPO}/actions/runs?head_sha={sha}&per_page=1'
    bitis = time.time() + sure
    while time.time() < bitis:
        time.sleep(8)
        try:
            istek = urllib.request.Request(adres, headers={'User-Agent': 'site-paneli', 'Accept': 'application/vnd.github+json'})
            with urllib.request.urlopen(istek, timeout=12) as yanit:
                calisma = (json.load(yanit).get('workflow_runs') or [{}])[0]
        except Exception:
            continue
        if calisma.get('status') == 'completed':
            return calisma.get('conclusion') == 'success'
    return None
