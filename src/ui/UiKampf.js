// Teil der HTML-Oberfläche (Klasse Ui, src/ui/Ui.js): Kampffenster: Anzeige, Menü, Schadenszahlen, Kampfende.
// Die Methoden werden per mixin() auf Ui.prototype übertragen; „this“ ist immer die Ui.
import { ruleBlockSound } from '../core/sounds.js';
import { isPrecise } from '../core/Combat.js';
import { FORM_KAMPF_RUNDEN } from '../core/Pathways.js';
import { translateNow } from '../core/I18n.js';
import { ptmKampfHinweis } from './PlaytestUi.js';
import { KAMPF_TIPP, kampfTippFaellig, tippGezeigt } from '../core/Einstiegstipps.js';
import { einstiegsTippsAn, zugang } from '../core/Zugang.js';
import { itemRarity, hiddenLoot } from '../core/Loot.js';
import { factionEmblemUrl } from '../world/assets.js';
import {
  AOE_NOTE, itemIcon, itemIconBig, artIcon, formFaceIcon, turnFace, skillIconBig, statusIcon, sceneImg, uiSprite, touchIcon, damageDigits, hudMeter, lootHtml, esc, paragraphs, LOOT_ICONS,
  werteIcon,
} from './uiShared.js';
import { fotoStart } from './Fotomodus.js';
import { BOSS_SZENEN_KAEMPFE, bossSzeneFlag } from '../data/bossSzenen.js';
import { intentText, previewShort, previewHtml, tipText, BASICS } from './kampfAnzeige.js';

/** Symbol einer Gegnerabsicht als Pixel-Icon (die Pixelschrift kennt ⚔ und Co. nicht). */
/**
 * Seb 2026-12-03: Gegnerabsicht („Nächster Angriff“) und Rundenzahl nur noch auf Leicht. Auf den anderen Graden bleibt die Warnung
 * im Moment des Angriffs (Ansage „nicht parierbar“, Ringfarbe, Warnklang) und das Abzeichen „⚡ lädt auf“ für den Aufladeschlag.
 */

/** Pfadgestalt am Spielerfeld: „Gestalt N“ mit verbleibenden Runden, solange sie hält; danach blass „Gestalt 0“ (in diesem Kampf verbraucht). */
function gestaltStatus(c, n, st) {
  const g = c.formInfo?.(n);
  if (!g) return '';
  if (g.active) return st(`<span class="cb-gestalt">Gestalt ${g.left}</span>`, tipText('gestalt', g.left));
  return g.used ? st('<span class="cb-gestalt muted">Gestalt 0</span>', tipText('gestalt_weg')) : '';
}

export const kampfHilfe = (c) => (c?.state?.grad?.() ?? 'normal') === 'leicht';

const intentIcon = (it) => ({
  attack: uiSprite('bmenu', 'attack', 1 / 16, 'intent-ico'), act: uiSprite('bmenu', 'skill', 1 / 16, 'intent-ico'),
  stunned: statusIcon('betaeubt'), confused: statusIcon('verwirrt'),
}[it.kind] ?? `<b class="intent-ico">${esc(it.icon)}</b>`);

export class UiKampf {
  // --- Kampf -----------------------------------------------------------------

  openCombat(scene) {
    this.combatScene = scene;
    // Splitscreen im Pfadviertel: Kampfmenü nur in der Hälfte des Kämpfers; kämpft Spieler 2, liest es seine Werte (p2View)
    this.combatMenuOpen = null;
    this.modal = 'combat';
    this.setPrompt(null);
    if (this.isHalf) { this.box.classList.add('in-combat'); this.root.classList.add(`cb${this.isHalf}`); } // Splitscreen: nur diese Hälfte zeigt den Kampf
    else this.root.classList.add('in-combat');
    this.layer.innerHTML = `
      <div class="combat">
        <div class="cb-enemy">${turnFace(scene.encounterId)}<div class="cb-name"></div><div class="bar big"><div class="efill"></div></div><div class="hudbar enemy"></div><div class="cb-intent"></div><div class="cb-tags"></div><div class="cb-foes"></div></div>
        <div class="cb-turn"></div><div class="cb-target hidden">${uiSprite('hud', 'target0', 1 / 6, 'reticle')}</div>
        <div class="cb-msg"><div class="cb-lehre"></div><div class="cb-text"></div><div class="cb-help"></div></div>
        <div class="cb-legend hidden"></div>
        <div class="cb-bottom">
          <div class="cb-order"></div>
          <div class="cb-players">${Object.keys(scene.combat.fighters).map((n) => `
          <div class="cb-player" data-p="${n}">
            <div class="cb-name">${turnFace(n === '2' ? this.state.p2Look() : 'player')}${scene.combat.duo ? `Spieler ${n}` : 'Du'} <span class="cb-status"></span></div>
            <div class="meter">${werteIcon('leben', 1 / 6)}<span>Leben</span><div class="bar"><div class="pfill"></div></div><span class="hudbar hp"></span><em class="cb-hp"></em></div>
            <div class="meter">${werteIcon('nerven', 1 / 6)}<span>Nerven</span><div class="bar"><div class="nfill"></div></div><span class="hudbar nerves"></span></div>
            <div class="cb-ap">${werteIcon('konzentration', 1 / 6)}<span>Konzentration</span> <span class="pips"></span></div>
          </div>`).join('')}</div>
          <div class="cb-menu"></div>
        </div>
        <div class="cb-touch">
          <button class="cb-def dodge" data-def="dodge">${touchIcon('ausweichen')}Ausweichen</button>
          <button class="cb-def parry" data-def="parry">${touchIcon('parieren')}Parieren</button>
        </div>
      </div>`;
    this.layer.querySelectorAll('[data-def]').forEach((b) => {
      // pointerdown statt click: zählt sofort, wichtig für den Takt
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.holdClicks();
        this.combatScene?.onKey(b.dataset.def, 1);
        b.classList.add('hit');
        setTimeout(() => b.classList.remove('hit'), 120);
      });
    });
    // Zustände erklären: Maus darüber zeigt die Hinweisblase sofort (am Handy antippen, siehe bindLongPressTips)
    const combatEl = this.layer.querySelector('.combat');
    combatEl.addEventListener('mouseover', (e) => {
      const el = e.target.closest?.('[data-tip]');
      if (el && el !== this.tipFor) { this.tipFor = el; this.showTip(el); }
      else if (!el && this.tipFor) { this.tipFor = null; this.hideTip(); }
    });
    combatEl.addEventListener('click', (e) => { if (e.target.closest?.('[data-legend]')) { e.stopPropagation(); this.combatLegend(); } });
    this.combatSide = 'player';
    this.combatRefresh();
  }

  combatRefresh() {
    const sc = this.combatScene;
    if (!sc || this.modal !== 'combat') return;
    const c = sc.combat;
    const s = this.state;
    const q = (sel) => this.layer.querySelector(sel);
    q('.cb-enemy .cb-name').innerHTML = `${c.enemy.occult ? uiSprite('hud', 'occult', 1 / 8, 'occult', 'okkult') : ''}${esc(c.enemy.name)} · ${c.enemy.hp}/${c.enemy.maxHp}`; // Seb 2026-11-27: kein Pfadgänger-Abzeichen mehr, Pfadgänger zeigt die Geistsicht
    // Paket B: Leisten aus battle_hud.png (sechs Füllstände)
    q('.hudbar.enemy').innerHTML = hudMeter('enemy', c.enemy.hp / c.enemy.maxHp, 1 / 4);
    q('.efill').style.width = `${(c.enemy.hp / c.enemy.maxHp) * 100}%`;
    const burn = c.burn ? { giftphiole: ['gift', 'Gift'], aetzwolke: ['zerfressen', 'Ätzend'] }[c.burn.source] ?? ['brennen', 'Brand'] : null;
    // Jeder Zustand erklärt sich (Hinweisblase beim Darüberfahren bzw. Antippen); auch die bisher unsichtbaren (Rüstung, geschwächt, langsam, lesbar, Rage)
    const tag = (cls, inner, tip) => `<span class="badge ${cls}" data-tip="${esc(tip)}">${inner}</span>`;
    const burnKey = burn ? { gift: 'gift', zerfressen: 'aetzend' }[burn[0]] ?? 'brand' : null;
    q('.cb-tags').innerHTML = [c.enemy.occult ? tag('refuted', 'okkult', tipText('okkult')) : '', c.weak ? tag('likely', `${statusIcon('schwachstelle')}Schwachstelle bekannt`, tipText('schwachstelle')) : '', c.enc.practice ? tag('suspected', 'Übung', tipText('uebung')) : '',
      c.enc.elite ? tag('refuted', '★ Elite', tipText('elite')) : '', c.enc.boss ? tag('refuted', '☠ Boss', tipText('boss')) : '',
      c.armor > 0 ? tag('refuted', `${statusIcon('eisenhaut')}Rüstung ${c.armor}`, tipText('ruestung', c.armor)) : '',
      c.enraged() ? tag('refuted', 'in Rage', tipText('rage')) : '',
      this.possibleLoot(c.id),
      burn ? tag('suspected', `${statusIcon(burn[0])}${burn[1]} ${c.burn.rounds}`, tipText(burnKey, c.burn.damage, c.burn.rounds)) : '',
      c.charging ? tag('refuted charge-badge', '⚡ lädt auf', tipText('laedt')) : '',
      c.stunned ? tag('suspected', `${statusIcon('betaeubt')}betäubt`, tipText('betaeubt')) : '',
      c.fleeing ? tag('likely flee-badge', `⏳ Rückzug · ${c.fleeStatus()}`, tipText('rueckzug')) : '',
      c.confused ? tag('suspected', `${statusIcon('verwirrt')}verwirrt`, tipText('verwirrt')) : '',
      c.enemyGuard ? tag('refuted', `${statusIcon('eisenhaut')}Panzer ${c.enemyGuard}`, tipText('panzer', c.enemyGuard)) : '',
      c.veiled ? tag('refuted', `${statusIcon('schatten')}verschleiert`, tipText('verschleiert')) : '',
      c.weakened?.rounds > 0 ? tag('likely', `geschwächt ${c.weakened.rounds}`, tipText('geschwaecht', Math.round((1 - c.weakened.mult) * 100), c.weakened.rounds)) : '',
      c.slowed ? tag('likely', `${statusIcon('starre')}langsam`, tipText('langsam')) : '',
      c.readNext ? tag('likely', `${statusIcon('vorahnung')}durchschaut`, tipText('lesbar')) : '',
      c.enc.faction ? `<span class="badge"><span class="emblem16" style="background-image:url(${factionEmblemUrl(c.enc.faction)})"></span>${c.state.content.factions?.[c.enc.faction]?.name ?? ''}</span>` : ''].join(' ');
    // Absicht des Ziels: was er als Nächstes vorhat (die Attacken laufen in fester Reihe)
    const intentEl = q('.cb-intent');
    if (intentEl) {
      const it = kampfHilfe(c) ? intentText(c.intentOf(c.group ? c.aim : c.fi)) : null;
      intentEl.innerHTML = it ? `${intentIcon(it)}<span>${esc(it.long)}</span>` : '';
      intentEl.classList.toggle('warn', !!it?.warn);
    }
    this.combatOrder(c);
    // Gegnergruppe: jeder Gegner als kleine Karte (Ziel golden, Gefallene grau); antippen wählt das Ziel
    const foesEl = q('.cb-foes');
    if (foesEl) {
      foesEl.innerHTML = c.group ? c.foes.map((f, i) => `<button class="cb-foe${i === c.aim ? ' aim' : ''}${i === c.fi && sc.phase === 'enemy' ? ' attacking' : ''}${f.enemy.hp <= 0 ? ' dead' : ''}" data-foe="${i}"><span class="cb-foe-nr">${i + 1}</span><span class="cb-foe-name">${f.charging ? '⚡ ' : ''}${esc(f.enemy.name)}</span><span class="hudbar foe">${hudMeter('enemy', f.enemy.hp / f.enemy.maxHp, 1 / 13)}</span></button>`).join('') : '';
      foesEl.querySelectorAll('[data-foe]').forEach((b) => { b.onclick = () => sc.pickTarget(Number(b.dataset.foe)); });
    }
    // Ein Feld pro Spieler; zu zweit leuchtet, wer am Zug ist bzw. angegriffen wird
    const focus = sc.phase === 'enemy' ? c.targets ?? [c.target] : [c.actor]; // Flächenangriff: beide leuchten
    for (const [n, f] of Object.entries(c.fighters)) {
      const box = this.layer.querySelector(`.cb-player[data-p="${n}"]`);
      if (!box) continue;
      const v = s.playerView(Number(n));
      const b = (sel) => box.querySelector(sel);
      box.classList.toggle('active', c.duo && focus.includes(Number(n)) && !f.down);
      box.classList.toggle('down', f.down);
      const st = (inner, tip) => `<span class="cb-st" data-tip="${esc(tip)}">${inner}</span>`;
      b('.cb-status').innerHTML = [f.down ? st('<span class="curse">K.o.</span>', tipText('ko')) : '', f.shield ? st(statusIcon('eisenhaut') + f.shield, tipText('schutz', f.shield)) : '', f.evading ? st(statusIcon('vorahnung'), tipText('ausweichen')) : '',
        f.bleed ? st(statusIcon('blutung') + f.bleed.rounds, tipText('blutung', f.bleed.damage, f.bleed.rounds)) : '',
        f.focused ? st(statusIcon('schwachstelle'), tipText('fokus')) : '', f.torfWard != null ? st(statusIcon('starre'), tipText('torf')) : '', gestaltStatus(c, Number(n), st)].join(' ');
      b('.pfill').style.width = `${(v.hp / v.maxHp) * 100}%`;
      b('.pfill').classList.toggle('low', v.hp / v.maxHp < 0.3);
      b('.cb-hp').textContent = `${v.hp}/${v.maxHp}`;
      b('.nfill').style.width = `${(v.composure / v.maxComposure) * 100}%`;
      // Paket B: Leisten und Konzentration aus battle_hud.png
      const hk = c.duo ? 1 / 8 : 1 / 6; // zu zweit schmalere Leisten, damit Zahlen und zweites Feld nicht überlappen
      b('.hudbar.hp').innerHTML = hudMeter('hp', v.hp / v.maxHp, hk);
      b('.hudbar.nerves').innerHTML = hudMeter('nerves', v.composure / v.maxComposure, hk);
      const apMax = c.apMaxOf(Number(n)); // Konzentrations-Artefakte können den Höchstwert verschieben
      b('.pips').innerHTML = Array.from({ length: apMax }, (_, i) => uiSprite('hud', i >= f.ap ? 'conc_empty' : f.ap >= apMax ? 'conc_glow' : 'conc_full', 1 / 6, 'pip')).join('');
    }
    this.combatLehre(c);
  }

  /**
   * Zugfolge-Leiste über dem Menü: wer in dieser Runde noch dran ist (golden = jetzt, blass = schon gehandelt),
   * bei Gegnern mit ihrer Absicht (Symbol, Attacke, Schaden je Schlag). Am Ende der Knopf „?“ für die Erklärtafel.
   */
  combatOrder(c) {
    const el = this.layer.querySelector('.cb-order');
    if (!el) return;
    const side = this.combatSide === 'enemy' ? 'enemy' : 'player';
    const hilfe = kampfHilfe(c); // Absichten und Rundenzahl nur auf Leicht
    const items = c.turnOrder(side).map((o) => {
      const cls = `ord${o.now ? ' now' : ''}${o.done ? ' done' : ''}${o.down ? ' down' : ''}`;
      if (o.kind === 'player') {
        const label = c.duo ? `Spieler ${o.n}` : 'Du';
        const tip = o.down ? tipText('ko') : o.now ? (c.duo ? `Spieler ${o.n} ist am Zug.` : 'Du bist am Zug.') : o.done ? 'Hat in dieser Runde schon gehandelt.' : 'Ist danach dran.';
        return `<span class="${cls} p" data-p="${o.n}" data-tip="${esc(tip)}">${esc(label)}</span>`;
      }
      const f = c.foes[o.i];
      // Greift er gerade an, zeigt sein Feld diesen Angriff; sonst, was er als Nächstes vorhat
      const atk = o.now && this.combatScene?.phase === 'enemy' ? this.combatScene.attack : null;
      const it = o.down || !hilfe ? null : atk ? intentText({ kind: atk.charged ? 'charge' : 'attack', name: atk.name.replace(/^Aufladeschlag: /, ''), hits: atk.hits.length, damage: atk.damage, unparryable: atk.unparryable, nur_parade: atk.nur_parade, sweep: atk.sweep, all: atk.sweep }) : intentText(c.intentOf(o.i));
      const nr = c.group ? `<span class="ord-nr">${o.i + 1}</span>` : '';
      const tip = o.down ? 'Besiegt.' : it?.long ?? '';
      return `<span class="${cls} foe${c.group && o.i === c.aim ? ' aim' : ''}${it?.warn ? ' warn' : ''}" data-tip="${esc(tip)}">${nr}<span class="ord-name">${esc(f.enemy.name)}</span>${it ? `<span class="ord-int">${intentIcon(it)}<span>${esc(it.label)}</span>${it.meta ? `<span class="ord-num">${esc(it.meta)}</span>` : ''}</span>` : ''}</span>`;
    });
    el.innerHTML = `${hilfe ? `<span class="ord-r">Runde ${c.round}</span>` : ''}${items.join('<span class="ord-sep">›</span>')}<button class="ord-help" data-legend data-tip="Zustände und Begriffe erklären">?<span class="key kb-only">H</span><span class="key pad-only" data-pad="Y">Y</span></button>`;
  }

  /** Erklärtafel ein/aus (Taste H, Gamepad Y, Knopf „?“): alle Zustände dieses Kampfes, Absichten und Grundbegriffe. */
  combatLegend(force) {
    const el = this.layer.querySelector('.cb-legend');
    const sc = this.combatScene;
    if (!el || !sc) return;
    const show = force ?? el.classList.contains('hidden');
    el.classList.toggle('hidden', !show);
    if (!show) { el.innerHTML = ''; return; }
    this.sfx?.('ui_hover');
    const c = sc.combat;
    const rows = [];
    // Zustände: alles, was gerade ein Abzeichen oder Symbol hat, mit seiner Erklärung
    for (const b of this.layer.querySelectorAll('.cb-tags [data-tip], .cb-status [data-tip]')) rows.push([b.textContent.trim() || '•', b.dataset.tip]);
    if (kampfHilfe(c)) for (const i of c.livingFoes()) { const it = intentText(c.intentOf(i)); if (it) rows.push([c.foes[i].enemy.name, it.long, intentIcon(it)]); }
    for (const [k, v] of BASICS) rows.push([k, v]);
    el.innerHTML = `<h4>Was bedeutet was?</h4><dl>${rows.map(([k, v, ico]) => `<dt>${ico ?? ''}${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl><p class="muted"><span>Schließen</span> <span class="key">?</span><span class="key kb-only">H</span><span class="key pad-only" data-pad="Y">Y</span></p>`;
  }

  /** Fotomodus im Kampf (Tab, K oder Gamepad Select): nur im eigenen Zug, solange keine Abwehr läuft. */
  combatFoto() {
    const sc = this.combatScene;
    if (!sc) return null;
    // Online: wählt gerade der Gast, bleibt das Menü bei ihm (er hat am eigenen Rechner seinen eigenen Fotomodus)
    if (sc.phase !== 'menu' || (this.onlineP2 && sc.combat?.duo && sc.combat.actor === 2)) { this.toast?.('Fotos gehen im Kampf, wenn ihr am Zug seid.'); return null; }
    return fotoStart(this);
  }

  /** Pflicht-Kampftraining mit Holt: aktueller Übungsschritt oben im Meldungsfeld (core/Lehrstunde.js). */
  combatLehre(c) {
    const el = this.layer.querySelector('.cb-lehre');
    if (!el) return;
    if (!c.lehre) { this.combatEinstieg(c, el); return; }
    const v = c.lehre.view(c.duo);
    if (el.dataset.step && el.dataset.step !== v.id) this.toast('Übung geschafft!', 'good');
    el.dataset.step = v.id;
    let text = v.text;
    if (this.touch) text = text.replace('Drücke E oder Leertaste', 'Tippe auf den Bildschirm').replace('Drücke die Leertaste', 'Tippe auf „Ausweichen“').replace('F genau', '„Parieren“ genau');
    el.innerHTML = `<b>${esc(v.title)}</b><span>${esc(text)}</span>${v.duo ? ` <span>${esc(v.duo)}</span>` : ''}${v.pad ? ` <span class="pad-only">${esc(v.pad)}</span>` : ''}${v.open ? `<em>${esc(v.open)}</em>` : ''}`;
  }

  /** Einstieg: im ersten echten Kampf nach Holts Training eine kurze Erinnerung an Ausweichen, Parieren, Heilen und Fliehen. */
  combatEinstieg(c, el) {
    if (c.einstiegTipp === undefined) {
      c.einstiegTipp = this.isHalf !== 2 && einstiegsTippsAn() && kampfTippFaellig(this.state, c);
      if (c.einstiegTipp) tippGezeigt(this.state, KAMPF_TIPP.id);
    }
    if (!c.einstiegTipp || el.dataset.tipp) return;
    const t = KAMPF_TIPP;
    el.dataset.tipp = '1';
    el.innerHTML = `<b>${esc(t.titel)}</b><span>${esc(t.text)}</span> <span class="kb-only">${esc(t.tasten)}</span><span class="pad-only" data-pad-text>${esc(t.pad)}</span><span class="touch-only-inline">${esc(t.touch)}</span>`;
  }

  /** Gamepad A im Menü: gewählten Eintrag einsetzen (anfangs Angriff bzw. der erste nutzbare Eintrag). */
  combatPadPick() {
    const m = this.combatMenuOpen;
    if (!m) return;
    const i = m.padI ?? m.entries.findIndex((e) => !e.disabled && !e.back);
    if (i >= 0) this.combatPick(i);
  }

  /** Gamepad im Menü: Steuerkreuz wählt den nächsten bzw. vorigen Eintrag (in Bildschirm-Reihenfolge, „Zurück“ steht in Untermenüs vorn). */
  combatPadMove(d) {
    const m = this.combatMenuOpen;
    const menu = this.layer.querySelector('.cb-menu');
    if (!m || !menu) return;
    const order = [...menu.querySelectorAll('[data-i]')].map((b) => Number(b.dataset.i)).filter((i) => !m.entries[i]?.disabled);
    if (!order.length) return;
    const at = order.indexOf(m.padI);
    const next = order[at < 0 ? 0 : (at + d + order.length) % order.length];
    this.combatPadMark(next, true);
    this.sfx?.('ui_hover');
  }

  /** Gamepad B im Menü: aus Fertigkeiten/Gegenständen zurück zum Hauptmenü (wie Esc). */
  combatPadBack() {
    const m = this.combatMenuOpen;
    if (!m || m.sub === 'main') return;
    this.combatMenu(m.sub === 'target' ? 'skills' : 'main');
  }

  /** Eintrag i am Gamepad markieren: Rahmen (.pad-sel), Beschreibung zeigen, in Sicht scrollen. */
  combatPadMark(i, show = typeof document !== 'undefined' && !!document.documentElement?.classList?.contains('pad-on')) {
    const m = this.combatMenuOpen;
    const menu = this.layer.querySelector('.cb-menu');
    if (!m || !menu || i < 0) return;
    m.padI = i;
    menu.querySelectorAll('.pad-sel').forEach((b) => b.classList.remove('pad-sel'));
    const b = menu.querySelector(`[data-i="${i}"]`);
    if (!b) return;
    b.classList.add('pad-sel');
    if (!show) return;
    b.scrollIntoView?.({ block: 'nearest' });
    b.onmouseenter?.();
  }

  /** Mögliche Beute eines Gegners als Icon-Reihe (seltenes zuerst). */
  possibleLoot(encId) {
    const t = this.state.content.loot?.[encId];
    const items = this.state.content.items;
    const ids = [...new Set([...(t?.drops ?? []).map((d) => d.item), ...Object.keys(t?.items ?? {})])].filter((id) => !hiddenLoot(id, items));
    if (!ids.length) return '';
    ids.sort((a, b) => ['gewoehnlich', 'ungewoehnlich', 'selten', 'okkult'].indexOf(itemRarity(items[b])) - ['gewoehnlich', 'ungewoehnlich', 'selten', 'okkult'].indexOf(itemRarity(items[a])));
    // Höchstens LOOT_ICONS Symbole (Pfadgänger-Eliten haben bis zu 24 mögliche Funde), der Rest als „+N“; eigene Zeile, damit nichts über den Rand läuft
    const shown = ids.slice(0, LOOT_ICONS);
    const more = ids.length - shown.length;
    return `<span class="cb-loot">Beute: ${shown.map((id) => `<span class="loot-ico rar-${itemRarity(items[id])}" title="${esc(items[id]?.name ?? id)}">${itemIcon(id)}</span>`).join('')}${more > 0 ? `<span class="loot-more" title="${esc(ids.slice(LOOT_ICONS).map((id) => items[id]?.name ?? id).join(', '))}">+${more}</span>` : ''}</span>`;
  }

  combatMessage(text, help = '', scene = null) {
    const el = this.layer.querySelector('.cb-text');
    if (!el) return;
    if (this.isHalf === 2) help = help.replace('mit E', 'mit Enter'); // Splitscreen: Spieler 2 bestätigt mit Enter
    if (this.touch) {
      const t = (x) => x.replace('Weiter mit E', 'Weiter: irgendwo tippen')
        .replace('Drücke E oder Leertaste', 'Tippe irgendwo auf den Bildschirm')
        .replace('Leertaste: ausweichen', 'Knopf Ausweichen').replace('F: parieren', 'Knopf Parieren');
      text = t(text);
      help = t(help);
    }
    el.innerHTML = (scene ? sceneImg(scene) : '') + paragraphs(text); // BS: Sequenzbild vor dem Kampfbeginn
    // Tastenhinweis wie überall sonst als Taste: „Weiter [E]“ statt „Weiter mit E“
    const weiter = /^Weiter mit (E|Enter)$/.exec(help);
    if (weiter) this.layer.querySelector('.cb-help').innerHTML = `Weiter <span class="key">${weiter[1]}</span><span class="key pad-only" data-pad="A"${weiter[1] === 'Enter' ? ' data-pp="2"' : ''}>A</span>`;
    else this.layer.querySelector('.cb-help').textContent = help;
    this.layer.querySelector('.cb-menu').innerHTML = '';
    this.layer.querySelector('.cb-target')?.classList.add('hidden');
    this.combatMenuOpen = null;
    this.combatLegend(false);
  }

  /** Hauptmenü bzw. Untermenüs ('skills', 'items'). */
  combatMenu(sub = 'main', skillId = null) {
    const sc = this.combatScene;
    const c = sc.combat;
    if (this.combatSide !== 'player') { this.combatSide = 'player'; this.combatOrder(c); }
    const pv = (id) => c.previewSkill?.(id) ?? null; // Schadensvorschau gegen das Ziel (nur Anzeige)
    let entries;
    const mine = (fn) => this.state.withPlayer(c.actor, fn, { quiet: true });
    const turn = c.duo ? `Spieler ${c.actor} ist am Zug. ` : '';
    if (sub === 'main') {
      const items = mine(() => this.state.items().filter((i) => i.kind === 'consumable' && !i.cleanse).length);
      entries = [
        { text: c.rules?.shadow ? 'Schattenattacke' : 'Angriff', ui: 'attack', art: c.rules?.shadow ? artIcon('schattenattacke', 0, 1 / 8, 'cbicon') : '', pshort: c.canUse('attack') ? previewShort(pv('attack')) : '', info: c.canUse('attack') ? `+${1 + mine(() => this.state.passive('attack_ap'))} K · Zugende` : 'die Prüfung verbietet es', act: { type: 'skill', id: 'attack' }, disabled: !c.canUse('attack'),
          desc: c.skillDef('attack')?.desc ?? '', preview: c.canUse('attack') ? previewHtml(pv('attack')) : '' },
        { text: 'Fertigkeiten', ui: 'skill', info: `${c.ap}/${c.apMax}\u00a0K`, sub: 'skills' },
        { text: 'Gegenstände', ui: 'item', info: c.canUseItem() ? `${items}` : c.itemBlockedText(), sub: 'items', disabled: !c.canUseItem() },
        // Starke Gegner: Fliehen startet nur den Rückzug, man muss noch Runden durchhalten; läuft er, zeigt der Eintrag den Stand
        { text: 'Fliehen', ui: 'flee', half: true, info: c.fleeing ? `Rückzug läuft · ${c.fleeStatus()}` : c.canFlee() ? (c.fleeRounds > 0 ? `${c.fleeRounds} Runden durchhalten` : '') : 'unmöglich', act: { type: 'flee' }, disabled: !c.canFlee(),
          desc: c.fleeRounds > 0 && !c.fleeing ? `${esc(c.enemy.name)} lässt dich nicht einfach gehen: Nach „Fliehen“ ist dein Zug vorbei, und du musst noch ${c.fleeRounds} Runden durchhalten.` : '' },
      ];
      // Pfadgestalt (Seb 2026-12-07): einmal je Kampf, höchstens FORM_KAMPF_RUNDEN Runden, kostet keine Aktion (core/CombatGestalt.js)
      const gestalt = c.formInfo?.(c.actor);
      if (gestalt) {
        const pid = mine(() => this.state.pathway?.id);
        const seq = mine(() => this.state.pathway?.seq);
        const runden = (n) => `${n} ${n === 1 ? 'Runde' : 'Runden'}`;
        entries.splice(3, 0, {
          text: 'Pfadgestalt', ui: 'skill', art: formFaceIcon(pid, 1 / 16, 'cbicon', seq), act: { type: 'form' }, disabled: !c.canForm(c.actor),
          info: gestalt.active ? `noch ${runden(gestalt.left)}` : gestalt.used ? 'in diesem Kampf verbraucht' : gestalt.block ?? `1× je Kampf · ${runden(FORM_KAMPF_RUNDEN)}`,
          desc: gestalt.active ? `Du kämpfst in deiner Pfadgestalt. Sie hält noch ${runden(gestalt.left)}, diese mitgezählt, dann fällt sie ab.`
            : gestalt.used ? 'Die Pfadgestalt lässt sich nur einmal je Kampf annehmen.'
              : `Nimm die Pfadgestalt an: 30 % mehr Schaden, 20 % weniger erlittener Schaden, Pfadfertigkeiten in ihrer Gestaltfassung. Sie hält ${runden(FORM_KAMPF_RUNDEN)}, diese mitgezählt, und geht nur einmal je Kampf. Kostet keine Aktion.`,
        });
      }
      // Seq-4-Prüfungen: Maske verschont, Faden knüpft den Schicksalsfaden
      if (c.canSpare?.()) entries.splice(3, 0, { text: 'Verschonen', ui: 'skill', info: 'Maske · Ende des Kampfes', act: { type: 'spare' }, desc: `${esc(c.enemy.name)} liegt unter 15 % Leben. Verschone ihn: Er wird an seinen Kräften zweifeln, und der Wächter tritt an.` });
      if (c.canMarkFate?.()) entries.splice(3, 0, { text: 'Schicksalsfaden', ui: 'skill', art: artIcon('s4fa_mark_welt', 0, 1 / 8, 'cbicon'), info: 'Faden · kostet die Aktion', act: { type: 'mark' }, desc: `Knüpfe einen Faden an ${esc(c.enemy.name)}. Fünf verschiedene Wesen aus fünf Gebieten, dann schlafen.` });
      // Rabe Kessel (Tiergefährte): einmal je Kampf ablenken, Ziel setzt den nächsten Zug aus, kostet weder Konzentration noch Zug
      const rabe = this.state.rabeBereit?.(c);
      if (rabe) entries.splice(entries.findIndex((e) => e.ui === 'flee'), 0, { text: 'Kessel', ui: 'skill', info: rabe.ok ? 'einmal je Kampf · kein Zugende' : rabe.grund, act: { type: 'tier' }, disabled: !rabe.ok,
        desc: `Dein Rabe lenkt ${esc(c.enemy.name)} ab: Das Ziel setzt seinen nächsten Zug aus. Einmal je Kampf, kostet keine Konzentration.` });
      if (c.rules?.shadow && c.roundSkill) entries[1].info = `diese Runde: ${esc(c.skillDef(c.roundSkill)?.name ?? '')}`;
      if (c.canStealVoice?.()) entries.splice(3, 0, { text: 'Stimme rauben', ui: 'skill', art: artIcon('s5_stimme_rauben_knopf_16', 'aktiv', 1 / 8, 'cbicon'), info: 'verschonen · Zutaten gehen drauf', act: { type: 'voice' }, desc: `${esc(c.enemy.name)} liegt unter 10 % Leben. Nimm die Stimme statt das Leben: Der Kampf endet, keine Beute, das Ritual des Echos ist bestanden.` });
      const fleeNote = c.fleeing ? `<p class="flee-note">⏳ Rückzug läuft: ${c.fleeStatus()} durchhalten${c.duo ? ', dann seid ihr weg' : ', dann bist du weg'}.</p>` : '';
      // Seb 2026-12-02: „Zug aussetzen“ steht immer neben dem (schmaleren) „Fliehen“, nach einer Aktion heißt er „Zug beenden“.
      // So hat das Aktionsfeld in jedem Kampf dieselbe Größe, und nichts verrät, wann Abwarten etwas bewirkt.
      const fi = entries.findIndex((e) => e.ui === 'flee');
      entries.splice(fi + 1, 0, c.actions
        ? { text: 'Zug beenden', ui: 'defend', half: true, info: '', act: { type: 'end' }, desc: 'Beende deinen Zug. Die restliche Konzentration bleibt ungenutzt.' }
        : { text: 'Zug aussetzen', ui: 'defend', half: true, info: '', act: { type: 'end' }, desc: 'Du tust in diesem Zug nichts und wartest ab.' });
      if (!c.actions) this.combatTurn('player');
      const spieler = c.alsP2 ? 2 : c.actor;
      const knopf = rolle => `<span class="key" data-pad="${rolle}" data-pp="${spieler}">${rolle}</span>`;
      const runde = kampfHilfe(c); // Rundenzahl nur auf Leicht
      this.layer.querySelector('.cb-text').innerHTML = fleeNote + (c.actions
        ? `<p>${esc(c.log.at(-1) ?? '')}.</p><p>${runde ? `Runde ${c.round}: ` : ''}${c.duo ? `Spieler ${c.actor} ist` : 'Du bist'} noch am Zug (${c.ap} Konzentration). Fertigkeiten kosten Konzentration, ein Gegenstand pro Zug.</p>`
        : `<p>${runde ? `Runde ${c.round}. ` : ''}${turn}Was tust du? Solange die Konzentration reicht, kannst du mehrere Fertigkeiten nacheinander einsetzen.</p>`) + (c.group ? `<p class="muted">${this.touch ? 'Ziel wechseln: Gegner antippen.' : 'Ziel wechseln: ↑ ↓ oder Gegner anklicken. Tab: Fotomodus.'}</p>` : this.touch ? '' : '<p class="muted kb-only">Tab: Fotomodus.</p>')
        + `<p class="muted pad-only"><span>Gamepad: Steuerkreuz wählen</span> · ${knopf('A')} <span>einsetzen</span> · ${knopf('B')} <span>zurück</span>${c.group ? ` · ${knopf('LB')}/${knopf('RB')} <span>Ziel wechseln</span>` : ''} · ${knopf('Select')} <span>Foto</span></p>`;
      this.layer.querySelector('.cb-help').textContent = '';
    } else if (sub === 'skills') {
      // Moor: Heilung wächst mit dem Leben, die echte Menge steht hinter der Beschreibung
      const healNote = (k) => { const b = k.heal ?? k.heal_all; const h = b ? c.on(c.actor, () => c.skillHeal(b)) : b; return h && h !== b ? ` Mit deinem Leben: heilt ${h}, präzise Takte etwas mehr.` : ''; };
      // Im Pfad-Tab ausgeblendete Fertigkeiten fehlen hier (nicht in der Schattensteuerung, die lost eine aus)
      const shown = (k) => c.rules?.shadow || !mine(() => this.state.skillHiddenInCombat(k.id));
      const all = c.skills().filter((k) => k.id !== 'attack');
      entries = all.filter(shown).map((k) => ({
        text: k.name, skill: k.id, preview: previewHtml(pv(k.id)), pshort: previewShort(pv(k.id)), info: `${k.cost} K${k.composure ? ` · ${k.composure} Nerven` : ''}${isPrecise(k) ? ' · ◎ präzise' : ''}${k.aoe ? ' · ✹ Fläche' : ''}${k.spent ? ' · in diesem Kampf verbraucht' : k.once ? ' · 1× je Kampf' : ''}${c.gewoehnung?.(k.id) ? ` · durchschaut −${c.gewoehnung(k.id)} %` : ''}`, aoe: !!k.aoe,
        desc: `${k.desc ?? ''}${healNote(k)}${c.gewoehnung?.(k.id) ? ' Der Gegner hat diesen Zug durchschaut: Wechsle ab, dann wirkt er wieder voll.' : ''}${isPrecise(k) ? ` ◎ Präzise: volle Wirkung${k.stun ? ' und Betäubung' : ''} nur bei perfektem Takt, das goldene Fenster ist winzig.` : ''}`, act: { type: 'skill', id: k.id }, disabled: !k.usable,
      }));
      if (!entries.length && all.length) entries = [{ text: 'Alle Fertigkeiten ausgeblendet', disabled: true, desc: 'Im Notizbuch unter „Pfad“ kannst du sie wieder einblenden.' }];
    } else if (sub === 'target') {
      // Moor im Koop: wen heilt die Fertigkeit? Erst man selbst, dann der stehende Partner
      const sk = c.skillDef(skillId);
      const partner = c.partnerOf();
      const hp = (n) => { const v = this.state.playerView(n); return `${v.hp}/${v.maxHp} Leben`; };
      const heal = c.on(c.actor, () => c.skillHeal(sk.heal));
      entries = [
        { text: 'Dich selbst', skill: skillId, info: hp(c.actor), desc: `Heilt dich um ${heal} Leben.`, act: { type: 'skill', id: skillId, target: c.actor } },
        { text: `Spieler ${partner}`, skill: skillId, info: hp(partner), desc: `Heilt Spieler ${partner} um ${heal} Leben.`, act: { type: 'skill', id: skillId, target: partner } },
      ];
      this.layer.querySelector('.cb-text').innerHTML = `<p>${esc(sk.name)}</p><p>Wen willst du heilen?</p>`;
    } else {
      // Tränke aus der Schnellleiste stehen vorn (Seb 16.12.), damit sie auf den ersten Tasten liegen; die Regeln bleiben dieselben
      const quick = mine(() => this.state.quickItemList?.() ?? []);
      const list = mine(() => this.state.items()).filter((i) => i.kind === 'consumable' && !i.cleanse);
      const rank = (i) => { const q = quick.indexOf(i.id); return q < 0 ? quick.length : q; };
      entries = list.map((i, k) => ({ i, k })).sort((a, b) => rank(a.i) - rank(b.i) || a.k - b.k).map(({ i }) => ({ text: `${quick.includes(i.id) ? '★ ' : ''}${i.name} ×${i.count}`, icon: i.id, desc: i.desc, act: { type: 'item', id: i.id }, disabled: !c.itemAllowed?.(i.id) }));
      if (!entries.length) entries = [{ text: 'Keine Gegenstände', disabled: true }];
    }
    if (sub !== 'main') entries.push({ text: 'Zurück', back: sub === 'target' ? 'skills' : true });
    this.combatMenuOpen = { sub, entries };
    this.layer.querySelector('.cb-target')?.classList.toggle('hidden', !!c.group); // Gruppen: die Zielmarke steht auf der Bühne über dem Ziel
    const menu = this.layer.querySelector('.cb-menu');
    menu.classList.toggle('tiles', sub !== 'main');
    const key = (e, i) => (e.back ? 'Esc' : i < 9 ? i + 1 : '');
    const btn = (e, i, inner) => `<li><button data-i="${i}" ${e.disabled ? 'disabled' : ''} title="${esc(e.desc ?? '')}">${inner}</button></li>`;
    if (sub === 'main') {
      const inner = (e, i) => `<span class="key">${key(e, i)}</span> ${e.art ? e.art : e.ui ? uiSprite('bmenu', e.disabled ? `${e.ui}_off` : e.ui, 1 / 8, 'cbicon') : ''}${esc(e.text)} ${e.pshort ? `<span class="pv">${esc(e.pshort)}</span> ` : ''}${e.half ? '' : `<span class="muted">${esc(e.info ?? '')}</span>`}`;
      // Halbe Einträge (Fliehen, Zug aussetzen) teilen sich eine Zelle; ihr Zusatz steht in der Beschreibung (descHtml)
      const items = [];
      entries.forEach((e, i) => {
        const b = `<button data-i="${i}" ${e.disabled ? 'disabled' : ''} title="${esc(e.desc ?? '')}">${inner(e, i)}</button>`;
        if (e.half && entries[i - 1]?.half && items.at(-1)?.pair === 1) { items.at(-1).html += b; items.at(-1).pair = 2; } else items.push({ html: b, pair: e.half ? 1 : 0 });
      });
      menu.innerHTML = `<ol class="choices">${items.map((x) => `<li${x.pair ? ' class="cb-pair"' : ''}>${x.html}</li>`).join('')}</ol>
        <div class="cb-desc"></div>`;
    } else {
      // Fertigkeiten und Gegenstände: kompakte Kacheln mit großem Icon in der alten Fensterhöhe, damit der Gegner sichtbar bleibt;
      // bis Sequenz 1 sind es zwölf Einträge, die Liste scrollt. „Zurück“ steht vorn, die Beschreibung wandert in die Rundenmeldung.
      const back = entries.length - 1;
      menu.innerHTML = `<ol class="choices">${btn(entries[back], back, `<span class="tile-text"><span class="tile-name"><span class="key">Esc</span>Zurück</span></span>`)}${entries.slice(0, back).map((e, i) => btn(e, i, `
          <span class="tile-icon">${e.icon ? itemIconBig(e.icon) : e.skill ? skillIconBig(e.skill) : ''}<span class="key">${key(e, i)}</span></span><span class="tile-text"><span class="tile-name">${esc(e.text)}</span>${e.pshort || e.info ? `<span class="tile-sub">${e.pshort ? `<span class="pv">${esc(e.pshort)}</span> ` : ''}${e.info ? `<span class="muted">${esc(e.info)}</span>` : ''}</span>` : ''}</span>`)).join('')}</ol>`;
      // Pfeil unten rechts, solange es weiter unten noch Einträge gibt (auch ohne sichtbaren Scrollbalken, z. B. am Handy)
      const list = menu.querySelector('.choices');
      const more = () => menu.classList.toggle('more', list.scrollTop + list.clientHeight < list.scrollHeight - 2);
      list.onscroll = more;
      requestAnimationFrame(more);
    }
    const help = this.layer.querySelector('.cb-help');
    // Flächenfertigkeiten: der Hinweis steht als eigener Satz daneben (eigener Textknoten, damit die Übersetzung greift)
    const descHtml = (e) => `${e.half && e.info ? `<span>${esc(e.info)}</span> · ` : ''}<span>${esc(e.desc ?? '')}</span>${e.aoe ? ` <span class="aoe-note">${AOE_NOTE}</span>` : ''}${e.preview ? ` ${e.preview}` : ''}`;
    const desc = menu.querySelector('.cb-desc');
    if (desc) {
      // Gegen Flackern: Das Menü hängt unten am Bild und wächst nach oben. Wurde die Beschreibung beim Darüberfahren länger,
      // rutschten die Knöpfe unter der Maus weg, der Nachbar bekam das Hovern, das Menü schrumpfte wieder usw.
      // Darum vorab Platz für die längste Beschreibung dieses Menüs reservieren, dann bleibt die Höhe fest.
      let h = 0;
      for (const e of entries) { desc.innerHTML = descHtml(e); translateNow(desc); h = Math.max(h, desc.offsetHeight); }
      desc.innerHTML = '';
      const fs = parseFloat(getComputedStyle(desc).fontSize) || 0;
      if (h && fs) desc.style.minHeight = `${(h / fs).toFixed(2)}em`; // in em, damit es beim Skalieren des Fensters mitwächst
    }
    menu.querySelectorAll('[data-i]').forEach((b) => {
      b.onclick = () => this.combatPick(Number(b.dataset.i));
      b.onmouseenter = () => { (desc ?? help).innerHTML = descHtml(entries[Number(b.dataset.i)]); };
    });
    // Gamepad: erster nutzbarer Eintrag ist gewählt (Rahmen nur, solange ein Gamepad angeschlossen ist, siehe CSS)
    const first = entries.findIndex((e) => !e.disabled && !e.back);
    if (first >= 0) this.combatPadMark(first);
  }

  /** Gruppen: nach einem Zielwechsel die Vorschau im offenen Menü neu rechnen (Auswahl und Scrollstand bleiben). */
  combatMenuRefresh() {
    const m = this.combatMenuOpen;
    if (!m || (m.sub !== 'main' && m.sub !== 'skills')) return;
    const list = this.layer.querySelector('.cb-menu .choices');
    const top = list?.scrollTop ?? 0;
    const padI = m.padI;
    const text = this.layer.querySelector('.cb-text')?.innerHTML;
    this.combatMenu(m.sub);
    if (text != null && m.sub !== 'main') this.layer.querySelector('.cb-text').innerHTML = text;
    const list2 = this.layer.querySelector('.cb-menu .choices');
    if (list2) list2.scrollTop = top;
    if (padI != null && this.combatMenuOpen.entries[padI] && !this.combatMenuOpen.entries[padI].disabled) this.combatPadMark(padI);
  }

  combatPick(i) {
    const m = this.combatMenuOpen;
    const e = m?.entries[i];
    if (e?.disabled) this.sfx((e.act && ruleBlockSound(this.combatScene?.combat?.rules, e.act)) || 'ui_fehler'); // DS: die Prüfung verbietet es hörbar
    if (!e || e.disabled) return;
    if (e.back) { this.sfx('ui_schliessen'); this.combatMenu(e.back === true ? 'main' : e.back); return; }
    if (e.sub) { this.sfx('ui_oeffnen'); this.combatMenu(e.sub); return; }
    // Moor im Koop: Heilfertigkeit fragt erst nach dem Ziel
    if (e.act?.type === 'skill' && e.act.target === undefined && this.combatScene?.combat?.canChooseHealTarget?.(e.act.id)) { this.sfx('ui_oeffnen'); this.combatMenu('target', e.act.id); return; }
    this.sfx('ui_bestaetigen');
    this.combatScene.choose(e.act);
  }

  combatFloat(text, xPct, yPct, cls, tag = null, color = null) {
    const box = this.floatsBox ?? this.$('.floats');
    const el = document.createElement('div');
    el.className = `float ${cls}`;
    if (typeof tag === 'number') { el.dataset.p = String(tag); tag = this.state.playerNames?.[tag - 1] || `Sp. ${tag}`; } // Koop: Spielernummer → eigener Name
    if (tag) el.dataset.who = tag; // Koop: wen es getroffen hat
    // Paket B: Zahlen in der Schadensschrift (damage_font.png), Text bleibt Text
    const row = /^[+-]?\d+$/.test(text) ? (text.startsWith('+') ? 'healing' : { crit: 'critical', hurt: 'player_damage', nerves: 'nerves' }[cls] ?? 'damage') : null;
    if (row) { el.classList.add('digits'); el.innerHTML = damageDigits(text, row, 1 / 8); } else el.textContent = text;
    el.style.left = `${xPct}%`;
    el.style.top = `${yPct}%`;
    // Seb 2026-11-27: Meldungen am selben Fleck (z. B. „Zu früh“ und der Schaden kurz danach) stapeln sich nach oben statt
    // übereinander; zu zweit rücken die Zahlen der beiden Spieler auseinander (Spieler 2 steht links hinter Spieler 1).
    const now = performance.now();
    this.floatSlots = (this.floatSlots ?? []).filter((f) => now - f.t < 750 && f.box === box);
    const stack = this.floatSlots.filter((f) => Math.abs(f.x - xPct) < 9 && Math.abs(f.y - yPct) < 8).length;
    this.floatSlots.push({ x: xPct, y: yPct, t: now, box });
    const side = tag && this.combatScene?.combat?.duo ? (el.dataset.p === '2' ? -70 : -30) : -50;
    if (stack || side !== -50) el.style.transform = `translate(${side}%, ${-stack * 1.5}em)`;
    if (color) el.style.color = color; // Pfad-Fähigkeit eines Pfadgänger-Gegners: Pfadfarbe
    box.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  /** Kurzes Banner „Du bist am Zug“ / „Gegner am Zug“ (battle_hud.png). */
  combatTurn(who) {
    const el = this.layer.querySelector('.cb-turn');
    if (!el) return;
    const duo = who !== 'enemy' && this.combatScene?.combat?.duo ? this.combatScene.combat.actor : 0;
    // Paket BU: zu zweit zeigt das Banner das Symbol des Spielers, der dran ist
    el.innerHTML = `${duo ? uiSprite('koop2', `p${duo}_am_zug`, 1 / 12) : uiSprite('hud', who === 'enemy' ? 'enemy_turn' : 'your_turn', 1 / 10)}<span>${who === 'enemy' ? 'Gegner am Zug' : duo ? `Spieler ${duo} am Zug` : 'Du bist am Zug'}</span>`;
    el.classList.toggle('enemy', who === 'enemy');
    this.combatSide = who === 'enemy' ? 'enemy' : 'player';
    if (this.combatScene?.combat) this.combatOrder(this.combatScene.combat);
    el.classList.remove('show');
    void el.offsetWidth; // Animation neu starten
    el.classList.add('show');
  }

  combatOver(title) {
    const c = this.combatScene?.combat;
    if (!c) return; // Kampf schon geschlossen
    const text = { won: c.group ? 'Die ganze Gruppe ist besiegt.' : `${c.enemy.name} ist besiegt.`, lost: 'Deine Beine geben nach.', fled: 'Du bringst dich in Sicherheit.', escaped: `${c.enemy.name} entzieht sich.`, spared: `${c.enemy.name} lebt und schweigt.` }[c.outcome];
    this.combatMessage(`${title}! ${text}`, 'Weiter mit E');
  }

  closeCombat(result, enc, encId = null) {
    this.combatScene = null;
    if (this.isHalf) { this.box.classList.remove('in-combat'); this.root.classList.remove(`cb${this.isHalf}`); }
    else this.root.classList.remove('in-combat');
    (this.floatsBox ?? this.$('.floats')).innerHTML = '';
    this.modal = null;
    this.layer.innerHTML = '';
    this.updateHp();
    this.updateP2();
    const title = { won: 'Sieg', lost: 'Ohnmacht', fled: 'Rückzug', escaped: 'Entkommen', spared: 'Verschont' }[result.outcome];
    this.keysBlockedUntil = performance.now() + 400; // hastiges E-Drücken schließt die Meldung nicht sofort
    const list = result.loot ? lootHtml(result.loot, this.state.content.items) : '';
    // Reisestempel (Codex-Gesamtprüfung 12.12. Nr. 7): Starlings Pflicht-Niederlagen tragen die Geschichte weiter. Der Stempel
    // steht im Ergebnis, bevor jemand ans Neuladen denkt (auf Albtraum löschen sie seit 14.12. auch nichts mehr).
    const stempel = result.outcome === 'lost' && enc?.reise_stempel && !result.permatod
      ? `<div class="reise-stempel${zugang().ruhe === 'aus' ? ' ruhig' : ''}"><span>Die Reise geht weiter</span></div><p class="dim reise-stempel-text">Diese Niederlage gehört zur Geschichte. Du musst nicht neu laden.</p>` : '';
    const extra = stempel + (list ? `<h4 class="loot-title">${uiSprite('bresult', 'loot', 1 / 8)}${result.lootDeferred ? 'Beute liegt am Boden' : 'Beute'}</h4>${list}` : '') + ptmKampfHinweis(this, result, enc); // Playtest-Modus
    const footer = result.lootDeferred && list ? 'Geh hin und drück E, um sie aufzuheben.' : '';
    const banner = { won: uiSprite('bresult', 'victory', 1 / 8, 'result-banner'), lost: uiSprite('bresult', 'defeat', 1 / 8, 'result-banner') }[result.outcome] ?? '';
    // Albtraum-Tod: der Stand ist schon gelöscht (main.js); „Weiter“ führt ins Hauptmenü statt zurück in die Welt
    const ende = result.permatod ? (this.base ?? this).permatodEnde : null;
    const zeigen = () => {
      this.showMessage(`${title}: ${enc.name}`, result.text, { extra, footer: ende ? '' : footer, aside: banner });
      if (!ende) return;
      this.permatodOffen = ende; // Ui.close: E, Esc und Klick führen ins Hauptmenü
      const ok = this.layer.querySelector('[data-act=ok]');
      if (ok) ok.innerHTML = 'Zum Hauptmenü <span class="key">E</span>';
    };
    // Boss-Zwischenszene nach dem Sieg (data/bossSzenen.js), einmal je Spielstand, dann die Siegesmeldung
    const bsNach = result.outcome === 'won' && !this.isHalf && !this.netGuest ? BOSS_SZENEN_KAEMPFE[encId]?.nach : null;
    if (bsNach && !this.state.flags.has(bossSzeneFlag(bsNach))) {
      this.state.flags.add(bossSzeneFlag(bsNach));
      this.bossSzene(bsNach, zeigen, { ersetzen: true });
      return;
    }
    zeigen();
  }
}
