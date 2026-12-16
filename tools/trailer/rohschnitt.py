#!/usr/bin/env python3
"""Rohschnitt des Trailers nach Schnittplan. Aufruf (im Repo-Ordner, nach npm run trailer, npm run trailer -- --sprache en, npm run trailer:musik): python3 tools/trailer/rohschnitt.py trailer-aufnahmen <sprache de|en> <ausgabe.mp4>"""
import subprocess, sys, os

SRC, LANG, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
CLIPS = SRC if LANG == 'de' else os.path.join(SRC, 'en')
MUSIK = os.path.join(SRC, 'musik')
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pixelify-sans.ttf')  # Pixelify Sans (OFL, public/fonts/pixelify-sans/OFL.txt)
LOGO = os.environ.get('LOGO', 'public/sprites/ui/titel/logo_2x.png')  # im Repo-Ordner starten

# id, start, dauer, modus (lb = Kinobalken, kampf = Balken + Bühne nach oben, voll = ganzes Bild), Text DE, Text EN
PLAN = [
    ('nebelgasse', 0.3, 4.5, 'lb', 'In Kettlegate erlöschen die Laternen.', 'In Kettlegate, the lanterns are going out.'),
    ('geistsicht', 0.0, 4.0, 'lb', 'Sieh, was andere nicht sehen.', 'See what others cannot.'),
    ('greta', 0.8, 5.0, 'voll', '', ''),
    ('fallwand', 0.0, 6.0, 'voll', '', ''),
    ('altmarkt', 0.5, 4.0, 'lb', 'Befrage die Stadt. Zieh deine eigenen Schlüsse.', 'Question the city. Draw your own conclusions.'),
    ('aufstieg', 0.0, 4.0, 'zoom3:340:280', 'Trink den Trank. Werde Pfadgänger.', 'Drink the potion. Become a Pathwalker.'),
    ('chorfanatiker', 0.5, 3.5, 'kampf', 'Rundenkämpfe mit Taktgefühl.', 'Turn-based fights with timing.'),
    ('wexmoor', 0.3, 4.5, 'lb', 'Drei Städte. Jede verbirgt etwas.', 'Three cities. Each one hiding something.'),
    ('bahnhof', 0.3, 3.5, 'lb', '', ''),
    ('kalkmarkt', 0.3, 4.5, 'lb', '', ''),
    ('koop', 0.3, 4.5, 'lb', 'Allein oder zu zweit – lokal und online.', 'Solo or co-op – local and online.'),
    # 16.12.: Seb will ein gefährliches Spiel, der Trailer sagt es offen. Zweite Hälfte des Lagerhaus-Kampfes als Schlussbild.
    ('chorfanatiker', 4.0, 3.5, 'kampf', 'Wer unvorbereitet kämpft, verliert.', 'Fight unprepared and you will lose.'),
    # Kein Starling im Trailer (Seb 16.12.: Spoiler). Der Take bleibt in szenen.mjs, kommt aber nicht in den Schnitt.
]
SCHWARZ, LOGO_DAUER = 1.0, 6.5
ENDE = {
    'de': ('Early Access · Kapitel 1–3', 'Jetzt auf Steam wunschlisten'),
    'en': ('Early Access · Chapters 1–3', 'Wishlist now on Steam'),
}[LANG]
FARBE = '0xE8D9B0'

def esc(t):
    return t.replace('\\', '\\\\').replace(':', '\\:').replace("'", "’").replace('%', '\\%')

def text(t, y, size=40, fade_end=None):
    return (f"drawtext=fontfile={FONT}:text='{esc(t)}':fontcolor={FARBE}:fontsize={size}:"
            f"x=(w-text_w)/2:y={y}")

inputs, filters, labels = [], [], []
for i, (cid, start, dauer, modus, de, en) in enumerate(PLAN):
    inputs += ['-ss', str(start), '-t', str(dauer), '-i', os.path.join(CLIPS, cid + '.mp4')]
    f = f'[{i}:v]fps=60,setpts=PTS-STARTPTS'
    if modus == 'lb':
        f += ',crop=1920:800:0:140,pad=1920:1080:0:140:black'
    elif modus.startswith('zoom3'):
        # Ausschnitt 640x360 um den Ermittler, dreifach vergrößert (ganzzahlig, Pixel bleiben scharf)
        _, zx, zy = modus.split(':')
        f += f',crop=640:360:{zx}:{zy},scale=1920:1080:flags=neighbor,crop=1920:800:0:140,pad=1920:1080:0:140:black'
    elif modus == 'kampf':
        # Unter der Kampfbühne liegt ein leerer Streifen (dort sitzt im Spiel das Menü)
        f += ',crop=1920:800:0:130,pad=1920:1080:0:140:black'
    t = de if LANG == 'de' else en
    if t:
        f += ',' + text(t, 1080 - 140 + 50)
    f += f",fade=in:st=0:d=0.25,fade=out:st={dauer - 0.25}:d=0.25,format=yuv420p[v{i}]"
    filters.append(f)
    labels.append(f'[v{i}]')

n = len(PLAN)
inputs += ['-f', 'lavfi', '-t', str(SCHWARZ), '-i', 'color=black:s=1920x1080:r=60']
filters.append(f'[{n}:v]format=yuv420p[v{n}]'); labels.append(f'[v{n}]')
inputs += ['-loop', '1', '-t', str(LOGO_DAUER), '-i', LOGO]
filters.append(
    f'color=black:s=1920x1080:r=60:d={LOGO_DAUER}[bg];'
    f'[{n + 1}:v]scale=1280:256:flags=neighbor[lg];'
    f'[bg][lg]overlay=(W-w)/2:330,'
    + text(ENDE[0], 640, 48) + ',' + text(ENDE[1], 730, 40)
    + f',fade=in:st=0:d=0.6,fade=out:st={LOGO_DAUER - 0.8}:d=0.8,format=yuv420p[v{n + 1}]')
labels.append(f'[v{n + 1}]')
filters.append(''.join(labels) + f'concat=n={n + 2}:v=1:a=0[v]')

# Musik: Titelstück bis zum ersten Kampf, dann Bossmusik, unter dem Logo das Fall-gelöst-Stück
wechsel = sum(p[2] for p in PLAN[:6])
logo_start = sum(p[2] for p in PLAN) + SCHWARZ
total = logo_start + LOGO_DAUER
a = n + 2
inputs += ['-i', os.path.join(MUSIK, 'titel.wav'), '-i', os.path.join(MUSIK, 'boss.wav'), '-i', os.path.join(MUSIK, 'fall_geloest.wav')]
filters.append(f'[{a}:a]atrim=0:{wechsel + 1},afade=in:st=0:d=1.5,afade=out:st={wechsel - 0.3}:d=1.2,asetpts=PTS-STARTPTS[m1]')
boss_len = logo_start - wechsel
filters.append(f'[{a + 1}:a]atrim=0:{boss_len},afade=in:st=0:d=0.4,afade=out:st={boss_len - 0.6}:d=0.6,asetpts=PTS-STARTPTS,adelay={int(wechsel * 1000)}|{int(wechsel * 1000)}[m2]')
filters.append(f'[{a + 2}:a]atrim=0:{LOGO_DAUER},afade=out:st={LOGO_DAUER - 1.5}:d=1.5,asetpts=PTS-STARTPTS,adelay={int(logo_start * 1000)}|{int(logo_start * 1000)}[m3]')
filters.append(f'[m1][m2][m3]amix=inputs=3:normalize=0,atrim=0:{total},alimiter=limit=0.89[a]')

cmd = ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *inputs, '-filter_complex', ';'.join(filters),
       '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p',
       '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', OUT]
subprocess.run(cmd, check=True)
print(OUT, round(total, 1), 's')
