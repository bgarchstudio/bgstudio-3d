"""Edge uygulama penceresini son bırakılan yerinde ve boyutunda açtırır.

Edge konumu kaydeder ama adresinde nokta olan pencerelerde (127.0.0.1, .html) geri okuyamaz; bu yüzden burada tutulur.
Pencere, Edge'in ona verdiği uygulama kimliğinden tanınır. Kayıt: %LOCALAPPDATA%/BGStudio3D/pencere-<ad>.json
"""
import ctypes, json, os, time
from ctypes import wintypes as w
from pathlib import Path

KLASOR = Path(os.environ.get('BG_PENCERE_KLASORU') or Path(os.environ.get('LOCALAPPDATA') or Path.home()) / 'BGStudio3D')
u, sh, ole = ctypes.WinDLL('user32'), ctypes.WinDLL('shell32'), ctypes.WinDLL('ole32')


class Yerlesim(ctypes.Structure):
    _fields_ = [('boy', w.UINT), ('bayrak', w.UINT), ('goster', w.UINT), ('kucuk', w.POINT), ('buyuk', w.POINT), ('normal', w.RECT)]


class Anahtar(ctypes.Structure):
    _fields_ = [('kimlik', ctypes.c_byte * 16), ('no', w.DWORD)]


class Deger(ctypes.Structure):
    _fields_ = [('tur', ctypes.c_ushort), ('bos', ctypes.c_ushort * 3), ('metin', ctypes.c_void_p), ('ek', ctypes.c_void_p)]


def _guid(metin):
    g = (ctypes.c_byte * 16)()
    ole.CLSIDFromString(ctypes.c_wchar_p(metin), g)
    return g


_KUTU = _guid('{886D8EEB-8CF2-4446-8D02-CDBA1DBDCF99}')
_AD = Anahtar(_guid('{9F4C2855-9F79-4B39-A8D0-E1D42DE1D5F3}'), 5)
_GEZ = ctypes.WINFUNCTYPE(w.BOOL, w.HWND, w.LPARAM)
sh.SHGetPropertyStoreForWindow.argtypes = [w.HWND, ctypes.c_void_p, ctypes.POINTER(ctypes.c_void_p)]
u.EnumWindows.argtypes = [_GEZ, w.LPARAM]
u.MonitorFromRect.argtypes, u.MonitorFromRect.restype = [ctypes.POINTER(w.RECT), w.DWORD], w.HMONITOR
u.SetWindowPos.argtypes = [w.HWND, w.HWND, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int, w.UINT]
for _f in ('IsWindow', 'IsWindowVisible', 'IsIconic', 'IsZoomed'):
    getattr(u, _f).argtypes = [w.HWND]


def kimlik(h):
    """Pencerenin görev çubuğu kimliği ("MSEdge…"); okunamazsa boş."""
    p, d = ctypes.c_void_p(), Deger()
    if sh.SHGetPropertyStoreForWindow(h, _KUTU, ctypes.byref(p)) or not p:
        return ''
    tablo = ctypes.cast(ctypes.cast(p, ctypes.POINTER(ctypes.c_void_p))[0], ctypes.POINTER(ctypes.c_void_p))
    try:
        ctypes.WINFUNCTYPE(ctypes.c_long, ctypes.c_void_p, ctypes.c_void_p, ctypes.c_void_p)(tablo[5])(p, ctypes.byref(_AD), ctypes.byref(d))
        return ctypes.wstring_at(d.metin) if d.tur == 31 and d.metin else ''
    finally:
        ole.PropVariantClear(ctypes.byref(d))
        ctypes.WINFUNCTYPE(ctypes.c_ulong, ctypes.c_void_p)(tablo[2])(p)


def pencereler(parca):
    bulunan, sinif = [], ctypes.create_unicode_buffer(40)

    def bak(h, _):
        if u.IsWindowVisible(h):
            u.GetClassNameW(w.HWND(h), sinif, 40)
            if sinif.value == 'Chrome_WidgetWin_1' and parca in kimlik(h):
                bulunan.append(h)
        return True
    u.EnumWindows(_GEZ(bak), 0)
    return bulunan


def durum(h):
    """{'yer': [sol, üst, sağ, alt], 'tam': ekranı kaplıyor mu}. Simge durumunda ya da tam ekranda (F11) None."""
    if u.IsIconic(h):
        return None
    if u.IsZoomed(h):
        y = Yerlesim(boy=ctypes.sizeof(Yerlesim))
        u.GetWindowPlacement(w.HWND(h), ctypes.byref(y))
        r = y.normal
    else:
        r = w.RECT()
        u.GetWindowRect(w.HWND(h), ctypes.byref(r))
        if (r.left, r.top) == (0, 0) and (r.right, r.bottom) == (u.GetSystemMetrics(0), u.GetSystemMetrics(1)):
            return None
    return {'yer': [r.left, r.top, r.right, r.bottom], 'tam': bool(u.IsZoomed(h))}


def yerlestir(h, d):
    r = w.RECT(*d['yer'])
    if r.right - r.left < 200 or r.bottom - r.top < 150 or not u.MonitorFromRect(ctypes.byref(r), 0):
        return   # kayıt bozuk ya da o ekran artık takılı değil
    if d['tam']:
        y = Yerlesim(boy=ctypes.sizeof(Yerlesim), goster=3, normal=r)
        u.SetWindowPlacement(w.HWND(h), ctypes.byref(y))
        return
    if u.IsZoomed(h):
        u.ShowWindow(w.HWND(h), 9)
    u.SetWindowPos(h, None, r.left, r.top, r.right - r.left, r.bottom - r.top, 0x14)


def izle(ad, parca, kapaninca_bit=False):
    """Kimliğinde `parca` geçen pencereleri izler: açılanı son yerine koyar, yer değiştikçe kaydeder."""
    try:
        u.SetThreadDpiAwarenessContext(ctypes.c_void_p(-4))   # çok ekranlı kurulumda gerçek piksel
    except AttributeError:
        pass
    dosya = KLASOR / f'pencere-{ad}.json'
    try:
        kayit = json.loads(dosya.read_text(encoding='utf-8'))
        assert len(kayit['yer']) == 4 and 'tam' in kayit
    except Exception:
        kayit = None
    taninan, aday, basla, gorulen = {}, None, time.monotonic(), 0
    while True:
        simdi, acik = time.monotonic(), pencereler(parca)
        for h in acik:
            if h not in taninan:
                taninan[h] = simdi
                if kayit and len(acik) == 1:      # ikinci pencere ilkinin tam üstüne binmesin
                    yerlestir(h, kayit)
            elif simdi - taninan[h] < .9:         # Edge açılırken kendi yerini de dener; ilk anda bizimki geçerli
                if kayit and len(acik) == 1 and durum(h) != kayit and not u.GetAsyncKeyState(1) & 0x8000:
                    yerlestir(h, kayit)
            elif h == acik[0]:                    # en öndeki pencere
                d = durum(h)
                if d and d != kayit and d == aday:   # sürükleme bitti
                    kayit = d
                    try:
                        KLASOR.mkdir(parents=True, exist_ok=True)
                        dosya.write_text(json.dumps(d), encoding='utf-8')
                    except OSError:
                        pass
                aday = d
        taninan = {h: t for h, t in taninan.items() if h in acik}
        if acik:
            gorulen = simdi
        elif kapaninca_bit and simdi - (gorulen or basla) > (2 if gorulen else 60):
            return
        yeni = any(simdi - t < .9 for t in taninan.values())
        time.sleep(.05 if yeni else .3 if acik else .12)
