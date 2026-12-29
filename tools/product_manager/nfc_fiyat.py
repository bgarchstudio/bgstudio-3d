"""NFC + QR fiyat listesi: site, teklif formu, asistan ve panel yalnız bu dosyadan okur.

Kaynak: BG Studio - NFC/3D-SITE-NFC-GUNCELLEME.md (2027 listesi, NFC sistemi 12.14.721).
Fiyatlar her şey dahildir: QR, logo çizimi ve restoranda dijital menü ile web sitesi ayrıca toplanmaz.
Panelden değişen fiyat bu listenin üstüne yazılır; boş bırakılan alan listeye döner.
"""
YIL = '2027'
MASALAR = (10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 110, 120)
RESTORAN_OZEL = tuple(n for n in MASALAR if n > 20)
STANDLAR = (5, *MASALAR)
KARTLAR = (*range(10, 61, 5), *range(70, 121, 10))
# Masa Erişim Kartı: anahtar -> (ad, karttaki QR, karttaki NFC, 10 kart, 60'a kadar her 5 kart, sonra her 10 kart, 10 kartın yenilemesi)
KART_MODEL = {'qr-duo': ('QR Duo', 2, 0, 11900, 4000, 6000, 2900), 'qr-trio': ('QR Trio', 3, 0, 12900, 5000, 8000, 3400),
              'hybrid-duo': ('Hybrid Duo', 2, 2, 16900, 6000, 10000, 3900), 'hybrid-trio': ('Hybrid Trio', 3, 3, 18900, 7000, 12000, 4400)}
PAKETLER = ('baslangic', 'profesyonel', 'premium', 'hizli_stand', 'hizli_stand_4')


def _satis(n, ilk, adim):
    """10'luk paketten 60'a kadar her 5'te adım, sonra adımın 1.000 TL eksiği."""
    return ilk + (min(n, 60) - 10) // 5 * adim + max(0, n - 60) // 5 * (adim - 1000)


def _yenileme(n, ilk, yirmibes):
    return ilk + (n - 10) // 5 * 2000 if n <= 20 else yirmibes + (n - 25) // 5 * 1000


def _feedback(ilk, adim, bes, nfc):
    return {str(n): {'stands': n, 'nfc': n * nfc, 'price': bes if n == 5 else _satis(n, ilk, adim), 'renewal': 3900 if n == 5 else _yenileme(n, 4900, 9900)} for n in STANDLAR}


def kart_grubu(model):
    return f"card_{model.replace('-', '_')}_packages"


def _kart(qr, nfc, ilk, adim, adim10, yenileme):
    return {str(n): {'cards': n, 'qr': n * qr, 'nfc': n * nfc, 'price': ilk + (min(n, 60) - 10) // 5 * adim + max(0, n - 60) // 10 * adim10, 'renewal': yenileme + (n - 10) * 100} for n in KARTLAR}


def varsayilan():
    masa = {n: {'price': _satis(n, 28900, 8000), 'renewal': _yenileme(n, 6900, 12900)} for n in MASALAR}
    return {'active_year': YIL, 'years': {YIL: {
        'packages': {'baslangic': masa[10], 'profesyonel': masa[15], 'premium': masa[20], 'hizli_stand': {'price': 3900, 'renewal': 1290}, 'hizli_stand_4': {'price': 4900, 'renewal': 1590}},
        'special_restaurant_packages': {str(n): {'tables': n, 'nfc': n * 3, **masa[n]} for n in RESTORAN_OZEL},
        'feedback_duo_packages': _feedback(20900, 7000, 13900, 2),
        'feedback_trio_packages': _feedback(22900, 8000, 14900, 3),
        **{kart_grubu(k): _kart(*v[1:]) for k, v in KART_MODEL.items()},
        # Sonradan alınan tekli stand ve kart (en çok 4), Duo'ya, Trio'ya (trio_menu) ve karta (card_menu) eklenen dijital menü; _25: 25 adet ve üzeri. Yılda 2 haktan sonraki menü düzenlemesi, Kasa Wi-Fi standı, 3'lü standda ücretsiz haktan sonraki WhatsApp ya da IBAN değişikliği (link_edit). renewal yıllık yenilemeye eklenir.
        'extras': {'restaurant_stand': {'price': 1990, 'renewal': 400}, 'duo_stand': {'price': 1690, 'renewal': 400}, 'trio_stand': {'price': 1990, 'renewal': 400},
                   'trio_menu': {'price': 8000, 'renewal': 2000}, 'trio_menu_25': {'price': 8000, 'renewal': 3000}, 'menu_edit': {'price': 1000, 'renewal': None},
                   **{f"card_{k.replace('-', '_')}": {'price': p, 'renewal': 100} for k, p in (('qr-duo', 990), ('qr-trio', 1190), ('hybrid-duo', 1490), ('hybrid-trio', 1690))},
                   'card_menu': {'price': 8000, 'renewal': 2000}, 'card_menu_25': {'price': 8000, 'renewal': 3000}, 'link_edit': {'price': 490, 'renewal': None}, 'wifi_stand': {'price': 1290, 'renewal': None}, 'wifi_stand_card': {'price': 990, 'renewal': None}},
    }}}


def temizle(gelen, simdiki=None, para=None):
    """Kaydı bu yılın düzenine getirir; eski yıllar ve ayrı QR, menü, logo bedelleri kayıttan düşer."""
    def yil(kaynak):
        yillar = kaynak.get('years') if isinstance(kaynak, dict) else None
        return yillar[YIL] if isinstance(yillar, dict) and isinstance(yillar.get(YIL), dict) else {}

    para = para or (lambda v: None if v in (None, '') else int(v))
    liste = varsayilan()
    for grup, satirlar in liste['years'][YIL].items():
        for anahtar, satir in satirlar.items():
            for alan in ('price', 'renewal'):
                for kaynak in (yil(gelen), yil(simdiki)):
                    kayit = (kaynak.get(grup) or {}).get(anahtar) if isinstance(kaynak.get(grup), dict) else None
                    deger = para(kayit.get(alan)) if isinstance(kayit, dict) else None
                    if deger is not None:
                        satir[alan] = deger
                        break
    return liste


def aktif(kayit):
    return {'year': YIL, **temizle(kayit)['years'][YIL]}


def ilk(fiyat, grup):
    """En küçük hazır paket: 'başlayan fiyatlarla' yazılan tutar."""
    return min((fiyat.get(grup) or {}).values(), key=lambda r: r.get('stands') or r.get('tables') or r.get('cards') or 0, default={})
