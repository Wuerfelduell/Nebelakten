// Start im Repo: node tools/balance/hv-routenprobe.mjs
// Beobachtet den bestehenden Bot. Dessen Aufstiege, Gratiswaffen und Heilung bleiben aktiv.
import { neuesSpiel } from '../durchspiel/gesamt.mjs';
import { durchspielen, KAPITEL, seeded } from '../durchspiel/bot.mjs';

function probe(seed, pfad) {
  const zufall = Math.random;
  Math.random = seeded(seed);
  try {
    const s = neuesSpiel({ koop: true });
    const budget = KAPITEL.map(({ name }) => ({ kapitel: name, ein: 0, aus: 0, verdauung: [{}, {}] }));
    // Nach K5 bleibt Briarholt bis zum kalten Ventil spielbar. Die Grenze ist hier ausdrücklich die Kapitelmarke.
    function aktuell() {
      return budget.find((_, i) => !s.flags.has(KAPITEL[i].flag)) ?? budget.at(-1);
    }
    s.on('money', ({ delta }) => {
      const zeile = aktuell();
      if (delta > 0) zeile.ein += delta;
      else zeile.aus -= delta;
    });
    const gutschrift = s.addDigestion;
    s.addDigestion = function (punkte, art) {
      if (this.pathway && punkte > 0) {
        const jeSequenz = aktuell().verdauung[(this.acting ?? 1) - 1];
        const seq = this.pathway.seq;
        jeSequenz[seq] = (jeSequenz[seq] ?? 0) + punkte;
      }
      return gutschrift.call(this, punkte, art);
    };
    const { bericht } = durchspielen(s, { seed, pfad });
    if (!bericht.fertig || bericht.fehler.length || bericht.abstuerze.length) {
      throw new Error(JSON.stringify({ seed, pfad, sackgasse: bericht.sackgasse, fehler: bericht.fehler, abstuerze: bericht.abstuerze }));
    }
    for (const zeile of budget) {
      for (const jeSequenz of zeile.verdauung) {
        for (const seq of Object.keys(jeSequenz)) jeSequenz[seq] = Number(jeSequenz[seq].toFixed(2));
      }
    }
    return { seed, pfad, erreicht: bericht.erreicht.length, budget };
  } finally {
    Math.random = zufall;
  }
}

for (const pfad of ['eisen', 'kessel']) {
  for (const seed of [1, 2]) console.log(JSON.stringify(probe(seed, pfad)));
}
