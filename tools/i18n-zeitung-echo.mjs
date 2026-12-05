// Erzeugt src/i18n/en/zeitung_echo.json aus src/data/zeitungEcho.js (Zeitungs-Echo). Aufruf: node tools/i18n-zeitung-echo.mjs
import { writeFileSync } from 'node:fs';
import { zeitungEchoWoerterbuch } from '../src/data/zeitungEcho.js';

writeFileSync(new URL('../src/i18n/en/zeitung_echo.json', import.meta.url), `${JSON.stringify(zeitungEchoWoerterbuch(), null, 1)}\n`);
