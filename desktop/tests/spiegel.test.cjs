const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { abgleichen, erstellen, hash, SPIEGEL_MUSTER } = require('../lib/spiegel.cjs');

const stand = (t) => JSON.stringify({ rev: 1, savedAt: t, map: 'revier' });

test('Nur Spielstände, Profile und Einstellungen werden gespiegelt', () => {
  for (const k of ['nebelakten-save', 'nebelakten-save-2', 'nebelakten-save-3-sicherung', 'nebelakten-save-bild', 'nebelakten-auto-1',
    'nebelakten-slot', 'nebelakten_erfolge_v1', 'nebelakten_galerie_v1', 'nebelakten_audio', 'nebelakten-lang', 'nebelakten-tasten']) assert.ok(SPIEGEL_MUSTER.test(k), k);
  for (const k of ['nebelakten-konto', 'nebelakten_cloud_konto', 'nebelakten_slot_konto', 'nebelakten-playtest', 'nebelakten-spielfehler',
    'nebelakten-mt-en', 'nebelakten-save-4', '../nebelakten-save', 'nebelakten-save.json', 'sb-auth-token']) assert.ok(!SPIEGEL_MUSTER.test(k), k);
});

test('Abgleich: neue Maschine holt Dateien, Absturz-Reste werden nachgezogen', () => {
  const a = stand(1000);
  // Frischer PC, Steam hat die Datei geliefert: ins localStorage
  assert.deepEqual(abgleichen({ dateien: { 'nebelakten-save': a } }).setzen, { 'nebelakten-save': a });
  // Lokaler Stand ohne Datei: Datei schreiben
  assert.deepEqual(abgleichen({ lokal: { 'nebelakten-save': a } }).schreiben, { 'nebelakten-save': a });
  // Lokal gelöscht nach dem letzten Spiegeln: Datei löschen statt wiederbeleben
  assert.deepEqual(abgleichen({ dateien: { 'nebelakten-save': a }, stand: { 'nebelakten-save': hash(a) } }).loeschen, ['nebelakten-save']);
  // Datei fehlt, lokal vorhanden: lokal wird nie gelöscht
  const r = abgleichen({ lokal: { 'nebelakten-save': a }, stand: { 'nebelakten-save': hash(a) } });
  assert.deepEqual(r.setzen, {}); assert.deepEqual(r.schreiben, { 'nebelakten-save': a });
  // Fremde Schlüssel werden ignoriert
  assert.deepEqual(abgleichen({ dateien: { 'nebelakten-konto': 'x' } }).setzen, {});
});

test('Abgleich: wer sich seit dem letzten Spiegeln geändert hat, gewinnt; sonst savedAt, Verlierer als Kopie', () => {
  const alt = stand(1000), neu = stand(2000);
  const k = 'nebelakten-save';
  // Nur die Datei neu (anderer PC über Steam Cloud)
  let r = abgleichen({ lokal: { [k]: alt }, dateien: { [k]: neu }, stand: { [k]: hash(alt) } });
  assert.deepEqual(r.setzen, { [k]: neu }); assert.equal(r.konflikte.length, 0); assert.equal(r.stand[k], hash(neu));
  // Nur lokal neu (Absturz vor dem Spiegeln)
  r = abgleichen({ lokal: { [k]: neu }, dateien: { [k]: alt }, stand: { [k]: hash(alt) } });
  assert.deepEqual(r.schreiben, { [k]: neu }); assert.deepEqual(r.setzen, {});
  // Beide geändert: neuerer savedAt gewinnt, Verlierer wird gesichert
  r = abgleichen({ lokal: { [k]: alt }, dateien: { [k]: neu }, stand: { [k]: 'anders' } });
  assert.deepEqual(r.setzen, { [k]: neu }); assert.deepEqual(r.konflikte, [{ schluessel: k, wert: alt, herkunft: 'lokal' }]);
  r = abgleichen({ lokal: { [k]: neu }, dateien: { [k]: alt } });
  assert.deepEqual(r.schreiben, { [k]: neu }); assert.equal(r.konflikte[0].herkunft, 'datei');
  // Ohne Zeitstempel bleibt lokal
  r = abgleichen({ lokal: { 'nebelakten-lang': 'de' }, dateien: { 'nebelakten-lang': 'en' } });
  assert.deepEqual(r.setzen, {}); assert.deepEqual(r.schreiben, { 'nebelakten-lang': 'de' });
});

test('Spiegel auf der Platte: schreiben, löschen, beim Neustart wiederherstellen', t => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'nebel-spiegel-'));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  const opts = { ordner: path.join(temp, 'spielstaende'), standDatei: path.join(temp, 'spiegel-stand.json'), konfliktOrdner: path.join(temp, 'konflikte'), warn: () => {} };
  const a = stand(1000);
  let s = erstellen(opts);
  assert.deepEqual(s.start({}), {});
  s.aenderungen({ 'nebelakten-save': a, 'nebelakten-slot': '2', 'nebelakten-konto': 'geheim' });
  assert.deepEqual(fs.readdirSync(opts.ordner).sort(), ['nebelakten-save.json', 'nebelakten-slot.json']);
  assert.equal(JSON.parse(fs.readFileSync(path.join(opts.ordner, 'nebelakten-save.json'), 'utf8')).wert, a);
  // Neuer PC: nur der Cloud-Ordner ist da
  fs.rmSync(opts.standDatei);
  s = erstellen(opts);
  assert.deepEqual(s.start({}), { 'nebelakten-save': a, 'nebelakten-slot': '2' });
  // Löschen im Spiel entfernt die Datei
  s.aenderungen({ 'nebelakten-slot': null });
  assert.deepEqual(fs.readdirSync(opts.ordner), ['nebelakten-save.json']);
  // Kaputte Datei wird übersprungen, nicht übernommen
  fs.writeFileSync(path.join(opts.ordner, 'nebelakten-save-2.json'), '{kaputt');
  assert.deepEqual(erstellen(opts).start({ 'nebelakten-save': a }), {});
  // Konflikt: Verliererkopie liegt außerhalb des Cloud-Ordners
  fs.writeFileSync(path.join(opts.ordner, 'nebelakten-save.json'), JSON.stringify({ schluessel: 'nebelakten-save', zeit: 1, wert: stand(5000) }));
  fs.rmSync(opts.standDatei);
  assert.deepEqual(erstellen(opts).start({ 'nebelakten-save': a }), { 'nebelakten-save': stand(5000) });
  assert.equal(fs.readdirSync(opts.konfliktOrdner).length, 1);
});
