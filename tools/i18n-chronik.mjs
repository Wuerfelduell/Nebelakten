// Erzeugt src/i18n/en/chronik.json aus src/data/chronik.js (Chronik). Aufruf: node tools/i18n-chronik.mjs
import { writeFileSync } from 'node:fs';
import { chronikWoerterbuch } from '../src/data/chronik.js';

writeFileSync(new URL('../src/i18n/en/chronik.json', import.meta.url), `${JSON.stringify(chronikWoerterbuch(), null, 1)}\n`);
