// A4. Alle Kernszenen inklusive aller Teile, ohne „Überspringen“ und ohne geänderte Uhr.
import { ksAlleIds } from '../../../src/data/kernszenen.js';
import { pruefen } from './buehne.mjs';

for (const sprache of ['de', 'en']) {
  await pruefen('szenen', sprache, async (page, fall, daten) => {
    const ids = [...ksAlleIds(), 'k3_thron_s', 'k3_thron_n'];
    daten.soll = ids.length;
    for (const id of ids) {
      await fall(id, () => page.evaluate(async id => {
        const { ui, kernszene } = window.__nebel;
        const szene = kernszene(id);
        // Der Abspieler wechselt in festem Takt, auch wenn Bilder noch unterwegs sind.
        // Auf langsamen Testrechnern jede Datei einmal über die Vorschau laden und dekodieren.
        const bilder = szene.shots.flatMap(s => s.folge?.bilder ?? [s.bild]).map(b => {
          const img = new Image();
          img.src = 'sprites/ui/scenes/kernszenen/' + b.kern + '.png';
          return img;
        });
        const soll = bilder.length;
        await Promise.all(bilder.map(async img => {
          try { await img.decode(); } catch { throw new Error('Bild nicht lesbar: ' + img.src); }
        }));
        const defekt = [];
        let gesetzt = 0, geladen = 0;
        const bild = e => {
          if (!e.target.matches?.('.zw-bild')) return;
          if (e.type === 'load') geladen++;
          else defekt.push(e.target.src);
        };
        document.addEventListener('load', bild, true);
        document.addEventListener('error', bild, true);
        const beobachter = new MutationObserver(list => { gesetzt += list.length; });
        let timer;
        try {
          await new Promise((resolve, reject) => {
            timer = setTimeout(() => reject(new Error('Szene hängt')), 120000);
            ui.zwischenszene(szene, resolve);
            const zw = ui.zw;
            if (ui.modal !== 'zwischenszene' || zw?.szene.id !== id) throw new Error('Szene nicht gestartet');
            // Das erste Bild ist beim Öffnen schon eingetragen.
            const img = zw.el.querySelector('.zw-bild');
            if (img.hasAttribute('src')) gesetzt++;
            beobachter.observe(img, { attributes: true, attributeFilter: ['src'] });
          });
          if (gesetzt !== soll || defekt.length) throw new Error(gesetzt + '/' + soll + ' Bilder gesetzt, defekt: ' + defekt.join(', '));
          return { soll, dekodiert: bilder.filter(img => img.naturalWidth).length, gesetzt, geladen };
        } finally {
          clearTimeout(timer);
          beobachter.disconnect();
          document.removeEventListener('load', bild, true);
          document.removeEventListener('error', bild, true);
          if (ui.modal === 'zwischenszene') ui.close();
        }
      }, id));
    }
  });
}
