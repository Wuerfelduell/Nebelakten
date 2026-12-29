// Teil der HTML-Oberfläche (Klasse Ui, src/ui/Ui.js): Stadtkarte, Reisen, Personen-Wegweiser.
// Die Methoden werden per mixin() auf Ui.prototype übertragen; „this“ ist immer die Ui.
import { uiSound, worldSound } from '../core/sounds.js';
import { mapMarkerOf, SPRITE_BASE, QUEST_PINS, PLACE_PICTURES, TRAVEL_MARKER_URL } from '../world/assets.js';
import { canHurry, hurryCost, travelSafe, travelFast, afterHurryFight, travelDestinations, cityOf } from '../core/Travel.js';
import { personPlaces, aktuellesZiel, questTarget } from '../core/Guide.js';
import { KARTEN_SYMBOLE, KARTEN_NOTIZ_LAENGE, KARTEN_NOTIZ_MAX, symbolSvg } from '../core/Kartennotizen.js';
import { openPadKeyboard } from './PadKeyboard.js';
import { vmTagKarte, VM_TAG_STADT } from '../data/vmTage.js';
import {
  questUi, headFace, modeIcon, uiSprite, esc,
} from './uiShared.js';

/** K7: Varrowmouth hat an den drei Tagen vor dem Duell je eine eigene Stadtkarte (data/vmTage.js). */
const tagesKarte = (s, city, rules) => (city === VM_TAG_STADT && vmTagKarte(s.flags)) || rules.map_image;

export class UiReise {
  // --- Stadtkarte ----------------------------------------------------------------

  /** Gemalte Stadtkarte: Marker für jeden freigeschalteten Ort, danach die Reiseart. */
  openTravel(current) {
    const s = this.state;
    const all = s.content.travelRules;
    // Kapitel 2: Jede Stadt hat ihre eigene Karte (Wexmoor vorerst ohne gemaltes Bild, nur Ziele als Liste).
    const cityRules = all.cities?.[cityOf(s, current)];
    const rules = cityRules ? { ...cityRules, pins: cityRules.pins ?? {}, map_image: tagesKarte(s, cityOf(s, current), cityRules) } : all;
    const dests = travelDestinations(s, current);
    this.travelDests = dests;
    this.travelPick = null;
    this.travelFrom = current;
    this.travelCity = cityOf(s, current);
    this.markMode = false;
    this.notizEdit = null;
    const pins = rules.pins ?? {};
    this.travelPins = pins;
    const goal = aktuellesZiel(s);
    const goalMap = goal?.district ?? null;
    const meetMap = s.gatheringTarget?.()?.district ?? null;
    this.personMap = null;
    this.questMapId = null;
    // Gemerkte Person aus dem Notizbuch: ihr Gesicht hängt an jedem Bezirk, in dem sie sein kann
    const who = this.personPin ? personPlaces(s, this.personPin).filter((p) => p.district && p.city === cityOf(s, current)) : [];
    const whoFace = who.length ? headFace(this.personPin, esc(s.content.npcs[this.personPin]?.name ?? '')) : '';
    const pin = (map, cls, inner, attrs = '') => {
      if (map === meetMap) { cls += ' goal meet'; inner += `${questUi('qpin', QUEST_PINS.amber)}<span class="goaltag">Treffen</span>`; }
      else if (map === goalMap) { cls += ' goal'; inner += `${questUi('qpin', QUEST_PINS.amber)}<span class="goaltag">Ziel</span>`; }
      const there = who.filter((p) => p.district === map);
      if (there.length) inner += `<span class="who${there.some((p) => p.now) ? ' now' : ''}">${whoFace}</span>`;
      const sk = s.sektenAktiveAuf?.(map)[0]; // BQ: laufendes Sektenereignis in diesem Viertel
      if (sk) inner += `<span class="skpin">${uiSprite('skpins', `${{ sk_asche: 'asche', sk_flut: 'flut', sk_chor: 'chor' }[sk.kult]}_aktiv`, 1 / 6, '', sk.titel)}</span>`;
      return this.mapPin(pins, map, cls, inner, attrs);
    };
    const here = pins[current] ? pin(current, 'here', `<span class="youmark" style="background-image:url(${TRAVEL_MARKER_URL})"></span><span class="tag">Du bist hier</span>`, 'disabled') : '';
    const destPins = dests.map((d, i) => (pins[d.map] ? pin(d.map, '', `<span class="num">${i + 1}</span><span class="tag">${esc(d.name)}</span>`, `data-i="${i}"`) : '')).join('');
    // Ziel liegt in einem noch gesperrten Viertel: trotzdem zeigen, damit man weiß, wo es ist und wie man hinkommt.
    const lockedPin = goal?.locked && pins[goalMap] && !dests.some((d) => d.map === goalMap) && goalMap !== current
      ? pin(goalMap, 'locked', `<span class="tag">${esc(goal.locked.name)} (gesperrt)</span>`, 'disabled') : '';
    const unpinned = dests.map((d, i) => (pins[d.map] ? '' : `<button data-i="${i}"><span class="key">${i + 1}</span> ${esc(d.name)}</button>`)).join('');
    const el = this.open('travel', `
      <div class="map${rules.map_image ? '' : ' plain'}"${rules.map_image ? ` style="background-image:${rules.overlay_image ? `url(${SPRITE_BASE}${rules.overlay_image}),` : ''}url(${SPRITE_BASE}${rules.map_image})"` : ''}>
        ${rules.fog_image ? '<canvas class="fog" width="480" height="270"></canvas>' : ''}
        ${here}${destPins}${lockedPin}${this.notizPins(this.travelCity, true)}
        ${unpinned ? `<div class="unpinned">${unpinned}</div>` : ''}
        <span class="kn-cursor hidden"></span>
      </div>
      <div class="modes hidden"></div>
      <div class="mapbar">
        <div class="info"><h3>${esc(rules.title ?? 'Stadtkarte von Kettlegate')}</h3><span class="muted no-touch">${goal?.map ? `Ziel: ${esc(this.goalText(goal))} · Zahl oder Klick: reisen` : 'Wähle ein Ziel mit Zahl oder Klick.'}</span><span class="muted touch-only-inline">${goal?.map ? `Ziel: ${esc(this.goalText(goal))} · Tippen: reisen` : 'Tippe auf ein Ziel.'}</span></div>
        <button data-act="mark"><span class="key">M</span> Markierung setzen</button>
        <button data-act="stay"><span class="key">Esc</span> Hierbleiben</button>
      </div>`, 'citymap');
    el.querySelectorAll('[data-i]').forEach((b) => {
      b.onclick = () => this.travel(Number(b.dataset.i));
      b.onmouseenter = () => { if (this.travelPick === null) this.travelInfo(dests[Number(b.dataset.i)]); };
    });
    el.querySelector('[data-act=stay]').onclick = () => (this.travelPick === null ? this.close() : this.openTravel(current));
    this.bindNotizen(el);
    const fog = el.querySelector('canvas.fog');
    if (fog) this.drawFog(fog, `${SPRITE_BASE}${rules.fog_image}`, [current, ...dests.map((d) => d.map), ...(lockedPin ? [goalMap] : [])].map((m) => pins[m]).filter(Boolean));
  }

  /** Ein Marker auf der Stadtkarte: Ortsbild aus dem Marker-Satz, dazu beliebiger Inhalt (Nummer, Schild, Gesicht). */
  mapPin(pins, map, cls, inner, attrs = '') {
    const [x, y] = pins[map];
    const [url, cell = 0, cols = 13, live = false, grid = null] = mapMarkerOf(map);
    const col = cell % cols;
    const size = grid ? `${cols * 2}em ${grid.rows * 2}em;--r:${grid.row}` : `${cols * 2}em ${live ? 8 : 4}em`;
    return `<button class="pin ${cls}${live ? ' live' : ''}" ${attrs} style="left:${x / 8}em;top:${y / 8}em">
      <span class="mk${grid ? ' one' : ''}" style="--c:${col};background-image:url(${url});background-size:${size}"></span>${inner}</button>`;
  }

  /**
   * Wegweiser zu einer Person (Notizbuch → Personen → Klick): die Stadtkarte zeigt jeden Ort, an dem die Figur
   * stehen kann. Orte, an denen sie gerade ist, leuchten; die übrigen stehen als „sonst“ dabei. Nur ansehen, kein Reisen.
   * Die Person bleibt danach auf der Reisekarte markiert, bis man die Markierung im Notizbuch oder hier löscht.
   */
  openPersonMap(npcId) {
    const s = this.state;
    const npc = s.content.npcs[npcId];
    const places = personPlaces(s, npcId);
    if (!npc || !places.length) return;
    this.personPin = npcId;
    this.questMapId = null;
    this.nextOpenSound = this.modal === 'travel' ? null : uiSound('personmap');
    if (this.modal === 'notebook') this.sfx(uiSound('notebook', 'wegweiser')); // CM: Person angeklickt, Wegweiser zeigt alle Aufenthaltsorte
    const all = s.content.travelRules;
    const ownCity = cityOf(s, s.map);
    const city = places.some((p) => p.city === ownCity) ? ownCity : places[0].city;
    const cityRules = all.cities?.[city];
    const rules = cityRules ? { ...cityRules, pins: cityRules.pins ?? {}, map_image: tagesKarte(s, city, cityRules) } : all;
    const pins = rules.pins ?? {};
    this.travelDests = [];
    this.travelPick = null;
    this.travelFrom = s.map;
    this.travelPins = pins;
    this.markMode = false;
    this.notizEdit = null;
    // Ein Marker je Bezirk; mehrere Karten im selben Bezirk (z. B. Haus und Gasse) teilen sich den Marker
    const groups = new Map();
    for (const p of places.filter((x) => x.city === city)) {
      const key = p.district ?? p.map;
      const g = groups.get(key) ?? { district: p.district, now: false, names: [], locked: p.locked };
      g.now ||= p.now;
      if (!g.names.includes(p.mapName)) g.names.push(p.mapName);
      groups.set(key, g);
    }
    const name = esc(npc.name);
    const face = headFace(npcId, name);
    const label = (g) => `${esc(g.names.join(' / '))}${g.locked ? ' (gesperrt)' : ''}${g.now ? '' : ' · sonst'}`;
    const marked = [...groups.values()].filter((g) => g.district && pins[g.district]);
    const personPins = marked.map((g) => this.mapPin(pins, g.district, `person ${g.now ? 'now' : 'maybe'}${g.locked ? ' locked' : ''}`, `${face}<span class="tag">${label(g)}</span>`, 'disabled')).join('');
    const sameCity = city === ownCity && pins[s.map];
    const here = sameCity ? this.mapPin(pins, s.map, 'here', `<span class="youmark" style="background-image:url(${TRAVEL_MARKER_URL})"></span><span class="tag">Du bist hier</span>`, 'disabled') : '';
    const unpinned = [...groups.values()].filter((g) => !marked.includes(g)).map((g) => `<button disabled>${face} ${label(g)}</button>`).join('');
    const elsewhere = places.filter((p) => p.city !== city);
    // Stadtname aus dem Kartentitel („Stadtkarte von Wexmoor“ → Wexmoor), sonst die Kennung mit großem Anfangsbuchstaben
    const cityName = (id) => all.cities?.[id]?.title?.replace(/^Stadtkarte von /, '') ?? (id === 'kettlegate' ? 'Kettlegate' : id[0].toUpperCase() + id.slice(1));
    const nowNames = places.filter((p) => p.city === city && p.now).map((p) => p.mapName);
    const laterNames = places.filter((p) => p.city === city && !p.now).map((p) => p.mapName);
    const summary = [nowNames.length ? `jetzt: ${nowNames.join(', ')}` : 'gerade nirgends anzutreffen',
      laterNames.length ? `sonst: ${laterNames.join(', ')}` : '',
      elsewhere.length ? `außerdem in ${[...new Set(elsewhere.map((p) => cityName(p.city)))].join(', ')}: ${elsewhere.map((p) => p.mapName).join(', ')}` : ''].filter(Boolean).join(' · ');
    const el = this.open('travel', `
      <div class="map${rules.map_image ? '' : ' plain'}"${rules.map_image ? ` style="background-image:url(${SPRITE_BASE}${rules.map_image})"` : ''}>
        ${rules.fog_image ? '<canvas class="fog" width="480" height="270"></canvas>' : ''}
        ${this.notizPins(city, false)}${here}${personPins}
        ${unpinned ? `<div class="unpinned">${unpinned}</div>` : ''}
      </div>
      <div class="modes hidden"></div>
      <div class="mapbar">
        <div class="info">${face}<h3>Wo ist ${name}?</h3><span class="muted">${esc(summary)}</span></div>
        <button data-act="unpin">Markierung löschen</button>
        <button data-act="stay"><span class="key">Esc</span> Zurück zum Notizbuch</button>
      </div>`, 'citymap personmap');
    this.personMap = npcId;
    el.querySelector('[data-act=stay]').onclick = () => this.openNotebook('personen');
    el.querySelector('[data-act=unpin]').onclick = () => { this.personPin = null; this.openNotebook('personen'); };
    const fog = el.querySelector('canvas.fog');
    if (fog) this.drawFog(fog, `${SPRITE_BASE}${rules.fog_image}`, [...(sameCity ? [s.map] : []), ...marked.map((g) => g.district)].map((m) => pins[m]).filter(Boolean));
  }

  /**
   * Auftragstagebuch → „Auf der Karte“: Stadtkarte mit dem Ziel des nächsten Schritts (Ziel-Fähnchen, Route vom
   * Standort, wenn es in derselben Stadt liegt). Nur ansehen, kein Reisen; „Verfolgen“ macht den Auftrag zum Wegweiser.
   */
  openQuestMap(id) {
    const s = this.state;
    const t = questTarget(s, id);
    const q = s.quest(id);
    if (!t?.map || !s.content.maps?.[t.map] || !q) return;
    this.nextOpenSound = this.modal === 'travel' ? null : uiSound('personmap');
    if (this.modal === 'notebook') this.sfx(uiSound('notebook', 'wegweiser'));
    this.markMode = false;
    this.notizEdit = null;
    const all = s.content.travelRules;
    const ownCity = cityOf(s, s.map);
    const city = cityOf(s, t.map);
    const cityRules = all.cities?.[city];
    const rules = cityRules ? { ...cityRules, pins: cityRules.pins ?? {}, map_image: tagesKarte(s, city, cityRules) } : all;
    const pins = rules.pins ?? {};
    this.travelDests = [];
    this.travelPick = null;
    this.travelFrom = s.map;
    this.travelPins = pins;
    const district = t.district ?? t.map;
    const sameCity = city === ownCity && pins[s.map];
    const here = sameCity ? this.mapPin(pins, s.map, 'here', `<span class="youmark" style="background-image:url(${TRAVEL_MARKER_URL})"></span><span class="tag">Du bist hier</span>`, 'disabled') : '';
    const goalName = esc(this.goalText(t));
    const goalPin = pins[district] && district !== s.map
      ? this.mapPin(pins, district, `goal${t.locked ? ' locked' : ''}`, `${questUi('qpin', QUEST_PINS.amber)}<span class="goaltag">Ziel</span><span class="tag">${esc(s.content.maps[district]?.name ?? t.mapName ?? '')}</span>`, 'disabled')
      : '';
    const unpinned = !pins[district] ? `<div class="unpinned"><button disabled>${questUi('qpin', QUEST_PINS.amber)} ${goalName}</button></div>` : '';
    const isT = s.tracked === id;
    const cityName = all.cities?.[city]?.title ?? rules.title ?? 'Stadtkarte';
    const el = this.open('travel', `
      <div class="map${rules.map_image ? '' : ' plain'}"${rules.map_image ? ` style="background-image:url(${SPRITE_BASE}${rules.map_image})"` : ''}>
        ${rules.fog_image ? '<canvas class="fog" width="480" height="270"></canvas>' : ''}
        ${here}${goalPin}${unpinned}
      </div>
      <div class="modes hidden"></div>
      <div class="mapbar">
        <div class="info"><h3>${esc(q.title)}</h3><span class="muted"><span>${esc(t.step ?? '')}</span> · <span>Ziel:</span> <span>${goalName}</span>${city !== ownCity ? ` · <span>${esc(cityName)}</span>` : ''}</span></div>
        <button data-act="qtrack" ${isT ? 'disabled' : ''}>${isT ? '<span>Wird verfolgt</span>' : '<span>Verfolgen</span> <span class="key">E</span>'}</button>
        <button data-act="stay"><span class="key">Esc</span> Zurück zum Notizbuch</button>
      </div>`, 'citymap personmap questmap');
    this.personMap = null;
    this.questMapId = id;
    el.querySelector('[data-act=stay]').onclick = () => this.openNotebook('quests');
    el.querySelector('[data-act=qtrack]').onclick = () => this.questMapTrack();
    if (sameCity && goalPin) this.drawRoute(el.querySelector('.map'), pins[s.map], pins[district]);
    const fog = el.querySelector('canvas.fog');
    if (fog) this.drawFog(fog, `${SPRITE_BASE}${rules.fog_image}`, [...(sameCity ? [s.map] : []), ...(pins[district] ? [district] : [])].map((m) => pins[m]).filter(Boolean));
  }

  /** Auf der Auftragskarte: diesen Auftrag verfolgen (Wegweiser, Pfeil, HUD). */
  questMapTrack() {
    const id = this.questMapId;
    if (!id || this.state.tracked === id) return;
    this.state.track(id);
    this.sfx(uiSound('notebook', 'wegweiser'));
    this.openQuestMap(id);
  }

  /** Paket I: gestrichelte Route vom Standort zum Ziel (I_reise_routen.png), am Ziel ein Fähnchen. */
  drawRoute(map, from, to) {
    map?.querySelector('.route')?.remove();
    if (!map || !from || !to) return;
    const [x0, y0] = from;
    const [x1, y1] = to;
    const len = Math.hypot(x1 - x0, y1 - y0);
    const angle = Math.atan2(y1 - y0, x1 - x0);
    const n = Math.max(1, Math.floor(len / 9));
    const dots = Array.from({ length: n }, (_, i) => {
      const t = (i + 0.5) / n;
      return `<span class="seg" style="left:${(x0 + (x1 - x0) * t) / 8}em;top:${(y0 + (y1 - y0) * t) / 8}em;transform:translate(-50%,-50%) rotate(${angle}rad) scale(1.6)"></span>`;
    }).join('');
    map.insertAdjacentHTML('beforeend', `<div class="route">${dots}<span class="flag" style="left:${x1 / 8}em;top:${y1 / 8}em"></span></div>`);
  }

  /** Nebel über der Stadtkarte; um bekannte Orte herum lichtet er sich. */
  drawFog(canvas, url, spots) {
    const img = new Image();
    img.onload = () => {
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0);
      ctx.globalCompositeOperation = 'destination-out';
      for (const [x, y] of spots) {
        const g = ctx.createRadialGradient(x, y, 18, x, y, 54);
        g.addColorStop(0, 'rgba(0,0,0,1)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - 54, y - 54, 108, 108);
      }
    };
    img.src = url;
  }

  travelInfo(d) {
    const info = this.layer.querySelector('.citymap .info');
    if (info) info.innerHTML = `${PLACE_PICTURES[d.map] ? `<img class="placepic" src="${PLACE_PICTURES[d.map]}" alt="">` : ''}<h3>${esc(d.name)}</h3><span class="muted">${esc(d.desc)}</span>`;
  }

  /** Ziel gewählt: jetzt die Reiseart. */
  travel(i) {
    const d = this.travelDests?.[i];
    if (!d) return;
    const s = this.state;
    const rules = s.content.travelRules;
    if (d.direct) { // Zugfahrt zwischen den Städten: keine Reiseart, direkt hin
      this.sfx(worldSound('travel', { direct: true, to: d.map }));
      if (d.dialogue) { this.close(); this.openDialogue({ name: d.name, role: 'Abreise', dialogue: d.dialogue }); return; } // Kapitelübergang: Bahnsteig, Fahrt, Einfahrt
      const sc = this.actScene();
      const by = this.actor;
      this.close();
      sc.travelTo(d.map, d.spawn, by);
      return;
    }
    this.travelPick = d;
    this.travelInfo(d);
    const el = this.layer.querySelector('.citymap');
    el.querySelectorAll('.pin[data-i]').forEach((p) => p.classList.toggle('sel', Number(p.dataset.i) === i));
    this.drawRoute(el.querySelector('.map'), this.travelPins?.[this.travelFrom], this.travelPins?.[d.map]);
    const safe = rules.modes.sicher;
    const fast = rules.modes.schnell;
    const hurry = canHurry(s);
    const modes = el.querySelector('.modes');
    modes.classList.remove('hidden');
    modes.innerHTML = `
      <button class="mode safe" data-mode="sicher">${modeIcon('sicher')}<b><span class="key">1</span> ${esc(safe.name)}</b>
        <span class="muted">${esc(safe.desc)}</span><span class="gain">+${Math.round(s.maxHp * safe.heal_pct)} Leben · +${safe.nerves} Nerven · Journal</span></button>
      <button class="mode fast" data-mode="schnell" ${hurry ? '' : 'disabled'}>${modeIcon('schnell')}<b><span class="key">2</span> ${esc(fast.name)}</b>
        <span class="muted">${esc(fast.desc)}</span><span class="cost">${hurry ? `−${hurryCost(s)} Nerven · Monster · Beute` : s.isOverloaded() ? `Zu schwer beladen (${s.carryText()})` : `Zu wenig Nerven (mind. ${hurryCost(s)})`}</span></button>`;
    const fee = s.sektenReiseAufschlag?.(this.travelFrom) ?? 0; // BQ: gesperrte Fähre/Bahn
    if (fee) modes.insertAdjacentHTML('beforeend', `<p class="muted skfee">Die Überfahrt ist gestört: ${fee} Schilling Aufschlag, bis jemand die Sperre löst.</p>`);
    modes.querySelectorAll('[data-mode]').forEach((b) => {
      b.onclick = () => this.travelMode(b.dataset.mode);
      b.onmouseenter = () => el.querySelector('.route')?.classList.toggle('schnell', b.dataset.mode === 'schnell');
    });
    el.querySelector('[data-act=stay] .key').nextSibling.textContent = ' Anderes Ziel';
  }

  travelMode(mode) {
    const d = this.travelPick;
    if (!d) return;
    const s = this.state;
    const fee = s.sektenReiseAufschlag?.(this.travelFrom) ?? 0;
    if (fee) { s.addMoney(-fee); this.toast(`Aufschlag an der Sperre: −${fee} Schilling`, 'warn'); }
    const sc = this.actScene();
    const by = this.actor; // wer die Stadtkarte bedient: der geht ins Pfadviertel (core/Split.js)
    const go = () => sc.travelTo(d.map, d.spawn, by);
    this.sfx(worldSound('travel', { mode, city: cityOf(s, s.map) })); // Y: Kutsche rumpelt, in Wexmoor rudert man die Abkürzung
    if (mode === 'sicher') {
      const r = this.as(() => travelSafe(s));
      // Die Pfadviertel tragen den Artikel im Namen („Das Nietenviertel“).
      const parts = d.map.startsWith('o3_')
        ? [d.name, 'Die Kutsche rumpelt über das Kopfsteinpflaster. Du lehnst dich zurück und schlägst dein Journal auf.']
        : [`Die Kutsche rumpelt über das Kopfsteinpflaster nach ${d.name}. Du lehnst dich zurück und schlägst dein Journal auf.`];
      if (r.hint) parts.push(`${r.hint.quest}: ${r.hint.text}`);
      if (!r.hint) parts.push('Keine offenen Fragen. Du genießt den Blick auf die nebligen Straßen.');
      const gains = [r.healed > 0 ? `+${r.healed} Leben` : '', r.nerves > 0 ? `+${r.nerves} Nerven` : ''].filter(Boolean).join(', ');
      this.showMessage('Unterwegs: Journal lesen', parts.join('\n\n'), { footer: gains || 'Du bist ausgeruht.', onClose: go });
      return;
    }
    if (mode !== 'schnell' || !this.as(() => canHurry(s))) return;
    const ev = this.as(() => travelFast(s));
    if (ev.encounter) {
      this.showMessage(ev.title, ev.text, {
        scene: ev.id,
        footer: 'Ein Kampf steht bevor.',
        onClose: () => sc.startCombat(ev.encounter, (result) => {
          const loot = afterHurryFight(s, ev, result.outcome);
          // Nach der Kampfmeldung: Beute zeigen und weiterreisen
          this.afterClose = () => {
            if (loot.length) this.showMessage('Beute', `Du durchsuchst die Stelle und findest:\n${loot.join('\n')}`, { onClose: go });
            else go();
          };
        }),
      });
      return;
    }
    const lines = [ev.text];
    if (ev.loot?.length) lines.push(`Gefunden:\n${ev.loot.join('\n')}`);
    const footer = [ev.damage ? `−${ev.damage} Leben` : '', ev.lostMoney ? `−${ev.lostMoney} Schilling` : ''].filter(Boolean).join(', ');
    this.showMessage(ev.title, lines.join('\n\n'), { footer, onClose: go, scene: ev.id });
  }

  // --- Eigene Markierungen (core/Kartennotizen.js) -------------------------------------

  /** Markierungen einer Stadt als Knöpfe auf der Karte; auf der Personenkarte nur zum Ansehen. */
  notizPins(city, edit) {
    const list = this.state.kartenNotizen?.(city) ?? [];
    return list.map((n) => {
      const name = KARTEN_SYMBOLE.find((x) => x.id === n.sym)?.name ?? '';
      return `<button class="pin knote" data-note="${n.id}"${edit ? '' : ' disabled'} style="left:${n.x / 8}em;top:${n.y / 8}em" title="${esc(n.text || name)}">`
        + `${symbolSvg(n.sym)}${n.text ? `<span class="tag">${esc(n.text)}</span>` : ''}</button>`;
    }).join('');
  }

  /** Klicks auf Markierungen, den „Markieren“-Knopf und (im Markiermodus) auf die freie Karte. */
  bindNotizen(el) {
    const map = el.querySelector('.map');
    el.querySelectorAll('.knote[data-note]').forEach((b) => {
      b.onclick = (e) => { e.stopPropagation(); if (!this.markMode) this.openNotizEditor(b.dataset.note); };
    });
    const btn = el.querySelector('[data-act=mark]');
    if (btn) btn.onclick = (e) => { e.stopPropagation(); this.toggleMarkMode(); };
    if (!map) return;
    map.addEventListener('click', (e) => {
      if (!this.markMode || this.notizEdit) return;
      const r = map.getBoundingClientRect();
      if (!r.width || !r.height) return;
      this.placeMark(((e.clientX - r.left) / r.width) * 480, ((e.clientY - r.top) / r.height) * 270);
    });
  }

  /** Markiermodus an/aus: Fadenkreuz auf der Karte, Klick/Tippen/Enter/A setzt dort eine Markierung. */
  toggleMarkMode(on = !this.markMode, moving = null) {
    const el = this.layer.querySelector('.citymap');
    if (!el || this.personMap || this.questMapId) return;
    this.markMode = !!on;
    this.markMove = on ? moving : null;
    const map = el.querySelector('.map');
    map?.classList.toggle('marking', this.markMode);
    const btn = el.querySelector('[data-act=mark]');
    if (btn) btn.innerHTML = this.markMode ? '<span class="key">M</span> Markieren beenden' : '<span class="key">M</span> Markierung setzen';
    const info = el.querySelector('.mapbar .info');
    if (this.markMode) {
      this.markInfo ??= info?.innerHTML ?? '';
      if (info) info.innerHTML = `<h3>${moving ? 'Markierung verschieben' : 'Markierung setzen'}</h3><span class="muted mark-hint-keys">Klicke oder tippe auf die Karte. Pfeiltasten oder Stick bewegen das Fadenkreuz, Enter oder A setzt. Esc oder B bricht ab.</span><span class="muted mark-hint-touch">Tippe auf die Karte, wo die Markierung hin soll.</span>`;
      const start = moving ? this.state.kartenNotizen(this.travelCity).find((n) => n.id === moving) : null;
      const here = this.travelPins?.[this.travelFrom];
      this.markCur = start ? [start.x, start.y] : this.markCur ?? (here ? [here[0] + 24, here[1]] : [240, 120]);
      this.moveMarkCursor(0, 0);
      this.sfx?.('ui_hover');
    } else {
      if (info && this.markInfo != null) info.innerHTML = this.markInfo;
      this.markInfo = null;
      el.querySelector('.kn-cursor')?.classList.add('hidden');
    }
  }

  /** Fadenkreuz um dx/dy (Kartenpixel) bewegen, am Rand festhalten. */
  moveMarkCursor(dx, dy) {
    const c = this.markCur ?? [240, 120];
    this.markCur = [Math.max(6, Math.min(474, c[0] + dx)), Math.max(6, Math.min(264, c[1] + dy))];
    const cur = this.layer.querySelector('.citymap .kn-cursor');
    if (!cur) return;
    cur.classList.remove('hidden');
    cur.style.left = `${this.markCur[0] / 8}em`;
    cur.style.top = `${this.markCur[1] / 8}em`;
  }

  placeMarkAtCursor() {
    const [x, y] = this.markCur ?? [240, 120];
    this.placeMark(x, y);
  }

  /** Im Markiermodus gewählter Punkt: neue Markierung öffnen oder die verschobene dort ablegen. */
  placeMark(x, y) {
    if (!this.markMode) return;
    const city = this.travelCity;
    if (this.markMove) {
      const id = this.markMove;
      this.state.aendereKartenNotiz(city, id, { x, y });
      this.openTravel(this.travelFrom);
      return;
    }
    if (this.state.kartenNotizen(city).length >= KARTEN_NOTIZ_MAX) { this.toast?.(`Höchstens ${KARTEN_NOTIZ_MAX} Markierungen je Stadt. Lösche zuerst eine alte.`, 'warn'); return; }
    this.markCur = [x, y];
    this.openNotizEditor(null, Math.round(x), Math.round(y));
  }

  /** Fenster zum Bearbeiten: Symbol wählen, kurze Notiz, Speichern / Verschieben / Löschen / Abbrechen. */
  openNotizEditor(id, x, y) {
    const el = this.layer.querySelector('.citymap');
    if (!el || this.personMap || this.questMapId) return;
    const old = id ? this.state.kartenNotizen(this.travelCity).find((n) => n.id === id) : null;
    if (id && !old) return;
    this.notizEdit = old ? { id, sym: old.sym, text: old.text } : { id: null, x, y, sym: this.lastNotizSym ?? 'stern', text: '' };
    el.querySelector('.kn-edit')?.remove();
    el.querySelector('.map')?.classList.remove('marking');
    el.querySelector('.kn-cursor')?.classList.toggle('hidden', !!id);
    const syms = KARTEN_SYMBOLE.map((sy, i) => `<button class="kn-sym${sy.id === this.notizEdit.sym ? ' sel' : ''}" data-sym="${sy.id}" title="${esc(sy.name)}">${symbolSvg(sy.id)}<span class="key">${i + 1}</span><span class="kn-name">${esc(sy.name)}</span></button>`).join('');
    el.insertAdjacentHTML('beforeend', `
      <div class="kn-edit pad-scope" role="dialog">
        <h3>${old ? 'Markierung bearbeiten' : 'Neue Markierung'}</h3>
        <div class="kn-syms">${syms}</div>
        <input type="search" class="kn-input" maxlength="${KARTEN_NOTIZ_LAENGE}" placeholder="Kurze Notiz (freiwillig)" autocomplete="off" spellcheck="false">
        <button class="pad-only kn-tippen" data-kn="tippen">Notiz schreiben</button>
        <div class="kn-acts">
          <button data-kn="ok"><span class="key">Enter</span> Speichern</button>
          ${old ? '<button data-kn="move">Verschieben</button><button data-kn="del">Löschen</button>' : ''}
          <button data-kn="cancel"><span class="key">Esc</span> Abbrechen</button>
        </div>
      </div>`);
    const box = el.querySelector('.kn-edit');
    const input = box.querySelector('.kn-input');
    input.value = this.notizEdit.text;
    input.addEventListener('input', () => { if (this.notizEdit) this.notizEdit.text = input.value.slice(0, KARTEN_NOTIZ_LAENGE); });
    input.addEventListener('keydown', (e) => {
      e.stopPropagation(); // Tasten gehören dem Textfeld (Phaser fängt sonst W/A/S/D, R, F, Leertaste ab)
      if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); this.saveNotiz(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.closeNotizEditor(); }
    });
    box.querySelectorAll('[data-sym]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); this.pickNotizSym(b.dataset.sym); }; });
    box.querySelector('[data-kn=ok]').onclick = (e) => { e.stopPropagation(); this.saveNotiz(); };
    box.querySelector('[data-kn=cancel]').onclick = (e) => { e.stopPropagation(); this.closeNotizEditor(); };
    box.querySelector('[data-kn=tippen]').onclick = (e) => { e.stopPropagation(); if (this.padDriven) openPadKeyboard(input); else input.focus(); };
    const mv = box.querySelector('[data-kn=move]');
    if (mv) mv.onclick = (e) => { e.stopPropagation(); this.moveNotiz(); };
    const del = box.querySelector('[data-kn=del]');
    if (del) del.onclick = (e) => { e.stopPropagation(); this.deleteNotiz(); };
    box.addEventListener('click', (e) => e.stopPropagation());
    this.padSelEl = null; // Gamepad beginnt im Fenster beim ersten Knopf
    // Maus/Tastatur: gleich ins Textfeld (auf dem Handy nicht, sonst klappt die Bildschirmtastatur über die Symbole)
    if (!this.padDriven && !document.documentElement.classList.contains('touch')) input.focus({ preventScroll: true });
    this.sfx?.('ui_hover');
  }

  pickNotizSym(sym) {
    if (!this.notizEdit || !KARTEN_SYMBOLE.some((x) => x.id === sym)) return;
    this.notizEdit.sym = sym;
    this.layer.querySelectorAll('.kn-edit [data-sym]').forEach((b) => b.classList.toggle('sel', b.dataset.sym === sym));
    this.sfx?.('ui_hover');
  }

  saveNotiz() {
    const ed = this.notizEdit;
    if (!ed) return;
    const input = this.layer.querySelector('.kn-edit .kn-input');
    const text = (input?.value ?? ed.text ?? '').slice(0, KARTEN_NOTIZ_LAENGE);
    const r = ed.id
      ? this.state.aendereKartenNotiz(this.travelCity, ed.id, { sym: ed.sym, text })
      : this.state.setzeKartenNotiz(this.travelCity, { x: ed.x, y: ed.y, sym: ed.sym, text });
    if (!r.ok) { if (r.text) this.toast?.(r.text, 'warn'); return; }
    this.lastNotizSym = ed.sym;
    this.openTravel(this.travelFrom);
  }

  moveNotiz() {
    const id = this.notizEdit?.id;
    if (!id) return;
    this.layer.querySelector('.kn-edit')?.remove();
    this.notizEdit = null;
    this.toggleMarkMode(true, id);
  }

  deleteNotiz() {
    const id = this.notizEdit?.id;
    if (!id) return;
    this.state.loescheKartenNotiz(this.travelCity, id);
    this.openTravel(this.travelFrom);
  }

  closeNotizEditor() {
    this.layer.querySelector('.kn-edit')?.remove();
    const wasNew = this.notizEdit && !this.notizEdit.id;
    this.notizEdit = null;
    this.padSelEl = null;
    if (wasNew && this.markMode) { // neue Markierung abgebrochen: weiter im Markiermodus, Fadenkreuz bleibt stehen
      this.layer.querySelector('.citymap .map')?.classList.add('marking');
      this.moveMarkCursor(0, 0);
    }
  }

  /** Tasten im Bearbeiten-Fenster (wenn das Textfeld nicht den Fokus hat). */
  notizKey(k) {
    const num = /^[1-9]$/.test(k) ? Number(k) - 1 : -1;
    if (k === 'escape') this.closeNotizEditor();
    else if (k === 'enter' || k === 'e') this.saveNotiz();
    else if (num >= 0 && KARTEN_SYMBOLE[num]) this.pickNotizSym(KARTEN_SYMBOLE[num].id);
    else if (k === 'delete' && this.notizEdit?.id) this.deleteNotiz();
    else if (k === 'n' || k === 't') this.layer.querySelector('.kn-edit .kn-input')?.focus();
    else return false;
    return true;
  }

  /** Tasten im Markiermodus (Pfeile laufen schon vorher, auch gehalten). */
  markKey(k) {
    const step = { w: [0, -8], s: [0, 8], a: [-8, 0], d: [8, 0] }[k];
    if (step) this.moveMarkCursor(...step);
    else if (k === 'enter' || k === 'e' || k === ' ') this.placeMarkAtCursor();
    else if (k === 'escape' || k === 'm') this.toggleMarkMode(false);
    else return false;
    return true;
  }
}
