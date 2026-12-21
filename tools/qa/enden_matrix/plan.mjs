import { ksAlleIds } from '../../../src/data/kernszenen.js';

// Reihenfolge der Schlussbilder im fertig gebauten Inhalt. Fall 9 IST das Kapitelende.
// Das Ermittlungsprofil ist getrennt von Kampf, Nachtzug und Reisen.
export function katalog(c) {
  const faelle = {};
  for (const [id, e] of Object.entries(c.endings)) {
    if (/^(case_0[1-9]|kapitel2|k2a_.+|k3_nachtzug)$/.test(e.case)) {
      (faelle[e.case] ??= {})[id] = e.sets_flags ?? [];
    }
  }
  for (const [nr, id] of [[1, 'starling_stern'], [3, 'ds_starling_gestalt']]) {
    const enc = c.encounters[id];
    faelle['starling' + nr] = { sieg: enc.on_win.sets_flags, niederlage: enc.on_lose.sets_flags };
  }
  return faelle;
}

// 0 = bestes Ergebnis, 3 = Fehlanklage, 1/2 = Teilerfolg bzw. früher Zugriff.
// F7 kann gemeinsam mit F8 gelöst werden. Ein eigenes Wren-Ende nach dem
// Rattenfänger geht in umgekehrter Reihenfolge (Marlowe.wren7).
const profile = [
  '000000', '333333', '111111', '111222', '303030', '030303', '300000', '033333',
  '003333', '330000', '000333', '000000', '333300', '000033', '000003', '333330',
  '010101', '101010', '032103', '321032',
];
const fall = (i) => 'case_0' + i;
export function planen(f) {
  const ids = (key) => Object.keys(f[key]);
  const k1 = ids(fall(9)), k2 = ids('kapitel2'), zug = [...ids('k3_nachtzug'), null];
  const neben = Object.keys(f).filter((k) => k.startsWith('k2a_'));
  // Lateinisches Quadrat mit einer Extrazeile für den offenen Nachtzug.
  const paare = k1.flatMap((id, i) => k2.map((w, j) => [id, w, i, j]));
  paare.push(...k2.map((w, j) => [k1[j], w, 4, j]));
  const sortiert = [paare[0], paare[15], ...paare.filter((_, n) => n !== 0 && n !== 15)];
  return sortiert.flatMap(([ende, wx, i, j], n) => {
    const erste = [...profile[n]].map((z, m) => {
      const gruppe = ids(fall(m + 1));
      return gruppe[Math.min(Number(z), gruppe.length - 1)];
    });
    if (ende === 'c9_vey' && erste[4] === 'c5_perfect') erste[4] = 'c5_good';
    const acht = ids(fall(8))[[0, 3, 1, 2][n % 4]];
    const sieben = acht === 'c8_piper' ? (n % 8 === 5 ? 'c7_wren' : 'c7_heir')
      : n % 3 === 1 ? 'c7_heir' : null;
    const k1Kampf = ['c9_good', 'c9_perfect'].includes(ende)
      ? ((i + j + Number(i === 4)) % 2 ? 'niederlage' : 'sieg') : null;
    return [false, true].map((koop) => ({
      nr: n * 2 + 1 + Number(koop), koop, n, erste, sieben, acht, ende, k1Kampf,
      akten: neben.map((key, m) => ids(key)[(n < 2 ? 2 * n : n + m) % ids(key).length]),
      wx, zug: zug[[0, 3, 1, 2, 4][(i + j) % zug.length]], k3: (i + 2 * j) % 2 ? 'niederlage' : 'sieg',
      kit: (i + j) % 2 === 1, vertrauen: i % 2 === 0, zeuge: i % 2 === 0,
      hale: wx === 'k2_rein' || i % 2 === 0, price: i % 4 < 2, rowe: i % 2 === 0,
      krabbe: ['oeffentlich', 'privat', null][i % 3], reise: (i + j) % 3,
    }));
  });
}

// Unabhängig vom Plan an den tatsächlich erreichten Enden messen.
export function abdeckung(f, laeufe, fehler) {
  const result = {};
  for (const koop of [false, true]) {
    const runs = laeufe.filter((r) => r.koop === koop);
    const gesehen = (k) => new Set(runs.map((r) => r.enden[k]));
    const szenen = new Set(runs.flatMap((r) => r.szenen));
    const kern = ksAlleIds().filter((id) => !/^k[5-9]/.test(id));
    for (const id of kern) if (!szenen.has(id)) fehler('Kernszene nie erreicht ' + id, koop);
    const count = { kernszenenMitTeilen: kern.filter((id) => szenen.has(id)).length };
    for (const [k, gruppe] of Object.entries(f)) {
      const ist = gesehen(k);
      for (const id of Object.keys(gruppe)) if (!ist.has(id)) fehler('Abdeckung ' + k + '/' + id, koop);
      count[k] = [...ist].filter(Boolean).length;
    }
    for (const [a, b] of [['case_09', 'kapitel2'], ['kapitel2', 'starling3'], ['kapitel2', 'k3_nachtzug']]) {
      const paare = new Set(runs.map(({ enden: e }) => e[a] + '/' + (e[b] ?? 'offen')));
      const ziele = Object.keys(f[b]);
      if (b === 'k3_nachtzug') ziele.push('offen');
      for (const x of Object.keys(f[a])) for (const y of ziele) {
        if (!paare.has(x + '/' + y)) fehler('Paar ' + x + '/' + y, koop);
      }
      count[a + ' × ' + b] = paare.size;
    }
    result[koop ? 'Koop' : 'Solo'] = count;
  }
  return result;
}
