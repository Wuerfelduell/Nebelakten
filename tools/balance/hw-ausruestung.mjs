// node tools/balance/hw-ausruestung.mjs
// Preise, erste Treffer und Lose aus dem geladenen Spiel. Alle Spielstände sind lokale Messfiguren.
import assert from 'node:assert/strict';
import { party } from '../sim/spaet.mjs';
import { Combat, GRADE_MULT } from '../../src/core/Combat.js';
import { STURZ_FLAGS } from '../../src/data/aufstieg.js';
import { narbeMult } from '../../src/core/Narbe.js';

const zepter = 'cwz_verbranntes_zepter';
const laden = 'vi_handel_druckerei';
const setzhaken = 'vi_waffe_setzhaken';
const kappe = 'vi_hut_setzerkappe';
const durchschlag = 'vi_art_der_erste_durchschlag';
const offensiv = ['dsz_direktorenmantel', 'dsz_stellwerkkrone', 'cwz_glutsiegel'];
const fuenf = ['cwz_sturzherz', 'dsz_siebenkrone', 'cwz_kronsplitter', durchschlag, 'dsz_lohnherz'];
const start = party('eisen', 4, setzhaken);
const katalog = Object.entries(start.content.items);

function rangliste(art, merkmal) {
  return katalog.filter(([, it]) => it.kind === art)
    .map(([id, it]) => ({ id, wert: merkmal(it) }))
    .sort((a, b) => b.wert - a.wert || a.id.localeCompare(b.id)).slice(0, 5);
}
const multiplikator = (it, key) => [...(it.boons ?? []), ...(it.curses ?? [])]
  .filter(e => e.key === key).reduce((n, e) => n * e.value, 1);
console.log(JSON.stringify({
  waffenAngriff: rangliste('weapon', it => it.atk),
  waffenOkkultOhnePassive: rangliste('weapon', it => it.atk * (it.occult ?? 1)),
  artefakteAllgemein: rangliste('artifact', it => multiplikator(it, 'dmg_mult')),
  artefakteOkkult: rangliste('artifact', it => multiplikator(it, 'dmg_mult') * multiplikator(it, 'occult_mult')),
})); // Basiseigenschaften je unterschiedlicher ID, ohne persönliche Relikt- und Launewürfe.
const listenpreise = [setzhaken, kappe].map(id => {
  const angebot = start.merchant(laden).stock.find(e => e.item === id && e.rare === undefined);
  assert.ok(angebot, id);
  return { id, preis: angebot.price };
});
console.log(JSON.stringify({ laden, listenpreise }));

// Der Durchschlag ist auch reguläre Calderwicker Beute. Den Revierspiegel kannst du in Kettlegate ab 70 Ansehen leihen.
const profile = {
  ladenUndFund: { waffe: setzhaken, teile: [kappe, durchschlag] },
  offensivFuenf: { waffe: zepter, teile: [...offensiv, ...fuenf] },
  offensivOkkult: { waffe: zepter, teile: [...offensiv, ...fuenf.slice(0, -1), 'rahmenloser_spiegel'] },
};
const ziele = [
  [4, 'k4s_wetherby', 'cw_druckkammer'],
  [3, 'k5s_sammler', 'bh_verteilanlage'],
  [2, 'hs2_starling', 'hs_himmelsstadt2'],
  [2, 'hs2_starling_gestalt', 'hs_himmelsstadt2'],
  [2, 'vme_pegelknecht', 'vm_grenzzaun'],
  [2, 'ismay_koenigin', 'vm_leuchtbank'],
  [1, 'ismay_koenigin', 'vm_leuchtbank'],
];
for (const [seq, gegner, karte] of ziele) {
  for (const [profil, { waffe, teile }] of Object.entries(profile)) {
    const s = party('eisen', seq, waffe);
    assert.ok(s.content.maps[karte] && s.content.encounters[gegner], gegner);
    s.map = karte;
    for (const flag of STURZ_FLAGS) s.flags.add(flag);
    if (seq <= 2) s.flags.add('weltwandel_eisen');
    if (gegner === 'hs2_starling_gestalt') s.addItem('starling_fahrschein');
    for (const id of teile) {
      s.addItem(id);
      if (s.item(id).kind === 'gear') assert.ok(s.wear(id));
    }
    s.updateMaxHp();
    s.hp = s.maxHp;
    s.composure = s.maxComposure();
    const reihe = [];
    for (const form of [false, true]) {
      if (form) assert.ok(s.toggleForm().active);
      if (s.awes(gegner)) {
        reihe.push({ form, aura: true });
        continue;
      }
      const c = new Combat(s, gegner);
      const sk = c.skillDef('attack');
      const vorschau = c.previewSkill('attack').high;
      reihe.push({ form, schadenFaktor: s.passive('dmg_mult'), okkultFaktor: s.passive('occult_mult'),
        artefaktUnruheProSekunde: s.artifactUnruhe(), gegnerLeben: c.enemy.maxHp,
        narbenFaktor: narbeMult(s, c.enc, 'schaden'),
        perfektVorNarbeUndZielschutz: c.skillHitDamage(sk, 'attack', 'perfect', GRADE_MULT),
        perfektAmZiel: Math.min(c.enemy.hp, vorschau) });
    }
    console.log(JSON.stringify({ seq, gegner, profil, reihe }));
  }
}

// Ohne Testmodus echte Gebote in zwei geöffneten Treffen desselben Zirkels bis zum Zuschlag abgeben.
for (const [zirkel, verkaeufer, id] of [
  ['cw_bleisatz', 'cwz_bleisetzer', zepter], ['cw_pfandrunde', 'cwz_pfandmeister', 'cwz_sturzherz'],
]) {
  const s = party('eisen', 4, setzhaken);
  s.flags.add('cwz_aufnahme');
  s.flags.add('briefed_04');
  s.map = s.gatheringDef(zirkel).map;
  s.money = 1_000_000;
  let treffen = 0, treffer = 0;
  const kaeufe = [];
  for (let zyklus = 0; zyklus < 1000; zyklus++) {
    const slot = s.gatheringSlot(zyklus);
    if (slot.id !== zirkel) continue;
    treffen++;
    if (s.memberLot(zirkel, zyklus, verkaeufer)?.item !== id) continue;
    treffer++;
    if (kaeufe.length >= 2) continue;
    s.playTime = slot.start;
    assert.ok(s.startSession(zirkel).ok);
    const { item, start: ausruf, value: loswert } = s.auction.lot;
    assert.equal(item, id);
    while (s.auction.phase === 'lot') assert.ok(s.bid().ok);
    kaeufe.push({ zyklus, ausruf, loswert, zuschlag: s.auction.bought[0].price, besitz: s.itemCount(id) });
    s.endSession();
  }
  assert.equal(kaeufe.length, 2);
  console.log(JSON.stringify({ zirkel, id, treffen, treffer, kaeufe }));
}
