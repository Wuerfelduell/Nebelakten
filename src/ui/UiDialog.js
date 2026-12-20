// Teil der HTML-Oberfläche (Klasse Ui, src/ui/Ui.js): Gespräche, Geschenke, Moor- und Maskenwahl.
// Die Methoden werden per mixin() auf Ui.prototype übertragen; „this“ ist immer die Ui.
import { uiSound, worldSound } from '../core/sounds.js';
import { FAIL_PCT } from '../core/Seq5.js';
import { AK_FIGURES, VM_FIGUREN_8, inspectUrl, choiceRisk, riskOf } from '../world/assets.js';
import { guessMood } from '../core/Moods.js';
import { GIFT_KINDS } from '../core/Relations.js';
import { galerieMerke } from '../core/Galerie.js';
import { advice } from '../core/Guide.js';
import { getLang } from '../core/I18n.js';
import { PAKT_TEXT } from '../data/geruechte.js';
import {
  itemIcon, lonerBar, lonerMood, relationMood, relationBadge, portrait, wantedImg, sceneImg, riskIcon, RISK_TITLES, uiSprite, esc, paragraphs,
} from './uiShared.js';

/** Höchstens so viele Antworten auf einmal (Tasten 1–9), sonst Seiten mit je PRO_SEITE Fragen. */
export const MAX_ANTWORTEN = 9;
export const PRO_SEITE = 7;
export const WEITERE_FRAGEN = 'Weitere Fragen …';
export const VORIGE_FRAGEN = 'Zurück zu den ersten Fragen …';

/** Menüknoten eines Gesprächs (Start- oder Hub-Knoten): dorthin führen die Fragen zurück. */
export function dialogMenu(tree) {
  return tree.nodes.start ? 'start' : typeof tree.start === 'string' && tree.nodes[tree.start] ? tree.start : 'hub';
}

export class UiDialog {
  // --- Dialoge --------------------------------------------------------------

  openDialogue(npc, onClose) {
    const tree = this.state.content.dialogues[npc.dialogue];
    if (!tree) throw new Error(`Dialog fehlt: ${npc.dialogue}`);
    this.dialogue = { npc, tree, onClose, greeted: false };
    this.showNode(npc.start ?? this.state.pick(tree.start)); // CN: `start` erzwingt einen Knoten (Fahndung)
  }

  showNode(nodeId) {
    const s = this.state;
    const { npc, tree } = this.dialogue;
    const node = tree.nodes[nodeId];
    if (!node) throw new Error(`Dialogknoten fehlt: ${npc.dialogue}.${nodeId}`);
    // Textvariante vor den Effekten wählen (Merker wie „schon getroffen“ gelten erst ab dem nächsten Gespräch)
    // Seb 2026-12-02: Wer im selben Gespräch (wieder) ins Menü kommt, wird nicht noch einmal begrüßt, auch wenn das
    // Gespräch mit einem anderen Knoten begann (Greta erzählt zuerst, dann „Noch etwas anderes …“).
    const istMenu = nodeId === dialogMenu(tree);
    const erneut = !!this.dialogue.seen?.has(nodeId) || (istMenu && !!this.dialogue.seen?.size);
    (this.dialogue.seen ??= new Set()).add(nodeId);
    const frueher = !erneut && !!s.seenNodes?.has(`${npc.dialogue}.${nodeId}`); // schon in einem früheren Gespräch hier gewesen
    // Menü einer Person: bei der Rückkehr nur kurz nachfragen statt die Begrüßung zu wiederholen
    const auto = istMenu && !!npc.id && !npc.item && !!s.content.npcs?.[npc.id];
    const nodeText = this.as(() => s.nodeText(node, { erneut, frueher, auto }));
    this.sfx(uiSound('dialogue', 'dialog'), { volume: 0.7 });
    if (s.map === 'reise_landstrasse' && !this.dialogue.greeted) this.music?.cue?.('ls_ereignis', 45); // CL: Reiseereignis auf der Landstraße
    this.as(() => s.applyEffects(node, { nodeKey: `${npc.dialogue}.${nodeId}`, commandId: `${npc.dialogue}.${nodeId}@${Date.now()}` })); // BG: jeder bestätigte Schritt ist ein eigener Befehl
    if (node.combat) { this.dialogue.combat = true; if (npc.id && !node.kein_groll) s.hostileAfterFight(npc.id, node.combat); }
    s.visitNode(npc.dialogue, nodeId);
    let text = nodeText;
    // Beziehung: ein Begrüßungssatz je Stimmung, einmal pro Gespräch (nicht für Fundstücke und Objekte)
    if (!this.dialogue.greeted && npc.id && !npc.item) {
      this.dialogue.greeted = true;
      const g = s.greeting(npc.id);
      if (g) text = `${g}\n\n${text}`;
    }
    if (node.pathway_report) text += `\n\n${s.pathwayReport()}`;
    if (this.dialogue.prefix) { text = `${this.dialogue.prefix}\n\n${text}`; this.dialogue.prefix = null; }
    if (node.rank) {
      const r = s.rank();
      const next = s.nextRank();
      text += `\n\nRang: ${r.name} (Ansehen ${s.honor}). ${r.text}${next ? `\n\nNächster Rang: ${next.name} ab ${next.min}. ${next.text}` : ''}`;
    }
    // Rat der Inspektorin: konkrete Hinweise, wo man schauen und wen man fragen soll (Guide.advice)
    // Zitate im Rat stehen schon in „…“: auf Deutsch innen halbe Anführungszeichen (‚…‘), sonst las sich das als „Fall 1, als Nächstes: „Reise …“.“
    // Englisch bleibt unberührt, das Wörterbuch kennt die Sätze mit „…“.
    const innen = getLang() === 'de' ? (l) => l.replace(/„/g, '‚').replace(/“/g, '‘') : (l) => l;
    if (node.hint) text += `\n\n${advice(s, npc.id).map((l) => `„${innen(l)}“`).join('\n\n')}`;
    // Nur offene Optionen (Seb 2026-11-13): gesperrte Fragen samt Erklärung nehmen zu viel Platz weg, Tipps gibt Marlowe
    const choices = [];
    // Untermenü (Seb 16.12.): eine Sammelfrage erscheint nur, wenn darin gerade etwas zu fragen ist (`zurueck` zählt nicht)
    const offen = (c) => s.meets(c) && (!c.untermenue || (tree.nodes[c.next]?.choices ?? []).some((u) => !u.zurueck && s.meets(u)));
    this.as(() => { for (const c of node.choices ?? []) if (offen(c)) choices.push({ ...c }); }); // Bedingungen gelten für den Spieler, der das Gespräch führt
    // Beziehung: Geschenke im Menü einer Figur (Start- oder Hub-Knoten), vor der letzten Option
    const menu = nodeId === dialogMenu(tree);
    if (menu && npc.id && !npc.item && s.content.npcs[npc.id] && !node.ending && !node.combat && (node.choices ?? []).length) {
      if (s.giftMatters(npc.id)) choices.splice(Math.max(0, choices.length - 1), 0, { text: 'Etwas schenken …', gift: true }); // nur wo es etwas bringt
      // Seq-5-Rituale: dem Bürger eine Erinnerung nehmen (Moor), als gestohlene Identität auftreten (Maske)
      if (this.as(() => s.canTakeMemory(npc.id))) choices.splice(Math.max(0, choices.length - 1), 0, { text: 'Eine Erinnerung nehmen …', moor: true });
      // Geistsicht (Seb 2026-11-27): wer die Aura sieht, kann nach dem Pfad fragen
      if (this.as(() => s.canAskPfad?.(npc.id))) choices.splice(Math.max(0, choices.length - 1), 0, { text: 'Nach dem Pfad fragen …', pfad: true });
      // Gerüchte beim Wirt (core/Geruechte.js): ein Getränk, ein Gerücht je Versorgungstakt
      const ger = this.as(() => s.gerFrage?.(npc.id));
      if (ger) choices.splice(Math.max(0, choices.length - 1), 0, { text: ger, geruecht: true });
      const pakt = this.as(() => s.paktFrage?.(npc.id)); // Koop-Pakt: nur zu zweit
      if (pakt) choices.splice(Math.max(0, choices.length - 1), 0, { text: pakt, pakt: true });
      if (this.as(() => s.canImpersonate(npc.id))) choices.splice(Math.max(0, choices.length - 1), 0, { text: `Als ${this.as(() => s.maskeIdentity())?.name ?? '…'} auftreten …`, maske: true });
      this.dialogue.menuNode = nodeId;
    }
    if (choices.filter((c) => !c.locked).length === 0) choices.push({ text: node.ending ? 'Weiter' : 'Ende' });
    this.dialogue.alle = choices;
    this.dialogue.seite = 0;
    const face = portrait(npc.id, node.mood ?? lonerMood(this.state, npc.id) ?? relationMood(this.state, npc.id) ?? (AK_FIGURES.has(npc.id) || VM_FIGUREN_8.includes(npc.id) ? guessMood(node.text) : undefined));
    if (face && npc.id && !npc.item) galerieMerke('figuren', npc.id, { name: npc.name, role: npc.role }); // Galerie: Figur getroffen
    // Paket H: Nahansicht beim Untersuchen, verflucht bei Schaden oder Kampf; Risiko-Effekt über dem Bild
    const risk = npc.item ? riskOf(node) : null;
    const closeup = npc.item && inspectUrl(npc.item)
      ? `<img class="scene inspect" src="${inspectUrl(npc.item, risk === 'curse' || risk === 'ambush')}" alt="" onerror="this.remove()">` : '';
    if (risk) this.scene?.playRiskFx?.(risk);
    if (npc.item && nodeId !== tree.start) this.scene?.playInspect?.(risk === 'curse' || risk === 'ambush' ? 'flinch' : risk === 'bonus_clue' ? 'note' : risk === 'unrest' ? 'clutch_head' : 'read');
    this.dialogue.kopf = `${closeup || sceneImg(node.scene)}${wantedImg(node.wanted, node.wanted_caught)}<div class="dlg-kopf">${face}
      <div class="speaker">${esc(npc.name)} <span class="role">${esc(npc.role ?? '')}</span>${relationBadge(this.state, npc.id)}</div>${lonerBar(this.state, npc.id)}
      <div class="text">${paragraphs(text)}</div></div>`;
    this.dialogue.klasse = `dialogue gespraech${face ? ' with-portrait' : ''}`; // gespraech: Fenster bleibt im Bild (Text und Antworten scrollen)
    this.zeigeAntworten();
  }

  /**
   * Sicherheitsnetz (Seb 16.12.): Mehr als 9 Antworten passen nicht auf die Tasten 1–9 und lassen die Liste scrollen.
   * Dann zeigt eine Seite höchstens 7 Fragen, „Weitere Fragen …“ und den Abschied bzw. „Zurück …“.
   */
  zeigeAntworten() {
    const d = this.dialogue;
    const alle = d.alle;
    let choices = alle;
    if (alle.length > MAX_ANTWORTEN) {
      const abschied = alle[alle.length - 1];
      const mitte = alle.slice(0, -1);
      const seiten = Math.ceil(mitte.length / PRO_SEITE);
      d.seite = Math.min(d.seite, seiten - 1);
      choices = mitte.slice(d.seite * PRO_SEITE, (d.seite + 1) * PRO_SEITE);
      if (d.seite < seiten - 1) choices.push({ text: WEITERE_FRAGEN, blaettern: 1 });
      choices.push(d.seite > 0 ? { text: VORIGE_FRAGEN, blaettern: -1 } : abschied);
    }
    d.choices = choices;
    let n = 0;
    const el = this.open('dialogue', `${d.kopf}
      <ol class="choices">${choices.map((c, i) => (c.locked
        ? `<li><button disabled class="locked">${uiSprite('locked', /^Rang/.test(c.locked) ? 'schloss' : 'gespraech', 1 / 16, 'lockico')}${esc(c.text)} <span class="lockinfo">${esc(c.locked)}</span></button></li>`
        : `<li><button data-i="${i}"><span class="key">${++n}</span> ${choiceRisk(c.text) ? riskIcon(choiceRisk(c.text), RISK_TITLES[choiceRisk(c.text)]) : ''}${esc(c.text)}${c.note ? `<span class="lockinfo note">${esc(c.note)}</span>` : ''}</button></li>`)).join('')}</ol>`, d.klasse);
    this.dialogue.keyMap = choices.map((c, i) => (c.locked ? null : i)).filter((i) => i !== null);
    el.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => this.choose(Number(b.dataset.i)); });
  }

  choose(i) {
    const choice = this.dialogue?.choices[i];
    if (!choice || choice.locked) return;
    if (choice.blaettern) { this.dialogue.seite += choice.blaettern; this.sfx(uiSound('dialogue', 'dialog'), { volume: 0.5 }); this.zeigeAntworten(); return; }
    if (choice.gift) { this.openGift(); return; }
    if (choice.moor) { this.openMoor(); return; }
    if (choice.maske) { this.openMaske(); return; }
    if (choice.geruecht) {
      const r = this.as(() => this.state.hoereGeruecht(this.dialogue.npc.id));
      if (!r.repeat) this.sfx(uiSound('dialogue', r.ok ? 'ok' : 'error'), { volume: 0.6 });
      this.dialogue.prefix = r.text;
      this.showNode(this.dialogue.menuNode);
      return;
    }
    if (choice.pakt) {
      const stand = this.as(() => this.state.paktStand());
      if (stand) { this.dialogue.prefix = stand; this.showNode(this.dialogue.menuNode); } else this.openPakt();
      return;
    }
    if (choice.pfad) {
      const r = this.as(() => this.state.askPfad(this.dialogue.npc.id));
      this.dialogue.prefix = r.text;
      this.showNode(this.dialogue.menuNode);
      return;
    }
    if (choice.repair) { const { onClose } = this.dialogue; this.dialogue = null; onClose?.(); this.openRepair('', choice.repair === 'maud' ? 'maud' : 'flickerin'); return; }
    if (choice.shop || choice.vault || choice.expert || choice.auction || choice.signal_station) {
      const { onClose } = this.dialogue;
      this.dialogue = null;
      onClose?.();
      if (choice.signal_station) this.openSignalStation(choice.signal_station); // BN
      else if (choice.auction) this.openAuction(choice.auction);
      else if (choice.shop) this.openShop(choice.shop, choice.shop_mode === 'sell' && this.state.merchant(choice.shop)?.buys ? 'sell' : 'buy'); // shop_mode: 'sell' öffnet gleich den Ankauf
      else if (choice.vault) this.openVault();
      else this.openExpert();
      return;
    }
    const next = this.as(() => this.state.pick(choice.next));
    if (next) {
      this.showNode(next);
      return;
    }
    const { onClose, combat } = this.dialogue;
    this.dialogue = null;
    this.close();
    onClose?.({ combat: !!combat });
  }

  /** Beziehung: etwas aus der eigenen Tasche verschenken; danach zurück ins Gespräch. */
  openGift(feedback = '') {
    const s = this.state;
    const { npc } = this.dialogue;
    const items = this.as(() => s.giftOptions(npc.id));
    const who = s.hasP2() ? ` <span class="muted">aus der Tasche von Spieler ${this.actor}</span>` : '';
    const tastes = s.giftTastes(npc.id);
    const known = tastes.kinds.map((k) => GIFT_KINDS[k] ?? k).join(', ');
    const FIT = { mag: ['gefällt', 'fit-mag'], wertvoll: ['wertvoll', 'fit-wert'], hass: ['verhasst', 'fit-hass'], nein: ['', ''] };
    const tag = (it) => (FIT[it.fit]?.[0] ? `<span class="fittag ${FIT[it.fit][1]}">${FIT[it.fit][0]}</span>` : '');
    const el = this.open('gift', `${portrait(npc.id, relationMood(s, npc.id))}
      <div class="speaker">${esc(npc.name)} <span class="role">${esc(npc.role ?? '')}</span>${relationBadge(s, npc.id)}</div>
      <h3>Etwas schenken${who}</h3>
      <p class="tastes">Hat ein Auge für <b>${esc(known)}</b>${s.relationRules().geschenk_wert ? `; Wertvolles (ab ${s.relationRules().geschenk_wert} Schilling) nimmt jeder an` : ''}. Zählt bis zu ${s.relationRules().geschenk_max} Mal${(s.gifts[npc.id] ?? 0) ? ` (${Math.min(s.gifts[npc.id], s.relationRules().geschenk_max)} schon)` : ''}.</p>
      ${feedback ? `<div class="feedback">${esc(feedback)}</div>` : ''}
      <ul class="choices giftlist">${!s.giftMatters(npc.id) ? '<li class="empty">Ein weiteres Geschenk bringt hier gerade nichts mehr.</li>' : items.map((it, i) => `<li><button data-gift="${it.id}" class="${it.fit}">${i < 9 ? `<span class="key">${i + 1}</span> ` : ''}${itemIcon(it.id)}${esc(it.name)} <span class="muted">×${it.count}</span>${tag(it)}</button></li>`).join('') || '<li class="empty">Du hast nichts, was du verschenken könntest.</li>'}</ul>
      <div class="actions"><button data-act="back">Zurück <span class="key">Esc</span></button></div>`, `dialogue with-portrait gift`);
    this.giftIds = s.giftMatters(npc.id) ? items.map((it) => it.id) : []; // Wirkung erreicht: nichts mehr anbieten
    el.querySelectorAll('[data-gift]').forEach((b) => { b.onclick = () => this.giveGift(b.dataset.gift); });
    el.querySelector('[data-act=back]').onclick = () => this.closeGift();
  }

  giveGift(itemId) {
    const r = this.as(() => this.state.giveGift(this.dialogue.npc.id, itemId));
    this.sfx(worldSound('gift', r));
    this.openGift(r.text);
  }

  /** Zurück ins Menü der Figur (ohne neue Begrüßung). */
  closeGift() {
    this.showNode(this.dialogue.menuNode);
  }

  /** Koop-Pakt beim Wirt (core/Geruechte.js): drei Schwüre für den nächsten Elite- oder Bosskampf zu zweit. */
  openPakt() {
    const s = this.state;
    const { npc } = this.dialogue;
    const liste = s.paktListe();
    const el = this.open('pakt', `${portrait(npc.id, relationMood(s, npc.id))}
      <div class="speaker">${esc(npc.name)} <span class="role">${esc(npc.role ?? '')}</span>${relationBadge(s, npc.id)}</div>
      <h3>${esc(PAKT_TEXT.titel[0])}</h3>
      <p class="tastes">${esc(PAKT_TEXT.erklaerung[0])}</p>
      <ul class="choices giftlist">${liste.map((p, i) => `<li><button data-pakt="${p.id}"><span class="key">${i + 1}</span> <b>${esc(p.name)}</b><br><span class="muted">${esc(p.bedingung)}</span></button></li>`).join('')}</ul>
      <div class="actions"><button data-act="back">${esc(PAKT_TEXT.zurueck[0])} <span class="key">Esc</span></button></div>`, 'dialogue with-portrait gift');
    this.paktIds = liste.map((p) => p.id);
    el.querySelectorAll('[data-pakt]').forEach((b) => { b.onclick = () => this.paktPick(b.dataset.pakt); });
    el.querySelector('[data-act=back]').onclick = () => this.closeGift();
  }

  paktPick(id) {
    const r = this.as(() => this.state.paktSchliessen(id));
    this.sfx(uiSound('dialogue', r.ok ? 'ok' : 'error'), { volume: 0.6 });
    this.dialogue.prefix = r.text || null;
    this.showNode(this.dialogue.menuNode);
  }

  // --- Seq-5-Rituale im Gespräch (core/Seq5.js) ----------------------------------------------------
  /** Moor: der Bürger bietet drei Erinnerungen an; die seiner Herkunft darf man nicht nehmen. */
  openMoor() {
    const s = this.state;
    const { npc } = this.dialogue;
    const mems = this.as(() => s.moorMemories(npc.id));
    this.moorCount = mems.length;
    const el = this.open('moor', `${portrait(npc.id, relationMood(s, npc.id))}
      <div class="speaker">${esc(npc.name)} <span class="role">${esc(npc.role ?? '')}</span>${relationBadge(s, npc.id)}</div>
      <h3>Eine Erinnerung nehmen</h3>
      <p class="tastes">Du hältst das leere Gefäß unter dem Tisch und lässt ${esc(npc.name)} reden. Drei Dinge kommen zur Sprache. Eines davon ist die Herkunft, und die bewahrt das Moor: Greifst du danach, springt das Glas. Hör genau hin.</p>
      <ul class="choices giftlist">${mems.map((m, i) => `<li><button data-mem="${i}"><span class="key">${i + 1}</span> „${esc(m.text[0].toUpperCase() + m.text.slice(1))}“</button></li>`).join('')}</ul>
      <div class="actions"><button data-act="back">Doch nicht <span class="key">Esc</span></button></div>`, 'dialogue with-portrait gift');
    el.querySelectorAll('[data-mem]').forEach((b) => { b.onclick = () => this.moorPick(Number(b.dataset.mem)); });
    el.querySelector('[data-act=back]').onclick = () => this.closeGift();
  }

  moorPick(i) {
    const { npc } = this.dialogue;
    const r = this.as(() => this.state.takeMemory(npc.id, i));
    if (!r.ok && r.passed === undefined) { this.openMoor(); this.toast(r.text, 'bad'); return; }
    this.sfx(worldSound('ritual', r));
    this.dialogue = null;
    this.close();
    this.showMessage(r.passed ? 'Die Erinnerung ist im Glas' : 'Das Glas springt', r.text);
  }

  /** Maske: zwei Fragen zum Steckbrief der gestohlenen Identität. */
  openMaske() {
    const s = this.state;
    const { npc } = this.dialogue;
    if (!s.maskeQuiz || s.maskeQuiz.npc !== npc.id) {
      const r = this.as(() => s.startImpersonation(npc.id));
      if (!r.ok) { this.closeGift(); return; }
    }
    const quiz = s.maskeQuiz;
    const round = quiz.rounds[quiz.step];
    this.maskeOptions = round.options;
    const el = this.open('maske', `${portrait(npc.id, relationMood(s, npc.id))}
      <div class="speaker">${esc(npc.name)} <span class="role">${esc(npc.role ?? '')}</span>${relationBadge(s, npc.id)}</div>
      <h3>Als ${esc(this.as(() => s.maskeIdentity())?.name ?? '')} auftreten <span class="muted">Frage ${quiz.step + 1} von ${quiz.rounds.length}</span></h3>
      <p class="tastes">${esc(npc.name)} mustert dich. ${esc(round.prompt)}</p>
      <p class="muted">Eine falsche Antwort, und die Maske fällt: −${FAIL_PCT.maske} % Verdauung, und alle, die du angesprochen hast, misstrauen dir für immer.</p>
      <ul class="choices giftlist">${round.options.map((o, i) => `<li><button data-opt="${i}"><span class="key">${i + 1}</span> ${esc(o)}</button></li>`).join('')}</ul>
      <div class="actions"><button data-act="back">${quiz.step > 0 ? 'Verstummen (gilt als enttarnt)' : 'Doch nicht'} <span class="key">Esc</span></button></div>`, 'dialogue with-portrait gift');
    el.querySelectorAll('[data-opt]').forEach((b) => { b.onclick = () => this.maskePick(Number(b.dataset.opt)); });
    el.querySelector('[data-act=back]').onclick = () => this.cancelMaske();
  }

  maskePick(i) {
    const r = this.as(() => this.state.answerImpersonation(i));
    if (!r.ok && r.passed === undefined) return;
    if (r.next) { this.sfx(uiSound('probe', 'ok')); this.openMaske(); return; }
    this.sfx(worldSound('ritual', r));
    this.dialogue = null;
    this.close();
    this.showMessage(r.passed ? 'Die Maske hält' : 'Die Maske fällt', r.text);
  }

  cancelMaske() {
    const r = this.as(() => this.state.cancelImpersonation());
    if (r?.passed === false) { this.dialogue = null; this.close(); this.showMessage('Die Maske fällt', r.text); return; }
    this.closeGift();
  }
}
