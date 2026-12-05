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
