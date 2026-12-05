import { HIMMEL, STURZ_EFFECTS } from '../data/aufstieg.js';
import { testmodusOffen } from './Testmodus.js';

export function teststartAusUrl(state, ort) {
  if (!testmodusOffen(ort)) return { schnell: false, trainingAus: false };
  const params = new URLSearchParams(ort.search);
  let schnell = false;
  // Teststart für die Seq-4-Rituale: ?probe=laterne (oder ein anderer Pfad) → Sequenz 5, voll verdaut, im Vergessmoor
  const probe = params.get('probe');
  if (probe) schnell = state.seq4Probe(probe);
  // Seq 3 bis 1: ?hoch=laterne&seq=3 → eine Stufe darüber, voll verdaut, Ort gefunden (Seq 3: man steht im Ort)
  const hoch = params.get('hoch');
  const seq = params.get('seq') ?? '3';
  if (hoch && ['1', '2', '3'].includes(seq) && state.hochProbeStart(hoch, Number(seq))) schnell = true;
  // Kapitel 4: ?aufstieg=dunscar|himmel|calderwick (&pfad=eisen) → Seq 4, voll verdaut, am Endbahnhof, oben oder nach dem Sturz
  const auf = params.get('aufstieg');
  const pfad = params.get('pfad') ?? 'eisen';
  if (['dunscar', 'himmel', 'calderwick'].includes(auf) && state.hochProbeStart(pfad, 3)) {
    schnell = true;
    for (const f of [...state.flags]) if (/^gilde_.*_mitglied$/.test(f)) state.flags.delete(f);
    if (auf === 'calderwick') state.applyEffects({ ...STURZ_EFFECTS, start_quests: ['k4_aufstieg'] }); // Testsprung: Kapitel 4 läuft schon
    else state.flags.delete('k4_arrived');
    state.map = { himmel: HIMMEL, calderwick: 'cw_gleisfuss' }[auf] ?? 'ds_endbahnhof';
    // &koop=1 (&pfad2=laterne): Spieler 2 mit Seq 4 dazu, in Calderwick teilt sich dann der Bildschirm
    const pfad2 = params.get('pfad2') ?? 'laterne';
    if (params.get('koop') === '1' && Object.hasOwn(state.content.pathways, pfad2)) {
      state.addP2();
      state.p2.pathway = { id: pfad2, seq: 4, digestion: 100 };
      state.withPlayer(2, () => { state.updateMaxHp(); state.hp = state.maxHp; }, { quiet: true });
    }
  }
  // Kapitel 7: ?varrowmouth=1 (&pfad=eisen) → Seq 2 nach dem Thron im Bügelraum (Anreise); ?varrowmouth=hafen → gleich am Zollhafen, =wrack → Akt II im Wrackfeld
  const vm = params.get('varrowmouth');
  if (['1', 'hafen', 'wrack'].includes(vm) && state.hochProbeStart(pfad, 2)) {
    schnell = true;
    state.applyEffects({ ...STURZ_EFFECTS, start_quests: ['k4_aufstieg'] }); // Testsprung: Kapitel 4 läuft schon
    for (const f of ['kapitel4_done', 'k5_arrived', 'kapitel5_done', 'bha_end_wahl', 'kapitel6_done', 'k6_thron']) state.flags.add(f);
    state.map = 'bh_buegelraum';
    if (vm === 'hafen') { state.applyEffects({ sets_flags: ['k6_anreise_wahl', 'k6_arrived'], start_quests: ['k6_akt1'] }); state.map = 'vm_zollhafen'; }
    // ?varrowmouth=wrack → Akt II, im Wrackfeld (Ebbe kommt mit der Uhr)
    if (['', '1'].includes(params.get('flut'))) state.playTime = 370; // &flut → gleich bei Flut (Gezeit wechselt alle 360 s)
    if (vm === 'wrack') { state.applyEffects({ sets_flags: ['k6_anreise_wahl', 'k6_arrived', 'k6_tam_weg', 'k6_akt1_done'], start_quests: ['k6_akt1', 'k6_akt2'] }); state.map = 'vm_wrackfeld'; }
  }
  return { schnell, trainingAus: ['aus', '0', 'nein', 'off'].includes(params.get('training')) };
}
