// Gemeinsame Diagnose vor page.goto installieren. Einträge bleiben dem Prüfschritt zugeordnet.
export const url = process.env.URL || 'http://127.0.0.1:4287/';

export async function protokoll(page, ort) {
  const fehler = [];
  function eintrag(art, meldung, stack) {
    fehler.push({ ort: ort(), art, meldung, stack });
  }
  page.on('crash', () => eintrag('crash', page.url()));
  page.on('pageerror', e => eintrag('pageerror', e.message, e.stack));
  page.on('requestfailed', r => eintrag('Netz', r.failure()?.errorText + ' ' + r.url()));
  page.on('response', r => {
    if (r.status() >= 400) eintrag('HTTP', r.status() + ' ' + r.url());
  });
  page.on('console', m => {
    if (!['error', 'warning'].includes(m.type())) return;
    const [text, stack] = m.text().split('\n[PQ Stack]\n');
    eintrag(m.type(), text, stack || m.location());
  });

  // Auch stille Rückgaben von Phasers Ersatztextur protokollieren.
  await page.addInitScript(() => {
    for (const art of ['warn', 'error']) {
      const melden = console[art].bind(console);
      console[art] = (...args) => melden(...args, '\n[PQ Stack]\n' + new Error().stack);
    }
    const timer = setInterval(() => {
      const t = window.__nebel?.game?.textures;
      if (!t) return;
      clearInterval(timer);
      const get = t.get;
      t.get = function (key) {
        const texture = get.apply(this, arguments);
        if (texture?.key === '__MISSING' && key !== '__MISSING') {
          console.warn('Textur fehlt: ' + key);
        }
        return texture;
      };
    }, 50);
  });
  return fehler;
}
