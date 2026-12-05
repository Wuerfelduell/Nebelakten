// Erzeugt src/i18n/en/vm_hinweise.json (Spuren auf Ismay in Akt I–IV, Harrow-Texte). Aufruf: node tools/i18n-ismay-hinweise.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { hinweisTexte, VM_HINWEISE_EN } from '../src/data/varrowmouthHinweise.js';

const en = JSON.parse(readFileSync(new URL('../src/i18n/en/varrowmouth.json', import.meta.url), 'utf8'));
hinweisTexte(en);
writeFileSync(new URL('../src/i18n/en/vm_hinweise.json', import.meta.url), `${JSON.stringify(VM_HINWEISE_EN, null, 1)}\n`);
