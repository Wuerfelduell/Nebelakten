#!/usr/bin/env python3
"""Klänge für die Neuerungen vom 29.11. (Lexikon, Kapitelrückblick, Fotomodus, Nebenaufgaben, Freunde, Cloud).
Gleiche Synthese wie CM (generate_sfx2.py: Oszillatoren und gefiltertes Rauschen, keine Samples), eigene Ids.
Schreibt public/audio/sfx/<id>.{ogg,mp3} und public/audio/manifest-sfx5.json. Requires numpy/scipy + ffmpeg.
"""
import json
from concurrent.futures import ThreadPoolExecutor
from generate import e
from generate_sfx2 import render, encode, pulses, OUT, ROOT

SOUNDS = {}
def add(id, group, duration, note, layers, variants=1, loop=False, volume=.32, pitches=None, echo=0):
    assert id not in SOUNDS
    SOUNDS[id] = dict(group=group, duration=duration, note=note, layers=layers, variants=variants, loop=loop, volume=volume, pitches=pitches, echo=echo)

g = 'oberflaeche5'
add('ui_lexikon_neu', g, .8, 'Neu im Lexikon: Seite blättert um, ein kleiner gläserner Merkton.',
    [e('paper', .01, .32, 2300, .6), e('glass', .26, .5, 880, .45)])
add('ui_rueckblick', g, 1.9, 'Kapitelrückblick: Mappe schlägt auf, warmer ruhiger Durakkord, eine leise Glocke.',
    [e('paper', .01, .35, 1700, .55), e('chord', .22, 1.55, 196, .5), e('bell', .55, 1.2, 587.33, .22)], volume=.34)
add('ui_foto_ausloeser', g, .45, 'Fotomodus: mechanischer Verschluss, Feder und zweiter Klick.',
    [e('metal', .005, .06, 2400, .7), e('cloth', .03, .1, 1500, .35), e('wood', .09, .07, 900, .45), e('metal', .11, .08, 1800, .5)], volume=.36)
add('ui_neben_an', g, .7, 'Nebenaufgabe angenommen: Bleistiftstrich und ein kurzer Holzton.',
    [e('scrape', .01, .3, 2600, .55), e('wood', .3, .14, 330, .5), e('glass', .34, .3, 659.25, .25)])
add('ui_neben_fertig', g, .95, 'Nebenaufgabe erledigt: leiser Stempel, zwei helle aufsteigende Töne.',
    [e('wood', .01, .16, 220, .55), e('paper', .01, .15, 1800, .25), e('glass', .2, .5, 523.25, .45), e('glass', .38, .55, 783.99, .4)])
add('ui_einladung', g, 1.1, 'Ein Freund lädt ein: zwei sanfte Türglockentöne, Quarte abwärts.',
    [e('bell', .01, .7, 783.99, .5), e('bell', .32, .75, 587.33, .45)], volume=.3)
add('ui_einladung_senden', g, .7, 'Einladung verschickt: Umschlag gleitet, kurzer Luftzug davon.',
    [e('paper', .01, .3, 2100, .5), e('breath', .2, .4, 900, .35), e('glass', .3, .35, 987.77, .2)], volume=.28)
add('ui_cloud_abgleich', g, 1.1, 'Cloud-Abgleich fertig: leiser Luftzug, zwei gläserne Töne steigen auf.',
    [e('breath', .01, .5, 1200, .35), e('glass', .18, .5, 659.25, .4), e('glass', .4, .6, 987.77, .35)], volume=.28)

def main():
    old = set()
    for f in sorted(OUT.parent.glob('manifest-sfx*.json')):
        if f.name != 'manifest-sfx5.json': old |= set(json.loads(f.read_text())['sounds'])
    assert not old & SOUNDS.keys(), old & SOUNDS.keys()
    jobs = [(id, spec, v) for id, spec in SOUNDS.items() for v in range(1, spec['variants'] + 1)]
    def job(t):
        id, spec, v = t
        name = id if spec['variants'] == 1 else f'{id}_{v}'
        x = render(id, spec, v)
        return [encode(name, x, ext) for ext in ['ogg', 'mp3']]
    with ThreadPoolExecutor(max_workers=4) as pool:
        reports = [r for b in pool.map(job, jobs) for r in b]
    manifest = dict(batch='sfx5', base='audio/sfx/', formats=['ogg', 'mp3'], sounds={})
    for id, s in SOUNDS.items():
        entry = {k: s[k] for k in ['group', 'volume', 'duration', 'note']}
        if s['variants'] > 1: entry['variants'] = s['variants']
        manifest['sounds'][id] = entry
    (OUT.parent / 'manifest-sfx5.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
    print(f'{len(SOUNDS)} Ids, {len(reports)} Dateien, {sum(r["bytes"] for r in reports)} Bytes')

if __name__ == '__main__': main()
