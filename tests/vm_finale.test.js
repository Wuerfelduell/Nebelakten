// Varrowmouth-Finale (Umbau K7, Seb 02.12.2026): Ismay Harrow, drei Tage, Duell, Romanze und geheimes Ende.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { Combat } from '../src/core/Combat.js';
import { VM_FINALE_EN, ISMAY, ROMANZE, ENDE_SIEG, ENDE_ISMAY, ENDE_WUERDIG, WUERDIG_RUNDEN, TAGE, KAMPF } from '../src/data/varrowmouthFinale.js';
import { loadContent, seeded, SKILLED_HIT } from './helpers.js';

const content = loadContent();

function stand(...flags) {
  const s = new GameState(content);
  s.pathway = { id: 'eisen', seq: 1, digestion: 0 };
  for (const f of flags) s.flags.add(f);
  s.hp = s.maxHp;
  return s;
}

/** Spielt Runden: Spieler schlägt schwach zu, jeder Gegnerschlag wird mit `abwehr(runde)` beantwortet. */
function runden(s, n, abwehr) {
  const c = new Combat(s, ISMAY);
  c.rng = seeded(7);
  let k = 0;
  while (!c.outcome && c.round <= n) {
    c.actor = 1;
    c.useSkill('attack', [SKILLED_HIT(k++, false)]);
    if (c.outcome) break;
    do {
      const a = c.nextEnemyAttack();
      if (a) {
        for (const p of a.targets) for (const _ of a.hits) { s.hp = 1e6; c.resolveHit(a, abwehr(c.round), p); if (c.outcome) break; }
        c.endEnemyTurn();
      }
    } while (!c.outcome && c.moreStrikes());
    s.hp = s.maxHp;
    if (!c.outcome) c.endRound();
  }
  return c;
}

test('Wörterbuch: vm_finale.json ist aus VM_FINALE_EN erzeugt', () => {
  const datei = JSON.parse(readFileSync(new URL('../src/i18n/en/vm_finale.json', import.meta.url), 'utf8'));
  assert.deepEqual(datei, VM_FINALE_EN);
});

test('Ismay: drei Enden mit Bild, Abspann und Spielende', () => {
  for (const id of [ENDE_SIEG, ENDE_ISMAY, ENDE_WUERDIG]) {
    const e = content.endings[id];
    assert.ok(e, id);
    assert.ok(e.sets_flags.includes('kapitel7_done'), `${id}: Spielende`);
  }
  const enc = content.encounters[ISMAY];
  assert.equal(enc.on_win.ending, ENDE_SIEG);
  assert.equal(enc.on_lose.ending, ENDE_ISMAY);
  assert.equal(enc.ohne_abwehr.on_win.ending, ENDE_WUERDIG);
});

test('Romanze: Ismay ist stärker, die Vorbereitung schwächt sie nicht mehr', () => {
  const vorb = KAMPF.slice(0, 2);
  const ohne = new Combat(stand(...vorb), ISMAY);
  assert.equal(ohne.weak, true);
  assert.equal(ohne.stark, false);
  const mit = new Combat(stand(...vorb, ROMANZE), ISMAY);
  assert.equal(mit.weak, false);
  assert.equal(mit.stark, true);
});

test('Geheimes Ende: mit Romanze und ohne jede Abwehr verschont sie dich', () => {
  const s = stand(ROMANZE);
  const c = aussetzen(s, WUERDIG_RUNDEN + 1);
  assert.equal(c.outcome, 'won');
  assert.equal(c.verschont, true);
  assert.ok(c.round > WUERDIG_RUNDEN);
  c.finish();
  assert.ok(s.flags.has('k6_ismay_wuerdig'));
  assert.equal(s.endings.kapitel6, ENDE_WUERDIG);
});

test('Geheimes Ende: eine einzige Parade genügt, und es ist vorbei', () => {
  const c = aussetzen(stand(ROMANZE), WUERDIG_RUNDEN + 1, (r) => (r === 1 ? 'parry' : 'hit'));
  assert.notEqual(c.verschont, true);
  assert.equal(c.outcome, null);
});

/** Wie runden(), aber der Spieler setzt jeden Zug aus (kein Schaden an Ismay). */
function aussetzen(s, n, abwehr = () => 'hit') {
  const c = new Combat(s, ISMAY);
  c.rng = seeded(7);
  while (!c.outcome && c.round <= n) {
    do {
      const a = c.nextEnemyAttack();
      if (a) {
        for (const p of a.targets) for (const _ of a.hits) { s.hp = 1e6; c.resolveHit(a, abwehr(c.round), p); if (c.outcome) break; }
        c.endEnemyTurn();
      }
    } while (!c.outcome && c.moreStrikes());
    if (!c.outcome) c.endRound();
  }
  return c;
}

test('Geheimes Ende: wer zuschlägt, verspielt es; wer nur aussetzt, wird verschont', () => {
  const zu = runden(stand(ROMANZE), WUERDIG_RUNDEN + 1, () => 'hit');
  assert.equal(zu.angegriffen, true);
  assert.notEqual(zu.verschont, true);
  const s = stand(ROMANZE);
  const c = aussetzen(s, WUERDIG_RUNDEN + 1);
  assert.equal(c.verschont, true);
  assert.equal(c.outcome, 'won');
});

test('Geheimes Ende: ohne Romanze gibt es kein Verschonen', () => {
  const c = aussetzen(stand(), WUERDIG_RUNDEN + 1);
  assert.notEqual(c.verschont, true);
});

test('Drei Tage: das Duell öffnet erst nach dem dritten Tag', () => {
  const st = content.maps.vm_leuchtbank.interactables.find((i) => i.id === 'k6_duell_station');
  assert.deepEqual(st.visible_if.requires_flags, [TAGE[2]]);
  assert.ok(content.dialogues.k6_tage && content.dialogues.k6_duell);
});

test('Spuren auf Ismay: jeder Zusatz steht im Inhalt, das Wörterbuch ist aktuell', async () => {
  const { VM_HINWEISE_EN, ISMAY_HINWEIS_BELEGE, hinweisTexte } = await import('../src/data/varrowmouthHinweise.js');
  hinweisTexte(JSON.parse(readFileSync(new URL('../src/i18n/en/varrowmouth.json', import.meta.url), 'utf8')));
  const datei = JSON.parse(readFileSync(new URL('../src/i18n/en/vm_hinweise.json', import.meta.url), 'utf8'));
  assert.deepEqual(datei, VM_HINWEISE_EN);
  const alles = JSON.stringify(content);
  for (const de of Object.keys(VM_HINWEISE_EN)) assert.ok(alles.includes(JSON.stringify(de).slice(1, -1)), de.slice(0, 60));
  assert.equal(ISMAY_HINWEIS_BELEGE.length, 15);
});

test('Harrow kämpft nicht selbst: das Register kämpft durch sie, Werte unverändert', () => {
  const e = content.encounters.pegelherrin;
  assert.match(e.intro, /nicht die, die angreift|nicht aufhalten/);
  assert.equal(e.hp, 18000);
  assert.equal(e.sheet, 'enemy_pegelherrin_neu');
});

// --- Storybericht 02.12.: Nells Antwort, Räumung, Treffen mit Fragen, Tam am Steg ----------------------------------

test('Pult: Nells Antwort entscheidet, wie gelesen wird, und Ismay spricht sie an', async () => {
  const { LESEN } = await import('../src/data/varrowmouthFinale.js');
  const d = content.dialogues.k6_ende;
  const bereit = ['k6_akt5_done', 'k6_pegelherrin_geloest'];
  const wege = (s) => d.nodes.k6_ende_start.choices.filter((c) => c.next && s.meets(c)).map((c) => c.next);
  assert.deepEqual(wege(stand(...bereit)), ['k6_lesen_ohne']);
  assert.deepEqual(wege(stand(...bereit, 'k6_nell_stimmt_zu')), ['k6_lesen_ja']);
  assert.deepEqual(wege(stand(...bereit, 'k6_nell_lehnt_ab')), ['k6_lesen_nein']);
  assert.deepEqual(wege(stand()), [], 'ohne Akt V kein Vorlesen');
  for (const k of Object.keys(LESEN)) {
    const n = d.nodes[`k6_lesen_${k}`];
    assert.deepEqual(n.sets_flags, [LESEN[k]]);
    assert.ok(n.choices.some((c) => c.next === 'k6_vorlesen_1'));
    const s = stand(LESEN[k]);
    const text = d.nodes.k6_vorlesen_4.texte.find((v) => s.meets(v))?.text;
    assert.match(text, /Nell/, `${k}: Ismay nennt Nell`);
    assert.ok(VM_FINALE_EN[text], `${k}: Englisch`);
  }
  // Akte: die alte Frage nach dem Träger der Namen ist weg
  const alles = JSON.stringify([content.quests, content.cases?.kapitel6 ?? null, content.dialogues.k6_53_dialog, content.dialogues.k6_nell, content.dialogues.k6_tam]);
  assert.doesNotMatch(alles, /Harrows Herrschaft|Last übernimmst|Aufnahme, Zerstörung, Übergabe/);
  assert.match(content.quests.k6_akt5.summary, /letzte Zeile gelesen/);
});

test('Räumung: geräumte Schlickgassen bleiben leer, Tams Vorbereitung zählt als halbe Handlung', async () => {
  const { STADT, STADT_STUFE } = await import('../src/data/varrowmouthFinale.js');
  const d = content.dialogues.k6_duell;
  const start = (s) => d.start.find((e) => s.meets(e)).node;
  const text = (s) => { const n = d.nodes[start(s)]; return n.texte.find((v) => s.meets(v))?.text ?? n.text; };
  assert.equal(start(stand()), 'k6_duell_schlecht');
  assert.match(text(stand()), /Niemand ist gegangen/);
  assert.match(text(stand('k6_v_raeumen')), /Schlickgassen leer/);
  assert.doesNotMatch(text(stand('k6_v_raeumen')), /Niemand ist gegangen/);
  assert.match(text(stand('k6_v_retten')), /tiefsten Häuser leer/);
  assert.equal(start(stand('k6_v_raeumen', 'k6_raeumung_bereit')), 'k6_duell_mittel', 'eine Handlung und Tams Boote: mittel');
  assert.equal(start(stand(...STADT.slice(0, 2))), 'k6_duell_mittel');
  assert.equal(start(stand(...STADT.slice(0, 3))), 'k6_duell_mittel');
  assert.equal(start(stand(...STADT.slice(0, 3), 'k6_raeumung_bereit')), 'k6_duell_gut', 'drei Handlungen und Tams Boote: gut, auch mit Romanze erreichbar');
  assert.equal(start(stand(...STADT.slice(0, 4))), 'k6_duell_gut');
  // Story-Review 03.12.: Tams Fluchtweg, Nell und Wracks (+ Tams Boote aus der Akte) räumen niemanden: keine vollen Boote
  assert.equal(start(stand('k6_v_tam', 'k6_v_nell', 'k6_v_wracks', 'k6_raeumung_bereit')), 'k6_duell_schlecht');
  assert.equal(start(stand('k6_v_tam', 'k6_v_nell', 'k6_v_wracks', 'k6_v_retten')), 'k6_duell_gut');
  assert.equal(start(stand('k6_v_tam', 'k6_v_nell')), 'k6_duell_schlecht');
  // Epilog: je Ende genau ein Stadt-Text, und der leugnet die Räumung nicht
  for (const e of [ENDE_SIEG, ENDE_ISMAY, ENDE_WUERDIG]) {
    for (const [flags, muster] of [[[], /niemand hatte sie geräumt/], [['k6_v_raeumen'], /findet es die Schlickgassen leer/], [['k6_v_retten'], /hinausgetragen/]]) {
      const s = stand(e, STADT_STUFE.schlecht, ...flags);
      const treffer = content.epiloge.filter((x) => x.id?.includes('_stadt_') && x.ending === e && s.meets(x));
      assert.equal(treffer.length, 1, `${e} ${flags}`);
      assert.match(treffer[0].text, muster);
    }
  }
});

test('Treffen: jede Begegnung hat eine Frage mit zwei Antworten, der letzte Abend ist die zweite Handlung', async () => {
  const { ANTWORT } = await import('../src/data/varrowmouthFinale.js');
  const d = content.dialogues.k6_tage;
  for (const n of [1, 2, 3]) {
    const knoten = d.nodes[`k6_v_treffen${n}`];
    assert.equal(knoten.choices.length, 2, `Treffen ${n}`);
    for (const [k, c] of knoten.choices.entries()) {
      const antwort = d.nodes[c.next];
      assert.deepEqual(antwort.sets_flags, [`k6_v_treffen${n}`, ...(n === 3 ? [ROMANZE] : []), ANTWORT(n, 'ab'[k])], 'Treffen zählt erst mit der Antwort');
    }
    assert.ok(!knoten.sets_flags?.length, `Treffen ${n}: Frage allein setzt nichts (Neuladen vor der Antwort, Prüfbericht HT)`);
    for (const [k, c] of knoten.choices.entries()) {
      const antwort = d.nodes[c.next];
      assert.ok(antwort.choices.some((w) => w.next === 'k6_tage_halb') && antwort.choices.some((w) => w.next === 'k6_tage_abend'));
    }
  }
  assert.match(d.nodes.k6_v_treffen2.text, /nicht gehorcht/, 'Ismay hat die Krone schon einmal abgelegt');
  const letzter = d.nodes.k6_tage_start.choices.find((c) => c.next === 'k6_v_treffen3');
  assert.ok(letzter.requires_flags.includes('k6_tag_halb'));
  assert.ok(!stand(TAGE[0], TAGE[1], 'k6_v_treffen1', 'k6_v_treffen2').meets(letzter), 'nicht als erste Handlung des Tages');
  assert.ok(stand(TAGE[0], TAGE[1], 'k6_v_treffen1', 'k6_v_treffen2', 'k6_tag_halb').meets(letzter));
  // Im Duell zitiert sie die Antwort vom letzten Abend
  const duell = content.dialogues.k6_duell.nodes.k6_duell_schlecht;
  const s = stand(ROMANZE, ANTWORT(3, 'a'));
  assert.match(duell.texte.find((v) => s.meets(v)).text, /Halt dein Wort/);
  // Tam sagt am ersten Abend einmal, was die Zeit mit Ismay kostet
  assert.match(d.nodes.k6_tag1_ende.texte.find((v) => stand('k6_v_treffen1').meets(v)).text, /Für beides reichen drei Tage nicht/);
});

test('Geheimes Ende: sie zögert sichtbar, solange du nichts abwehrst', () => {
  const s = stand(ROMANZE);
  const c = aussetzen(s, 1);
  assert.equal(c.round, 2);
  assert.match(c.rufNote?.text ?? '', /Sie sieht auf deine Hände/);
  const mit = aussetzen(stand(ROMANZE), 1, () => 'parry');
  assert.equal(mit.rufNote, null, 'wer pariert, sieht kein Zögern');
  assert.equal(aussetzen(stand(), 1).rufNote, null, 'ohne Romanze kein Zögern');
  assert.match(content.endings[ENDE_WUERDIG].text, /schon einmal abgelegt/);
});

test('Tam am Steg kennt das Ende und bietet den letzten Gang nicht mehr an', () => {
  const st = content.dialogues.k6_tam.nodes.k6_tam_start;
  for (const [e, muster] of [[ENDE_SIEG, /Fels/], [ENDE_ISMAY, /aus dem Wasser gezogen/], [ENDE_WUERDIG, /Abwehrwunde/]]) {
    const s = stand('k6_akt4_done', 'k6_enthuellt', 'k6_done', e);
    assert.match(st.texte.find((v) => s.meets(v)).text, muster);
    const sichtbar = st.choices.filter((c) => s.meets(c)).map((c) => c.next);
    assert.ok(!sichtbar.includes('k6_tam_finale') && !sichtbar.includes('k6_tam_raeumung'), e);
    assert.ok(sichtbar.includes('k6_tam_koje'));
  }
  const vorher = stand('k6_akt4_done');
  assert.ok(st.choices.filter((c) => vorher.meets(c)).some((c) => c.next === 'k6_tam_finale'));
});

test('Nach jedem der drei Enden hat jeder Einwohner von Varrowmouth einen Gesprächseinstieg', () => {
  for (const e of [ENDE_SIEG, ENDE_ISMAY, ENDE_WUERDIG]) {
    for (const gezeit of ['gezeit_ebbe', 'gezeit_flut', null]) {
      const s = stand('k6_arrived', 'k6_enthuellt', 'k6_done', 'kapitel7_done', e, ...(gezeit ? [gezeit] : []));
      for (const [id, d] of Object.entries(content.dialogues)) {
        if (!id.startsWith('vmn_') || !Array.isArray(d.start)) continue;
        const start = s.pick(d.start);
        assert.ok(start && d.nodes[start], `${id} nach ${e} (${gezeit})`);
      }
      assert.equal(s.pick(content.dialogues.vmn_tam_verrin.start), 'k6_tam_start');
    }
  }
});

test('Drei Tage: Neuladen öffnet die richtige Tagesseite und schenkt keine Handlung (Story-Review 03.12.)', () => {
  const start = content.dialogues.k6_tage.start;
  const seite = (...flags) => stand(...flags).pick(start);
  assert.equal(seite(), 'k6_tage_start');
  assert.equal(seite('k6_v_treffen1'), 'k6_tage_halb', 'nach einer Handlung (auch vor „Weiter“) nur noch eine');
  // Der Fall aus dem Bericht: Ismay + Räumen, Abend-Seite offen (HALB schon gelöscht), dann neu geladen
  assert.equal(seite('k6_v_treffen1', 'k6_v_raeumen'), 'k6_tage_abend');
  assert.equal(seite(TAGE[0], 'k6_v_treffen1', 'k6_v_raeumen'), 'k6_tage_start');
  assert.equal(seite(TAGE[0], 'k6_v_treffen1', 'k6_v_raeumen', 'k6_v_retten'), 'k6_tage_halb');
  assert.equal(seite(TAGE[0], 'k6_v_treffen1', 'k6_v_raeumen', 'k6_v_retten', 'k6_v_tam'), 'k6_tage_abend');
  assert.equal(seite(TAGE[0], TAGE[1], 'k6_v_treffen1', 'k6_v_raeumen', 'k6_v_retten', 'k6_v_tam', 'k6_v_nell', 'k6_v_eintrag'), 'k6_tage_abend');
  assert.equal(seite(TAGE[0], TAGE[1], TAGE[2]), 'k6_tage_voll');
  // Auf der Abend-Seite bleibt nur „Schlafen“ für den laufenden Tag
  const abend = content.dialogues.k6_tage.nodes.k6_tage_abend.choices;
  const s = stand('k6_v_treffen1', 'k6_v_raeumen');
  assert.deepEqual(abend.filter((c) => s.meets(c)).map((c) => c.next), ['k6_tag1_ende']);
});

test('Koop: Wer im Registerkeller als Leser gewählt wurde, liest am Pult, und Ismay sieht ihn zuerst an (Story-Review 03.12.)', () => {
  const n = content.dialogues.k6_vorlesen?.nodes ?? Object.values(content.dialogues).find((d) => d.nodes?.k6_vorlesen_1)?.nodes;
  const text = (knoten, ...flags) => { const s = stand(...flags); return (knoten.texte ?? []).find((v) => s.meets(v))?.text ?? knoten.text; };
  for (const [leser, anderer] of [[1, 2], [2, 1]]) {
    const f = ['koop_aktiv', `k6_schliessender_p${leser}`];
    assert.match(text(n.k6_vorlesen_1, ...f), new RegExp(`^Spieler ${leser} liest\\. Spieler ${anderer} hält das Licht`));
    assert.match(text(n.k6_vorlesen_1, ...f, 'k6_lesen_ja'), /sie nickt, bevor du ihn sagst/, 'Nells Ja bleibt erhalten');
    assert.match(text(n.k6_vorlesen_3, ...f), new RegExp(`zuerst zu Spieler ${leser}\\.`));
  }
  assert.doesNotMatch(text(n.k6_vorlesen_1, 'k6_schliessender_p1'), /Spieler/, 'allein kein Koop-Satz');
});

test('Seb 19.12. (OE NS102): schlechter Ausgang ohne Räumung und Rettung: Nell, Mutter und Nim sterben und sind weg', () => {
  const npcs = (s, map) => content.maps[map].npcs.filter((n) => s.meets(n.visible_if ?? {})).map((n) => n.id);
  const leute = ['vmn_mutter', 'vmn_nell_quarrie', 'vme_schlicklaeuferin', 'nba_botschaften_geber'];
  const ende = (...flags) => { const s = stand('k6_arrived', 'k6_akt1_done', 'k6_stadt_schlecht', 'gezeit_ebbe', ...flags); s.setEnding(ENDE_SIEG); return s; };
  const tot = ende();
  assert.ok(tot.flags.has('k6_schlick_tot'));
  assert.deepEqual(npcs(tot, 'vm_schlickgassen').filter((id) => leute.includes(id)), []);
  assert.deepEqual(npcs(tot, 'vm_oberstrasse').filter((id) => leute.includes(id)), []);
  assert.match(tot.epilogue(ENDE_SIEG).find((e) => e.id.includes('_stadt_')).text, /Nell, ihre Mutter und Nim Corrow/);
  const flut = (s) => content.maps.vm_stegviertel.interactables.filter((i) => i.id.startsWith('vm_stegviertel_tuer_schlickgassen_flut') && s.meets(i.visible_if ?? {}));
  tot.flags.delete('gezeit_ebbe');
  assert.deepEqual(flut(tot).map((i) => i.id), ['vm_stegviertel_tuer_schlickgassen_flut_tot']);
  // Würdig: Nell auch nicht an der Leuchtbank; Nells Epiloge fallen weg
  const w = stand('k6_arrived', 'k6_akt1_done', 'k6_stadt_schlecht', 'k6_lesen_ja'); w.setEnding(ENDE_WUERDIG);
  assert.deepEqual(npcs(w, 'vm_leuchtbank').filter((id) => id === 'vmn_nell_quarrie'), []);
  assert.ok(!w.epilogue(ENDE_WUERDIG).some((e) => e.id.includes('_nell_')));
  // Gerettet oder geräumt: sie leben
  for (const f of ['k6_v_retten', 'k6_v_raeumen']) {
    const s = ende(f);
    assert.ok(!s.flags.has('k6_schlick_tot'), f);
    assert.ok([...npcs(s, 'vm_schlickgassen'), ...npcs(s, 'vm_oberstrasse')].includes('vmn_mutter'), f);
  }
  // mittlerer Ausgang: niemand stirbt aus den Schlickgassen
  const m = stand('k6_stadt_mittel', 'k6_v_retten'); m.setEnding(ENDE_SIEG);
  assert.ok(!m.flags.has('k6_schlick_tot'));
  // Altstand nach dem schlechten Ende ohne Marke: beim Laden nachgetragen
  const alt = ende(); alt.flags.delete('k6_schlick_tot');
  const neu = new GameState(content); neu.load(JSON.parse(JSON.stringify(alt.serialize())));
  assert.ok(neu.flags.has('k6_schlick_tot'));
});
