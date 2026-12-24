// Teil der HTML-Oberfläche (Klasse Ui, src/ui/Ui.js): Notizbuch-Reiter: Signalstationen, Gegenstände, Fälle, Fraktionen, Personen, Pfad, Rivale, Fertigkeiten, Gestalt.
// Die Methoden werden per mixin() auf Ui.prototype übertragen; „this“ ist immer die Ui.
import { uiSound } from '../core/sounds.js';
import { spurBestaetigt, glimmenNehmen } from './LoesenFx.js';
import { fmtDigest, meisterFaktor, FORM_SEQ, FORM_MIN_DIGEST, formReif, FORM_NERVES_PER_SEC, FORM_MAX_UNRUHE, FORM_MIN_NERVES, FORM_KAMPF_REGEL } from '../core/Pathways.js';
import { buffLabel, fmtSec } from '../core/Talents.js';
import { CARRY_PER_STEP } from '../core/GameState.js';
import { GEAR_SLOT_NAMES, GEAR_SET_NAMES } from '../core/Gear.js';
import { INV_SORTS, INV_NEED_FILTERS } from '../core/InvKomfort.js';
import { SKILLS } from '../core/Combat.js';
import { itemRarity, RARITY_NAMES } from '../core/Loot.js';
import { pathwayCardUrl, SPRITE_BASE, caseFileUrl } from '../world/assets.js';
import { STATION_NAMES, DIRECTION_NAMES } from '../data/k3Ruf.js';
import { knownPeople } from '../core/journal.js';
import { personPlaces } from '../core/Guide.js';
import { schlussStatus } from '../core/hints.js';
import { RIVALE_REGELN, rivaleName } from '../data/rivale.js';
import { PVG_UI } from '../data/pfadviertelGeschichte.js';
import { hatNarbe, NARBE } from '../core/Narbe.js';
import { aufstiegHinweise, wichtigeOrte } from '../data/aufstiegHinweise.js';
import {
  aoeNote, itemIcon, itemIconBig, fmtRate, corruptionHtml, artifactEffectsHtml, launeHtml, vergleichHtml, paperDoll, gearSetsHtml, emblem, regionIcon, relationBadge, skillIcon, talentIcon, FORM_BAR_ID, barHideId, formFaceIcon, artifactSlots, sceneImg, headFace, journalMark, sourceFace, coin, uiSprite, korrIcon, bedarfHtml, korrBadge, pctStep, esc, fmtLb, carryHtml, paragraphs, ITEM_CATS,
} from './uiShared.js';

export class UiNotizbuchReiter {
  /** Paket BN: Journal der bekannten Rufmuster (Symbol, Form, Quelle, Bedeutung, Klangzeichen) und laufende Bindungen. */
  signalJournalHtml() {
    const s = this.state;
    const sr = s.content.signalRoutes;
    if (!sr) return '';
    const seen = new Set();
    const known = [];
    for (const st of sr.stationen) for (const [id, p] of Object.entries(st.patterns)) if (!seen.has(id) && s.meetsSignalRoutes({ requires_pattern: id })) { seen.add(id); known.push([id, p]); }
    const b = s.signal.bindings ?? {};
    const bound = [1, 2].filter((n) => b[n]).map((n) => `<li>${s.hasP2() ? `Spieler ${n}: ` : ''}${esc(sr.bindungen[b[n].station]?.journal ?? '')} <span class="muted">${esc(sr.texte.bindung_an)}</span></li>`);
    if (!known.length && !bound.length) return '';
    const row = ([id, p]) => `<li>${this.signalSymbol(id)}<strong>${esc(p.form)}</strong> <span class="muted">${esc(p.source)}</span><br><span class="desc">${esc(p.meaning)}${s.patternSound(id) ? ` · ${esc(s.patternSound(id).zeichen)}` : ''}</span></li>`;
    return `<h4>Rufmuster</h4>${known.length ? `<ul class="rufmuster">${known.map(row).join('')}</ul>` : ''}${bound.length ? `<ul class="rufmuster">${bound.join('')}</ul>` : ''}`;
  }

  /** BN/BA: 16×16-Merksymbol eines Rufmusters aus ui/ds_rufmuster.png. */
  signalSymbol(id) {
    const n = this.state.signSymbol?.(id);
    return n === null || n === undefined ? '' : regionIcon(`${SPRITE_BASE}ui/ds_rufmuster.png`, [n * 16, 0, 16, 16], 256, 16, 'rufmuster', 1 / 6);
  }

  /**
   * Paket BN: Fenster an einer Horchstelle. Horchen ist kostenlos, ein Ruf braucht Muster, Richtung und eine Ladung;
   * die Vorschau zeigt Warnung und Risiko, erst der getrennte Knopf ruft. Die Namensantwort bindet nur den Sprecher.
   */
  openSignalStation(stationId, feedback = '') {
    const s = this.state;
    const sr = s.content.signalRoutes;
    const st = sr?.stationen.find((x) => x.id === stationId);
    if (!st) return;
    const t = sr.texte;
    const actor = this.actor;
    const run = (fn) => this.as(fn, actor);
    const sel = this.signalUi?.station === stationId ? this.signalUi : { station: stationId, pattern: null, dir: st.directions[0], offer: null };
    this.signalUi = sel;
    const listen = run(() => s.listen(stationId));
    const known = Object.entries(st.patterns).filter(([id]) => s.meetsSignalRoutes({ requires_pattern: id }));
    if (!sel.pattern || !st.patterns[sel.pattern]) sel.pattern = known[0]?.[0] ?? null;
    const preview = sel.pattern ? run(() => s.previewCall(stationId, sel.pattern, sel.dir)) : null;
    const patterns = known.length
      ? `<ul class="items shoplist">${known.map(([id, p], i) => `<li class="item"><div>${this.signalSymbol(id)}<strong>${esc(p.form)}</strong><br><span class="desc">${esc(p.source)} – ${esc(p.meaning)}</span>${s.patternSound(id) ? `<br><span class="muted">${esc(s.patternSound(id).zeichen)}</span>` : ''}</div><div><button class="small" data-pattern="${id}" ${id === sel.pattern ? 'disabled' : ''}><span class="key">${i + 1}</span> ${id === sel.pattern ? 'Gewählt' : 'Wählen'}</button></div></li>`).join('')}</ul>`
      : `<p class="muted">${esc(t.unlearned)}</p>`;
    const dirs = st.directions.length > 1 ? `<div class="actions">${st.directions.map((d) => `<button class="small" data-dir="${d}" ${d === sel.dir ? 'disabled' : ''}>${DIRECTION_NAMES[d]}</button>`).join('')}</div>` : `<p class="muted">Der Trichter zeigt nach ${DIRECTION_NAMES[sel.dir]}.</p>`;
    const hints = listen.ok && listen.hints.length ? `<p class="lead">${esc(t.horch_an)}</p><ul class="hints">${listen.hints.map((h) => `<li>${esc(h.text)}</li>`).join('')}</ul>` : '';
    const pv = preview ? `<div class="status">${esc(preview.text)}${preview.ok ? `<br>${esc(preview.warning)}<br><span class="muted">${esc(preview.risk)}</span>` : ''}</div>` : '';
    const bindung = st.privateAnswer && sr.bindungen?.[stationId];
    const bound = !!s.signal.bindings?.[actor];
    const bind = !bindung ? '' : sel.offer
      ? `<div class="status"><strong>${esc(sel.offer.warning)}</strong><br>${esc(sel.offer.koop)}<br><span class="muted">${sel.offer.passives.map((p) => `${p.key === 'max_nerves' ? 'Höchstnerven' : 'Unruhe je Takt'} ${p.value > 0 ? '+' : ''}${p.value}`).join(' · ')}</span></div>
         <div class="actions"><button data-act="bind">Meinen Namen bewusst antworten</button><button data-act="silence">Schweigen</button></div>`
      : `<div class="actions"><button data-act="offer" ${bound ? 'disabled' : ''}>${bound ? esc(t.bound) : 'Namensantwort anbieten …'}</button></div>`;
    const el = this.open('signal', `
      <h3>${esc(STATION_NAMES[stationId] ?? 'Horchstelle')}${s.hasP2() ? ` <span class="muted">Spieler ${actor}</span>` : ''}</h3>
      ${hints}
      <h4>Rufmuster</h4>${patterns}${dirs}${pv}
      <div class="feedback">${feedback}</div>
      <div class="actions"><button data-act="call" ${preview?.ok ? '' : 'disabled'}>Rufen (1 Ladung · ${s.signal.charges}/3)</button></div>
      ${bind}
      <div class="actions"><button data-act="skip">Überspringen</button><button data-act="close">Gehen <span class="key">Esc</span></button></div>`, 'notebook shop');
    el.querySelector('[data-act=skip]').onclick = () => {
      const r = run(() => s.skipStation(stationId));
      this.signalUi = null;
      this.showMessage('Übersprungen', r.text);
    };
    el.querySelectorAll('[data-pattern]').forEach((b) => { b.onclick = () => { sel.pattern = b.dataset.pattern; this.openSignalStation(stationId); }; });
    el.querySelectorAll('[data-dir]').forEach((b) => { b.onclick = () => { sel.dir = b.dataset.dir; this.openSignalStation(stationId); }; });
    el.querySelector('[data-act=close]').onclick = () => this.close();
    el.querySelector('[data-act=call]').onclick = () => {
      const cmd = `ruf:${stationId}:${sel.pattern}:${sel.dir}:${Date.now()}`;
      const { handled, result } = run(() => s.confirmCall(cmd, stationId, sel.pattern, sel.dir));
      if (!handled) { this.openSignalStation(stationId, esc(result.text)); return; }
      run(() => s.cancelPrivateAnswer(actor));
      this.signalUi = null;
      const parts = [result.text, result.flag ? t.wissen : '', result.alarm ? t.alarm : ''].filter(Boolean);
      this.showMessage(STATION_NAMES[stationId] ?? 'Ruf', parts.join('\n\n'), { footer: result.kind === 'fallback' ? `−${result.nerves} Nerven · Ladungen ${s.signal.charges}/3` : `Ladungen ${s.signal.charges}/3` });
    };
    el.querySelector('[data-act=offer]')?.addEventListener('click', () => {
      const offer = run(() => s.offerPrivateAnswer(stationId, actor));
      if (!offer.ok) { this.openSignalStation(stationId, esc(offer.text)); return; }
      sel.offer = offer;
      this.openSignalStation(stationId);
    });
    el.querySelector('[data-act=silence]')?.addEventListener('click', () => { run(() => s.cancelPrivateAnswer(actor)); sel.offer = null; this.openSignalStation(stationId, esc(t.horch_aus)); });
    el.querySelector('[data-act=bind]')?.addEventListener('click', () => {
      const cmd = `bindung:${stationId}:${actor}:${Date.now()}`;
      const { handled, result } = run(() => s.acceptPrivateAnswer(cmd, stationId, actor));
      sel.offer = null;
      if (!handled) { this.openSignalStation(stationId, esc(result.text)); return; }
      run(() => s.setComposure(Math.min(s.composure, s.maxComposure())));
      this.signalUi = null;
      this.showMessage('Namensantwort', [result.text, t.bindung_an, s.hasP2() ? result.koop : ''].filter(Boolean).join('\n\n'));
    });
  }

  /** Paket BG: offene persönliche Ansprüche (Hüter- und Prüfungszutaten bei Hedda). */
  claimsHtml(player) {
    const s = this.state;
    const open = s.openClaimTexts?.(player) ?? [];
    if (!open.length) return '';
    return `<h4>${esc(s.content.claimTexts.k3b_notizbuch)}</h4><ul class="claims">${open.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
  }

  itemsListHtml() {
    const s = this.state;
    const p2 = s.hasP2();
    const other = s.acting === 2 ? 1 : 2;
    const all = s.sortInvItems(s.items(), 'art');
    const cats = ITEM_CATS.map((c) => ({ ...c, n: c.kinds ? all.filter((it) => c.kinds.includes(it.kind)).length : all.length }));
    if (!cats.some((c) => c.id === this.itemCat && c.n)) this.itemCat = 'alle';
    this.itemCats = cats.filter((c) => c.n || c.id === 'alle');
    const cat = cats.find((c) => c.id === this.itemCat);
    const subtabs = `<div class="tabs subtabs">${cats.map((c) => `<button class="tab ${c.id === this.itemCat ? 'sel' : ''}" data-itemcat="${c.id}" ${c.n ? '' : 'disabled'}>${esc(c.title)} <span class="muted">${c.n}</span></button>`).join('')}<span class="muted subkeys"><button class="keybtn" data-key="ArrowLeft"><span class="key">←</span></button><button class="keybtn" data-key="ArrowRight"><span class="key">→</span></button></span></div>`;
    const w = s.weaponStats();
    // Inventar-Komfort: sortieren, nach Pfad-Bedarf filtern (beide Spieler im Koop), „neu“ markieren
    const need = s.pfadBedarfAlle();
    const sortMode = this.invSortMode();
    const showNeed = cat.id === 'alle' || cat.id === 'zutaten';
    const needF = showNeed ? (this.invNeed ?? 'alle') : 'alle';
    let list = cat.kinds ? all.filter((it) => cat.kinds.includes(it.kind)) : all;
    if (needF !== 'alle') list = list.filter((it) => s.invNeeded(it.id, need) === (needF === 'benoetigt'));
    list = s.sortInvItems(list, sortMode);
    const grouped = cat.id === 'zutaten' && sortMode === 'art' && needF === 'alle' && list.some((it) => s.invNeeded(it.id, need));
    if (grouped) list = [...list.filter((it) => s.invNeeded(it.id, need)), ...list.filter((it) => !s.invNeeded(it.id, need))];
    this.invSeenPending = { player: s.acting ?? 1 }; // beim Verlassen des Reiters gilt alles als gesehen
    let group = null;
    const rows = list.map((it) => {
      let action = '';
      const tainted = s.isCorrupted(it.id);
      if (it.kind === 'weapon') action = s.weapon === it.id ? `<span class="badge likely">ausgerüstet</span>${tainted ? `<br><button class="small" data-unequip="${it.id}">Ablegen</button>` : ''}` : `<button class="small" data-equip="${it.id}">Ausrüsten</button>`;
      else if (it.kind === 'gear') action = s.isWorn(it.id) ? `<span class="badge likely">angelegt</span><br><button class="small" data-takeoff="${it.slot}">Ablegen</button>` : `<button class="small" data-wear="${it.id}">Anlegen</button>`;
      else if (it.kind === 'consumable' && !it.combat_only) action = `<button class="small" data-use="${it.id}">Benutzen</button>${s.quickItemOk(it.id) ? `<br><button class="small quickpin${s.isQuickItem(it.id) ? ' on' : ''}" data-quick="${it.id}" title="${s.isQuickItem(it.id) ? 'Aus der Schnellleiste nehmen' : 'In die Schnellleiste legen (Tasten nach den Welt-Fähigkeiten)'}">${s.isQuickItem(it.id) ? '★ in der Leiste' : '☆ in die Leiste'}</button>` : ''}`;
      else if (it.combat_only) action = '<span class="muted">nur im Kampf</span>';
      else if (it.kind === 'potion') {
        const chk = s.drinkCheck(it.id);
        action = chk.ok ? `<button class="small" data-drink="${it.id}">Trinken</button><br><span class="muted">Risiko ${Math.round(chk.risk * 100)} %</span>` : chk.ritual ? '<button class="small" data-recipe="1">Ritual nötig</button>' : '<span class="muted">nicht trinkbar</span>';
      } else if (it.kind === 'formula') action = '<button class="small" data-recipe="1">Rezept</button>';
      else if (it.kind === 'artifact') {
        // Artefakte wirken, solange man sie bei sich hat. Korrumpierte darf man ausnahmsweise beiseitelegen.
        if (s.isSetAside(it.id)) action = `<span class="badge suspected">${korrIcon('set_aside', 'beiseitegelegt')}ruht</span><br><button class="small" data-takeup="${it.id}">Aufnehmen</button>`;
        else action = `<span class="badge likely">wirkt</span>${tainted ? `<br><button class="small" data-aside="${it.id}">Beiseitelegen</button>` : ''}`;
        if (s.borrowed.includes(it.id)) action += '<br><span class="muted">vom Revier geliehen</span>';
      } else if (it.kind === 'ingredient') action = '<span class="muted">Zutat</span>';
      else if (it.kind === 'trophy') action = `<span class="muted rar-${itemRarity(it)}">Beutestück · ${RARITY_NAMES[itemRarity(it)]}</span>`;
      if (!action && it.inspect) action = `<button class="small" data-inspect="${it.id}">Untersuchen</button>`;
      if (tainted && s.itemCount(s.corruptionRules().cleanse_item)) action += `${action ? '<br>' : ''}<button class="small" data-cleanse="${it.id}">Reinigen (Läutersalz)</button>`;
      const wt = s.itemWeight(it.id);
      if (wt > 0) action += `${action ? '<br>' : ''}<span class="muted weight">${fmtLb(wt * it.count)} Pfd.</span>`;
      if (p2 && it.kind !== 'key') action += ` <button class="small give" data-give="${it.id}" title="Eins an Spieler ${other} geben">→ Sp. ${other}</button>`;
      if (s.canDrop(it.id) && !(it.kind === 'weapon' && s.weapon === it.id)) action += ` <button class="small drop" data-drop="${it.id}" title="Wegwerfen (eins)">×</button>`;
      const stat = it.kind === 'weapon' ? ` <span class="muted">Angriff ${it.atk}${it.occult ? ', stark gegen Okkultes' : ''}</span>`
        : it.kind === 'gear' ? ` <span class="muted">${GEAR_SLOT_NAMES[it.slot]}</span>` : '';
      const effects = (it.kind === 'artifact' || it.kind === 'gear' ? artifactEffectsHtml(it) : '') + vergleichHtml(s, it.id);
      const taint = tainted ? corruptionHtml(s, it.id) : '';
      const laune = it.kind === 'artifact' && !s.isSetAside(it.id) ? launeHtml(s, it.id) : '';
      let head = '';
      if (grouped) {
        const g = s.invNeeded(it.id, need) ? 'need' : 'free';
        if (g !== group) head = `<li class="invgroup ${g}">${g === 'need' ? '★ Für den Pfad benötigt' : 'Nicht benötigt'}</li>`;
        group = g;
      }
      const isNew = s.isItemNew(it.id) ? ' <span class="badge neu">neu</span>' : '';
      const wert = sortMode === 'wert' ? ` <span class="muted invwert">${coin}${s.invUnitValue(it.id) * it.count} Sch.</span>` : '';
      return `${head}<li class="item${tainted ? ' tainted' : ''}${isNew ? ' isnew' : ''}${it.id === this.invSelId ? ' inv-sel' : ''}" data-itemrow="${it.id}" data-invtext="${esc(`${it.name} ${it.desc ?? ''}`.toLowerCase())}"><div>${it.kind === 'potion' || it.kind === 'formula' ? itemIconBig(it.id) : itemIcon(it.id)}<strong>${esc(it.name)}</strong>${it.count > 1 ? ` ×${it.count}` : ''}${isNew}${stat}${wert}${tainted ? ` ${korrBadge()}` : ''}${bedarfHtml(need, it.id, { players: p2 })}<br><span class="desc">${esc(it.desc)}</span>${effects}${laune}${taint}</div><div>${action}</div></li>`;
    }).join('');
    const carried = s.activeArtifacts();
    const maxArt = s.artifactMaxActive();
    const arts = carried.length
      ? `<div class="status"><span class="artslots">${artifactSlots(carried, maxArt, carried.length > maxArt || s.unruhe >= 60)}</span>Artefakte dabei <strong>${carried.length}</strong>${s.artifactUnruhe() ? ` · <span class="curse">Unruhe +${fmtRate(s.artifactUnruhe() * s.unruheGainMult())} pro Sekunde</span>` : ''} · Alles, was du bei dir trägst, wirkt: Vorteile wie Flüche. Was du nicht brauchst, lagere im Büro ein. <span class="laune-hinweis">Lange getragene Artefakte binden sich an dich: Sie werden stärker, wollen ab „Gebunden“ aber jede halbe Stunde etwas und grollen, wenn sie es nicht bekommen.</span>${carried.length > maxArt ? ` <span class="curse">Mehr als ${maxArt} zerren heftig aneinander.</span>` : ''}</div>` : '';
    const drain = s.corruptionDrain();
    const taintBox = drain.count
      ? `<div class="status taintbox">${korrIcon('pulse1', 'Korruption')}<strong>${drain.count}</strong> korrumpierte${drain.count === 1 ? 's Stück zehrt' : ' Stücke zehren'} an dir: <span class="curse">−${fmtRate(drain.hp)} Leben, −${fmtRate(drain.nerves)} Nerven pro Sekunde</span>. Ablegen hilft sofort, reinigen Dr. Varga im Revier oder Läutersalz (Nell).</div>`
      : s.corruptedItems().length ? '<div class="status taintbox muted">Korrumpierte Stücke liegen abgelegt in deiner Tasche. Sie zehren erst wieder, wenn du sie trägst.</div>' : '';
    return `
      ${carryHtml(s)}${taintBox}
      <div class="status">Leben <strong>${s.hp}/${s.maxHp}</strong> · Nerven <strong>${Math.round(s.composure)}/${s.maxComposure()}</strong> · Waffe <strong>${esc(w.name)}</strong> (Angriff ${w.atk}) · ${coin}<strong>${s.money}</strong> Schilling</div>
      ${cat.id === 'alle' || cat.id === 'waffen' || cat.id === 'kleidung' ? this.equipBoxHtml() : ''}
      ${cat.id === 'alle' || cat.id === 'artefakte' ? arts : ''}
      ${subtabs}
      ${this.invToolsHtml(showNeed, needF, sortMode)}
      <ul class="items invlist">${rows || (needF !== 'alle' ? '<li class="empty">Nichts davon in dieser Auswahl.</li>' : '<li class="empty">Deine Taschen sind leer.</li>')}<li class="empty inv-none" hidden>Nichts gefunden.</li></ul>`;
  }

  /** Figur + Ausrüstungs-Sets. Zugeklappt, solange nichts angelegt und kein Set gespeichert ist, und auf
   *  niedrigen Bildschirmen (Handy quer), damit das erste Item ohne Scrollen sichtbar ist (Codex-Bericht 11.12.).
   *  Ein Tipp auf „Zeigen“ klappt auf; die Wahl gilt, bis das Spiel neu geladen wird. */
  equipBoxHtml() {
    const s = this.state;
    const worn = ['hut', 'mantel', 'amulett'].map((slot) => s.gear?.[slot]).filter((id) => id && s.itemCount(id));
    const saved = s.gearSetList().filter(Boolean).length;
    const niedrig = typeof matchMedia === 'function' && matchMedia('(max-height: 500px)').matches;
    const open = this.equipOpen ?? (!niedrig && (worn.length > 0 || saved > 0));
    const icons = [s.weapon, ...worn].filter((id) => id && s.itemCount(id)).map((id) => `<span class="eq-part" title="${esc(s.item(id).name)}">${itemIcon(id)}</span>`).join('');
    const info = worn.length ? `${worn.length} angelegt` : 'nichts angelegt';
    const sets = saved ? `<span class="muted">Sets ${saved}/${GEAR_SET_NAMES.length}</span>` : '';
    const head = `<div class="eq-head"><strong>Ausrüstung</strong><span class="eq-parts">${icons}</span><span class="muted">${info}</span>${sets}
      <button class="small chip eq-toggle" data-equiptoggle aria-expanded="${open}">${open ? 'Zuklappen ▴' : 'Zeigen ▾'}</button></div>`;
    return `<div class="equipbox${open ? ' open' : ''}">${head}${open ? paperDoll(s) + gearSetsHtml(s) : ''}</div>`;
  }

  /** Unterreiter (Alle/Waffen/…) wechseln und dabei das gewählte Item im Blick behalten. */
  switchItemCat(id) {
    const rowOf = (n) => n?.closest?.('[data-itemrow]')?.dataset.itemrow;
    const keep = rowOf(this.padSelEl) ?? rowOf(document.activeElement) ?? this.invSelId ?? null;
    this.itemCat = id;
    this.forgetScroll('notebook', /^UL\./);
    this.renderNotebook('');
    const el = this.modal === 'notebook' ? this.layer.firstElementChild : null;
    if (el) this.keepInvView(el, keep);
  }

  /** Beim Wechsel des Unterreiters: die Reiterleiste oben halten, damit die Liste nicht unter Figur und Sets
   *  verschwindet, und das gewählte Item in der (eigens scrollenden) Liste wieder zeigen. */
  keepInvView(el, keepId) {
    const tabs = el.querySelector('.tabs.subtabs');
    if (tabs) {
      const b = el.getBoundingClientRect(); // das Notizbuch-Fenster selbst scrollt
      const r = tabs.getBoundingClientRect();
      if (r.top < b.top || r.top > b.top + b.height * 0.4) el.scrollTop += r.top - b.top - 4;
    }
    const row = keepId ? el.querySelector(`.invlist [data-itemrow="${CSS.escape(keepId)}"]`) : null;
    const list = row?.closest('.invlist');
    if (!row || !list) return;
    row.classList.add('inv-sel');
    const l = list.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    if (r.top < l.top || r.bottom > l.bottom) list.scrollTop += r.top - l.top - Math.max(0, (l.height - r.height) / 2);
  }

  /** Inventar-Komfort: Sortierknöpfe, Filterfeld und (Alle/Zutaten) der Bedarfs-Filter. Keine .tab-Knöpfe, damit das Gamepad sie erreicht. */
  invToolsHtml(showNeed, needF, sortMode) {
    const s = this.state;
    const nNew = s.newItemCount();
    const sorts = INV_SORTS.map((o) => `<button class="small chip${o.id === sortMode ? ' sel' : ''}" data-invsort="${o.id}" aria-pressed="${o.id === sortMode}">${esc(o.title)}</button>`).join('');
    const needs = showNeed ? `<span class="invgrp"><span class="muted">Pfad:</span> ${INV_NEED_FILTERS.map((o) => `<button class="small chip${o.id === needF ? ' sel' : ''}" data-invneed="${o.id}" aria-pressed="${o.id === needF}">${esc(o.title)}</button>`).join('')}</span>` : '';
    return `<div class="invtools"><span class="invgrp"><span class="muted">Sortieren:</span> ${sorts}</span>${needs}
      <span class="invgrp invfind"><input type="search" class="inv-search" placeholder="Im Inventar filtern …" value="${esc(this.invQuery ?? '')}" aria-label="Inventar filtern">${nNew ? ` <span class="badge neu">${nNew} neu</span>` : ''}</span></div>`;
  }

  /** Sortierung merken (je Gerät; ohne Speicher gilt „Art“). */
  invSortMode() {
    if (!this.invSort) {
      try { this.invSort = localStorage.getItem('nebelakten-invsort') || 'art'; } catch { this.invSort = 'art'; }
    }
    if (!INV_SORTS.some((o) => o.id === this.invSort)) this.invSort = 'art';
    return this.invSort;
  }

  setInvSort(id) {
    this.invSort = INV_SORTS.some((o) => o.id === id) ? id : 'art';
    try { localStorage.setItem('nebelakten-invsort', this.invSort); } catch { /* egal */ }
  }

  /** Filterfeld: blendet Zeilen aus, ohne neu zu zeichnen (das Feld behält den Fokus). */
  filterInventory(el) {
    const q = (this.invQuery ?? '').trim().toLowerCase();
    let shown = 0;
    let rows = 0;
    el.querySelectorAll('.invlist [data-itemrow]').forEach((li) => {
      rows++;
      const hit = !q || (li.dataset.invtext ?? '').includes(q);
      li.hidden = !hit;
      if (hit) shown++;
    });
    el.querySelectorAll('.invlist .invgroup').forEach((g) => { g.hidden = !!q; });
    const none = el.querySelector('.inv-none');
    if (none) none.hidden = !(q && rows && !shown);
  }

  /** Inventar wurde angesehen: „neu“-Markierungen dieses Spielers löschen (beim Verlassen des Reiters oder Schließen). */
  flushItemsSeen(keep = null) {
    const p = this.invSeenPending;
    if (!p || (keep && keep.player === p.player)) return;
    this.invSeenPending = null;
    this.state.withPlayer(p.player, () => this.state.markItemsSeen(), { quiet: true });
  }

  caseHtml(caseId) {
    const s = this.state;
    const facts = s.knownFacts(caseId);
    const order = { likely: 0, suspected: 1, refuted: 2 };
    facts.sort((a, b) => order[s.factStatus(a)] - order[s.factStatus(b)]);
    // Musterweber (Faden, Sequenz 7): markiert Informationen, die sich noch verknüpfen lassen
    const linkable = new Set();
    if (s.passive('link_hints')) {
      const usable = (f) => !['unknown', 'refuted'].includes(s.factStatus(f));
      for (const d of s.content.deductions) {
        if (s.hasConclusion(d.id)) continue;
        for (const [a, b] of d.pairs) if (usable(a) && usable(b)) { linkable.add(a); linkable.add(b); }
      }
    }
    const factItems = facts.map((f) => {
      const st = s.factStatus(f);
      const n = s.factSources(f).length;
      const glimmt = glimmenNehmen(this, f) ? ' glimmer' : ''; // frisch bestätigt: glimmt beim ersten Öffnen einmal auf
      return `<li><button class="fact ${st} ${this.selected.includes(f) ? 'sel' : ''}${glimmt}" data-fact="${f}" ${st === 'refuted' ? 'data-refuted="1"' : ''}>
        ${this.badge(st)} ${linkable.has(f) ? `${journalMark('string_pin', 'Lässt sich verknüpfen')} ` : ''}${esc(s.fact(f).text)} <span class="src">${n}×</span>${s.fact(f).case !== caseId ? `<span class="cross">Spur aus ${esc(s.content.cases.find((c) => c.id === s.fact(f).case)?.title.split(':')[0] ?? 'einem anderen Fall')}</span>` : ''}</button></li>`;
    }).join('');
    const ded = s.content.deductions.filter((d) => d.case === caseId && s.hasConclusion(d.id));
    // Eine Vermutung sagt gleich, welche Information noch eine Quelle braucht und wo es eine gibt
    const badge = (id) => { const st = schlussStatus(s, id); return `<span class="badge ${st.cls}">${esc(st.label)}</span>`; };
    const concl = ded.map((d) => `<li class="${s.isSettled(d.id) ? '' : 'open'}" data-ded="${d.id}"><strong>${esc(d.name)}</strong> ${badge(d.id)}<br>${esc(d.text)}</li>`).join('');
    const total = s.content.deductions.filter((d) => d.case === caseId && d.honor !== 0).length;
    const detailId = this.selected[this.selected.length - 1];
    const detail = detailId
      ? `<strong>Quellen:</strong>${s.factStatus(detailId) === 'refuted' ? journalMark('contradicts', 'Widerlegt') : s.factSources(detailId).length > 1 ? journalMark('same_source', 'Mehrere Quellen bestätigen das') : ''}
        <ul class="sources">${s.factSources(detailId).map((c) => `<li>${sourceFace(s.content, s.clue(c), s.factStatus(detailId) === 'refuted')}<div><em>${esc(s.content.maps[s.clue(c).source]?.name ?? s.clue(c).source)}:</em> ${esc(s.clue(c).text)}</div></li>`).join('')}</ul>`
      : 'Klicke eine Information an, um ihre Quellen zu sehen. Ab zwei Quellen gilt sie als sehr wahrscheinlich. Wähle zwei Informationen und verknüpfe sie.';
    // Neulings-Durchlauf K3 (22.12.): Fälle wie „Finde Starling“ haben weder Informationen noch Schlüsse. Der Reiter bat trotzdem
    // ums Verknüpfen. Dann sagt er, wo es weitergeht.
    const ohneSchluesse = !facts.length && !total && caseId !== 'side' && !Object.values(s.content.facts).some((f) => f.case === caseId);
    if (ohneSchluesse) {
      return `
      <div class="actions"><button class="small" data-act="quests">← Zurück zu den Aufträgen</button></div>
      <h4>${esc(s.content.cases.find((c) => c.id === caseId)?.title ?? 'Fallakte')}</h4>
      <p class="muted">In dieser Akte gibt es nichts zu verknüpfen. Was als Nächstes zu tun ist, steht unter Aufträge und im Wegweiser oben links.</p>`;
    }
    return `
      <div class="actions"><button class="small" data-act="quests">← Zurück zu den Aufträgen</button></div>
      <h4>${esc(s.content.cases.find((c) => c.id === caseId)?.title ?? 'Fallakte')}</h4>
      <div class="cols">
        <div class="col">
          <h4>Informationen (${facts.length})</h4>
          <ul class="facts">${factItems || '<li class="empty">Noch nichts.</li>'}</ul>
        </div>
        <div class="col">
          <h4>Schlussfolgerungen${caseId !== 'side' ? ` (${ded.filter((d) => d.honor !== 0).length}/${total})` : ''}</h4>
          <ul class="concl">${concl || '<li class="empty">Wähle zwei Informationen aus und verknüpfe sie.</li>'}</ul>
        </div>
      </div>
      <div class="detail">${detailId ? '' : `<img class="casefile" src="${caseFileUrl(caseId)}" alt="" onerror="this.remove()">`}${detail}</div>`;
  }

  toggleFact(id) {
    if (this.selected.includes(id)) this.selected = this.selected.filter((x) => x !== id);
    else this.selected = [...this.selected, id].slice(-2);
    this.renderNotebook('');
    // Die Quellen stehen unter beiden Spalten: bei 1280×720 lagen sie nach dem Klick unter dem Rand, man sah nichts passieren
    if (this.selected.includes(id)) this.layer?.querySelector?.('.panel .detail')?.scrollIntoView?.({ block: 'nearest' });
  }

  /** Der Fall, der gerade im Notizbuch offen ist (auch im Archiv), sonst null. */
  currentCase() {
    if (this.tab === 'archiv') return this.archiveCase ?? null;
    // Nur echte Fall-Reiter haben Verknüpfen (vorher standen die Knöpfe auch unter Kulte, Zeitung, Post, Tiere und Akte)
    return this.visibleCases().some((c) => c.id === this.tab) ? this.tab : null;
  }

  /** Archiv: gelöste Fälle mit ihrem Ende; ein Klick öffnet die alten Informationen. */
  archiveHtml(solved) {
    const s = this.state;
    const list = solved.map((c) => {
      const end = s.content.endings[s.endings[c.id]];
      return `<button class="tab ${c.id === this.archiveCase ? 'sel' : ''}" data-archive="${c.id}">${esc(c.title)}${end ? ` <span class="muted">· ${esc(end.title ?? '')}</span>` : ''}</button>`;
    }).join('');
    return `<div class="archive-list">${list}</div>${this.archiveCase ? this.caseHtml(this.archiveCase) : ''}`;
  }

  /** Personen, mit denen man gesprochen hat: Gesicht, Rolle, Ort, laufende Aufträge. */
  /** Paket I: Akte zu den Sekten (I_fraktionen.png) – Ermittlungsstand aus den Schritten des Auftrags. */
  factionsHtml() {
    const s = this.state;
    const quests = { rostbrueder: 'rost_im_hafen', schleierschwestern: 'graue_schleier' };
    const rows = Object.entries(quests).filter(([, q]) => s.quests[q]).map(([fid, q]) => {
      const f = s.content.factions?.[fid];
      if (!f) return '';
      const steps = s.questSteps(q);
      const done = steps.filter((x) => x.done).length;
      const level = s.quests[q] !== 'active' ? 5 : Math.min(4, Math.round((done / steps.length) * 5));
      const [icon, label] = s.quests[q] !== 'active' ? ['infiltrated', 'zerschlagen'] : done === 0 ? ['suspicious', 'Verdacht']
        : done < steps.length - 1 ? ['hostile', 'feindlich'] : ['tolerated', 'fast am Ziel'];
      return `<li>${uiSprite('frak', icon, 1 / 8, 'frakico', label)}<div><strong>${esc(f.full ?? f.name)}</strong> <span class="muted">${label}</span><br>${uiSprite('frak', `${fid}${level}`, 1 / 6, 'frakbar')}
        <br><span class="muted">${esc(f.motto ?? '')}</span></div></li>`;
    }).join('');
    return rows ? `<h4>Sekten</h4><ul class="people factions">${rows}</ul><h4>Personen</h4>` : '';
  }

  /** BQ: Steckbrief je Kult, wächst mit der Umtriebe-Stufe; laufende Ereignisse und der Wegweiser der Stufe. */
  kulteHtml() {
    const s = this.state;
    const kurz = { sk_asche: 'asche', sk_flut: 'flut', sk_chor: 'chor' };
    const aktiv = s.sektenAlleAktiven();
    const cards = s.sektenKulte().map((k) => {
      const st = s.sektenStufe(k.id);
      const text = s.sektenStufeText(k.id);
      const mine = aktiv.filter((e) => e.kult === k.id);
      return `<li class="kult"><div class="kulthead">${uiSprite('skumtriebe', `${kurz[k.id]}_${st}`, 1 / 6, 'kulticon', `Stufe ${st}`)}<strong>${esc(k.name)}</strong> <span class="muted">${esc(k.beiname)}</span>
        <span class="badge ${st >= 2 ? 'refuted' : st === 1 ? 'suspected' : 'likely'}">${esc(s.sektenStufeName(k.id))}</span></div>
        <p class="desc">${esc(k.glaube[0])} Erkennungszeichen: ${esc(k.erkennungszeichen)}.</p>
        ${s.sektenSteckbrief(k.id).map((p) => `<p>${esc(p)}</p>`).join('')}
        ${mine.length ? `<p><b>Gerade:</b> ${mine.map((e) => `${esc(e.titel)} (${esc(s.content.maps[e.map]?.name ?? e.map)})`).join(' · ')}</p>` : ''}
        ${text?.wegweiser ? `<p class="muted">Wegweiser: ${esc(text.wegweiser)}</p>` : ''}</li>`;
    }).join('');
    return `<h4>Wandernde Kulte</h4><p class="muted">Drei Sekten treiben sich durch Kettlegate, Wexmoor und Dunscar. Spuren lesen, Einladungen ablehnen, Brunnen reinigen, Kultplätze abbauen: Jede Hilfe senkt ihre Umtriebe, jedes übersehene Zeichen stärkt sie.</p><ul class="kulte">${cards}</ul>`;
  }

  peopleHtml() {
    const people = knownPeople(this.state);
    if (!people.length) return `${this.factionsHtml()}<p class="empty">Du hast noch mit niemandem gesprochen.</p>`;
    const hint = '<p class="muted peoplehint">Auf eine Person tippen: die Stadtkarte zeigt alle Orte, an denen sie sein kann.</p>';
    return `${this.factionsHtml()}${hint}<ul class="people">${people.map((p) => {
      const face = headFace(p.id, esc(p.name));
      const places = personPlaces(this.state, p.id);
      const where = places.length ? places.map((x) => `<span class="${x.now ? 'now' : 'maybe'}">${esc(x.mapName)}</span>`).join(', ') : 'unterwegs';
      const pinned = this.personPin === p.id;
      return `<li class="${p.quests.length ? 'busy' : ''}${pinned ? ' pinned' : ''}" data-person="${p.id}" role="button" tabindex="0" title="Auf der Stadtkarte zeigen">${face}<div><strong>${esc(p.name)}</strong> <span class="muted">${esc(p.role)}</span> ${relationBadge(this.state, p.id, this.state.mood(p.id) !== 'neutral')}${pinned ? '<span class="badge track">auf der Karte</span>' : ''}
        <br><span class="where">${where}</span>${p.quests.map((q) => `<br><span class="qtag">${esc(q)}</span>`).join('')}</div>${places.length ? '<span class="mapbtn">Karte ›</span>' : ''}</li>`;
    }).join('')}</ul>`;
  }

  combine() {
    if (this.selected.length !== 2) return;
    const [a, b] = this.selected;
    const { result, deduction } = this.state.combine(a, b);
    this.selected = [];
    const msg = {
      new: `<span class="good">Erkenntnis: ${esc(deduction?.name)}</span>`,
      known: 'Diese Verbindung hast du schon gezogen.',
      refuted: 'Eine der beiden Informationen ist widerlegt. Darauf lässt sich nichts bauen.',
      none: 'Diese Informationen ergeben zusammen keinen Sinn.',
    }[result];
    this.renderNotebook(msg);
    if (result === 'new') spurBestaetigt(this, { facts: [a, b], deductions: [deduction.id] }); // Lösen belohnender (11.12.)
  }

  /** Ab Wexmoor: alle Paare des offenen Falls auf einmal verknüpfen. */
  autoCombine() {
    const caseId = this.currentCase();
    if (!caseId || !this.state.autoLinkFrei()) return;
    const { result, deductions } = this.state.autoCombine(caseId);
    this.selected = [];
    const msg = result === 'new'
      ? `<span class="good">Automatisch verknüpft: ${deductions.map((d) => esc(d.name)).join(', ')}</span>`
      : 'Nichts Neues zu verknüpfen. Dir fehlen noch Informationen.';
    this.renderNotebook(msg);
    if (result === 'new') spurBestaetigt(this, { deductions: deductions.map((d) => d.id) });
  }


  // --- Pfad, Tränke, Händler, Kessel --------------------------------------------

  /** Seb 2026-11-26: Was fehlt für die nächsten Sequenzen und wo gibt es das; dazu Wegbeschreibungen in Calderwick. */
  aufstiegHtml({ orte = true } = {}) {
    const s = this.state;
    if (!s.pathway) return ''; // Neue-Spieler-Prüfung 06.12.: auch in Kapitel 1–3, der Wegweiser zeigt bei „Werde stärker“ hierher
    const blocks = aufstiegHinweise(s).map((b) => `<div class="aufstieg"><strong>${esc(b.titel)}</strong><ul class="steps">${b.zeilen.map((z) => `<li class="${z.ok ? 'done' : ''}">${z.ok ? '✓' : '○'} ${esc(z.text)}${z.wo ? `<br><span class="muted">→ ${esc(z.wo)}</span>` : ''}</li>`).join('')}</ul></div>`).join('');
    const o = orte && s.flags?.has?.('k4_arrived') ? wichtigeOrte(s) : [];
    const ol = o.length ? `<h4>Wichtige Orte in Calderwick</h4><ul class="steps">${o.map((x) => `<li><strong>${esc(x.name)}</strong><br><span class="muted">${esc(x.wo)}</span></li>`).join('')}</ul>` : '';
    return blocks || ol ? `<h4>Was du für den Aufstieg brauchst</h4>${blocks}${ol}` : '';
  }

  pathwayHtml() {
    const s = this.state;
    const all = s.content.pathways;
    if (!s.isBeyonder()) {
      return `
        <p class="lead">Du hast noch keinen Trank getrunken. Auf dem <strong>Nachtmarkt</strong> unter der Krähenbrücke erklärt dir Sabeth Orr die Pfade, Cornelius Kittering verkauft Formeln, Nell Rauhfuß die Zutaten. Gebraut wird am Kessel.</p>
        <ul class="paths">${Object.entries(all).map(([pid, p]) => `<li>${emblem(pid, 32)}<strong style="color:${p.color}">${esc(p.name)}</strong><br><em>„${esc(p.principle)}“</em> ${esc(p.digest_hint)}</li>`).join('')}</ul>
        ${this.basicSkillsHtml(s)}
        ${this.recipesHtml(false)}`;
    }
    const p = s.pathwayDef();
    const cur = s.pathway;
    const seqs = Object.keys(p.seqs).map(Number).sort((a, b) => b - a);
    const rows = seqs.map((n) => {
      const sd = p.seqs[n];
      const reached = n >= cur.seq;
      // Paket A: Sockel der Pfad-Leiter (leer = als Nächstes, verriegelt = später, Riss bei hoher Unruhe)
      const socket = uiSprite('ladder', !reached ? (n === cur.seq - 1 ? 'empty' : 'locked') : n === cur.seq && s.unruhe >= 60 ? 'cracked' : 'unlocked', 1 / 12, 'socket');
      // Seb 04.12.: Namen noch nicht erreichter Sequenzen nicht verraten
      if (!reached) return `<li class="seq locked">${socket}<strong>Sequenz ${n}</strong> <span class="muted">noch nicht erreicht${sd.skill2 || sd.talent ? ` · bringt ${[sd.skill.name, sd.skill2?.name, sd.skill3?.name, sd.talent?.name].filter(Boolean).map(esc).join(', ')}` : ''}</span></li>`;
      const talent = sd.talent ? this.talentRowHtml(s, sd.talent) : '';
      // Meisterschaft (Seb 07.12.): ältere Fertigkeiten wirken mit jeder weiteren Sequenz stärker
      const mf = meisterFaktor(n, cur.seq);
      const meister = mf > 1 ? ` <span class="muted meister">Meisterschaft +${Math.round((mf - 1) * 100)} %</span>` : '';
      const hgScene = (n === 4 || n === 2) && n === cur.seq ? sceneImg(`hg_seq${n}_${cur.id}`) : ''; // Paket CO: Sequenzbild der großen Stufen
      return `<li class="seq${sd.durchbruch ? ' durchbruch' : ''}">${socket}<strong>Sequenz ${n}: ${esc(sd.name)}</strong> ${sd.durchbruch ? `<span class="badge halbgott">${esc(sd.durchbruch)}</span>` : ''}${n === cur.seq ? '<span class="badge likely">aktuell</span>' : ''}${hgScene}<br>
        <span class="desc">${esc(sd.desc)}</span><br>
        ${skillIcon(sd.skill.id) || '⚔ '}<strong>${esc(sd.skill.name)}</strong> <span class="muted">(${sd.skill.cost} K${s.skillComposureCost({ ...sd.skill, seq: n }) ? ` · ${s.skillComposureCost({ ...sd.skill, seq: n })} Nerven` : ''})</span> ${esc(sd.skill.desc)}${aoeNote(sd.skill)}${meister} ${this.skillVisBtn(s, sd.skill.id)}
        ${sd.skill2 ? `<br>${skillIcon(sd.skill2.id) || '⚔ '}<strong>${esc(sd.skill2.name)}</strong> <span class="muted">(${sd.skill2.cost} K${s.skillComposureCost({ ...sd.skill2, seq: n }) ? ` · ${s.skillComposureCost({ ...sd.skill2, seq: n })} Nerven` : ''})</span> ${esc(sd.skill2.desc)}${aoeNote(sd.skill2)}${meister} ${this.skillVisBtn(s, sd.skill2.id)}` : ''}
        ${sd.skill3 ? `<br>${skillIcon(sd.skill3.id) || '⚔ '}<strong>${esc(sd.skill3.name)}</strong> <span class="muted">(${sd.skill3.cost} K${s.skillComposureCost({ ...sd.skill3, seq: n }) ? ` · ${s.skillComposureCost({ ...sd.skill3, seq: n })} Nerven` : ''})</span> ${esc(sd.skill3.desc)}${aoeNote(sd.skill3)}${meister} ${this.skillVisBtn(s, sd.skill3.id)}` : ''}
        ${talent}
        ${(sd.passives ?? []).map((x) => `<br>✧ ${esc(x.text)}`).join('')}</li>`;
    }).join('');
    const d = Math.floor(cur.digestion);
    return `
      <div class="pathhead"><div class="pathcard"><img src="${pathwayCardUrl(cur.id)}" alt="" width="96" height="128" onerror="this.parentNode.remove()"><span style="color:${p.color}">Sequenz ${cur.seq}<br>${esc(s.seqDef().name)}</span></div><div>${emblem(cur.id, 32)}<strong style="color:${p.color}">${esc(p.name)}</strong> · Sequenz ${cur.seq}: ${esc(s.seqDef().name)}</div></div>
      <div class="meters2">
        <div class="meter"><span>Verdaut</span><div class="bar"><div class="dfill" style="width:${d}%"></div></div>${uiSprite('digest', `fill${Math.min(100, Math.floor(d / 20) * 20)}`, 1 / 8, 'digestbar')}${d >= 100 ? uiSprite('digest', 'digested', 1 / 12, 'digestico', 'Verdaut') : ''}<em>${cur.seq <= 6 && cur.digestion < 100 ? fmtDigest(cur.digestion) : d} %</em></div>
        <div class="meter"><span>Unruhe</span><div class="bar"><div class="ufill ${s.unruhe >= 60 ? 'low' : ''}" style="width:${s.unruhe}%"></div></div>${s.unruhe >= 60 ? uiSprite('digest', 'warning', 1 / 12, 'digestico', 'Gefahr') : ''}<em>${Math.round(s.unruhe)}</em></div>
        <div class="meter vialm">${uiSprite('vial', `v${pctStep(s.composure / s.maxComposure(), 6)}`, 1 / 24, 'vial', 'Nerven')}<span>Nerven</span><em>${Math.round(s.composure)}/${s.maxComposure()}</em></div>
      </div>
      <p class="lead"><em>„${esc(p.principle)}“</em> ${esc(p.digest_hint)}</p>
      ${this.aufstiegHtml()}
      <p class="muted">Jede Sequenz dieses Pfades: +${s.growth().hp} Leben, +${s.growth().nerves} Nerven, +${CARRY_PER_STEP} Pfund Tragkraft, die Durchbrüche 7 und 6 das Doppelte. Gerade: ${s.maxHp} Leben, ${s.maxComposure()} Nerven, ${esc(s.carryBreakdown())} = ${fmtLb(s.carryCapacity())} Pfund Tragkraft.</p>
      ${s.corruptionDrain().count ? `<p class="curse">Korruption: ${s.corruptionDrain().count} Stück an dir zehrt an Leben und Nerven (siehe Inventar). Bei 100 Unruhe wachsen die Tentakel erneut und treffen alles, was du dann trägst.</p>` : '<p class="muted">Bei 100 Unruhe verlierst du die Kontrolle: Tentakel korrumpieren Waffe, Kleidung und Artefakte am Leib, die dich danach Leben und Nerven kosten, solange du sie trägst.</p>'}
      ${this.buffsHtml(s)}
      ${this.mackenHtml(s)}
      ${this.rivaleHtml(s)}
      ${this.formHtml(s)}
      ${this.narbeHtml(s)}
      ${this.ritualHtml()}
      <h4>Was deinen Trank verdaut</h4>
      <ul class="digestlist">${s.digestTable().map((r) => `<li><span>${esc(r.label)}</span> <strong>+${r.text} %</strong></li>`).join('')}
        <li class="muted">Alles andere verdaut diesen Pfad nicht. Bosse zählen vierfach, Elitegegner doppelt, gefährliche Gebiete bringen je Stufe ein Viertel mehr. Ab Sequenz 6 verdaut jede Stufe zehnmal so langsam wie die davor.</li></ul>
      ${this.basicSkillsHtml(s)}
      <ul class="seqs">${rows}</ul>
      ${this.recipesHtml(false)}`;
  }

  /** Bleibende Macken (core/Macken.js): was nach knappen Momenten geblieben ist. */
  mackenHtml(s) {
    const list = s.mackenList?.() ?? [];
    if (!list.length) return '';
    return `<h4>Bleibende Macken</h4><ul class="steps">${list.map((m) => `<li><strong>${esc(m.name)}</strong>: ${esc(m.text)} <span class="muted">${m.effects.map((e) => esc(e.text)).join(' ')}</span></li>`).join('')}</ul>`;
  }

  /** Rivale auf dem eigenen Pfad (core/Rivale.js): Stand im Pfad-Tab. */
  rivaleHtml(s) {
    const list = (s.hasP2?.() ? [1, 2] : [1]).map((n) => s.rivaleUebersicht?.(n)).filter(Boolean);
    if (!list.length) return '';
    const status = { rivale: 'Feindlich', ruht: 'Hält sich zurück', verbuendet: 'Verbündet', erledigt: 'Erledigt', fort: 'Hat den Pfad verlassen' };
    return `<h4>Rivale auf deinem Pfad</h4><ul class="steps">${list.map((r) => (r.getroffen
      ? `<li>${list.length > 1 ? `<span class="role">Spieler ${r.nr}</span> ` : ''}<strong>${esc(r.name)}</strong> · <span>Sequenz ${r.seq}</span> · <span class="badge ${r.status === 'verbuendet' ? 'likely' : ''}">${esc(status[r.status])}</span>${r.hass ? ' · <span class="badge">Will deinen Aufstieg verhindern</span>' : ''} · <span class="muted">Siege: ${r.siege}, Niederlagen: ${r.niederlagen}</span>${r.bogen ? ` · <span class="muted">Bogen: ${Math.min(3, r.bogen)}/3</span>` : ''}`
        + `<br><span class="muted"><strong>Wesen</strong>: ${esc(r.wesen)}</span><br><span class="muted" data-tr="rivale"><strong>Ziel</strong>: ${esc(r.ziel)}</span>${r.aktion ? `<br><span class="muted">${esc(r.aktion)}</span>` : ''}</li>`
      : '<li class="muted">Noch nicht begegnet. Ab Wexmoor geht jemand denselben Pfad wie du.</li>')).join('')}</ul>`;
  }

  /** Rivale auf dem eigenen Pfad: Begegnung auf der Straße oder einem Treffen (Kämpfen, Bestehlen, Bündnis, Weitergehen). */
  openRivale(nr, treffen = false) {
    const s = this.state;
    const lage = s.rivaleTreffen?.(nr, { treffen });
    if (!lage) return;
    const labels = { kampf: 'Kämpfen', stehlen: 'Bestehlen', buendnis: 'Bündnis anbieten', gehen: 'Weitergehen', jagd: 'Gemeinsame Jagd', finale_kampf: 'Kämpfen', finale_bund: 'Bündnis für immer', finale_dritter: lage.dritterLabel ?? '' };
    const siege = s.rivalen?.[`p${nr}`]?.siege ?? 0;
    const notes = {
      stehlen: lage.stehlChance ? `Chance: ${Math.round(lage.stehlChance * 100)} %` : '',
      buendnis: siege < RIVALE_REGELN.buendnis_siege ? `Ab ${RIVALE_REGELN.buendnis_siege} Siegen` : '',
    };
    this.rivaleUi = { nr, name: lage.name, optionen: lage.optionen, feige: !!lage.feige };
    this.sfx(uiSound('dialogue', 'dialog'), { volume: 0.7 });
    const el = this.open('rivale', `
      <div class="speaker">${esc(lage.name)} ${s.hasP2() ? `<span class="role">Spieler ${nr}</span> ` : ''}<span class="role">Rivale auf deinem Pfad · </span><span class="role">Sequenz ${lage.seq}</span></div>
      <div class="text">${paragraphs(lage.text)}</div>
      ${lage.beute ? `<div class="footer">${esc(lage.beute)}</div>` : ''}
      <ol class="choices">${lage.optionen.map((o, i) => `<li><button data-rv="${i}"><span class="key">${i + 1}</span> ${esc(labels[o])}${notes[o] ? `<span class="lockinfo note">${esc(notes[o])}</span>` : ''}</button></li>`).join('')}</ol>`, 'dialogue');
    el.querySelectorAll('[data-rv]').forEach((b) => { b.onclick = () => this.rivalePick(Number(b.dataset.rv)); });
  }

  /** Pfadviertel-Geschichte: am letzten Hof wartet der eigene Rivale mit dem letzten Stück (Kampf, als Verbündeter geschenkt). */
  openRivaleViertel(nr, def) {
    const s = this.state;
    const r = s.rivaleDaten?.(nr);
    const fertig = (text) => { s.applyEffects({ sets_flags: [def.done_flag] }); this.showMessage(r ? rivaleName(r.pid, nr) : PVG_UI.rivale[0], text); };
    if (!r) { fertig(PVG_UI.ohne_rivale[0]); return; }
    if (!['erledigt', 'fort'].includes(r.status)) r.getroffen = true;
    if (r.status === 'verbuendet') { fertig(s.rivaleText('viertel_verbuendet', nr)); return; }
    if (['erledigt', 'fort'].includes(r.status)) { fertig(s.rivaleText('viertel_fort', nr)); return; } // nach dem Bogen-Finale kein Rivale mehr
    this.rivaleUi = { nr, name: rivaleName(r.pid, nr), optionen: ['kampf', 'gehen'], viertel: def.viertel };
    this.sfx(uiSound('dialogue', 'dialog'), { volume: 0.7 });
    const el = this.open('rivale', `
      <div class="speaker">${esc(this.rivaleUi.name)} ${s.hasP2() ? `<span class="role">Spieler ${nr}</span> ` : ''}<span class="role">Rivale auf deinem Pfad · </span><span class="role">Sequenz ${r.seq}</span></div>
      <div class="text">${paragraphs(s.rivaleText('viertel', nr))}</div>
      <ol class="choices">${[['kampf', 'Kämpfen'], ['gehen', 'Später']].map(([, l], i) => `<li><button data-rv="${i}"><span class="key">${i + 1}</span> ${esc(l)}</button></li>`).join('')}</ol>`, 'dialogue');
    el.querySelectorAll('[data-rv]').forEach((b) => { b.onclick = () => this.rivalePick(Number(b.dataset.rv)); });
  }

  rivalePick(i) {
    const ui = this.rivaleUi;
    const o = ui?.optionen?.[i];
    if (!o) return;
    const s = this.state;
    this.rivaleUi = null;
    if (o === 'gehen') { if (ui.feige) s.rivaleFeigeGehen?.(ui.nr); this.close(); return; }
    if (o === 'kampf') { s.rivaleKampf(ui.nr, ui.viertel); this.close(); return; }
    if (o === 'finale_kampf') { s.rivaleFinaleKampf(ui.nr); this.close(); return; }
    if (o === 'finale_bund' || o === 'finale_dritter') { const f = s.rivaleFinale(ui.nr, o === 'finale_bund' ? 'bund' : 'dritter'); this.showMessage(ui.name, f.text); return; }
    if (o === 'jagd') { const t = s.rivaleText('jagd_intro', ui.nr); s.rivaleJagd(ui.nr); this.showMessage(ui.name, t, { footer: 'Ein Kampf steht bevor.' }); return; } // der Kampf startet, sobald das Fenster zu ist
    const r = o === 'stehlen' ? s.rivaleStehlen(ui.nr) : s.rivaleBuendnis(ui.nr);
    this.showMessage(ui.name, r.text, { footer: r.beute ?? (r.fight ? 'Ein Kampf steht bevor.' : '') });
  }

  /** Häkchen-Knopf: Kampffertigkeit im Kampfmenü zeigen oder ausblenden (gegen eine zu volle Kampfleiste). */
  /** Grundfertigkeiten (Doppelschlag, Laternenblende, Bannwort): ebenfalls im Kampfmenü ausblendbar */
  basicSkillsHtml(s) {
    const items = ['double', 'blind', 'ward'].map((id) => {
      const sk = SKILLS[id];
      return `<li>${skillIcon(id) || '⚔ '}<strong>${esc(sk.name)}</strong> <span class="muted">(${sk.cost} K)</span> ${esc(sk.desc)} ${this.skillVisBtn(s, id)}</li>`;
    }).join('');
    return `<h4>Grundfertigkeiten</h4><ul class="basicskills">${items}</ul>`;
  }

  skillVisBtn(s, id) {
    const hidden = s.skillHiddenInCombat(id);
    return `<button class="small skillvis${hidden ? '' : ' primary'}" data-skillvis="${id}" title="Im Kampfmenü zeigen oder ausblenden">${hidden ? '☐ im Kampf ausgeblendet' : '☑ im Kampf zeigen'}</button>`;
  }

  /** Welt-Fähigkeit einer Sequenz: Kosten, Abklingzeit und Knopf zum Einsetzen (nur außerhalb von Kämpfen). */
  talentRowHtml(s, def) {
    const t = s.talentDef(def.id) ?? def;
    const cost = [t.nerves ? `${t.nerves} Nerven` : '', def.unruhe ? `+${def.unruhe} Unruhe` : '', `${fmtSec(def.cooldown)} Pause`].filter(Boolean).join(' · ');
    const block = s.talentBlock(def.id);
    const label = t.remaining > 0 ? `bereit in ${t.remainingText}` : block ? 'zu wenig Nerven' : 'Einsetzen';
    return `<br>${talentIcon(def.id)}<strong>${esc(def.name)}</strong> <span class="muted">(${cost})</span> ${esc(def.desc)} <button class="small talentbtn ${block ? '' : 'primary'}" data-talent="${def.id}" ${block ? 'disabled' : ''}>${label}</button> ${this.barVisBtn(s, barHideId(def.id))}`;
  }

  /** Laufende Wirkungen der Welt-Fähigkeiten. */
  buffsHtml(s) {
    const list = s.activeBuffs();
    const world = [s.revealUntil > s.talentTime ? 'verborgene Spuren sichtbar' : '', s.scaresEnemies() ? 'Gegner weichen' : '', s.clockStopped() ? 'die Uhr der Stadt steht' : ''].filter(Boolean);
    if (!list.length && !world.length) return `<p class="muted">☉ Welt-Fähigkeiten setzt du hier im Pfad-Tab ein oder in der Welt über die Leiste unten links${this.touch ? '' : ' (Tasten <span class="key">1</span>–<span class="key">9</span>, Spieler 2 Ziffernblock)'}, nicht im Kampf. Sie kosten Nerven und brauchen danach eine Pause.</p>`;
    return `<p class="buffs">☉ Wirkt gerade: ${[...list.map((b) => `${esc(buffLabel(b))} <span class="muted">(${b.remainingText})</span>`), ...world.map(esc)].join(' · ')}</p>`;
  }

  /** Die Narbe aus Licht (Kapitel 6): wer oben verbrannt wurde, trägt sie für immer (core/Narbe.js). */
  narbeHtml(s) {
    if (!hatNarbe(s)) return '';
    return `<div class="gestalt"><h4>Narbe aus Licht</h4><p class="desc">Oben wurdest du verbrannt. Die Narbe bleibt. Die Wesen der Himmelsstadt erkennen sie: Du triffst sie um ${Math.round((NARBE.schaden - 1) * 100)} % härter, sie dich um ${Math.round((NARBE.erlitten - 1) * 100)} %.</p></div>`;
  }

  /** Pfadgestalt (ab Sequenz 4 und halb verdautem Trank): Knopf zum Annehmen und Ablegen. */
  formHtml(s) {
    if (!s.pathway || s.pathway.seq > FORM_SEQ) return '';
    const active = s.formActive();
    const block = active ? null : s.formBlock();
    const form = s.formDef?.();
    const stufe = s.pathway.seq === 3 || s.pathway.seq <= 1 ? uiSprite('hghudseq31', s.pathway.seq === 3 ? 'seq3' : 'seq1', 1 / 10, 'hgicon') : ''; // GB1
    const hud = formFaceIcon(s.pathway.id, 1 / 10, `hgicon formface${active ? ' on' : ''}`, s.pathway.seq) || uiSprite('hghud32', active ? 'form_an' : block ? 'verdauung_gesperrt' : 'form_aus', 1 / 10, 'hgicon');
    const cp = form?.beschreibung ? `<p class="desc"><strong>${esc(form.name)}.</strong> ${esc(form.beschreibung)}${form.karte ? ` <span class="muted">${esc(form.karte)}</span>` : ''}</p>` : '';
    return `<div class="gestalt ${active ? 'active' : ''}"><h4>${stufe}${hud}Pfadgestalt ${active ? '<span class="badge halbgott">angenommen</span>' : ''}</h4>${cp}
      <p class="muted">${active
        ? `Menschen ohne Pfad und Wesen, die deutlich unter dir stehen, brechen beim Anblick zusammen (Sieg samt Beute, ohne Kampf). Pfadfertigkeiten mit eigener Gestaltfassung treffen jetzt mit festem Grundschaden statt über die Waffe; Grundangriff und ältere Fertigkeiten nutzen weiter die Waffe. ${s.formUnruheRate() ? `Kostet ${FORM_NERVES_PER_SEC} Nerven und ${String(s.formUnruheRate()).replace('.', ',')} Unruhe je Sekunde; diese Unruhe senkt kein Tee und kein Mittel.` : `Kostet ${FORM_NERVES_PER_SEC} Nerven je Sekunde; Unruhe kostet sie nur noch einmal beim Annehmen.`} Fällt ab, wenn die Nerven unter ${FORM_MIN_NERVES} sinken. Bosse und höhere Wesen bleiben. ${FORM_KAMPF_REGEL}`
        : `Ab ${FORM_MIN_DIGEST} % Verdauung auf Sequenz ${FORM_SEQ}: die wahre Gestalt des Pfades. Nicht-Pfadgänger und schwächere Monster fallen vor ihr um, in ihr treffen Pfadfertigkeiten mit eigener Gestaltfassung mit festem Grundschaden statt über die Waffe. Annehmen nur unter ${FORM_MAX_UNRUHE} % Unruhe. Auf Sequenz 4 und 3 treibt sie die Unruhe hoch, und kein Tee senkt diese; ab Sequenz 2 beherrschst du sie. ${FORM_KAMPF_REGEL}`}</p>
      <p class="muted">${formReif(s.pathway) ? 'Halb verdaut: Deine Fähigkeiten wirken dauerhaft 10 % stärker, auch ohne Gestalt.' : 'Ab 50 % Verdauung wirken deine Fähigkeiten dauerhaft 10 % stärker, auch ohne Gestalt.'}</p>
      <button class="small ${block ? '' : 'primary'}" data-form="1" ${block ? 'disabled' : ''}>${active ? 'Gestalt ablegen' : 'Gestalt annehmen'}</button> ${block ? `<span class="muted">${esc(block)}</span>` : ''}
      ${s.formUnlocked() ? this.formBarBtn(s) : ''}</div>`;
  }

  /** Häkchen-Knopf: Gestalt in der Schnellleiste zeigen (Taste 0, Spieler 2 Ziffernblock-Komma) oder ausblenden. */
  formBarBtn(s) {
    const hidden = s.skillHiddenInCombat(FORM_BAR_ID);
    return `${this.barVisBtn(s, FORM_BAR_ID)}${hidden || this.touch ? '' : ' <span class="muted">Taste <span class="key">0</span>, Spieler 2 Ziffernblock <span class="key">,</span></span>'}`;
  }

  /** Häkchen-Knopf: Eintrag (Welt-Fähigkeit oder Gestalt) in der Schnellleiste zeigen oder ausblenden. */
  barVisBtn(s, key) {
    const hidden = s.skillHiddenInCombat(key);
    return `<button class="small skillvis${hidden ? '' : ' primary'}" data-skillvis="${key}" title="In der Schnellleiste zeigen oder ausblenden">${hidden ? '☐ aus der Schnellleiste ausgeblendet' : '☑ in der Schnellleiste'}</button>`;
  }
}
