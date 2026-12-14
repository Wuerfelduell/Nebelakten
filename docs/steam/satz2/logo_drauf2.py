"""Setzt das Nebelakten-Logo mit Pillow in die zwölf vorgesehenen PNGs.

Aufruf: python logo_drauf2.py [--quellen ORDNER] [--ausgabe ORDNER]
Die Quellen sind formatfertige PNGs mit den Ausgabenamen. Für das Pressebild
mit Logo dient das Pressebild ohne Logo als Quelle. Ohne Argumente werden die
ausgelieferten Bilder verwendet. Erneutes Setzen ist pixelidentisch.
"""
import argparse
from pathlib import Path

from PIL import Image

ORDNER = Path(__file__).resolve().parent
ORIGINAL = ORDNER.parents[2] / "public/sprites/ui/titel/logo.png"

# Name, ganzzahliger Faktor, linke obere Ecke des sichtbaren Logos
PLATZIERUNGEN = [
    ("library_capsule_600x900", 2, (105, 93)),
    ("library_logo_1280x720", 5, (152, 290)),
    ("event_cover_ea_start_800x450", 1, (44, 27)),
    ("event_header_ea_start_1920x622", 1, (106, 39)),
    ("event_cover_playtest_800x450", 1, (44, 27)),
    ("event_header_playtest_1920x622", 1, (106, 39)),
    ("event_cover_update_800x450", 1, (44, 27)),
    ("event_header_update_1920x622", 1, (106, 39)),
    ("social_banner_1500x500", 2, (88, 85)),
    ("youtube_banner_2560x1440", 3, (621, 597)),
    ("discord_banner_960x540", 2, (52, 48)),
    ("presse_keyart_logo_3840x2160", 6, (216, 145)),
]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--quellen", type=Path, default=ORDNER)
    parser.add_argument("--ausgabe", type=Path, default=ORDNER)
    args = parser.parse_args()
    args.ausgabe.mkdir(parents=True, exist_ok=True)
    with Image.open(ORIGINAL) as datei:
        logo = datei.convert("RGBA")
    logo = logo.crop(logo.getchannel("A").getbbox())
    for name, faktor, position in PLATZIERUNGEN:
        quelle = name.replace("presse_keyart_logo_", "presse_keyart_")
        with Image.open(args.quellen / f"{quelle}.png") as datei:
            bild = datei.convert("RGBA")
        breite, hoehe = map(int, name.rsplit("_", 1)[1].split("x"))
        if bild.size != (breite, hoehe):
            raise ValueError(f"{quelle}: erwartet {breite} × {hoehe}, erhalten {bild.size}")
        stempel = logo.resize((logo.width * faktor, logo.height * faktor), Image.Resampling.NEAREST)
        bild.alpha_composite(stempel, position)
        if name != "library_logo_1280x720":
            bild = bild.convert("RGB")
        ziel = args.ausgabe / f"{name}.png"
        zwischenstand = ziel.with_suffix(".tmp")
        bild.save(zwischenstand, format="PNG")
        zwischenstand.replace(ziel)


if __name__ == "__main__":
    main()
