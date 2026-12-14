/**
 * Welche lokalen Speicherplätze zu welchem Konto gehören (Sicherheitsbericht Nr. 11, 01.12.2026).
 *
 * Teilen sich zwei Personen einen Browser, darf der automatische Cloud-Abgleich die lokale Welt der einen Person nicht
 * ins Konto der anderen hochladen (und auch nicht von deren Cloud-Stand ersetzen lassen). Darum merkt sich das Gerät:
 *  - je Platz das Konto, mit dem er zuletzt abgeglichen wurde (`nebelakten_slot_konto`, { "1": "<uuid>", ... }),
 *  - das Konto, das zuletzt auf diesem Gerät abgeglichen hat (`nebelakten_cloud_konto`).
 *
 * Regel für einen Platz mit lokalem Stand:
 *  - gehört dem angemeldeten Konto → normal abgleichen
 *  - gehört einem anderen Konto → 'fremd', nichts hoch- oder herunterladen, bis man ihn ausdrücklich zuordnet
 *  - noch keinem Konto zugeordnet (offline gespielt): gehört dem angemeldeten Konto, wenn auf diesem Gerät noch kein
 *    anderes Konto abgeglichen hat (erste Anmeldung, alte Geräte vor dieser Änderung). Sonst ebenfalls 'fremd'.
 * Leere Plätze sind nie fremd: dort kann der Cloud-Stand des angemeldeten Kontos einfach landen.
 */

export const SLOT_KONTO_KEY = 'nebelakten_slot_konto';
export const GERAET_KONTO_KEY = 'nebelakten_cloud_konto';

const ID = /^[0-9a-f-]{8,64}$/i;

/** Reine Entscheidung: 'eigen' | 'fremd'. */
export function zugehoerigkeit({ map, last, n, account, hasLocal }) {
  if (!hasLocal || !account) return 'eigen';
  const owner = map?.[n];
  if (owner) return owner === account ? 'eigen' : 'fremd';
  return last && last !== account ? 'fremd' : 'eigen';
}

/** Speicherzugriff (localStorage-artig). Fehler beim Lesen/Schreiben bleiben still: dann gilt die sichere Seite. */
export function createSlotKonto(storage) {
  const readMap = () => {
    try {
      const o = JSON.parse(storage.getItem(SLOT_KONTO_KEY) ?? '{}');
      if (!o || typeof o !== 'object' || Array.isArray(o)) return {};
      return Object.fromEntries(Object.entries(o).filter(([k, v]) => /^\d{1,2}$/.test(k) && typeof v === 'string' && ID.test(v)));
    } catch { return {}; }
  };
  const writeMap = (m) => { try { storage.setItem(SLOT_KONTO_KEY, JSON.stringify(m)); return true; } catch { return false; } };
  const last = () => { try { const v = storage.getItem(GERAET_KONTO_KEY); return v && ID.test(v) ? v : null; } catch { return null; } };
  return {
    owner: (n) => readMap()[n] ?? null,
    last,
    /** 'eigen' | 'fremd' für Platz n und das angemeldete Konto. */
    status: (n, account, hasLocal) => zugehoerigkeit({ map: readMap(), last: last(), n, account, hasLocal }),
    /** Platz n gehört (jetzt) zu account, z. B. nach Abgleich oder ausdrücklicher Zuordnung. */
    assign(n, account) {
      if (!account || !ID.test(account)) return false;
      const m = readMap();
      if (m[n] === account) return true;
      m[n] = account;
      return writeMap(m);
    },
    /** Platz gelöscht: Zuordnung vergessen. */
    forget(n) { const m = readMap(); if (!(n in m)) return true; delete m[n]; return writeMap(m); },
    /** Nach einem Abgleich: dieses Konto war zuletzt auf dem Gerät aktiv. */
    markDevice(account) {
      if (!account || !ID.test(account)) return false;
      try { storage.setItem(GERAET_KONTO_KEY, account); return true; } catch { return false; }
    },
  };
}

/**
 * Codex-Gesamtprüfung 12.12.: Erstabgleich je Platz. Ein Gerät, auf dem noch nie ein Konto abgeglichen hat, merkt sich
 * beim ersten Abgleich, welche Plätze schon eine lokale Welt ohne Konto hatten. Für diese Plätze gilt die
 * Erstverknüpfung (Cloud-Welt geht vor, CloudSync.runSync) so lange, bis der Platz einmal erfolgreich abgeglichen ist
 * (dann hat er einen Besitzer). Vorher wurde das Gerät schon nach dem ersten Versuch als verknüpft markiert: brach der
 * Download ab, lud der nächste Versuch die frische lokale Welt über die Cloud-Welt.
 */
export const ERST_KEY = 'nebelakten_erstabgleich';
/** Gelöschte Plätze, deren Cloud-Stand noch gelöscht werden muss: { "<konto>": { "1": <Zeitpunkt ms> } }. */
export const LOESCHEN_KEY = 'nebelakten_cloud_loeschen';

const readJson = (storage, key) => {
  try {
    const o = JSON.parse(storage.getItem(key) ?? 'null');
    return o && typeof o === 'object' && !Array.isArray(o) ? o : null;
  } catch { return null; }
};
const writeJson = (storage, key, o) => { try { storage.setItem(key, JSON.stringify(o)); return true; } catch { return false; } };

export function createErstabgleich(storage) {
  return {
    /** Plätze, deren Erstverknüpfung für account noch offen ist. */
    offen(account) {
      const o = readJson(storage, ERST_KEY);
      if (!o || o.konto !== account || !Array.isArray(o.slots)) return [];
      return o.slots.filter((n) => Number.isInteger(n));
    },
    /** Beim ersten Abgleich des Geräts: diese Plätze (lokale Welt, noch kein Besitzer) sind offen. */
    merke(account, slots) {
      if (!account || !ID.test(account)) return false;
      return writeJson(storage, ERST_KEY, { konto: account, slots: slots.filter((n) => Number.isInteger(n)) });
    },
  };
}

/**
 * Ausstehende Cloud-Löschungen. Ein Platz wird lokal sofort gelöscht; klappt das Löschen in der Cloud nicht (offline),
 * bleibt es hier vermerkt und der nächste Abgleich holt es nach, statt die gelöschte Welt wieder herunterzuladen.
 * `bis` = Zeitpunkt des Löschens: ein Cloud-Stand, der danach geschrieben wurde (anderes Gerät), bleibt stehen.
 */
export function createCloudLoeschen(storage) {
  const read = () => readJson(storage, LOESCHEN_KEY) ?? {};
  return {
    merke(account, n, bis) {
      if (!account || !ID.test(account) || !Number.isFinite(bis)) return false;
      const o = read();
      o[account] = { ...(o[account] && typeof o[account] === 'object' ? o[account] : {}), [n]: bis };
      return writeJson(storage, LOESCHEN_KEY, o);
    },
    /** [[platz, bis], …] für account. */
    offen(account) {
      const e = read()[account];
      if (!e || typeof e !== 'object') return [];
      return Object.entries(e).filter(([k, v]) => /^\d{1,2}$/.test(k) && Number.isFinite(v)).map(([k, v]) => [Number(k), v]);
    },
    /** Erledigt (nur, wenn kein neuerer Vermerk für den Platz dazugekommen ist). */
    erledigt(account, n, bis) {
      const o = read();
      if (!o[account] || (bis !== undefined && o[account][n] !== bis)) return true;
      delete o[account][n];
      if (!Object.keys(o[account]).length) delete o[account];
      return writeJson(storage, LOESCHEN_KEY, o);
    },
  };
}
