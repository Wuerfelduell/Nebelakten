import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wireChannel } from '../src/net/Datenkanal.js';
import { OnlineHost } from '../src/net/Online.js';
import { Ui } from '../src/ui/Ui.js';

function guestChannel(options = {}) {
  const dc = {};
  const received = [];
  // Ältere Gäste senden ohne Zähler (seq) und ohne Oberflächenstand (rev): Quelle 'altgast'.
  wireChannel(dc, m => received.push(m), { source: 'altgast', ...options });
  return { received, deliver: m => dc.onmessage({ data: JSON.stringify(m) }) };
}

test('Gastprotokoll akzeptiert bisherige Eingaben, keine Zustandsbefehle oder fremde Typen', () => {
  const { received, deliver } = guestChannel();
  const valid = [
    { t: 'k', code: 'KeyY', key: 'z', d: 1 }, { t: 'k', code: 'PadA', d: 0 },
    { t: 'k', code: 'Numpad1', key: 'End', d: true }, { t: 'k', code: 'Delete', key: 'Delete', d: 1 },
    { t: 'v', path: [1, 0], value: 'Kupfer' }, { t: 'c', path: [2] },
    { t: 'c', path: [2], fx: 0, fy: 1 }, { t: 'ping', ts: 2.5 }, { t: 'pong', ts: 4 },
    { t: 'hidden', v: false }, { t: 'bye' },
  ];
  for (const msg of valid) deliver(msg);
  for (const msg of [
    null, [], {}, { t: 'money', value: 10 }, { t: 'item' }, { t: 'seq' },
    { t: 'k', code: 'Unknown', d: 1 }, { t: 'k', code: 'KeyA', d: '1' },
    { t: 'k', code: 'KeyW', d: 1, key: 'Escape' },
    { t: 'v', path: [1], value: [] }, { t: 'v', path: [1], value: 'a'.repeat(4096) },
    { t: 'c', path: [1.5] }, { t: 'c', path: ['0'] }, { t: 'c', path: [1], fx: 2 },
    { t: 'c', path: Array(65).fill(0) }, { t: 'hidden', v: 'false' }, { t: 'ping', ts: -1 },
    { t: 'part', id: '1', n: 2, i: 0, s: 'x' },
  ]) deliver(msg);
  assert.deepEqual(received, valid);
});

test('Budget gilt pro Kanal, zählt auch ungültige Pakete und gibt gehaltene Tasten frei', () => {
  let time = 0;
  let released = 0;
  const { received, deliver } = guestChannel({ clock: () => time, releaseKeys: () => released++ });
  for (let i = 0; i < 120; i++) deliver(null);
  deliver({ t: 'k', code: 'ArrowUp', d: 1 });
  assert.deepEqual(received, []);
  assert.equal(released, 1);
  time += 1000;
  deliver({ t: 'k', code: 'ArrowUp', d: 0 });
  assert.equal(received.length, 1);
});

test('UI-Teile im bestehenden Format kommen geordnet wieder an und ein neuer Satz ersetzt den alten', () => {
  const received = [];
  const dc = { readyState: 'open', send: data => dc.onmessage({ data }) };
  const send = wireChannel(dc, m => received.push(m));
  const frame = msg => dc.send(JSON.stringify(msg));
  frame({ t: 'part', id: 'alt', i: 0, n: 2, s: 'unvollständig' });
  frame({ t: 'part', id: 'alt', i: 1, n: 800, s: 'weiter' });
  assert.deepEqual(received, []);
  const ui = { t: 'ui', cls: 'split', html: 'a'.repeat(130000), rev: 1, scope: '' };
  send(ui);
  assert.deepEqual(received, [{ ...ui, seq: 1 }]);
});

test('Persönliche Fenster übertragen keine Inhalte und erlauben keine Gasteingaben', t => {
  t.mock.method(globalThis, 'setTimeout', () => 0);
  const old = globalThis.MutationObserver;
  globalThis.MutationObserver = class { observe() {} disconnect() {} };
  t.after(() => { if (old) globalThis.MutationObserver = old; else delete globalThis.MutationObserver; });
  const root = { innerHTML: 'Inhalt des Fensters', className: '' };
  const ui = { root };
  const host = new OnlineHost({ ui });
  host.status = 'connected';
  let mirrored;
  host.send = m => { mirrored = m.html; return true; };
  for (const modal of ['pause', 'title', 'notiz', 'notizen', 'foto', 'testreise', 'testcode']) {
    ui.modal = modal;
    host.mirror();
    assert.equal(mirrored, '', modal);
    assert.equal(host.guestTarget([]), null);
    assert.doesNotThrow(() => host.guestKey('KeyA', true));
  }
  ui.modal = 'pause';
  ui.pauseGast = true;
  host.mirror();
  assert.equal(mirrored, root.innerHTML);
});

test('Klicks und Suchfelder bleiben in der zuständigen Hälfte, Menüeingaben im eigenen Kampfzug', () => {
  const p1 = { closest: () => null };
  const p2 = { closest: () => null };
  const ui = { root: { children: [p1, p2] }, halves: { 2: { modal: 'shop', layer: { contains: el => el === p2 } } } };
  const host = new OnlineHost({ ui });
  assert.equal(host.guestTarget([0]), null);
  assert.equal(host.guestTarget([1]), p2);
  assert.equal(Ui.p2Key({ fromGuest: true, code: 'KeyG', key: 'g' }), true);
  assert.equal(Ui.p2Key({ code: 'KeyG', key: 'g' }), false);

  ui.modal = 'combat';
  ui.layer = { contains: () => true };
  ui.combatScene = { phase: 'menu', combat: { duo: true, actor: 1 } };
  p2.closest = s => s === '.combat' ? p2 : null;
  let events = [];
  host.fire = step => events.push(step.code);
  // Tasten gelten nur für den aktuellen Oberflächenstand (scope); jedes Drücken endet mit Loslassen.
  assert.equal(host.guestTarget([1]), null);
  host.guestKey('ArrowUp', true, undefined, host.inputScope());
  host.guestKey('ArrowUp', false);
  assert.equal(events.length, 0);
  ui.combatScene.combat.actor = 2;
  assert.equal(host.guestTarget([1]), p2);
  host.guestKey('ArrowUp', true, undefined, host.inputScope());
  assert.deepEqual(events, ['ArrowUp', 'ArrowUp']);
});
