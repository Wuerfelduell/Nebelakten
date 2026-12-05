/**
 * Meldet den Service Worker an (nur im gebauten Spiel, nicht unter `vite`): spätere Besuche laden Bilder, Klänge und
 * Daten aus dem Speicher des Browsers (tools/sw/sw-vorlage.js, beim Bauen zu dist/sw.js). ?sw=aus meldet ihn ab.
 */
export function registerServiceWorker(wann = Promise.resolve()) {
  // Desktop liefert immer die mitgepackte Version; ein Service Worker könnte alte Dateien dazwischenlagern.
  if (globalThis.nebelDesktop) return;
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator) || !import.meta.env?.PROD) return;
  if (new URLSearchParams(location.search).get('sw') === 'aus') {
    const scope = new URL('./', location.href).href;
    return Promise.all([
      navigator.serviceWorker.getRegistration(scope).then(reg => reg?.scope === scope && reg.unregister()),
      globalThis.caches?.delete(`nebel-dateien:${scope}`),
      globalThis.caches?.delete(`nebel-meta:${scope}`),
    ]).catch(() => {});
  }
  // erst nach dem Start (wann): der erste Besuch soll nicht durch ihn laufen; was schon geladen ist, übernimmt er danach
  // update(): bei jedem Start nachsehen, ob es einen neuen Stand gibt (register allein prüft nicht immer)
  wann.then(() => navigator.serviceWorker.register('./sw.js')).then((reg) => reg.update()).catch((err) => console.warn('Service Worker nicht angemeldet:', err));
}

/**
 * Vor dem Spielstart: Passt der laufende Service Worker zum Stand dieser Seite (meta sw-version, beim Bauen gesetzt)?
 * Nach einem Update nicht: neuen holen und kurz (höchstens ms) warten, bis er übernimmt. Klappt das nicht rechtzeitig,
 * holt diese Seite ihre Dateien am Speicher vorbei frisch aus dem Netz. Erster Besuch / ohne Service Worker: sofort.
 */
export function swBereit(ms = 4000) {
  const sw = typeof navigator !== 'undefined' ? navigator.serviceWorker : null;
  const soll = typeof document !== 'undefined' ? document.querySelector('meta[name="sw-version"]')?.content : null;
  if (!sw?.controller || !soll || !import.meta.env?.PROD || new URLSearchParams(location.search).get('sw') === 'aus') return Promise.resolve();
  const frage = (ctrl) => new Promise((resolve) => {
    const ch = new MessageChannel();
    ch.port1.onmessage = (e) => resolve(e.data);
    try { ctrl.postMessage('version', [ch.port2]); } catch { resolve(null); }
    setTimeout(() => resolve(null), 600);
  });
  return frage(sw.controller).then((ist) => {
    if (ist === soll) return;
    return new Promise((resolve) => {
      const fertig = (ok) => { sw.removeEventListener('controllerchange', wechsel); clearTimeout(t); if (!ok) sw.controller?.postMessage('umgehen'); resolve(); };
      const wechsel = () => frage(sw.controller).then((v) => { if (v === soll) fertig(true); });
      const t = setTimeout(() => fertig(false), ms);
      sw.addEventListener('controllerchange', wechsel);
      sw.getRegistration().then((reg) => reg?.update()).catch(() => fertig(false));
    });
  }).catch(() => {});
}
