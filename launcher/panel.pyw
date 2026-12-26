"""BG Studio 3D panelini siyah pencere olmadan, kendi uygulama penceresinde açar.

- Panel açıksa yalnızca pencereyi getirir.
- Kapalıysa sunucuyu bu süreçte, görünmeden başlatır; "Paneli kapat" ya da bilgisayar kapanınca biter.
- Panelin kodu güncellendiyse eski sunucuyu kapatıp yenisini açar.
- Hata olursa Türkçe ileti kutusu çıkar; ayrıntı %LOCALAPPDATA%/BGStudio3D/panel.log dosyasındadır.
"""
import ctypes, json, msvcrt, os, subprocess, sys, threading, time, traceback, webbrowser
from pathlib import Path
from urllib.request import Request, urlopen

KOK = Path(__file__).resolve().parents[1]
SUNUCU = KOK / 'tools' / 'product_manager' / 'server.py'
VERI = Path(os.environ.get('LOCALAPPDATA') or Path.home()) / 'BGStudio3D'
PORTLAR = range(8765, 8780)


def pencere_ac(adres):
    for degisken in ('ProgramFiles(x86)', 'ProgramFiles'):
        edge = Path(os.environ.get(degisken, '')) / 'Microsoft' / 'Edge' / 'Application' / 'msedge.exe'
        if edge.exists():
            subprocess.Popen([str(edge), f'--app={adres}'], close_fds=True)
            return
    webbrowser.open(adres)


def acik_panel(port_bos):
    """Bu klasörün çalışan panelini bulur: (port, sunucunun okuduğu kodun zamanı)."""
    for port in PORTLAR:
        if port_bos(port):
            continue
        try:
            with urlopen(f'http://127.0.0.1:{port}/api/status', timeout=4) as yanit:
                durum = json.load(yanit)
            if Path(durum['root']).resolve() == KOK:
                return port, durum.get('code_mtime')
        except Exception:
            continue
    return None, None


def kapat(port):
    istek = Request(f'http://127.0.0.1:{port}/api/shutdown', data=b'{}', headers={'Content-Type': 'application/json'}, method='POST')
    with urlopen(istek, timeout=200) as yanit:   # süren site üretimi varsa bitmesini bekler
        yanit.read()


def ana():
    VERI.mkdir(parents=True, exist_ok=True)
    kilit = open(VERI / 'panel.lock', 'a+b')
    for _ in range(300):   # çift tıklama: ikinci açılış ilkinin hazır olmasını bekler
        try:
            kilit.seek(0)
            msvcrt.locking(kilit.fileno(), msvcrt.LK_NBLCK, 1)
            break
        except OSError:
            time.sleep(.1)
    # pythonw'de çıktı akışı yoktur; sunucu kayıtları dosyaya gider.
    gunluk = open(VERI / 'panel.log', 'a', encoding='utf-8', buffering=1)
    if gunluk.tell() > 1_000_000:
        gunluk.truncate(0)
    sys.stdout = sys.stderr = gunluk
    print(time.strftime('\n--- %Y-%m-%d %H:%M:%S'))

    sys.path.insert(0, str(SUNUCU.parent))
    import server
    port, kod = acik_panel(server._port_bos)
    if port and kod == server.CODE_MTIME:
        pencere_ac(f'http://127.0.0.1:{port}/')
        return
    if port:
        kapat(port)

    def hazir(adres):
        kilit.close()   # kilidi bırak: sonraki tıklamalar bu paneli bulsun
        import pencere
        threading.Thread(target=pencere.izle, args=('panel', '127.0.0.1_'), daemon=True).start()   # pencere son bırakıldığı yerde açılır
        pencere_ac(adres)

    server.run(hazir)


if __name__ == '__main__':
    try:
        ana()
    except Exception as hata:
        traceback.print_exc()
        ctypes.windll.user32.MessageBoxW(
            None, f'Panel açılamadı.\n\n{hata}\n\nBu pencerenin fotoğrafını Claude’a gönderebilirsin.', 'BG Studio 3D Yönetici', 0x10)
