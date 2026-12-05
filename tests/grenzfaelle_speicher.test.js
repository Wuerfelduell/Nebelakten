import test from 'node:test';
import assert from 'node:assert/strict';
import { createSaves } from '../src/core/Spielstaende.js';
import { runSync } from '../src/core/CloudSync.js';

const stand = (map, savedAt = 1000) => ({ v: 4, rev: 1, savedAt, map, flags: [], clues: [], conclusions: [], quests: {} });
function fixture(max = Infinity) {
  const values = new Map();
  const saves = createSaves({
    getItem: k => values.get(k) ?? null,
    setItem(k, v) {
      const size = [...values.values()].reduce((sum, s) => sum + s.length, 0);
      if (size - (values.get(k)?.length ?? 0) + v.length > max) throw new DOMException('voll', 'QuotaExceededError');
      values.set(k, v);
    },
    removeItem: k => values.delete(k),
  }, { rev: 1 });
  return { saves, values, limit: size => { max = size; } };
}
for (const op of ['importText', 'restore', 'restoreAuto', 'download']) {
  test('Zu wenig Platz für die Sicherung erhält den Hauptstand bei ' + op, async () => {
    const { saves, values, limit } = fixture();
    const old = stand('revier');
    old.pad = 'x'.repeat(650);
    assert.ok(saves.write(1, old, { keepTime: true }));
    assert.ok(saves.writeAuto(1, stand('ebba'), 'Ziel', 1));
    assert.ok(saves.saveBackup(1, JSON.stringify(stand('alt'))));
    const before = new Map(values);
    // Endzustand passt auch nach Verkleinerung des Hauptstands nicht (neuer Stempel bzw. längerer Kartenname).
    limit([...values.values()].reduce((sum, raw) => sum + raw.length, 0));
    let ok;
    if (op === 'download') {
      const [result] = await sync(saves, async () => stand('ebba', 5000));
      ok = result.ok;
    } else if (op === 'importText') ok = saves.importText(1, JSON.stringify(stand('ebba'))).ok;
    else ok = saves[op](1);
    assert.ok(!ok, 'muss den Platzmangel melden');
    assert.deepEqual(values, before);
  });
}

function sync(saves, download, cloudTime = 5000) {
  return runSync([1], [{ slot: 1, save_rev: 1, client_saved_at: new Date(cloudTime).toISOString() }], {
    local: n => saves.valid(n), localRaw: n => saves.raw(n), download,
    backupLocal: (n, raw) => saves.saveBackup(n, raw, { force: true }),
    writeLocal: (n, d) => saves.write(n, d, { keepTime: true }),
  }, { rev: 1 });
}

test('Verspäteter Cloud-Download nach lokaler Speicherung', async () => {
  const { saves } = fixture();
  saves.write(1, stand('revier'), { keepTime: true });
  let release;
  const result = sync(saves, () => new Promise(resolve => { release = resolve; }));
  saves.write(1, stand('docks', 9000), { keepTime: true });
  release(stand('ebba', 5000));
  await result;
  assert.equal(saves.valid(1).map, 'docks');
  assert.equal(saves.backup(1), null);
});

test('Revision des tatsächlichen Downloads wird nach der Platzübersicht erneut geprüft', async () => {
  const { saves } = fixture();
  const [result] = await sync(saves, async () => ({ ...stand('neu', 7000), rev: 2 }));
  assert.equal(saves.raw(1), null);
  assert.equal(result.act, 'newer-version');
});

test('Vier Autospeicher im selben Millisekundentakt: jüngster Rückfall und ältester Ersatz', () => {
  const { saves } = fixture();
  for (const map of ['revier', 'ebba', 'docks', 'ashgrove']) saves.writeAuto(1, stand(map), '', 9000);
  assert.deepEqual(saves.autos().map(a => a.stand.map), ['ashgrove', 'docks', 'ebba']);
  assert.equal(saves.readSafe(1).stand.map, 'ashgrove');
  saves.writeAuto(1, stand('tavern'), '', 9000);
  assert.deepEqual(saves.autos().map(a => a.stand.map), ['tavern', 'ashgrove', 'docks']);
});

test('Gesperrter localStorage-Getter: Playtest-Modus und Notizen bleiben bedienbar', async () => {
  const { ptmAn, ptmAusUrl } = await import('../src/core/PlaytestModus.js');
  const { ptLaden, ptSpeichern } = await import('../src/core/Playtest.js');
  const old = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  try {
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new DOMException('gesperrt', 'SecurityError'); } });
    assert.equal(ptmAn(), false);
    assert.doesNotThrow(() => ptmAusUrl('?playtest=1'));
    assert.deepEqual(ptLaden(), []);
    assert.equal(ptSpeichern([]), false);
  } finally {
    if (old) Object.defineProperty(globalThis, 'localStorage', old);
    else delete globalThis.localStorage;
  }
});

test('Zu großer Import: Auch nach zunächst erfolgreicher Sicherung bleiben alle drei Daten unverändert', () => {
  const { saves, values } = fixture(1300);
  assert.ok(saves.write(1, stand('revier')));
  assert.ok(saves.saveBackup(1, JSON.stringify(stand('alt'))));
  assert.ok(saves.writeAuto(1, stand('docks')));
  const before = new Map(values);
  assert.ok(saves.importText(1, JSON.stringify({ ...stand('ebba'), pad: 'x'.repeat(1400) })).error);
  assert.deepEqual(values, before);
});

test('Cloud-Platzübersicht kündigt neueren Stand an, tatsächlich kommt ein älterer Stand an', async () => {
  const { saves } = fixture();
  saves.write(1, stand('docks', 5000), { keepTime: true });
  const [result] = await sync(saves, async () => stand('ebba', 1000), 9000);
  assert.equal(saves.valid(1).map, 'docks');
  assert.equal(result.ok, false);
});

test('Kleiner Ersatz schafft genug Platz für die Sicherung des großen Hauptstands', () => {
  const { saves, values, limit } = fixture();
  saves.write(1, { ...stand('revier'), pad: 'x'.repeat(650) });
  saves.saveBackup(1, JSON.stringify(stand('alt')));
  const original = saves.raw(1);
  limit([...values.values()].reduce((sum, raw) => sum + raw.length, 0) + 32);
  assert.ok(saves.importText(1, JSON.stringify(stand('ebba'))).ok);
  assert.equal(saves.backupRaw(1), original);
  assert.equal(saves.valid(1).map, 'ebba');
});
