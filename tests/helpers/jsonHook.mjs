// Lade-Hook für Tests: Vite importiert JSON ohne Import-Attribut (`import x from './a.json'`), Node nicht. Dieser Hook
// liefert .json-Dateien als Modul mit `export default`, damit Tests src/data/index.js (den echten Ladeweg) laden können.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export async function load(url, context, next) {
  if (url.startsWith('file:') && url.endsWith('.json')) {
    return { format: 'module', shortCircuit: true, source: `export default ${readFileSync(fileURLToPath(url), 'utf8')};` };
  }
  return next(url, context);
}
