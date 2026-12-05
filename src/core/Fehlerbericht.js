import { createSaves } from './Spielstaende.js';

export const FEHLER_KEY = 'nebelakten-spielfehler';
export const berichtBuild = () => typeof __BUILD__ === 'undefined' ? 'dev' : __BUILD__;
const MAX_STAND = 2 * 1024 * 1024;

// Fehlermeldungen können URLs mit Anmeldedaten oder lokale Benutzerverzeichnisse enthalten.
function anonym(text) {
  return text.replace(/\b(?:https?|app|file):\/\/[^\s)]+/gi, url => {
    const datei = url.split(/[?#]/, 1)[0].match(/\/([\w.-]+\.(?:js|mjs|css|json|html)(?::\d+){0,2})$/i);
    return datei?.[1] ?? '[URL]';
  }).replace(/(?:[A-Z]:[\\/](?:Users|Dokumente und Einstellungen)[\\/]|\/(?:home|Users)\/)[^\\/\s]+/gi, '[Profil]')
    .replace(/[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+/g, '[E-Mail]')
    .replace(/\b(?:eyJ[\w-]*\.[\w-]+\.[\w-]+|sb_(?:publishable|secret)_[\w-]+)\b/g, '[Schlüssel]')
    .replace(/((?:bearer|(?:access[_-]?token|refresh[_-]?token|apikey|token|raumcode|room[_ -]?code)["']?\s*[:=]?)\s*["']?)[\w.+/-]+/gi, '$1[…]');
}

export function fehlerListe(store) {
  try {
    const liste = JSON.parse(store?.getItem(FEHLER_KEY));
    if (!Array.isArray(liste)) return [];
    return liste.slice(0, 20).filter(e => e && typeof e === 'object').map(e => {
      const eintrag = {};
      for (const k of ['zeit', 'art', 'meldung', 'quelle', 'stack', 'ort', 'karte', 'kapitel']) {
        const v = e[k];
        eintrag[k] = typeof v === 'string' ? anonym(v.slice(0, 4000)) : Number.isFinite(v) ? v : null;
      }
      return eintrag;
    });
  } catch { return []; }
}

// Nur die Berichtskopie bereinigen. Importierte Stände können zusätzliche Felder enthalten.
function privateFelder(k, v) {
  if (/email|e-mail|token|password|passwort|supabase|freunde|friend|room[_-]?code|raum[_-]?code|api[_-]?key|authorization|playerNames|kartennotizen|konto|^session$|account|steam[_-]?id/i.test(k)) return undefined;
  return typeof v === 'string' ? anonym(v) : v;
}

function standLesen(store) {
  try {
    const nr = Number(store?.getItem('nebelakten-slot'));
    const text = createSaves(store).exportText([1, 2, 3].includes(nr) ? nr : 1);
    if (!text) return { spielstandHinweis: 'nicht verfügbar' };
    if (new TextEncoder().encode(text).length > MAX_STAND) return { spielstandHinweis: 'größer als 2 MiB' };
    return { spielstand: JSON.parse(text, privateFelder) };
  } catch { return { spielstandHinweis: 'nicht verfügbar' }; }
}

export function fehlerbericht({ store, build = berichtBuild(), sprache = 'de', zeit = new Date(), desktop = false,
  deck = null, system = {}, einstellungen = {}, kontext = {}, kaempfe = [], mitSpielstand = true } = {}) {
  const fehler = fehlerListe(store);
  const fassung = desktop ? 'desktop' : 'browser';
  const letzter = fehler[0]?.meldung?.toString().replace(/\s+/g, ' ').trim().slice(0, 200);
  return {
    art: 'nebelakten-fehlerbericht', version: 1,
    zusammenfassung: [build, fassung, fehler.length + ' Fehler', letzter, kontext.ort].filter(Boolean).join(' · '),
    build, sprache, zeit: zeit.toISOString(), fassung, deck, system, einstellungen, fehler, kontext,
    ...(mitSpielstand ? standLesen(store) : {}),
    kampfprotokoll: JSON.parse(JSON.stringify(kaempfe.slice(-10), privateFelder)),
  };
}

export function berichtDateiname(d) {
  const zwei = n => String(n).padStart(2, '0');
  return 'nebelakten-fehlerbericht-' + d.getFullYear() + zwei(d.getMonth() + 1) + zwei(d.getDate())
    + '-' + zwei(d.getHours()) + zwei(d.getMinutes()) + '.json';
}
