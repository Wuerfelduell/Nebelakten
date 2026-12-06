import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { Combat, TAKT, isPrecise, skillBars } from '../../src/core/Combat.js';
import { seeded, SKILLED, SKILLED_HIT } from '../../tests/helpers.js';
import { content, levels, party, paths } from './hu-szenarien.mjs';
import { standprobe } from './HX_gegner_stand.mjs';

const chapters = [
  ['kettlegate', 'starling_fight', 'moorkoenigin', 'miss_wren'],
  ['wexmoor', 'leuchtfeuer', 'namenlose', 'wx_brandt_rein', 'wx_brandt_moor', 'wx_brandt_meister'],
  ['dunscar', 'ds_starling', 'gallowmere', 'auf_schaffner'],
  ['calderwick', 'k4s_wetherby', 'k4s_erntehelfer'],
  ['briarholt', 'k5s_sammler'],
  ['himmel', 'hs2_starling', 'k6_schaffner2', 'hs2_engel_1', 'hs2_engel_2', 'hs2_engel_3', 'hs2_starling_gestalt'],
  ['varrowmouth', 'ismay_koenigin', 'wrackmutter', 'leuchtfeuerwaechter', 'pegelherrin_register'],
];
const elites = ['bn_schwester_glas', 'bn_der_wurm_mit_namen', 'bn_der_zweite_vorhauer', 'bn_die_linke_stempelhand', 'bn_die_motte_im_sonntagsglas', 'hs2_halbgott_echo', 'bn_die_witwe_auf_stelzen'];
const names = ['Laterne', 'Faden', 'Maske', 'Echo', 'Kessel', 'Eisen', 'Schlüssel', 'Waage', 'Moor', 'Uhr'];
const roundLimit = 12;
const pressureSeeds = [1, 2, 3, 4, 5, 6, 7, 8];
const fightSeeds = [1, 2, 3];
const format = (n, dec = 0) => n.toFixed(dec).replace('.', ',');
const fmtId = id => '`' + id + '`';

function roster(k) {
  const [city, ...story] = chapters[k - 1];
  const ids = new Set([...story, elites[k - 1]]);
  for (const [mapId, map] of Object.entries(content.maps)) {
    if ((map.city ?? 'kettlegate') !== city || mapId.startsWith('ns_') || (k === 6 && mapId !== 'hs_himmelsstadt2')) continue;
    for (const r of map.roamers ?? []) {
      ids.add(r.encounter);
      if (!r.boss && !r.bn && (r.elite_chance ?? map.elite_chance ?? 1) > 0) ids.add(r.encounter + '_elite');
    }
    for (const r of map.interactables ?? []) if (r.kind === 'combat') ids.add(r.encounter);
    // Zonen geben Bossen und gewöhnlichen Gruppen eine eigene Begegnungs-ID.
    for (const id of Object.keys(content.zones[mapId]?.encounters ?? {})) {
      ids.add(id);
      // Elitevarianten werden nur aufgenommen, wenn sie im fertigen Inhalt existieren.
      ids.add(id + '_elite');
    }
  }
  for (const id of ids) {
    const next = content.encounters[id]?.on_win?.combat;
    if (typeof next === 'string') ids.add(next);
  }
  return [...ids].filter(id => {
    const e = content.encounters[id];
    return e && !e.heimkehr_rache && !e.practice && !e.training && !e.mirror && (e.elite || e.boss || e.mittelboss);
  }).sort();
}

function setTide(s, id) {
  const tide = content.encounters[id].gezeit;
  if (tide) {
    s.flags.delete('gezeit_' + (tide === 'ebbe' ? 'flut' : 'ebbe'));
    s.flags.add('gezeit_' + tide);
  }
}

// Reiner Druckprüfstand. Die echten Gegner führen jeden Ring aus. Der LP-Zähler
// nimmt auch tödliche Treffer vollständig auf und enthält keine Spielerabwehr.
function pressure(k, id, s) {
  let total = 0, rounds = 0, peak = 0, chargePeak = 0;
  let peakAttack = '';
  for (const seed of pressureSeeds) {
    TAKT.seed = seed;
    s.rng = seeded(seed * 31);
    s.composure = s.maxComposure();
    setTide(s, id);
    const c = new Combat(s, id);
    let loss = 0;
    s.damage = value => { loss += value; return value; };
    for (let r = 1; r <= roundLimit && !c.outcome; r++) {
      if (r === 7) for (const i of c.livingFoes()) c.withFoe(i, () => {
        if (c.enc.unbesiegbar) return;
        c.enemy.hp = Math.floor(c.enemy.maxHp * 0.35);
        c.hurtEnemy(0); // regulärer Phasenwechsel, gegebenenfalls attackIndex zurück auf null
      });
      const attacks = [];
      let charged = false;
      loss = 0;
      do {
        const a = c.nextEnemyAttack();
        if (a) {
          attacks.push(a.name + ' ×' + a.hits.length);
          charged ||= !!a.charged;
          for (const _ of a.hits) c.resolveHit(a, 'miss');
          c.endEnemyTurn();
        }
      } while (!c.outcome && c.moreStrikes());
      if (!c.outcome) c.endRound();
      total += loss;
      rounds++;
      if (loss > peak) { peak = loss; peakAttack = attacks.join(' + '); }
      if (charged) chargePeak = Math.max(chargePeak, loss);
    }
    delete s.damage;
  }
  return { id, k, mean: total / rounds, peak, peakAttack, chargePeak };
}

function supportValue(c, sk) {
  const s = c.state;
  const missing = s.maxHp - s.hp;
  const amount = c.skillHeal((sk.heal ?? 0) + (sk.heal_all ?? 0));
  const drained = sk.drain ? Math.round((c.previewSkill(sk.id)?.low ?? 0) * sk.drain) : 0;
  const heal = Math.min(missing, amount + drained);
  const shield = c.skillShield((sk.shield ?? 0) + (sk.shield_all ?? 0));
  const layer = sk.overheal_shield ? Math.max(0, amount - missing) : 0;
  const increase = c.addShield(c.shield, shield + layer) - c.shield;
  const rescue = sk.torf_ward && !c.fighters[1].torfWard ? s.maxHp * 0.25 : 0;
  return (heal + increase * s.passive('damage_taken') + rescue) / sk.cost;
}

// Tatsächlicher Kampf. Erfasst einen realen Schadensposten zuzüglich der durch
// ein verbrauchtes Schild gesparten LP. Für tödliche Schläge zählt auch Überhang.
function coverage(k, path, start, seed, {firstPhase = false, allMiss = false, stocked = false} = {}) {
  const s = party([path], levels[k - 1], k, seed);
  const item = stocked ? chapterEquipment(s, k) : 'tonikum';
  const tally = { pressure: 0, heal: 0, potion: 0, shield: 0, used: 0 };
  let potion = false, measuring = true;
  const heal = s.heal.bind(s);
  s.heal = value => {
    const gain = heal(value);
    if (measuring) tally[potion ? 'potion' : 'heal'] += gain;
    return gain;
  };
  const damage = s.damage.bind(s);
  const toLife = n => n > 0 ? Math.max(1, Math.round(n * s.passive('damage_taken'))) : 0;
  let raw = 0;
  s.damage = n => {
    raw = n;
    if (measuring) tally.pressure += toLife(n);
    return damage(n);
  };
  let id = start, swing = seed, ring = seed;
  for (let phase = 0; id && phase < 8; phase++) {
    TAKT.seed = seed * 31 + phase;
    setTide(s, id);
    const c = new Combat(s, id);

    let ambush = c.ambush();
    for (let round = 1; round <= 60 && !c.outcome; round++) {

      if (!ambush) {
        c.focusAim();
        for (;;) {
          const opts = c.skills().filter(sk => sk.cost > 0 && sk.usable &&
            (sk.heal || sk.heal_all || sk.shield || sk.shield_all || sk.drain || sk.torf_ward));
          const best = opts.map(sk => ({sk, value: supportValue(c, sk)})).sort((a,b) => b.value - a.value)[0];
          if (!best || best.value <= 0) break;
          c.useSkill(best.sk.id, Array.from({length: skillBars(best.sk)}, () => SKILLED_HIT(swing++, isPrecise(best.sk))));
          if (c.outcome) break;
        }
        if (!c.outcome && s.hp < s.maxHp * 0.45 && tally.used < 2 && c.canUseItem()) {
          potion = true;
          if (c.useItem(item)) tally.used++;
          potion = false;
        }
        if (!c.outcome) c.useSkill('attack', [SKILLED_HIT(swing++, false)]);
      }
      ambush = false;
      if (c.outcome) break;
      do {
        const a = c.nextEnemyAttack();
        if (!a) continue;
        let parries = 0;
        for (const _ of a.hits) {
          let result = allMiss ? 'miss' : SKILLED(ring++);
          if (result === 'parry' && a.unparryable) result = 'dodge';
          raw = 0;
          const h = c.resolveHit(a, result);
          if (h.absorbed) {
            const saved = toLife(raw + h.absorbed) - toLife(raw);
            tally.shield += saved;
            tally.pressure += saved;
          }
          if (h.result === 'parry') parries++;
          if (c.outcome) break;
        }
        if (!c.outcome && parries === a.hits.length) c.riposte();
        c.endEnemyTurn();
      } while (!c.outcome && c.moreStrikes());
      if (!c.outcome) c.endRound();
    }
    if (c.outcome !== 'won') break;
    measuring = false; // Erzählte Vollheilung zwischen zwei Kämpfen ist keine gewirkte Heilung.
    c.finish({noLoot: true});
    measuring = true;
    id = firstPhase ? null : s.pendingCombat;
    s.pendingCombat = null;
  }
  return tally;
}

function pooled(k, path, id, options) {
  const runs = fightSeeds.map(seed => coverage(k, path, id, seed, options));
  const sum = key => runs.reduce((n, r) => n + r[key], 0);
  const damage = sum('pressure');
  if (damage === 0) return '∅';
  return format(100 * (sum('heal') + sum('shield')) / damage) + ' + ' + format(100 * sum('potion') / damage);
}

function chapterEquipment(s, k) {
  const potion = ['tonikum', 'dsh_verbandrolle', 'dsh_kalkelixier', 'dsh_kalkelixier', 'vi_v_pfirsichsud', 'vi_v_pfirsichsud', 'vmi_reeder_tinktur'][k - 1];
  if (k >= 3) {
    const gear = k <= 4 ? ['dsz_nebelpanzer', 'dsz_stollenhelm'] : ['cwz_aschemantel', 'cwz_fallhut'];
    for (const id of gear) {
      s.addItem(id);
      assert.ok(s.wear(id));
    }
  }
  assert.ok(s.item(potion).heal > 0);
  s.addItem(potion, 2);
  s.updateMaxHp();
  s.hp = s.maxHp;
  return potion;
}

function worldPhases(k, id, worlds) {
  const s = party(['eisen'], 2, k, 1);
  if (worlds === 0) s.flags.delete('weltwandel_eisen');
  assert.equal(s.weltwandel().length, worlds);
  const c = new Combat(s, id);
  const first = c.intentOf();
  c.enemy.hp = Math.floor(c.enemy.maxHp * 0.49);
  c.hurtEnemy(0);
  assert.ok(c.phased && !c.enraged());
  return [first, c.intentOf()];
}

const report = [];
const line = s => report.push(s);
line('# Gegnerdruck und wirksame Deckung');
line('');
line('Reproduktion am Repo-Stamm mit `node tools/balance/HX_gegner.mjs`. Ausgabe auf stdout, mit `--schreiben` in diese Datei. Die erste Messung zählt Schaden pro gegnerischer Runde einschließlich Kniffen. Die zweite misst in ausgespielten Kämpfen, wie viel Heilung und tatsächlich verbrauchter Schild den verbleibenden Schaden auffangen.');
line('');
line('## Schaden einer ganzen Runde');
line('');
line('Normale Schwierigkeit, solo, Eisen auf der jeweiligen Kapitelsequenz, keine Parade, kein Ausweichen, kein Schild. Der LP-Zähler erfasst den gesamten Schaden vor persönlicher Schadensminderung und auch über einen K. o. hinaus. Der Aufladeschlag behält die Begrenzung anhand der echten Höchst-LP dieses Builds. Je Gegner acht Seeds und bis zu zwölf Runden. Ab Runde sieben stehen die Gegner im Prüfstand auf 35 % LP, damit auch Lagewechsel und Rage vorkommen. Separat geladene Folgebegegnungen haben eigene Zeilen. Feste Begleiter schlagen mit, zugefallene Reisegruppen fehlen. Die Stichprobenspitze ist das höchste beobachtete Rundentotal. Bei Rampen kann ein längerer Kampf darüber hinausgehen.');
line('');
line('Die Angriffsreihe und Kniffe laufen über `src/core/CombatGegner.js:90` und `:186`, Nachsetzen/Rhythmus über `:254`, Aufladen über `:135` und `:159`, Schadensgrenze und Schild über `:342`, Blutung über `src/core/CombatRunde.js:58`. Harte Muster verändern Ringtempo und Zeit zum Reagieren. Sie sind in den Kampffolgen aktiv. Aus den Timingkurven allein folgt keine menschliche Fehlerrate. Rang, Gebiet, Schwierigkeitsgrad, Rage, Weltwandel und Runde wirken über `src/core/CombatGruppe.js:25`, `src/core/Combat.js:314` und `src/core/Schwierigkeit.js:12`. Werte aus dem Messdurchlauf in `tools/balance/HX_gegner.mjs:62`.');
line('');
line('Die Gebietsliste umfasst Boss-, Mittelboss- und Elite-IDs aus den Basiskarten (Streifgegner, Kampfpunkte und Zonen), ergänzt um folgende Kapitelkämpfe und ihre direkt verknüpften Siegfolgekämpfe. Datenmodell und Orte stehen in `tests/helpers.js:27`, `src/world/Roamers.js:56`, `tools/durchspiel/bot.mjs:20` und der Zusammenstellung `tools/balance/HX_gegner.mjs:8`. Rückkehr-Rachekämpfe in früheren Städten gehören zur späteren Heimkehr und sind ausgeschlossen (`src/core/Heimkehr.js:15`, `src/data/heimkehr.js:322`). Dialog-, Ritual- und zufällig erzeugte Sondergegner außerhalb dieser Auswahl sind nicht Teil des Gebietsmittels. Kapitel 6 verwendet die Karte des zweiten Aufstiegs. Kapitel 7 verwendet die Karten von Varrowmouth. Das interne numerische chapter-Feld unterscheidet diese beiden Spielabschnitte nicht zuverlässig (`src/data/zweiterAufstieg.js:161`, `src/data/varrowmouth.js:138`, `src/data/varrowmouthFinale.js:351`).');
line('');
const all = [];
const referenceHp = [];
for (let k = 1; k <= 7; k++) {
  const s = party(['eisen'], levels[k-1], k, 1);
  referenceHp.push(s.maxHp);
  for (const id of roster(k)) all.push(pressure(k, id, s));
}
line('| Kapitel | Sequenz | Referenz-LP | Rang | Begegnungen | Ø Schaden/Runde¹ | Spitze einschließlich Blutung | Begegnung der Spitze |');
line('|---|---:|---:|---|---:|---:|---:|---|');
for (let k = 1; k <= 7; k++) for (const boss of [false, true]) {
  const rows = all.filter(x => x.k === k && !['starling_stern','ds_starling_gestalt'].includes(x.id) && !!(content.encounters[x.id].boss || content.encounters[x.id].mittelboss) === boss);
  assert.ok(rows.length, 'Kapitel ' + k);
  const high = rows.reduce((a,b) => a.peak >= b.peak ? a : b);
  line('| K' + k + ' | ' + levels[k-1] + ' | ' + referenceHp[k-1] + ' | ' + (boss ? 'Boss/Mittelboss' : 'Elite') + ' | ' + rows.length + ' | ' + format(rows.reduce((n,r) => n+r.mean,0)/rows.length,1) + ' | ' + high.peak + ' | ' + fmtId(high.id) + ' |');
}
line('');
line('¹ Jede unterschiedliche Begegnungs-ID zählt gleich. Das ist der Mittelwert des Angebots dieser Karten. Die Häufigkeit auf einer konkreten Route kann davon abweichen. Die zweiten Begegnungen mit Starling in K1 und K3 stehen gesondert in den Einzelwerten. In K1 setzen Sieg und Niederlage beide `starling_beaten` (`src/data/encounters.json:1651`, `:1669`). In K3 führt auch die Niederlage zum Sturz und zum Kapitelabschluss (`src/data/starlingBogen.js:142`, `src/data/aufstieg.js:19`, `:32`). Ihr hoher Druck würde die Rangmittel für die übrigen Bosse verzerren. In der Deckungsmatrix umfassen `starling_fight` und `ds_starling` ohne weiteren Zusatz jeweils beide Begegnungen.');
line('');
line('## Deckung gegen Elite und Boss je Kapitel');
line('');
line('Jede Zelle enthält zwei Prozentanteile am selben Nenner. Links stehen wirksame Fertigkeits-/Reliktheilung und in verbrauchte LP umgerechneter Schild. Rechts steht der zusätzliche Beitrag aus bis zu zwei Tonika über die ganze Kette. Der Nenner enthält den Schaden aller durchgelassenen Ringe und Blutungen nach der persönlichen Schadensminderung, vor Schild und Heilung, einschließlich tödlichem Überhang. Voll parierte oder ausgewichene Treffer kosten keine LP und zählen damit auch nicht zum Nenner. ∅ bedeutet, dass in den drei Läufen kein Schaden anfiel. Beide Anteile sind einzeln auf ganze Prozent gerundet. Eine Deckung von 100 % über einen kurzen Sieg sagt nichts über eine endlose Verteidigung aus.');
line('');
line('Solo, drei Startwerte (1–3), geübte Abwehr und Angriffstakte nach `tests/helpers.js:150` und `:155`. Gleiche erreichbare Ausrüstung je Kapitel, Richterhammer und Spiegel, normale Schwierigkeit, 60 % Verdauung und aktive Gestalt ab Sequenz 4. Moor trägt ab Sequenz 4 sein aus fünf Gegenständen gebildetes Relikt. Ab Sequenz 2 wirkt ein Weltwandel. Die vollständigen IDs und die Ausrüstungsschritte stehen in `tools/balance/hu-szenarien.mjs:11`, `:19`, `:30` und `:47`. Aktive Passive und Reife stammen aus `src/core/Pathways.js:437`, der Weltwandel aus `src/core/SeqHoch.js:195`. Die Narbe wirkt im Himmel (`src/core/Narbe.js:13`). Optionale temporäre Talentbuffs sind aus. Ismay wird ohne Romanze und ohne das zugehörige kampflose Ende gemessen (`src/data/varrowmouthFinale.js:361` und `:362`). Die Kapitelgrenzen stehen in `tools/durchspiel/bot.mjs:387`.');
line('');
line('Die Figur wirkt bezahlbare Heil-/Schildzüge nach dem höchsten unmittelbar nutzbaren LP-Wert je vorzustreckendem AP. Die Wahl verwendet für Entzug den guten Treffer und verrechnet keine später zurückgewonnenen AP. Der ausgeführte Zug verbucht die tatsächlichen Rückgaben und Treffer. Der einzelne Rettungs-LP des Torf-Retters wird direkt gesetzt und fließt nicht in den Heilzähler ein (`src/core/CombatGruppe.js:238`). Danach nutzt sie bei unter 45 % LP höchstens ein Tonikum und beendet den Zug mit dem gewöhnlichen Angriff. Das Modell bildet einen defensiven Spielstil ab. Es maximiert weder Schaden noch Kontrollzüge. Hinterhalt, bleibender Schild, Gewöhnung, echte Kostengrenzen, Riposte, normales Kampfende und Folgephasen bleiben aktiv. Heilung zwischen Storyphasen wird nicht der Fertigkeit gutgeschrieben. Obergrenze 60 Runden je Phase. Die Anteile sind über alle Ringe der drei Versuche gepoolt, einschließlich Niederlagen. Jeder Tabellenwert entsteht in `tools/balance/HX_gegner.mjs:117` und `tools/balance/HX_gegner.mjs:196`.');
line('');
line('| Kapitel | Gegner | ' + names.join(' | ') + ' |');
line('|---|---|' + paths.map(()=>'---:').join('|') + '|');
for (let k = 1; k <= 7; k++) {
  const boss = chapters[k-1][1];
  if (k === 1 || k === 3) {
    const cells = paths.map(p => pooled(k, p, boss, {firstPhase: true}));
    line('| K' + k + ' | ' + fmtId(boss) + ' nur Phase 1 | ' + cells.join(' | ') + ' |');
  }
  for (const id of [elites[k-1], ...(k === 1 ? ['miss_wren'] : []), boss]) {
    assert.ok(content.encounters[id]);
    const cells = paths.map(p => pooled(k,p,id));
    line('| K' + k + ' | ' + fmtId(id) + ' | ' + cells.join(' | ') + ' |');
  }
}
line('');
line('### Gegenprobe ohne aktive Abwehr');
line('');
line('Gleiche Ausrüstung, Entscheidungen, Startwerte und zwei Tonika wie oben, jetzt verfehlt die Figur jeden manuellen Abwehrring. Die ausbleibenden Paraden liefern auch keine Konzentration und keine Konter. Für K1 endet diese Gegenprobe nach dem ersten entscheidbaren Starling-Kampf. Zellen wieder in Prozent, links wirksamer Eigenbeitrag, rechts zusätzliche Tonika. Berechnung mit derselben Funktion `tools/balance/HX_gegner.mjs:117`.');
line('');
line('| Kapitel | Boss | ' + names.join(' | ') + ' |');
line('|---|---|' + paths.map(()=>'---:').join('|') + '|');
for (let k = 1; k <= 7; k++) {
  const boss = chapters[k-1][1];
  const cells = paths.map(p => pooled(k, p, boss, {allMiss: true, firstPhase: k === 1}));
  line('| K' + k + ' | ' + fmtId(boss) + ' | ' + cells.join(' | ') + ' |');
}
line('');
line('### Gegenprobe mit späteren Heilmitteln und Kleidung');
line('');
line('Gleiche drei Seeds, dieselbe geübte Abwehr, Auswahlregel und Schwelle bei 45 % LP. K1 zeigt Starling in der ersten Phase. Pro Kampf oder Phasenkette stehen weiterhin höchstens zwei Heilmittel zur Verfügung. In K1 sind das Tonika (25 Basis-LP), in K2 Kalkverbände (50), in K3/4 Kalkmilch-Elixiere (260), in K5/6 Pfirsichsud (260), in K7 Reeder-Tinkturen (420). Für K4 und K6 ist der Vorrat aus der vorigen Stadt mitgebracht. In K7 steht die Apothekerin an der Oberstraße, ihr Laden lässt sich vor dem Duell besuchen. Belegt in `src/data/items.json:33`, `src/data/dunscarAusbau.js:17`, `:21`, `:59`, `src/data/preisAbgleich.js:38`, `:48`, `:53`, `src/data/varrowmouth.js:80`, `:93`, `:99`, `:327`, `src/data/varrowmouthFinale.js:341`.');
line('');
line('K1/2 behalten Ledermantel und Helm. K3/4 tragen Nebelpanzer und Stollenhelm aus Dunscar. K5–7 tragen den Calderwicker Aschemantel und Fallhut. Die Ausrüstung ist ein möglicher Einkauf vor dem jeweiligen Kampf. Zugänge und Werte stehen in `src/data/dunscarZirkel.js:97`, `:103`, `:187`, `:216`, `src/data/calderwickZirkel.js:40`, `:46`, `:128` und `:129`. Beide Prozentanteile wie oben. Beide Eingaben ändern sich gemeinsam, daher lässt sich aus dieser Tabelle allein kein isolierter Trank- oder Rüstungseffekt errechnen.');
line('');
line('| Kapitel | Boss | ' + names.join(' | ') + ' |');
line('|---|---|' + paths.map(()=>'---:').join('|') + '|');
for (let k = 1; k <= 7; k++) {
  const boss = chapters[k-1][1];
  const cells = paths.map(p => pooled(k, p, boss, {stocked: true, firstPhase: k === 1}));
  line('| K' + k + ' | ' + fmtId(boss) + ' | ' + cells.join(' | ') + ' |');
}
line('');
line('## Weltwandel am Übergang in die zweite Angriffsreihe');
line('');
line('Erster Ring der jeweiligen Phase, Normal, solo, über 40 % Gegner-LP und vor Schild. In der ersten Reihe skaliert der Konstruktor die Angriffsdaten mit dem Weltwandel. Bei 49 % lädt der echte Übergang die zweite Reihe. Die beiden Spalten vergleichen null und einen Weltwandel bei sonst identischem Build. Für die spätere Spielstufe dient null ausschließlich als Kontrollbedingung. Quelle der Paarmessung ist `tools/balance/HX_gegner.mjs:220`, Quellen der Faktoren sind `src/core/CombatGruppe.js:16`, `src/core/CombatGegner.js:79`, `src/core/SeqHoch.js:195`, `src/data/seqHoch.js:59`.');
line('');
line('| Kapitel | Boss | Reihe | Angriff | 0 Wandel | 1 Wandel |');
line('|---|---|---:|---|---:|---:|');
for (const [k, id] of [[6, 'hs2_starling'], [7, 'ismay_koenigin']]) {
  const base = worldPhases(k, id, 0), changed = worldPhases(k, id, 1);
  assert.ok(changed[0].damage > base[0].damage && changed[1].damage === base[1].damage);
  for (let i = 0; i < 2; i++) line('| K' + k + ' | ' + fmtId(id) + ' | ' + (i + 1) + ' | ' + base[i].name + ' | ' + base[i].damage + ' | ' + changed[i].damage + ' |');
}
line('');
line('## Bleibt Deckung ohne Angriff dauerhaft bezahlbar?');
line('');
line('Dieser Gegenversuch verwendet Eisen auf Sequenz 3. Aschemantel und Fallhut stammen aus Calderwick, die rückwärts laufende Sanduhr aus Dunscar, der Kreidezirkel vom Treffen und die Atemperle aus Wexmoor. Im Kampf wirkt die Figur in jeder Runde Eiserne Haut, beendet den Zug und lässt alle Ringe durch. Sie führt keine Angriffe aus und verbraucht keine Gegenstände. Quellen für Fertigkeit, Ausrüstung, Herkunft und Bedienung sind `src/data/pathways.json:1108`, `:1748`, `:3476`, `src/data/dunscarZirkel.js:53`, `src/data/calderwickZirkel.js:40`, `:46`, `src/data/treffen.json:473` und `src/ui/UiKampf.js:343`. Die reine Weltzeit pausiert im Solo-Kampf (`src/world/WorldSceneAktion.js:439`, `src/world/WorldScene.js:357`).');
line('');
line('| Gegner | Start-LP | Schild/Runde | AP Kosten/Zuwachs | Nerven Kosten/Zuwachs¹ | Größter gewöhnlicher Angriff² | Runden | Niedrigste LP |');
line('|---|---:|---:|---|---|---:|---:|---:|');
for (const [k, id] of [[4, 'cwx_cw_setzergasse_waechter'], [4, 'k4s_wetherby'], [5, 'k5s_sammler']]) {
  const x = standprobe(k, id, 1);
  line('| ' + fmtId(id) + ' | ' + x.hp + ' | ' + x.shield + ' | ' + x.cost + ' / ' + x.apRegen + ' | ' + x.nerves + ' / ' + x.nerveRegen + ' | ' + x.maxNormal + ' | ' + x.rounds + ' | ' + x.minHp + ' |');
}
line('');
line('¹ Weitere Nervenverluste einzelner gegnerischer Treffer können beim Durchschlagen auftreten. ² Alle Ringe einschließlich eines möglichen Nachsetzens, bei vollen gegnerischen LP. Für die beiden Bosse kommt noch Aufladen infrage. In der Setzergasse gilt die Obergrenze für jede Runde. Ein einzelner Elitegegner ohne Aufladen, Rampe oder Selbstverletzung bleibt durch die rein defensive Aktion auf vollen LP. Jede Runde passen seine Ringe vollständig in einen neu gewirkten Schild, beide Ressourcen regenerieren mindestens ihre Kosten. Dadurch lässt sich der Zustand beliebig oft wiederholen. Wetherby und der Sammler können den Schild mit demselben Build durchschlagen. Quelle der drei Zeilen (Seed 1) und der geprüften Bedingungen ist `tools/balance/HX_gegner_stand.mjs:5`, Gegnerdaten in `src/data/calderwickErkunden.js:69`, `src/data/calderwickStory.js:50` und `src/data/briarholtStory.js:22`.');
line('');
line('## Einzelwerte des Druckprüfstands');
line('');
line('Ø und Spitze in Schadenspunkten pro Runde, A-Spitze als höchstes Rundentotal mit einem tatsächlich ausgelösten Aufladeschlag. Ein Strich bedeutet, dass unter den Seeds kein Aufladeschlag einschlug. Die Musterspalte beschreibt die Angriffe der beobachteten Spitzenrunde. Blutung kann einen Restbetrag beisteuern. Alle Zahlen stammen aus derselben oben beschriebenen Messung.');
line('');
line('| Kapitel | Gegner-ID | Ø | Spitze | A-Spitze | Muster der Spitze |');
line('|---|---|---:|---:|---:|---|');
for (const x of all) line('| K' + x.k + ' | ' + fmtId(x.id) + ' | ' + format(x.mean,1) + ' | ' + x.peak + ' | ' + (x.chargePeak||'–') + ' | ' + x.peakAttack.replaceAll('|','/') + ' |');
line('');
const output = report.join('\n');
if (process.argv.includes('--schreiben')) writeFileSync(new URL('./HX_gegner.md', import.meta.url), output);
else console.log(output);
