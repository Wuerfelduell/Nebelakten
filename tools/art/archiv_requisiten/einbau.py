"""Requisiten aus dem Codex-Eingang (archiv200-184 und stadtarchiv-157) für Varrowmouth, Torfbrüche, Dunscar-Depot/Führerstand und St. Ebba.

Die Pakete liefern 64x64-Einzelbilder (Fußpunkt unten mittig). Im Spiel sind Figuren 16x32 groß,
deshalb werden die Bilder auf 32x32 verkleinert: je 2x2-Block die häufigste deckende Farbe
(bei Gleichstand die dunklere, damit die Kontur erhalten bleibt), transparent nur, wenn höchstens
ein Pixel des Blocks deckt. Ziel: public/sprites/props/archiv/<key>.png.

    python3 tools/art/archiv_requisiten/einbau.py
"""
import os
from collections import Counter
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
EIN = os.path.join(ROOT, 'docs', 'art', 'codex-eingang')
A = os.path.join(EIN, 'archiv200-184', 'public', 'sprites', 'archiv200', 'props')
N = os.path.join(EIN, 'stadtarchiv-157', 'public', 'sprites', 'nb2', 'props')
ZIEL = os.path.join(ROOT, 'public', 'sprites', 'props', 'archiv')

# Schlüssel im Spiel -> Quelle (muss zu ARCHIV_REQUISITEN in src/world/assets.js passen)
QUELLEN = {
    'ar_kaikran': (A, 'hafenanlagen/na3_131_kaikran'),
    'ar_fischtrockengestell': (A, 'hafenanlagen/na3_133_fischtrockengestell'),
    'ar_rettungsstation': (A, 'hafenanlagen/na3_135_rettungsstation'),
    'ar_pegelpfosten': (A, 'hafenanlagen/na3_136_pegelpfosten'),
    'ar_hummerreuse': (A, 'hafenanlagen/na3_137_hummerreuse'),
    'ar_hafenbake': (A, 'hafenanlagen/na3_139_hafenbake'),
    'ar_dockwaage': (A, 'hafenanlagen/na3_140_dockwaage'),
    'ar_wandbriefkasten': (A, 'strasse/na3_101_wandbriefkasten'),
    'ar_strassenpumpe': (A, 'strasse/na3_102_strassenpumpe'),
    'ar_kupferfallrohr': (A, 'strasse/na3_105_kupferfallrohr'),
    'ar_anschlagtafel': (A, 'strasse/na3_106_anschlagtafel'),
    'ar_kohlenluke': (A, 'strasse/na3_107_kohlenluke'),
    'ar_sprechrohrsaeule': (A, 'strasse/na3_109_sprechrohrsaeule'),
    'ar_pferdetraenke': (A, 'strasse/na3_110_pferdetraenke'),
    'ar_karteikastenschrank': (A, 'archiv/na3_111_karteikastenschrank'),
    'ar_drehpult': (A, 'archiv/na3_112_drehpult'),
    'ar_registraturwagen': (A, 'archiv/na3_113_registraturwagen'),
    'ar_planschrank': (A, 'archiv/na3_114_planschrank'),
    'ar_bibliothekstreppe': (A, 'archiv/na3_118_bibliothekstreppe'),
    'ar_beweisschrank': (A, 'archiv/na3_119_beweisschrank'),
    'ar_flutmarke': (N, 'nb2_flood_mark_post'),
    'ar_nebelglocke': (N, 'nb2_fog_warning_bell'),
    'ar_archivkiste_nass': (N, 'nb2_submerged_archive_crate'),
    'ar_gullygitter': (N, 'nb2_storm_drain_grate'),
    'ar_strassenuhr': (N, 'nb2_street_clock_pedestal'),
    'ar_trinkbrunnen': (N, 'nb2_public_drinking_fountain'),
    'ar_papierkorb': (N, 'nb2_street_litter_basket'),
    'ar_kanalleiter': (N, 'nb2_sewer_ladder_top'),
    'ar_umleitungsbock': (N, 'nb2_wooden_detour_barrier'),
    'ar_paketkarren': (N, 'nb2_railway_parcel_cart'),
    'ar_kartenschrank': (N, 'nb2_map_drawer_cabinet'),
    # Runde 2: Torfbrüche (Moorritual), Dunscar-Depot und Führerstand (Industrie), St. Ebba (Krypta)
    'ar_torfstele': (A, 'moorritual/na3_152_torfstele'),
    'ar_wurzelstuhl': (A, 'moorritual/na3_151_wurzelstuhl'),
    'ar_faecherpilzstamm': (A, 'moorritual/na3_153_faecherpilzstamm'),
    'ar_rohrkolben': (A, 'moorritual/na3_154_rohrkolbenbuendel'),
    'ar_nietbock': (A, 'industrie/na3_126_nietbock'),
    'ar_signalhebelbank': (A, 'industrie/na3_124_signalhebelbank'),
    'ar_dampfkessel': (A, 'industrie/na3_122_dampfkessel'),
    'ar_weichenbock': (N, 'nb2_railway_switch_stand'),
    'ar_druckventil': (N, 'nb2_pressure_valve_post'),
    'ar_trauerbank': (A, 'krypta/na3_142_trauerbank'),
    'ar_raeucherdreifuss': (A, 'krypta/na3_148_raeucherdreifuss'),
    'ar_reliquienschrein': (A, 'krypta/na3_146_reliquienschrein'),
    # Runde 3: Sternwarte am Krater
    'ar_teleskop_verhuellt': (N, 'nb2_shrouded_telescope'),
    'ar_planetarium': (N, 'nb2_orrery_pedestal'),
    'ar_wetterbuchtisch': (N, 'nb2_weather_record_table'),
}


def halbieren(im):
    im = im.convert('RGBA')
    w, h = im.width // 2, im.height // 2
    src = im.load()
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    dst = out.load()
    for y in range(h):
        for x in range(w):
            px = [src[2 * x + dx, 2 * y + dy] for dy in (0, 1) for dx in (0, 1)]
            deckend = [p for p in px if p[3] >= 128]
            if len(deckend) < 2:
                continue
            zahl = Counter(p[:3] for p in deckend)
            beste = max(zahl.values())
            farbe = min((c for c, n in zahl.items() if n == beste), key=lambda c: c[0] * 3 + c[1] * 6 + c[2])
            dst[x, y] = (*farbe, 255)
    return out


def main():
    os.makedirs(ZIEL, exist_ok=True)
    for key, (basis, rel) in QUELLEN.items():
        im = Image.open(os.path.join(basis, rel + '.png'))
        assert im.size == (64, 64), (key, im.size)
        halbieren(im).save(os.path.join(ZIEL, key + '.png'), optimize=True)
    print(len(QUELLEN), 'Requisiten nach', os.path.relpath(ZIEL, ROOT))


if __name__ == '__main__':
    main()
