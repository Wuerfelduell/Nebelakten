/**
 * Cloud-Abgleich der drei Speicherplätze (reine Logik, ohne Netz; das Netz macht src/net/Cloud.js).
 *
 * Jeder lokale Stand trägt `savedAt` (Millisekunden, gesetzt beim Schreiben). In der Cloud liegt je Platz der Stand mit
 * `client_saved_at` (dieselbe Zeit). Regel: der neuere Stand gewinnt, der ältere bleibt als Sicherung erhalten.
 *  - nur hier → hochladen
 *  - nur in der Cloud → herunterladen
 *  - beide gleich alt → nichts
 *  - hier neuer → hochladen (die Cloud hebt ihren alten Stand selbst als Sicherung auf, Spalte prev_payload)
 *  - Cloud neuer → herunterladen, der lokale Stand wird vorher zur lokalen Sicherung (Spielstände → Sicherungen)
 * Stände aus einer neueren Spielversion (rev > SAVE_REV) werden weder heruntergeladen noch überschrieben (erst Seite neu laden).
 */

/** Zeitstempel eines lokalen Stands (alte Stände ohne savedAt zählen als uralt). */
export const localTime = (d) => (d && Number.isFinite(d.savedAt) ? d.savedAt : 0);
/** Zeitstempel einer Cloud-Zeile. */
export const cloudTime = (row) => (row?.client_saved_at ? Date.parse(row.client_saved_at) || 0 : 0);

/**
 * Plan für einen Platz. local: Spielstand-Objekt oder null; row: Cloud-Zeile (ohne payload) oder null.
 * Rückgabe: 'none' | 'upload' | 'download' | 'newer-version'.
 * Toleranz 1 s: Zeiten laufen über ISO-Text und können um Millisekunden abweichen.
 */
export function planSlot(local, row, { rev = 0 } = {}) {
  if (!local && !row) return 'none';
  if (local && !row) return 'upload';
  // Codex-Gesamtprüfung 12.12.: Ein Cloud-Stand aus einer neueren Spielversion wird nie überschrieben, auch wenn der
  // lokale Stand jünger ist (sonst ersetzte eine alte Fassung die Welt aus der neuen; die Cloud hebt nur einen Stand auf).
  if ((row.save_rev ?? 0) > rev) return 'newer-version';
  if (!local) return 'download';
  const tl = localTime(local);
  const tc = cloudTime(row);
  if (Math.abs(tl - tc) < 1000) return 'none';
  return tl > tc ? 'upload' : 'download';
}

/** Plan für alle Plätze: { [n]: Aktion }. locals: { [n]: Stand|null }, rows: Liste der Cloud-Zeilen. */
export function planAll(slots, locals, rows, opts) {
  const by = Object.fromEntries((rows ?? []).map((r) => [r.slot, r]));
  return Object.fromEntries(slots.map((n) => [n, planSlot(locals[n] ?? null, by[n] ?? null, opts)]));
}

/**
 * Abgleich ausführen. io: { local(n), localRaw(n), writeLocal(n, stand), backupLocal(n, raw), download(n), upload(n, stand) }.
 * Ohne getrenntes backupLocal sichert writeLocal den bisherigen Stand beim Ersetzen. Optional: allowed(n, local) → false
 * lässt den Platz aus (Ergebnis act 'fremd'), done(n, act) meldet einen abgeglichenen Platz.
 * Optional erstVerknuepft(n, local) → true: Dieses Gerät gleicht zum ersten Mal mit einem Konto ab und der lokale Stand
 * war noch nie mit einem Konto verknüpft (neue Steam-Fassung, neuer Browser). Liegt dann auch in der Cloud ein Stand,
 * gewinnt die Cloud unabhängig von der Uhrzeit (Ergebnis vorrang: true); der lokale Stand wird zur lokalen Sicherung.
 * Sonst würde ein eben begonnenes neues Spiel die mitgebrachte Welt nur in die Cloud-Sicherung schieben.
 * „Beide behalten“ (Codex-Gesamtprüfung 12.12. Nr. 8): Gewinnt die Cloud so beim ersten Abgleich, und ist ein Platz ganz frei
 * (weder hier noch in der Cloud ein Stand), landet die bisherige Welt dieses Geräts zusätzlich in diesem Platz (Ergebnis
 * behalten: Platz), statt nur unter den Sicherungen. Die Sicherung entsteht trotzdem. Der neue Platz gehört danach dem
 * Konto (done) und wird beim Abgleich hochgeladen.
 * Gibt eine Liste { n, act, ok } zurück. Fehler einzelner Plätze brechen den Rest nicht ab.
 */
export async function runSync(slots, rows, io, opts) {
  const bySlot = new Map((rows ?? []).map(row => [row.slot, row]));
  const out = [];
  const vergeben = new Set();
  /** Ganz freier Platz für „Beide behalten“: weder lokal noch in der Cloud ein Stand. */
  const freierPlatz = (n) => slots.find((m) => m !== n && !vergeben.has(m) && !bySlot.has(m) && !io.localRaw(m) && !io.local(m)) ?? null;
  for (const n of slots) {
    const local = io.local(n);
    // Platz mit lokaler Welt eines anderen Kontos (gemeinsamer Browser): nicht anfassen (core/SlotKonto.js).
    if (io.allowed && !io.allowed(n, local)) { out.push({ n, act: 'fremd', ok: true }); continue; }
    const row = bySlot.get(n);
    let act = planSlot(local, row, opts);
    const vorrang = act === 'upload' && !!row && !!local && !!io.erstVerknuepft?.(n, local);
    if (vorrang) act = (row.save_rev ?? 0) > (opts?.rev ?? 0) ? 'newer-version' : 'download';
    if (act === 'none' || act === 'newer-version') { if (act === 'none' && local) io.done?.(n, act); out.push({ n, act, ok: true }); continue; }
    try {
      if (io.active && !io.active()) throw new Error('Abgleich beendet');
      if (act === 'upload') await io.upload(n, local);
      else {
        const before = io.localRaw(n);
        const stand = await io.download(n);
        if (!stand) throw new Error('leer');
        if ((stand.rev ?? 0) > (opts?.rev ?? 0)) { out.push({ n, act: 'newer-version', ok: true }); continue; }
        const older = !vorrang && local && Number.isFinite(stand.savedAt) && stand.savedAt - localTime(local) < 1000;
        if (older || (io.active && !io.active()) || io.localRaw(n) !== before) throw new Error('Abgleich überholt');
        if (before && local && io.backupLocal?.(n, before) === false) throw new Error('Speicher');
        if (!io.writeLocal(n, stand)) throw new Error('Speicher');
        // Beide behalten: die bisherige Welt dieses Geräts zusätzlich in einen freien Platz (Sicherung bleibt ohnehin)
        if (vorrang && local) {
          const m = freierPlatz(n);
          if (m !== null && io.writeLocal(m, local)) {
            vergeben.add(m);
            io.done?.(m, 'behalten');
            io.done?.(n, act);
            out.push({ n, act, ok: true, vorrang, behalten: m });
            continue;
          }
        }
      }
      io.done?.(n, act);
      out.push(vorrang ? { n, act, ok: true, vorrang } : { n, act, ok: true });
    } catch (e) {
      out.push({ n, act, ok: false, error: String(e?.message ?? e) });
    }
  }
  return out;
}

/** Kurztext für die Konto-Ansicht: wie Platz n gerade zur Cloud steht. */
export function slotStatus(local, row, opts, { fremd = false } = {}) {
  if (fremd && local) return 'fremd';
  const p = planSlot(local, row, opts);
  if (p === 'none') return local ? 'gleich' : 'leer';
  if (p === 'newer-version') return 'neuere-version';
  if (p === 'upload') return row ? 'hier-neuer' : 'nur-hier';
  return local ? 'cloud-neuer' : 'nur-cloud';
}
