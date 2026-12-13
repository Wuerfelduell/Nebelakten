"""Umfärbungen neu aus den Astra-Blättern KS/KT (Seb 13.12.).

Alte Varianten <basis>__<begegnung> waren Umfärbungen des ALTEN Basisblatts. Hier wird je Variante die Farbzuordnung
über die Helligkeit übertragen (Histogramm-Abgleich): jede Farbe des neuen Codex-Blatts bekommt die Farbe der alten Variante,
die in deren Helligkeitsverteilung an derselben Stelle liegt. So bleibt die Zeichnung des neuen Blatts, die Farbwelt kommt
aus der alten Variante. Kontur (sehr dunkle Pixel) bleibt.
Dieselbe Zuordnung färbt die Kartenfigur der Basis für Begegnungen, die bisher die fremde Kartenfigur liehen.
Aufruf (Repo-Wurzel): python3 tools/art/claude_code/kskt_umfaerben.py /tmp/zk.json  -> schreibt Bilder + src/data/codex/ZK.js
"""
import sys, json, os
from collections import Counter, defaultdict
from PIL import Image

S = 'public/sprites/'


def lade(p):
    return Image.open(S + p).convert('RGBA')


def lum(c):
    return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]


def verteilung(im):
    n = Counter(p[:3] for p in im.getdata() if p[3] and lum(p) > 40)
    reihe = sorted(n.items(), key=lambda kv: lum(kv[0]))
    ges = sum(n.values()); acc = 0; out = []
    for c, k in reihe:
        out.append((c, (acc + k / 2) / ges)); acc += k
    return out


def lerne(basis, variante, neu=None):
    """basis bleibt für die Signatur; gelernt wird Variante (Ziel-Farben) gegen das neue Blatt (Quell-Helligkeiten)."""
    ziel = verteilung(variante)
    quelle = verteilung(neu) if neu is not None else verteilung(basis)
    zu = {}
    for c, q in quelle:
        zu[c] = min(ziel, key=lambda t: abs(t[1] - q))[0]
    return zu


def anwenden(bild, zu):
    cache = {}
    out = bild.copy()
    px = out.load()
    for y in range(out.height):
        for x in range(out.width):
            p = px[x, y]
            if not p[3]:
                continue
            c = p[:3]
            if c not in cache:
                cache[c] = zu.get(c, c)  # Kontur/sehr dunkel bleibt
            px[x, y] = cache[c] + (255,)
    return out


def main(liste):
    eintraege = json.load(open(liste))
    kampf, beg, karten, ersetzt = {}, {}, {}, []
    fertig = {}
    for e in eintraege:
        enc, alt, neu = e['enc'], e['alt'], e['neu']
        if alt == f"enemy_{e['basis']}":  # nutzte das alte Basisblatt unverändert
            beg[enc] = neu; ersetzt.append(f'enc:{enc}')
            kampf.setdefault(neu, e); ersetzt.append(neu)  # gleiches Blatt wie KS/KT, hier wiederholt, damit ZK.js für sich prüfbar ist
            continue
        suffix = alt.split('__', 1)[1]
        key = f'{neu}__{suffix}'
        if key not in fertig:
            zu = lerne(None, lade(e['altDatei']), lade(e['neuDatei']))
            anwenden(lade(e['neuDatei']), zu).save(S + f'battle/{key}.png')
            fertig[key] = zu
            kampf[key] = e
        beg[enc] = key; ersetzt.append(f'enc:{enc}')
        if e.get('ow') == e['basis'] and e.get('owBasisDatei'):
            ow = f'characters/F_ow_{e["basis"]}__{suffix}_zk.png'
            if True:
                anwenden(lade(e['owBasisDatei']), lerne(None, lade(e['altDatei']), lade(e['owBasisDatei']))).save(S + ow)
            karten[enc] = ow; ersetzt.append(f'karte:{enc}')
    for e in json.load(open(liste.replace('.json', '_karte.json'))) if os.path.exists(liste.replace('.json', '_karte.json')) else []:
        zu = lerne(None, lade(e['altDatei']), lade(e['owBasisDatei']))
        ow = f'characters/F_ow_{e["owBasis"]}__{e["enc"]}_zk.png'
        anwenden(lade(e['owBasisDatei']), zu).save(S + ow)
        karten[e['enc']] = ow; ersetzt.append(f'karte:{e["enc"]}')
    zellen = {'enemy_schwellenhund_ks': 96, 'enemy_vorhauer_ks': 96, 'enemy_vielrufer_ks': 96, 'enemy_gallowmere_ks': 64, 'enemy_schichtgaenger_kt': 48,
              'enemy_kalkstaubgeist_kt': 64, 'enemy_signalkraehe_kt': 48, 'enemy_lohnlistenmotte_kt': 48, 'enemy_geruestklang_kt': 64, 'enemy_nachhall_kt': 64}
    raster = lambda n: 'boss' if n.endswith('_ks') else 'standard'
    zeilen = [f"    {k}: {{ datei: 'battle/{k}.png', zelle: {zellen[e['neu']]}, raster: '{raster(e['neu'])}' }}," for k, e in kampf.items()]
    js = "// Claude 13.12.: Umfärbungen der Dunscar-Varianten neu aus den Astra-Blättern KS/KT (tools/art/claude_code/kskt_umfaerben.py)\nexport default {\n  id: 'ZK',\n  auftrag: 'Umfärbungen aus KS/KT neu',\n"
    js += f"  ersetzt: {json.dumps(sorted(set(ersetzt)), ensure_ascii=False)},\n  kampf: {{\n" + '\n'.join(zeilen) + "\n  },\n"
    js += f"  begegnungen: {json.dumps(beg, ensure_ascii=False)},\n  kartenfiguren: {json.dumps(karten, ensure_ascii=False)},\n}};\n"
    open('src/data/codex/ZK.js', 'w').write(js)
    print(len(kampf), 'Blätter,', len(beg), 'Begegnungen,', len(karten), 'Kartenfiguren')


if __name__ == '__main__':
    main(sys.argv[1])
