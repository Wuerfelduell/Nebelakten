import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';

const json = (pfad) => JSON.parse(readFileSync(new URL('../' + pfad, import.meta.url), 'utf8'));

test('Ivys Brief und die auswählbare Antwort duzen und besitzen vollständige EN-Einträge', () => {
  const briefe = json('src/data/packs/post/briefe.json');
  const ivy = briefe.find((b) => b.id === 'post_ivy_1');
  const en = json('src/i18n/en/briefe.json');
  assert.match(ivy.text, /^Du bist fort,/);
  assert.match(ivy.antworten[0].text, /^Bitte Holt/);
  assert.match(en[ivy.text], /you/i);
  assert.match(en[ivy.antworten[0].text], /Holt/);
  // Die Kundin und ihre Finger bleiben Erzählung in dritter Person.
  assert.ok(briefe.some((b) => b.text.includes('Ihre Finger sind von der Arbeit angeschwollen.')));
});

test('Der Laternenwächter spricht beim Ritual den Spieler direkt an', () => {
  const w = json('src/data/packs/seq4_dr/waechter.json').s4r_laterne;
  const en = json('src/i18n/en/seq4_rituale.json');
  assert.equal(w.sieg_spieler[1], 'Du darfst den Trank nehmen.');
  assert.ok(en[w.sieg_spieler[1]]);
});

test('Der Lehrer duzt die lesende Person auf seinem Übungszettel', () => {
  const zettel = json('src/data/packs/post/beilagen.json').find((b) => b.id === 'post_fragen_vor_der_erklaerung');
  assert.match(zettel.text, /^Möchtest du eine Erklärung\?/);
  assert.match(zettel.text, /Möchtest du jetzt aufhören\?/);
  assert.ok(json('src/i18n/en/inventar_texte.json')[zettel.text]);
});
