#!/usr/bin/env python3
"""Kampfklang (2026-11-29): eigene Fähigkeitsklänge je Pfad, unterscheidbare Treffer/Abfangen/Parade/Ausweichen,
gestufte Warnklänge (gewöhnlich, Elite, Boss, Aufladen, Wucht, Fläche, nicht parierbar) und mehrere Varianten je Klang.
Gleiche Synthese wie CM (generate_sfx2.py: Oszillatoren und gefiltertes Rauschen, keine Samples), eigene Ids.
Schreibt public/audio/sfx/<id>.{ogg,mp3} und public/audio/manifest-sfx7.json. Requires numpy/scipy + ffmpeg.
Zuordnung im Spiel: src/core/sounds.js (pfadSkillKlaenge, trefferKlang, warnKlang).
"""
import json
from concurrent.futures import ThreadPoolExecutor
from generate import e
from generate_sfx2 import render, encode, pulses, OUT

SOUNDS = {}
def add(id, group, duration, note, layers, variants=1, volume=.45, pitches=None, echo=0):
    assert id not in SOUNDS
    SOUNDS[id] = dict(group=group, duration=duration, note=note, layers=layers, variants=variants, loop=False, volume=volume, pitches=pitches, echo=echo)

# Varianten liegen bewusst auf kleinen Intervallen (keine zufällige Verstimmung), damit Serien lebendig, aber stimmig klingen
DREI = [1, 1.0595, .9439]   # Grundton, kleine Sekunde auf, ab
ZWEI = [1, 1.1225]          # Grundton, große Sekunde

# 1: Pfadklänge. schlag = Fähigkeit mit Treffer, wirken = Schutz/Heilung/Stärkung ohne Treffer.
g = 'kampf_pfad'
add('pf_laterne_schlag', g, .9, 'Laterne: Glasfunke, Lichtstrahl steigt und bricht hell.',
    [e('glass', .0, .35, 1320, .5), e('tone', .02, .55, 660, .6, end=1560), e('crack', .5, .25, 3200, .35), e('breath', .05, .5, 2600, .2)], 3, .46, DREI)
add('pf_laterne_wirken', g, 1.2, 'Laterne: warmer Glockenschimmer, Flamme fasst Luft.',
    [e('fire', .0, .5, 1600, .35), e('bell', .1, .9, 523.25, .45), e('bell', .28, .85, 783.99, .35)], 2, .4, ZWEI)
add('pf_kessel_schlag', g, .85, 'Kessel: Dampfstoß, Glas platzt, es zischt nach.',
    [e('hiss', .0, .4, 3000, .5), e('glass', .05, .3, 990, .35), e('thud', .08, .3, 80, .7), e('bubble', .25, .55, 210, .5)], 3, .46, DREI)
add('pf_kessel_wirken', g, 1.0, 'Kessel: Brodeln im Kolben, ein heller Kolbenklang.',
    [e('bubble', .0, .8, 260, .6), e('glass', .3, .6, 880, .4), e('hiss', .5, .4, 2400, .15)], 2, .38, ZWEI)
add('pf_sq_moor_schlag', g, .95, 'Moor: schwerer Torf schmatzt, tiefer Sog.',
    [e('thud', .0, .4, 58, .9), e('bubble', .04, .6, 120, .7), e('cloth', .02, .35, 500, .45), e('tone', .1, .7, 110, .3, end=70)], 3, .5, DREI)
add('pf_sq_moor_wirken', g, 1.3, 'Moor: dunkler Moorgrund summt, Wasser gluckst.',
    [e('drone', .0, 1.2, 73.42, .55), e('bubble', .2, .8, 150, .45), e('water', .0, 1.1, 700, .15)], 2, .38, ZWEI)
add('pf_schluessel_schlag', g, .7, 'Schlüssel: Riegel schnappt, Schloss springt, Tür schlägt.',
    pulses('metal', [.0, .06, .12], .1, 1500, .45) + [e('thud', .16, .3, 90, .8), e('metal', .18, .4, 560, .35)], 3, .46, DREI)
add('pf_schluessel_wirken', g, .9, 'Schlüssel: Zuhaltungen klicken der Reihe nach, Riegel gleitet.',
    pulses('metal', [.0, .1, .2, .3], .09, 1700, .4) + [e('scrape', .35, .35, 900, .4), e('metal', .7, .18, 700, .3)], 2, .38, ZWEI)
add('pf_sq_uhr_schlag', g, .8, 'Uhr: rasches Ticken, dann ein Schlag der Unruh.',
    pulses('wood', [.0, .07, .14, .21], .06, 1200, .45) + [e('bell', .28, .5, 987.77, .45), e('thud', .28, .2, 120, .5)], 3, .44, DREI)
add('pf_sq_uhr_wirken', g, 1.1, 'Uhr: Pendel tickt und tockt langsam, ein leiser Stundenton.',
    pulses('wood', [.0, .3, .6], .07, 900, .5) + pulses('wood', [.15, .45, .75], .07, 700, .4) + [e('glass', .5, .55, 1174.66, .3)], 2, .36, ZWEI)
add('pf_sq_waage_schlag', g, 1.0, 'Waage: Messingschale klirrt, Gewicht fällt schwer.',
    [e('metal', .0, .55, 740, .5), e('gong', .05, .8, 196, .45), e('thud', .08, .3, 75, .7)], 3, .46, DREI)
add('pf_sq_waage_wirken', g, 1.2, 'Waage: zwei Schalen klingen in reiner Quinte, im Gleichgewicht.',
    [e('bell', .0, .9, 440, .45), e('bell', .25, .9, 659.25, .45), e('metal', .0, .2, 1100, .2)], 2, .38, ZWEI)
add('pf_echo_schlag', g, 1.1, 'Echo: ein harter Anschlag kehrt zweimal zurück.',
    [e('pluck', .0, .35, 330, .7), e('thud', .0, .2, 95, .5), e('breath', .02, .3, 1600, .2)], 3, .44, DREI, echo=.45)
add('pf_echo_wirken', g, 1.4, 'Echo: gläserner Ton hallt in einem leeren Raum nach.',
    [e('glass', .0, .55, 784, .5), e('tone', .05, .5, 392, .25)], 2, .36, ZWEI, echo=.75)
add('pf_maske_schlag', g, .85, 'Maske: Stoff reißt, ein Flüstern, scharfer Stich.',
    [e('cloth', .0, .2, 1400, .55), e('whisper', .0, .5, 1200, .4), e('sting', .15, .35, 880, .45, end=620), e('thud', .2, .2, 110, .45)], 3, .46, DREI)
add('pf_maske_wirken', g, 1.1, 'Maske: rückwärts gehauchtes Wispern, ein verstellter Ton.',
    [e('whisper', .0, .8, 1000, .5, reverse=True), e('tone', .55, .45, 466.16, .35, end=440)], 2, .36, ZWEI)
add('pf_faden_schlag', g, .75, 'Faden: straffe Saite schnellt, reißt mit einem Knall.',
    [e('scrape', .0, .18, 3200, .4), e('pluck', .05, .35, 660, .6), e('crack', .3, .12, 2600, .5), e('thud', .3, .2, 140, .35)], 3, .44, DREI)
add('pf_faden_wirken', g, 1.0, 'Faden: drei gezupfte Fäden steigen, ein feines Gespinst.',
    [e('pluck', .0, .4, 523.25, .45), e('pluck', .14, .4, 659.25, .4), e('pluck', .28, .5, 783.99, .4), e('scrape', .0, .5, 2800, .15)], 2, .36, ZWEI)
add('pf_eisen_schlag', g, .8, 'Eisen: Amboss-Schlag, Nieten klirren, schwerer Rückprall.',
    [e('metal', .0, .45, 320, .7), e('thud', .0, .35, 55, .9), e('grit', .03, .2, 1800, .35), e('metal', .14, .3, 480, .25)], 3, .5, DREI)
add('pf_eisen_wirken', g, 1.0, 'Eisen: Platten schieben sich zusammen, tiefer Glockenguss.',
    [e('scrape', .0, .3, 700, .45), e('metal', .25, .5, 260, .5), e('gong', .3, .65, 110, .35)], 2, .4, ZWEI)
add('kf_flaeche', g, .9, 'Flächenfertigkeit: breiter Luftstoß, tiefer Druck über alle Gegner.',
    [e('wind', .0, .7, 600, .5, reverse=True), e('thud', .55, .32, 52, .8)], 2, .32, ZWEI)

# 2: Treffer und Abwehr. Jede Rückmeldung hat eine eigene Klangfarbe.
g = 'kampf_treffer'
add('kf_stumpf', g, .35, 'Stumpfer Treffer: Knüppel auf Mantel, dumpf und kurz.',
    [e('thud', .0, .25, 96, .9), e('cloth', .0, .12, 800, .35), e('grit', .02, .1, 1100, .2)], 3, .48, DREI)
add('kf_klinge', g, .4, 'Klingentreffer: Stahl zischt durch Stoff, heller Schnitt.',
    [e('scrape', .0, .14, 3400, .55), e('metal', .03, .25, 1250, .35), e('thud', .06, .18, 120, .45)], 3, .46, DREI)
add('kf_krit', g, .75, 'Kritischer Treffer: harter Schlag, Glas zerspringt, Nachklang.',
    [e('thud', .0, .32, 68, 1), e('crack', .01, .2, 2800, .5), e('glass', .03, .6, 932.33, .45)], 2, .5, ZWEI)
add('kf_verfehlt', g, .4, 'Verfehlt: Hieb pfeift ins Leere.', [e('breath', .0, .3, 1300, .5), e('wind', .05, .25, 500, .2)], 2, .3, ZWEI)
add('kf_spieler', g, .38, 'Spieler getroffen: tiefer Stoß in die Rippen, Atem bricht.',
    [e('thud', .0, .28, 60, 1), e('cloth', .0, .14, 650, .4), e('breath', .08, .2, 900, .25)], 3, .5, DREI)
add('kf_spieler_schwer', g, .8, 'Schwerer Treffer am Spieler: Wucht, Boden bebt, Ohren klingeln.',
    [e('thud', .0, .45, 44, 1), e('thud', .05, .3, 80, .6), e('grit', .02, .25, 900, .35), e('tone', .1, .6, 2900, .08)], 1, .55)
add('kf_block', g, .45, 'Abgefangen: Schlag prallt auf Schild und Panzer, Holz und Eisen.',
    [e('wood', .0, .2, 175, .8), e('metal', .01, .35, 540, .5), e('thud', .0, .15, 110, .4)], 2, .48, ZWEI)
add('kf_parade', g, .95, 'Parade: Klinge gegen Klinge, heller Stahlring, Funke.',
    [e('metal', .0, .55, 1420, .7), e('glass', .02, .85, 1046.5, .45), e('crack', .0, .06, 4200, .4)], 2, .5, ZWEI)
add('kf_ausweichen', g, .4, 'Ausweichen: Mantel schwingt, schneller Luftzug vorbei.',
    [e('cloth', .0, .14, 1700, .45), e('breath', .03, .3, 2200, .55)], 3, .38, DREI)
add('kf_gegenschlag', g, .7, 'Gegenschlag nach voller Parade: Ausfallschritt, Stahl, harter Treffer.',
    [e('wood', .0, .08, 260, .5), e('scrape', .05, .18, 3000, .5), e('metal', .1, .35, 1300, .4), e('thud', .2, .3, 70, .9)], 2, .5, ZWEI)

# 3: Warnklänge vor Gegnerangriffen, nach Gefahr gestuft. Laut und klar, ohne Raum.
g = 'kampf_warnung'
add('kf_warn', g, .6, 'Gegner holt aus: kurzes Doppelglas, abwärts.',
    [e('glass', .0, .35, 1318.5, .7), e('glass', .11, .4, 1046.5, .6)], 3, .62, DREI)
add('kf_warn_elite', g, .8, 'Elite holt aus: drei harte Glastöne, aufsteigend.',
    [e('glass', .0, .3, 987.77, .6), e('glass', .1, .3, 1174.66, .6), e('glass', .2, .45, 1479.98, .65), e('thud', .0, .2, 90, .4)], 2, .64, ZWEI)
add('kf_warn_boss', g, 1.3, 'Boss setzt an: tiefes Horn schwillt an, ein Gong, darüber Glas.',
    [e('drone', .0, 1.1, 55, .7), e('tone', .0, .9, 110, .5, end=165), e('gong', .55, .7, 82.41, .55), e('glass', .7, .5, 1318.5, .4)], 2, .66, ZWEI)
add('kf_warn_aufladen', g, 1.1, 'Gegner lädt auf: Surren steigt, Luft wird angesaugt.',
    [e('tone', .0, 1.0, 220, .5, end=880), e('wind', .0, 1.0, 900, .35, reverse=True), e('tone', .0, 1.0, 223, .2, end=890)], 1, .6)
add('kf_warn_wucht', g, 1.0, 'Aufladeschlag kommt: tiefer Einschlag, Glocke kreischt hoch.',
    [e('thud', .0, .5, 40, 1), e('sting', .05, .7, 1567.98, .45), e('metal', .05, .5, 233.08, .45)], 1, .66)
add('kf_warn_flaeche', g, .9, 'Flächenangriff droht: breiter Wind fegt, zwei tiefe Schläge.',
    [e('wind', .0, .8, 700, .6, reverse=True), e('thud', .3, .25, 70, .7), e('thud', .55, .3, 62, .8)], 1, .62)
add('kf_warn_unparierbar', g, .85, 'Nicht parierbar: schiefer Tritonus, warnend und unangenehm.',
    [e('sting', .0, .55, 880, .55), e('sting', .0, .55, 1244.51, .45), e('glass', .4, .4, 1760, .3)], 1, .64)

def main():
    old = set()
    for f in sorted(OUT.parent.glob('manifest-sfx*.json')):
        if f.name != 'manifest-sfx7.json': old |= set(json.loads(f.read_text())['sounds'])
    assert not old & SOUNDS.keys(), old & SOUNDS.keys()
    jobs = [(id, spec, v) for id, spec in SOUNDS.items() for v in range(1, spec['variants'] + 1)]
    def job(t):
        id, spec, v = t
        name = id if spec['variants'] == 1 else f'{id}_{v}'
        x = render(id, spec, v)
        return [encode(name, x, ext) for ext in ['ogg', 'mp3']]
    with ThreadPoolExecutor(max_workers=4) as pool:
        reports = [r for b in pool.map(job, jobs) for r in b]
    manifest = dict(batch='sfx7', base='audio/sfx/', formats=['ogg', 'mp3'], sounds={})
    for id, s in SOUNDS.items():
        entry = {k: s[k] for k in ['group', 'volume', 'duration', 'note']}
        if s['variants'] > 1: entry['variants'] = s['variants']
        manifest['sounds'][id] = entry
    (OUT.parent / 'manifest-sfx7.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
    print(f'{len(SOUNDS)} Ids, {len(reports)} Dateien, {sum(r["bytes"] for r in reports)} Bytes')

if __name__ == '__main__': main()
