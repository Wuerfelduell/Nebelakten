import test from 'node:test';
import assert from 'node:assert/strict';
import { getEventListeners } from 'node:events';
import { MusicSynth } from '../src/core/MusicSynth.js';

function aufnahme(t) {
  const synth = new MusicSynth({ context: {
    currentTime: 0,
    createGain: () => ({
      connect() {}, disconnect() {},
      gain: { setValueAtTime() {}, cancelAndHoldAtTime() {}, linearRampToValueAtTime() {} },
    }),
  } });
  t.after(() => synth.zerstoere());
  const el = new EventTarget();
  let ablehnen;
  el.play = () => new Promise((_, reject) => { ablehnen = reject; });
  el.pause = () => ablehnen(new DOMException('pause()', 'AbortError'));
  synth.dateiEls = [{ el, source: { connect() {} } }];
  synth.tracks.set('ort_ashgrove', { datei: true, url: 'ort_ashgrove.mp3' });
  const warn = t.mock.method(console, 'warn', () => {});
  synth._startDatei('ort_ashgrove', 12, 0);
  return { synth, el, warn, ablehnen };
}

test('Ortswechsel während des Ladens: eigene Pause erzeugt keine Warnung und entfernt den alten Sprung', async t => {
  const { synth, el, warn } = aufnahme(t);
  assert.equal(getEventListeners(el, 'loadedmetadata').length, 1);
  synth.stopp({ blende: 0 });
  await Promise.resolve();
  assert.equal(warn.mock.callCount(), 0);
  assert.equal(getEventListeners(el, 'loadedmetadata').length, 0);
});

test('Externer Abbruch einer aktiven Aufnahme wird weiterhin gemeldet', async t => {
  const { warn, ablehnen } = aufnahme(t);
  ablehnen(new DOMException('extern', 'AbortError'));
  await Promise.resolve();
  assert.deepEqual(warn.mock.calls[0].arguments, ['Musikdatei', 'ort_ashgrove', 'extern']);
});

test('Dateifehler bleiben auch unmittelbar vor einem Wechsel sichtbar', async t => {
  const { synth, warn, ablehnen } = aufnahme(t);
  ablehnen(new DOMException('Format', 'NotSupportedError'));
  synth.stopp({ blende: 0 });
  await Promise.resolve();
  assert.deepEqual(warn.mock.calls[0].arguments, ['Musikdatei', 'ort_ashgrove', 'Format']);
});
