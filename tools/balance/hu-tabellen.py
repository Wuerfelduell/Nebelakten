"""Auswertung der JSONL-Läufe. Aufruf im Repo: python tools/balance/hu-tabellen.py MESSORDNER"""
import json
import sys
import subprocess
from pathlib import Path
from statistics import mean, median
from collections import Counter

target = Path(__file__).resolve().parent
source = Path(sys.argv[-1]).resolve()
if "--messen" in sys.argv:
    source.mkdir(parents=True, exist_ok=True)
    jobs = [(f"{mode}-{idx}", "hu-lauf.mjs", mode, str(idx))
            for mode, indices in [("profil",range(1,10)),("kapitel",range(1,8)),("feld",range(1,8))] for idx in indices]
    for mode in ["gegenprobe", "kalibrierung", "schwelle", "ankunft", "technik"]:
        name = mode + "-alle" if mode in ("kalibrierung", "gegenprobe") else mode
        jobs.append((name,"hu-lauf.mjs",mode,"alle"))
    jobs.append(("botprobe","hu-botprobe.mjs"))
    for name, script, *args in jobs:
        with (source / (name + ".jsonl")).open("w", encoding="utf-8") as out:
            subprocess.run(["node", str(target / script), *args], stdout=out, check=True)
names = dict(laterne="Laterne", faden="Faden", maske="Maske", echo="Echo", kessel="Kessel",
             eisen="Eisen", schluessel="Schlüssel", sq_waage="Waage", sq_moor="Moor", sq_uhr="Uhr")


def rows(key):
    return [json.loads(line) for line in (source / (key + ".jsonl")).read_text(encoding="utf-8-sig").splitlines() if line]


def team(row):
    return " + ".join(names[p] for p in row["team"])


def num(x, n=1):
    return f"{x:.{n}f}".replace(".", ",")


def table(headers, values):
    return ["| " + " | ".join(map(str, r)) + " |" for r in [headers, ["---"] * len(headers), *values]]


def save(name, lines):
    (target / name).write_text("\n".join(lines) + "\n", encoding="utf-8")


def ref(file, phrase):
    lines = (Path(__file__).resolve().parents[2] / file).read_text(encoding="utf-8").splitlines()
    return f"`{file}:{next(i for i, line in enumerate(lines, 1) if phrase in line)}`"


fight_source = ref("tools/balance/hu-kampf.mjs", "export function fight")
turn_source = ref("tools/balance/hu-kampf.mjs", "function playerTurn")
profile_source = ref("tools/balance/hu-kampf.mjs", "marks[elapsed] = {alive")
chapter_source = ref("tools/balance/hu-szenarien.mjs", "export function scenarios")


def profile_value(row, t, key):
    return mean(r[str(t)][key] for r in row["runs"])


def outcome(row):
    runs = row["runs"]
    wins = [r["rounds"] for r in runs if r["outcome"] == "won"]
    losses = [r["rounds"] for r in runs if r["outcome"] == "lost"]
    other = [r["outcome"] for r in runs if r["outcome"] not in ("won", "lost")]
    parts = [f"{len(wins)}/{len(runs)}"]
    if wins:
        parts.append("S" + num(mean(wins)))
    if losses:
        parts.append("N" + num(mean(losses)))
    if other:
        parts.extend(f"{count}× {label}" for label, count in Counter(other).items())
    return " · ".join(parts)


def cell_metric(row):
    return mean(1 / r["rounds"] if r["outcome"] == "won" else 0 for r in row["runs"])


profiles = ["# Pfadprofile über fünf und zehn Runden", "",
            "Jedes Zahlenpaar steht für die ersten fünf und die ersten zehn Runden desselben Laufs. Mittelwerte über die Seeds 1–4. "
            "Z steht für ein okkultes Einzelziel, G für eine Gruppe aus drei okkulten Zielen. "
            "DPR zählt alle Schadensquellen einschließlich Gegenangriffen und Gift. Flächen-DPR zählt nur den unmittelbar gebuchten Schaden einer Flächenfertigkeit gegen mehrere Ziele. "
            "Leben und Ressourcen sind Endstände nach Rundenwechsel. Schild zählt tatsächlich absorbierten Schaden, Heilung tatsächlich wiederhergestellte LP einschließlich Tonikum. "
            "Ausw zählt erfolgreiche Ausweichbewegungen, Ktrl verbrauchte Betäubungen, Begräbnisse und Verwirrungen. "
            "Bei vorzeitigem Aus bleibt der Zähler stehen, der Nenner beträgt weiterhin fünf bzw. zehn Runden. Übrig gibt den Anteil lebender Spielerfiguren am Ende des Fensters an (Solo).",
            "", f"Zahlen aller Zeilen aus {profile_source}, Zugwahl aus {turn_source}. Startwerte und Ausrüstung aus "
            + ref("tools/balance/hu-szenarien.mjs", "export function party") + ".",
            "", "Die Spalte ×Med bezieht sich auf den ungerundeten DPR-Median der zehn Solopfade bei gleicher Sequenz, Zielzahl und Dauer. Ausreißer sind fett markiert."]

for seq in range(9, 0, -1):
    data = [r for r in rows(f"profil-{seq}") if len(r["team"]) == 1]
    assert len(data) == 20
    profiles += ["", f"## Sequenz {seq}", ""]
    values = []
    for r in data:
        def pair(key, denominator=False):
            return " / ".join(num(profile_value(r, t, key) / (t if denominator else 1)) for t in (5, 10))
        ratios = []
        for t in (5, 10):
            med = median(profile_value(v, t, "damage") for v in data if v["group"] == r["group"])
            value = profile_value(r, t, "damage") / med
            fmt = num(value, 2)
            ratios.append(f"**{fmt}**" if value > 1.5 or value < 0.6 else fmt)
        values.append([team(r), "G" if r["group"] else "Z", pair("damage", True), " / ".join(ratios),
                       pair("area", True), num(profile_value(r, 5, "max"), 0), pair("hp"), pair("shield"), pair("heal"),
                       pair("dodge"), pair("control"), pair("ap"), pair("nerves"), pair("alive")])
    profiles += table(["Pfad", "Ziele", "DPR", "×Med", "Flächen-DPR", "LP max.", "Rest-LP", "Schild", "Heilung",
                       "Ausw", "Ktrl", "Konz.", "Nerven", "Übrig"], values)
save("hu-profile.md", profiles)

chapters = ["# Kapitelkämpfe", "", "Jede Zelle enthält Siege/Versuche und die mittlere Rundenzahl getrennt für Siege (S) und Niederlagen (N). "
            "Timeout bezeichnet 80 gespielte Runden einer Phase. Folgephasen zählen zum selben Versuch. Vier Startwerte pro Zelle. "
            "Je Kapitel werden die real platzierten Streifgegner und ihre Elitevarianten nach zwei Kriterien gesichtet. Druck ist die mittlere rohe Schlagfolge je Gegnerzug nach Schadensfaktor. Ausdauer ist Druck mal Solo-LP. "
            "Zusätzlich spielt eine Feldprobe Eisen und Waage auf Seed 1 gegen jeden Kandidaten und wählt pro Rang die geringste Siegzahl, dann die geringste Summe der inversen Siegrundenzahlen, dann die frühesten Niederlagen. Die Spitzen werden mit allen Teams erneut gemessen. Gleiche Spitzen erscheinen einmal. Die Kriterien erfassen weder Gift noch Rüstung oder Handlungsentzug vollständig.",
            "", f"Quellen für alle Zellen sind {fight_source}, {chapter_source} und "
            + ref("tools/balance/hu-lauf.mjs", "for (const {id,role}") + "."]
rankings = []
for k in range(1, 8):
    data = rows(f"kapitel-{k}")
    sample = rows(f"feld-{k}")
    data += [r for r in sample if not r["covered"]]
    encounters = list(dict.fromkeys(r["id"] for r in data))
    assert len(data) == len(encounters) * 15
    chapters += ["", f"## K{k} · Sequenz {data[0]['seq']}", ""]
    screened = [r for r in sample if r["team"] == ["laterne"] and "tested" in r]
    chapters.append("Die Feldprobe umfasste " + ", ".join(str(r["tested"]) + " " + r["role"].split()[0] + " (Spitze `" + r["id"] + "`)" for r in screened) + ".")
    labels = [r["role"] + " · `" + r["id"] + "`" for r in data if r["team"] == ["laterne"]]
    for size, name in [(1, "Solo"), (2, "Koop")]:
        groups = list(dict.fromkeys(team(r) for r in data if len(r["team"]) == size))
        chapters += ["", f"### {name}", ""]
        chapters += table(["Gegner"] + groups, [[label] + [outcome(next(r for r in data if team(r) == g and r["id"] == e))
                                          for g in groups] for label, e in zip(labels, encounters)])
    solo = [r for r in data if len(r["team"]) == 1]
    # Normalize per enemy so a short fight contributes the same total weight as a long boss.
    refs = {e: mean(cell_metric(r) for r in solo if r["id"] == e) for e in encounters}
    scores = {p: mean(cell_metric(r) / refs[r["id"]] for r in solo if r["team"] == [p] and refs[r["id"]] > 0) for p in names}
    med = median(scores.values())
    ranked = sorted(scores, key=scores.get, reverse=True)
    rankings.append([f"K{k}", " › ".join(names[p] + " " + num(scores[p]/med, 2) for p in ranked),
                     ", ".join(names[p] for p in ranked if scores[p]/med > 1.5 or scores[p]/med < 0.6) or "–"])
chapters += ["", "## Gegner ohne Solosieg in der Stichprobe", "",
             "Jede Zeile enthält alle Begegnungen mit null Siegen aus vier Versuchen. K1-Starling enthält seine zweite Phase, K3-Starling am Thron den erzählten Sturz. Die übrigen Begegnungen sind in den Kapitelmatrizen einzeln aufgelöst.", ""]
zeros = []
for pid, name in names.items():
    cells = []
    for k in range(1,8):
        data = rows(f"kapitel-{k}") + [r for r in rows(f"feld-{k}") if not r["covered"]]
        cells.append(", ".join("`"+r["id"]+"`" for r in data if r["team"] == [pid] and not any(x["outcome"] == "won" for x in r["runs"])) or "–")
    zeros.append([name,*cells])
chapters += table(["Pfad", *[f"K{k}" for k in range(1,8)]], zeros)
chapters += ["", "## Rangfolge und Ausreißer", "",
             "Pro Versuch zählt bei Sieg der Kehrwert der Rundenzahl, sonst null. Pro Gegner wird durch den Mittelwert über das Solofeld geteilt. "
             "Kämpfe ohne einen einzigen Solosieg entfallen für alle. Das Mittel über die übrigen Gegner ergibt den Kapitelwert. "
             "Angegeben ist sein Verhältnis zum Kapitelmedian. Die Reihenfolge verwendet ungerundete Werte, gleiche Werte teilen den Rang.", ""]
chapters += table(["Kapitel", "Rangfolge · × Median", "Außerhalb 0,6–1,5"], rankings)
save("hu-kapitel.md", chapters)

checks = ["# Gegenproben und Kalibrierung", "", f"Auswertung über die gleichen vier Seeds, Kampfquelle {fight_source}. "
          "Bei den zehn Briarholt-Gegnern kämpft solo jeweils der gleichnamige Pfad. Das Vergleichspaar ist immer Schlüssel + Eisen. "
          "Bei Artefaktvarianten werden die Asservate weggelassen. Das ererbte Moor-Relikt ist Bestandteil des Pfades.", ""]
checks += table(["K", "Seq", "Gegner", "Gruppe", "Ausrüstung", "Siege · Runden"],
                [[r["k"], r["seq"], "`"+r["id"]+"`", team(r), r["variant"], outcome(r)] for r in rows("gegenprobe-alle") + rows("schwelle") + rows("ankunft")])
checks += ["", "## Schlüssel + Eisen auf Sequenz 5", "", f"Messfenster und Rechenweg wie in den Pfadprofilen ({profile_source}). "
           "Vorbereitet bedeutet Schichtglocke, Ofenkette, Waffenpflege und Wachstand. Präzise setzt jede Angriffsleiste auf perfect. "
           "Die letzte Spalte vergleicht den Messwert nach zehn Runden mit Sebs Richtwert von ungefähr 1600.", ""]
values = []
for r in rows("kalibrierung-alle"):
    d5, d10 = (profile_value(r, t, "damage") / t for t in (5, 10))
    values.append([r["k"], "ja" if r["prepared"] else "nein", "präzise" if r["perfect"] else "geübt",
                   3 if r["group"] else 1, num(d5), num(d10), num(100*(d10/1600-1)) + " %"])
checks += table(["K", "Vorbereitet", "Takt", "Ziele", "DPR 5", "DPR 10", "Abweichung"], values)
checks += ["", "## Originale Zugwahl des Durchspiel-Bots", "", "Vier isolierte Einstiege mit denselben Seeds. Ausrüstung und Zugwahl stammen aus `tools/durchspiel/bot.mjs:59` und `tools/durchspiel/bot.mjs:538`. Innerhalb eines Paars ändert sich ausschließlich die aktive Gestalt. Eine vollständige Route kann weitere Gegenstände, Verletzungen und Weltmerker mitbringen.", ""]
checks += table(["Begegnung", "Seq", "Gruppe", "Variante", "Waffe P1", "Siege · Runden"],
                [[r["id"], r["seq"] or "ohne", team(r) or "ohne Pfad", r["variant"], r["runs"][0]["weapon"], outcome(r)] for r in rows("botprobe")])
checks += ["", "## Welche Fertigkeiten wurden tatsächlich eingesetzt?", "", "Häufigkeit und unmittelbarer Schaden der drei schadenstärksten Fertigkeiten über vier Versuche. Konter, Gift am Rundenende und andere indirekte Wirkungen stehen außerhalb dieser Summen. Heilung und Schild sind Mittelwerte je Kampf und umfassen bei Folgekämpfen alle Phasen. Quelle ist " + ref("tools/balance/hu-kampf.mjs", "if (totals.skills)") + ".", ""]
values = []
for r in rows("technik"):
    skills = {}
    for run in r["runs"]:
        for key, entry in run["totals"]["skills"].items():
            count, damage = skills.get(key, (0,0))
            skills[key] = (count + entry["uses"], damage + entry["damage"])
    top = sorted(skills.items(), key=lambda pair: -pair[1][1])[:3]
    values.append([r["id"], team(r), outcome(r), ", ".join(f"`{k}` {n}×/{d} LP" for k,(n,d) in top),
                   num(mean(x["totals"]["heal"] for x in r["runs"])), num(mean(x["totals"]["shield"] for x in r["runs"]))])
checks += table(["Gegner", "Pfad", "Siege · Runden", "Fertigkeiten", "Heilung", "Schild absorbiert"], values)
save("hu-gegenproben.md", checks)

# Optional whole-campaign trajectories, one original decision seed per party.
route_teams = [[p] for p in names] + [["schluessel","eisen"],["kessel","faden"],["laterne","sq_moor"],["maske","sq_waage"],["echo","sq_uhr"]]
if "--routen" in sys.argv:
    for party in route_teams:
        key = "+".join(party)
        with (source / ("route-" + key + ".jsonl")).open("w", encoding="utf-8") as out:
            subprocess.run(["node", str(target / "hu-route.mjs"), key, "1"], stdout=out, check=True)
if all((source / ("route-" + "+".join(party) + ".jsonl")).is_file() and
       (source / ("route-" + "+".join(party) + ".jsonl")).stat().st_size for party in route_teams):
    report = ["# Tatsächlicher Verlauf des Durchspiel-Bots", "", "Je Team ein vollständiger Lauf ab Spielstart bis zum Abschluss oder Stillstand, Entscheidungsseed 1. Bei den Begegnungen steht pro angetretener Sequenz (bei Koop P1/P2) die Zahl der Siege/Versuche. Ein Strich bedeutet, dass diese Route die Begegnung nicht gewählt hat. x bezeichnet eine Figur ohne Pfad. Die letzte Spalte zählt alle Versuche gegen die freiwilligen Engel zusammen. Die Spalte Notaufstieg nennt alle beim Aufstieg vorgemerkten verlorenen Kämpfe. Ein mitgelistetes Nebenziel belegt keine Hauptquest-Sperre. K7 abgeschlossen bedeutet, dass der Spielstand den Marker `kapitel7_done` gesetzt hat.", "", "Alle Zeilen stammen aus " + ref("tools/balance/hu-route.mjs", "const relevant") + ", den erfassten Einzelversuchen in " + ref("tools/durchspiel/bot.mjs", "ctx.kaempfe.push") + " und der Kapitelprüfung in " + ref("tools/durchspiel/bot.mjs", "const erreicht = KAPITEL") + ".", ""]
    values = []
    for party in route_teams:
        r, = rows("route-" + "+".join(party))
        assert r["team"] == "+".join(party) and r["seed"] == 1
        def selected(match):
            hits = [h for h in r["relevant"] if match(h["id"])]
            groups = dict.fromkeys(h["seq"] for h in hits)
            return "; ".join(str(seq) + " → " + str(sum(h["outcome"]=="won" for h in hits if h["seq"]==seq)) + "/" + str(sum(h["seq"]==seq for h in hits)) for seq in groups) or "–"
        stops = [str(n["seq"]) + " wegen " + ", ".join(n["verloren"]) for n in r["notaufstiege"]]
        state = "K7 abgeschlossen" if r["fertig"] else str(r["sackgasse"])
        values.append([" + ".join(names[p] for p in party), state, "; ".join(stops) or "–",
                       *[selected(lambda name: name==key) for key in ["price_wx_fight","ph_ds_prellbock","hs2_starling","pegelherrin_register"]],selected(lambda name:name.startswith("s1b_"))])
    report += table(["Pfad oder Paar", "Ziel", "Notaufstieg auf Seq", "Price", "Prellbock", "Starling am Thron", "Register", "s1b gesamt"], values)
    save("hu-routen.md", report)
