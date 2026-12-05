#!/usr/bin/env python3
"""Stadtklang (2026-11-29): Umgebung je Stadt, Tageszeit und Wetter, dazu Schritt-Untergründe.
Zwei Quellen, beide ohne Samples:
  1. Synthese wie CM (generate_sfx2.py: Oszillatoren und gefiltertes Rauschen), eigene Ids.
  2. Die fertigen, bisher nie gespielten Dunscar-Notenklänge aus public/audio/musik/ds_klaenge_welt.json
     (manifest-klang-dunscar.json): render_klaenge.mjs spielt sie mit dem Spiel-Synthesizer offline ab.
Schreibt public/audio/sfx/<id>.{ogg,mp3} und public/audio/manifest-sfx6.json.
Braucht numpy/scipy, ffmpeg und das vorinstallierte Playwright (für 2.).
"""
import json, subprocess, tempfile
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from generate import e, SR
from generate_sfx2 import render, encode, pulses, OUT, ROOT

SOUNDS = {}
def add(id, group, duration, note, layers, variants=1, loop=False, volume=.3, pitches=None, echo=0):
    assert id not in SOUNDS
    SOUNDS[id] = dict(group=group, duration=duration, note=note, layers=layers, variants=variants, loop=loop, volume=volume, pitches=pitches, echo=echo)

def hufe(start, n, gap, amp):
    """Trab: zwei Hufe dicht beieinander, an- und abschwellend (vorbeifahrend)."""
    out = []
    for i in range(n):
        a = amp * np.sin(np.pi * (i + .5) / n) ** 1.2
        t = start + i * gap
        out += [e('wood', t, .09, 210 + (i % 3) * 30, a), e('wood', t + .11, .08, 260, a * .7)]
    return out

g = 'stadtklang'
# --- Schleifen: Orte nach Tageszeit ---------------------------------------------------------------
add('kg_gassen_tag', g, 12, 'Kettlegate am Tag: fernes Stimmengewirr, Hufe auf Pflaster, Nebelwind.',
    [e('murmur', length=12, freq=170, amp=.45), e('wind', length=12, freq=600, amp=.25)]
    + hufe(1.2, 10, .42, .22) + hufe(7.4, 6, .5, .12) + [e('metal', 5.3, .4, 1500, .05), e('wood', 9.6, .15, 300, .08)],
    loop=True, volume=.17)
add('kg_gassen_nacht', g, 14, 'Kettlegate bei Nacht: Wind in den Gassen, Gaslaternen zischen leise, ein Fensterladen knarrt.',
    [e('wind', length=14, freq=420, amp=.6), e('hiss', length=14, freq=3200, amp=.05), e('creak', 6.2, .9, 140, .12), e('creak', 11.8, .7, 125, .08)],
    loop=True, volume=.15)
add('taverne_abend', g, 10, 'Schenke am Abend: volles wortloses Gemurmel, Lachen, Krüge, eine Fiedel im Hintergrund.',
    [e('murmur', length=10, freq=190, amp=.8), e('murmur', length=10, freq=260, amp=.35)]
    + [e('choir', t, .7, f, .12) for t, f in [(1.1, 330), (4.6, 294), (7.9, 349)]]
    + pulses('metal', [.6, 2.4, 3.1, 5.7, 6.2, 8.8], .35, 1250, .09) + pulses('wood', [1.8, 4.1, 7.3, 9.4], .16, 240, .14)
    + [e('tone', .2 + i * .6, .55, f, .07) for i, f in enumerate([392, 440, 493.88, 440, 392, 329.63, 349.23, 392, 440, 392, 349.23, 329.63, 293.66, 329.63, 392, 440])],
    loop=True, volume=.22)
add('wx_ufer_tag', g, 12, 'Wexmoor am Tag: Wasser an Pfählen und Bohlen, ferne Stimmen, Wind über dem Moor.',
    [e('water', length=12, freq=600, amp=.55), e('murmur', length=12, freq=150, amp=.25), e('wind', length=12, freq=380, amp=.3)]
    + [e('bubble', t, .6, 230, .15) for t in (2.1, 6.8, 10.2)] + [e('creak', 4.4, .8, 110, .07)],
    loop=True, volume=.17)
add('wx_ufer_nacht', g, 14, 'Wexmoor bei Nacht: Wasser gluckst, Grillen, Frösche weit draußen.',
    [e('water', length=14, freq=480, amp=.45), e('insects', length=14, freq=3100, amp=.14), e('wind', length=14, freq=300, amp=.3),
     e('croak', 3.2, .3, 150, .14), e('croak', 3.6, .3, 160, .12), e('croak', 9.9, .3, 140, .12)],
    loop=True, volume=.16)
add('cw_terrassen_tag', g, 12, 'Calderwick am Tag: Rohrpost saust in den Wänden, Stempel und Papier, gedämpftes Amtsgemurmel.',
    [e('murmur', length=12, freq=180, amp=.35), e('drone', length=12, freq=55, amp=.06)]
    + [e('breath', t, .9, 1300, .22) for t in (1.4, 6.9)] + [e('wood', t, .12, 200, .13) for t in (3.2, 3.6, 8.1, 10.4)]
    + [e('paper', t, .3, 2100, .1) for t in (4.8, 11.1)],
    loop=True, volume=.22)
add('cw_terrassen_nacht', g, 14, 'Calderwick bei Nacht: Röhren summen tief, ab und zu saust eine späte Kapsel vorbei, Wind an den Terrassen.',
    [e('drone', length=14, freq=55, amp=.12), e('wind', length=14, freq=500, amp=.4), e('breath', 5.5, 1.1, 1100, .2)],
    loop=True, volume=.14)
add('bh_warm_draussen', g, 10, 'Briarholt warm: Dampf zischt aus Leitungen, Tauwasser tropft, die Rohre brummen.',
    [e('hiss', length=10, freq=2600, amp=.12), e('drone', length=10, freq=73.42, amp=.08), e('water', length=10, freq=900, amp=.12)]
    + pulses('drop', [.9, 2.7, 4.1, 6.6, 8.3], .2, 820, .1) + [e('steam', 3.3, 1.4, 2000, .2)],
    loop=True, volume=.15)
add('innen_ruhe', g, 12, 'Stille Stube: leises Raumrauschen, eine Wanduhr tickt, das Holz arbeitet.',
    [e('wind', length=12, freq=220, amp=.12)] + pulses('wood', [i * 1.0 for i in range(12)], .05, 1700, .07)
    + [e('creak', 7.3, .6, 160, .05)],
    loop=True, volume=.08)
# --- Schleifen: Wetter ------------------------------------------------------------------------------
add('regen_dach', g, 10, 'Regen auf Dächern von drinnen: gedämpftes Prasseln, Tropfen in der Rinne, Wasser gurgelt im Fallrohr.',
    [e('rain', length=10, freq=900, amp=.9), e('water', length=10, freq=320, amp=.25)]
    + pulses('drop', [.5, 1.6, 2.2, 3.9, 5.1, 6.0, 7.4, 8.8, 9.5], .16, 640, .1),
    loop=True, volume=.18)
add('atmo_sturm', g, 12, 'Sturm draußen: Böen schwellen an, schwerer Regen, Wind pfeift um die Ecken.',
    [e('wind', length=12, freq=520, amp=.9), e('wind', length=12, freq=1500, amp=.25), e('rain', length=12, freq=2200, amp=.55),
     e('whistle', 3.1, 1.8, 760, .03), e('whistle', 8.6, 1.6, 690, .025)],
    loop=True, volume=.2)
add('sturm_drinnen', g, 12, 'Sturm von drinnen: Wind heult an den Fenstern, Regen trommelt aufs Dach, ein Laden klappert.',
    [e('wind', length=12, freq=260, amp=.6), e('rain', length=12, freq=800, amp=.55), e('creak', 4.2, .7, 180, .1)]
    + pulses('wood', [9.1, 9.3, 9.42], .07, 320, .14),
    loop=True, volume=.17)
# --- Zufallsklänge ----------------------------------------------------------------------------------
add('hufe_vorbei', g, 4.2, 'Ein Pferd trabt vorbei: Hufe auf Pflaster schwellen an und ab.',
    hufe(.05, 9, .44, .7) + [e('grit', .4, 3.4, 600, .12)], volume=.32)
add('hund_fern', g, 1.4, 'Ein Hund bellt weit weg, zweimal.',
    [e('sting', .02, .16, 420, .5, end=330), e('grit', .02, .14, 900, .15), e('sting', .42, .18, 400, .45, end=310), e('grit', .42, .15, 900, .12)],
    2, volume=.2, echo=.6)
add('eule', g, 1.8, 'Eule in der Nacht: ein kurzer und ein langer weicher Ruf.',
    [e('tone', .05, .28, 392, .5, end=370), e('tone', .55, .8, 370, .55, end=330)], 2, volume=.18, echo=.45)
add('schenke_laerm', g, 2.4, 'Aus der Schenke: kurzer Lachausbruch, Krüge stoßen an.',
    [e('murmur', .01, 2.3, 230, .7)] + [e('choir', t, .45, f, .25) for t, f in [(.25, 330), (.55, 392), (.9, 349)]]
    + pulses('metal', [.4, .47, 1.3], .4, 1300, .2), 2, volume=.22)
add('donner_fern', g, 4.5, 'Ferner Donner rollt über die Dächer.',
    [e('thud', .02, 1.6, 42, .9), e('wind', .02, 4.3, 160, .8), e('crack', .05, .4, 600, .15)], 2, volume=.3)
add('tropfen_rinne', g, .7, 'Tropfen fällt aus der Dachrinne auf Blech oder in eine Pfütze.',
    [e('drop', .01, .25, 720, .8), e('splash', .02, .18, 1800, .15)], 3, volume=.16)
add('turmuhr_schlag', g, 5.2, 'Turmuhr schlägt dreimal in der Ferne.',
    [e('gong', t, 2.2, 233.08, .6) for t in (.02, 1.4, 2.8)], volume=.22, echo=.6)
add('dielen_knarren', g, .9, 'Alte Dielen knarren irgendwo im Haus.',
    [e('creak', .02, .7, 150, .6)], 2, volume=.14)
add('fensterladen', g, .8, 'Ein Fensterladen schlägt im Wind.',
    [e('wood', .01, .12, 260, .8), e('wood', .15, .1, 300, .4), e('creak', .2, .4, 170, .2)], 2, volume=.2)
# --- Schritt-Untergründe ----------------------------------------------------------------------------
add('schritt_nass', 'schritte', .26, 'Nasser Tritt auf Pflaster: harter Absatz, kleine Pfütze spritzt.',
    [e('thud', .01, .1, 120, .6), e('splash', .02, .2, 2300, .55), e('drop', .03, .12, 900, .2)], 3, volume=.3)
add('schritt_fliese', 'schritte', .2, 'Absatz auf Steinfliesen in Halle oder Amt: hell, kurz nachhallend.',
    [e('thud', .005, .07, 160, .5), e('wood', .005, .12, 1200, .5), e('glass', .01, .15, 2600, .08)], 3, volume=.26, echo=.15)
add('schritt_reif', 'schritte', .26, 'Tritt auf gefrorenen Boden: Reif knistert, harter Grund darunter.',
    [e('thud', .01, .1, 110, .55), e('crack', .02, .18, 4200, .5), e('grit', .03, .16, 2800, .3)], 3, volume=.28)

# --- Notenklänge aus Dunscar (ds_klaenge_welt.json), offline gerendert ------------------------------
KLANG = {
    'ds_zug_pfiff_fern': (0, 'Dunscar: Dampfpfeife eines fernen Zuges (Notenklang ds_klaenge_welt).', .3),
    'ds_zug_bremse': (0, 'Dunscar: Zug bremst kreischend ein (Notenklang ds_klaenge_welt).', .22),
    'ds_schalter_klingel': (0, 'Dunscar: Schalterglocke am Bahnhof (Notenklang ds_klaenge_welt).', .25),
    'ds_kalkstaub': (0, 'Dunscar: Windstoß wirbelt Kalkstaub auf (Notenklang ds_klaenge_welt).', .25),
    'ds_klopfen_fern': (0, 'Dunscar: fernes Klopfen im Bruch (Notenklang ds_klaenge_welt).', .25),
    'ds_walze_start': (0, 'Dunscar: Phonographenwalze wird aufgezogen (Notenklang ds_klaenge_welt).', .25),
    'ds_geruest_wind': (8, 'Dunscar: Wind im Gerüst, Metall klingt nach (Notenklang ds_klaenge_welt, Schleife).', .12),
    'ds_stimmen_murmeln': (8, 'Dunscar: ferne Stimmen über den Bahnvierteln (Notenklang ds_klaenge_welt, Schleife).', .14),
    'ds_phonograph': (8, 'Dunscar: Phonograph knistert in der Stube (Notenklang ds_klaenge_welt, Schleife).', .22),
}

def render_klaenge(tmp):
    jobs = [f'ds_klaenge_welt.json:{id}:{sek}' if sek else f'ds_klaenge_welt.json:{id}' for id, (sek, _, _) in KLANG.items()]
    subprocess.run(['node', str(ROOT / 'tools/audio/sfx/render_klaenge.mjs'), str(tmp), *jobs], check=True)
    out = {}
    for id, (sek, _, _) in KLANG.items():
        x = np.fromfile(Path(tmp) / f'{id}.f32', dtype='<f4').astype(np.float64)
        x -= x.mean()
        assert np.isfinite(x).all() and np.max(np.abs(x)) > 0, id
        out[id] = x * (10 ** (-3.1 / 20) / np.max(np.abs(x)))
    return out

def main():
    old = set()
    for f in sorted(OUT.parent.glob('manifest-sfx*.json')):
        if f.name != 'manifest-sfx6.json': old |= set(json.loads(f.read_text())['sounds'])
    ids = set(SOUNDS) | set(KLANG)
    assert not old & ids, old & ids
    assert not set(SOUNDS) & set(KLANG)
    jobs = [(id, spec, v) for id, spec in SOUNDS.items() for v in range(1, spec['variants'] + 1)]
    def job(t):
        id, spec, v = t
        name = id if spec['variants'] == 1 else f'{id}_{v}'
        return [encode(name, render(id, spec, v), ext) for ext in ['ogg', 'mp3']]
    with tempfile.TemporaryDirectory() as tmp:
        klang = render_klaenge(tmp)
    with ThreadPoolExecutor(max_workers=4) as pool:
        reports = [r for b in pool.map(job, jobs) for r in b]
        reports += [r for b in pool.map(lambda kv: [encode(kv[0], kv[1], ext) for ext in ['ogg', 'mp3']], klang.items()) for r in b]
    manifest = dict(batch='sfx6', base='audio/sfx/', formats=['ogg', 'mp3'], sounds={})
    for id, s in SOUNDS.items():
        entry = {k: s[k] for k in ['group', 'volume', 'duration', 'note']}
        if s['variants'] > 1: entry['variants'] = s['variants']
        if s['loop']: entry['loop'] = True
        manifest['sounds'][id] = entry
    for id, (sek, note, vol) in KLANG.items():
        entry = dict(group='stadtklang_noten', volume=vol, duration=round(len(klang[id]) / SR, 3), note=note)
        if sek: entry['loop'] = True
        manifest['sounds'][id] = entry
    (OUT.parent / 'manifest-sfx6.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
    print(f'{len(ids)} Ids, {len(reports)} Dateien, {sum(r["bytes"] for r in reports)} Bytes')

if __name__ == '__main__': main()
