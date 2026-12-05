import { gruppeAusFall } from './QuestBuch.js';
import { KAPITEL_FLAGS } from './Statistik.js';
import { cityOf, STADT_NAMEN } from './Travel.js';
import { fallSichtbar, isSolved } from './journal.js';

/** Nur öffentliche Anzeigedaten. Eine fehlende Welt steht für das Hauptmenü. */
export function presenceAus(state, { koop, online = false, kampf = false } = {}) {
  const gruppe = koop ? { steam_player_group: koop, steam_player_group_size: '2' } : {};
  if (kampf) return { steam_display: '#Kampf', ...gruppe };
  if (koop || online) return { steam_display: online ? '#KoopOnline' : '#KoopLokal', spieler: '2', ...gruppe };
  if (!state) return { steam_display: '#Hauptmenue' };

  const kapitel = Math.min(7, 1 + KAPITEL_FLAGS.reduce((letztes, [n, flag]) => state.flags.has(flag) ? n : letztes, 0));
  const werte = { kapitel: String(kapitel) };
  const stadt = cityOf(state, state.map);
  const ort = state.content.maps[state.map] && Object.hasOwn(STADT_NAMEN, stadt) && STADT_NAMEN[stadt];
  if (!ort) return { steam_display: '#Kapitel', ...werte };
  werte.ort = ort;
  if (kapitel <= 3) {
    const offen = state.content.cases.filter(c => gruppeAusFall(c.id) === `k${kapitel}`
      && fallSichtbar(state, c.id) && !isSolved(state, c.id));
    const verfolgt = state.quests[state.tracked] === 'active' && state.quest(state.tracked)?.case;
    const akte = offen.find(c => c.id === verfolgt) ?? offen.at(-1);
    if (akte) {
      const nummer = /^Fall (\d+):/.exec(akte.title);
      return nummer ? { steam_display: '#Erkunden', ...werte, fall: nummer[1] }
        : { steam_display: '#Fallakte', ...werte, fall: akte.id };
    }
  }
  return { steam_display: '#Unterwegs', ...werte };
}

/** Host und Gast kennen dieselbe zufällige Verbindungs-ID. Nur ihren zweckgebundenen Hash an Steam geben. */
export async function onlineGruppenId(peerToken) {
  if (typeof peerToken !== 'string' || !/^[a-f0-9]{32}$/.test(peerToken)) return null;
  const bytes = new TextEncoder().encode(`Nebelakten/Steam/Gruppe/${peerToken}`);
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(hash.subarray(0, 16), b => b.toString(16).padStart(2, '0')).join('');
}

/** Beim Start und alle fünf Sekunden den jüngsten Stand prüfen. Fehlgeschlagene IPC-Aufrufe erneut versuchen. */
export function presenceStart(lesen, senden, intervall = setInterval) {
  let zuletzt;
  let sendet = false;
  async function melden() {
    if (sendet) return;
    sendet = true;
    try {
      const werte = await lesen();
      const text = JSON.stringify(werte);
      if (text !== zuletzt && await senden(werte)) zuletzt = text;
    } catch { /* Beim nächsten Intervall erneut versuchen. */ }
    finally { sendet = false; }
  }
  void melden();
  return intervall(melden, 5000);
}
