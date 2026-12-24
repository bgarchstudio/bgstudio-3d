"""V3.3.129: styles.min.css içinden, sitede hiçbir yerde geçmeyen sınıf ve kimliklere ait kuralları ayıklar.

Kaynak styles.css değişmez; ayıklama her üretimde yeniden yapıldığı için yeni eklenen bir sınıfın kuralı kendiliğinden döner.
Bir seçici ancak içindeki bir sınıf/kimlik HTML'de ve JS'de hiç geçmiyorsa atılır. :is() ve :where() listeleri
kısaltılmaz (öncelik sırası değişmesin), yalnızca bütün seçenekleri ölüyse seçici atılır. :not() içi hiç sayılmaz."""
import re

ADLAR = re.compile(r'(?<![\w-])[.#](-?[A-Za-z_][\w-]*)')


def kullanilanlar(root):
    adlar, onekler, sonekler = set(), set(), set()
    kelime = re.compile(r'[A-Za-z_][\w-]*')
    for path in root.rglob('*.html'):
        if 'tools' in path.relative_to(root).parts:
            continue
        text = path.read_text(encoding='utf-8')
        for m in re.finditer(r'\b(?:class|id)=(?:"([^"]*)"|\'([^\']*)\')', text):
            adlar.update((m.group(1) or m.group(2) or '').split())
        for m in re.finditer(r'<script\b(?![^>]*application/)[^>]*>(.*?)</script>', text, flags=re.S | re.I):
            adlar.update(kelime.findall(m.group(1)))
    for path in (root / 'assets' / 'js').glob('*.js'):
        text = path.read_text(encoding='utf-8')
        adlar.update(kelime.findall(text))
        onekler.update(re.findall(r'([A-Za-z][\w-]*[-_])\$\{', text))
        onekler.update(re.findall(r'([A-Za-z][\w-]*[-_])[\'"`]\s*\+', text))
        sonekler.update(x for x in re.findall(r'\}([-_][\w-]+)', text))
    return adlar, tuple(onekler), tuple(sonekler)


def _bol(text):
    """Üst düzey virgüllerden böler."""
    out, derinlik, bas, tirnak = [], 0, 0, ''
    for i, ch in enumerate(text):
        if tirnak:
            if ch == tirnak:
                tirnak = ''
        elif ch in '"\'':
            tirnak = ch
        elif ch in '([':
            derinlik += 1
        elif ch in ')]':
            derinlik -= 1
        elif ch == ',' and not derinlik:
            out.append(text[bas:i])
            bas = i + 1
    out.append(text[bas:])
    return out


def _kapanis(text, i):
    derinlik = 0
    while i < len(text):
        if text[i] == '(':
            derinlik += 1
        elif text[i] == ')':
            derinlik -= 1
            if not derinlik:
                return i
        i += 1
    return len(text) - 1


def _yasiyor(secici, var):
    while True:
        m = re.search(r':(not|has|is|where|-webkit-any|nth-child|nth-last-child)\(', secici)
        if not m:
            break
        son = _kapanis(secici, m.end() - 1)
        ic = secici[m.end():son]
        if m.group(1) in ('is', 'where') and not any(_yasiyor(x, var) for x in _bol(ic)):
            return False
        secici = secici[:m.start()] + secici[son + 1:]
    secici = re.sub(r'\[[^\]]*\]', '', secici)
    return all(var(ad) for ad in ADLAR.findall(secici))


def ayikla(css, root):
    adlar, onekler, sonekler = kullanilanlar(root)
    var = lambda ad: ad in adlar or ad.startswith(onekler) or (bool(sonekler) and ad.endswith(sonekler))
    atilan = 0

    def blok(i):
        """css[i:] içindeki kuralları } görene kadar okur."""
        nonlocal atilan
        out = []
        n = len(css)
        while i < n:
            if css[i] == '}':
                return ''.join(out), i + 1
            j, tirnak, par = i, '', 0
            while j < n:                      # başlık: { ya da ; görene kadar
                ch = css[j]
                if tirnak:
                    if ch == '\\':
                        j += 1
                    elif ch == tirnak:
                        tirnak = ''
                elif ch in '"\'':
                    tirnak = ch
                elif ch == '(':
                    par += 1
                elif ch == ')':
                    par -= 1
                elif not par and ch in '{;}':
                    break
                j += 1
            if j >= n or css[j] == '}':
                out.append(css[i:j])
                i = j
                continue
            if css[j] == ';':
                out.append(css[i:j + 1])
                i = j + 1
                continue
            bas = css[i:j].strip()
            if re.match(r'@(media|supports|container|layer|scope)\b', bas):
                ic, i = blok(j + 1)
                if ic.strip():
                    out.append(bas + '{' + ic + '}')
                else:
                    atilan += 1
                continue
            k, der, tirnak = j, 0, ''
            while k < n:                      # gövde sonu
                ch = css[k]
                if tirnak:
                    if ch == '\\':
                        k += 1
                    elif ch == tirnak:
                        tirnak = ''
                elif ch in '"\'':
                    tirnak = ch
                elif ch == '{':
                    der += 1
                elif ch == '}':
                    der -= 1
                    if not der:
                        break
                k += 1
            govde = css[j:k + 1]
            i = k + 1
            if bas.startswith('@'):
                out.append(bas + govde)
                continue
            kalan = [x for x in _bol(bas) if _yasiyor(x, var)]
            if kalan:
                out.append(','.join(kalan) + govde)
            else:
                atilan += 1
        return ''.join(out), i

    sonuc, _ = blok(0)
    return sonuc, atilan
