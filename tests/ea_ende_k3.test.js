// EA-Ende nach Kapitel 3 (Seb 02.12.2026): Nach dem Starling-Kampf am Endbahnhof stürzt du nach Calderwick. Nach dem Aufprall
// kommt die Kapitelende-Karte (Rückblick je Ausgang, Pfiffs Zettel je nach Nachtzugakte, die Narbe als letztes Bild, dezenter
// Early-Access-Hinweis), danach der Rückblick. Kapitel 4 beginnt erst an der Aufschlagstelle. Der Sieger bekommt mindestens so
// viel Geschichte wie der Verlierer, und Starling begrüßt dich passend zur Nacht in Kettlegate.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { Combat } from '../src/core/Combat.js';
import { DS_STARLING, DS_GESTALT, K1_SIEG, K3_SIEG, DS_ZUG_TEXT, DS_DAMALS } from '../src/data/starlingBogen.js';
import { K3_ENDE_FLAG, K3_ENDE_GESEHEN, K3_ZETTEL_GELESEN, K3_ENDE_TITEL, K3_ENDE_FOOTER, K3_ENDE_AUSGANG, K3_ENDE_PFIFF, K3_ENDE_NARBE, K3_ENDE_ZETTEL, K3_ENDE_ZETTEL_TITEL, K3_ENDE_KOOP, k3EndeKarte, STURZ_ZIEL } from '../src/data/aufstieg.js';
import { zwischenszeneFuer } from '../src/data/zwischenszenen.js';
import { setDict, setLang, lookup } from '../src/core/I18n.js';
import { worldSource } from './quelltext.js';
import { loadContent, use } from './helpers.js';

const content = loadContent();
const E = content.encounters;
const SPRACHE = /\bIhnen\b|\bIhre[mnrs]?\b|—|–/; // duzen, keine Gedankenstriche
const laden = (s) => { const neu = new GameState(content); assert.equal(neu.load(JSON.parse(JSON.stringify(s.serialize(s.position)))), true); return neu; };
const absaetze = (t) => t.split('\n\n');

function verloren() {
  const s = new GameState(content);
  s.map = 'ds_endbahnhof';
  s.startQuest('k3_rache');
  const c = new Combat(s, DS_GESTALT);
  c.outcome = 'lost';
  return { s, r: c.finish() };
}

test('Niederlage: erst der Sturz, dann nach dem Aufprall die Karte; der Rückblick wartet auf sie', () => {
  const { s, r } = verloren();
  assert.deepEqual(r.travel, STURZ_ZIEL);
  assert.ok(s.flags.has('kapitel3_done') && s.flags.has(K3_ENDE_FLAG) && s.flags.has('starling_k3_niederlage'));
  assert.equal(s.quests.k3_rache, 'done');
  assert.equal(s.quests.k4_aufstieg, undefined, 'Kapitel 4 startet nicht im Sturz');
  // Noch am Endbahnhof: keine Karte, der Rückblick ist vorgemerkt, hält sich aber zurück; der Sturz läuft als Zwischenszene
  assert.ok(s.kapitelendeWartet());
  assert.equal(s.kapitelendeNehmen(), null);
  s.checkStatistik();
  assert.ok(s.statRueckblickOffen());
  assert.equal(zwischenszeneFuer(s, 'dunscar', 'calderwick')?.id, 'sturz');
  // Aufprall
  s.map = STURZ_ZIEL.map;
  assert.equal(s.sturzOffen(), null);
  const karte = s.kapitelendeNehmen();
  assert.equal(karte.title, K3_ENDE_TITEL);
  assert.equal(karte.footer, K3_ENDE_FOOTER);
  assert.equal(absaetze(karte.text)[0], K3_ENDE_AUSGANG.niederlage);
  assert.ok(!s.flags.has(K3_ENDE_GESEHEN) && s.kapitelendeWartet(), 'gesehen erst beim Wegklicken');
  s.kapitelendeGesehen();
  assert.ok(s.flags.has(K3_ENDE_GESEHEN) && !s.kapitelendeWartet());
  assert.equal(s.kapitelendeNehmen(), null, 'nur einmal');
  assert.ok(s.statRueckblickOffen(), 'danach kommt der Rückblick');
});

test('Speicherbar: Die Karte übersteht Speichern und Laden; wer vor dem Sturz neu lädt, stürzt dann', () => {
  const { s } = verloren();
  // Spiel am Endbahnhof beendet (nach dem Kampf, vor dem Sturz)
  const amBahnhof = laden(s);
  assert.deepEqual(amBahnhof.sturzOffen(), STURZ_ZIEL);
  assert.equal(amBahnhof.kapitelendeNehmen(), null);
  assert.equal(amBahnhof.quests.k4_aufstieg, undefined);
  // Spiel nach dem Aufprall beendet, bevor die Karte zu sehen war
  s.map = STURZ_ZIEL.map;
  const unten = laden(s);
  assert.equal(unten.sturzOffen(), null);
  assert.ok(unten.kapitelendeWartet());
  assert.equal(unten.kapitelendeNehmen()?.title, K3_ENDE_TITEL);
  // Story-Review 03.12.: Neuladen während Pfiffs Zettel verliert die Karte nicht; der gelesene Zettel kommt nicht noch einmal
  const imZettel = laden(unten);
  assert.ok(imZettel.kapitelendeNehmen()?.epilog, 'Zettel noch nicht weggeklickt: kommt wieder');
  imZettel.kapitelendeZettelGelesen();
  const vorKarte = laden(imZettel);
  assert.ok(vorKarte.flags.has(K3_ZETTEL_GELESEN));
  const nurKarte = vorKarte.kapitelendeNehmen();
  assert.equal(nurKarte?.title, K3_ENDE_TITEL, 'Karte übersteht das Neuladen');
  assert.equal(nurKarte.epilog, undefined);
  vorKarte.kapitelendeGesehen();
  assert.equal(laden(vorKarte).kapitelendeNehmen(), null, 'gesehen bleibt gesehen');
  // Später mit dem Pendelzug zurück nach Dunscar: kein zweiter Sturz
  unten.kapitelendeGesehen();
  unten.map = 'ds_endbahnhof';
  assert.equal(unten.sturzOffen(), null);
});

test('Sieg: Der Zug nach oben stürzt dich ebenfalls; Karte des Siegers, Kapitel 4 an der Aufschlagstelle', () => {
  const s = new GameState(content);
  s.map = 'ds_endbahnhof';
  s.pathway = { id: 'eisen', seq: 4, digestion: 0 };
  s.startQuest('k3_rache');
  const c = new Combat(s, DS_GESTALT);
  c.outcome = 'won';
  c.finish();
  assert.ok(s.flags.has(K3_SIEG) && !s.flags.has('kapitel3_done') && !s.kapitelendeWartet(), 'noch kein Kapitelende: erst der Schaffner, dann der Zug');
  s.flags.add('auf_starling_gesehen');
  s.flags.add('auf_schaffner_p1');
  assert.equal(use(s, s.map, 'auf_zug_nach_oben'), 'ok');
  assert.deepEqual(s.pendingTravel, STURZ_ZIEL);
  assert.ok(s.flags.has('kapitel3_done') && s.kapitelendeWartet());
  s.map = STURZ_ZIEL.map;
  assert.equal(absaetze(s.kapitelendeNehmen().text)[0], K3_ENDE_AUSGANG.sieg);
  assert.equal(s.quests.k4_aufstieg, undefined);
  assert.equal(use(s, s.map, 'auf_cw_aufschlag'), 'ok');
  assert.equal(s.quests.k4_aufstieg, 'active');
});

test('Die Karte: Pfiffs Zettel antwortet auf die Nachtzugakte, die Narbe ist das letzte Bild, der EA-Hinweis bleibt dezent', () => {
  const karte = (...flags) => k3EndeKarte((f) => flags.includes(f));
  const zettel = (...flags) => absaetze(karte(...flags).epilog.text)[1];
  assert.equal(zettel(), K3_ENDE_PFIFF.offen);
  for (const ende of ['feierabend', 'stilllegung', 'gegenstimme', 'vollzaehlig']) {
    assert.equal(zettel('k3a_akt5_done', `k3a_end_${ende}`), K3_ENDE_PFIFF[ende]);
    assert.ok(content.endings[`k3_${ende}`].sets_flags.includes(`k3a_end_${ende}`), `Ende k3_${ende} setzt die Marke`);
  }
  assert.equal(new Set(Object.values(K3_ENDE_PFIFF)).size, 5);
  for (const k of [karte(), karte('starling_k3_sieg', 'k3a_end_feierabend')]) {
    const a = absaetze(k.text);
    assert.equal(a.length, 3);
    assert.ok(k.text.length <= 520, 'die Karte passt ohne Rollen auf die Notizbuchseite');
    assert.equal(k.epilog.title, K3_ENDE_ZETTEL_TITEL);
    assert.equal(absaetze(k.epilog.text)[0], K3_ENDE_ZETTEL);
    assert.doesNotMatch(k.epilog.text, SPRACHE);
    assert.equal(a.at(-1), K3_ENDE_NARBE);
    assert.match(a.at(-1), /Narbe aus Licht/);
    assert.match(k.title, /^Ende von Kapitel 3\b/); // Ui.close wählt danach das Kartenbild
    assert.match(k.footer, /Early-Access-Inhalt/);
    assert.match(k.footer, /weiterspielen/);
    assert.doesNotMatch(`${k.text} ${k.footer}`, SPRACHE);
  }
  assert.equal(absaetze(karte('starling_k3_sieg').text)[0], K3_ENDE_AUSGANG.sieg);
  assert.match(K3_ENDE_AUSGANG.niederlage, /getragen/);
  assert.match(K3_ENDE_AUSGANG.sieg, /Fahrschein/);
  for (const t of Object.values(K3_ENDE_PFIFF)) assert.match(t, /Pfiff“$/);
});

test('Zu zweit spricht die Karte von „euch“ (Prüfung 20.12.), EN hat jeden Satz', () => {
  const karte = (...flags) => k3EndeKarte((f) => flags.includes(f), true);
  const ich = /\b(du|dich|dir|dein|deine|deiner)\b/i;
  for (const k of [karte(), karte('starling_k3_sieg', 'k3a_end_feierabend'), karte('k3a_end_gegenstimme'), karte('k3a_end_vollzaehlig'), karte('k3a_end_stilllegung')]) {
    assert.ok(k.ea && k.text.length <= 520);
    assert.doesNotMatch(`${k.text} ${k.footer} ${k.epilog.text}`, ich);
    assert.doesNotMatch(`${k.text} ${k.footer} ${k.epilog.text}`, SPRACHE);
    assert.match(k.footer, /Early-Access-Inhalt/);
  }
  assert.equal(new Set(Object.values(K3_ENDE_KOOP.pfiff)).size, 5);
  assert.deepEqual(Object.keys(K3_ENDE_KOOP.pfiff).sort(), Object.keys(K3_ENDE_PFIFF).sort());
  const en = JSON.parse(fs.readFileSync(new URL('../src/i18n/en/ea_ende.json', import.meta.url), 'utf8'));
  const saetze = [K3_ENDE_KOOP.footer, K3_ENDE_KOOP.wissen, K3_ENDE_KOOP.teaser, K3_ENDE_KOOP.narbe, K3_ENDE_KOOP.zettel, ...Object.values(K3_ENDE_KOOP.ausgang), ...Object.values(K3_ENDE_KOOP.pfiff)];
  for (const t of saetze) assert.ok(en[t], `EN fehlt: ${t.slice(0, 50)}`);
  const s = new GameState(content);
  s.addP2();
  assert.ok(s.hasP2());
  for (const f of ['kapitel3_done', K3_ENDE_FLAG]) s.flags.add(f);
  s.map = STURZ_ZIEL.map;
  assert.equal(absaetze(s.kapitelendeNehmen().text)[0], K3_ENDE_KOOP.ausgang.niederlage);
});

test('Oberfläche: Karte vor dem Rückblick, in der Welt nach dem Aufprall, Sturz für neu Geladene', () => {
  const ui = fs.readFileSync(new URL('../src/ui/Ui.js', import.meta.url), 'utf8');
  assert.match(ui, /const ende = this\.state\.kapitelendeNehmen\?\.\(\);/);
  assert.match(ui, /this\.pendingEpilogue = ende\.epilog \? \[\{ \.\.\.ende\.epilog, done: \(\) => this\.state\.kapitelendeZettelGelesen\?\.\(\) \}\] : \[\];/);
  assert.match(ui, /this\.onDismiss = ch\.done \?\? null;/);
  assert.match(ui, /statRueckblickOffen\?\.\(\)\) && !this\.state\.kapitelendeWartet\?\.\(\) && this\.showRueckblick\(\)/);
  const welt = worldSource();
  assert.match(welt, /this\.state\.sturzOffen\?\.\(\)/);
  assert.match(welt, /this\.ui\.kapitelendeZeigen\?\.\(\)/);
  assert.match(welt, /def\.texte \?\? \[\]\)\.find\(\(v\) => this\.state\.meets\(v\)\)\?\.text \?\? \(\(this\.state\.hasP2\?\.\(\) && def\.text_koop\) \|\| def\.text\)/);
});

test('Der Sieger bekommt mindestens so viel Geschichte wie der Verlierer', () => {
  const zug = content.maps.ds_endbahnhof.interactables.find((i) => i.id === 'auf_zug_nach_oben');
  const verlierer = E[DS_GESTALT].lose_text;
  assert.equal(zug.text, DS_ZUG_TEXT);
  assert.ok(zug.text.length >= verlierer.length, 'die Szene des Siegers ist nicht kürzer');
  // Was der Verlierer erfährt, erfährt auch der Sieger: warum Starling ihn verschont hat, der Thron, das Wiegen, der Sturz
  for (const kern of [/Bis hierher durfte ich dich nicht töten/, /Er will dich sehen/, /Thron(?: ab)?, auf dem niemand sitzt/, /zu leicht/]) { // Seb 07.12. (Entscheidung 13): Fall und Narbe erzählt die Zwischenszene, nicht mehr der Text
    assert.match(verlierer, kern);
    assert.match(zug.text, kern);
  }
  // Nur der Sieger: Starling im Waggon, sein Wort zum Sieg, der unbemerkt fehlende Fahrschein
  assert.match(zug.text, /Du hast nur gewonnen/);
  assert.match(zug.text, /Er hat nicht gemerkt, dass er fehlt/);
  // Kapitel 4 behält seine Enthüllung (Starlings eigener Fall steht erst in Ruths Seiten)
  assert.doesNotMatch(zug.text, /[Ee]inundvierzig|Fallbuch/);
  assert.doesNotMatch(zug.text, SPRACHE);
  // Man kann nach Dunscar zurück (Pendelzug): der alte Satz ist weg
  assert.doesNotMatch(zug.text, /nicht wiedersehen/);
});

test('Starlings Begrüßung in Dunscar passt zur Nacht in Kettlegate', () => {
  const bahnsteig = content.maps.ds_endbahnhof.interactables.find((i) => i.id === 'auf_starling_bahnsteig');
  const mit = (...flags) => { const s = new GameState(content); for (const f of flags) s.flags.add(f); return s; };
  const text = (s) => (bahnsteig.texte ?? []).find((v) => s.meets(v))?.text ?? bahnsteig.text;
  const kampf = (s) => (E[DS_STARLING].intro_varianten ?? []).find((v) => s.meets(v))?.text ?? E[DS_STARLING].intro;
  const faelle = [
    ['niederlage', mit('kapitel1_done', 'star_shattered', 'starling_beaten', 'starling_k1_niederlage'), /auf den Boden gelegt/],
    ['sieg', mit('kapitel1_done', 'star_gone', 'starling_beaten', K1_SIEG), /mein Abbild zerschlagen/],
    ['vey', mit('kapitel1_done', 'star_fallen', 'c9_wrong'), /Miriam Vey/],
    ['razzia', mit('kapitel1_done', 'star_fallen'), /leere Kuppel/],
    ['niederlage', mit('kapitel1_done'), /auf den Boden gelegt/], // alte Stände ohne Marke: wie bisher
  ];
  for (const [nacht, s, muster] of faelle) {
    for (const t of [text(s), kampf(s)]) {
      assert.match(t, muster, nacht);
      assert.ok(t.includes(DS_DAMALS[nacht].text), nacht);
      assert.match(t, /Einundvierzig Jahre ging alles/, 'der Rest der Rede bleibt');
      assert.doesNotMatch(t, SPRACHE);
      if (nacht !== 'niederlage') assert.doesNotMatch(t, /auf den Boden gelegt/, `${nacht}: er hat dich nie zu Boden gelegt`);
    }
  }
  // Wer ihm in Kettlegate unterlag und trotzdem ein Ende mit gefallenem Stern hat, hört die Niederlage
  assert.match(text(mit('star_fallen', 'c9_wrong', 'starling_k1_niederlage')), /auf den Boden gelegt/);
  // Enden von Fall 9 setzen die Marken, auf die sich die Begrüßung stützt
  assert.ok(content.endings.c9_vey.sets_flags.includes('c9_wrong') && content.endings.c9_early.sets_flags.includes('star_fallen'));
  assert.ok(E.starling_stern.on_win.sets_flags.includes(K1_SIEG) && E.starling_stern.on_lose.sets_flags.includes('starling_k1_niederlage'));
  // Gestalt: das Zeichen „aus Kettlegate“ kennt nur, wer ihm dort begegnet ist; „Schon wieder“ nur nach dem Sieg dort
  const g = E[DS_GESTALT];
  const gIntro = (s) => (g.intro_varianten ?? []).find((v) => s.meets(v))?.text ?? g.intro;
  assert.match(gIntro(faelle[0][1]), /das du aus Kettlegate kennst/);
  assert.match(gIntro(faelle[2][1]), /das du nie gesehen hast/);
  assert.match(gIntro(faelle[3][1]), /das du nie gesehen hast/);
  const gSieg = (s) => (g.win_texte ?? []).find((v) => s.meets(v))?.text ?? g.win_text;
  assert.match(gSieg(faelle[1][1]), /„Schon wieder“/);
  assert.match(gSieg(faelle[0][1]), /„Sieh an“/);
  assert.doesNotMatch(gSieg(faelle[3][1]), /Schon wieder/);
});

test('Englisch: Karte, Szene des Siegers und alle Begrüßungen sind übersetzt', () => {
  const dir = new URL('../src/i18n/en/', import.meta.url);
  const dict = {};
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.json')) Object.assign(dict, JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8')));
  setDict(dict);
  setLang('en');
  try {
    const bahnsteig = content.maps.ds_endbahnhof.interactables.find((i) => i.id === 'auf_starling_bahnsteig');
    const g = E[DS_GESTALT];
    const texte = [DS_ZUG_TEXT, K3_ENDE_TITEL, K3_ENDE_FOOTER, K3_ENDE_ZETTEL, K3_ENDE_ZETTEL_TITEL, K3_ENDE_NARBE, ...Object.values(K3_ENDE_AUSGANG), ...Object.values(K3_ENDE_PFIFF),
      k3EndeKarte(() => false).text, k3EndeKarte(() => false).epilog.text, bahnsteig.text, ...bahnsteig.texte.map((v) => v.text), E[DS_STARLING].intro, ...E[DS_STARLING].intro_varianten.map((v) => v.text),
      g.intro, ...g.intro_varianten.map((v) => v.text), g.win_text, ...g.win_texte.map((v) => v.text)];
    for (const t of texte) for (const absatz of absaetze(t)) {
      const en = lookup(absatz);
      assert.ok(en && en !== absatz, `ohne Übersetzung: ${absatz.slice(0, 70)}`);
    }
    assert.match(lookup(absaetze(bahnsteig.texte[0].text)[1]), /smashed my likeness/);
    // Prüfung K4-Einstieg 06.12.: Die Kampfende-Zeile (UiKampf.combatOver) stand halb deutsch da („Sieg! Lucius Starling ist defeated.“)
    assert.equal(lookup(`Sieg! ${g.name} ist besiegt.`), 'Victory! Lucius Starling, Sequence 3 is defeated.');
    assert.equal(lookup(`Sieg! ${E.auf_schaffner.name} ist besiegt.`), "Victory! The Old One's Conductor is defeated.");
    assert.equal(lookup('Ohnmacht! Deine Beine geben nach.'), 'Fainted! Your legs give way.');
    assert.equal(lookup(`Entkommen! ${E.auf_schaffner.name} entzieht sich.`), "Escaped! The Old One's Conductor slips away.");
    assert.equal(lookup(`Verschont! ${E[DS_STARLING].name} lebt und schweigt.`), 'Spared! Lucius Starling lives and keeps silent.');
    assert.equal(lookup('Sieg! Die ganze Gruppe ist besiegt.'), 'Victory! The whole group is defeated.');
  } finally {
    setLang('de');
  }
});

test('Nach dem Sturz kein Rivale am Gleisfuß, bis man an der Aufschlagstelle war (Prüfung 20.12.)', () => {
  const s = new GameState(content);
  s.pathway = { id: 'eisen', seq: 4, digestion: 0 };
  s.flags.add('k2_arrived');
  for (const f of ['kapitel3_done', 'k4_arrived', K3_ENDE_FLAG]) s.flags.add(f);
  s.map = STURZ_ZIEL.map;
  assert.equal(s.rivaleBegegnung(STURZ_ZIEL.map, () => 0), null, 'Karte steht aus');
  s.kapitelendeGesehen();
  assert.equal(s.rivaleBegegnung(STURZ_ZIEL.map, () => 0), null, 'noch nicht an der Aufschlagstelle');
  s.flags.add('auf_cw_aufgewacht');
  assert.equal(s.rivaleBegegnung(STURZ_ZIEL.map, () => 0)?.nr, 1, 'danach gelten die normalen Regeln');
});
