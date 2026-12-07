/**
 * Spielstände im localStorage: drei Plätze, je eine Sicherungskopie, Export/Import als Datei.
 *
 * Platz 1 nutzt den alten Schlüssel `nebelakten-save`, Platz 2/3 `nebelakten-save-2/-3`. Die Sicherung liegt unter
 * `<Schlüssel>-sicherung`. Sie entsteht, bevor ein Stand aus einer älteren Spielversion (rev < SAVE_REV) zum ersten
 * Mal geladen wird, wenn das Laden scheitert, beim Import über einen belegten Platz und beim Wiederherstellen
 * (dann tauschen Stand und Sicherung die Plätze, so lässt sich auch das Wiederherstellen rückgängig machen).
 *
 * Vorschaubild: `<Schlüssel>-bild` hält ein kleines JPEG (Daten-URL, höchstens THUMB_MAX Zeichen) vom letzten
 * Speicherort. Es liegt bewusst neben dem Stand und nicht darin, damit Export-Datei und Cloud-Abgleich schlank bleiben;
 * dort fehlt das Bild, die Karte zeigt dann das Kapitelbild der Stadt. Wechselt der Stand ohne neues Bild
 * (Wiederherstellen, Import, Download aus der Cloud, Löschen), fällt das Bild weg.
 *
 * Autospeicher-Ring (29.11.): An wichtigen Stellen (vor Bossen und Ritualen, nach schweren Kämpfen, Fallabschluss,
 * Aufstieg, sonst höchstens alle paar Minuten beim Ortswechsel) legt das Spiel zusätzlich einen Schnappschuss in einen von
 * AUTO_RING rotierenden Autospeicherplätzen `nebelakten-auto-1..3` (für alle Plätze gemeinsam, der älteste wird
 * überschrieben). Sie überleben Löschen und „Neu“ eines Platzes, zählen nicht zu Export und Cloud und lassen sich unter
 * Spielstände → Sicherungen zurückholen (der bisherige Stand des Platzes wird dabei zur Sicherung).
 *
 * Schutz vor kaputtem Schreiben: Jeder Stand wird vor dem Schreiben einmal zurückgelesen (JSON gültig, Version bekannt)
 * und nach dem Schreiben verglichen. localStorage schreibt einen Schlüssel ganz oder gar nicht; ist der Speicher voll,
 * (nur bei QuotaExceeded) werden erst die Autospeicherplätze (älteste zuerst) und fremde Vorschaubilder geräumt und nochmal versucht. Ist der
 * Hauptstand trotzdem einmal unlesbar, lädt `readSafe` den neuesten Autospeicher desselben Platzes oder die Sicherung.
 *
 * Fehler des Speichers (privates Fenster, voll) werden nicht geworfen; write() meldet sie mit false. `storage` ist für
 * Tests austauschbar.
 */

export const SAVE_VERSIONS = [2, 3, 4];

/**
 * Datei-Export/-Import der Spielplätze (Hauptmenü → Spielstände, Knöpfe „Export“/„Import“).
 * Am 01.12.2026 entfernt (#869, Stände ließen sich umschreiben), am 07.12. auf Sebs Wunsch für die Testphase wieder an.
 * VOR DEM EARLY-ACCESS-LAUNCH WIEDER AUF false STELLEN (Seb 07.12.: „vor EA wieder raus“, Checkliste docs/FEATURES.md).
 * false blendet beide Knöpfe aus (main.js reicht dann keine Export-/Import-Funktion an die Ui), die Logik hier bleibt für Tests.
 */
export const SPIELSTAND_DATEI_AN = true;

/** Albtraum-Stände: kein Export, kein Import, sonst wäre die Löschung nach einer Niederlage (#129) per Datei umgehbar. */
export const ALBTRAUM_DATEI = 'Albtraum-Spielstände lassen sich nicht als Datei sichern oder laden, sonst wäre eine Niederlage nicht endgültig.';
const albtraumStand = (d) => d?.schwierigkeit === 'albtraum' || (Array.isArray(d?.flags) && d.flags.includes('albtraum_fest'));

const EXPORT_TAG = 'nebelakten-spielstand';
// Weit über den vorhandenen Exporten. Die UI prüft die Dateigröße vor dem Einlesen.
export const IMPORT_MAX = 32 * 1024 * 1024;
export const IMPORT_ZU_GROSS = 'Die Datei ist zu groß. Ein Spielstand darf höchstens 32 MiB haben.';

function lesbaresJson(wert, tiefe = 0) {
  if (typeof wert === 'number') return Number.isFinite(wert);
  if (!wert || typeof wert !== 'object') return true;
  if (tiefe > 64) return false; // auch unbekannte Zusatzfelder müssen wieder exportierbar sein
  if (Array.isArray(wert)) return wert.every((v) => lesbaresJson(v, tiefe + 1));
  return Object.keys(wert).every((k) => k !== 'prototype' && !Object.hasOwn(Object.prototype, k) && lesbaresJson(wert[k], tiefe + 1));
}

// Diese Felder verwenden Titel, Sicherungen und Cloud bereits vor GameState.load().
function lesbarerKopf(d) {
  const pfad = (p) => p == null || (typeof p === 'object' && typeof p.id === 'string' && Number.isInteger(p.seq));
  return !!d && SAVE_VERSIONS.includes(d.v) && (d.rev == null || (Number.isSafeInteger(d.rev) && d.rev >= 0))
    && (d.map == null || typeof d.map === 'string') && (d.playTime == null || Number.isFinite(d.playTime))
    && (d.savedAt == null || (Number.isFinite(d.savedAt) && Number.isFinite(new Date(d.savedAt).getTime()))) && (d.schwierigkeit == null || typeof d.schwierigkeit === 'string')
    && pfad(d.pathway) && pfad(d.p2?.pathway)
    && (d.playerNames == null || (Array.isArray(d.playerNames) && d.playerNames.every((n) => typeof n === 'string')));
}
/** Obergrenze für ein Vorschaubild (Zeichen der Daten-URL, ~24 KB); 160×90 JPEG liegt meist bei 5–10 KB. */
export const THUMB_MAX = 24000;
/** Anzahl rotierender Autospeicherplätze (gemeinsam für alle drei Plätze). */
export const AUTO_RING = 3;
const autoKey = (i) => `nebelakten-auto-${i}`;

/** null = Kampf läuft: Hauptstand und Autospeicher bleiben auf dem Stand vor dem Kampf. */
export function speichereWeltstand(saves, slot, state, scenes) {
  if (['combat', 'combat2'].some((key) => scenes.isActive(key) || scenes.isPaused(key))) return null;
  const scene = scenes.getScene('world');
  const pos = scene?.player && (!scene.leaving || scene.mapDef?.id === state.map) ? scene.playerPosition() : null;
  const w2 = scenes.getScene('world2');
  // Während withPlayer(2) hält state.p2 die Werte von Spieler 1.
  if (state.splitOn && state.p2 && state.acting !== 2 && w2?.player && w2.sys.isActive() && !w2.leaving) state.p2.position = w2.playerPosition();
  return saves.write(slot, state.serialize(pos));
}

/** Grundgerüst eines Spielstands, das jede Version seit v2 hat (für den Datei-Import). */
export function vollstaendig(d) {
  return !!d && typeof d.map === 'string' && Array.isArray(d.flags) && Array.isArray(d.clues) && Array.isArray(d.conclusions)
    && !!d.quests && typeof d.quests === 'object' && !Array.isArray(d.quests);
}

/** Bereits dekodierte Cloud-Daten müssen dasselbe Grundgerüst wie ein Dateiimport besitzen. */
export function gueltigerCloudStand(stand) {
  return lesbarerKopf(stand) && vollstaendig(stand) && lesbaresJson(stand);
}

export function createSaves(storage, { rev = 0 } = {}) {
  const key = (n) => (n === 1 ? 'nebelakten-save' : `nebelakten-save-${n}`);
  const backupKey = (n) => `${key(n)}-sicherung`;
  const thumbKey = (n) => `${key(n)}-bild`;
  const get = (k) => { try { return storage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { storage.setItem(k, v); return true; } catch { return false; } };
  const del = (k) => { try { storage.removeItem(k); } catch { /* egal */ } };
  const parse = (raw) => {
    if (typeof raw !== 'string' || raw.length > IMPORT_MAX) return null;
    try { const d = JSON.parse(raw); return lesbaresJson(d) ? d : null; } catch { return null; }
  };
  const valid = (d) => (lesbarerKopf(d) ? d : null);
  const saveText = (data, keepTime) => {
    if (!valid(data)) return null;
    try { return JSON.stringify(keepTime ? data : { ...data, savedAt: Date.now() }); } catch { return null; }
  };
  /** Autospeicher i als { i, platz, grund, at, stand } oder null. */
  const auto = (i) => {
    const a = parse(get(autoKey(i)));
    return a && typeof a === 'object' && [1, 2, 3].includes(a.platz) && valid(a.stand) ? { i, platz: a.platz, grund: typeof a.grund === 'string' ? a.grund : '', at: Number.isFinite(a.at) ? a.at : 0, folge: Number.isFinite(a.folge) ? a.folge : 0, stand: a.stand } : null;
  };
  const autos = () => {
    const out = [];
    for (let i = 1; i <= AUTO_RING; i++) { const a = auto(i); if (a) out.push(a); }
    return out.sort((a, b) => b.at - a.at || b.folge - a.folge);
  };
  /** Speicher voll: Platz schaffen. Erst Autospeicher (älteste zuerst), dann fremde Vorschaubilder, zuletzt den neuesten Autospeicher des Platzes `keep`. */
  const freeSpace = (keep) => {
    const list = autos().reverse(); // älteste zuerst
    const newestKeep = list.filter((a) => a.platz === keep).pop();
    return [
      ...list.filter((a) => a !== newestKeep).map((a) => () => del(autoKey(a.i))),
      ...[1, 2, 3].filter((n) => n !== keep).map((n) => () => del(thumbKey(n))),
      ...(newestKeep ? [() => del(autoKey(newestKeep.i))] : []),
    ];
  };
  /**
   * Text sicher ablegen: vorher prüfen, ob er sich wieder lesen lässt, nachher vergleichen. Bei vollem Speicher Platz
   * schaffen (freeSpace) und erneut versuchen. Liefert true nur, wenn danach genau dieser Text im Speicher steht.
   */
  const safeSet = (k, text, keep, makeSpace) => {
    const back = parse(text);
    if (!back || typeof back !== 'object') return false;
    let quota = false;
    const ok = () => {
      try { storage.setItem(k, text); } catch (e) { quota = /quota/i.test(`${e?.name} ${e?.message}`); return false; }
      return get(k) === text;
    };
    if (ok()) return true;
    if (!quota || !makeSpace) return false; // gesperrt oder anderer Fehler: nichts räumen, die Autospeicher bleiben
    for (const step of freeSpace(keep)) { step(); if (ok()) return true; }
    return false;
  };

  const api = {
    key,
    backupKey,
    thumbKey,
    /** Vorschaubild des Platzes als Daten-URL oder null (nur wenn ein gültiger Stand dazu existiert). */
    thumb(n) {
      const t = get(thumbKey(n));
      return t && t.startsWith('data:image/') && t.length <= THUMB_MAX && valid(parse(get(key(n)))) ? t : null;
    },
    /** Vorschaubild ablegen; zu große oder fremde Daten werden abgelehnt (der Spielstand selbst hat Vorrang). */
    writeThumb(n, url) {
      if (typeof url !== 'string' || !url.startsWith('data:image/') || url.length > THUMB_MAX) return false;
      return set(thumbKey(n), url);
    },
    clearThumb: (n) => del(thumbKey(n)),
    raw: (n) => get(key(n)),
    read: (n) => valid(parse(get(key(n)))),
    valid: (n) => valid(parse(get(key(n)))),
    /**
     * Schreiben stempelt savedAt (Millisekunden) für den Cloud-Abgleich; keepTime behält den Stempel (Download aus der
     * Cloud). Unbekannte Daten werden nie geschrieben (der alte Stand bleibt). true nur, wenn der Stand sicher steht.
     */
    write(n, data, { keepTime = false } = {}) {
      const text = saveText(data, keepTime);
      return text !== null && safeSet(key(n), text, n, true);
    },
    /** Hauptstand des Platzes, sonst (unlesbar oder fehlt) der neueste Autospeicher dieses Platzes, sonst die Sicherung. */
    readSafe(n) {
      const d = valid(parse(get(key(n))));
      if (d) return { stand: d, from: 'save' };
      const a = autos().find((x) => x.platz === n);
      if (a) return { stand: a.stand, from: 'auto', at: a.at };
      const b = valid(parse(get(backupKey(n))));
      return b ? { stand: b, from: 'backup' } : null;
    },
    /** Ist der Hauptstand vorhanden, aber unlesbar (z. B. abgeschnitten)? */
    damaged: (n) => { const r = get(key(n)); return !!r && !valid(parse(r)); },
    autoKey,
    autos,
    /**
     * Schnappschuss in den Ring: ein leerer Autospeicherplatz, sonst der älteste. grund ist ein kurzer Text
     * („Vor dem Kampf“). Scheitert das (Speicher voll), bleibt der Ring wie er war; der Hauptstand hat Vorrang.
     */
    writeAuto(n, data, grund = '', at = Date.now()) {
      if (!valid(data)) return false;
      const list = autos();
      const i = [1, 2, 3].find(j => !list.some(a => a.i === j)) ?? list.at(-1).i;
      const previous = list.find(a => a.at === at);
      let text;
      try { text = JSON.stringify({ platz: n, grund, at, ...(previous ? { folge: previous.folge + 1 } : {}), stand: data }); } catch { return false; }
      return set(autoKey(i), text) && get(autoKey(i)) === text;
    },
    /** Belegten Platz nur ersetzen, wenn auch seine Sicherung Platz hat. */
    replace(n, data, { keepTime = false, swap = false } = {}) {
      const text = saveText(data, keepTime);
      if (text === null) return false;
      const current = get(key(n));
      if (valid(parse(current))) {
        // Den schrumpfenden Schlüssel zuerst schreiben: ein Tausch kann in einen fast vollen Speicher passen.
        const main = { k: key(n), old: current, next: text };
        const backup = { k: backupKey(n), old: get(backupKey(n)), next: current };
        const [first, second] = text.length < current.length ? [main, backup] : [backup, main];
        if (!safeSet(first.k, first.next, n, false)) return false;
        if (!safeSet(second.k, second.next, n, false)) {
          if (first.old === null) del(first.k);
          else set(first.k, first.old);
          return false;
        }
      } else {
        if (!safeSet(key(n), text, n, false)) return false;
        if (swap) del(backupKey(n));
      }
      del(thumbKey(n));
      return true;
    },
    /** Autospeicher i in seinen Platz zurückholen. Der bisherige Stand des Platzes wird zur Sicherung. */
    restoreAuto(i) {
      const a = auto(i);
      if (!a) return false;
      return api.replace(a.platz, a.stand) ? a.platz : false;
    },
    clear: (n) => { del(key(n)); del(backupKey(n)); del(thumbKey(n)); },
    /** Albtraum-Tod: auch die Autospeicherstände dieses Platzes entfernen (die anderer Plätze bleiben). Anzahl gelöschter. */
    clearAutos(n) {
      const weg = autos().filter((a) => a.platz === n);
      for (const a of weg) del(autoKey(a.i));
      return weg.length;
    },
    backupRaw: (n) => get(backupKey(n)),
    /** Sicherung als Spielstand-Objekt (nur wenn gültig), sonst null. */
    backup: (n) => valid(parse(get(backupKey(n)))),
    /**
     * Rohstand als Sicherung ablegen. Eine vorhandene Sicherung, die aus einer gleichen oder neueren Spielversion
     * stammt, bleibt stehen (sonst überschriebe das Laden eines gerade wiederhergestellten alten Stands den Tausch).
     */
    saveBackup(n, raw, { force = false } = {}) {
      if (!raw) return false;
      if (!force) {
        const old = valid(parse(get(backupKey(n))));
        const neu = valid(parse(raw));
        if (old && (old.rev ?? 0) >= (neu?.rev ?? 0)) return false;
      }
      return set(backupKey(n), raw);
    },
    /**
     * Ein Stand ließ sich nicht laden (der Ladecode warf): Rohtext aufheben, bevor ein neues Spiel den Platz überschreibt.
     * Liegt schon eine gute, andere Sicherung (z. B. der Stand vor einem Import), bleibt sie stehen und der Rohtext geht in
     * den Autospeicher-Ring; sonst wird er die Sicherung. Gibt 'backup', 'auto' oder false zurück.
     */
    keepFailed(n, raw) {
      if (!raw) return false;
      const old = get(backupKey(n));
      if (old && old !== raw && valid(parse(old))) {
        const d = valid(parse(raw));
        return d && api.writeAuto(n, d, 'Ließ sich nicht laden') ? 'auto' : false;
      }
      return set(backupKey(n), raw) ? 'backup' : false;
    },
    /** Sicherung zurückholen: Sicherung wird Spielstand, der bisherige Stand (falls vorhanden) wird die Sicherung. */
    restore(n) {
      const backup = api.backup(n);
      return !!backup && api.replace(n, backup, { swap: true });
    },
    /** Platz n als Text für eine Datei (mit Kennung, damit der Import fremde Dateien erkennt). Albtraum-Stände: null. */
    exportText(n) {
      const d = valid(parse(get(key(n))));
      if (!d || albtraumStand(d)) return null;
      return JSON.stringify({ art: EXPORT_TAG, platz: n, exportiert: new Date().toISOString(), stand: d });
    },
    /** Dateiinhalt prüfen: liefert den Spielstand oder einen Fehlertext. */
    parseImport(text) {
      if (typeof text === 'string' && text.length > IMPORT_MAX) return { error: IMPORT_ZU_GROSS };
      const d = parse(text);
      if (!d || typeof d !== 'object') return { error: 'Die Datei ist kein Spielstand.' };
      const stand = d.art === EXPORT_TAG ? d.stand : d; // auch rohe Stände (Inhalt des localStorage) gehen
      if (!valid(stand)) return { error: 'Die Datei ist kein Spielstand.' };
      // Grundgerüst muss stimmen (Ort, Merkzettel, Hinweise, Aufträge), sonst ist die Datei beschädigt oder fremd
      if (!vollstaendig(stand)) return { error: 'Die Datei ist beschädigt: Dem Spielstand fehlen Teile.' };
      if (albtraumStand(stand)) return { error: ALBTRAUM_DATEI };
      if ((stand.rev ?? 0) > rev) return { error: 'Der Spielstand stammt aus einer neueren Spielversion. Lade die Seite neu und versuche es nochmal.' };
      return { stand };
    },
    /** Datei in Platz n übernehmen. Ein belegter Platz wird vorher zur Sicherung. */
    importText(n, text) {
      const r = api.parseImport(text);
      if (r.error) return r;
      if (!api.replace(n, r.stand)) return { error: 'Kein Platz im Browser-Speicher.' };
      return { ok: true, stand: r.stand };
    },
  };
  return api;
}

/** Dateiname für den Export: nebelakten-platz-2-2026-11-29.json */
/** Lässt sich Platz-Stand d als Datei exportieren? (Albtraum nicht) */
export const exportierbar = (d) => !!d && !albtraumStand(d);

export function exportFileName(n, date = new Date()) {
  return `nebelakten-platz-${n}-${date.toISOString().slice(0, 10)}.json`;
}
