// A3. Nur die Kampfbühne testen. Keine Questfolgen, Beute oder Kampfabschlüsse.
import { readFileSync } from 'node:fs';
import { pruefen } from './buehne.mjs';

// Ein frühes Kampfende zählt im ersten Protokoll genau so, wie es auftrat.
// Nur diese Fälle erneut mit Lebensreserve im flüchtigen Testkontext öffnen.
const nachpruefen = process.argv.includes('--nachpruefen');
const vorher = nachpruefen && JSON.parse(readFileSync('docs/qa/codex_PQ/kampf-de.json', 'utf8'));
const fertig = new Set(nachpruefen ? vorher.faelle.filter(f => f.runden >= 2).map(f => f.id) : []);
await pruefen(nachpruefen ? 'kampf-zwei' : 'kampf', 'de', async (page, fall, daten) => {
  const alle = await page.evaluate(() => Object.entries(window.__nebel.content.encounters)
    .filter(([, e]) => (e.chapter ?? 1) <= 3).map(([id]) => id));
  const ids = alle.filter(id => !fertig.has(id));
  const reserve = nachpruefen ? 10000 : 0;
  if (reserve) daten.startHp = reserve;
  daten.soll = ids.length;
  daten.tempo = Number(process.env.TEMPO ?? 8);
  if (!(daten.tempo > 0) || !ids.length) throw new Error('Tempo oder Begegnungsliste ungültig');

  // Zeitfenster und Phaser-Verzögerungen im flüchtigen Browserkontext gemeinsam beschleunigen.
  await page.evaluate(tempo => {
    const jetzt = performance.now.bind(performance);
    const start = jetzt();
    performance.now = () => start + (jetzt() - start) * tempo;
  }, daten.tempo);
  for (const id of ids) {
    await fall(id, () => page.evaluate(async ({ id, tempo, reserve }) => {
      const { state, scene, ui, game } = window.__nebel;
      const frist = Date.now() + 45000;
      let zuege = 0;
      state.hp = reserve || state.maxHp;
      scene().scene.launch('combat', { id, noLoot: true });
      try {
        while (Date.now() < frist) {
          await new Promise(resolve => setTimeout(resolve, 5));
          const s = ui.combatScene;
          if (!s?.combat || s.encounterId !== id || !s.sys.isActive()) continue;
          const c = s.combat;
          if (c.round >= 3 || c.outcome) return { runden: c.round - 1, zuege, ende: c.outcome ?? 'abbruch' };
          if (s.phase === 'intro') {
            s.time.timeScale = tempo;
            s.tweens.timeScale = tempo;
            s.onKey('confirm');
          } else if (s.phase === 'menu') {
            zuege++;
            s.choose({ type: 'skill', id: 'attack' });
          } else if (s.phase === 'qte' && s.qte?.bar && !s.qte.bar.done) {
            const b = s.qte.bar;
            if (s.qtePos(performance.now()) >= b.zone.center - b.zone.good * 0.7) s.onKey('confirm');
          } else if (s.phase === 'enemy') {
            for (const h of s.hits) {
              const d = h.by[c.target];
              if (d && !d.result && performance.now() >= h.impact - 55) s.onKey(s.attack?.nur_parade ? 'parry' : 'dodge');
            }
          }
        }
        throw new Error('Zeitlimit in Phase ' + (ui.combatScene?.phase ?? 'Aufbau'));
      } finally {
        game.scene.stop('combat');
        ui.combatScene = null;
        ui.root.classList.remove('in-combat');
        ui.close();
      }
    }, { id, tempo: daten.tempo, reserve }));
  }
  if (nachpruefen && daten.faelle.some(f => !(f.runden >= 2))) process.exitCode = 1;
});
