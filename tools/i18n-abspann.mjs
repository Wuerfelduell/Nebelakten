// Erzeugt src/i18n/en/abspann.json aus src/data/abspann.js (Abspann nach dem Spielende). Aufruf: node tools/i18n-abspann.mjs
import { writeFileSync } from 'node:fs';
import { abspannWoerterbuch } from '../src/data/abspann.js';
import { RIVALEN } from '../src/data/rivale.js';

writeFileSync(new URL('../src/i18n/en/abspann.json', import.meta.url), `${JSON.stringify(abspannWoerterbuch(RIVALEN), null, 1)}\n`);
