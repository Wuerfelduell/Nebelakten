// Spiegel für Steam Auto-Cloud: ausgewählte localStorage-Einträge zusätzlich als JSON-Dateien in
// %APPDATA%\Nebelakten\spielstaende\<Schlüssel>.json. localStorage bleibt die Wahrheit für das laufende Spiel, das
// Format der Werte ändert sich nicht (jede Datei trägt den Wert als unveränderten Text).
//
// Beim Start gleicht abgleichen() Dateien und localStorage ab. Ein dritter Stand, spiegel-stand.json (außerhalb des
// Cloud-Ordners), merkt sich je Schlüssel den Hash des zuletzt gespiegelten Werts. Damit lässt sich ohne Uhrvergleich
// sagen, welche Seite sich seitdem geändert hat:
// - nur die Datei (Steam hat einen neueren Stand von einem anderen PC geholt) -> Datei ins localStorage
// - nur localStorage (Absturz vor dem letzten Spiegeln)                        -> localStorage in die Datei
// - beide (oder noch nie gespiegelt)                                           -> neuerer savedAt gewinnt, sonst lokal;
//   der Verlierer landet als Kopie in spiegel-konflikte\ (nie still weg)
// Lokale Werte werden beim Start nie gelöscht.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

// Nur Spielstände, Profile und Einstellungen; keine Konto-Bindungen, Playtest-Notizen, Fehlerprotokolle oder Caches.
const SPIEGEL_MUSTER = /^(?:nebelakten-save(?:-[23])?(?:-sicherung|-bild)?|nebelakten-auto-[1-9]|nebelakten-slot|nebelakten_erfolge_v1|nebelakten_galerie_v1|nebelakten-einstieg(?:-letzt)?|nebelakten-tasten|nebelakten-gamepad|nebelakten_audio|nebelakten-lang|nebelakten-wetterfx|nebelakten-licht|nebelakten-kampfprotokoll|nebelakten-invsort)$/;

const hash = (wert) => createHash('sha256').update(String(wert)).digest('hex').slice(0, 32);
const gespiegelt = (k) => typeof k === 'string' && SPIEGEL_MUSTER.test(k);

function schreibeAtomar(datei, inhalt) {
  fs.writeFileSync(`${datei}.tmp`, inhalt);
  fs.renameSync(`${datei}.tmp`, datei);
}

function leseJson(datei, ersatz) {
  try { return JSON.parse(fs.readFileSync(datei, 'utf8')); } catch { return ersatz; }
}

/** savedAt eines Spielstands (Millisekunden) oder null. */
function zeitstempel(wert) {
  try {
    const d = JSON.parse(wert);
    return d && Number.isFinite(d.savedAt) ? d.savedAt : null;
  } catch { return null; }
}

/**
 * Reine Entscheidung (ohne Dateizugriff). lokal/dateien: { schluessel: text }, stand: { schluessel: hash }.
 * Ergebnis: setzen (ins localStorage), schreiben (in Dateien), loeschen (Dateien), konflikte (Verlierer-Kopien), stand.
 */
function abgleichen({ lokal = {}, dateien = {}, stand = {} }) {
  const out = { setzen: {}, schreiben: {}, loeschen: [], konflikte: [], stand: {} };
  const schluessel = new Set([...Object.keys(lokal), ...Object.keys(dateien)].filter(gespiegelt));
  for (const k of schluessel) {
    const L = typeof lokal[k] === 'string' ? lokal[k] : null;
    const F = typeof dateien[k] === 'string' ? dateien[k] : null;
    const M = typeof stand[k] === 'string' ? stand[k] : null;
    if (L === null && F === null) continue;
    if (L === null) {
      // Zuletzt genau diesen Stand gespiegelt und lokal seitdem gelöscht (Absturz vor dem Spiegeln): Datei nachziehen.
      if (M !== null && M === hash(F)) { out.loeschen.push(k); continue; }
      out.setzen[k] = F; out.stand[k] = hash(F); continue;
    }
    if (F === null || L === F) {
      if (F === null) out.schreiben[k] = L;
      out.stand[k] = hash(L); continue;
    }
    const lokalNeu = M === null || hash(L) !== M;
    const dateiNeu = M === null || hash(F) !== M;
    let dateiGewinnt;
    if (!lokalNeu && dateiNeu) dateiGewinnt = true;
    else if (lokalNeu && !dateiNeu) dateiGewinnt = false;
    else {
      const tl = zeitstempel(L), tf = zeitstempel(F);
      dateiGewinnt = tl !== null && tf !== null && tf > tl;
      out.konflikte.push({ schluessel: k, wert: dateiGewinnt ? L : F, herkunft: dateiGewinnt ? 'lokal' : 'datei' });
    }
    if (dateiGewinnt) { out.setzen[k] = F; out.stand[k] = hash(F); }
    else { out.schreiben[k] = L; out.stand[k] = hash(L); }
  }
  return out;
}

/** Spiegel auf der Platte: ordner = Cloud-Ordner, standDatei/konfliktOrdner liegen bewusst außerhalb. */
function erstellen({ ordner, standDatei, konfliktOrdner, warn = console.warn }) {
  let stand = leseJson(standDatei, {});
  if (!stand || typeof stand !== 'object' || Array.isArray(stand)) stand = {};
  const datei = (k) => path.join(ordner, `${k}.json`);
  const sichern = () => { try { schreibeAtomar(standDatei, JSON.stringify(stand)); } catch (e) { warn(`Spiegelstand nicht gespeichert: ${e.message}`); } };

  function dateienLesen() {
    const out = {};
    let namen = [];
    try { namen = fs.readdirSync(ordner); } catch { return out; }
    for (const name of namen) {
      if (!name.endsWith('.json')) continue;
      const k = name.slice(0, -5);
      if (!gespiegelt(k)) continue;
      const d = leseJson(path.join(ordner, name), null);
      if (d && d.schluessel === k && typeof d.wert === 'string') out[k] = d.wert;
      else warn(`Spiegeldatei unlesbar, übersprungen: ${name}`);
    }
    return out;
  }

  function schreiben(k, wert) {
    if (!gespiegelt(k)) return;
    try {
      if (wert === null) { fs.rmSync(datei(k), { force: true }); delete stand[k]; return; }
      if (typeof wert !== 'string') return;
      schreibeAtomar(datei(k), JSON.stringify({ schluessel: k, zeit: Date.now(), wert }));
      stand[k] = hash(wert);
    } catch (e) { warn(`Spiegeldatei ${k} nicht geschrieben: ${e.message}`); }
  }

  return {
    /** Beim Start: lokal = gespiegelte localStorage-Einträge. Gibt zurück, was ins localStorage gehört. */
    start(lokal) {
      try { fs.mkdirSync(ordner, { recursive: true }); } catch (e) { warn(`Spiegelordner fehlt: ${e.message}`); return {}; }
      const r = abgleichen({ lokal: lokal ?? {}, dateien: dateienLesen(), stand });
      if (r.konflikte.length) {
        try {
          fs.mkdirSync(konfliktOrdner, { recursive: true });
          const t = new Date().toISOString().replace(/[:.]/g, '-');
          for (const c of r.konflikte) schreibeAtomar(path.join(konfliktOrdner, `${c.schluessel}-${c.herkunft}-${t}.json`), JSON.stringify(c));
        } catch (e) { warn(`Konfliktkopie nicht gespeichert: ${e.message}`); }
      }
      for (const [k, v] of Object.entries(r.schreiben)) schreiben(k, v);
      for (const k of r.loeschen) schreiben(k, null);
      stand = { ...r.stand };
      sichern();
      return r.setzen;
    },
    /** Laufend: { schluessel: text | null } aus dem Spiel übernehmen. */
    aenderungen(diff) {
      if (!diff || typeof diff !== 'object') return;
      let n = 0;
      for (const [k, v] of Object.entries(diff)) if (gespiegelt(k) && (v === null || typeof v === 'string')) { schreiben(k, v); n++; }
      if (n) sichern();
    },
  };
}

module.exports = { SPIEGEL_MUSTER, abgleichen, erstellen, hash };
