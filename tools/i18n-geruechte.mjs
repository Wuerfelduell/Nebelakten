// Erzeugt src/i18n/en/geruechte.json aus src/data/geruechte.js (Gerüchte beim Wirt). Aufruf: node tools/i18n-geruechte.mjs
import { writeFileSync } from 'node:fs';
import { geruechteWoerterbuch } from '../src/data/geruechte.js';

writeFileSync(new URL('../src/i18n/en/geruechte.json', import.meta.url), `${JSON.stringify(geruechteWoerterbuch(), null, 1)}\n`);
