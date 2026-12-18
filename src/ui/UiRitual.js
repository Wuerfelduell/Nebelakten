// Teil der HTML-Oberfläche (Klasse Ui, src/ui/Ui.js): Rituale, Aufstieg (Seq 3–1), Proben, Tränke, Brauen und Sude.
// Die Methoden werden per mixin() auf Ui.prototype übertragen; „this“ ist immer die Ui.
import { HOCH_SEQ1_VERSIEGELT, SEQ1_VERZICHT_TEXT, HOCH_FAIL_PCT, HOCH_FAIL_UNRUHE } from '../data/seqHoch.js';
import { uiSound, worldSound, sudZutatVariant, sudSounds } from '../core/sounds.js';
import { buffLabel } from '../core/Talents.js';
import { PROBE_FAIL } from '../core/Proben.js';
import { FAIL_PCT, FAIL_UNRUHE, LATERNEN, LAMPENOEL, KOKON_FAEDEN, SUD_MIN_SEC } from '../core/Seq5.js';
import { SPINNENFADEN } from '../data/seq5.js';
import { SUD_MAX_ZUTATEN, LEERES_GEFAESS, sudEffectText } from '../data/sude.js';
import { SEQ4_RITUAL_ICONS } from '../world/assets.js';
import { RITUAL_ART } from '../world/ritualArt.js';
import {
  itemIcon, itemIconBig, artIcon, artAnim, moorTafel, uiSprite, esc,
} from './uiShared.js';

export class UiRitual {
  /** Ritual für den nächsten Trank (ab Sequenz 6): Zutaten, Bedingungen, Knopf. */
  ritualHtml() {
    const s = this.state;
    if (!s.pathway) return '';
    const seq = s.pathway.seq - 1;
    const r = s.ritualDef(s.pathway.id, seq);
    if (!r) return '';
    if (s.ritualDone(s.pathway.id, seq)) return `<div class="ritual done"><h4>Ritual: ${esc(r.name)} <span class="badge likely">vollzogen</span></h4><p class="muted">Du kannst den Trank der Sequenz ${seq} trinken.</p></div>`;
    const steps = s.ritualSteps();
    const ready = r.hg ? steps.every((x) => x.done) : steps.every((x) => x.done || x.ordeal); // Seq 4: der Wächter kommt aus der Prüfung
    const probe = s.pendingProbe(s.pathway.id, seq); // Seq 6: zufällige, ortsunabhängige Prüfung
    // Paket CP: die persönliche Probe der schweren Rituale (4 und 2) mit ihren drei Vorbereitungen als Überlieferung
    const cp = s.content.halbgott?.rituale?.[`hg_ritual_${s.pathway.id}_${seq}`];
    const cpHtml = cp ? `<p class="desc"><strong>${esc(cp.name)}.</strong> ${esc(cp.desc)}</p>${cp.vorbereitung?.length ? `<ul class="steps muted">${cp.vorbereitung.map((v) => `<li>✎ ${esc(v)}</li>`).join('')}</ul>` : ''}` : '';
    return `<div class="ritual"><h4>${r.ordeal ? uiSprite('hghud', s.ordealDone(s.pathway.id, seq) ? 'ritual_bestanden' : 'ritual_offen', 1 / 6, 'hgicon') : ''}Ritual für Sequenz ${seq}: ${esc(r.name)}</h4>
      <p><strong>Überall ausführbar.</strong> Die genannten Orte sind Teil der Überlieferung und keine Voraussetzung.</p>
      <p class="desc">${esc(r.desc)}</p>${cpHtml}
      <ul class="steps">${steps.map((x) => `<li class="${x.done ? 'done' : ''}">${x.done ? '✓' : '○'} ${esc(x.text)}</li>`).join('')}</ul>
      ${this.seq5Html(r)}
      ${this.seq4Html(r)}
      ${this.hochHtml(r)}
      ${probe && !probe.hoch ? `<p><button class="small primary" data-probe="1">${esc(probe.name)} antreten</button> <span class="muted">Eine zufällige Prüfung, überall ablegbar. Misslingt sie, kostet das ${PROBE_FAIL.nerves} Nerven und bringt ${PROBE_FAIL.unruhe} Unruhe; dann kannst du es gleich noch einmal versuchen.</span></p>` : ''}
      ${probe?.hoch ? `<p><button class="small primary" data-probe="1">${esc(probe.name)} antreten</button></p>` : ''}
      ${steps.some((x) => x.fraud && !x.done) ? '<p class="muted">Auf jedem geheimen Treffen ist ein Los überteuert: Bei jedem Los siehst du den Schätzwert neben dem Ausruf. Ruft ein Anbieter weit über Wert aus, „Betrug anprangern“.</p>' : ''}
      <button class="small ${ready ? 'primary' : ''}" data-ritual="1" ${ready ? '' : 'disabled'}>${ready && r.ordeal && !s.ordealDone(s.pathway.id, seq) ? 'Schwellenwächter rufen' : 'Ritual vollziehen'}</button> <span class="muted">Kostet 20 Nerven und bringt 20 Unruhe.${r.ordeal ? ' Ein schweres Ritual: Wenn alles andere steht, tritt der Schwellenwächter deines Pfades an.' : ''}</span></div>`;
  }

  /** Codex OE NS3: eine Kostenzeile aus den Werten, die hochFail wirklich anwendet (Unruhe-Anstieg ab Seq 5 halbiert). */
  hochKostenText() {
    const u = Math.round(HOCH_FAIL_UNRUHE * (this.state.unruheGainMult?.() ?? 1) * 10) / 10;
    return `Gescheitert: −${HOCH_FAIL_PCT} % Verdauung, +${u} Unruhe.`;
  }

  /** Seq 3 bis 1 im Ritualblock: Spuren zum Ort, Start, Opfer, Weltwandel, Grenzwächter (core/SeqHoch.js). */
  hochHtml(r) {
    const s = this.state;
    const h = r?.hoch;
    if (!h) return '';
    const g = h.seq === 3 ? s.gildeStand(h.pid) : null;
    const spurHtml = g ? `<p class="muted"><strong>${esc(g.gilde)}:</strong> ${g.mitglied ? 'Du bist Mitglied.' : g.bekannt ? `Noch nicht beigetreten. Sitz: ${esc(g.ort)} (Stadtkarte).` : 'In Calderwick meldet sich die Gilde deines Pfades bei dir, sobald du ihr Viertel betrittst.'} ${g.kern ? `Kernzutat 3 erhalten (${g.kern === 'chef' ? 'du bist jetzt Oberhaupt' : 'Oberhaupt getötet'}).` : `Die Kernzutat 3 gibt es sicher nur hier: ${esc(g.chefAkk ?? g.chef)} besiegen, dann töten oder selbst Oberhaupt werden.`} Die Formel 3 verkauft der Gildenkrämer in deinem Pfadviertel (30.000 Schilling), sonst Zirkel-Lose und sehr seltene Monster-Beute.</p>` : '';
    if (h.seq === 1 && s.seq1Verschlossen()) return `${spurHtml}<p class="muted"><strong>Für immer verschlossen.</strong> ${esc(SEQ1_VERZICHT_TEXT)}</p>`;
    if (s.hochPassed(h.pid, h.seq)) return spurHtml;
    const st = s.hochState();
    const step = s.hochStep();
    const btn = (act, label, enabled = true) => `<button class="small ${enabled ? 'primary' : ''}" data-hoch="${act}" ${enabled ? '' : 'disabled'}>${esc(label)}</button>`;
    const acts = [];
    let more = '';
    if (h.seq === 1 && HOCH_SEQ1_VERSIEGELT) return `${spurHtml}<p class="muted"><strong>Noch versiegelt.</strong> Das Ritual der ersten Sequenz ist noch nicht freigegeben.</p>`;
    if (!st.active) acts.push(btn('start', 'Prüfung beginnen'));
    if (step?.type === 'opfer' && step.artefakte) {
      const arts = Object.keys(s.inventory).filter((id) => s.item(id)?.kind === 'artifact' && s.itemCount(id));
      more += arts.length ? `<p class="muted">Opfern: ${arts.map((id) => btn(`art:${id}`, s.item(id).name)).join(' ')}</p>` : '<p class="muted">Kein Artefakt im Gepäck.</p>';
    } else if (step?.type === 'opfer') acts.push(btn('opfer', 'Opfern'));
    if (step?.type === 'welt') acts.push(btn('welt', `${h.welt?.titel ?? 'Weltwandel'} wirken`));
    if (step?.type === 'waechter') acts.push(btn('waechter', `Den ${s.hochWaechter()?.titel ?? 'Grenzwächter'} rufen`));
    if (st.active) acts.push('<button class="small" data-hoch="abbrechen">Prüfung abbrechen</button>');
    const welt = h.welt ? `<p class="muted"><strong>Weltwandel „${esc(h.welt.titel)}“:</strong> ${esc(h.welt.text)} Er bleibt für immer und macht alle Gegner der Welt stärker.</p>` : '';
    return `<div class="seq5 seq4">${spurHtml}${welt}${more}<p>${acts.join(' ')} <span class="muted">Solo: Spieler 2 kann nicht helfen. Kämpfe zählen nur in Folge, verlieren oder fliehen heißt scheitern. ${this.hochKostenText()}</span></p></div>`;
  }

  /** Seq-4-Prüfung im Ritualblock: Regel, Knöpfe, Essenzen, Zersetzen (core/Seq4.js). */
  seq4Html(r) {
    const s = this.state;
    if (!r?.hg || s.hgPassed()) return '';
    const k = r.hg;
    const st = s.seq4();
    const btn = (act, label, enabled = true, extra = '') => `<button class="small ${enabled ? 'primary' : ''}" data-seq4="${act}" ${extra} ${enabled ? '' : 'disabled'}>${esc(label)}</button>`;
    const acts = [];
    let more = '';
    const zone = !!s.content.zones?.[s.map];
    if (k === 'laterne' && !st.siege) acts.push(btn('laterne', `Sechs Laternen aufstellen (${s.itemCount('lampenoel')}/6 Lampenöl)`, zone && s.itemCount('lampenoel') >= 6));
    if (k === 'maske' && !st.masked) acts.push(btn('maske', 'Zivilistengestalt annehmen', !s.activeArtifacts().length));
    if (k === 'maske' && st.masked) more += `<p class="muted">${itemIcon('s4ma_handschuh')} Als Niemand den Handschuh werfen: einen Pfadgänger der Sequenz 5 oder höher herausfordern.</p>`;
    if (k === 'waage' && st.stash) more += `<p class="muted">${itemIcon('s4wa_plombe')} Dein Besitz liegt verplombt im Lager und kommt nach der Prüfung zurück.</p>`;
    if (k === 'echo' && !st.active) acts.push(btn('echo', 'Taub werden'));
    if (k === 'schluessel' && !st.shadow) acts.push(btn('schatten', 'Den Schatten lösen', zone));
    if (k === 'uhr' && !st.active) acts.push(btn('uhr', 'Zeitprüfung beginnen'));
    if (k === 'waage' && !st.stash) more += `<p>Kapital: <input type="number" class="hg-kapital" min="0" max="${s.money}" step="100" value="${Math.min(s.money, 4000)}" style="width:7em"> von ${s.money} Schilling ${btn('waage', 'Allen Besitz ablegen')}</p>`;
    if (k === 'kessel') {
      const list = s.hgRecipes();
      if (list.length) more += `<ul class="steps">${list.map((e) => `<li class="${e.drunk ? 'done' : ''}">${e.drunk ? '✓' : '○'} <strong>${esc(e.name)}</strong>: ${Object.entries(e.need).map(([id, n]) => `${esc(s.item(id)?.name ?? id)} ${e.have[id]}/${n}`).join(', ')}
        ${e.drunk ? '' : `${btn(`brew:${e.i}`, 'Brauen', e.ready)} ${btn(`drink:${e.i}`, `Trinken (${e.owned})`, e.owned > 0)}`}</li>`).join('')}</ul>`;
    }
    if (k === 'moor') {
      if (!s.pathway.relikt) {
        const list = s.decayables();
        if ((st.decayed ?? []).length) more += `<p class="muted">${itemIcon('s4mo_reste')} Zersetzt: ${st.decayed.map((d) => esc(d.name)).join(', ')} (${st.decayed.length}/5)</p>`;
        more += list.length ? `<p class="muted">Zersetzbar: ${list.map((e) => btn(`decay:${e.id}`, `${e.name}${e.count > 1 ? ` ×${e.count}` : ''}`)).join(' ')}</p>` : '<p class="muted">Nichts Okkultes oder Seltenes im Gepäck.</p>';
      } else if (!st.guardian) acts.push(btn('moorwaechter', 'Den Wächter rufen', s.itemCount('s4mo_relikt') > 0 && s.itemCount('moorwasser') > 0));
    }
    if (k === 'kessel' && !s.hgRecipesUnlocked()) {
      const p = s.pathway;
      const why = p?.digestion < 100 ? s.seq4Msg('kessel', 'verdauung_fehlt') : !s.itemCount(`formel_${p?.id}_4`) ? s.seq4Msg('kessel', 'formel_fehlt') : '';
      more += `<p class="muted">${esc(why || s.seq4Msg('kessel', 'rezept_gesperrt'))}</p>`;
    }
    if (s.seq4Running()) acts.push('<button class="small" data-seq4="abbrechen">Prüfung abbrechen</button>');
    // Codex DR: Regelkarte und Vorbereitung
    const card = s.seq4Card(k);
    const rules = card?.regeln?.length ? `<p class="muted regelkarte"><strong>Regeln:</strong> ${card.regeln.map(esc).join(' · ')}</p>` : ''; // Codex DN: Pergamentrahmen (ui/s4r_regelkarte.png, 9-Slice)
    const prep = card?.vorbereitung?.length && !s.seq4Running() ? `<p class="muted"><strong>Vorbereitung:</strong> ${card.vorbereitung.map(esc).join(' ')}</p>` : '';
    const head = SEQ4_RITUAL_ICONS[k] ? itemIconBig(k === 'moor' && s.pathway.relikt ? 's4mo_relikt' : SEQ4_RITUAL_ICONS[k]) : '';
    return `<div class="seq5 seq4"><p class="desc">${head}<strong>${esc(s.seq4Name(k))}.</strong> ${esc(s.seq4Hint(k))}</p>${rules}${prep}${more}
      <p>${acts.join(' ')} <span class="muted">${esc(s.seq4Text('s4r_solo') || 'Solo: Spieler 2 schaut zu.')} Gescheitert: −17 % Verdauung, +10 Unruhe. ${esc(s.seq4Text('s4r_wiederholen'))}</span></p></div>`;
  }

  /** Seq-5-Prüfung im Ritualblock: Regel, Knöpfe, Steckbrief (core/Seq5.js). */
  seq5Html(r) {
    const s = this.state;
    if (!r?.trial) return '';
    const k = r.trial;
    const st = s.seq5();
    const done = s.seq5IsDone(k);
    const btn = (act, label, enabled = true, title = '') => `<button class="small ${enabled ? 'primary' : ''}" data-seq5="${act}" ${enabled ? '' : 'disabled'} title="${esc(title)}">${esc(label)}</button>`;
    const acts = [];
    if (!done) {
      if (k === 'laterne') acts.push(btn('laterne', `Laterne entzünden (${Math.min(LATERNEN, st.lanterns ?? 0)}/${LATERNEN})`, s.inLanternZone() && s.itemCount(LAMPENOEL) > 0, s.inLanternZone() ? `Lampenöl: ${s.itemCount(LAMPENOEL)}` : 'Nur in einem Monstergebiet'));
      if (k === 'faden') acts.push(st.kokon ? btn('spinne', 'Die Spinne locken', s.cocoonReady(), `Erst unter ${20} % Leben und Nerven`) : btn('kokon', `In den Kokon wickeln (${Math.min(KOKON_FAEDEN, s.itemCount(SPINNENFADEN))}/${KOKON_FAEDEN} Fäden)`, s.itemCount(SPINNENFADEN) >= KOKON_FAEDEN));
      if (k === 'eisen' && !st.active) acts.push(btn('eisen', 'Kampfprüfung beginnen', s.hp <= s.maxHp * 0.4, 'Erst unter 40 % Leben'));
      if (k === 'schluessel' && !st.armed) acts.push(btn('diebstahl', 'Diebstahl ansetzen', s.moneyBonusFromGear() > 1, 'Etwas mit Schillingbonus tragen'));
      if (k === 'waage' && !st.armed) acts.push(btn('handel', 'Handelsprobe beginnen', s.money >= 3000));
      if (k === 'uhr' && !st.armed) acts.push(btn('uhr', 'Zeitprüfung beginnen', s.hasWatch(), 'Eine Uhr in der Tasche'));
      const running = !!(st.armed || st.active || st.kokon || (st.lanterns ?? 0) > 0 || st.identity);
      if (running) acts.push(`<button class="small" data-seq5="abbrechen">Prüfung abbrechen</button>`);
    }
    // Codex DQ: Fortschritt als Bildleiste (Siege der Kampfprüfung, Käufe/Verkäufe, Wartezeit der Uhr)
    let marks = '';
    if (k === 'eisen' && st.active) marks = Array.from({ length: 5 }, (_, i) => artIcon('s5_eisen_hud', `sieg_${i + 1}_${i < (st.wins ?? 0) ? 'erledigt' : 'offen'}`, 1 / 8, '', `Sieg ${i + 1}`)).join('');
    if (k === 'waage' && st.armed) marks = [...[1, 2, 3].map((i) => artIcon('s5_handel_hud', `kauf_${i}_${i <= st.bought.length ? 'erledigt' : 'offen'}`, 1 / 8, '', `Kauf ${i}`)), ...[1, 2, 3].map((i) => artIcon('s5_handel_hud', `verkauf_${i}_${i <= st.sold.length ? 'erledigt' : 'offen'}`, 1 / 8, '', `Verkauf ${i}`))].join('');
    if (k === 'uhr' && st.armed) marks = /^wait/.test(st.phase ?? '') ? artAnim('s5_uhr_warten', 'play', 1 / 8) : artIcon('s5_runden_uhr', 'offen', 1 / 8);
    if (k === 'schluessel' && st.armed) marks = artIcon('s5_diebstahl_zaehler', 'stufe_0', 1 / 8, '', 'Diebstahl angesetzt');
    if (k === 'maske' && st.identity) marks = artIcon('s5_gesicht_marke_32', 0, 1 / 8, '', 'Fremdes Gesicht');
    if (marks) marks = `<p class="seq5marks">${marks}</p>`;
    const ident = k === 'maske' && st.identity ? `<p class="desc"><strong>Steckbrief:</strong> ${esc(s.identityText())}${st.convinced?.length ? ` Überzeugt: ${st.convinced.map((id) => s.content.npcs[id]?.name ?? id).join(', ')}.` : ''}</p>` : '';
    const sude = k === 'kessel' ? `<p class="muted">Eigene Sude bisher: ${(s.sudeBekannt ?? []).length}. Die Wirkung muss mindestens ${SUD_MIN_SEC} Sekunden halten und noch laufen, wenn du Ritual und Trank vollziehst.</p>` : '';
    return `<div class="seq5"><p class="desc"><strong>${esc(s.seq5Name(k))}.</strong> ${esc(s.seq5Hint(k))}</p>${marks}${ident}${sude}
      <p>${acts.join(' ')} <span class="muted">Misslingt die Prüfung: −${FAIL_PCT[k]} % Verdauung, +${FAIL_UNRUHE} Unruhe; wiederholen darfst du jederzeit.</span></p></div>`;
  }

  // --- Proben der Seq-6-Rituale (core/Proben.js) -------------------------------------------------
  openProbe() {
    const who = this.state.hasP2() ? this.invPlayer : 1;
    const r = this.state.withPlayer(who, () => this.state.startProbe(), { quiet: true });
    if (!r.ok) { this.renderNotebook(esc(r.text)); return; }
    this.probePlayer = who;
    this.renderProbe();
  }

  renderProbe(feedback = '') {
    const s = this.state;
    const pr = s.probe;
    if (!pr) { this.close(); return; }
    const acts = [];
    let body = '';
    const asking = pr.rounds.length && (pr.kind === 'faden' || pr.phase === 'fragen');
    if (pr.kind === 'uhr') {
      // Codex DQ: Taschenuhr ohne Zeiger; läuft die Frist, pulsiert der Ring
      const face = RITUAL_ART.probe_uhr ? `<span class="probe-uhr">${artIcon('probe_uhr', 0, 1 / 4)}${pr.startedAt === null ? '' : artAnim('probe_uhr_puls', 'play', 1 / 4, 'puls')}</span>` : '';
      body = face + (pr.startedAt === null
        ? `<p class="lead">${esc(pr.intro)}</p>`
        : `<p class="lead">Die Frist läuft. Halte nach <b>${pr.target} Sekunden</b> an.</p><p class="muted">Kein Zählwerk hilft dir. Nur dein Takt.</p>`);
      if (pr.startedAt === null) acts.push({ label: 'Die Frist beginnt', fn: () => s.probeStart() });
      else acts.push({ label: 'Jetzt!', fn: () => s.probeStop() });
    } else if (!asking) {
      body = `<p class="lead">${esc(pr.intro)}</p>`;
      if (pr.kind === 'echo') body += `<ul class="voices">${pr.listen.map((l) => `<li>${artAnim('probe_echo_stimme', 'spricht', 1 / 8, 'voiceico')}<b>${esc(l.who)}:</b> ${esc(l.text)}</li>`).join('')}</ul>`;
      if (pr.kind === 'moor') body += `<ul class="voices names tafeln">${pr.listen.map((n) => `<li>${moorTafel(n)}</li>`).join('')}</ul>`;
      acts.push({ label: pr.kind === 'echo' ? 'Ich habe gelauscht' : 'Ich habe sie mir eingeprägt', fn: () => s.probeListened() });
    } else {
      const round = pr.rounds[pr.step];
      body = `<p class="lead muted">${esc(pr.intro)}</p>`;
      if (pr.kind === 'moor') body += `<ul class="voices names tafeln">${pr.second.map((n) => `<li>${moorTafel(n)}</li>`).join('')}</ul>`;
      body += `<p class="lead"><b>${pr.step + 1} von ${pr.rounds.length}:</b> ${esc(round.prompt)}</p>`;
      for (const o of round.options) acts.push({ label: o, fn: () => s.probeAnswer(round.options.indexOf(o)) });
    }
    this.probeActs = acts;
    let n = 0;
    const el = this.open('probe', `
      <h3>${artIcon('probe_symbole', pr.kind, 1 / 8, 'probesym')}${esc(pr.name)} <span class="muted">Ritual für Sequenz ${pr.seq}${this.probePlayer === 2 ? ' · Spieler 2' : ''}</span></h3>
      <div class="stage probe-stage">${body}</div>
      ${pr.log?.length ? `<ul class="alog">${pr.log.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      ${feedback ? `<p class="feedback">${feedback}</p>` : ''}
      <div class="actions">${acts.map((x, i) => `<button class="small" data-act-i="${i}"><span class="key">${++n}</span> ${esc(x.label)}</button>`).join('')}
        <button data-act="leave">Abbrechen <span class="key">Esc</span></button></div>`, 'notebook auction probe');
    el.querySelectorAll('[data-act-i]').forEach((b) => { b.onclick = () => this.probePick(Number(b.dataset.actI)); });
    el.querySelector('[data-act=leave]').onclick = () => this.cancelProbe();
  }

  probePick(i) {
    const x = this.probeActs?.[i];
    if (!x) return;
    const r = this.state.withPlayer(this.probePlayer ?? 1, () => x.fn(), { quiet: true });
    if (r && r.passed !== undefined) { this.finishProbe(r); return; }
    if (r && r.ok === false) this.sfx(uiSound('probe', 'error'));
    this.renderProbe(r?.text ? esc(r.text) : '');
  }

  cancelProbe() {
    const r = this.state.withPlayer(this.probePlayer ?? 1, () => this.state.cancelProbe(), { quiet: true });
    if (r && r.passed !== undefined) { this.finishProbe(r); return; }
    this.close();
    this.openNotebook('pfad');
  }

  finishProbe(r) {
    this.sfx(worldSound('ritual', { ok: r.passed }));
    this.close();
    const aside = artAnim(r.passed ? 'probe_bestanden' : 'probe_fehlversuch', 'play', 1 / 4, 'probe-ende');
    this.showMessage(r.passed ? 'Probe bestanden' : 'Probe misslungen', r.text, { onClose: () => this.openNotebook('pfad'), aside: aside ? `<div class="probe-ende-wrap">${aside}</div>` : '' });
  }

  recipesHtml(withButtons) {
    const list = this.state.recipes();
    if (!list.length) return withButtons ? '<p class="empty">Du besitzt keine Formel. Cornelius Kittering verkauft welche.</p>' : '';
    return `<h4>Formeln</h4><ul class="recipes">${list.map((r, i) => `<li><div>${itemIconBig(r.potion)}<strong>${esc(r.name)}</strong> <span class="muted">Seq. ${r.seq}</span><br>
      ${r.ingredients.map((x) => `<span class="ing ${x.have >= x.need ? 'good' : 'muted'}">${itemIcon(x.id)}${esc(x.name)} ${x.have}/${x.need}</span>${r.rest?.replaces === x.id ? ` <span class="ing ${r.restReady ? 'good' : 'muted'}" title="Ersetzt die Hauptzutat. Der Trank schlägt öfter fehl.">oder ${itemIcon(r.rest.id)}${esc(r.rest.name)} ${r.rest.have}/${x.need}</span>` : ''}`).join(' · ')}</div>
      ${withButtons ? `<div><button class="small" data-brew="${r.formula}" ${r.ready || r.restReady ? '' : 'disabled'}><span class="key">${i + 1}</span> ${!r.ready && r.restReady ? 'Mit Rest brauen' : 'Brauen'}</button>${r.ready && r.restReady ? ` <button class="small" data-brew-rest="${r.formula}">Mit Rest brauen</button>` : ''}</div>` : ''}</li>`).join('')}</ul>`;
  }

  drink(itemId) {
    const who = this.state.hasP2() && (this.tab === 'items' || this.tab === 'pfad') ? this.invPlayer : 1;
    const r = this.as(() => this.state.drink(itemId), who);
    if (r.lost) { this.close(); return; } // Meldung kommt über 'lostcontrol'
    if (!r.ok) { this.renderNotebook(esc(r.text)); return; }
    this.close();
    const title = `${who === 2 ? 'Spieler 2: ' : ''}${this.state.item(itemId).name}`;
    if (r.ascension) this.playAscension(r.ascension, () => this.showMessage(title, r.text));
    else this.showMessage(title, r.text);
  }

  /**
   * Aufstiegs-Szene Halbgott (4), Heiliger (3), Engel (2), Erzengel (1): Lichtflut in der Pfadfarbe über dem ganzen Bild,
   * Ringe, dann das Wort in großen Lettern und der Name der Stufe. Jede Stufe ist brutaler (asc.stufe 1–4, Seb 2026-11-26):
   * mehr Ringe, Risse, Bildschütteln, Blutrot und Schwarz ab dem Engel, beim Erzengel ein Weltriss mit Umkehr der Farben.
   * Die Welt spielt dazu ihre eigenen Effekte (WorldScene). Tasten sind so lange gesperrt; danach folgt das Trankfenster.
   */
  playAscension(asc, then) {
    const color = asc.color ?? '#e8c070';
    const stufe = asc.stufe ?? 1;
    const dauer = asc.dauer ?? 4300;
    const el = document.createElement('div');
    el.className = `ascension asc-s${stufe}`;
    el.style.setProperty('--c', color);
    el.style.setProperty('--dauer', `${dauer}ms`);
    const ringe = '<i></i>'.repeat([3, 5, 8, 12][stufe - 1] ?? 3);
    const risse = stufe >= 2 ? `<div class="risse">${Array.from({ length: [0, 6, 10, 16][stufe - 1] }, (_, i) => `<b style="--w:${(i * 137) % 360}deg;--d:${(0.25 + (i % 5) * 0.18).toFixed(2)}s"></b>`).join('')}</div>` : '';
    el.innerHTML = `${risse}<div class="rings">${ringe}</div><div class="words"><span class="rank">Sequenz ${asc.seq}</span><strong>${esc(asc.title)}</strong><span class="name">${esc(asc.name ?? '')}</span></div>`;
    this.root.appendChild(el);
    if (stufe >= 2) this.root.classList.add(`asc-beben${stufe}`);
    this.keysBlockedUntil = performance.now() + dauer - 100;
    setTimeout(() => el.classList.add('fade'), dauer - 700);
    setTimeout(() => { el.remove(); this.root.classList.remove(`asc-beben${stufe}`); then?.(); }, dauer);
  }

  /** Braukessel: wer ihn bedient (Spieler 2 per Enter), braut aus seiner eigenen Tasche. */
  openBrew(feedback = '') {
    this.state.withPlayer(this.actor, () => this.renderBrew(feedback), { quiet: true });
  }

  renderBrew(feedback) {
    const list = this.state.recipes();
    this.brewList = list;
    const el = this.open('brew', `
      <h3>Braukessel${this.state.hasP2() ? ` <span class="muted">für Spieler ${this.state.acting}</span>` : ''}</h3>
      <p class="lead">Der Kessel blubbert über einem Kohlebecken. Wähle eine Formel. Die Zutaten werden verbraucht.</p>
      ${this.recipesHtml(true)}
      ${this.sudHtml()}
      <div class="feedback">${feedback}</div>
      <div class="actions"><button data-act="close">Schließen <span class="key">Esc</span></button></div>`, 'notebook brew');
    el.querySelectorAll('[data-brew]').forEach((b) => { b.onclick = () => this.brew(b.dataset.brew); });
    el.querySelectorAll('[data-brew-rest]').forEach((b) => { b.onclick = () => this.brew(b.dataset.brewRest, { useRest: true }); });
    el.querySelectorAll('[data-sud-add]').forEach((b) => { b.onclick = () => {
      if ((this.sudPick ??= []).length < SUD_MAX_ZUTATEN) { this.sudPick.push(b.dataset.sudAdd); this.sfx('sud_zutat', { variant: sudZutatVariant(b.dataset.sudAdd, this.state.item(b.dataset.sudAdd)) }); } // DS: Pulver, Kraut oder Flüssigkeit
      this.openBrew('');
    }; });
    el.querySelectorAll('[data-sud-rm]').forEach((b) => { b.onclick = () => { this.sudPick?.splice(Number(b.dataset.sudRm), 1); this.openBrew(''); }; });
    el.querySelector('[data-sud-brew]')?.addEventListener('click', () => this.brewSud());
    el.querySelector('[data-act=close]').onclick = () => this.close();
  }

  /** Freies Brauen (Pfad des Kessels ab Sequenz 6, core/Sude.js): bis zu drei Zutaten ins leere Gefäß. */
  sudHtml() {
    const s = this.state;
    if (!s.freeBrewUnlocked()) return s.pathway?.id === 'kessel' ? `<p class="muted">${esc(s.freeBrewBlock())}</p>` : '';
    const pick = (this.sudPick ??= []).filter((id) => s.itemCount(id) > 0);
    this.sudPick = pick;
    const used = {};
    for (const id of pick) used[id] = (used[id] ?? 0) + 1;
    const ingredients = s.sudIngredients().filter((z) => z.count > (used[z.id] ?? 0));
    const known = s.knownSude();
    const vessels = s.itemCount(LEERES_GEFAESS);
    return `<div class="sud"><h4>Eigener Sud <span class="muted">ohne Formel · bis zu ${SUD_MAX_ZUTATEN} Zutaten · leere Gefäße: ${vessels}</span></h4>
      ${this.sudWindow(pick, vessels)}
      <p class="muted">Was zusammenpasst, wird ein Sud mit Wirkung; was nicht passt, ein Trüber Sud. Jedes neue Rezept gilt als eigene Schöpfung.</p>
      <p>Im Kessel: ${pick.length ? pick.map((id, i) => `<button class="small" data-sud-rm="${i}" title="Herausnehmen">${itemIcon(id)}${esc(s.item(id).name)} ✕</button>`).join(' ') : '<span class="muted">nichts</span>'}
        <button class="small ${pick.length && vessels ? 'primary' : ''}" data-sud-brew="1" ${pick.length && vessels ? '' : 'disabled'}>Abfüllen</button></p>
      <ul class="choices giftlist">${ingredients.map((z) => `<li><button data-sud-add="${z.id}" ${pick.length >= SUD_MAX_ZUTATEN ? 'disabled' : ''}>${itemIcon(z.id)}${esc(z.name)} <span class="muted">×${z.count - (used[z.id] ?? 0)}</span></button></li>`).join('') || '<li class="empty">Keine Zutaten in der Tasche.</li>'}</ul>
      ${known.length ? `<h4>${artIcon('sud_rezeptbuch', 0, 1 / 16)}Deine Rezepte</h4><ul class="steps">${known.map((k) => `<li>${itemIcon(k.item)}<strong>${esc(k.name)}</strong>: ${k.zutaten.map((z) => esc(z.name)).join(' + ')} <span class="muted">(${esc(sudEffectText(s.item(k.item), buffLabel))})</span></li>`).join('')}</ul>` : ''}</div>`;
  }

  /**
   * Codex DQ: das Kesselfenster (160x96) mit drei Zutatenplätzen, dem Gefäß und dem Sud im Kessel.
   * Ruhig, solange nichts drin ist; brodelt mit Zutaten; nach dem Abfüllen kurz „gelungen“ bzw. der Pfusch.
   */
  sudWindow(pick, vessels) {
    const e = RITUAL_ART.sud_kessel_fenster;
    if (!e) return '';
    const k = 1 / 5;
    const at = (name, inner) => {
      const r = e.regions?.[name];
      return r ? `<span class="sudslot" style="left:${r[0] * k}em;top:${r[1] * k}em;width:${r[2] * k}em;height:${r[3] * k}em">${inner}</span>` : '';
    };
    const last = this.sudLast;
    this.sudLast = null;
    const brew = last === 'pfusch' ? artAnim('sud_kessel_pfusch', 'play', k) : artAnim('sud_kessel_blubbern', last === 'ok' ? 'gelungen' : pick.length ? 'brodelt' : 'ruhig', k);
    return `<div class="sudfenster" style="width:${e.sw * k}em;height:${e.sh * k}em;background-image:url(./sprites/${e.file});background-size:100% 100%">
      ${[0, 1, 2].map((i) => at(`zutat_${i + 1}`, pick[i] ? itemIcon(pick[i]) : '')).join('')}
      ${at('gefaess', last === 'ok' ? artAnim('sud_abfuellen', 'play', k / 1.6) : vessels ? itemIcon(LEERES_GEFAESS) : '')}
      ${at('kessel_inhalt', brew)}</div>`;
  }

  brewSud() {
    const r = this.as(() => this.state.brewSud(this.sudPick ?? []));
    this.sudLast = r.ok ? (r.recipe ? 'ok' : 'pfusch') : null; // Codex DQ: gelungen oder Trüber Sud im Kesselfenster
    // DS: gelungen (heller Dampf) oder Trüber Sud (Asche), danach fließt er ins Glas
    if (r.ok) sudSounds(r).forEach(([id, ms]) => (ms ? setTimeout(() => this.sfx(id), ms) : this.sfx(id)));
    else this.sfx(worldSound('brew', r));
    this.scene?.playBrewFx?.(r.ok);
    if (r.ok) this.sudPick = [];
    this.openBrew(`<span class="${r.ok ? 'good' : ''}">${esc(r.text)}</span>`);
  }

  brew(formulaId, opts = {}) {
    const r = this.as(() => this.state.brew(formulaId, opts));
    this.sfx(worldSound('brew', r));
    this.scene?.playBrewFx?.(r.ok);
    this.openBrew(`<span class="${r.ok ? 'good' : ''}">${esc(r.text)}</span>`);
  }
}
