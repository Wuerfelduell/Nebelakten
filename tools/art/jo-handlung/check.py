#!/usr/bin/env python3
"""JO: Prüft die 26 Handlungs-Streifen gegen die erste Originalzelle."""
from pathlib import Path
import argparse, json
from PIL import Image

SOURCES = {
  "schwindler": "E_schwindler_walk.png",
  "student": "E_student_walk.png",
  "schleierbote": "O_schleierbote_walk.png",
  "wahrsagerin": "E_wahrsagerin_walk.png",
  "kutscher": "E_kutscher_walk.png",
  "sk_chor_sprecher_ansgar": "sk_chor_sprecher_ansgar_walk.png",
  "sk_chor_aussteiger_rike": "sk_chor_aussteiger_rike_walk.png",
  "sk_chor_opfer_jost": "sk_chor_opfer_jost_walk.png",
  "sk_flut_sprecher_maren": "sk_flut_sprecher_maren_walk.png",
  "sk_flut_aussteiger_pell": "sk_flut_aussteiger_pell_walk.png",
  "sk_flut_opfer_lotte": "sk_flut_opfer_lotte_walk.png",
  "nba_lockfeuer_geber": "fig_nba_lockfeuer_geber_walk.png",
  "jory": "I_jory_walk.png",
  "lavinia": "I_lavinia_walk.png",
  "schleier_novizin": "I_ow_schleier_novizin.png",
  "tilly": "I_tilly_walk.png",
  "schleier_messerin": "I_ow_schleier_messerin.png",
  "brannock": "J_brannock_walk.png",
  "nachtwaechter": "E_nachtwaechter_walk.png",
  "sk_asche_sprecher_ida": "sk_asche_sprecher_ida_walk.png",
  "sk_asche_aussteiger_tobin": "sk_asche_aussteiger_tobin_walk.png",
  "sk_asche_opfer_wenz": "sk_asche_opfer_wenz_walk.png",
  "oda_vey": "J_oda_vey_walk.png",
  "fotografin": "E_fotografin_walk.png",
  "mews": "K_mews_walk.png",
  "ashcombe": "K_ashcombe_walk.png"
}


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--root', type=Path, default=Path(__file__).resolve().parents[3])
    args = p.parse_args()
    root = args.root
    directory = root / 'public/sprites/characters'
    results = []
    for id, name in SOURCES.items():
        source = Image.open(directory / name).convert('RGBA')
        sheet = Image.open(directory / (id + '_extra.png'))
        size_ok = source.size == (64, 128) and sheet.size == (64, 32) and sheet.mode == 'RGBA'
        base = source.crop((0, 0, 16, 32))
        frames = [sheet.convert('RGBA').crop((i*16, 0, (i+1)*16, 32)) for i in range(4)]
        binary = set(sheet.convert('RGBA').getchannel('A').getdata()) <= {0, 255}
        base_pixels = list(base.getdata())
        frame_pixels = [list(f.getdata()) for f in frames]
        visible = lambda pixels: {p[:3] for p in pixels if p[3]}
        colors = visible(list(sheet.convert('RGBA').getdata()))
        new_colors = len(colors - visible(base_pixels))
        foot = base.getchannel('A').getbbox()[3] - 1
        feet = all(f.getchannel('A').getbbox() and f.getchannel('A').getbbox()[3]-1 == foot and f.crop((0, max(0, foot-1), 16, 32)).tobytes() == base.crop((0, max(0, foot-1), 16, 32)).tobytes() for f in frames)
        diffs = [sum(a != b for a,b in zip(base_pixels, f)) for f in frame_pixels]
        edge = {i for i in range(512) if i % 16 in (0,15) or i // 16 in (0,31)}
        source_edge = sum(bool(base_pixels[i][3]) for i in edge)
        new_edge = sum(bool(f[i][3]) and not bool(base_pixels[i][3]) for f in frame_pixels for i in edge)
        distinct = frame_pixels[1] != frame_pixels[2]
        passed = size_ok and diffs[0] == 0 and binary and feet and new_colors <= 3 and new_edge == 0 and all(f.getchannel('A').getbbox() for f in frames) and diffs[1] > 0 and diffs[2] > 0 and diffs[3] <= 10 and distinct
        exceptions = []
        if foot != 30: exceptions.append('Fußlinie der Vorlage: y=' + str(foot))
        if len(colors) > 32: exceptions.append('Mehr als 32 Farben bereits in der Vorlage')
        if source_edge: exceptions.append('Randpixel bereits in der Vorlage')
        results.append(dict(id=id, file='characters/'+id+'_extra.png', source='characters/'+name, width=sheet.width, height=sheet.height, colors=len(colors), new_colors=new_colors, first_frame_exact=diffs[0]==0, binary_alpha=binary, foot_y=foot, feet_unchanged=bool(feet), changed_pixels=diffs, source_edge_pixels=source_edge, new_edge_pixels=new_edge, passed=bool(passed), exceptions=exceptions))
    out = root / 'docs/art/batch-jo-handlung-validation.json'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(results, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    print(f"JO: {sum(e['passed'] for e in results)}/{len(results)} technische Prüfungen bestanden; {sum(bool(e['exceptions']) for e in results)} Vorlagen-Ausnahmen.")
    return 0 if all(e['passed'] for e in results) else 1

if __name__ == '__main__':
    raise SystemExit(main())
