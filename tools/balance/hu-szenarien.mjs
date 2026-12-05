import assert from 'node:assert/strict';
import { GameState } from '../../src/core/GameState.js';
import { Combat } from '../../src/core/Combat.js';
import { loadContent, seeded } from '../../tests/helpers.js';

export const content = loadContent();
export const paths = Object.keys(content.pathways);
assert.equal(paths.length, 10);
export const pairs = [['schluessel', 'eisen'], ['kessel', 'faden'], ['laterne', 'sq_moor'], ['maske', 'sq_waage'], ['echo', 'sq_uhr']];
export const teams = [...paths.map(p => [p]), ...pairs];
export const levels = [7, 5, 4, 3, 3, 2, 2];
const maps = ['kraterwald', 'wx_salzwatt', 'ds_klopfbruch', 'cw_nullfundament', 'bh_wurzelkammer', 'hs_himmelsstadt2', 'vm_registerkeller'];
export const chapterOfSeq = [0, 7, 6, 4, 3, 2, 2, 1, 1, 1];
const weapons = ['zirkel_ritualdolch', 'zirkel_salzharpune', 'dsz_schienennagel', 'cwz_quittungsdegen', 'cwz_quittungsdegen', 'cwz_quittungsdegen', 'cwz_quittungsdegen'];
const art = [['richterhammer', 'rahmenloser_spiegel'], ['bleiamulett']];

export function party(ids, seq, chapter, seed, {form = true, artifacts = true, prepared = false, weaponChapter = chapter} = {}) {
  const s = new GameState(content);
  s.rng = seeded(seed);
  s.setGrad('normal');
  s.map = maps[chapter - 1];
  for (let k = 1; k < chapter; k++) s.flags.add('kapitel' + k + '_done');
  if (chapter >= 4) s.flags.add('auf_verbrannt');
  if (ids.length > 1) s.addP2();
  for (const [index, id] of ids.entries()) s.withPlayer(index + 1, () => {
    s.pathway = {id, seq, digestion: 60};
    if (seq <= 2) s.flags.add('weltwandel_' + id);
    if (id === 'sq_moor' && seq <= 4) {
      // A second Moor can repeat these Dunscar drops without duplicating unique weapons.
      const materials = index && ids[0] === 'sq_moor'
        ? ['ds_beute_kalkopal','ds_beute_signalsilber','vs_smaragd','vs_rohsaphir','vs_goldbarren']
        : ['zirkel_ritualdolch','zirkel_bannglocke','ossuarklinge','zirkel_salzharpune','zirkel_moorkette'];
      if (index && ids[0] === 'sq_moor') for (const key of materials) {
        assert.ok(content.loot.schichtgaenger.drops.some(d => d.item === key && d.chance > 0));
      }
      s.seq4().decayed = materials.map(key => {
        const item = s.item(key);
        assert.ok(item.occult || ['selten','okkult'].includes(item.rarity), key);
        return {id:key, name:item.name, boons:item.boons ?? [], curses:item.curses ?? []};
      });
      s.formRelic(seeded(17));
    }
    const otherWeapon = ['zirkel_bannglocke','zirkel_moorkette','dsz_signaldegen'];
    const weapon = prepared ? ['dsz_schichtglocke','dsz_ofenkette'][index] : (index && otherWeapon[weaponChapter - 1]) || weapons[weaponChapter - 1];
    s.addItem(weapon); s.equip(weapon);
    assert.equal(s.weapon, weapon);
    for (const g of ['mantel_leder', 'hut_helm']) { s.addItem(g); s.wear(g); }
    // Distinct evidence-room loans in co-op, two per party from sequence 7 in solo.
    const count = index === 1 || seq >= 8 || ids.length > 1 ? 1 : 2;
    if (artifacts) for (const a of art[index].slice(0, count)) {
      s.addItem(a); assert.ok(s.activeArtifacts().includes(a));
    }
    s.addItem('tonikum', 10);
    s.updateMaxHp(); s.hp = s.maxHp; s.composure = s.maxComposure();
    if (prepared && id === 'eisen') for (const talent of ['waffenpflege','wachstand']) assert.ok(s.useTalent(talent).ok);
    if (form && seq <= 4) assert.ok(s.toggleForm().active);
  }, {quiet: true});
  return s;
}

const story = [
  ['miss_wren','starling_fight'],
  ['namenlose','leuchtfeuer','wx_brandt_rein','wx_brandt_moor','wx_brandt_meister'],
  ['schwellenhund','vorhauer','vielrufer','gallowmere','ds_starling','auf_schaffner'],
  ['k4s_erntehelfer','k4s_wetherby'],
  ['k5s_sammler'],
  ['k6_schaffner2','hs2_engel_1','hs2_engel_2','hs2_engel_3','hs2_starling','hs2_starling_gestalt'],
  ['wrackmutter','leuchtfeuerwaechter','pegelherrin','pegelherrin_register','ismay_koenigin'],
];
const cities = ['kettlegate','wexmoor','dunscar','calderwick','briarholt','himmel','varrowmouth'];
export function field(k) {
  const ids = new Set();
  for (const [mapId, map] of Object.entries(content.maps)) {
    if ((map.city ?? 'kettlegate') !== cities[k-1] || mapId.startsWith('ns_') || (k === 6 && mapId !== maps[5])) continue;
    for (const r of map.roamers ?? []) {
      ids.add(r.encounter);
      if ((r.elite_chance ?? map.elite_chance ?? 1) > 0) ids.add(r.encounter + '_elite');
    }
    for (const id of Object.keys(content.zones[mapId]?.encounters ?? {})) {
      ids.add(id); ids.add(id + '_elite');
    }
  }
  const s = party(['eisen'], levels[k-1], k, 1);
  const candidates = [...ids].filter(id => content.encounters[id] && !content.encounters[id].boss && !content.encounters[id].practice).map(id => {
    const c = new Combat(s, id);
    const pressure = c.enc.attacks.reduce((d,a) => d + (a.damage ?? 0) * (a.hits?.length ?? 0), 0) / c.enc.attacks.length * c.enemyDmgFactor();
    return {id, elite: !!c.enc.elite, hp: c.enemy.maxHp, pressure};
  });
  return candidates;
}

export function scenarios(k) {
  const candidates = field(k);
  const result = story[k-1].map(id => ({id, role: 'Boss/Story'}));
  for (const elite of [false,true]) {
    const list = candidates.filter(e => e.elite === elite);
    for (const [tag,score] of [['Druck',e=>e.pressure],['Ausdauer',e=>e.pressure*e.hp]]) {
      const top = list.slice().sort((a,b)=>score(b)-score(a) || a.id.localeCompare(b.id))[0];
      if (top && !result.some(r=>r.id===top.id)) result.push({id: top.id, role: (elite?'Elite ':'Normal ')+tag});
    }
  }
  return result;
}
