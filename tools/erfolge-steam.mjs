// Erfolge für Steamworks vorbereiten (erst nötig, wenn die Steam-Fassung gebaut wird, siehe docs/steam-konzept).
// Aufruf: node tools/erfolge-steam.mjs [--csv]
// Gibt je Erfolg API-Name, versteckt, Name/Beschreibung DE+EN aus, so wie sie im Steamworks-Partnerbereich
// eingetragen werden. Icons in 256x256: python3 tools/art/claude_code/icons_erfolge.py --steam <ordner>
// Im Spiel: setErfolgBackend({ unlock: (api) => steam.activateAchievement(api) }, content.erfolge.list) aus core/Erfolge.js.
import { steamTabelle } from '../src/data/erfolge.js';

const rows = steamTabelle();
if (process.argv.includes('--csv')) {
  const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
  console.log(['api', 'hidden', 'name_de', 'desc_de', 'name_en', 'desc_en', 'icon'].join(','));
  for (const r of rows) console.log([r.api, r.hidden ? 1 : 0, q(r.name.de), q(r.text.de), q(r.name.en), q(r.text.en), `${r.api}.png`].join(','));
} else {
  console.log(JSON.stringify(rows, null, 1));
}
