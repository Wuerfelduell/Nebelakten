// Teil der HTML-Oberfläche (Klasse Ui, src/ui/Ui.js): Notizbuch: Aufbau, Suche, Bestiarium, Aufträge, Inventar-Reiter.
// Die Methoden werden per mixin() auf Ui.prototype übertragen; „this“ ist immer die Ui.
import { getLang, NAME_MAX, tr } from '../core/I18n.js';
import { keyName } from '../core/Keymap.js';
import { TIER_KAMPF } from '../core/Tiere.js';
import { NEWSPAPERS } from '../data/lore.js';
import { uiSound, worldSound } from '../core/sounds.js';
import { RARITY_NAMES, lootPreview, chanceWord } from '../core/Loot.js';
import { BESTIARY, bestiaryUrl, ritualCardUrl } from '../world/assets.js';
import { fallSichtbar, isSolved, knownPeople, journalQuestVisible } from '../core/journal.js';
import { beastPlaces, beastSchwaechen, beastBase, BEAST_STUFEN, stadtVon, beastGruppieren, beastBeuteVereint } from '../core/Bestiar.js';
import { questTarget, leadTarget, personPlaces } from '../core/Guide.js';
import { questUebersicht, questZusammenfassung, gruppeTitel, QUEST_FILTER } from '../core/QuestBuch.js';
import { erfolgeSeite } from './ErfolgeUi.js';
import { lexikonSeite, bindLexikon } from './LexikonUi.js';
import { rueckblickHtml, statistikSeite } from './StatistikUi.js';
import {
  itemIcon, wantedImg, headFace, uiSprite, TAB_ICONS, moneyIcon, esc, paragraphs,
} from './uiShared.js';

export class UiNotizbuch {
  // --- Notizbuch ---------------------------------------------------------------

  openNotebook(tab, who = null) {
    this.selected = [];
    if (tab) this.tab = tab;
    if (who) this.invPlayer = who;
    this.renderNotebook('');
  }

  visibleCases() {
    const s = this.state;
    return s.content.cases.filter((c) => fallSichtbar(s, c.id));
  }

  renderNotebook(feedback) {
    this.flushItemsSeen(this.tab === 'items' ? { player: this.state.hasP2() ? this.invPlayer : 1 } : null); // „neu“ gilt als gesehen, sobald man den Inventar-Reiter verlässt
    const all = this.visibleCases();
    const solved = all.filter((c) => isSolved(this.state, c.id));
    const cases = all.filter((c) => !solved.includes(c));
    const beasts = this.knownBeasts();
    const papers = this.state.paperArchive();
    const fixed = ['quests', 'items', 'pfad', 'personen', 'kulte', 'bestiar', 'zeitung', 'archiv', 'erfolge', 'post', 'tiere', 'lexikon'];
    if (this.tab === 'kulte' && !this.state.sektenFrei?.()) this.tab = 'quests';
    if (this.tab === 'zeitung' && !papers.length) this.tab = 'quests';
    if (this.tab === 'archiv' && !solved.length) this.tab = 'quests';
    if (this.tab === 'post' && !this.state.post?.fach.length) this.tab = 'quests';
    if (this.tab === 'tiere' && !this.state.tierListe?.().length) this.tab = 'quests';
    if (this.tab === 'bestiar' && !beasts.length) this.tab = 'quests';
    // Ein gelöster Fall wird im Archiv geöffnet
    if (solved.some((c) => c.id === this.tab)) { this.archiveCase = this.tab; this.tab = 'archiv'; }
    if (!fixed.includes(this.tab) && !cases.some((c) => c.id === this.tab)) this.tab = 'quests';
    if (this.tab === 'archiv' && !solved.some((c) => c.id === this.archiveCase)) this.archiveCase = solved.at(-1)?.id;
    const tabs = [{ id: 'quests', title: 'Aufträge' }, { id: 'items', title: 'Inventar' }, { id: 'pfad', title: 'Pfad' }, { id: 'personen', title: 'Personen' },
      ...(this.state.sektenFrei?.() ? [{ id: 'kulte', title: 'Kulte' }] : []), // BQ: Umtriebe der drei Sekten
      ...(beasts.length ? [{ id: 'bestiar', title: 'Bestiarium' }] : []),
      ...(papers.length ? [{ id: 'zeitung', title: 'Zeitung' }] : []),
      ...cases.map((c) => ({ id: c.id, title: c.title.replace(/:.*/, '') })), ...(solved.length ? [{ id: 'archiv', title: `Archiv (${solved.length})` }] : []),
      ...(this.state.post?.fach.length ? [{ id: 'post', title: `Post${this.state.postUngelesen() ? ` (${this.state.postUngelesen()})` : ''}` }] : []), // Codex DI
      ...(this.state.tierListe?.().length ? [{ id: 'tiere', title: 'Tiere' }] : []), // Codex DF
      ...(this.state.erfolgeDefs().length ? [{ id: 'erfolge', title: 'Erfolge' }] : []),
      { id: 'lexikon', title: `Lexikon${this.state.lexikonNeu().length ? ` (${this.state.lexikonNeu().length})` : ''}` }]; // Spielsysteme zum Nachschlagen (data/lexikon.js)
    const caseId = this.currentCase();
    const body = this.tab === 'quests' ? this.questsHtml() + this.signalJournalHtml() : this.tab === 'items' ? this.itemsHtml() : this.tab === 'pfad' ? this.pathwayTabHtml()
      : this.tab === 'personen' ? this.peopleHtml() : this.tab === 'kulte' ? this.kulteHtml() : this.tab === 'bestiar' ? this.bestiaryHtml(beasts) : this.tab === 'zeitung' ? this.papersHtml(papers)
      : this.tab === 'archiv' ? this.archiveHtml(solved) : this.tab === 'erfolge' ? this.erfolgeHtml() : this.tab === 'post' ? this.postHtml() : this.tab === 'tiere' ? this.tiereHtml() : this.tab === 'lexikon' ? lexikonSeite(this.state, this.lexQuery ?? '') : this.caseHtml(this.tab);
    const isCase = !!caseId;
    const el = this.open('notebook', `
      <div class="tabs">${tabs.map((t, i) => `<button class="tab ${t.id === this.tab ? 'sel' : ''}" data-tab="${t.id}"><span class="key">${i + 1}</span> ${uiSprite('icons', TAB_ICONS[t.id] ?? 'lupe', 1 / 16, 'tabico')}${esc(t.title)}</button>`).join('')}
        <span class="rankinfo">${uiSprite('ranks', `r${Math.max(0, Math.min(4, this.state.content.ranks.indexOf(this.state.rank())))}`, 1 / 16, 'rankbadge')}<span>${esc(this.state.rank().name)}</span> · <span>Ansehen ${this.state.honor}</span></span></div>
      <div class="nb-searchbar">${uiSprite('icons', 'lupe', 1 / 16, 'tabico')}<input type="search" class="nb-search" placeholder="Personen, Hinweise, Gegenstände suchen …" value="${esc(this.nbQuery ?? '')}" aria-label="Notizbuch durchsuchen"><span class="key">F</span><span class="muted nb-count"></span><span class="pad-only muted nb-padhint"><span class="key" data-pad="X" data-pad-fest>X</span> <span>Suche</span> · <span class="key" data-pad="LB" data-pad-fest>LB</span><span class="key" data-pad="RB" data-pad-fest>RB</span> <span>Reiter</span> · <span class="key" data-k="-">Stick</span> <span>blättern</span> · <span class="key" data-pad="B" data-pad-fest>B</span> <span>schließen</span></span></div>
      <div class="nb-results" hidden></div>
      <div class="nb-body">${body}</div>
      <div class="feedback">${feedback}</div>
      <div class="actions">
        ${isCase ? `<button class="primary" data-act="combine" ${this.selected.length === 2 ? '' : 'disabled'}>Verknüpfen <span class="key">V</span></button>` : ''}
        ${isCase && this.state.autoLinkFrei() ? `<button data-act="autocombine" title="Zieht alle Verbindungen, deren Informationen schon im Notizbuch stehen">Auto-Verknüpfen <span class="key" data-k="KeyA">${keyName('KeyA')}</span></button>` : ''}
        <button data-act="close">Schließen <span class="key">J</span></button>
      </div>`, 'notebook journal');
    this.notebookTabs = tabs;
    this.bindNotebookSearch(el);
    el.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => { if (this.tab !== b.dataset.tab) this.sfx(uiSound('notebook', 'tab')); this.tab = b.dataset.tab; this.selected = []; this.forgetScroll(); this.renderNotebook(''); }; });
    el.querySelectorAll('[data-itemcat]').forEach((b) => { b.onclick = () => { if (this.itemCat !== b.dataset.itemcat) this.sfx(uiSound('notebook', 'page')); this.switchItemCat(b.dataset.itemcat); }; });
    el.querySelectorAll('.invlist [data-itemrow]').forEach((li) => li.addEventListener('click', () => { this.invSelId = li.dataset.itemrow; }, true));
    el.querySelector('[data-equiptoggle]')?.addEventListener('click', () => { this.equipOpen = !el.querySelector('.equipbox.open'); this.sfx(uiSound('notebook', 'page')); this.renderNotebook(''); });
    // Inventar-Komfort: Sortieren, Bedarfs-Filter, Filterfeld (blendet nur aus, damit das Feld den Fokus behält)
    el.querySelectorAll('[data-invsort]').forEach((b) => { b.onclick = () => { this.setInvSort(b.dataset.invsort); this.sfx(uiSound('notebook', 'page')); this.forgetScroll('notebook', /^UL\./); this.renderNotebook(''); }; });
    el.querySelectorAll('[data-invneed]').forEach((b) => { b.onclick = () => { this.invNeed = b.dataset.invneed; this.sfx(uiSound('notebook', 'page')); this.forgetScroll('notebook', /^UL\./); this.renderNotebook(''); }; });
    const invSearch = el.querySelector('.inv-search');
    if (invSearch) {
      this.filterInventory(el);
      invSearch.oninput = () => { this.invQuery = invSearch.value; this.filterInventory(el); };
      invSearch.onkeydown = (e) => {
        e.stopPropagation(); // Tippen darf weder Notizbuch-Tasten noch die Laufsteuerung (WASD) auslösen
        if (e.key === 'Escape') { if (invSearch.value) { invSearch.value = ''; this.invQuery = ''; this.filterInventory(el); } else invSearch.blur(); }
        else if (e.key === 'Enter') invSearch.blur();
      };
      invSearch.onkeyup = (e) => e.stopPropagation();
    }
    el.querySelectorAll('[data-fact]').forEach((b) => { b.onclick = () => this.toggleFact(b.dataset.fact); });
    if (this.tab === 'lexikon') bindLexikon(this, el);
    const search = el.querySelector('.beast-search');
    if (search) {
      this.filterBestiary(el);
      search.oninput = () => { this.beastQuery = search.value; this.filterBestiary(el); };
      // Tippen darf weder Notizbuch-Tasten noch die Laufsteuerung (WASD) auslösen; Esc verlässt das Feld
      search.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Escape') search.blur(); };
      el.querySelectorAll('[data-ww-item]').forEach((b) => { b.onclick = () => {
        this.beastQuery = this.beastQuery === b.dataset.wwItem ? '' : b.dataset.wwItem;
        search.value = this.beastQuery;
        this.sfx(uiSound('notebook', 'page'));
        this.filterBestiary(el);
      }; });
      const ww = el.querySelector('.beast-wegweiser');
      if (ww) ww.ontoggle = () => { this.beastWwZu = !ww.open; };
    }
    el.querySelectorAll('[data-quest-case]').forEach((b) => { b.onclick = (event) => {
      event.stopPropagation();
      this.sfx(uiSound('notebook', 'page'));
      this.forgetScroll();
      this.openNotebook(b.dataset.questCase);
    }; });
    el.querySelector('[data-act=quests]')?.addEventListener('click', () => { this.sfx(uiSound('notebook', 'page')); this.forgetScroll(); this.openNotebook('quests'); });
    el.querySelectorAll('[data-archive]').forEach((b) => { b.onclick = () => { this.sfx(uiSound('notebook', 'page')); this.archiveCase = b.dataset.archive; this.selected = []; this.forgetScroll(); this.renderNotebook(''); }; });
    // Codex DI: Briefe öffnen, beantworten, Beilage nehmen
    el.querySelectorAll('[data-brief]').forEach((b) => { b.onclick = () => { this.sfx(uiSound('notebook', 'page')); this.postOpen = b.dataset.brief; this.state.postLesen(b.dataset.brief); this.renderNotebook(''); }; });
    el.querySelectorAll('[data-antwort]').forEach((b) => { b.onclick = () => { const [id, i] = b.dataset.antwort.split('|'); this.renderNotebook(esc(this.state.postAntworten(id, Number(i)).text)); }; });
    el.querySelectorAll('[data-beilage]').forEach((b) => { b.onclick = () => this.renderNotebook(esc(this.state.postBeilage(b.dataset.beilage).text)); });
    // Codex DF: Tier wählen, füttern, Besitzertext lesen
    el.querySelectorAll('[data-tier-waehlen]').forEach((b) => { b.onclick = () => { this.state.tierWaehlen(b.dataset.tierWaehlen || null); this.renderNotebook(''); }; });
    el.querySelectorAll('[data-tier-futter]').forEach((b) => { b.onclick = () => { const [id, f] = b.dataset.tierFutter.split('|'); this.renderNotebook(esc(this.state.tierFuettern(id, f).text)); }; });
    el.querySelectorAll('[data-tier-lesen]').forEach((b) => { b.onclick = () => { const l = this.state.tierDaten().lesestuecke.find((x) => x.id === b.dataset.tierLesen); this.renderNotebook(`<b>${esc(l.title)}</b><br>${esc(l.text)}`); }; });
    el.querySelector('[data-act=combine]')?.addEventListener('click', () => this.combine());
    el.querySelector('[data-act=autocombine]')?.addEventListener('click', () => this.autoCombine());
    // Codex OD NS13: Reiter „Spieler 1/2“ meint den echten Spieler, auch im rechten Bild (sonst gab „an Spieler 1“ an Spieler 2)
    const inv = (fn) => (this.tab === 'items' || this.tab === 'pfad' ? this.state.fuerSpieler(this.invPlayer, fn) : this.as(fn, 1));
    el.querySelectorAll('[data-use]').forEach((b) => { b.onclick = () => { this.renderNotebook(esc(inv(() => this.state.useItem(b.dataset.use)) ?? '')); }; });
    // Seb 16.12.: Trank in die Schnellleiste legen oder herausnehmen
    el.querySelectorAll('[data-quick]').forEach((b) => { b.onclick = () => { const id = b.dataset.quick; const r = inv(() => this.state.toggleQuickItem(id)); const name = this.state.item(id)?.name ?? id; this.renderNotebook(esc(r.ok ? (r.on ? `${name} liegt jetzt in der Schnellleiste.` : `${name} ist aus der Schnellleiste genommen.`) : r.text)); this.updateTalentBar?.(); }; });
    el.querySelectorAll('[data-equip]').forEach((b) => { b.onclick = () => { if (inv(() => this.state.equip(b.dataset.equip))) this.sfx(worldSound('equip')); this.renderNotebook(''); }; });
    el.querySelectorAll('[data-unequip]').forEach((b) => { b.onclick = () => { inv(() => this.state.unequipWeapon()); this.renderNotebook('Du kämpfst jetzt mit bloßen Fäusten. Die Korruption ruht.'); }; });
    el.querySelectorAll('[data-aside]').forEach((b) => { b.onclick = () => this.renderNotebook(esc(inv(() => this.state.setAsideArtifact(b.dataset.aside)).text)); });
    el.querySelectorAll('[data-takeup]').forEach((b) => { b.onclick = () => this.renderNotebook(esc(inv(() => this.state.takeUpArtifact(b.dataset.takeup)).text)); });
    el.querySelectorAll('[data-cleanse]').forEach((b) => { b.onclick = () => this.renderNotebook(esc(inv(() => this.state.cleanseWithSalt(b.dataset.cleanse)).text)); });
    el.querySelectorAll('[data-wear]').forEach((b) => { b.onclick = () => { if (inv(() => this.state.wear(b.dataset.wear))) this.sfx(worldSound('wear', { slot: this.state.item(b.dataset.wear)?.slot })); this.renderNotebook(''); }; });
    el.querySelectorAll('[data-takeoff]').forEach((b) => { b.onclick = () => { if (inv(() => this.state.takeOff(b.dataset.takeoff))) this.sfx(worldSound('wear', { slot: b.dataset.takeoff })); this.renderNotebook(''); }; });
    el.querySelectorAll('[data-gearset-save]').forEach((b) => { b.onclick = () => this.renderNotebook(esc(inv(() => this.state.saveGearSet(Number(b.dataset.gearsetSave))).text)); });
    el.querySelectorAll('[data-gearset-apply]').forEach((b) => {
      b.onclick = () => { const r = inv(() => this.state.applyGearSet(Number(b.dataset.gearsetApply))); if (r.ok) this.sfx(worldSound('equip')); this.renderNotebook(esc(r.text)); };
    });
    el.querySelectorAll('[data-invplayer]').forEach((b) => { b.onclick = () => { this.invPlayer = Number(b.dataset.invplayer); this.renamingPlayer = 0; this.renderNotebook(''); }; });
    // Seb: Spieler umbenennen (max. 9 Zeichen), gilt überall, wo „Spieler 1/2“ steht
    el.querySelector('[data-pname-edit]')?.addEventListener('click', () => { this.renamingPlayer = this.renamingPlayer === this.invPlayer ? 0 : this.invPlayer; this.renderNotebook(''); });
    const pname = el.querySelector('.pname-input');
    if (pname) {
      const apply = (v) => { const n = this.invPlayer; const got = this.state.setPlayerName(n, v); this.renamingPlayer = 0; this.renderNotebook(got ? `Neuer Name: <b>${esc(got)}</b>.` : 'Name auf Standard zurückgesetzt.'); };
      pname.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') apply(pname.value); else if (e.key === 'Escape') { this.renamingPlayer = 0; this.renderNotebook(''); } };
      pname.onkeyup = (e) => e.stopPropagation();
      el.querySelector('[data-pname-ok]').onclick = () => apply(pname.value);
      el.querySelector('[data-pname-reset]').onclick = () => apply('');
      setTimeout(() => { pname.focus?.(); pname.select?.(); }, 0);
    }
    el.querySelectorAll('[data-give]').forEach((b) => { b.onclick = () => this.renderNotebook(esc(this.state.giveItem(b.dataset.give, this.invPlayer).text)); });
    // Wegwerfen braucht einen zweiten Klick, damit nichts aus Versehen verschwindet
    el.querySelectorAll('[data-drop]').forEach((b) => {
      b.onclick = () => {
        if (!b.classList.contains('armed')) { b.classList.add('armed'); b.textContent = 'Wegwerfen?'; return; }
        this.renderNotebook(esc(inv(() => this.state.dropItem(b.dataset.drop, 1)).text));
      };
    });
    el.querySelectorAll('[data-drink]').forEach((b) => { b.onclick = () => this.drink(b.dataset.drink); });
    el.querySelectorAll('[data-skillvis]').forEach((b) => {
      b.onclick = () => { inv(() => this.state.toggleSkillHidden(b.dataset.skillvis)); this.renderNotebook(); };
    });
    el.querySelectorAll('[data-talent]').forEach((b) => {
      b.onclick = () => {
        const r = inv(() => this.state.useTalent(b.dataset.talent));
        this.renderNotebook(esc(r.text));
        if (r.ok) this.toast(r.text, 'good');
      };
    });
    el.querySelector('[data-form]')?.addEventListener('click', () => {
      const r = inv(() => this.state.toggleForm());
      if (r.ok && r.active) { this.close(); this.showMessage('Pfadgestalt', r.text); } else this.renderNotebook(esc(r.text));
    });
    el.querySelector('[data-probe]')?.addEventListener('click', () => this.openProbe());
    // Seq-4-Prüfungen (core/Seq4.js): Knöpfe im Ritualblock
    el.querySelectorAll('[data-seq4]').forEach((b) => {
      b.onclick = () => {
        const [act, arg] = b.dataset.seq4.split(':');
        const st = this.state;
        const call = {
          laterne: () => st.startSiege(), maske: () => st.startMaske(), echo: () => st.startEcho(), schatten: () => st.startShadow(), uhr: () => st.startUhr4(),
          waage: () => st.startWaage(el.querySelector('.hg-kapital')?.value), brew: () => st.brewEssence(Number(arg)), drink: () => st.drinkEssence(Number(arg)),
          decay: () => st.decayItem(arg), moorwaechter: () => st.summonMoor(), abbrechen: () => st.seq4Cancel(),
        }[act];
        if (!call) return;
        const r = inv(call);
        const title = inv(() => this.state.seq4Name());
        if (r.siege) { this.close(); this.scene?.hg?.startSiege(); this.toast(r.text, 'good'); return; }
        if (r.fight || r.passed === false || r.shadow) { this.close(); this.showMessage(title, r.text); return; }
        this.renderNotebook(esc(r.text));
      };
    });
    // Seq 3 bis 1 (core/SeqHoch.js)
    el.querySelectorAll('[data-hoch]').forEach((b) => {
      b.onclick = () => {
        const [act, arg] = b.dataset.hoch.split(':');
        const st = this.state;
        const call = { start: () => st.startHoch(), opfer: () => st.hochOpfer(), art: () => st.hochOpfer(arg), welt: () => st.hochWelt(), waechter: () => st.hochGuardian(), abbrechen: () => st.hochCancel() }[act];
        if (!call) return;
        const r = inv(call);
        const title = inv(() => this.state.hochName());
        if (r.fight || r.passed === false || r.welt) { this.close(); this.showMessage(title, r.text); return; }
        this.renderNotebook(esc(r.text));
      };
    });
    // Seq-5-Prüfungen (core/Seq5.js): Knöpfe im Ritualblock
    el.querySelectorAll('[data-seq5]').forEach((b) => {
      b.onclick = () => {
        const fn = { laterne: 'lightLantern', kokon: 'wrapCocoon', spinne: 'lureSpider', eisen: 'startEisen', diebstahl: 'startDiebstahl', handel: 'startHandel', uhr: 'startUhr', abbrechen: 'seq5Cancel' }[b.dataset.seq5];
        if (!fn) return;
        const r = inv(() => this.state[fn]());
        if (r.fight) { this.close(); this.showMessage(inv(() => this.state.seq5Name()), r.text); return; } // der Kampf startet, sobald das Fenster zu ist
        if (r.passed === false) { this.close(); this.showMessage(inv(() => this.state.seq5Name()), r.text); return; }
        this.renderNotebook(esc(r.text));
      };
    });
    el.querySelector('[data-ritual]')?.addEventListener('click', () => {
      const who = this.state.hasP2() ? this.invPlayer : 1;
      const r = inv(() => this.state.performRitual());
      this.sfx(worldSound('ritual', r));
      if (r.ok) {
        const pid = inv(() => this.state.pathway?.id);
        this.close();
        const card = ritualCardUrl(pid);
        this.showMessage(who === 2 ? 'Ritual: Spieler 2' : 'Ritual', r.text, { aside: card ? `<img class="ritualcard" src="${card}" alt="" onerror="this.remove()">` : '' });
        this.scene?.playRitual?.(pid, who);
      } else if (r.fight) {
        // Schweres Ritual (Sequenz 4 und 2): der Schwellenwächter tritt an; der Kampf startet, sobald das Fenster zu ist
        const pid = inv(() => this.state.pathway?.id);
        this.close();
        this.scene?.playRitual?.(pid, who);
        this.showMessage('Ritual', r.text);
      } else this.renderNotebook(esc(r.text));
    });
    el.querySelectorAll('[data-inspect]').forEach((b) => { b.onclick = () => this.inspectItem(b.dataset.inspect); });
    el.querySelectorAll('[data-track]').forEach((b) => { b.onclick = () => { const id = b.dataset.track; this.questSel = id; this.state.track(this.state.tracked === id ? null : id); this.sfx(uiSound('notebook', 'wegweiser')); this.renderNotebook(''); }; });
    // Auftragstagebuch: Filter, Kapitel, Gruppen auf/zu, erledigte Aufträge aufklappen, Karte
    el.querySelectorAll('[data-qfilter]').forEach((b) => { b.onclick = () => { this.questFilter = b.dataset.qfilter; this.sfx(uiSound('notebook', 'page')); this.forgetScroll('notebook', /^UL\./); this.renderNotebook(''); }; });
    el.querySelectorAll('[data-qkap]').forEach((b) => { b.onclick = () => { this.questKapitel = b.dataset.qkap; this.sfx(uiSound('notebook', 'page')); this.renderNotebook(''); }; });
    el.querySelectorAll('[data-qgroup]').forEach((b) => { b.onclick = () => { const g = b.dataset.qgroup; this.questZu ??= {}; this.questZu[g] = b.getAttribute('aria-expanded') === 'true'; this.sfx(uiSound('notebook', 'page')); this.renderNotebook(''); }; });
    el.querySelectorAll('[data-qopen]').forEach((b) => { b.onclick = () => { this.questSel = b.dataset.qopen; this.toggleQuestAuf(b.dataset.qopen); this.renderNotebook(''); }; });
    el.querySelectorAll('[data-quest-map]').forEach((b) => { b.onclick = (event) => { event?.stopPropagation?.(); this.openQuestMap(b.dataset.questMap); }; });
    el.querySelectorAll('[data-recipe]').forEach((b) => { b.onclick = () => { this.tab = 'pfad'; this.forgetScroll(); this.renderNotebook(''); }; });
    el.querySelectorAll('[data-person]').forEach((b) => { b.onclick = () => this.openPersonMap(b.dataset.person); });
    el.querySelector('[data-act=close]').onclick = () => this.close();
  }

  /** Fundstück untersuchen: eigener Dialog mit Risiko (Unruhe, Verletzung, Kampf) und möglichen Bonus-Hinweisen. */
  inspectItem(id) {
    const it = this.state.item(id);
    this.scene?.playInspect?.('read');
    this.openDialogue({ name: it.name, role: 'Fundstück', dialogue: it.inspect, item: id }, ({ combat } = {}) => {
      if (!combat && !this.modal) this.openNotebook('items');
    });
  }

  /**
   * Bekannte Gegner: schon begegnet (Kampf begonnen) oder besiegt, mit Bestiariumsseite, Beute oder Beschreibung. Elite und Phasen zählen zum Grundgegner.
   * Seb 16.12.: eine Karte je Wesen. Fassungen desselben Wesens (Rivale je Stufe, hs/hs2, Rangprüfung 1–5, Wächter …) stehen als Gruppe
   * zusammen; nur begegnete Fassungen zählen (keine Spoiler). [[repräsentant, …weitere], …]
   */
  knownBeastGruppen() {
    const { encounters, loot } = this.state.content;
    const hasLoot = (id) => (loot?.[id]?.drops ?? []).length || Object.keys(loot?.[id]?.items ?? {}).length || loot?.[id]?.money;
    const lore = this.state.content.bestiaryTexts ?? {};
    const known = (id) => this.state.testmodus || this.state.bestiarEintrag(id).seen; // Testmodus: alle Gegner
    const extra = Object.keys(encounters).filter((id) => beastBase(id) === id && !encounters[id].practice && !BESTIARY.includes(id) && (hasLoot(id) || lore[id] || hasLoot(`${id}_elite`)));
    const alle = [...BESTIARY, ...extra].filter((id) => encounters[id] && !encounters[id].practice);
    return beastGruppieren(this.state.content, alle).map((g) => g.filter(known)).filter((g) => g.length);
  }

  /** Eine Id je bekannter Karte (der erste begegnete Vertreter des Wesens). */
  knownBeasts() {
    return this.knownBeastGruppen().map((g) => g[0]);
  }

  /** Codex DI: Postfach – links die Briefe (neueste oben), rechts der geöffnete mit Antworten und Beilage. */
  /** Codex DF: Tiergefährten (Folgen, Füttern, Stufe, Besitzertext). */
  tiereHtml() {
    const st = this.state;
    const d = st.tierDaten();
    const rows = st.tierListe().map((id) => {
      const t = d.list[id];
      const l = st.tierStufe(id);
      const aktiv = st.tierAktiv() === id;
      const fut = st.tierFutter(id);
      const lese = d.lesestuecke.find((x) => x.requires_flags?.includes(`${id}_gefunden`));
      const gaben = (d.beziehung.animals[id]?.levelBenefits ?? []).filter((g) => g.level <= l).map((g) => `<li>${esc(g.text)}</li>`).join('');
      return `<div class="tier"><h3>${esc(t.name)} <span class="dim">Stufe ${l} von 3${aktiv ? ' · folgt dir' : ' · wartet'}</span></h3>
        <p>${esc(t.description)}</p>
        <p class="dim">Im Kampf: ${esc(TIER_KAMPF[id] ?? '')}. Nicht in Gefahrengebieten: dort versteckt es sich, greift im Kampf aber trotzdem ein.</p>
        <ul class="dim">${gaben}</ul>
        <p>${aktiv ? '<button data-tier-waehlen="">Warten lassen</button>' : `<button data-tier-waehlen="${id}">Mitnehmen</button>`}
        ${fut.map((f) => `<button data-tier-futter="${id}|${f.id}">${esc(st.item(f.id).name)} füttern${f.gern ? '' : ' (mag es nicht)'}</button>`).join(' ')}
        ${lese ? `<button data-tier-lesen="${lese.id}">${esc(lese.title)}</button>` : ''}</p></div>`;
    }).join('');
    return `${rows}<p class="dim">Einmal je halbe Stunde füttern lässt das Vertrauen wachsen (Salzbrot, Räucherfisch, Festbrot, Setzerbrot). Es folgt immer nur ein Tier.</p>`;
  }

  postHtml() {
    const st = this.state;
    const fach = st.postFach();
    if (!fach.some((f) => f.id === this.postOpen)) this.postOpen = fach.find((f) => !f.gelesen)?.id ?? fach[0]?.id;
    const list = fach.map((f) => {
      const b = st.postBrief(f.id);
      return `<li class="${f.id === this.postOpen ? 'sel' : ''} ${f.gelesen ? '' : 'neu'}" data-brief="${f.id}"><b>${esc(b.betreff)}</b><br><span class="dim">${esc(st.postAbsender(b))}${f.gelesen ? '' : ' · ungelesen'}${f.antwort === null && f.gelesen ? ' · Antwort offen' : ''}</span></li>`;
    }).join('');
    const f = fach.find((x) => x.id === this.postOpen);
    const b = f && st.postBrief(f.id);
    const brief = !b ? '' : `<div class="postbrief"><h3>${esc(b.betreff)}</h3><p class="dim">Von ${esc(st.postAbsender(b))}${b.absendeort ? `, ${esc(b.absendeort)}` : ''}</p>
      ${st.postText(f.id).split(/\n\n/).map((t) => `<p>${esc(t)}</p>`).join('')}
      ${f.beilage === false ? `<button data-beilage="${f.id}">Beilage nehmen</button>` : f.beilage ? '<p class="dim">Beilage genommen.</p>' : ''}
      ${f.antwort === null ? (b.antworten ?? []).map((a, i) => `<button class="antwort" data-antwort="${f.id}|${i}">${esc(a.text)}</button>`).join('')
        : `<p class="dim">Deine Antwort: „${esc(b.antworten?.[f.antwort]?.text ?? '')}“</p><p class="dim">${esc(b.antworten?.[f.antwort]?.abschluss_text ?? '')}</p>`}</div>`;
    const tipp = st.postDaten()?.post?.notizbuch?.[0]?.text;
    return `<div class="postfach"><ul class="postliste">${list}</ul>${brief}</div>${tipp ? `<p class="dim">Je halbe Stunde kommen höchstens zwei neue Briefe. Lesen und Antworten geht von überall.</p>` : ''}`;
  }

  /** Gesamtstatistik des Spielstands (Pausenmenü → Statistik). */
  statistikHtml() {
    return statistikSeite(this.state, (sheet, region, k = 1 / 8) => uiSprite(sheet, region, k, 'rb-ico'), { kampfprotokoll: this.kampfprotokoll });
  }

  /**
   * Kapitelrückblick (core/Statistik.js). Ohne n der nächste offene; zurueck: Rückkehr ins Pausenmenü (erneut angesehen).
   * Läuft als Meldung, damit E, Enter und Esc ihn schließen und die Warteschlange in close() weitergeht.
   */
  showRueckblick(n = null, { zurueck = false } = {}) {
    // Splitscreen: der Rückblick gehört beiden und liegt über dem ganzen Bild, nicht nur in einer Hälfte. Er wartet,
    // bis keiner der beiden mehr ein Fenster offen hat.
    if (this.isHalf) {
      const b = this.base;
      if (b.modal || Object.values(b.halves ?? {}).some((h) => h.modal || h.combatScene)) return false;
      return b.showRueckblick(n, { zurueck });
    }
    if (this.halves && n == null && Object.values(this.halves).some((h) => h.modal || h.combatScene)) return false;
    const k = n ?? this.state.statRueckblickNehmen?.();
    if (k == null) return false;
    const html = rueckblickHtml(this.state, k, (sheet, region, gr = 1 / 8) => uiSprite(sheet, region, gr, 'rb-ico'));
    if (!html) return false;
    const gast = this.modal === 'pause' && this.pauseGast; // aus dem Pausenmenü des Online-Gastes: dorthin zurück
    if (zurueck) this.afterClose = () => this.openPause('', { view: 'statistik', focus: 'back', gast });
    if (this.modal !== 'message') this.nextOpenSound = 'ui_rueckblick'; // 29.11.: eigener Klang für die Rückblick-Tafel
    const el = this.open('message', `${html}<button class="next primary" data-act="ok">Weiter <span class="key">E</span><span class="key pad-only" data-pad="A" data-pad-fest>A</span></button>`, 'message rueckblick');
    this.sfx(uiSound('message', 'chapter'));
    el.querySelector('[data-act=ok]').onclick = () => this.close();
    return true;
  }

  /** Erfolge-Reiter im Notizbuch (dieselbe Seite wie im Pausenmenü). */
  erfolgeHtml() {
    return erfolgeSeite(this.state);
  }

  // --- Suche im Notizbuch (Seb 2026-11-27) ------------------------------------------
  // Ein Feld über allen Reitern: findet Personen, Hinweise (Informationen samt Quellen) und Gegenstände
  // (beide Spieler und das Büro-Lager). Ein Treffer springt in den passenden Reiter und hebt die Stelle hervor.

  bindNotebookSearch(el) {
    const input = el.querySelector('.nb-search');
    if (!input) return;
    const refresh = () => {
      const q = (this.nbQuery ?? '').trim();
      const res = el.querySelector('.nb-results');
      const bodyEl = el.querySelector('.nb-body');
      const on = q.length >= 2;
      if (!res || !bodyEl) return;
      res.hidden = !on;
      bodyEl.hidden = on;
      const r = on ? this.notebookSearch(q) : null;
      res.innerHTML = r ? r.html : '';
      const count = el.querySelector('.nb-count');
      if (count) count.textContent = r ? (r.n ? `${r.n} Treffer` : 'nichts gefunden') : '';
      res.querySelectorAll?.('[data-hit]').forEach((b) => { b.onclick = () => this.jumpToHit(b.dataset.hit); });
    };
    input.oninput = () => { this.nbQuery = input.value; refresh(); };
    input.onkeydown = (e) => {
      e.stopPropagation(); // Tippen darf weder Notizbuch-Tasten noch die Laufsteuerung (WASD) auslösen
      if (e.key === 'Escape') { if (input.value) { input.value = ''; this.nbQuery = ''; refresh(); } else input.blur(); }
      else if (e.key === 'Enter') el.querySelector('.nb-results [data-hit]')?.click();
    };
    input.onkeyup = (e) => e.stopPropagation();
    refresh();
    if (this.nbFocus) { input.focus?.(); const n = input.value.length; input.setSelectionRange?.(n, n); }
    input.onfocus = () => { this.nbFocus = true; };
    input.onblur = () => { this.nbFocus = false; };
    // Sprung aus einem Treffer: Stelle zeigen und kurz aufleuchten lassen
    if (this.searchFocus) {
      const t = el.querySelector(this.searchFocus);
      this.searchFocus = null;
      if (t) { t.classList.add('search-hit'); setTimeout(() => t.scrollIntoView?.({ block: 'center' }), 0); }
    }
  }

  /** Treffer für die Notizbuch-Suche. Alle Wörter müssen vorkommen; Groß-/Kleinschreibung und Akzente egal, im Englischen auch die Übersetzung. */
  notebookSearch(query) {
    const s = this.state;
    const norm = (t) => String(t ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss');
    const terms = norm(query).split(/\s+/).filter(Boolean);
    const en = getLang() === 'en';
    const hay = (...parts) => norm(parts.filter(Boolean).flatMap((p) => (en ? [p, tr(p)] : [p])).join(' \n '));
    const hit = (...parts) => { const h = hay(...parts); return terms.every((t) => h.includes(t)); };
    const MAX = 25;
    const group = (title, list) => !list.length ? '' : `<h4>${esc(title)} <span class="muted">${list.length}</span></h4><ul class="nb-hits">${list.slice(0, MAX).join('')}</ul>${list.length > MAX ? `<p class="muted">… und ${list.length - MAX} weitere. Genauer suchen hilft.</p>` : ''}`;
    // Personen
    const people = knownPeople(s).filter((p) => hit(p.name, p.role, ...p.quests)).map((p) => {
      const places = personPlaces(s, p.id);
      const where = places.length ? places.map((x) => x.mapName).join(', ') : 'unterwegs';
      return `<li><button class="nb-hit" data-hit="person|${p.id}">${headFace(p.id, esc(p.name))}<div><strong>${esc(p.name)}</strong> <span class="muted">${esc(p.role)}</span><br><span class="where">${esc(where)}</span></div></button></li>`;
    });
    // Hinweise: Informationen der Fälle samt der Quellen, aus denen sie stammen
    const cases = this.visibleCases();
    const caseTitle = (id) => s.content.cases.find((c) => c.id === id)?.title.split(':')[0] ?? 'Fallakte';
    const facts = s.knownFacts().filter((f) => {
      const clues = s.factSources(f).map((c) => s.clue(c));
      return hit(s.fact(f).text, caseTitle(s.fact(f).case), ...clues.flatMap((c) => [c?.source, c?.text]));
    }).map((f) => {
      const fact = s.fact(f);
      const st = s.factStatus(f);
      const open = cases.some((c) => c.id === fact.case);
      const src = s.factSources(f).map((c) => s.clue(c)).find((c) => c && hit(c.source, c.text) && !hit(fact.text));
      const body = `${this.badge(st)} ${esc(fact.text)}<br><span class="muted">${esc(caseTitle(fact.case))}${src ? ` · ${esc(s.content.maps[src.source]?.name ?? src.source)}: „${esc(src.text)}“` : ''}</span>`;
      return `<li>${open ? `<button class="nb-hit" data-hit="fact|${f}"><div>${body}</div></button>` : `<div class="nb-hit">${body}</div>`}</li>`;
    });
    // Gegenstände: was man trägt (beide Spieler) und was im Büro liegt
    const owners = s.hasP2() ? [1, 2] : [1];
    const items = [];
    for (const n of owners) {
      const list = s.fuerSpieler(n, () => s.items(), { quiet: true });
      for (const it of list) {
        if (!hit(it.name, it.desc)) continue;
        const who = s.hasP2() ? `Spieler ${n}` : 'bei dir';
        items.push(`<li><button class="nb-hit" data-hit="item|${n}|${it.id}">${itemIcon(it.id)}<div><strong>${esc(it.name)}</strong>${it.count > 1 ? ` ×${it.count}` : ''} <span class="muted">${esc(who)}</span><br><span class="desc">${esc(it.desc ?? '')}</span></div></button></li>`);
      }
    }
    for (const it of s.storedItems?.() ?? []) {
      if (!hit(it.name, it.desc)) continue;
      items.push(`<li><div class="nb-hit">${itemIcon(it.id)}<div><strong>${esc(it.name)}</strong>${it.count > 1 ? ` ×${it.count}` : ''} <span class="muted">im Büro eingelagert</span><br><span class="desc">${esc(it.desc ?? '')}</span></div></div></li>`);
    }
    const n = people.length + facts.length + items.length;
    const html = n
      ? group('Personen', people) + group('Hinweise', facts) + group('Gegenstände', items)
      : '<p class="empty">Nichts gefunden. Gesucht wird in Personen, Hinweisen und Gegenständen.</p>';
    return { n, html };
  }

  /** Treffer anklicken: in den Reiter springen, Suche leeren, Stelle hervorheben. */
  jumpToHit(ref) {
    const [kind, a, b] = ref.split('|');
    this.nbQuery = '';
    this.nbFocus = false;
    this.forgetScroll();
    this.sfx(uiSound('notebook', 'page'));
    if (kind === 'person') { this.tab = 'personen'; this.selected = []; this.searchFocus = `[data-person="${a}"]`; }
    else if (kind === 'fact') { this.tab = this.state.fact(a).case; this.selected = [a]; this.searchFocus = `[data-fact="${a}"]`; }
    else if (kind === 'item') { this.tab = 'items'; this.selected = []; this.invPlayer = Number(a) || 1; this.itemCat = 'alle'; this.searchFocus = `[data-itemrow="${b}"]`; }
    this.renderNotebook('');
  }

  bestiaryHtml(ids) {
    const { encounters: encs, loot, items } = this.state.content;
    const teilName = { info: 'Beschreibung', beute: 'Beute', schwaechen: 'Schwächen' };
    const gruppen = new Map(this.knownBeastGruppen().map((g) => [g[0], g]));
    const card = (id) => {
      const ids = gruppen.get(id) ?? [id];
      const e = encs[id];
      const st = this.state.bestiarGruppenStufe(ids);
      const eliteIds = ids.filter((x) => this.state.flags.has(`won_${x}_elite`));
      const eliteWon = eliteIds.length > 0;
      // Beute aller begegneten Fassungen zusammen (nichts geht verloren), Elite nur, wenn besiegt
      const lootTable = beastBeuteVereint(ids.map((x) => loot?.[x])), eliteTable = eliteWon ? beastBeuteVereint(eliteIds.map((x) => loot?.[`${x}_elite`])) : null;
      const hps = [...new Set(ids.map((x) => encs[x].hp))].sort((a, b) => a - b);
      const hp = hps.length > 1 ? `${hps[0]}–${hps.at(-1)} Leben` : `${hps[0]} Leben`;
      const occult = ids.some((x) => encs[x].occult);
      // Suchbar ist nur, was schon erforscht ist: Name immer, Beute erst mit der Beute-Stufe
      const next = st.next ? `<p class="beast-next">${uiSprite('icons', 'schluessel', 1 / 16, 'lockico')}${esc(teilName[st.next.teil])}: ${Math.min(st.wins, st.next.wins)}/${st.next.wins} Siege</p>` : '';
      const wins = st.wins ? `${st.wins} ${st.wins === 1 ? 'Sieg' : 'Siege'}` : 'noch nicht besiegt';
      const namen = [...new Set(ids.map((x) => encs[x].name.toLowerCase()))].join(' | ');
      return `<li data-beast="${esc(namen)}" class="${st.info ? '' : 'beast-unbekannt'}"><img src="${bestiaryUrl(id)}" alt="" onerror="this.remove()"><div class="beast-info">
        <strong>${esc(e.name)}</strong><span class="muted">${occult ? 'Okkult · ' : ''}${st.info ? `${hp} · ` : ''}${wins}${eliteWon ? ' · Elite besiegt' : ''}</span>
        ${this.beastPlacesHtml(ids)}
        ${this.beastFassungenHtml(ids, st.info)}
        ${st.info ? this.beastLoreHtml(ids.find((x) => this.state.content.bestiaryTexts?.[x]) ?? id, false) + this.beastAttacksHtml(ids.map((x) => encs[x])) : ''}
        ${st.beute ? this.beastLootHtml(lootTable, items, eliteTable) : ''}
        ${st.schwaechen ? this.beastWeakHtml(ids) : ''}
        ${this.beastRufHtml(ids)}
        ${next}</div></li>`;
    };
    const q = this.beastQuery ?? '';
    return `${this.beastWegweiserHtml()}<div class="beast-searchbar"><input type="search" class="beast-search" placeholder="Gegner oder Beute suchen …" value="${esc(q)}" aria-label="Bestiarium durchsuchen">
      <span class="muted beast-count"></span></div>
      <p class="muted beast-regel">Begegnung: Name und Fundort · ${BEAST_STUFEN.info} Sieg: Beschreibung · ${BEAST_STUFEN.beute} Siege: Beute · ${BEAST_STUFEN.schwaechen} Siege: Schwächen. Bosse zeigen alles nach dem ersten Sieg.</p>
      <ul class="bestiary">${ids.map(card).join('')}</ul><p class="empty beast-none" hidden>Kein bekannter Gegner lässt das fallen.</p>`;
  }

  /** Fundorte eines Gegners: Karten, nach Stadt gruppiert. */
  beastPlacesHtml(id) {
    const ids = Array.isArray(id) ? id : [id];
    const seen = new Set();
    const places = ids.flatMap((x) => beastPlaces(this.state.content, x)).filter((p) => {
      const k = `${p.map}|${p.name}|${p.city}`;
      return !seen.has(k) && seen.add(k);
    });
    if (!places.length) return '<p class="beast-orte muted">Fundort unbekannt.</p>';
    const byCity = new Map();
    for (const p of places) {
      const k = p.cityName ?? '';
      byCity.set(k, [...(byCity.get(k) ?? []), p.name].filter(Boolean));
    }
    const parts = [...byCity].map(([city, names]) => {
      const shown = names.slice(0, 4).map(esc).join(', ');
      const rest = names.length > 4 ? `<span class="muted"> +${names.length - 4}</span>` : '';
      return city ? `<b>${esc(city)}${shown ? ':' : ''}</b>${shown ? ` ${shown}` : ''}${rest}` : `${shown}${rest}`;
    });
    return `<p class="beast-orte">${uiSprite('icons', 'karte', 1 / 16, 'lockico')}${parts.join(' · ')}</p>`;
  }

  /** Fassungen eines Wesens (nur begegnete): Name, falls er abweicht, sonst „Fassung n“; Leben erst mit der Beschreibung. */
  beastFassungenHtml(ids, info) {
    if (ids.length <= 1) return '';
    const encs = this.state.content.encounters;
    const haupt = encs[ids[0]].name;
    const rows = ids.map((x, i) => {
      const { wins } = this.state.bestiarEintrag(x);
      const name = encs[x].name !== haupt || i === 0 ? encs[x].name : `Fassung ${i + 1}`;
      const w = wins ? `${wins} ${wins === 1 ? 'Sieg' : 'Siege'}` : 'noch nicht besiegt';
      return `<li><span>${esc(name)}</span> <span class="muted">${info ? `${encs[x].hp} Leben · ` : ''}${w}</span></li>`;
    });
    return `<h5>Fassungen</h5><ul class="beast-fassungen">${rows.join('')}</ul>`;
  }

  /** Angriffe eines Gegners (Namen, Mehrfachtreffer); bei mehreren Fassungen jeder Angriff einmal. */
  beastAttacksHtml(enc) {
    const encs = Array.isArray(enc) ? enc : [enc];
    const list = encs.flatMap((x) => x.attacks ?? []).filter((a) => !a.action && a.name)
      .filter((a, i, all) => all.findIndex((b) => b.name === a.name) === i);
    if (!list.length) return '';
    return `<p class="beast-angriffe"><b>Angriffe:</b> ${list.map((a) => `${esc(a.name)}${(a.hits?.length ?? 1) > 1 ? ` ×${a.hits.length}` : ''}`).join(', ')}</p>`;
  }

  /** Gegner lernen dich kennen (core/Gewoehnung.js): Lieblingszug, auf den diese Gegnerart vorbereitet ist. */
  beastRufHtml(id) {
    const s = this.state;
    const ids = Array.isArray(id) ? id : [id];
    const zeilen = [1, 2].filter((n) => n === 1 || s.hasP2?.()).map((n) => {
      const fav = s.fuerSpieler(n, () => ids.map((x) => s.bestiarRuf?.(x)).find(Boolean) ?? null, { quiet: true });
      if (!fav) return '';
      const name = s.fuerSpieler(n, () => s.pathwaySkills?.()[fav]?.name, { quiet: true }) ?? fav;
      return `<li>${s.hasP2?.() ? `Spieler ${n}: ` : ''}vorbereitet auf „${esc(name)}“</li>`;
    }).filter(Boolean);
    return zeilen.length ? `<h5>Kennt dich</h5><ul class="beast-weak">${zeilen.join('')}<li class="muted">Dieser Zug wird schon beim dritten Einsatz in Folge schwächer. Abwechseln hilft.</li></ul>` : '';
  }

  /** Schwächen aus den Kampfdaten plus Kampftipp (Paket AD). */
  beastWeakHtml(id) {
    const ids = Array.isArray(id) ? id : [id];
    const list = [...new Set(ids.flatMap((x) => beastSchwaechen(this.state.content, x)))];
    const tip = ids.map((x) => this.state.content.bestiaryTexts?.[x]?.hinweis).find(Boolean);
    if (!list.length && !tip) return '';
    return `<h5>Schwächen</h5><ul class="beast-weak">${list.map((t) => `<li>${esc(t)}</li>`).join('')}${tip ? `<li class="beast-tip"><b>Tipp:</b> ${esc(tip)}</li>` : ''}</ul>`;
  }

  /** Wegweiser: noch fehlende Pfad-Zutaten und welche Gegner sie fallen lassen. Klick sucht das Stück im Bestiarium. */
  beastWegweiserHtml() {
    const list = this.state.bestiarWegweiser?.() ?? [];
    if (!list.length) return '';
    const koop = list.some((w) => w.player === 2);
    const src = (s) => {
      const chance = s.first ? 'erster Sieg' : chanceWord(s.chance);
      if (s.known) {
        const orte = s.places.slice(0, 3).map((p) => p.name).filter(Boolean).join(', ');
        return `<li class="ww-src known"><b>${esc(s.name)}</b>${s.elite ? ' (Elite)' : ''} <span class="rar">${esc(chance)}</span>${orte ? `<span class="muted"> · ${esc(orte)}</span>` : ''}</li>`;
      }
      return `<li class="ww-src seen"><b>${esc(s.name)}</b>${s.elite ? ' (Elite)' : ''}<span class="muted"> · Beute noch unerforscht (${Math.min(s.wins, s.needWins)}/${s.needWins} Siege)</span></li>`;
    };
    // Unerforschte Quellen in einer Zeile: nur die Städte, in denen solche Gegner leben (Gebiet ja, Gegner nein)
    const unknown = (list) => {
      if (!list.length) return '';
      const hier = stadtVon(this.state.map, this.state.content.maps[this.state.map]);
      const all = list.flatMap((s) => s.places);
      const cities = [...new Set([...all.filter((p) => p.city === hier), ...all].map((p) => p.cityName).filter(Boolean))]; // eigene Stadt zuerst
      const shown = cities.slice(0, 3).join(', ') + (cities.length > 3 ? ' …' : '');
      return `<li class="ww-src unknown">${list.length === 1 ? 'Unbekannter Gegner' : `${list.length} unbekannte Gegner`}${cities.length ? `<span class="muted"> · Spuren in:</span> <span>${esc(shown)}</span>` : ''}</li>`;
    };
    // Anklickbar (sucht im Bestiarium) nur, wenn ein Gegner mit erforschter Beute das Stück fallen lässt
    const rows = list.map((w) => `<li class="ww-item${w.sources.some((x) => x.known) ? ' klick" data-ww-item="' + esc(w.name) + '" title="Im Bestiarium suchen' : ''}">
      <div class="ww-head">${itemIcon(w.item)}<b class="${w.main ? 'ww-main' : ''}">${esc(w.name)}</b>
        <span class="muted">${koop ? `Spieler ${w.player} · ` : ''}Seq ${w.seq} ${w.kind === 'ritual' ? 'Ritual' : w.main ? 'Hauptzutat' : 'Trank'} · ${w.have}/${w.need}</span></div>
      <ul class="ww-srcs">${(() => {
        const bekannt = w.sources.filter((x) => x.known || x.seen);
        return bekannt.slice(0, 3).map(src).join('') + (bekannt.length > 3 ? `<li class="muted">+${bekannt.length - 3} weitere</li>` : '') + unknown(w.sources.filter((x) => !x.known && !x.seen));
      })()}</ul></li>`).join('');
    return `<details class="beast-wegweiser" ${this.beastWwZu ? '' : 'open'}><summary>${uiSprite('icons', 'auge', 1 / 16, 'lockico')}Für deinen Pfad gesucht <span class="muted">(${list.length})</span></summary>
      <ul class="ww-list">${rows}</ul></details>`;
  }

  /** Suchleiste im Bestiarium: zeigt nur Gegner, deren Name oder Beute passt, und hebt passende Beute hervor. */
  filterBestiary(el) {
    const q = (this.beastQuery ?? '').trim().toLowerCase();
    let shown = 0;
    const cards = [...el.querySelectorAll('.bestiary > li')];
    for (const li of cards) {
      const rows = [...li.querySelectorAll('.loot-row[data-item]')];
      const hits = q ? rows.filter((r) => r.dataset.item.includes(q)) : [];
      rows.forEach((r) => r.classList.toggle('hit', hits.includes(r)));
      const show = !q || li.dataset.beast.includes(q) || hits.length > 0;
      li.hidden = !show;
      if (show) shown++;
    }
    el.querySelector('.beast-count').textContent = q ? `${shown} von ${cards.length}` : `${cards.length} Gegner`;
    el.querySelector('.beast-none').hidden = shown > 0;
  }

  /** Paket AD: Beschreibung und Kampftipp im Bestiarium. */
  beastLoreHtml(id, tip = true) {
    const t = this.state.content.bestiaryTexts?.[id];
    return t ? `<p class="beast-text">${esc(t.text)}</p>${tip && t.hinweis ? `<p class="beast-tip"><b>Tipp:</b> ${esc(t.hinweis)}</p>` : ''}` : '';
  }

  /** Paket AD: erschienene Zeitungsausgaben, neueste zuerst. */
  papersHtml(papers) {
    const issue = (p) => `<article class="paper paper-${p.zeitung}"><div class="masthead">${esc(NEWSPAPERS[p.zeitung] ?? p.zeitung)}</div>
      <h4>${esc(p.title)}</h4><div class="text">${paragraphs(p.text)}</div>
      ${(p.kurz ?? []).length ? `<ul class="kurz">${p.kurz.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>` : ''}</article>`;
    return `<div class="papers">${papers.map(issue).join('')}</div>`;
  }

  /** Beute-Liste eines Gegners im Bestiarium. */
  beastLootHtml(table, items, elite) {
    const p = lootPreview(table, items, elite);
    const rows = p.items.map((e) => `<li class="loot-row rar-${e.rarity}" data-item="${esc(e.name.toLowerCase())}" title="${esc(RARITY_NAMES[e.rarity])}">${itemIcon(e.id)}<span>${esc(e.name)}</span>
      <span class="rar">${e.first ? 'erster Sieg' : chanceWord(e.chance)}${e.elite ? ' · Elite' : ''}</span></li>`);
    const [lo, hi] = p.money;
    if (hi) rows.unshift(`<li class="loot-row">${moneyIcon(hi)}<span>${lo === hi ? lo : `${lo}–${hi}`} Schilling</span></li>`);
    if (p.alt) rows.push(`<li class="loot-row" title="Ein zufälliges Stück aus ${p.alt.n} alten Funden"><span>${esc(p.alt.label)}</span>
      <span class="rar">${p.alt.chance ? chanceWord(p.alt.chance) : chanceWord(p.alt.elite) + ' · Elite'}</span></li>`);
    if (!rows.length) return '<p class="beast-noloot">Keine Beute bekannt.</p>';
    return `<h5>Beute${p.repeat ? '' : ' <span class="muted">(nur einmal)</span>'}</h5><ul class="loot beast-loot">${rows.join('')}</ul>`;
  }

  /**
   * Auftragstagebuch (Seb 2026-11-29): oben der verfolgte Auftrag mit Wegweiser und Kartenknopf, darunter Filter
   * (Status ←/→, Kapitel K) und die Aufträge nach Kapitel und Stadt gruppiert. Erledigte Aufträge klappen eine
   * Zusammenfassung mit den eigenen Entscheidungen und dem Ausgang auf (core/QuestBuch.js).
   * Tastatur: ↑/↓ wählen, Enter verfolgen bzw. aufklappen, M Karte. Gamepad: Steuerkreuz ↑/↓ + A (Knöpfe), ←/→ Filter.
   */
  questsHtml() {
    const s = this.state;
    this.questFilter ??= 'alle';
    this.questKapitel ??= 'alle';
    this.questAuf ??= new Set();
    this.questZu ??= {};
    const ueb = questUebersicht(s, { filter: this.questFilter, kapitel: this.questKapitel });
    if (this.questKapitel !== 'alle' && !ueb.kapitel.includes(this.questKapitel)) { this.questKapitel = 'alle'; return this.questsHtml(); }
    const leadsAll = this.questFilter === 'erledigt' || this.questFilter === 'haupt' ? [] : s.openLeads();
    if (!ueb.total && !leadsAll.length) { this.questOrder = []; return '<p class="empty">Noch keine Aufträge.</p>'; }
    const tracked = s.tracked && s.quests[s.tracked] === 'active' ? s.tracked : null;
    const order = []; // Reihenfolge für ↑/↓
    const kindLabel = (q) => `<span class="qkind">${q.kind === 'main' ? 'Hauptfall' : 'Nebenauftrag'}</span>`;
    // Neulings-Durchlauf K3 (22.12.): Akten ohne Informationen und Schlüsse (Finde Starling, K4–K6) bekommen keinen „Schlüsse ziehen“-Knopf
    const ohneSchluesse = (id) => !s.content.deductions.some((d) => d.case === id) && !Object.values(s.content.facts).some((f) => f.case === id);
    const caseBtn = (q) => (s.content.cases.some((c) => c.id === q.case) && !ohneSchluesse(q.case)
      ? `<button class="small" data-quest-case="${esc(q.case)}" aria-label="${esc(q.title)}: Schlüsse ziehen">Schlüsse ziehen</button>` : '');
    const mapBtn = (id) => (this.questKarteMoeglich(id) ? `<button class="small" data-quest-map="${esc(id)}">${uiSprite('icons', 'karte', 1 / 16, 'tabico')}<span>Auf der Karte</span> <span class="key">M</span></button>` : '');
    const goalHtml = (id) => {
      const t = questTarget(s, id);
      const offen = s.questSteps(id).find((x) => !x.done);
      if (!t && /Sequenz \d/.test(offen?.text ?? '')) return `<div class="qgoal">➤ ${this.aufstiegHtml({ orte: false })}</div>`;
      return `<div class="qgoal">➤ <span>${t ? esc(this.goalText(t)) : 'Kein fester Ort bekannt'}</span></div>`;
    };
    const activeRow = (id) => {
      order.push(id);
      const q = s.quest(id);
      const isT = tracked === id;
      const sel = this.questSel === id;
      const steps = s.questSteps(id);
      const fertig = steps.filter((x) => x.done).length;
      return `<li class="quest active ${isT ? 'tracked' : ''} ${sel ? 'qsel' : ''}" data-qrow="${esc(id)}">
        <button class="qhead" data-track="${esc(id)}" aria-pressed="${isT}" title="${isT ? 'Nicht mehr verfolgen' : 'Verfolgen: Wegweiser zeigt hierhin'}">${uiSprite('qstatus', isT ? 'q6' : q.kind === 'main' ? 'q5' : 'q2', 1 / 12, 'qico')}${kindLabel(q)} <span class="qname">${esc(q.title)}</span>${isT ? ' <span class="badge track">verfolgt</span>' : ' <span class="qtrackhint">verfolgen</span>'}<span class="qprog">${fertig}/${steps.length}</span></button>
        ${q.summary || q.wanted ? `<div class="qsum">${q.wanted ? wantedImg(q.wanted, false) : ''}${esc(q.summary ?? '')}</div>` : ''}
        <ul class="steps">${steps.map((x) => `<li class="${x.done ? 'done' : ''}">${x.done ? '✓' : '○'} <span>${esc(x.text)}</span>${x.zaehler ? ` <span class="muted">(${x.zaehler})</span>` : ''}</li>`).join('')}</ul>
        ${goalHtml(id)}<div class="qbtns">${mapBtn(id)}${caseBtn(q)}</div></li>`;
    };
    const doneRow = (id) => {
      order.push(id);
      const q = s.quest(id);
      const auf = this.questAuf.has(id);
      const sel = this.questSel === id;
      let body = '';
      if (auf) {
        const z = questZusammenfassung(s, id);
        const ents = z.entscheidungen.length
          ? `<h5>Deine Entscheidungen</h5><ul class="qents">${z.entscheidungen.map((t) => `<li><span class="qq">„</span><span>${esc(t)}</span><span class="qq">“</span></li>`).join('')}${z.mehr ? `<li class="muted"><span>und ${z.mehr} weitere</span></li>` : ''}</ul>`
          : '<p class="muted qnone">Keine besonderen Entscheidungen festgehalten.</p>';
        const ende = z.ende ? `<h5>Ausgang</h5><p class="qende"><b>${esc(z.ende.title)}</b></p><p class="qende">${esc(z.ende.text)}</p>` : '';
        body = `<div class="qdone-body">${q.summary ? `<div class="qsum">${esc(q.summary)}</div>` : ''}${ents}${ende}<div class="qbtns">${caseBtn(q)}</div></div>`;
      }
      return `<li class="quest done ${auf ? 'open' : ''} ${sel ? 'qsel' : ''}" data-qrow="${esc(id)}">
        <button class="qhead" data-qopen="${esc(id)}" aria-expanded="${auf}">${uiSprite('qstatus', 'q1', 1 / 12, 'qico')}${kindLabel(q)} <span class="qname">${esc(q.title)}</span> ${s.quests[id] === 'failed' ? '<span class="badge refuted">verfallen</span>' : '<span class="badge likely">erledigt</span>'}<span class="qfold">${auf ? '▾' : '▸'}</span></button>
        ${auf ? body : `<div class="qbtns">${caseBtn(q)}</div>`}</li>`;
    };
    const leadRow = (l) => {
      const t = leadTarget(s, l);
      const q = s.quest(l.quest);
      return `<li class="quest lead"><div class="qtitle">${uiSprite('qstatus', 'q2', 1 / 12, 'qico')}<span class="qkind">Neue Spur</span> ${esc(q.title)}</div>
        <div class="qsum">${esc(l.text)}</div>${t ? `<div class="qgoal">➤ <span>${esc(this.goalText(t))}</span></div>` : ''}</li>`;
    };
    // Verfolgter Auftrag oben, damit man ihn auch in langen Listen sofort sieht
    const trackBox = tracked
      ? `<div class="qtracked">${uiSprite('qstatus', 'q6', 1 / 12, 'qico')}<span class="qkind">Verfolgt</span> <b>${esc(s.quest(tracked).title)}</b>${goalHtml(tracked)}
          <div class="qbtns">${mapBtn(tracked)}<button class="small" data-track="${esc(tracked)}">Nicht mehr verfolgen</button></div></div>`
      : `<div class="qtracked none"><span class="muted">Kein Auftrag verfolgt: Der Wegweiser zeigt auf den laufenden Hauptfall. Wähle einen Auftrag, um ihn zu verfolgen.</span></div>`;
    const chip = (attr, id, label, n, on) => `<button class="${attr === 'qfilter' ? 'tab ' : ''}qchip ${on ? 'sel' : ''}" data-${attr}="${id}" aria-pressed="${on}"><span>${label}</span>${n === null ? '' : ` <span class="muted">${n}</span>`}</button>`;
    const filters = `<div class="tabs subtabs qfilter">${QUEST_FILTER.map((f) => chip('qfilter', f.id, esc(f.name), ueb.zaehler[f.id], f.id === this.questFilter)).join('')}<span class="muted subkeys"><button class="keybtn" data-key="ArrowLeft"><span class="key">←</span></button><button class="keybtn" data-key="ArrowRight"><span class="key">→</span></button></span></div>`;
    const kapLabel = (g) => { const t = gruppeTitel(g); return t.kap ? `<span>Kapitel ${t.kap}</span> · <span>${esc(t.name)}</span>` : `<span>${esc(t.name)}</span>`; };
    const kapitel = ueb.kapitel.length > 1
      ? `<div class="qkapitel">${chip('qkap', 'alle', 'Alle Kapitel', null, this.questKapitel === 'alle')}${ueb.kapitel.map((g) => chip('qkap', g, kapLabel(g), null, g === this.questKapitel)).join('')}<span class="muted subkeys"><button class="keybtn" data-key="k"><span class="key">K</span></button></span></div>` : '';
    const leads = leadsAll.map(leadRow).join('');
    const groups = ueb.gruppen.map((g) => {
      const zu = this.questZu[g.id] ?? (ueb.gruppen.length > 1 && !g.aktuell && this.questKapitel === 'alle' && !g.offen.includes(tracked));
      const inner = zu ? '' : `<ul class="quests">${g.offen.map(activeRow).join('')}${g.erledigt.map(doneRow).join('')}</ul>`;
      return `<section class="qgroup ${zu ? 'zu' : ''} ${g.aktuell ? 'hier' : ''}"><button class="qgroup-head" data-qgroup="${g.id}" aria-expanded="${!zu}"><span class="qfold">${zu ? '▸' : '▾'}</span> ${kapLabel(g.id)}${g.aktuell ? ' <span class="badge">hier</span>' : ''}<span class="qcount">${g.offen.length ? `<span>${g.offen.length}</span> <span>offen</span>` : ''}${g.offen.length && g.erledigt.length ? ' · ' : ''}${g.erledigt.length ? `<span>${g.erledigt.length}</span> <span>erledigt</span>` : ''}</span></button>${inner}</section>`;
    }).join('');
    this.questOrder = order;
    const leer = !groups && !leads ? `<p class="empty">${this.questFilter === 'offen' ? 'Gerade keine offenen Aufträge.' : 'Keine Aufträge für diesen Filter.'}</p>` : '';
    return `<div class="questbook">${trackBox}${filters}${kapitel}
      <p class="hintline"><span>Auftrag wählen: verfolgen (der Wegweiser zeigt hin). Erledigte klappen auf und zeigen deine Entscheidungen.</span> <span class="kbd-only"><span class="key">↑</span><span class="key">↓</span> <span>wählen</span> · <span class="key">Enter</span> <span>verfolgen/aufklappen</span> · <span class="key">M</span> <span>Karte</span></span> <span class="pad-only"><span>Gamepad: Steuerkreuz wählen</span> · <span class="key" data-pad="A" data-pad-fest>A</span> <span>verfolgen/aufklappen</span> · <span class="key" data-k="-">←</span><span class="key" data-k="-">→</span> <span>Filter</span></span></p>
      ${leads ? `<ul class="quests">${leads}</ul>` : ''}${groups}${leer}</div>`;
  }

  /** Hat der nächste Schritt dieses Auftrags einen Ort, den die Stadtkarte zeigen kann? */
  questKarteMoeglich(id) {
    const t = questTarget(this.state, id);
    return !!(t?.map && this.state.content.maps?.[t.map]);
  }

  /** Auftragstagebuch: Tasten (←/→ Filter, K Kapitel, ↑/↓ wählen, Enter verfolgen/aufklappen, M Karte). true = verarbeitet. */
  questKey(k) {
    const s = this.state;
    if (k === 'arrowleft' || k === 'arrowright') {
      const i = QUEST_FILTER.findIndex((f) => f.id === (this.questFilter ?? 'alle'));
      const n = QUEST_FILTER.length;
      this.questFilter = QUEST_FILTER[(i + (k === 'arrowright' ? 1 : n - 1)) % n].id;
      this.sfx(uiSound('notebook', 'page'));
      this.forgetScroll('notebook', /^UL\./);
      this.renderNotebook('');
      return true;
    }
    if (k === 'k') {
      const ids = ['alle', ...questUebersicht(s).kapitel];
      if (ids.length <= 2) return true;
      const i = Math.max(0, ids.indexOf(this.questKapitel ?? 'alle'));
      this.questKapitel = ids[(i + 1) % ids.length];
      this.sfx(uiSound('notebook', 'page'));
      this.renderNotebook('');
      return true;
    }
    const order = this.questOrder ?? [];
    if (k === 'arrowup' || k === 'arrowdown') {
      if (!order.length) return true;
      const i = order.indexOf(this.questSel);
      this.questSel = order[i < 0 ? (k === 'arrowdown' ? 0 : order.length - 1) : Math.max(0, Math.min(order.length - 1, i + (k === 'arrowdown' ? 1 : -1)))];
      this.renderNotebook('');
      this.layer?.querySelector?.('.quest.qsel')?.scrollIntoView?.({ block: 'nearest' });
      return true;
    }
    const id = order.includes(this.questSel) ? this.questSel : null;
    if (k === 'enter' || k === 'e' || k === ' ') {
      if (!id) return false;
      if (s.quests[id] === 'active') { s.track(s.tracked === id ? null : id); this.sfx(uiSound('notebook', 'wegweiser')); } else this.toggleQuestAuf(id);
      this.renderNotebook('');
      return true;
    }
    if (k === 'm') {
      const q = id && s.quests[id] === 'active' ? id : s.tracked;
      if (q && this.questKarteMoeglich(q)) this.openQuestMap(q);
      return true;
    }
    return false;
  }

  toggleQuestAuf(id) {
    this.questAuf ??= new Set();
    if (this.questAuf.has(id)) this.questAuf.delete(id); else this.questAuf.add(id);
    this.sfx(uiSound('notebook', 'page'));
  }

  /** Umschaltung (G) zwischen Spieler 1 und 2 für Inventar und Pfad. */
  playerTabsHtml() {
    const who = this.invPlayer;
    const cur = this.state.playerNames?.[who - 1] ?? '';
    const rename = this.renamingPlayer === who
      ? `<div class="pname-row"><label>Name für Spieler ${who}: <input type="text" class="pname-input" maxlength="${NAME_MAX}" value="${esc(cur)}" placeholder="max. ${NAME_MAX} Zeichen" aria-label="Neuer Name" data-no-tr></label> <button class="btn" data-pname-ok>Übernehmen</button> <button class="btn" data-pname-reset>Standard</button></div>`
      : '';
    return `<div class="tabs playertabs">${[1, 2].map((n) => `<button class="tab ${n === who ? 'sel' : ''}" data-invplayer="${n}">Spieler ${n}${n === 1 ? ' · Ermittler' : ''}</button>`).join('')}<button class="muted subkeys keybtn" data-key="g">wechseln <span class="key">G</span></button><button class="muted subkeys" data-pname-edit>✎ umbenennen</button></div>${rename}`;
  }

  /** Inventar-Reiter: mit Spieler 2 gibt es oben eine Umschaltung (G) zwischen beiden Taschen. */
  itemsHtml() {
    const s = this.state;
    if (!s.hasP2()) { this.invPlayer = 1; return this.itemsListHtml(); }
    return this.playerTabsHtml() + s.fuerSpieler(this.invPlayer, () => this.itemsListHtml(), { quiet: true });
  }

  /** Pfad-Reiter: jeder Spieler hat seinen eigenen Pfad (G wechselt). */
  pathwayTabHtml() {
    const s = this.state;
    if (!s.hasP2()) { this.invPlayer = 1; return this.pathwayHtml() + this.claimsHtml(1); }
    return this.playerTabsHtml() + s.fuerSpieler(this.invPlayer, () => this.pathwayHtml(), { quiet: true }) + this.claimsHtml(this.invPlayer);
  }
}
