// Gemeinsamer Spielstart für Traileraufnahmen und Steam-Screenshots (tools/steam/screenshots.mjs).
import { tonVorbereiten } from './ton.mjs';

export function beobachte(page, origin, fehler) {
  page.on('pageerror', e => fehler('Seitenfehler: ' + e.message));
  page.on('console', m => {
    if (m.type() !== 'error') return;
    const url = m.location().url;
    if (url && !url.startsWith(origin + '/')) return;
    if (!/ERR_CACHE_MISS|ERR_ABORTED|net::ERR_FAILED.*sw\.js/.test(m.text())) fehler([m.text(), url].filter(Boolean).join(' · '));
  });
  page.on('response', r => {
    if (r.status() >= 400 && r.url().startsWith(origin + '/')) fehler('HTTP ' + r.status() + ' ' + r.url());
  });
}

export async function spielStarten(page, origin, sprache = 'de') {
  await page.addInitScript(tonVorbereiten);
  await page.addInitScript(() => localStorage.setItem('nebelakten-zugang', JSON.stringify({ tipps: 'aus', ruhe: 'voll' })));
  // Ohne gespeicherte Wahl startet ein gesteuerter Browser deutsch (core/I18n.js startSprache).
  await page.addInitScript(l => localStorage.setItem('nebelakten-lang', l), sprache);
  await page.goto(origin + '/?training=aus&einstieg=training', { waitUntil: 'commit', timeout: 120000 });
  await page.waitForFunction(() => window.__nebel?.ui.modal === 'title' && !window.__nebel.ui.booting, null, { timeout: 240000 });
  // Eine echte Eingabe schaltet Musik und Geräusche schon vor der ersten Einstellung frei.
  await page.keyboard.press('Shift');
  // Eine echte Eingabe startet den Musikleiter, auch bei einer einzeln gewählten Kampfszene.
  await page.keyboard.press('Shift');
  await page.locator('#ui [data-act="new"]').evaluate(knopf => knopf.click());
  // Der Titel zeigt bereits eine Welt mit Spieler. Erst ihr Neustart gehört zum neuen Spielstand.
  const weltBereit = await page.evaluateHandle(() => {
    const start = { fertig: false };
    window.__nebel.scene().events.once('create', () => { start.fertig = true; });
    return start;
  });
  await page.locator('#ui [data-act="grad_normal"]').evaluate(knopf => knopf.click());
  await page.waitForFunction(() => !document.querySelector('.ladebild'), null, { timeout: 120000 });
  await page.waitForFunction(w => w.fertig, weltBereit, { timeout: 120000 });
  await weltBereit.dispose();
  await page.waitForFunction(() => window.__nebel.scene()?.player && window.__nebel.state.flags.has('training_nach'));
  // Das Spiel lädt seine Kampfgrafik nach dem Titel im Hintergrund. Erst danach
  // ist auch für den ersten Schwenk die volle Renderzeit verfügbar.
  await page.evaluate(() => {
    const n = window.__nebel;
    if (n.nachladen().fertigMs == null) n.scene().kampfbilderAbwarten(() => {});
  });
  await page.waitForFunction(() => window.__nebel.nachladen().fertigMs != null && !window.__nebel.scene().kampfWartet,
    null, { polling: 500, timeout: 300000 });
  return page.evaluateHandle(() => window.__nebel);
}
