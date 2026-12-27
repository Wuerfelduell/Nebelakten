import { GameState } from '../../../src/core/GameState.js';
import { KERNSZENEN, kernszeneFuer, kernszeneNachFlagge, KS_FLAG } from '../../../src/data/kernszenen.js';
import { zwischenszeneFuer, ZW_FLAG } from '../../../src/data/zwischenszenen.js';
import { K3_ENDE_PFIFF, K3_ENDE_KOOP, K3_ENDE_AUSGANG, SPUREN_NOETIG } from '../../../src/data/aufstieg.js';
import { rueckblickHtml } from '../../../src/ui/StatistikUi.js';
import { stadt, post, presse } from './beobachtung.mjs';

export function quellen(c) {
  const enden = new Map(), kaempfe = new Map();
  for (const [d, t] of Object.entries(c.dialogues)) {
    for (const [id, n] of Object.entries(t.nodes)) if (n.ending) enden.set(n.ending, [d, id]);
  }
  for (const [id, e] of Object.entries(c.encounters)) if (e.on_win?.ending) kaempfe.set(e.on_win.ending, id);
  const gruppen = {};
  for (const [id, e] of Object.entries(c.endings)) (gruppen[e.case] ??= []).push(id);
  return { enden, kaempfe, gruppen };
}

export function lauf(c, plan, index, sprache, english, schnell) {
  const s = new GameState(c);
  s.seed = 1313;
  s.random = () => 0.5;
  if (plan.koop) s.addP2();
  s.statLauf();
  const fehlerliste = new Set(), ersatz = new Set(), szenen = [], notizen = [], gehoert = new Set();
  const fehler = (meldung) => fehlerliste.add(meldung);
  const fordere = (ok, wo) => { if (!ok) fehler(wo); };
  const zeile = (t) => { if (!schnell) notizen.push(t); };
  function text(wo, de) {
    if (typeof de !== 'string' || !de.trim()) return fehler('Text fehlt ' + wo);
    const en = sprache.englisch(de);
    for (const [lng, t] of [['DE', de], ['EN', en]]) {
      if (!t.trim() || /\{[^{}]*\}|\bundefined\b/.test(t)) fehler('Text offen ' + lng + ' ' + wo);
    }
    if (!schnell) zeile(wo + ' · ' + (english ? en : de).replace(/\s*\n+\s*/g, ' / '));
  }
  function neu(wo, t, gruppe = wo) {
    const key = gruppe + '\0' + t;
    if (!gehoert.has(key)) { gehoert.add(key); text(wo, t); }
  }
  function ref(art, id, wo) {
    const ziel = c[art]?.[id];
    if (!ziel) fehler(art + ' fehlt ' + id + ' bei ' + wo);
    return ziel;
  }
  function dialogRef(d, wo) {
    const tree = ref('dialogues', d, wo);
    if (!tree) return;
    const k = s.pick(tree.start);
    if (!tree.nodes[k]) fehler('Start fehlt ' + d + '.' + k);
    return tree;
  }
  function genau(liste, wo) {
    if (liste.length !== 1) fehler(wo + ' · ' + liste.length + ' Varianten');
    return liste[0];
  }
  function setze(...flags) {
    const neu = flags.filter((f) => f && !s.flags.has(f));
    if (!neu.length) return;
    for (const f of neu) ersatz.add(f);
    s.applyEffects({ sets_flags: neu });
  }
  const r = { c, s, fehler, ref, dialogRef, zeile, text, neu, gehoert, setze, gelesen: 0, karten: new Map() };
  function szene(x) {
    if (!x) return;
    szenen.push(x.id);
    fordere(x.shots?.length, 'Szene leer ' + x.id);
    for (const shot of x.shots) {
      if (shot.ort) text(x.id, shot.ort);
      if (shot.zeit) text(x.id, shot.zeit);
      fordere(shot.zeilen?.length, 'Untertitel fehlen ' + x.id);
      for (const z of shot.zeilen ?? []) {
        text(x.id + (z.wer ? '/' + z.wer : ''), z.text);
      }
    }
    s.flags.add(x.kern ? KS_FLAG(x.id) : ZW_FLAG(x.id));
  }
  function ausloesen(event) {
    const def = KERNSZENEN.find((k) => (event.quest && k.quest === event.quest) || (event.schluss && k.schluss?.includes(event.schluss)));
    if (!def) return;
    const x = kernszeneFuer(s, event);
    const teil = event.schluss && def.schluss.some((id) => !s.hasConclusion(id));
    const erwartet = teil ? def.id + '__' + event.schluss : def.id;
    fordere(x?.id === erwartet, 'Kernszene fehlt ' + erwartet);
    szene(x);
    fordere(!kernszeneFuer(s, event), 'Kernszene wiederholt ' + erwartet);
  }
  s.on('quest', ({ id, status }) => { if (status === 'active') ausloesen({ quest: id }); });
  s.on('conclusion', (schluss) => ausloesen({ schluss }));
  s.on('notice', (t) => { if (typeof t === 'string' && /Signale in Dunscar|Drei Spuren/.test(t)) text('Hinweis', t); });
  function schluesse(ids) {
    for (const id of ids) if (!s.hasConclusion(id)) s.addConclusion(id);
  }
  function effekte(e, wo, nodeKey) {
    if (e?.travel) ref('maps', e.travel.map, wo);
    if (e?.combat) ref('encounters', e.combat, wo);
    if (e?.ending && !ref('endings', e.ending, wo)) return;
    s.applyEffects(e, { nodeKey });
  }
  function knoten(d, k, wahl = true) {
    const t = ref('dialogues', d, k);
    const n = t?.nodes[k], wo = d + '.' + k;
    if (!n) { fehler('Knoten fehlt ' + wo); return []; }
    text(wo, s.nodeText(n));
    effekte(n, wo, wo);
    s.visitNode(d, k);
    const ziele = [];
    for (const a of n.choices ?? []) {
      if (!s.meets(a)) continue;
      if (wahl) text('›', a.text);
      if (a.next == null) continue;
      const ziel = s.pick(a.next);
      if (!t.nodes[ziel]) fehler('Knoten fehlt ' + wo + ' → ' + ziel);
      ziele.push(ziel);
    }
    return ziele;
  }
  // Mit jedem betretenen Knoten neu auswählen, erst nach seinen Effekten.
  function gespraech(d, wunsch = []) {
    const t = dialogRef(d, 'Gespräch');
    if (!t) return [];
    let k = s.pick(t.start);
    const weg = [];
    while (k && weg.length < 20) {
      weg.push(k);
      const ziele = knoten(d, k);
      if (!ziele.length) break;
      const weiter = wunsch.shift();
      if (weiter === false) break;
      if (weiter && !ziele.includes(weiter)) { fehler('Wahl fehlt ' + d + '.' + k + ' → ' + weiter); break; }
      k = weiter || ziele[0];
      if (weg.includes(k)) break;
    }
    fordere(!wunsch.length, 'Gespräch bricht ab ' + d);
    return weg;
  }
  function ort(map, id) {
    const m = ref('maps', map, id);
    s.map = map;
    const i = [...(m?.interactables ?? []), ...(m?.npcs ?? [])].find((o) => o.id === id && s.sichtbar(o));
    fordere(i && s.meets(i.lock), 'Ort nicht zugänglich ' + map + '/' + id);
    return i;
  }
  function lesen(i) {
    if (!i) return;
    const v = (i.texte ?? []).find((a) => s.meets(a));
    const t = v?.text ?? ((s.hasP2() && i.text_koop) || i.text);
    text(i.id, i.title);
    text(i.id, t);
    if (i.footer) text(i.id, i.footer);
    effekte({ ...i.effects, sets_flags: [...(i.effects?.sets_flags ?? []), ...(i.done_flag ? [i.done_flag] : [])] }, i.id);
  }
  function kampf(id, sieg) {
    const e = ref('encounters', id, 'Kampf');
    if (!e) return;
    s.pendingCombat = null;
    text(id, e.intro_varianten?.find((v) => s.meets(v))?.text ?? e.intro);
    if (e.phase2?.meldung) text(id, e.phase2.meldung);
    if (sieg) {
      const flags = [...(e.on_win?.sets_flags ?? []), 'won_' + id];
      if (e.sieg_flag) for (const nr of plan.koop ? [1, 2] : [1]) flags.push(e.sieg_flag + '_p' + nr);
      effekte({ ...e.on_win, sets_flags: flags }, id);
      text(id, e.win_texte?.find((v) => s.meets(v))?.text ?? e.win_text);
    } else {
      effekte(e.on_lose, id);
      text(id, (plan.koop && e.lose_text_koop) || e.lose_text);
      ref('maps', e.lose_to?.map, id);
      s.pendingTravel = e.lose_to;
    }
  }
  function blatt(id) {
    if (id.startsWith('c')) return 'lore_kurier_' + id;
    if (id.startsWith('k2_')) return 'lore_bote_' + id.slice(3);
    if (id.startsWith('k3_')) return 'k3a_zeitung_' + id.slice(3);
    return id.replace('_ende_', '_bote_');
  }
  function ende(id) {
    const e = ref('endings', id, 'Endbild');
    if (!e) return;
    fordere(s.endings[e.case] === id && e.sets_flags.every((f) => s.flags.has(f)), 'Ende fehlt ' + id);
    text(id, e.title);
    text(id, e.text);
    const soll = ({ c9_perfect: 3, c9_good: 3, c9_early: 2, c9_vey: 2 })[id]
      ?? ({ kapitel2: 6, k3_nachtzug: 4 })[e.case] ?? 0;
    const tafeln = s.epilogue(id);
    for (let nr = 1; nr <= soll; nr++) genau(tafeln.filter((t) => parseInt(t.title, 10) === nr), id + ' Epilog ' + nr);
    for (const t of tafeln) { text(id, t.title); text(id, t.text); }
    if (e.chapter || ['case_09', 'kapitel2'].includes(e.case)) {
      for (const k of ['title', 'text', 'footer']) text(id + ' Kapitel', e.chapter?.[k]);
    }
    presse(r);
    const gruppe = index.gruppen[e.case];
    const titel = gruppe.map(blatt);
    const ausgaben = s.papers.map((p) => p.replace(/_vermisst$/, '')).filter((p) => titel.includes(p));
    fordere(genau(ausgaben, id + ' Zeitung') === blatt(id), 'Falsche Zeitung ' + id);
    // Auf Teilmengen achten (z.B. star_fallen bei Razzia UND Vey).
    // Reiseziele und Fallabschluss sind keine Urteile. Die Razzia öffnet
    // den Hafen ebenfalls, Fall 7 kann vor dem Rattenfänger schon zu sein.
    const fremd = gruppe.flatMap((k) => c.endings[k].sets_flags ?? [])
      .filter((f) => !/^(travel_|case_\d+_closed$)/.test(f) && !e.sets_flags.includes(f) && s.flags.has(f));
    if (fremd.length) fehler('Widersprüchliche Enden ' + id + ' ' + [...new Set(fremd)].join(', '));
  }
  function reisen(von, nach, ziel) {
    const t = s.pendingTravel;
    fordere(t?.map === ziel && c.maps[ziel]?.city === nach, 'Reiseziel fehlt ' + ziel);
    const x = zwischenszeneFuer(s, von, nach);
    fordere(x, 'Zwischenszene fehlt ' + nach);
    szene(x);
    fordere(!zwischenszeneFuer(s, von, nach), 'Zwischenszene doppelt ' + nach);
    s.map = ziel;
    s.pendingTravel = null;
  }
  function inhalt() {
    const h = Object.assign(r, { genau, fordere, kampf, ende, knoten, gespraech, ort, lesen, schluesse, reisen, szene });
    kettlegate(h, plan, index);
    wexmoor(h, plan, index);
    dunscar(h, plan, index);
    aufschlag(h, plan);
  }
  try { inhalt(); } catch (e) { fehler(e.message + ' ' + e.stack.split('\n')[1].trim()); }
  const enden = { ...s.endings };
  for (const [kap, soll] of [[1, plan.k1Kampf], [3, plan.k3]]) {
    const ist = ['sieg', 'niederlage'].filter((x) => s.flags.has('starling_k' + kap + '_' + x));
    fordere(ist.length === Number(!!soll) && (!soll || ist[0] === soll), 'Starling K' + kap + ' ' + ist.join(','));
    if (ist.length) enden['starling' + kap] = ist[0];
  }
  return { nr: plan.nr, koop: plan.koop, enden, szenen, gesetzt: [...ersatz], fehler: [...fehlerliste], notizen };
}

function rueckblick({ s, text, fordere }, nr) {
  s.checkStatistik();
  fordere(s.statRueckblickNehmen() === nr, 'Rückblick fehlt K' + nr);
  const k = s.statistik().kapitel[nr];
  for (const id of k.entscheidungen) text('Rückblick K' + nr, s.content.endings[id].title);
  if (!k.entscheidungen.length) {
    const html = rueckblickHtml(s, nr, () => '');
    text('Rückblick K' + nr, html.match(/<p class="dim rb-leer">([^<]+)<\/p>/)?.[1]);
  }
}

function kettlegate(r, p, index) {
  const { c, s, knoten, schluesse, kampf, ende, fordere, zeile, genau } = r;
  const marlowe = (muster) => {
    const k = s.pick(c.dialogues.marlowe.start);
    fordere(muster.test(k), 'Marlowe ' + muster + ' stattdessen ' + k);
    return knoten('marlowe', k);
  };
  const schluss = (nr, id) => {
    const [d, k] = index.enden.get(id);
    const fall = 'case_0' + nr;
    const falsch = c.endings[id].sets_flags.includes('c' + nr + '_wrong');
    const ermittlung = c.deductions.filter((x) => x.case === fall && x.honor !== 0).map((x) => x.id);
    // Ein falscher Verdacht braucht nicht die richtige Enthüllung.
    const kurz = { c1_half: [], c2_runaway: [], c4_early: ['felix_thief'], c5_early: ['veiled_vey'],
      c6_early: ['thirteenth'], c8_early: ['d8_tea'], c9_early: ['d9_ernte'], c9_good: ['d9_ernte', 'd9_stern'] };
    const rueckwaerts = nr === 8 ? Math.floor(p.n / 2) % 2 : p.n % 2;
    if (!falsch) schluesse(kurz[id] ?? (rueckwaerts ? ermittlung.reverse() : ermittlung));
    if (nr === 3 && !falsch) knoten('marlowe', 'raid');
    if ([4, 5, 6, 8, 9].includes(nr) && d !== 'marlowe') knoten('marlowe', 'showdown' + (nr === 8 ? '78' : nr));
    if (nr === 9 && p.k1Kampf) {
      s.map = 'sternwarte';
      kampf('starling_fight', true);
      fordere(s.pendingCombat === 'starling_stern', 'K1 zweite Phase fehlt');
      kampf(s.pendingCombat, p.k1Kampf === 'sieg');
      s.pendingTravel = null;
    }
    if (id.endsWith('_early')) {
      const suffix = nr === 8 ? '78' : nr;
      const zwischen = 'early' + suffix;
      fordere(knoten('marlowe', 'accuse' + suffix).includes(zwischen), 'Früher Zugriff gesperrt ' + id);
      fordere(knoten('marlowe', zwischen).includes(k), 'Bestätigung fehlt ' + id);
    }
    if (id === 'c9_vey') fordere(knoten('marlowe', 'accuse9').includes(k), 'Vey nicht anklagbar');
    if (id === 'c7_wren') {
      schluesse(['link_motive']);
      fordere(knoten('marlowe', 'wren7').includes(k), 'Wren nicht anklagbar');
    }
    // K1 setzt nach dem Ermitteln direkt am echten Schlussknoten ein.
    knoten(d, k);
    ende(id);
    s.map = 'revier';
    stadt(r, 'kettlegate');
  };
  for (let nr = 1; nr <= 7; nr++) {
    zeile('## Fall ' + nr);
    if (nr !== 2) marlowe(new RegExp('^brief_0' + nr));
    if (nr === 3) knoten('marlowe', 'brief_03_more');
    if (nr === 7) break;
    if (nr === 1) knoten('kit', p.kit ? 'arrest' : 'mercy');
    schluss(nr, p.erste[nr - 1]);
    if (nr === 1) {
      fordere(marlowe(/^report_/).includes('brief_02'), 'Kein Anschluss an Fall 2');
      knoten('marlowe', 'brief_02');
    }
    if (nr >= 3) marlowe(new RegExp('^epilogue' + nr));
  }
  if (p.sieben === 'c7_heir') {
    schluss(7, p.sieben);
    marlowe(/^epilogue7_bad$/);
  } else schluesse(p.n % 2 ? ['d7_canal', 'd7_child'] : ['d7_child', 'd7_canal']);
  zeile('## Fall 8');
  knoten('kind_streuner', 'brief8');
  schluss(8, p.acht);
  marlowe(/^epilogue(78|8_bad)$/);
  if (p.sieben === 'c7_wren') {
    schluss(7, p.sieben);
    // Fall 8 falsch geschlossen: eigener Fall-7-Epilog statt des gemeinsamen (Logikprüfung 27.12.)
    marlowe(s.flags.has('c8_wrong') ? /^epilogue7_wren$/ : /^epilogue78$/);
  }
  fordere(s.flags.has('case_07_closed'), 'Fall 7 offen');
  zeile('## Fall 9');
  marlowe(/^brief_09$/);
  schluss(9, p.ende);
  rueckblick(r, 1);
  marlowe(/^farewell9$/);
  zeile('## Nach Wexmoor');
  const zug = genau(c.travel.filter((t) => t.map === 'wx_bahnhof' && t.spawn === 'zug' && s.meets(t)), 'Zug nach Wexmoor');
  const weg = r.gespraech(zug?.dialogue, ['fahrt', ['fahrt_briefe', 'fahrt_torf', 'fahrt_schlaf'][p.reise], 'einfahrt']);
  const erwartet = { c9_perfect: 'abschied_marlowe', c9_vey: 'abschied_vey' }[p.ende] ?? 'abschied';
  fordere(weg[0] === erwartet, 'Abschied K1 fehlt oder falsch ' + erwartet);
  r.reisen('kettlegate', 'wexmoor', 'wx_bahnhof');
  r.lesen(r.ort(s.map, 'ankunft'));
}

function wexmoor(r, p, index) {
  const { s, c, setze, fordere, gespraech, schluesse, ende, genau, zeile, ort } = r;
  post(r, 2);
  const spuren = [['erwartet'], ['turm', 'rechnung'], ['jagd'], ['brandt', 'ausgeliefert', 'fremde', 'warum']];
  for (let a = 1; a <= 4; a++) {
    zeile('## Wexmoor ' + a);
    schluesse(spuren[a - 1].map((x) => 'dk2_' + x));
    if (a === 2) setze('k2_kit_boot', p.rowe && 'k2_rowe_frei');
    if (a === 3) {
      // Lucent schickt dich erst weiter, wenn Price aus Kettlegate fort ist (Logikprüfung 27.12.)
      setze('won_namenlose', 'k2_price_done');
      gespraech('lichtmann', ['warum', 'lichter', p.zeuge ? 'zeuge' : 'gehen']);
    }
    if (a === 4) {
      // leerer Kahn: Zunders Verhaftung (Kernszene k2_zunder, Logikprüfung 24.12.) läuft an der Flagge, nicht zum Auftakt
      setze('k2_zunder_gone', 'k2_kahn_leer');
      const zunder = kernszeneNachFlagge(s);
      fordere(zunder?.id === 'k2_zunder', 'Zunder-Szene fehlt');
      r.szene(zunder);
      setze('k2_zunder_free', p.hale && 'k2_hale_ally', p.price && 'k2_price_ally', 'k2_marlowe_here', !p.zeuge && 'k2_ratsbuch');
    }
    setze('k2_akt' + a + '_done');
    s.finishQuest('k2_akt' + a, 'done');
    s.startQuest('k2_akt' + (a + 1));
    presse(r);
    stadt(r, 'wexmoor');
    const id = p.akten[a - 1];
    const q = c.endings[id].case, [d, k] = index.enden.get(id);
    s.startQuest(q);
    setze('won_' + q + '_kampf');
    schluesse([q + '_d_sichern']);
    gespraech(d, [k]);
    ende(id);
  }
  zeile('## Leuchtturm');
  if (p.krabbe) {
    s.startQuest('k2v_krabbe');
    const wahl = r.knoten('k2v_krabbe', 'k2v_krabbe_wahl');
    const ziel = p.krabbe === 'privat' ? 'k2v_krabbe_brief' : 'k2v_krabbe_tafel';
    fordere(wahl.includes(ziel), 'Krabbes Abschluss fehlt');
    r.knoten('k2v_krabbe', ziel);
  }
  if (p.vertrauen) s.changeBond('zunder', 3);
  setze('k2v_boot_bereit', 'k2v_keller_passiert', 'k2v_aufstieg_passiert', p.n % 3 === 0 && 'k2_fenn_found');
  gespraech(ort('wx_leuchtturm', 'k2v_abschied_ort')?.dialogue);
  fordere(s.flags.has('k2v_abschied_done'), 'Abschied Zunder fehlt');
  setze('won_leuchtfeuer');
  ort('wx_leuchtturm', 'brandt');
  const gegner = index.kaempfe.get(p.wx);
  const ziel = gegner ? Object.keys(c.dialogues.brandt.nodes).find((k) => c.dialogues.brandt.nodes[k].combat === gegner) : 'meer';
  gespraech('brandt', ['warum', 'wofuer', ziel]);
  if (gegner) {
    fordere(s.pendingCombat === gegner, 'Brandt-Kampf fehlt ' + gegner);
    r.kampf(gegner, true);
  }
  ende(p.wx);
  rueckblick(r, 2);
  if (s.pendingTravel) { s.map = s.pendingTravel.map; s.pendingTravel = null; }
  stadt(r, 'wexmoor');
  zeile('## Nach Dunscar');
  const anreise = 'k3a_anreise_' + p.wx.slice(3);
  for (const typ of ['brief', 'reise']) {
    const orte = Object.entries(c.maps).flatMap(([m, karte]) => (karte.interactables ?? [])
      .filter((i) => i.id.startsWith('k3a_anreise_') && i.id.endsWith('_' + typ) && s.sichtbar(i)).map((i) => [m, i]));
    const [map, obj] = genau(orte, 'Anreise ' + typ) ?? [];
    fordere(obj?.id === anreise + '_' + typ, 'Falsche Anreise ' + anreise);
    if (!obj) continue;
    ort(map, obj.id);
    if (typ === 'brief') r.lesen(obj);
    else {
      const weg = gespraech(obj.dialogue, ['abschied', 'fahrt', ['bergmann', 'fenster', 'schlaf'][p.reise], 'ankunft'].map((k) => anreise + '_' + k));
      fordere(weg.length === 5, 'Anreise unvollständig ' + anreise);
    }
  }
  r.reisen('wexmoor', 'dunscar', 'ds_endbahnhof');
  r.lesen(ort(s.map, 'k3a_ankunft'));
}

function dunscar(r, p, index) {
  const { s, c, zeile, setze, schluesse, fordere, ort, kampf, lesen } = r;
  zeile('## Dunscar');
  post(r, 3);
  presse(r);
  stadt(r, 'dunscar');
  if (p.zug) {
    for (let a = 1; a <= 5; a++) {
      s.startQuest('k3z_akt' + a);
      if (a === 3) schluesse(['k3a_33_d']);
      if (a === 5) break;
      setze('k3z_akt' + a + '_done');
      s.finishQuest('k3z_akt' + a, 'done');
      presse(r);
    }
    const [d, k] = index.enden.get(p.zug);
    const start = c.dialogues[d].nodes[s.pick(c.dialogues[d].start)];
    const wahl = start.choices.find((a) => a.next === k.slice(0, -3));
    setze(...wahl.requires_flags);
    schluesse(wahl.requires_conclusions);
    ort('ds_letzter_bahnsteig', 'k3a_urteil_station');
    r.gespraech(d, [wahl.next, k]);
    r.ende(p.zug);
    stadt(r, 'dunscar');
  }
  zeile('## Starling');
  s.map = 'ds_endbahnhof';
  s.pathway = { id: 'laterne', seq: 4 };
  if (p.koop) s.p2.pathway = { id: 'faden', seq: 4 };
  s.starlingSuche();
  setze('k3r_gott_gehoert', ...c.starlingSpuren.slice(0, SPUREN_NOETIG));
  const bahn = kernszeneNachFlagge(s);
  fordere(bahn?.id === 'k3_bahnsteig', 'Bahnsteig-Szene fehlt');
  r.szene(bahn);
  lesen(ort(s.map, 'auf_starling_bahnsteig'));
  kampf(ort(s.map, 'ds_starling_kampf')?.encounter, true);
  fordere(s.pendingCombat === 'ds_starling_gestalt', 'K3 zweite Phase fehlt');
  kampf(s.pendingCombat, p.k3 === 'sieg');
  if (p.k3 === 'sieg') {
    lesen(ort(s.map, 'auf_schaffner_tuer'));
    kampf(s.pendingCombat, true);
    lesen(ort(s.map, 'auf_zug_nach_oben'));
  }
  presse(r);
  stadt(r, 'dunscar');
  r.reisen('dunscar', 'calderwick', 'cw_gleisfuss');
}

function aufschlag(r, p) {
  const { s, c, fordere, text, zeile, genau } = r;
  zeile('## Kapitelende');
  const karte = s.kapitelendeNehmen();
  const pfiff = p.koop ? K3_ENDE_KOOP.pfiff : K3_ENDE_PFIFF;
  const ausgang = p.koop ? K3_ENDE_KOOP.ausgang : K3_ENDE_AUSGANG;
  const enthaelt = (t, varianten) => Object.keys(varianten).filter((id) => t?.includes(varianten[id]));
  const zettel = genau(enthaelt(karte?.epilog?.text, pfiff), 'Pfiffs Zettel');
  fordere(zettel === (p.zug?.slice(3) ?? 'offen'), 'Pfiffs Zettel fehlt oder falsche Fassung');
  fordere(genau(enthaelt(karte?.text, ausgang), 'Karte K3') === p.k3, 'Karte fehlt oder falsche Fassung');
  text('Pfiff', karte?.epilog?.title);
  text('Pfiff', karte?.epilog?.text);
  s.kapitelendeZettelGelesen();
  fordere(!s.kapitelendeNehmen()?.epilog, 'Pfiff doppelt');
  for (const k of ['title', 'text', 'footer']) text('Karte K3', karte?.[k]);
  s.kapitelendeGesehen();
  fordere(!s.kapitelendeNehmen() && s.quests.k4_aufstieg === 'active', 'K4-Einstieg fehlt');
  rueckblick(r, 3);
  zeile('## Calderwick');
  const q = c.quests.k4_aufstieg;
  text('k4_aufstieg', q.title);
  text('k4_aufstieg', q.summary);
  for (const [j, step] of q.steps.slice(0, 4).entries()) {
    text('k4_aufstieg', step.text);
    const i = r.ort(step.target.map, step.target.id);
    if (!i) continue;
    if (i.kind === 'read') r.lesen(i);
    else r.gespraech(i.dialogue ?? c.npcs[i.id].dialogue, [[], ['k4_lebst'], [false], ['hub', 'k4s_fallbuch', false]][j]);
    fordere(s.meets(step.done), 'K4-Schritt fehlt ' + step.target.id);
  }
  presse(r);
  stadt(r, 'calderwick');
  post(r, 4);
}
