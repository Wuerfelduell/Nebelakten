import { fight } from './hu-kampf.mjs';
import { paths, pairs, teams, scenarios, field, levels, chapterOfSeq } from './hu-szenarien.mjs';

const [mode, index, seedList = '1,2,3,4'] = process.argv.slice(2);
const seeds = seedList.split(',').map(Number);
function write(meta, run) {
  const runs = seeds.map(seed => run(seed));
  console.log(JSON.stringify({...meta,seeds,runs}));
}
if (mode === 'profil') {
  const seq = Number(index), k = chapterOfSeq[seq];
  for (const team of [...paths.map(p=>[p]), ...(seq === 5 ? [pairs[0]] : [])]) for (const group of [false,true]) {
    write({seq,k,team,group},seed=>fight(team,seq,k,'hu_probe',seed,{group}));
  }
} else if (mode === 'kapitel') {
  const k = Number(index), seq = levels[k-1];
  for (const {id,role} of scenarios(k)) for (const team of teams) {
    write({k,seq,id,role,team},seed=>fight(team,seq,k,id,seed));
  }
} else if (mode === 'feld') {
  const k = Number(index), seq = levels[k-1];
  const existing = new Set(scenarios(k).map(e => e.id));
  const search = field(k).map(e => {
    const runs = [['eisen'],['sq_waage']].map(team => fight(team,seq,k,e.id,1));
    const wins = runs.filter(r=>r.outcome==='won');
    return {...e,wins:wins.length, speed:wins.reduce((sum,r)=>sum+1/r.rounds,0),
      survival:runs.filter(r=>r.outcome!=='won').reduce((sum,r)=>sum+r.rounds,0)};
  });
  const selected = [];
  for (const elite of [false,true]) {
    const list = search.filter(e=>e.elite===elite).sort((a,b)=>a.wins-b.wins || a.speed-b.speed || a.survival-b.survival || b.pressure-a.pressure);
    if (list.length) selected.push({id:list[0].id, role:(elite?'Elite':'Normal')+' Feldprobe', tested:list.length});
  }
  if (k===3) selected.push({id:'hs_starling',role:'Thron beim ersten Besuch'});
  for (const {id,role,tested} of selected) for (const team of teams) {
    write({k,seq,id,role,team,tested,covered:existing.has(id)}, seed=>fight(team,seq,k,id,seed));
  }
} else if (mode === 'ankunft') {
  for (const team of teams) write({k:2,seq:7,id:'price_wx_fight',team,variant:'Mitgebrachte K1-Waffe'},seed=>fight(team,7,2,'price_wx_fight',seed,{weaponChapter:1}));
} else if (mode === 'technik') {
  for (const [k,seq,id,p] of [[2,5,'leuchtfeuer','faden'],[3,4,'ds_starling','sq_waage'],[3,4,'dan_vorarbeiterin_elite','sq_waage'],[5,2,'s1b_sq_moor','sq_moor'],[5,2,'s1b_faden','faden'],[7,2,'pegelherrin_register','laterne']]) {
    write({k,seq,id,team:[p]},seed=>fight([p],seq,k,id,seed,{trace:true}));
  }
} else if (mode === 'schwelle') {
  for (const id of ['s1b_eisen','s1b_sq_moor']) for (const team of [['sq_moor'],['sq_moor','sq_moor'],['laterne','sq_moor'],['laterne','laterne']]) {
    write({k:5,seq:2,id,team,variant:'Engel, bis 300 Runden'},seed=>fight(team,2,5,id,seed,{limit:300}));
  }
  for (const team of [['eisen'],['sq_waage']]) for (const seq of [5,4]) {
    write({k:3,seq,id:'ph_ds_prellbock',team,variant:'Aufgabenregeln'},seed=>fight(team,seq,3,'ph_ds_prellbock',seed));
  }
} else if (mode === 'kalibrierung') {
  for (const [k,prepared,perfect] of [[2,false,false],[3,false,false],[3,true,false],[3,true,true]]) {
    for (const group of [false,true]) write({k,prepared,perfect,group},seed=>fight(pairs[0],5,k,'hu_probe',seed,{group,prepared,perfect}));
  }
} else if (mode === 'gegenprobe') {
  const probes = [
    [2,7,'price_wx_fight',teams], [3,5,'ph_ds_prellbock',[['eisen'],['eisen','schluessel'],['sq_waage']]],
    [3,4,'hs_starling',[['eisen'],['kessel','faden']]],
    ...paths.flatMap(p=>[2,1].map(seq=>[5,seq,'s1b_'+p,[[p],pairs[0]]])),
    [6,2,'hs2_starling',[['kessel'],['maske'],['echo'],pairs[1]]],
    [7,2,'pegelherrin_register',[['laterne']]],
  ];
  for (const [k,seq,id,group] of probes) for (const team of group) {
    const variants = /^(hs2_starling|pegelherrin_register)$/.test(id) ? ['mit','ohne Gestalt','ohne Artefakte','ohne beide'] : ['mit'];
    for (const variant of variants) write({k,seq,id,team,variant},seed=>fight(team,seq,k,id,seed,{
      form: !['ohne Gestalt','ohne beide'].includes(variant),
      artifacts: !['ohne Artefakte','ohne beide'].includes(variant),
    }));
  }
} else throw Error('Aufruf: node tools/balance/hu-lauf.mjs profil 1..9 | kapitel 1..7 | gegenprobe alle [1,2,3,4]');
