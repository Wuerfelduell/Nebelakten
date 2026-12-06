import { berichtDateiname, fehlerbericht } from '../core/Fehlerbericht.js';
import { getLang, tr } from '../core/I18n.js';
import { zugang } from '../core/Zugang.js';
import { fxStufe, lichtStufe } from '../core/Grafik.js';
import { hasCustomKeys } from '../core/Keymap.js';
import { download } from './Download.js';

const anhangen = 'Häng die Datei an deine Meldung an und beschreib kurz, was du gerade gemacht hast.';
const fehlgeschlagen = 'Die Datei konnte nicht gespeichert werden. Versuch es noch einmal.';

// Einzelne Quellen können beim Start oder nach einem Szenenfehler fehlen.
function lesen(fn) {
  try { return fn() ?? null; } catch { return null; }
}

export async function berichtSpeichern({ win, mitSpielstand, leseUi, leseRenderer, leseKontext }) {
  const ui = lesen(leseUi);
  const renderer = lesen(leseRenderer);
  const gl = lesen(() => renderer.gl);
  const desktop = win.nebelDesktop;
  const k = lesen(leseKontext);
  const online = !!lesen(() => ui.netGuest || ui.netHost?.status === 'connected');
  const zeit = new Date();
  const bericht = fehlerbericht({
    store: lesen(() => win.localStorage), zeit, sprache: getLang(), desktop: !!desktop,
    deck: lesen(() => typeof desktop.istDeck === 'function' ? desktop.istDeck() : desktop.istDeck),
    system: {
      userAgent: lesen(() => win.navigator.userAgent),
      bildschirm: lesen(() => ({ breite: win.screen.width, hoehe: win.screen.height })),
      fenster: { breite: win.innerWidth ?? null, hoehe: win.innerHeight ?? null },
      devicePixelRatio: win.devicePixelRatio ?? null,
      webglRenderer: lesen(() => gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)),
      phaserRenderer: gl ? 'WebGL' : renderer?.type === 1 ? 'Canvas' : null,
    },
    einstellungen: {
      zugang: lesen(zugang), grafik: { wetter: lesen(fxStufe), licht: lesen(lichtStufe) },
      lautstaerken: lesen(() => {
        const { master, musik, effekte, schichten } = ui.audio.levels;
        return { master, musik, effekte, schichten };
      }),
      tastenGeaendert: lesen(hasCustomKeys), gamepad: !!lesen(() => Array.from(win.navigator.getGamepads()).some(p => p?.connected)),
    },
    kontext: {
      ort: k?.ort ?? null, karte: k?.karte ?? null, kapitel: k?.kapitel ?? null,
      pfad: k?.spieler1?.pfad?.id ?? null, sequenz: k?.spieler1?.pfad?.seq ?? null,
      koop: online || !!(k && k.koop !== 'allein'), online,
    },
    kaempfe: lesen(() => ui.kampfprotokoll.alle()) ?? [], mitSpielstand: mitSpielstand && !lesen(() => ui.netGuest),
  });
  const text = JSON.stringify(bericht);
  let name = berichtDateiname(zeit);
  if (desktop) {
    name = await desktop.fehlerberichtSpeichern(text);
    if (!name) throw new Error(fehlgeschlagen);
  } else download(name, text, 'application/json');
  return name;
}

export async function berichtAktion(knopf, meldung, speichern, mitStand) {
  if (knopf.disabled) return;
  knopf.disabled = true;
  try {
    const name = await speichern(mitStand);
    meldung.textContent = name + ' · ' + tr(anhangen);
  } catch { meldung.textContent = tr(fehlgeschlagen); }
  finally { knopf.disabled = false; }
}
