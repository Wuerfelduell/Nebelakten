#!/usr/bin/env python3
"""Lösen belohnender (Seb 11.12., Playtest Redleng): eigene kurze Klänge fürs Ermitteln.
- ui_spur_klick:   richtige Verknüpfung, trockenes Klicken + Stempel „Spur bestätigt“
- ui_fall_geloest: Aktenstempel „GELÖST“ mit kurzer aufsteigender Phrase (drei Glockentöne)
- ui_fall_zu:      Stempel ohne Phrase (ungelöst / abgeschlossen)
- ui_richtige_spur: leiser Glimmer-Ton, wenn Marlowe (oder dein Gedanke) sagt, dass du auf der richtigen Spur bist
Gleiche Synthese wie CM/sfx7 (Oszillatoren und gefiltertes Rauschen, keine Samples), eigene Ids.
Schreibt public/audio/sfx/<id>.{ogg,mp3} und public/audio/manifest-sfx8.json. Requires numpy/scipy + ffmpeg.
Zuordnung im Spiel: src/ui/LoesenFx.js.
"""
import json
from generate import e
from generate_sfx2 import render, encode, pulses, OUT

SOUNDS = {}
def add(id, group, duration, note, layers, volume=.45, echo=0):
    assert id not in SOUNDS
    SOUNDS[id] = dict(group=group, duration=duration, note=note, layers=layers, variants=1, loop=False, volume=volume, pitches=None, echo=echo)

g = 'ui_loesen'
add('ui_spur_klick', g, .7, 'Richtige Verknüpfung: zwei trockene Klicks, dann ein satter Stempel.',
    pulses('wood', [.0, .07], .05, 1900, .45) + [e('thud', .16, .22, 110, .8), e('paper', .16, .2, 2400, .35), e('bell', .2, .45, 1046.5, .18)], .5)
add('ui_fall_geloest', g, 1.8, 'Fall gelöst: Aktenstempel, danach drei aufsteigende warme Glockentöne.',
    [e('thud', .0, .3, 72, 1), e('paper', .0, .25, 2200, .45), e('wood', .0, .08, 1400, .3),
     e('bell', .32, .8, 523.25, .32), e('bell', .5, .8, 659.25, .3), e('bell', .68, 1.05, 783.99, .34), e('tone', .68, .9, 261.63, .12)], .4, echo=.25)
add('ui_fall_zu', g, .7, 'Akte zu: dumpfer Stempel ohne Phrase.',
    [e('thud', .0, .3, 64, .9), e('paper', .0, .25, 1800, .4), e('wood', .0, .07, 1000, .25)], .42)
add('ui_richtige_spur', g, 1.1, 'Auf der richtigen Spur: leiser gläserner Schimmer, zwei Töne.',
    [e('glass', .0, .6, 1318.5, .22), e('glass', .14, .8, 1975.5, .18), e('breath', .0, .5, 3000, .06)], .3, echo=.35)

def main():
    old = set()
    for f in sorted(OUT.parent.glob('manifest-sfx*.json')):
        if f.name != 'manifest-sfx8.json': old |= set(json.loads(f.read_text())['sounds'])
    assert not old & SOUNDS.keys(), old & SOUNDS.keys()
    reports = [encode(id, render(id, spec, 1), ext) for id, spec in SOUNDS.items() for ext in ['ogg', 'mp3']]
    manifest = dict(batch='sfx8', base='audio/sfx/', formats=['ogg', 'mp3'], sounds={})
    for id, s in SOUNDS.items():
        manifest['sounds'][id] = {k: s[k] for k in ['group', 'volume', 'duration', 'note']}
    (OUT.parent / 'manifest-sfx8.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
    print(f'{len(SOUNDS)} Ids, {len(reports)} Dateien, {sum(r["bytes"] for r in reports)} Bytes')

if __name__ == '__main__': main()
