// Teil der HTML-Oberfläche (Klasse Ui, src/ui/Ui.js): Händler, Flickerin, Tresor, Gutachter, Auktion im Zirkel, Lager.
// Die Methoden werden per mixin() auf Ui.prototype übertragen; „this“ ist immer die Ui.
import { uiSound, worldSound } from '../core/sounds.js';
import { INV_SORTS } from '../core/InvKomfort.js';
import { ZIRKEL_URL, ZIRKEL_ICONS, S_ZIRKEL_URL, S_ZIRKEL } from '../world/assets.js';
import {
  itemIcon, itemIconBig, artifactEffectsHtml, offerHtml, emblem, atlasIcon, auktionIcon, regionIcon, artIcon, artAnim, portrait, headFace, coin, uiSprite, bedarfHtml, korrBadge, moneyIcon, esc, fmtLb, carryHtml, paragraphs,
} from './uiShared.js';

/** Händlerspruch in Anführungszeichen; bringt er schon eigene mit („…“ oder eine Erzählzeile mit Zitat), bleibt er, wie er ist. */
const zitat = (t) => (/[„“]/.test(t ?? '') ? t : `„${t}“`);

export class UiHandel {
  openShop(merchantId, mode = 'buy', feedback = '') {
    this.state.withPlayer(this.actor, () => this.renderShop(merchantId, mode, feedback), { quiet: true });
  }

  /** CK: Händlerspruch zur Jahreszeit (texte.json → haendler) für den Markt dieser Karte. */
  seasonGreeting() {
    const s = this.state;
    const line = s.content.festeLeben?.haendler?.[`fs_${s.season?.()}`]?.[s.map];
    return line && s.meets(line) ? line.text.replace(/^„|“$/g, "") : null; // die Festtexte bringen eigene Anführungszeichen mit, der Laden setzt seine selbst
  }

  renderShop(merchantId, mode, feedback) {
    const s = this.state;
    const m = s.merchant(merchantId);
    if (!m) throw new Error(`Händler fehlt: ${merchantId}`);
    s.flags.add('lex_laden'); // Lexikon „Schilling und Händler“ schaltet sich beim ersten Laden frei
    this.shop = { id: merchantId, mode, confirm: mode === 'sell' ? this.shopConfirm ?? null : null }; // Verkaufswarnung gilt nur fürs nächste Bild
    this.shopConfirm = null;
    let rows;
    let rivaleHier = false; // Rivale auf dem eigenen Pfad hat hier heute etwas weggekauft
    let tools = ''; // Verkaufen: Sortieren + Mehrfach-Auswahl
    let multi = ''; // Verkaufen: Bestätigung des Mehrfach-Verkaufs
    if (mode === 'buy') {
      if (this.sellSel) this.sellSel.confirm = false; // Bestätigung verfällt beim Wechsel zum Kaufen
      const stock = s.shopStock(merchantId);
      const need = s.pfadBedarfAlle();
      rivaleHier = stock.some((e) => e.rivale);
      this.shop.entries = stock.map((e) => ({ id: e.item, disabled: !!e.locked || e.owned || s.money < e.price }));
      // Paket A: Ladenfächer, Schlösser und Preisschilder (A_10_shop.png)
      rows = stock.map((e, i) => `<li class="item ${e.locked ? 'lockedrow' : ''}"><div><span class="shopslot ${e.locked ? 'locked' : e.owned ? 'sold' : ''}">${itemIconBig(e.item)}</span><strong>${esc(e.name)}</strong>${s.itemCount(e.item) ? ` <span class="muted">(hast ${s.itemCount(e.item)})</span>` : ''}${bedarfHtml(need, e.item, { players: s.hasP2() })}<br>
        <span class="desc">${e.locked ? uiSprite('shop', /Rang|Ansehen/.test(e.locked) ? 'locked_rank' : 'locked_pathway', 1 / 12, 'shopico') : ''}${esc(e.locked ?? e.desc)}</span>${e.locked ? '' : offerHtml(s, e.item)}</div>
        <div>${e.owned ? `<span class="badge likely">${uiSprite('shop', 'only_once', 1 / 16, 'shopico')}${e.rivale ? 'Weggekauft' : e.soldOut ? 'vergriffen' : 'gekauft'}</span>` : `${e.left ? `<span class="muted">noch ${e.left}</span> ` : ''}<button class="small pricetag" data-buy="${i}" ${this.shop.entries[i].disabled ? 'disabled' : ''}>${i < 9 ? `<span class="key">${i + 1}</span> ` : ''}${e.price} Sch.</button>`}</div></li>`).join('');
    } else {
      const need = s.pfadBedarfAlle();
      const sel = this.sellSelection(merchantId);
      const sellable = s.sortInvItems(s.items().filter((it) => s.sellPrice(it.id) !== null), this.invSortMode());
      for (const id of [...sel.ids]) if (!sellable.some((it) => it.id === id)) sel.ids.delete(id);
      this.shop.entries = sellable.map((it) => ({ id: it.id }));
      if (sel.confirm && sel.ids.size) multi = this.sellConfirmHtml(sel, need);
      else sel.confirm = false;
      rows = sellable.map((it, i) => {
        const on = sel.ids.has(it.id);
        const isNew = s.isItemNew(it.id) ? ' <span class="badge neu">neu</span>' : '';
        return `<li class="item${on ? ' picked' : ''}"><div><span class="shopslot">${itemIconBig(it.id)}</span><strong>${esc(it.name)}</strong>${it.count > 1 ? ` ×${it.count}` : ''}${isNew}${bedarfHtml(need, it.id, { players: s.hasP2() })}<br><span class="desc">${esc(it.desc)}</span>${offerHtml(s, it.id)}</div>
        <div class="sellbtns">${this.sellCount(it.id) > 0 ? `<button class="small selbox${on ? ' on' : ''}" data-selpick="${it.id}" aria-pressed="${on}" title="Für den Mehrfach-Verkauf auswählen"><span class="chk"></span><span>Wählen</span></button>` : ''}<button class="small pricetag${this.shop.confirm === it.id ? ' warn' : ''}" data-sell="${i}">${i < 9 ? `<span class="key">${i + 1}</span> ` : ''}${s.sellPrice(it.id)} Sch.</button></div></li>`;
      }).join('') || `<li class="empty">Nichts, was ${esc(m.name)} haben will.</li>`;
      if (sellable.length) tools = this.sellToolsHtml(sel, sellable);
    }
    const el = this.open('shop', `
      <h3>${esc(m.name)} <span class="muted">${esc(m.title)}</span>${s.hasP2() ? ` <button class="badge keybtn" data-key="g">für Spieler ${s.acting} · <span class="key">G</span> wechseln</button>` : ''}</h3>
      <p class="lead">${esc(zitat(this.seasonGreeting() ?? m.greeting))}</p>
      ${rivaleHier ? `<p class="curse">${esc(s.rivaleMarktText())}</p>` : ''}
      ${m.buys ? `<div class="tabs"><button class="tab ${mode === 'buy' ? 'sel' : ''}" data-mode="buy">${uiSprite('shop', 'buy', 1 / 16, 'tabico')}Kaufen</button><button class="tab ${mode === 'sell' ? 'sel' : ''}" data-mode="sell">${uiSprite('shop', 'sell', 1 / 16, 'tabico')}Verkaufen</button> <span class="muted no-touch">Wechseln mit <span class="key">V</span></span></div>` : ''}
      ${multi || `${tools}<ul class="items shoplist">${rows}</ul>`}
      <div class="feedback">${feedback}</div>
      <div class="actions"><span class="purse">${moneyIcon(s.money)}${s.money} Schilling</span>${multi ? '' : '<button data-act="close">Gehen <span class="key">Esc</span></button>'}</div>`, 'notebook shop');
    el.querySelectorAll('[data-buy]').forEach((b) => { b.onclick = () => this.shopPick(Number(b.dataset.buy)); });
    el.querySelectorAll('[data-sell]').forEach((b) => { b.onclick = () => this.shopPick(Number(b.dataset.sell)); });
    el.querySelectorAll('[data-mode]').forEach((b) => { b.onclick = () => { this.forgetScroll(); this.openShop(merchantId, b.dataset.mode); }; });
    el.querySelector('[data-act=close]')?.addEventListener('click', () => this.close());
    if (mode === 'sell') this.bindSellTools(el, merchantId);
  }

  // --- Mehrfach-Verkauf (2026-11-29) ------------------------------------------------------
  // Stapel auswählen, einmal bestätigen, dann verkauft der Laden Stück für Stück über state.sell():
  // dieselben Preise und Ankaufsdeckel wie beim Einzelverkauf. Pfad-Zutaten warnen in der Bestätigung.

  /** Auswahl je Händler und Spieler (G wechselt den Spieler, dann beginnt die Auswahl neu). */
  sellSelection(merchantId) {
    const key = `${merchantId}|${this.actor}`;
    if (this.sellSel?.key !== key) this.sellSel = { key, ids: new Set(), confirm: false };
    return this.sellSel;
  }

  /** Steht gerade die Bestätigung des Mehrfach-Verkaufs offen? */
  sellConfirmOpen() {
    return this.shop?.mode === 'sell' && !!this.sellSel?.confirm && this.sellSel.key === `${this.shop.id}|${this.actor}`;
  }

  /** So viele Stück eines Stapels gehen beim Mehrfach-Verkauf weg (die geführte Waffe bleibt einmal da). */
  sellCount(id) {
    const s = this.state;
    const n = s.itemCount(id);
    return s.weapon === id ? n - 1 : n;
  }

  sellToolsHtml(sel, sellable) {
    const s = this.state;
    let n = 0;
    let sum = 0;
    for (const id of sel.ids) { const c = this.sellCount(id); n += c; sum += c * (s.sellPrice(id) ?? 0); }
    const sortMode = this.invSortMode();
    const sorts = INV_SORTS.map((o) => `<button class="small chip${o.id === sortMode ? ' sel' : ''}" data-invsort="${o.id}" aria-pressed="${o.id === sortMode}">${esc(o.title)}</button>`).join('');
    const hasTrophy = sellable.some((it) => it.kind === 'trophy');
    const need = s.pfadBedarfAlle();
    const hasFree = sellable.some((it) => it.kind === 'ingredient' && !s.invNeeded(it.id, need));
    return `<div class="invtools selltools"><span class="invgrp"><span class="muted">Sortieren:</span> ${sorts}</span>
      ${hasTrophy || hasFree || sel.ids.size ? `<span class="invgrp"><span class="muted">Auswahl:</span> ${hasTrophy ? '<button class="small chip" data-selquick="beute">Alle Beute</button>' : ''}${hasFree ? '<button class="small chip" data-selquick="frei">Unbenötigte Zutaten</button>' : ''}${sel.ids.size ? '<button class="small chip" data-selquick="keine">Keine</button>' : ''}</span>` : ''}
      <button class="small primary sellsel" data-sellsel="1" ${n ? '' : 'disabled'}>${n ? `<span>Auswahl verkaufen</span> <span class="muted">(${n} Stück · etwa ${sum} Sch.)</span>` : '<span>Stücke wählen, dann zusammen verkaufen</span>'}</button></div>`;
  }

  sellConfirmHtml(sel, need) {
    const s = this.state;
    let n = 0;
    let sum = 0;
    const warnings = [];
    const rows = [...sel.ids].map((id) => {
      const c = this.sellCount(id);
      if (c <= 0) return '';
      n += c;
      const price = s.sellPrice(id) ?? 0;
      sum += c * price;
      const warn = s.verkaufWarnung(id, c);
      if (warn.length) warnings.push(id);
      const who = warn.map((w) => `<span class="curse">★ ${w.player === this.actor ? 'Du brauchst das noch für deinen Pfad' : `Spieler ${w.player} braucht das noch für den eigenen Pfad`} (Seq ${w.seq} ${w.kind === 'ritual' ? 'Ritual' : 'Trank'}).</span>`).join(' ');
      return `<li class="item${warn.length ? ' warnrow' : ''}"><div>${itemIcon(id)}<strong>${esc(s.item(id).name)}</strong> ×${c}${bedarfHtml(need, id, { players: s.hasP2() })}${who ? `<br>${who}` : ''}</div><div class="muted">${c * price} Sch.</div></li>`;
    }).join('');
    const head = warnings.length
      ? `<p class="curse">★ Vorsicht! ${warnings.length === 1 ? 'Ein Stück davon wird' : `${warnings.length} Stücke davon werden`} noch für einen Pfad gebraucht.</p>`
      : '';
    return `<div class="sellconfirm pad-scope"><h4>Wirklich verkaufen?</h4><p class="lead"><span>${n} Stück für etwa ${sum} Schilling.</span></p>${head}
      <ul class="items shoplist">${rows}</ul>
      <div class="sellconfirm-btns"><button class="primary${warnings.length ? ' warn' : ''}" data-sellgo="1">${warnings.length ? 'Trotzdem verkaufen' : 'Ja, verkaufen'} <span class="key">E</span></button><button data-sellback="1">Zurück <span class="key">Esc</span></button></div></div>`;
  }

  bindSellTools(el, merchantId) {
    const sel = this.sellSelection(merchantId);
    const again = () => this.openShop(merchantId, 'sell');
    el.querySelectorAll('[data-selpick]').forEach((b) => { b.onclick = () => {
      const id = b.dataset.selpick;
      if (sel.ids.has(id)) sel.ids.delete(id); else sel.ids.add(id);
      this.sfx(uiSound('notebook', 'page'));
      again();
    }; });
    el.querySelectorAll('[data-selquick]').forEach((b) => { b.onclick = () => {
      const s = this.state;
      const q = b.dataset.selquick;
      if (q === 'keine') sel.ids.clear();
      else {
        this.as(() => {
          const need = s.pfadBedarfAlle();
          for (const it of s.items()) {
            if (s.sellPrice(it.id) === null || this.sellCount(it.id) <= 0) continue;
            if (q === 'beute' ? it.kind === 'trophy' : it.kind === 'ingredient' && !s.invNeeded(it.id, need)) sel.ids.add(it.id);
          }
        });
      }
      this.sfx(uiSound('notebook', 'page'));
      again();
    }; });
    el.querySelectorAll('[data-invsort]').forEach((b) => { b.onclick = () => { this.setInvSort(b.dataset.invsort); this.forgetScroll(); again(); }; });
    el.querySelector('[data-sellsel]')?.addEventListener('click', () => this.sellMultiAsk(true));
    el.querySelector('[data-sellgo]')?.addEventListener('click', () => this.sellSelected());
    el.querySelector('[data-sellback]')?.addEventListener('click', () => this.sellMultiAsk(false));
  }

  /** Bestätigung zeigen (true) oder zurück zur Liste (false). */
  sellMultiAsk(on) {
    const sh = this.shop;
    if (!sh || sh.mode !== 'sell') return;
    const sel = this.sellSelection(sh.id);
    sel.confirm = !!on && sel.ids.size > 0;
    this.forgetScroll();
    this.openShop(sh.id, 'sell');
  }

  /** Bestätigter Mehrfach-Verkauf: jedes Stück einzeln über state.sell(), Preise und Deckel wie gehabt. */
  sellSelected() {
    const sh = this.shop;
    if (!sh || sh.mode !== 'sell') return;
    const sel = this.sellSelection(sh.id);
    if (!sel.confirm || !sel.ids.size) return;
    const r = this.as(() => {
      const s = this.state;
      const before = s.money;
      let n = 0;
      let fail = '';
      for (const id of sel.ids) {
        for (let c = this.sellCount(id); c > 0; c--) {
          const res = s.sell(id, sh.id);
          if (!res.ok) { fail = res.text; break; }
          n++;
        }
      }
      return { n, gain: s.money - before, fail };
    });
    sel.ids.clear();
    sel.confirm = false;
    this.forgetScroll();
    const text = r.n ? `<span class="good">Verkauft: ${r.n} Stück für ${r.gain} Schilling.</span>` : '';
    this.openShop(sh.id, 'sell', `${text}${r.fail ? ` <span class="muted">${esc(r.fail)}</span>` : ''}`);
  }

  // --- Revier: Asservatenkammer und Gutachterin ---------------------------------------

  /** Flickerin Hanne Saum auf den Dunscar-Treffen: korrumpierte Stücke beider Spieler für je 500 reparieren. */
  openRepair(feedback = '', who = 'flickerin') {
    const s = this.state;
    const offers = s.repairOffers(who);
    this.vault = offers.map((o) => ({ type: 'repair', id: o.id, player: o.player, who, disabled: !o.affordable }));
    const head = who === 'maud'
      ? '<h3>Maud Keel <span class="muted">Pfandleiherin, flickt Korrumpiertes</span></h3>\n      <p class="lead">„Was das Andere angefressen hat, wiege ich aus. Kostet etwas mehr als bei den Ärzten in Kettlegate. Aber die sind weit weg.“</p>'
      : '<h3>Hanne Saum <span class="muted">Flickerin der Zirkel</span></h3>\n      <p class="lead">„Was die Tentakel angefressen haben, nähe ich wieder zu. Fünfhundert das Stück, egal was es ist.“</p>';
    const rows = offers.map((o, i) => `<li class="item tainted"><div>${itemIcon(o.id)}<strong>${esc(o.name)}</strong> ${korrBadge()}${s.p2 ? ` <span class="muted">Spieler ${o.player}</span>` : ''}</div>
        <div><button class="small" data-vault="${i}" ${o.affordable ? '' : 'disabled'}><span class="key">${i + 1}</span> Reparieren · ${coin}${o.price}</button></div></li>`).join('');
    const el = this.open('vault', `
      ${head}
      <ul class="items shoplist">${rows || '<li class="empty">Nichts Korrumpiertes dabei.</li>'}</ul>
      <div class="feedback">${feedback}</div>
      <div class="actions"><button data-act="close">Gehen <span class="key">Esc</span></button></div>`, 'notebook shop');
    el.querySelectorAll('[data-vault]').forEach((b) => { b.onclick = () => this.vaultPick(Number(b.dataset.vault)); });
    el.querySelector('[data-act=close]').onclick = () => this.close();
  }

  /** Asservatenkammer: Artefakte ausleihen und zurückgeben. */
  openVault(feedback = '') {
    const s = this.state;
    const stock = s.vaultStock();
    this.vault = stock.map((e) => ({ type: 'artifact', id: e.id, borrowed: e.borrowed, disabled: !e.borrowed && !!e.locked }));
    const rows = stock.map((e, i) => `<li class="item ${e.locked && !e.borrowed ? 'lockedrow' : ''}"><div>${itemIconBig(e.id)}<strong>${esc(e.name)}</strong><br>
      <span class="desc">${esc(e.desc)}</span>${artifactEffectsHtml(e)}${e.locked && !e.borrowed ? `<span class="muted">🔒 ${esc(e.locked)}</span>` : ''}</div>
      <div><button class="small" data-vault="${i}" ${this.vault[i].disabled ? 'disabled' : ''}><span class="key">${i + 1}</span> ${e.borrowed ? 'Zurückgeben' : 'Ausleihen'}</button></div></li>`).join('');
    const el = this.open('vault', `
      <h3>Asservatenkammer <span class="muted">Sergeant Thale</span></h3>
      <p class="lead">„Alles hier ist beschlagnahmt, weil es jemandem geschadet hat. Ich leihe es dir trotzdem. Höchstens drei Dinge gleichzeitig am Leib, sonst holen wir dich aus dem Kanal.“</p>
      <div class="status">Ausgeliehen <strong>${s.borrowed.length}/${s.borrowLimit()}</strong> · Mit höherem Rang darfst du mehr mitnehmen.</div>
      <ul class="items shoplist">${rows}</ul>
      <div class="feedback">${feedback}</div>
      <div class="actions"><button data-act="close">Gehen <span class="key">Esc</span></button></div>`, 'notebook shop');
    el.querySelectorAll('[data-vault]').forEach((b) => { b.onclick = () => this.vaultPick(Number(b.dataset.vault)); });
    el.querySelector('[data-act=close]').onclick = () => this.close();
  }

  vaultPick(i) {
    const e = this.vault?.[i];
    if (!e || e.disabled) return;
    if (e.type === 'potion') {
      const r = this.as(() => this.state.takeRevierPotion(e.pathway)); // JH 08.12.: bei P2 landete der Trank bei P1
      this.openExpert(`<span class="${r.ok ? 'good' : ''}">${esc(r.text)}</span>`);
      return;
    }
    if (e.type === 'repair') {
      const r = this.state.repairAt(e.id, e.player, e.who);
      this.openRepair(`<span class="${r.ok ? 'good' : ''}">${esc(r.text)}</span>`, e.who);
      return;
    }
    if (e.type === 'cleanse') {
      const r = this.as(() => this.state.cleanseAt(e.id));
      this.openExpert(`<span class="${r.ok ? 'good' : ''}">${esc(r.text)}</span>`);
      return;
    }
    const r = this.as(() => (e.borrowed ? this.state.returnArtifact(e.id) : this.state.borrowArtifact(e.id)));
    this.openVault(`<span class="${r.ok ? 'good' : ''}">${esc(r.text)}</span>`);
  }

  /** Gutachterin Dr. Varga: Tränke des Reviers für gelöste Fälle, dazu eine Einschätzung des eigenen Pfades. */
  openExpert(feedback = '') {
    const s = this.state;
    const sup = s.revierSupply();
    const offers = s.revierOffers();
    this.vault = offers.map((o) => ({ type: 'potion', pathway: o.pathway, disabled: o.taken || !!o.locked || !o.potion }));
    const names = (sup?.pathways ?? []).map((pid) => s.content.pathways[pid]?.short).join(', ');
    const rows = offers.map((o, i) => {
      const p = s.content.pathways[o.pathway];
      return `<li class="item ${o.locked ? 'lockedrow' : ''}"><div>${o.potion ? itemIconBig(o.potion) : emblem(o.pathway, 32)}<strong style="color:${p.color}">${esc(p.name)}</strong> · Sequenz ${o.seq}${o.name ? `: ${esc(o.name)}` : ''}<br>
        <span class="desc">${esc(o.locked ? `🔒 ${o.locked}` : o.taken ? 'Schon abgeholt.' : p.seqs[o.seq]?.desc ?? '')}</span></div>
        <div><button class="small" data-vault="${i}" ${this.vault[i].disabled ? 'disabled' : ''}><span class="key">${i + 1}</span> Abholen</button></div></li>`;
    }).join('');
    const cleanse = this.as(() => s.cleanseOffers());
    const base = this.vault.length;
    this.vault.push(...cleanse.map((c) => ({ type: 'cleanse', id: c.id, disabled: !c.affordable })));
    const cleanseRows = cleanse.map((c, i) => `<li class="item tainted"><div>${itemIcon(c.id)}<strong>${esc(c.name)}</strong> ${korrBadge()}<br>
        <span class="desc">${esc(c.kind === 'artifact' ? 'Ein Artefakt mit schwarzem Faden darin. Teuer, aber danach wirkt nur noch sein eigener Fluch.' : 'Der schwarze Faden lässt sich mit Salzlauge und Geduld herauslösen.')}</span></div>
        <div><button class="small" data-vault="${base + i}" ${c.affordable ? '' : 'disabled'}><span class="key">${base + i + 1}</span> Reinigen · ${coin}${c.price}</button></div></li>`).join('');
    const cleanseBox = cleanse.length
      ? `<h4>Reinigung</h4><p class="lead">„Da ist etwas in deinen Sachen, das da nicht hingehört. Ich kann es herauslösen. Es kostet, und es tut dem Stück nicht gut, aber dir tut es noch weniger gut.“</p><ul class="items shoplist">${cleanseRows}</ul>`
      : '';
    const intro = !s.isBeyonder()
      ? `Das Revier führt Tränke für drei Pfade: ${names}, und nur bis Sequenz 7. Jede Stufe gibt es einmal, sobald ein bestimmter Fall gelöst ist. Für alle anderen Pfade geh auf den Nachtmarkt.`
      : offers.length ? 'Dein Pfad gehört zu denen, die das Revier unterstützt, bis Sequenz 7. Danach musst du dir die Formeln selbst beschaffen: bei geheimen Treffen, oder mit viel Glück irgendwo da draußen. Trink erst, wenn der letzte Trank verdaut ist.'
        : `Dein Pfad gehört nicht zu denen des Reviers (${names}). Beraten kann ich dich trotzdem, aber Tränke bekommst du bei Kittering auf dem Nachtmarkt.`;
    const el = this.open('vault', `
      <h3>Dr. Ilse Varga <span class="muted">Gutachterin für Okkultes</span></h3>
      <p class="lead">„${esc(intro)}“</p>
      ${s.isBeyonder() ? `<div class="lead">${paragraphs(s.pathwayReport())}</div>` : ''}
      <ul class="items shoplist">${rows || '<li class="empty">Gerade nichts für dich.</li>'}</ul>
      ${cleanseBox}
      <div class="feedback">${feedback}</div>
      <div class="actions"><button data-act="close">Gehen <span class="key">Esc</span></button></div>`, 'notebook shop');
    el.querySelectorAll('[data-vault]').forEach((b) => { b.onclick = () => this.vaultPick(Number(b.dataset.vault)); });
    el.querySelector('[data-act=close]').onclick = () => this.close();
  }

  shopPick(i) {
    const sh = this.shop;
    const e = sh?.entries[i];
    if (!e) return;
    // Pfad-Bedarf: Wer etwas verkauft, das er (oder der Partner) noch für den Pfad braucht, muss zweimal klicken
    if (sh.mode === 'sell' && sh.confirm !== e.id) {
      const warn = this.as(() => this.state.verkaufWarnung(e.id));
      if (warn.length) {
        this.shopConfirm = e.id;
        const who = warn.map((w) => `<span class="curse">★ Vorsicht! ${w.player === this.actor ? 'Du brauchst das noch für deinen Pfad' : `Spieler ${w.player} braucht das noch für den eigenen Pfad`} (Seq ${w.seq} ${w.kind === 'ritual' ? 'Ritual' : 'Trank'}).</span>`).join(' ');
        this.openShop(sh.id, sh.mode, `${who} <span class="muted">Nochmal klicken, um trotzdem zu verkaufen.</span>`);
        return;
      }
    }
    const r = this.as(() => (sh.mode === 'buy' ? this.state.buy(sh.id, e.id) : this.state.sell(e.id, sh.id)));
    this.openShop(sh.id, sh.mode, `<span class="${r.ok ? 'good' : ''}">${esc(r.text)}</span>`);
  }

  // --- Geheime Treffen: die Runde (core/Auction.js) ---------------------------------------

  openAuction(circleId) {
    const r = this.as(() => this.state.startSession(circleId)); // JH 08.12.: Waage-Betrug und Lose gehören dem, der die Runde eröffnet
    if (!r.ok) { this.showMessage(this.state.gatheringDef(circleId)?.name ?? 'Treffen', r.text); return; }
    this.renderAuction();
  }

  renderAuction(feedback = '') {
    const s = this.state;
    const a = s.auction;
    if (!a) { this.close(); return; }
    const g = s.gatheringDef(a.circle);
    const speaker = s.auctionSpeaker();
    const [emblem] = ZIRKEL_ICONS[a.circle] ?? [];
    const leader = a.phase === 'lot' ? a.lot?.leader : null;
    const seats = a.members.map((m, i) => `<li class="seat ${m === speaker ? 'active' : ''} ${i < a.turn ? 'done' : ''}">${headFace(m, s.memberName(m))}<span>${esc(s.memberName(m))}</span>${m === leader ? auktionIcon('bid_0', 'bidhand') : ''}</li>`).join('')
      + `<li class="seat you ${a.phase.startsWith('own') ? 'active' : ''}">${headFace('player', 'Du')}<span>Du</span>${leader === 'player' ? auktionIcon('bid_0', 'bidhand') : ''}</li>`
      + (a.artisan ? `<li class="seat artisan ${a.phase === 'artisan' ? 'active' : ''}">${headFace(s.artisanId(), s.artisanName())}<span>${esc(s.artisanName())}</span></li>` : '');
    const acts = [];
    let stage = '';
    const who = (id) => (id === 'player' ? 'dir' : id ? esc(s.memberName(id)) : 'niemandem');
    if (a.phase === 'lot') {
      const l = a.lot;
      const it = s.item(l.item);
      const next = s.nextBid();
      stage = `${portrait(l.seller)}<div class="speaker">${esc(s.memberName(l.seller))} <span class="role">${esc(s.content.npcs[l.seller]?.role ?? '')}</span></div>
        <div class="lot">${itemIconBig(l.item)}<strong>${esc(it.name)}</strong>${s.itemCount(l.item) ? ` <span class="muted">(hast ${s.itemCount(l.item)})</span>` : ''}${bedarfHtml(s.pfadBedarfAlle?.(), l.item, { players: s.hasP2() })}<br><span class="desc">${esc(it.desc ?? '')}</span>${offerHtml(s, l.item)}</div>
        ${l.appraisal ? `<p class="bidline waage">${artIcon('waage_schaetzwert', 'schaetzwert', 1 / 8)}Schätzwert: <b>${l.appraisal} Sch.</b> · Ausruf: <b>${l.start ?? l.price} Sch.</b></p>` : ''}
        <p class="bidline">${l.leader && l.leader !== 'player' ? headFace(l.leader, s.memberName(l.leader)) : ''}Gebot: <b>${l.price} Sch.</b> · führt: ${who(l.leader)}</p>`;
      if (l.leader !== 'player') acts.push({ label: `${l.leader ? 'Überbieten' : 'Bieten'}: ${next} Sch.`, fn: () => s.bid(), off: s.money < next });
      acts.push({ label: 'Aussteigen', fn: () => s.passLot() });
      if (a.fraud && !a.fraud.exposed) acts.push({ label: 'Betrug anprangern', fn: () => { const r = s.accuseFraud(); this.waageFx = r?.ok ? (r.exposed ? 'waage_betrug_aufgedeckt' : 'waage_falsch_beschuldigt') : null; return r; }, art: artIcon('waage_anprangern', 'aktiv', 1 / 8) }); // Ritual der Waage
    } else if (a.phase === 'request') {
      const q = a.request;
      const it = s.item(q.item);
      const have = s.itemCount(q.item);
      stage = `${portrait(q.member, 'bidding')}<div class="speaker">${esc(s.memberName(q.member))} <span class="role">Gesuch</span></div>
        <div class="lot">${itemIconBig(q.item)}<strong>Sucht: ${esc(it.name)}</strong> <span class="muted">(du hast ${have})</span><br><span class="desc">Zahlt ${q.price} Schilling.</span></div>`;
      acts.push({ label: `Abgeben für ${q.price} Sch.`, fn: () => s.fulfillRequest(), off: !have });
      acts.push({ label: have ? 'Behalten' : 'Habe ich nicht dabei', fn: () => s.declineRequest() });
    } else if (a.phase === 'own') {
      const list = s.ownOfferables();
      const need = s.pfadBedarfAlle?.();
      stage = `<div class="speaker">Dein Angebot <span class="role">Artefakte, Formeln und Reste</span></div>
        ${list.length ? '<p class="lead">Was legst du auf den Tisch?</p>' : '<p class="lead">Du hast keine Artefakte, Formeln oder Reste dabei, die du anbieten könntest.</p>'}
        ${list.length ? `<ul class="offers">${list.slice(0, 10).map((o) => `<li>${itemIcon(o.id)}<strong>${esc(o.name)}</strong> <span class="muted">etwa ${o.value} Sch.</span>${bedarfHtml(need, o.id, { players: s.hasP2() })}${offerHtml(s, o.id)}</li>`).join('')}</ul>` : ''}
        ${a.artisan ? `<p class="lead muted">${esc(s.artisanName())} sitzt abseits und nimmt starke Beutestücke in Auftrag.</p>` : ''}`;
      if (a.artisan) acts.push({ label: `Zu ${s.artisanName()}: Beute fassen lassen`, fn: () => s.openArtisan() });
      for (const o of list.slice(0, 10)) acts.push({ label: `${o.name} anbieten`, fn: () => this.offerOwnChecked(o.id), icon: o.id });
      acts.push({ label: 'Runde beenden', fn: () => this.finishAuction() });
    } else if (a.phase === 'artisan') {
      const recipes = s.artisanRecipes(a.circle, a.cycle);
      const pct = (c) => `${Math.round(c * 100)} %`;
      // Paket CQ/CR: Chancenmarke (Zehnerstufe) neben dem exakten Wert, Rückgabe bei Fehlschlag, Odas Zeile am Stück, Zirkelmarke
      const chanceIcon = (c) => uiSprite('cqchance', String(Math.min(80, Math.max(40, Math.floor(c * 10) * 10))), 1 / 6, 'cqicon', pct(c));
      const stateIcon = (st) => uiSprite('cqauftrag', st, 1 / 6, 'cqicon', s.faTexte?.()?.texte?.auftragskarte?.zustand?.[st] ?? st);
      const zirkelIcon = (id) => uiSprite('cqzirkel', id, 1 / 6, 'cqicon', s.gatheringDef(id)?.name ?? id);
      const erst = s.artisanDef()?.erfolg?.erstattung ?? 0.5;
      const rows = recipes.map((r) => {
        const c = s.recipeCheck(r);
        const it = s.item(c.artifact);
        const needs = c.needs.map((x) => `<span class="${x.have >= x.n ? 'got' : 'lack'}">${itemIcon(x.item)}${esc(s.item(x.item)?.name ?? x.item)} ${x.have}/${x.n}</span>`).join(' · ');
        const oda = it?.oda ? `<br><span class="muted">„${esc(it.oda)}“</span>` : '';
        return `<li class="recipe ${c.ok ? 'ready' : ''}">${itemIconBig(c.artifact)}<strong>${esc(it?.name ?? c.artifact)}</strong> <span class="muted">Lohn ${c.fee} Sch. · ${chanceIcon(c.chance)}gelingt zu ${pct(c.chance)} · Rückgabe ${Math.floor(c.fee * erst)} Sch.</span>${artifactEffectsHtml(it ?? {})}<span class="needs">Aus: ${needs}</span>${oda}</li>`;
      }).join('');
      const pending = s.pendingOrders();
      const openMax = s.maxOpenOrders?.() ?? 2;
      const pendingHtml = pending.length ? `<p class="lead muted">Offen (${pending.length} von ${openMax}): ${pending.map((o) => `${stateIcon(s.orderState?.(o, a.cycle) ?? 'in_arbeit')}${esc(s.item(o.artifact)?.name ?? o.artifact)} (${zirkelIcon(o.circle)}${esc(s.gatheringDef(o.circle)?.name ?? o.circle)}${o.owner === 2 ? ', Spieler 2' : ''})`).join(', ')}.</p>` : '';
      const history = (s.artisanHistory ?? []).slice(-3).reverse();
      const historyHtml = history.length ? `<p class="lead muted">Zuletzt: ${history.map((h) => `${stateIcon(h.ok ? 'abgeholt' : 'misslungen')}${esc(s.item(h.artifact)?.name ?? h.artifact)}${h.ok ? '' : ` (${h.refund} Sch. zurück)`}`).join(', ')}.</p>` : '';
      const zirkelZeile = s.artisanCircleLine?.(a.circle);
      stage = `${portrait(s.artisanId(), 'pruefend')}<div class="speaker">${esc(s.artisanName())} <span class="role">${esc(s.content.npcs[s.artisanId()]?.role ?? 'Fasserin')}</span></div>
        <p class="lead">„${esc(s.artisanGreeting(a.circle, a.cycle))}${zirkelZeile ? ` ${esc(zirkelZeile)}` : ''}“ <span class="muted">Ein Stück, fester Lohn. Fertig ist es beim nächsten Treffen dieses Zirkels; misslingt die Fassung, ist das Stück hin und die Hälfte des Lohns kommt zurück. Höchstens ${openMax} Aufträge gleichzeitig.</span></p>
        <ul class="recipes">${rows || '<li class="muted">Heute hat sie nichts auf dem Tisch.</li>'}</ul>${pendingHtml}${historyHtml}`;
      for (const r of recipes) {
        const c = s.recipeCheck(r);
        acts.push({ label: `${s.item(c.artifact)?.name ?? r.id} in Auftrag geben (${c.fee} Sch., ${pct(c.chance)})`, fn: () => s.orderArtifact(r.id), off: !c.ok, icon: c.artifact });
      }
      acts.push({ label: 'Zurück zur Runde', fn: () => s.leaveArtisan() });
    } else if (a.phase === 'own_bids') {
      const o = a.own;
      const it = s.item(o.item);
      stage = `<div class="speaker">Dein Los <span class="role">${esc(it.name)}</span></div>
        <div class="lot">${itemIconBig(o.item)}<strong>${esc(it.name)}</strong><br><span class="desc">${o.bids.length ? o.bids.map((b) => `${esc(s.memberName(b.member))}: ${b.price} Sch.`).join(' · ') : 'Kein Gebot.'}</span>${offerHtml(s, o.item)}</div>`;
      if (o.bids.length) acts.push({ label: `Zuschlag an ${s.memberName(o.bids[0].member)}: ${o.bids[0].price} Sch.`, fn: () => s.acceptOwn() });
      acts.push({ label: 'Zurückziehen', fn: () => s.withdrawOwn() });
    }
    this.auctionActs = acts;
    let n = 0;
    const el = this.open('auction', `
      <h3>${emblem !== undefined ? atlasIcon(ZIRKEL_URL, emblem, 8) : S_ZIRKEL[a.circle] ? regionIcon(S_ZIRKEL_URL, S_ZIRKEL[a.circle].emblem, 128, 64, 'mark', 1 / 16) : auktionIcon(a.circle, 'mark', 1 / 6)}${esc(g.name)} <span class="muted">${a.phase === 'artisan' ? 'Bei der Fasserin' : a.phase.startsWith('own') ? 'Eigenes Angebot' : `Runde ${Math.min(a.turn + 1, a.members.length)} von ${a.members.length}`}</span></h3>
      <ul class="seats">${seats}</ul>
      <div class="stage">${stage}</div>
      <ul class="alog">${a.log.map((t) => `<li>${t.startsWith('Zuschlag') ? auktionIcon('sold', 'sold', 1 / 12) : ''}${esc(t)}</li>`).join('')}</ul>
      ${feedback ? `<p class="feedback">${this.waageFx ? artAnim(this.waageFx, 'play', 1 / 4, 'waagefx') : ''}${feedback}</p>` : ''}
      <div class="actions"><span class="purse">${moneyIcon(s.money)}${s.money} Schilling</span>
        ${acts.map((x, i) => `<button class="small" data-act-i="${i}" ${x.off ? 'disabled' : ''}><span class="key">${++n}</span> ${x.art ?? (x.icon ? itemIcon(x.icon) : '')}${esc(x.label)}</button>`).join('')}
        <button data-act="leave">Gehen <span class="key">Esc</span></button></div>`, 'notebook auction');
    el.querySelectorAll('[data-act-i]').forEach((b) => { b.onclick = () => this.auctionPick(Number(b.dataset.actI)); });
    el.querySelector('[data-act=leave]').onclick = () => this.finishAuction();
  }

  auctionPick(i) {
    const x = this.auctionActs?.[i];
    if (!x || x.off) return;
    const a0 = this.state.auction;
    const before = a0 ? a0.bought.length + a0.sold.length : 0;
    const r = this.as(() => x.fn());
    // CM: Gebot (Papier und Räuspern), Zuschlag (Hammer), Fassung (Metall klickt), Fehlschlag (Doppel-Tock)
    if (/^(Über)?[Bb]ieten/.test(x.label)) this.sfx(worldSound('bid', r ?? { ok: true }));
    else if (/ fassen /.test(x.label)) this.sfx(worldSound('craft', r ?? { ok: false }));
    else if (r && r.ok === false) this.sfx(uiSound('auction', 'error'));
    const a1 = this.state.auction;
    if (a1 && a1.bought.length + a1.sold.length > before) this.sfx(worldSound('hammer'));
    if (r?.exposed !== undefined) this.sfx(worldSound('ritual', { ok: r.exposed }));
    if (r?.ended) { this.close(); this.showMessage('Vor die Tür gesetzt', r.text, { footer: 'Bis zum nächsten Treffen.', aside: `<div class="probe-ende-wrap">${artAnim('waage_falsch_beschuldigt', 'play', 1 / 4, 'waagefx')}</div>` }); this.waageFx = null; return; }
    if (r?.ended) { this.close(); this.showMessage('Vor die Tür gesetzt', r.text, { footer: 'Bis zum nächsten Treffen.' }); return; } // falsche Anschuldigung (Waage)
    if (!this.state.auction) return;
    this.renderAuction(r?.html ?? (r?.text ? esc(r.text) : ''));
    this.waageFx = null;
  }

  /** Eigenes Los mit Pfad-Bedarf-Warnung (PR #574): Wer etwas anbietet, das er oder der Partner noch braucht, klickt zweimal. */
  offerOwnChecked(id) {
    const s = this.state;
    if (this.auctionConfirm !== id) {
      const warn = s.verkaufWarnung?.(id) ?? [];
      if (warn.length) {
        this.auctionConfirm = id;
        const who = warn.map((w) => `<span class="curse">★ Vorsicht! ${w.player === (s.acting ?? 1) ? 'Du brauchst das noch für deinen Pfad' : `Spieler ${w.player} braucht das noch für den eigenen Pfad`} (Seq ${w.seq} ${w.kind === 'ritual' ? 'Ritual' : 'Trank'}).</span>`).join(' ');
        return { ok: true, html: `${who} <span class="muted">Nochmal klicken, um es trotzdem anzubieten.</span>` };
      }
    }
    this.auctionConfirm = null;
    return s.offerOwn(id);
  }

  finishAuction() {
    const sum = this.as(() => this.state.endSession());
    this.close();
    if (!sum) return;
    const line = (l, verb) => l.map((x) => `${this.state.item(x.item).name} (${x.price} Sch.)`).join(', ') || 'nichts';
    const got = (sum.collected ?? []).map((x) => (x.ok ? `${this.state.item(x.item).name} gelungen` : `${this.state.item(x.item).name} misslungen (${x.refund} Sch. zurück)`)).join(', ');
    this.showMessage('Die Runde löst sich auf', `Gekauft: ${line(sum.bought)}\n\nVerkauft: ${line(sum.sold)}${got ? `\n\nAbgeholt: ${got}` : ''}${sum.crafted?.length ? `\n\nIn Auftrag: ${line(sum.crafted)} · fertig beim nächsten Treffen dieses Zirkels` : ''}`, { footer: 'Bis zum nächsten Treffen.' });
  }

  // --- Eigenes Büro: Lagerschrank und Fallwand -------------------------------------------

  /** Zwei Spalten: was du dabeihast und was im Lager liegt. where: 'buero' oder ein anderes Versteck. */
  openStorage(feedback = '', where = 'buero', title = null) {
    this.state.withPlayer(this.actor, () => this.renderStorage(feedback, where, title), { quiet: true });
  }

  renderStorage(feedback, where, title) {
    const s = this.state;
    this.storageArgs = [where, title];
    const who = s.hasP2() ? ` <button class="badge keybtn" data-key="g">Spieler ${s.acting} · <span class="key">G</span> wechseln</button>` : '';
    const own = where === 'buero';
    const row = (it, act, label, all) => `<li class="item"><div>${itemIcon(it.id)}<strong>${esc(it.name)}</strong>${it.count > 1 ? ` ×${it.count}` : ''}${s.itemWeight(it.id) ? ` <span class="muted weight">${fmtLb(s.itemWeight(it.id) * it.count)} Pfd.</span>` : ''}</div>
      <div><button class="small" data-${act}="${it.id}">${label}</button>${it.count > 1 ? ` <button class="small" data-${act}-all="${it.id}">${all}</button>` : ''}</div></li>`;
    // Schwerstes zuerst: das will man meistens loswerden
    const heavy = (a, b) => s.itemWeight(b.id) * b.count - s.itemWeight(a.id) * a.count;
    const carried = s.items().filter((it) => s.canStore(it.id)).sort(heavy);
    const stored = s.storedItems(where).sort(heavy);
    const el = this.open('storage', `
      <h3>${own ? 'Asservatenschrank <span class="muted">Dein Büro im Revier</span>' : esc(title ?? 'Versteck')}${who}</h3>
      <p class="lead">Was hier liegt, ist sicher, auch wenn du unterwegs ohnmächtig wirst oder ausgeraubt wirst. Beweisstücke bleiben bei dir.</p>
      ${carryHtml(s)}
      <div class="storage">
        <div><h4>Bei dir</h4><ul class="items">${carried.map((it) => row(it, 'store', 'Einlagern', 'Alle')).join('') || '<li class="empty">Nichts zum Einlagern.</li>'}</ul></div>
        <div><h4>${own ? 'Im Schrank' : 'Im Versteck'}</h4><ul class="items">${stored.map((it) => row(it, 'take', 'Nehmen', 'Alle')).join('') || `<li class="empty">${own ? 'Der Schrank ist leer.' : 'Hier liegt nichts.'}</li>`}</ul></div>
      </div>
      <div class="feedback">${feedback}</div>
      <div class="actions"><button data-act="close">Schließen <span class="key">Esc</span></button></div>`, 'notebook shop storage-panel');
    const act = (fn) => () => {
      const r = this.as(fn);
      this.openStorage(`<span class="${r.ok ? 'good' : ''}">${esc(r.text)}</span>`, where, title);
    };
    el.querySelectorAll('[data-store]').forEach((b) => { b.onclick = act(() => s.storeItem(b.dataset.store, 1, where)); });
    el.querySelectorAll('[data-store-all]').forEach((b) => { b.onclick = act(() => s.storeItem(b.dataset.storeAll, s.itemCount(b.dataset.storeAll), where)); });
    el.querySelectorAll('[data-take]').forEach((b) => { b.onclick = act(() => s.retrieveItem(b.dataset.take, 1, where)); });
    el.querySelectorAll('[data-take-all]').forEach((b) => { b.onclick = act(() => s.retrieveItem(b.dataset.takeAll, s.storedCount(b.dataset.takeAll, where), where)); });
    el.querySelector('[data-act=close]').onclick = () => this.close();
  }
}
