const fs = require('node:fs/promises');
const path = require('node:path');

// Der Renderer liefert ausschließlich den Inhalt. Ordner und Dateiname entstehen hier.
async function berichtSchreiben(userData, text) {
  if (typeof text !== 'string' || Buffer.byteLength(text) > 8 * 1024 * 1024) return false;
  let daten;
  try { daten = JSON.parse(text); } catch { return false; }
  if (daten?.art !== 'nebelakten-fehlerbericht' || daten.version !== 1) return false;
  const ordner = path.join(userData, 'fehlerberichte');
  await fs.mkdir(ordner, { recursive: true });
  if (await fs.realpath(ordner) !== path.join(await fs.realpath(userData), 'fehlerberichte')) return false;
  const d = new Date();
  const zwei = n => String(n).padStart(2, '0');
  const stamm = 'nebelakten-fehlerbericht-' + d.getFullYear() + zwei(d.getMonth() + 1) + zwei(d.getDate())
    + '-' + zwei(d.getHours()) + zwei(d.getMinutes());
  for (let i = 0; i < 1000; i++) {
    const datei = path.join(ordner, stamm + (i ? '-' + i : '') + '.json');
    let handle;
    try { handle = await fs.open(datei, 'wx', 0o600); }
    catch (e) { if (e.code === 'EEXIST') continue; throw e; }
    try { await handle.writeFile(text); }
    finally { await handle.close(); }
    return datei;
  }
  return false;
}

module.exports = { berichtSchreiben };
