// K4-Einstieg motivierend (21.12.2026): Klammers Empfang, Marlowes Antwort, Koop-Fassungen, Tippleiste nach der Karte
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { STURZ_ZIEL, K4_BLEIBE, K4_KLAMMER_WILLKOMMEN, AUFSCHLAG_KOOP } from '../src/data/aufstieg.js';
import { K4_TELEGRAMM_TEXT, K4_TELEGRAMM_KOOP } from '../src/data/marloweTelegramm.js';
import { setDict, setLang, lookup } from '../src/core/I18n.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const klammer = content.dialogues.bj_cw_crayford;
const grussKnoten = (s) => klammer.nodes[s.pick(klammer.start)];

function inCalderwick({ koop = false, flags = [] } = {}) {
  const s = new GameState(content);
  for (const f of ['k4_arrived', 'kapitel3_done', ...flags]) s.flags.add(f);
  if (koop) s.flags.add('koop_aktiv');
  s.map = STURZ_ZIEL.map;
  return s;
}

test('Klammer begrüßt beim ersten Besuch richtig und schickt zu Vera (oder zu Hesk, wenn das Fallbuch schon steht)', () => {
  assert.equal(inCalderwick().nodeText(grussKnoten(inCalderwick())), K4_KLAMMER_WILLKOMMEN.solo);
  const koop = inCalderwick({ koop: true });
  assert.equal(koop.nodeText(grussKnoten(koop)), K4_KLAMMER_WILLKOMMEN.koop);
  const fb = inCalderwick({ flags: ['k4s_fallbuch'] });
  assert.equal(fb.nodeText(grussKnoten(fb)), K4_KLAMMER_WILLKOMMEN.solo_fallbuch);
  assert.match(K4_KLAMMER_WILLKOMMEN.solo, /Vera Darnell/);
  assert.match(K4_KLAMMER_WILLKOMMEN.solo_fallbuch, /Hesk/);
  // ab dem zweiten Besuch wieder der alte Gruß
  const spaeter = inCalderwick({ flags: [K4_BLEIBE] });
  assert.doesNotMatch(spaeter.nodeText(grussKnoten(spaeter)), /Feldbett/);
  // vor Kapitel 4 nie
  const vorher = new GameState(content);
  assert.doesNotMatch(vorher.nodeText(grussKnoten(vorher)) ?? '', /Feldbett/);
});

test('„Was fehlt noch für die Akte?“ erst, wenn man das Fallbuch gesehen hat', () => {
  const c = klammer.nodes.hub.choices.find((x) => x.next === 'k4s_akte_fehlt');
  assert.ok(!inCalderwick().meets(c));
  assert.ok(inCalderwick({ flags: ['k4s_fallbuch'] }).meets(c));
});

test('Marlowes Antwort nennt das Kapitelziel und Klammer, zu zweit im Plural', () => {
  const n = content.dialogues.marlowe_telegramm.nodes.k4_lebst;
  assert.equal(inCalderwick().nodeText(n), K4_TELEGRAMM_TEXT);
  assert.equal(inCalderwick({ koop: true }).nodeText(n), K4_TELEGRAMM_KOOP);
  assert.match(K4_TELEGRAMM_TEXT, /STARLING .* FINDE HERAUS, WIE/);
  assert.match(K4_TELEGRAMM_TEXT, /KLAMMER/);
  assert.match(K4_TELEGRAMM_KOOP, /LEBT ALSO\. BEIDE/);
});

test('Aufschlagstelle: eigener Name für die Tippleiste, Koop-Fassung', () => {
  const krater = content.maps[STURZ_ZIEL.map].interactables.find((i) => i.id === 'auf_cw_aufschlag');
  assert.equal(krater.title, 'Die Aufschlagstelle');
  assert.equal(krater.text_koop, AUFSCHLAG_KOOP);
  assert.match(AUFSCHLAG_KOOP, /Ihr habt sie gemacht/);
});

test('Neue K4-Einstiegstexte stehen im englischen Wörterbuch', () => {
  const dir = new URL('../src/i18n/en/', import.meta.url);
  const dict = {};
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.json')) Object.assign(dict, JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8')));
  setDict(dict);
  setLang('en');
  try {
    const hesk = content.dialogues[content.npcs.cw_hesk.dialogue].nodes.gruss_niedrig.text;
    for (const t of [...Object.values(K4_KLAMMER_WILLKOMMEN), K4_TELEGRAMM_TEXT, K4_TELEGRAMM_KOOP, AUFSCHLAG_KOOP, hesk].flatMap((x) => x.split('\n\n'))) {
      const en = lookup(t);
      assert.ok(en && en !== t, `ohne Übersetzung: ${t.slice(0, 60)}`);
    }
  } finally { setLang('de'); }
});
