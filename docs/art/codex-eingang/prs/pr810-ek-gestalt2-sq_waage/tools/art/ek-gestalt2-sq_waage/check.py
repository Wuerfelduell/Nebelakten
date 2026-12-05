#!/usr/bin/env python3
"""Exact, reproducible EK sprite checks and diagnostic previews.

This tool never modifies sprite artwork. It reads original baseline images from
--baseline (a repo root or sprites root), or from the pinned Git revision.
Each emitted check.py is standalone and uses the same implementation.
"""
from __future__ import annotations

import argparse
import copy
import hashlib
import io
import json
import subprocess
import sys
from collections import Counter, deque
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont

DEFAULT_PATH = 'sq_waage'
DEFAULT_REVISION = "3deb2a5e09a67980e0ebcc4230a2e91a928605cd"
PATHS = ("laterne", "faden", "maske", "echo", "kessel", "eisen", "schluessel", "sq_waage", "sq_moor", "sq_uhr")
ANIMATIONS = ("idle", "attack1", "attack2", "special", "hurt", "defeated")
BG = (42, 42, 51, 255)
TEXT = (223, 220, 208, 255)


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def pixels(image):
    """Support both present and older Pillow versions without warnings."""
    reader = getattr(image, "get_flattened_data", None)
    return reader() if reader is not None else image.getdata()


def normal_rgba(image):
    """Preserve alpha; normalize only invisible RGB for fair comparisons."""
    image = image.convert("RGBA")
    result = Image.new("RGBA", image.size)
    result.putdata([p if p[3] else (0, 0, 0, 0) for p in pixels(image)])
    return result


def visible_mask(image):
    return image.convert("RGBA").getchannel("A").point(lambda a: 255 if a else 0)


def area(mask):
    return mask.histogram()[255]


def components(mask):
    w, h = mask.size
    occupied = {(x, y) for y in range(h) for x in range(w) if mask.getpixel((x, y))}
    found = []
    while occupied:
        seed = occupied.pop()
        component = {seed}
        queue = deque([seed])
        while queue:
            x, y = queue.popleft()
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    q = (x + dx, y + dy)
                    if q in occupied:
                        occupied.remove(q)
                        component.add(q)
                        queue.append(q)
        found.append(component)
    return found


def exclude_shadow(mask):
    """Remove only separate, small, flat, low-centered components.

    Never remove a connected part of the creature. If the mask is ambiguous,
    retain it and expose the raw as well as the conservative measurement.
    """
    w, h = mask.size
    total = area(mask)
    result = mask.copy()
    removed = []
    for part in components(mask):
        xs, ys = zip(*part)
        box = (min(xs), min(ys), max(xs) + 1, max(ys) + 1)
        pw, ph = box[2] - box[0], box[3] - box[1]
        cx = (box[0] + box[2] - 1) / 2
        if (box[1] >= int(h * 0.85) and ph <= max(3, h // 24)
                and pw >= ph * 2 and pw <= w * 0.60
                and abs(cx - (w - 1) / 2) <= w * 0.20
                and len(part) <= total * 0.12):
            for xy in part:
                result.putpixel(xy, 0)
            removed.append({"bbox": list(box), "pixels": len(part)})
    return result, removed


def bottom_center_pair(a, b):
    aa, bb = a.getbbox(), b.getbbox()
    ac = a.crop(aa) if aa else Image.new("L", (1, 1))
    bc = b.crop(bb) if bb else Image.new("L", (1, 1))
    size = (max(ac.width, bc.width), max(ac.height, bc.height))
    aligned = []
    for c in (ac, bc):
        canvas = Image.new("L", size)
        canvas.paste(c, ((size[0] - c.width) // 2, size[1] - c.height))
        aligned.append(canvas)
    return aligned


def iou(a, b):
    a, b = bottom_center_pair(a, b)
    intersection = area(ImageChops.darker(a, b))
    union = area(ImageChops.lighter(a, b))
    return {"intersection": intersection, "union": union,
            "iou": intersection / union if union else 0.0,
            "aligned_canvas": list(a.size)}


def delta_pixels(a, b):
    a, b = normal_rgba(a), normal_rgba(b)
    if a.size != b.size:
        raise ValueError("Delta needs equally sized cells")
    return sum(pa != pb for pa, pb in zip(pixels(a), pixels(b)))


def frame_list(image, cell, columns, rows):
    w, h = cell
    return [image.crop((c*w, r*h, (c+1)*w, (r+1)*h))
            for r in range(rows) for c in range(columns)]


def exact_template_comparison(current, reference):
    if current.size != reference.size:
        return {"comparable": False, "reason": "different sheet dimensions",
                "current_size": list(current.size), "reference_size": list(reference.size)}
    cp, rp = list(pixels(normal_rgba(current))), list(pixels(normal_rgba(reference)))
    denominator = sum(p[3] > 0 for p in rp)
    matches = sum(a == b and b[3] > 0 for a, b in zip(cp, rp))
    return {"comparable": True, "denominator": "opaque reference pixels",
            "reference_opaque_pixels": denominator, "same_position_same_rgba_pixels": matches,
            "ratio": matches / denominator if denominator else None}


class References:
    def __init__(self, repo, baseline, revision):
        self.repo, self.baseline, self.revision = repo, baseline, revision
        self.records = {}

    def read(self, relative):
        data, source = None, None
        if self.baseline:
            for root in (self.baseline / "public" / "sprites", self.baseline):
                path = root / relative
                if path.is_file():
                    data, source = path.read_bytes(), "baseline"
                    break
        if data is None:
            git_path = "public/sprites/" + relative
            proc = subprocess.run(["git", "-C", str(self.repo), "show", f"{self.revision}:{git_path}"],
                                  stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            if proc.returncode == 0:
                data, source = proc.stdout, "git"
        if data is None:
            return None
        self.records[relative] = {"sha256": sha256(data), "reference_revision": self.revision,
                                  "source": source}
        return data

    def image(self, relative):
        data = self.read(relative)
        return Image.open(io.BytesIO(data)).convert("RGBA") if data is not None else None


def add_check(report, name, passed, actual=None, expected=None):
    item = {"check": name, "passed": bool(passed)}
    if actual is not None:
        item["actual"] = actual
    if expected is not None:
        item["expected"] = expected
    report["checks"].append(item)


def inspect_asset(repo, relative, expected_size, cell, columns, rows, report):
    path = repo / "public" / "sprites" / relative
    if not path.is_file():
        add_check(report, relative + ":exists", False)
        return None, []
    raw = path.read_bytes()
    im = Image.open(io.BytesIO(raw))
    mode = im.mode
    rgba = im.convert("RGBA")
    colors = Counter(p[:3] for p in pixels(rgba) if p[3])
    alphas = sorted(set(pixels(rgba.getchannel("A"))))
    frames = frame_list(rgba, cell, columns, rows)
    record = {"file": relative, "sha256": sha256(raw), "mode": mode,
              "size": list(im.size), "cell": list(cell), "columns": columns, "rows": rows,
              "visible_colors": len(colors), "alpha_values": alphas,
              "visible_pixels": sum(colors.values()),
              "palette": ["#%02x%02x%02x" % rgb for rgb in sorted(colors)]}
    report["assets"].append(record)
    add_check(report, relative + ":rgba", mode == "RGBA", mode, "RGBA")
    add_check(report, relative + ":dimensions", im.size == expected_size, list(im.size), list(expected_size))
    add_check(report, relative + ":binary_alpha", set(alphas) <= {0, 255}, alphas, [0, 255])
    add_check(report, relative + ":transparent_background", 0 in alphas)
    add_check(report, relative + ":palette", 16 <= len(colors) <= 32, len(colors), "16..32")
    add_check(report, relative + ":no_pure_white", (255, 255, 255) not in colors)
    record["outline_color_present"] = (26, 28, 44) in colors
    add_check(report, relative + ":outline_color_present", record["outline_color_present"],
              record["outline_color_present"], "#1a1c2c is present; continuity requires visual review")
    cell_records, border_bad, empty = [], [], []
    for n, f in enumerate(frames):
        mask = visible_mask(f)
        pix = mask.load()
        edge = sum(pix[x, 0] > 0 for x in range(f.width))
        edge += sum(pix[x, f.height-1] > 0 for x in range(f.width))
        edge += sum(pix[0, y] > 0 for y in range(1, f.height-1))
        edge += sum(pix[f.width-1, y] > 0 for y in range(1, f.height-1))
        count = area(mask)
        if edge:
            border_bad.append({"frame": n, "pixels": edge})
        if not count:
            empty.append(n)
        cell_records.append({"frame": n, "opaque_pixels": count, "bbox": mask.getbbox(), "edge_pixels": edge})
    record["frames"] = cell_records
    add_check(report, relative + ":cell_margin_1px", not border_bad, border_bad, "zero visible border pixels")
    add_check(report, relative + ":all_cells_occupied", not empty, empty, "no empty cells")
    return rgba, frames


def analyze(path_id, repo, references):
    report = {"schema": 1, "package": "ek-gestalt2-" + path_id,
              "path": path_id, "reference_revision": references.revision,
              "checks": [], "assets": [], "comparisons": {},
              "methods": {
                  "silhouette": "Binary alpha masks; crop to occupied bounds; align bottom-center with integer placement; no scaling.",
                  "shadow_exclusion": "Only disconnected lower-center components: y>=85% of cell, height<=max(3,h//24), width>=2*height and <=60% cell, center within20%, area<=12% foreground. Connected/ambiguous parts retained. Raw masks also reported.",
                  "pixel_similarity": "Exact same-position RGBA over opaque reference pixels; RGB of fully transparent pixels ignored.",
                  "movement": "Count of pixels whose normalized RGBA differs from idle frame0; includes changed color or alpha.",
                  "frame_numbering": "Zero-based global indexes; local frames3/4 means global8/9 in attack1."
              },
              "visual_review_required": ["Living creature anatomy, motif grown into body", "Style and material consistency", "Right-facing battle poses", "Four distinct map directions with true back view", "Shaded dimensional ranged attack", "Detached falling wings and final prone defeated pose"]}
    specs = [
        ("battle", f"battle/hg_battle_{path_id}_s2.png", (576, 576), (96, 96), 6, 6),
        ("map", f"characters/hg_form_{path_id}_s2.png", (128, 192), (32, 48), 4, 4),
        ("ui", f"ui/hg_zug_{path_id}_s2.png", (32, 32), (32, 32), 1, 1),
    ]
    images, frames = {}, {}
    for kind, rel, size, cell, cols, rows in specs:
        im, ff = inspect_asset(repo, rel, size, cell, cols, rows, report)
        images[kind], frames[kind] = im, ff
        if im is None:
            continue
        for stage in ("s4", "s3", "old_s2"):
            suffix = "" if stage == "s4" else ("_s3" if stage == "s3" else "_s2")
            reference_rel = rel.replace("_s2.png", suffix + ".png")
            ref_im = references.image(reference_rel)
            if ref_im is None:
                if kind in ("battle", "map") and stage == "s3":
                    add_check(report, f"{kind}:reference_s3_available", False)
                continue
            comp = exact_template_comparison(im, ref_im)
            report["comparisons"][f"{kind}_{stage}_exact_pixels"] = comp
            if comp["comparable"] and comp["ratio"] is not None:
                add_check(report, f"{kind}:{stage}:template_similarity", comp["ratio"] <= .25,
                          comp["ratio"], "<=0.25 of opaque reference pixels")
        if kind in ("battle", "map"):
            s3_rel = rel.replace("_s2.png", "_s3.png")
            s3 = references.image(s3_rel)
            if s3 is not None:
                old_cell = s3.crop((0, 0, cell[0], cell[1]))
                old_raw, new_raw = visible_mask(old_cell), visible_mask(ff[0])
                old_body, old_removed = exclude_shadow(old_raw)
                new_body, new_removed = exclude_shadow(new_raw)
                raw_measure = iou(old_raw, new_raw)
                body_measure = iou(old_body, new_body)
                data = {"raw": {**raw_measure, "reference_area": area(old_raw), "new_area": area(new_raw)},
                        "body_without_detected_shadow": {**body_measure, "reference_area": area(old_body), "new_area": area(new_body)},
                        "removed_reference_shadow": old_removed, "removed_new_shadow": new_removed}
                report["comparisons"][f"{kind}_s3_silhouette"] = data
                threshold = .45 if kind == "battle" else .60
                add_check(report, kind + ":s3_silhouette_iou", body_measure["iou"] < threshold,
                          body_measure["iou"], f"<{threshold}")
                add_check(report, kind + ":area_at_least_s3", area(new_body) >= area(old_body),
                          {"new": area(new_body), "s3": area(old_body)}, "new >= s3, excluding conservatively detected shadow")
    bf = frames.get("battle", [])
    if bf:
        add_check(report, "battle:attack1_local_frames_3_4_identical", delta_pixels(bf[8], bf[9]) == 0,
                  delta_pixels(bf[8], bf[9]), "0 differing pixels")
        report["battle_motion"] = {}
        for row, animation in enumerate(ANIMATIONS):
            diffs = [delta_pixels(bf[0], f) for f in bf[row*6:row*6+6]]
            unique = len({normal_rgba(f).tobytes() for f in bf[row*6:row*6+6]})
            report["battle_motion"][animation] = {"difference_from_idle0": diffs, "unique_frames": unique}
            if animation in ("attack1", "attack2", "special", "defeated"):
                add_check(report, f"battle:{animation}:movement", max(diffs) >= 800, max(diffs), ">=800 pixels")
        add_check(report, "battle:idle_is_animated", report["battle_motion"]["idle"]["unique_frames"] > 1)
    mf = frames.get("map", [])
    if mf:
        report["map_motion"] = {}
        for row, direction in enumerate(("down", "left", "right", "up")):
            ff = mf[row*4:row*4+4]
            strips = [normal_rgba(f.crop((0, 44, 32, 47))) for f in ff]
            unique = len({normal_rgba(f).tobytes() for f in ff})
            shadow_equal = len({s.tobytes() for s in strips}) == 1
            shadow_occupied = all(area(visible_mask(s)) > 0 for s in strips)
            report["map_motion"][direction] = {"unique_frames": unique,
                "shadow_y44_46_static": shadow_equal, "shadow_strip_occupied": shadow_occupied,
                "difference_from_frame0": [delta_pixels(ff[0], f) for f in ff]}
            add_check(report, f"map:{direction}:animated", unique > 1)
            add_check(report, f"map:{direction}:shadow_static_y44_46", shadow_equal)
            add_check(report, f"map:{direction}:shadow_present_y44_46", shadow_occupied)
        same_front = delta_pixels(mf[0], mf[12]) == 0
        flipped_front = delta_pixels(mf[0].transpose(Image.Transpose.FLIP_TOP_BOTTOM), mf[12]) == 0
        add_check(report, "map:back_not_identical_or_inverted_front", not same_front and not flipped_front)
    report["reference_files"] = references.records
    failed = [c["check"] for c in report["checks"] if not c["passed"]]
    report["summary"] = {"checks": len(report["checks"]), "passed": len(report["checks"]) - len(failed),
                         "failed": len(failed), "all_passed": not failed, "failed_checks": failed,
                         "artistic_review": "not asserted by numeric validation"}
    return report, images, frames


def make_manifest(path_id, references):
    original = references.read("manifest-halbgott.json")
    template = json.loads(original) if original else {"assets": []}
    assets = []
    for kind, prefix, folder, size, cell, cols, rows in [
        ("battle", "hg_battle", "battle", (576,576),(96,96),6,6),
        ("walk", "hg_form", "characters", (128,192),(32,48),4,4),
        ("ui", "hg_zug", "ui", (32,32),(32,32),1,1)]:
        old_id = prefix + "_" + path_id
        a = copy.deepcopy(next((a for a in template.get("assets",[]) if a.get("id") == old_id), {}))
        a.update({"id": old_id + "_s2", "file": f"{folder}/{old_id}_s2.png",
                  "width": size[0], "height":size[1], "kind":kind,"transparent":True,
                  "frameWidth":cell[0],"frameHeight":cell[1],"columns":cols,"rows":rows})
        if kind == "battle":
            a["animations"] = {name:{"frames":list(range(row*6,row*6+6)),
                "frameRate":6 if row==0 else 8,"repeat":-1 if row==0 else 0}
                for row,name in enumerate(ANIMATIONS)}
            a["anticipationHoldFrames"] = {"attack1":[8,9]}
            a["facing"] = "right"
        elif kind == "walk":
            a["baseline"] = 46
            a["animations"] = {name:{"frames":list(range(row*4,row*4+4)),"frameRate":6,"repeat":-1}
                for row,name in enumerate(("down","left","right","up"))}
            a["motion"] = "hover"
        else:
            a.pop("animations",None)
            # Do not inherit an old provenance assertion: this run's portrait
            # may have been generated independently. Actual sources are in the
            # generation metadata.
            a.pop("derivedFrom",None)
        assets.append(a)
    return {"version":1,"batch":"ek-gestalt2-"+path_id,"paletteMaxVisibleColors":32,
            "status":"art-only export; runtime integration separate","assets":assets}


def font(size=22):
    for name in ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf"):
        try:
            return ImageFont.truetype(name,size)
        except OSError:
            pass
    return ImageFont.load_default()


def label(draw, xy, text, size=22, fill=TEXT):
    draw.text(xy, text, font=font(size), fill=fill)


def paste_rgba(canvas, sprite, xy, scale=3):
    sprite = sprite.convert("RGBA").resize((sprite.width*scale,sprite.height*scale),Image.Resampling.NEAREST)
    canvas.alpha_composite(sprite,xy)


def create_preview(output, path_id, report, images, refs):
    canvas = Image.new("RGBA",(2248,2260),BG)
    d = ImageDraw.Draw(canvas)
    label(d,(24,18),f"EK · {path_id} · Seq 2 Engel",30)
    label(d,(24,60),"3× Nearest Neighbor · alle exportierten Frames · Hintergrund #2a2a33",20)
    headings = ("Seq 3 · eingebaut", "Seq 2 · bisher", "Seq 2 · neu")
    compare = [refs.image(f"battle/hg_battle_{path_id}_s3.png"),
               refs.image(f"battle/hg_battle_{path_id}_s2.png"),images.get("battle")]
    for n,(heading,im) in enumerate(zip(headings,compare)):
        x=24+n*368
        label(d,(x,112),heading,24)
        if im:
            paste_rgba(canvas,im.crop((0,0,96,96)),(x,154))
    comp=report["comparisons"].get("battle_s3_silhouette",{})
    if comp:
        b=comp["body_without_detected_shadow"]
        label(d,(1160,154),f"Fläche: {b['new_area']} / Seq 3: {b['reference_area']} px",23)
        label(d,(1160,194),f"Silhouetten-IoU: {b['iou']:.4f} · Ziel < 0,45",23)
    label(d,(1160,255),f"Prüfungen: {report['summary']['passed']}/{report['summary']['checks']}",23)
    label(d,(1160,297),"Zahlen ersetzen keine Sichtprüfung.",20)
    label(d,(24,490),"Neues Kampfblatt · idle / attack1 / attack2 / special / hurt / defeated",24)
    battle=images.get("battle")
    if battle:
        paste_rgba(canvas,battle,(24,532))
    label(d,(1784,490),"Kartenblatt · 3×",23)
    map_im=images.get("map")
    if map_im:
        paste_rgba(canvas,map_im,(1784,532))
    label(d,(1784,1130),"unten / links / rechts / oben",18)
    label(d,(1784,1194),"Zugbild · 3×",23)
    if images.get("ui"):
        paste_rgba(canvas,images["ui"],(1784,1236))
    canvas.convert("RGB").save(output)


def silhouette_image(mask):
    im=Image.new("RGBA",mask.size,(0,0,0,0))
    im.paste((0,0,0,255),(0,0,mask.width,mask.height),mask)
    return im


def overlap_image(a,b):
    a,b=bottom_center_pair(a,b)
    im=Image.new("RGBA",a.size,(0,0,0,0))
    for y in range(a.height):
        for x in range(a.width):
            aa,bb=a.getpixel((x,y)),b.getpixel((x,y))
            if aa and bb: im.putpixel((x,y),(35,36,43,255))
            elif aa: im.putpixel((x,y),(186,72,92,255))
            elif bb: im.putpixel((x,y),(29,130,132,255))
    return im


def create_silhouettes(output,path_id,report,images,refs):
    canvas=Image.new("RGBA",(1440,850),(218,216,207,255));d=ImageDraw.Draw(canvas)
    dark=(35,36,43,255)
    label(d,(24,18),f"EK · {path_id} · Silhouetten",30,dark)
    label(d,(24,60),"Binäres Alpha, unten mittig ausgerichtet, kein Skalieren zwischen Stufen",20,dark)
    for kind,folder,prefix,cell,y,threshold in [
        ("battle","battle","hg_battle",(96,96),155,.45),
        ("map","characters","hg_form",(32,48),604,.60)]:
        s3=refs.image(f"{folder}/{prefix}_{path_id}_s3.png")
        old2=refs.image(f"{folder}/{prefix}_{path_id}_s2.png")
        new=images.get(kind)
        if s3 is None or new is None: continue
        raw=[visible_mask(im.crop((0,0,*cell))) for im in (s3,old2 or s3,new)]
        bodies=[exclude_shadow(m)[0] for m in raw]
        common=(max(m.getbbox()[2]-m.getbbox()[0] for m in bodies if m.getbbox()),
                max(m.getbbox()[3]-m.getbbox()[1] for m in bodies if m.getbbox()))
        for col,(heading,m) in enumerate(zip(("Seq 3","Seq 2 alt","Seq 2 neu"),bodies)):
            x=24+col*352
            label(d,(x,y-40),heading,23,dark)
            cm=Image.new("L",common);box=m.getbbox()
            if box:
                crop=m.crop(box);cm.paste(crop,((common[0]-crop.width)//2,common[1]-crop.height))
            paste_rgba(canvas,silhouette_image(cm),(x,y),3)
        label(d,(1080,y-40),"Überlagerung S3 / neu",21,dark)
        paste_rgba(canvas,overlap_image(bodies[0],bodies[2]),(1080,y),3)
        measurement=report["comparisons"].get(kind+"_s3_silhouette",{}).get("body_without_detected_shadow",{})
        if measurement:
            text_y=470 if kind=="battle" else 780
            label(d,(24,text_y),f"{kind}: IoU {measurement['iou']:.4f} (Ziel < {threshold:.2f}); Fläche S3 {measurement['reference_area']} → neu {measurement['new_area']} px",21,dark)
    label(d,(800,815),"Rot: nur S3 · Türkis: nur neu · Dunkel: beide",18,dark)
    canvas.convert("RGB").save(output)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--path",choices=PATHS,default=DEFAULT_PATH)
    parser.add_argument("--repo",type=Path)
    parser.add_argument("--baseline",type=Path)
    parser.add_argument("--reference-revision",default=DEFAULT_REVISION)
    parser.add_argument("--no-previews",action="store_true")
    parser.add_argument("--no-install-check",action="store_true")
    parser.add_argument("--allow-failures",action="store_true",help="Write truthful report but return status0 for packaging; checks remain failed.")
    args=parser.parse_args()
    if not args.path:
        parser.error("--path is required")
    if args.repo:
        repo=args.repo.resolve()
    elif DEFAULT_PATH:
        repo=Path(__file__).resolve().parents[3]
    else:
        parser.error("--repo is required")
    baseline=args.baseline.resolve() if args.baseline else None
    refs=References(repo,baseline,args.reference_revision)
    report,images,frames=analyze(args.path,repo,refs)
    batch="ek-gestalt2-"+args.path
    docs=repo/"docs"/"art";docs.mkdir(parents=True,exist_ok=True)
    sprite_dir=repo/"public"/"sprites";sprite_dir.mkdir(parents=True,exist_ok=True)
    manifest=make_manifest(args.path,refs)
    (sprite_dir/f"manifest-{batch}.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
    generation_path=docs/f"batch-{batch}-generation.json"
    if generation_path.exists():
        generation=json.loads(generation_path.read_text())
    else:
        generation={"package":batch,"path":args.path,"generator":None,
                    "prompts":[],"generation_status":"Prompts not yet recorded; populate from actual generation history."}
    generation.setdefault("reference_revision",args.reference_revision)
    generation["reference_files"]=refs.records
    generation["validation_script"]=f"tools/art/{batch}/check.py"
    generation_path.write_text(json.dumps(generation,ensure_ascii=False,indent=2)+"\n")
    if not args.no_previews:
        create_preview(docs/f"batch-{batch}-preview.png",args.path,report,images,refs)
        create_silhouettes(docs/f"batch-{batch}-silhouetten.png",args.path,report,images,refs)
    report["reference_files"]=refs.records
    report_path=docs/f"batch-{batch}-validation.json"
    report_path.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
    if not args.no_install_check:
        target=repo/"tools"/"art"/batch/"check.py";target.parent.mkdir(parents=True,exist_ok=True)
        source=Path(__file__).read_text()
        source=source.replace("DEFAULT_PATH = None",f"DEFAULT_PATH = {args.path!r}",1)
        source=source.replace(f'DEFAULT_REVISION = "{DEFAULT_REVISION}"',f'DEFAULT_REVISION = "{args.reference_revision}"',1)
        target.write_text(source)
    print(json.dumps({"path":args.path,"report":str(report_path),**report["summary"]},ensure_ascii=False,indent=2))
    return 0 if report["summary"]["all_passed"] or args.allow_failures else 1


if __name__=="__main__":
    raise SystemExit(main())
