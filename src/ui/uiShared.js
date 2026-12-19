// Gemeinsame Hilfen der HTML-Oberfläche (aus Ui.js herausgelöst): Icons, kleine HTML-Bausteine, HUD-Leisten.
import { formStageKeys } from '../core/Pathways.js';
import { GEAR_SLOT_NAMES, GEAR_SET_NAMES } from '../core/Gear.js';
import { vergleichWert } from '../core/Vergleich.js';
import { AOE_DMG_MULT } from '../core/Combat.js';
import { lootList, RARITY_NAMES } from '../core/Loot.js';
import {
  itemIconUrl, itemIcon32Url, pathwayEmblemUrl, COIN_URL, moneyIconUrl, UI_SHEETS, UI_REGIONS, DAMAGE_FONT, STATUS_ICONS, STATUS_ICONS_URL, portraitUrl, portraitFor, portraitBg, AK_FIGURES, SOURCE_ICONS, SPRITE_BASE, sceneUrl, wantedUrl, wantedSingle, QUEST_UI_URL, TURN_PORTRAITS, TURN_PORTRAITS_URL, TURN_PORTRAIT_URLS, headUrl, AUKTION_URL, AUKTION_REGIONS, LONER_UI_URL, LONER_UI, LONER_SEALS, skillIconOf, talentIconOf, PULSE_ICONS, sourceKind, sourceKindUrl, RISK_ICONS, RISK_ICONS_URL, JOURNAL_FRAME, JOURNAL_FRAME_URL, TRAVEL_MODES_URL, TRAVEL_MODE_ICONS, DANGER_URL, DANGER_ICONS, RARITY_SHEET, RARITY_SHEET_URL, RARITY_GEMS, reliktIcon,
} from '../world/assets.js';
import { sourceOf } from '../core/sources.js';
import { galerieMerke } from '../core/Galerie.js';
import { MOOD_LABEL } from '../core/Relations.js';
import { RITUAL_ART, artCss } from '../world/ritualArt.js';
import { GROLL_WIRKUNG as LAUNE_GROLL_WIRKUNG } from '../data/launen.js';

/** Spielstand für Icons, die vom Spieler abhängen (Relikt des Verfalls: Bild nach seiner stärksten Eigenschaft, Codex DP). */
export let iconState = null;
export const setIconState = (s) => { iconState = s; };
// Flächenfertigkeiten (data/flaechenFaehigkeiten.js): Hinweis neben der Beschreibung
export const AOE_NOTE = `✹ Fläche: trifft alle Gegner, dafür ${Math.round((1 - AOE_DMG_MULT) * 100)} % weniger Schaden.`;
export const aoeNote = (sk) => (sk?.aoe ? ` <span class="aoe-note">${AOE_NOTE}</span>` : '');
export const iconId = (id) => (id === 's4mo_relikt' ? reliktIcon(iconState?.pathway?.relikt?.look) : id);
/** 16x16-Icon vor einem Item-Namen. Lädt es nicht, verschwindet es einfach. */
export const itemIcon = (id) => (PULSE_ICONS[id] ? `<span class="item-icon pulse" style="background-image:url(${PULSE_ICONS[id]})"></span>` : `<img class="item-icon" src="${itemIconUrl(iconId(id))}" alt="" width="16" height="16" onerror="this.remove()">`);
/** Größeres Icon (Tränke in 32px, sonst das 16er doppelt). */
export const itemIconBig = (id) => `<img class="item-icon big" src="${itemIcon32Url(iconId(id)) ?? itemIconUrl(iconId(id))}" alt="" width="32" height="32" onerror="this.remove()">`;
/** Vor- und Nachteile eines Artefakts als kleine Liste. */
/** Rate pro Sekunde lesbar (0.12 → „0,12“). */
export const fmtRate = (v) => String(Math.round(v * 100) / 100).replace('.', ',');
/** Korruption eines Stücks: wie oft getroffen, was es gerade kostet. */
export const corruptionHtml = (s, id) => {
  const r = s.corruptionRules();
  const n = s.corrupted?.[id] ?? 1;
  const using = s.corruptedInUse().includes(id);
  return `<span class="arteffects"><span class="curse"><i class="artmark minus"></i>Korrumpiert${n > 1 ? ` (${n}×)` : ''}: ${using ? `kostet gerade ${fmtRate(r.hp_per_sec)} Leben und ${fmtRate(r.nerves_per_sec)} Nerven pro Sekunde` : 'ruht, solange du es nicht trägst'}</span></span>`;
};
export const artifactEffectsHtml = (it) => `<span class="arteffects">${(it.boons ?? []).map((x) => `<span class="boon"><i class="artmark plus"></i>${esc(x.text)}</span>`).join('')}${(it.curses ?? []).map((x) => `<span class="curse"><i class="artmark minus"></i>${esc(x.text)}</span>`).join('')}</span>`;
/**
 * Launische Artefakte (core/Launen.js): Bindung, Wesen, heutige Forderung und Groll eines mitgeführten Artefakts.
 * Jedes Stück Text steht in einem eigenen Knoten, damit die Übersetzung (I18n) Satz für Satz greift.
 */
export const fmtX = (f) => String(Math.round(f * 100) / 100).replace('.', ',');
export const launeHtml = (s, id) => {
  const info = s.launeInfo?.(id);
  if (!info) return '';
  const { stufe, groll, wesen, bisNaechste, faktor, forderung } = info;
  const parts = [`<span class="laune-stufe s${stufe.stufe}">Bindung: ${esc(stufe.name)}</span>`];
  if (bisNaechste) parts.push(`<span class="muted">noch ${bisNaechste.min} Min. bis ${esc(bisNaechste.name)}</span>`);
  if (faktor.boon !== 1) parts.push(faktor.boon > 0 ? `<span class="${faktor.boon > 1 ? 'boon' : 'curse'}">Vorteile ×${fmtX(faktor.boon)}</span>` : '<span class="curse">Vorteile ruhen</span>');
  if (faktor.curse !== 1) parts.push(`<span class="curse">Flüche ×${fmtX(faktor.curse)}</span>`);
  const lines = [parts.join(' · ')];
  if (stufe.stufe >= 1 || forderung.length) lines.push(`<span class="muted">Wesen: ${esc(wesen.name)}</span>${forderung.length ? '' : ` · <span class="muted">${esc(wesen.text)}</span>`}`);
  for (const f of forderung) {
    const label = f.art === 'pfad' ? 'Pfad' : 'Heute';
    lines.push(`<span class="${f.done ? 'boon' : 'curse'}">${label}: ${f.have}/${f.need} ${esc(f.will)}${f.done ? ' ✓' : ''}</span>`);
  }
  if (groll.groll > 0) lines.push(`<span class="curse">Groll: ${esc(groll.name)}</span> · <span class="curse">${esc(LAUNE_GROLL_WIRKUNG[groll.groll])}</span>`);
  return `<span class="laune">${lines.map((l) => `<span class="laune-zeile">${l}</span>`).join('')}</span>`;
};
/**
 * Was ein Angebot taugt, bevor man zahlt (Treffen, Läden, Fasserin): Segen und Flüche von Artefakten
 * und Kleidung, Pfad und Sequenz von Formeln, Angriff von Waffen (core/Auction.js offerInfo).
 */
export const offerHtml = (s, id) => {
  const it = s.item(id);
  const info = s.offerInfo?.(id);
  if (!it || !info) return '';
  const slot = it.kind === 'gear' ? `<span class="muted">${GEAR_SLOT_NAMES[it.slot]}</span>` : '';
  const notes = info.notes.map((t) => `<span class="muted note">${esc(t)}</span>`).join('');
  const effects = info.boons.length || info.curses.length ? artifactEffectsHtml(it) : '';
  const cmp = vergleichHtml(s, id);
  return slot || notes || effects || cmp ? `<span class="offerinfo">${slot}${notes}${effects}${cmp}</span>` : '';
};
/**
 * Ausrüstungsvergleich (core/Vergleich.js): je Wert ein grüner Pfeil nach oben (besser) oder ein roter nach unten
 * (schlechter) gegenüber dem, was der schauende Spieler gerade trägt. Wörter und Zahlen in eigenen Spans (Wörterbuch).
 */
export const vergleichHtml = (s, id) => {
  const v = s.vergleich?.(id);
  if (!v) return '';
  const head = v.gegen ? `<span class="muted">statt</span> <strong>${esc(v.gegen)}</strong>`
    : v.art === 'dazu' ? '<span class="muted">Kommt zu deinen Artefakten dazu</span>' : '<span class="muted">Nichts angelegt</span>';
  const pfeil = (gut) => `<i class="cmppfeil ${gut ? 'hoch' : 'runter'}"></i>`;
  const rows = v.zeilen.map((z) => (z.text
    ? `<span class="cmp ${z.besser ? 'gut' : 'schlecht'}">${pfeil(z.besser)}${z.weg ? '<span>fällt weg:</span> ' : ''}<span>${esc(z.label)}</span></span>`
    : `<span class="cmp ${z.besser ? 'gut' : 'schlecht'}">${pfeil(z.besser)}<span>${esc(z.label)}</span> <b>${vergleichWert(z.key, z.neu)}</b> <span class="muted">(</span><span class="muted">vorher</span> <span class="muted">${vergleichWert(z.key, z.alt)}</span><span class="muted">)</span></span>`)).join('');
  return `<span class="vergleich">${head}${rows || '<span class="cmp muted">gleichwertig</span>'}</span>`;
};
/** Ausrüstung (F_07): Figur mit vier Plätzen; ein Klick auf ein angelegtes Stück legt es ab. Plätze in Pixeln des Bogens. */
export const DOLL_SLOTS = [['hut', 69, 4], ['amulett', 69, 30], ['mantel', 69, 55], ['waffe', 73, 82]];
export const paperDoll = (s) => {
  const k = 1 / 8;
  const slots = DOLL_SLOTS.map(([slot, x, y]) => {
    const id = slot === 'waffe' ? s.weapon : s.gear?.[slot];
    const it = id && s.itemCount(id) ? s.item(id) : null;
    const tip = it ? `${it.name}${(it.boons ?? []).map((b) => ` · ${b.text}`).join('')}${it.atk ? ` · Angriff ${it.atk}` : ''}` : `${GEAR_SLOT_NAMES[slot]}: leer`;
    const inner = it ? `<img src="${itemIcon32Url(id) ?? itemIconUrl(id)}" alt="">` : '';
    const attr = it && slot !== 'waffe' ? ` data-takeoff="${slot}"` : it && s.isCorrupted(id) ? ` data-unequip="${id}"` : '';
    return `<button class="dollslot${it ? ' filled' : ''}${it && s.isCorrupted(id) ? ' tainted' : ''}"${attr} title="${esc(tip)}" style="left:${x * k}em;top:${y * k}em;width:${20 * k}em;height:${20 * k}em">${inner}</button>`;
  }).join('');
  const worn = [...DOLL_SLOTS.map(([slot]) => slot).filter((x) => x !== 'waffe').map((slot) => s.gear?.[slot]).filter((id) => id && s.itemCount(id))];
  const list = worn.length ? worn.map((id) => `<li>${itemIcon(id)}<strong>${esc(s.item(id).name)}</strong>${artifactEffectsHtml(s.item(id))}</li>`).join('') : '<li class="muted">Noch nichts angelegt. Hüte, Mäntel und Amulette wirken nur, solange du sie trägst.</li>';
  return `<div class="paperdoll"><div class="doll">${uiSprite('equip', 'doll', k)}${slots}</div><ul class="worn">${list}</ul></div>`;
};
/** Seb: Ausrüstungs-Sets (Kampf/Tragen) unter der Figur: anlegen, speichern, Taste zum Wechseln. */
export const gearSetsHtml = (s) => {
  const sets = s.gearSetList();
  const keys = s.acting === 2 ? '<span class="key">Ziffernblock +</span> / <span class="key" data-pad="Select" data-pp="2">Select</span>' : '<span class="key">R</span>';
  const rows = GEAR_SET_NAMES.map((name, i) => {
    const set = sets[i];
    const parts = set ? ['weapon', 'hut', 'mantel', 'amulett'].map((k) => set[k]).filter(Boolean) : [];
    const icons = parts.length ? parts.map((id) => `<span class="gs-part${s.itemCount(id) ? '' : ' missing'}" title="${esc(s.item(id)?.name ?? id)}${s.itemCount(id) ? '' : ' (nicht dabei)'}">${itemIcon(id)}</span>`).join('') : `<span class="muted">${set ? 'nichts angelegt' : 'leer'}</span>`;
    const worn = s.gearSetWorn(i);
    return `<li class="gearset${worn ? ' worn' : ''}"><strong>${esc(name)}</strong>${worn ? ' <span class="badge likely">angelegt</span>' : ''}<span class="gs-parts">${icons}</span>
      <span class="gs-btns">${set && !worn ? `<button class="small" data-gearset-apply="${i}">Anlegen</button>` : ''}<button class="small" data-gearset-save="${i}" title="Merkt sich Waffe, Hut, Mantel und Amulett, die du gerade trägst">Speichern</button></span></li>`;
  }).join('');
  return `<div class="gearsets"><div class="gs-head"><strong>Ausrüstungs-Sets</strong> <span class="muted no-touch">Wechseln mit ${keys}</span></div><ul>${rows}</ul></div>`;
};
export const emblem = (pid, size = 16) => `<img class="emblem" src="${pathwayEmblemUrl(pid, size)}" alt="" width="${size}" height="${size}" onerror="this.remove()">`;
/** 16x16-Zelle aus einem Icon-Atlas (Fähigkeiten: 7 Spalten, Zustände: 12 Spalten). */
export const atlasIcon = (url, index, cols, title = '') => (index === undefined ? ''
  : `<span class="atlas-icon" title="${title}" style="background-image:url(${url});background-position:-${(index % cols) * 16}px -${Math.floor(index / cols) * 16}px"></span>`);
/** Ausschnitt aus dem Auktions-Atlas (Paket T, 128x64), k = em pro Pixel. */
export const auktionIcon = (name, cls = '', k = 1 / 8) => {
  const r = AUKTION_REGIONS[name];
  if (!r) return '';
  const [x, y, w, h] = r;
  return `<span class="auk ${cls}" style="width:${w * k}em;height:${h * k}em;background-image:url(${AUKTION_URL});background-size:${128 * k}em ${64 * k}em;background-position:-${x * k}em -${y * k}em"></span>`;
};
/** Ausschnitt [x, y, w, h] aus einem Atlas der Größe sw x sh, k = em pro Pixel. */
export const regionIcon = (url, [x, y, w, h], sw, sh, cls = '', k = 1 / 8, title = '') => `<span class="auk ${cls}" title="${title}" style="width:${w * k}em;height:${h * k}em;background-image:url(${url});background-size:${sw * k}em ${sh * k}em;background-position:-${x * k}em -${y * k}em"></span>`;
/** Codex DN/DO/DQ: ein Frame eines Ritualblatts als Symbol (Zustandsname wie 'aktiv' oder Index). */
export const artIcon = (key, frame = 0, k = 1 / 8, cls = '', title = '') => {
  const a = artCss(key, frame);
  return a ? regionIcon(a[0], a[1], a[2], a[3], `art ${cls}`, k, title) : '';
};
/**
 * Codex DN/DO/DQ: Animation eines Ritualblatts als CSS-Streifen (nur zusammenhängende Frames einer Reihe, sonst Standbild).
 * Einmalige Animationen bleiben auf dem letzten Frame stehen.
 */
export const artAnim = (key, anim = 'play', k = 1 / 8, cls = '') => {
  const e = RITUAL_ART[key];
  const a = e?.anims?.[anim] ?? Object.values(e?.anims ?? {})[0];
  if (!a) return '';
  const [frames, fps, repeat] = a;
  const cols = Math.max(1, Math.round(e.sw / e.w));
  const f0 = frames[0];
  const n = frames.length;
  if (n < 2 || frames.some((f, i) => f !== f0 + i) || Math.floor(f0 / cols) !== Math.floor((f0 + n - 1) / cols)) return artIcon(key, f0, k, cls);
  const x0 = (f0 % cols) * e.w * k;
  const y0 = Math.floor(f0 / cols) * e.h * k;
  const loop = repeat === -1;
  const x1 = x0 + (loop ? n : n - 1) * e.w * k;
  return `<span class="auk art art-anim ${cls}" style="width:${e.w * k}em;height:${e.h * k}em;background-image:url(./sprites/${e.file});background-size:${e.sw * k}em ${e.sh * k}em;background-position:-${x0}em -${y0}em;--art-x0:-${x0}em;--art-x1:-${x1}em;animation:art-strip ${(n / (fps || 8)).toFixed(2)}s steps(${loop ? n : n - 1}${loop ? '' : ', jump-none'}) ${loop ? 'infinite' : '1 forwards'}"></span>`;
};

/** Codex DQ: Name auf einer Moortafel (Seq-6-Probe des Moors); ohne Bild nur der Name. */
export const moorTafel = (name, state = 'normal') => {
  const a = artCss('probe_moor_tafel', state);
  if (!a) return esc(name);
  const [url, [x], sw, sh] = a;
  const k = 1 / 4;
  return `<span class="moortafel" style="background-image:url(${url});background-size:${sw * k}em ${sh * k}em;background-position:-${x * k}em 0">${esc(name)}</span>`;
};

/** Paket S: Beziehung zu einem Einzelgänger (Abzeichen, Pfadsiegel, Leiste von Feind bis Freund, Sequenz-Punkte). */
export const lonerBar = (s, id) => {
  const l = s.loner?.(id);
  if (!l) return '';
  const r = s.lonerRules();
  const v = s.bond(id);
  const st = s.bondStatus(id);
  const badge = st === 'freund' ? 'ally' : st === 'feind' ? 'enemy' : v >= 2 ? 'friend' : v <= -1 ? 'wary' : 'neutral';
  const label = { ally: 'Verbündet', enemy: 'Feind', friend: 'Freundlich', wary: 'Misstrauisch', neutral: 'Neutral' }[badge];
  const k = 1 / 6;
  const pos = (v - r.foe_at) / (r.friend_at - r.foe_at); // 0 = Feind, 1 = Freund
  const fill = v < 0 ? `<span class="lfill neg" style="left:${pos * 64 * k}em;width:${(0.5 - pos) * 64 * k}em">${regionIcon(LONER_UI_URL, LONER_UI.enemy_fill, 128, 96, '', k)}</span>`
    : v > 0 ? `<span class="lfill pos" style="left:${32 * k}em;width:${(pos - 0.5) * 64 * k}em">${regionIcon(LONER_UI_URL, LONER_UI.friend_fill, 128, 96, '', k)}</span>` : '';
  const seal = LONER_SEALS[l.pathway] ? regionIcon(LONER_UI_URL, [...LONER_SEALS[l.pathway], 8, 8], 128, 96, 'seal', k, l.pathway) : '';
  const pips = Array.from({ length: 4 }, (_, i) => regionIcon(LONER_UI_URL, i < Math.max(0, 9 - l.seq) - 1 ? LONER_UI.pip_filled : LONER_UI.pip_empty, 128, 96, 'pip', k)).join('');
  return `<div class="lonerbar" title="${label} (${v > 0 ? '+' : ''}${v})">${regionIcon(LONER_UI_URL, LONER_UI[badge], 128, 96, 'badge', k, label)}${seal}
    <span class="lbar">${fill}${regionIcon(LONER_UI_URL, LONER_UI.bar, 128, 96, 'frame', k)}<span class="needle" style="left:${(pos * 64 - 2) * k}em">${regionIcon(LONER_UI_URL, LONER_UI.needle, 128, 96, '', k)}</span></span>
    <span class="pips" title="Sequenz ${l.seq}">${pips}</span><span class="lstate">${label}</span></div>`;
};
/** Stimmung eines Einzelgängers ohne eigene Knoten-Stimmung: freundlich als Freund, feindselig als Feind oder bei Misstrauen. */
export const lonerMood = (s, id) => {
  if (!s.loner?.(id)) return undefined;
  const st = s.bondStatus(id);
  return st === 'freund' ? 'friendly' : st === 'feind' || s.bond(id) < 0 ? 'hostile' : s.bond(id) >= 2 ? 'friendly' : undefined;
};
/** Beziehung: Gesicht je Stimmung, wenn der Knoten keine eigene hat (freundlich lächelt, feindselig misstraut bzw. zürnt). */
export const relationMood = (s, id) => {
  if (!s.content.npcs?.[id] || s.loner?.(id)) return undefined;
  const m = s.mood(id);
  return m === 'freundlich' ? 'smile' : m === 'feindselig' ? (AK_FIGURES.has(id) ? 'angry' : 'suspicious') : undefined;
};
/** Beziehung: Abzeichen (freundlich, neutral, feindselig) mit Wert neben dem Namen; Einzelgänger haben ihre eigene Leiste. */
export const relationBadge = (s, id, withLabel = true) => {
  if (!s.content.npcs?.[id] || s.loner?.(id)) return '';
  const m = s.mood(id);
  const v = s.relation(id);
  const icon = { freundlich: 'friend', neutral: 'neutral', feindselig: 'wary' }[m];
  const title = `${MOOD_LABEL[m]} (${v > 0 ? '+' : ''}${v})`;
  return `<span class="relbadge ${m}" title="${title}">${regionIcon(LONER_UI_URL, LONER_UI[icon], 128, 96, 'badge', 1 / 8, title)}${withLabel ? `<span class="rellabel">${MOOD_LABEL[m]}</span>` : ''}</span>`;
};
/** Zug-Portrait (16x16, Paket F) neben den Namen im Kampf. */
export const turnFace = (id) => {
  if (id === 'holt_training') id = 'sparring'; // Pflicht-Training: Holts Gesicht, ohne eigene Bestiariumsseite
  if (TURN_PORTRAITS[id] === undefined) return '';
  const [url, cols] = TURN_PORTRAIT_URLS[id] ?? [TURN_PORTRAITS_URL, 19];
  return `<span class="turnface" style="background-image:url(${url});background-size:${cols * 2}em 2em;background-position:-${TURN_PORTRAITS[id] * 2}em 0"></span>`;
};
export const BASE_SKILL_IDS = ['double', 'blind', 'ward'];
/** Icon-Größe der Kampf-Kacheln in em (1em = 8 Spielpixel). */
export const TILE_ICON_EM = 1.75;
export const skillIcon = (id) => { const ic = skillIconOf(id); return ic ? atlasIcon(ic[0], ic[1], ic[2] ?? 7) : ''; };
/** Icon einer Welt-Fähigkeit (BZ: ui/talent_icons.png), sonst das Sonnenzeichen. */
export const talentIcon = (id) => { const ic = talentIconOf(id); return ic ? atlasIcon(ic[0], ic[1], ic[2]) : '☉ '; };
/** Welt-Fähigkeit in der Schnellleiste: 16er-Zelle auf 1.75em, sonst das Sonnenzeichen. */
/** Merker in skillHidden (je Spieler, im Spielstand): Pfadgestalt nicht in der Schnellleiste. */
export const FORM_BAR_ID = 'hg_form_bar';
/** Merker in skillHidden: Welt-Fähigkeit nicht in der Schnellleiste (Seb 2026-11-27), Tasten rücken nach. */
export const barHideId = (id) => `bar:${id}`;
/** Gestalt-Knopf (Seb 2026-11-27): Zugportrait der Kreaturform des eigenen Pfades (ui/hg_zug_<pfad>.png). */
export const formFaceIcon = (pid, k, cls = '', seq = 4) => { const id = formStageKeys(pid, seq, 'face').find((x) => UI_REGIONS[x]); return id ? uiSprite(id, 'face', k, cls) : ''; }; // Seq 3/2: gewachsene Gestalt
export const talentIconHud = (id) => {
  const ic = talentIconOf(id);
  if (!ic) return '<span class="ticon sun">☉</span>';
  const [url, index, cols] = ic;
  const k = TILE_ICON_EM;
  return `<span class="atlas-icon big ticon" style="background-image:url(${url});background-size:${cols * k}em auto;background-position:-${(index % cols) * k}em -${Math.floor(index / cols) * k}em"></span>`;
};
/** Großes Fähigkeits-Icon fürs Kampfmenü: 16er-Zelle auf 1.75em (skaliert mit der Oberfläche, nicht in festen Pixeln). */
export const skillIconBig = (id) => {
  const ic = skillIconOf(id);
  // Grundfertigkeiten ohne eigenes Bild leihen sich die Menüsymbole
  if (!ic) return uiSprite('bmenu', id === 'double' ? 'attack' : BASE_SKILL_IDS.includes(id) ? 'skill' : 'defend', TILE_ICON_EM / 16, 'cbicon big');
  const [url, index, cols = 7] = ic;
  const k = TILE_ICON_EM;
  return `<span class="atlas-icon big" style="background-image:url(${url});background-size:${cols * k}em auto;background-position:-${(index % cols) * k}em -${Math.floor(index / cols) * k}em"></span>`;
};
/** Artefakt-Slots (20x20 aus ui/N_artefakt_ui.png), mitgeführte mit Icon in der Öffnung. */
export const artifactSlots = (ids, max, overloaded) => Array.from({ length: Math.max(max, ids.length) }, (_, i) => {
  const id = ids[i];
  const kind = !id ? 'empty' : overloaded ? 'overloaded' : 'equipped';
  return `<span class="artslot ${kind}">${id ? `<img src="${itemIconUrl(iconId(id))}" alt="" width="12" height="12">` : ''}</span>`;
}).join('');
export const statusIcon = (id, title) => atlasIcon(STATUS_ICONS_URL, STATUS_ICONS[id], 12, title);
/** Portrait (ein 64x64-Bild aus dem Ausdrucksblatt, Raster siehe PORTRAIT_RASTER) für den Dialog. */
export const portrait = (id, mood) => {
  const p = portraitFor(id, mood);
  return p ? `<div class="portrait" style="${portraitBg(p)}"></div>` : '';
};
/** Zwischensequenzbild (240x135) über einem Text. */
/** Steckbrief (Paket L): 64x80, Spalte 0 gesucht, Spalte 1 gefasst. */
export const wantedImg = (id, caught) => (id ? `<div class="wanted ${caught ? 'caught' : ''}${wantedSingle(id) ? ' single' : ''}" style="background-image:url('${wantedUrl(id)}')"></div>` : '');
export const sceneImg = (id) => { const url = id && sceneUrl(id); if (url) galerieMerke('bilder', id); return url ? `<img class="scene" src="${url}" alt="" onerror="this.remove()">` : ''; }; // Galerie: gezeigte Bilder merken
/** Paket AE: Die Karte zu Kapitel 1 hat unten ein leeres Band für den Kapitelnamen. */
export const CHAPTER_CAPTIONS = { kapitel1_karte: ['Kapitel 1', 'Kettlegate'] };
export const sceneHtml = (id) => (CHAPTER_CAPTIONS[id] ? `<div class="chaptercard">${sceneImg(id)}<div class="cap"><small>${CHAPTER_CAPTIONS[id][0]}</small>${CHAPTER_CAPTIONS[id][1]}</div></div>` : sceneImg(id));
/** Ausschnitt aus ui/E_04_quest_ui.png (Banner, Nadeln). */
export const questUi = (cls, [x, y], k = 1 / 8) => `<span class="${cls}" style="background-image:url(${QUEST_UI_URL});background-size:${160 * k}em ${176 * k}em;background-position:-${x * k}em -${y * k}em"></span>`;
/** Kleines Quellenbild im Notizbuch: Gesicht der erzählenden Person, sonst ein Symbol. */
export const SOURCE_LABEL = { observation: 'Eigene Beobachtung', vision: 'Geistsicht', police: 'Polizeibericht', archive: 'Akte', note: 'Gelesen', object: 'Spur am Ort', npc: 'Aussage' };
/** Paket H: Bild im Journal-Rahmen (Foto 32x36 mit Kopf, Dokument 32x32 mit Quellensymbol). k = em pro Pixel. */
export const K = 1 / 12;
export const framed = (frame, img, [ax, ay], size, title, cls = '') => {
  const [fx, fy, fw, fh] = JOURNAL_FRAME[frame];
  return `<span class="srcface framed ${cls}" title="${title}" style="width:${fw * K}em;height:${fh * K}em;background-image:url(${JOURNAL_FRAME_URL}),url(${img});`
    + `background-size:${128 * K}em ${64 * K}em,${size * K}em ${size * K}em;background-position:-${fx * K}em -${fy * K}em,${ax * K}em ${ay * K}em"></span>`;
};
/** Kopf einer Figur im Foto-Rahmen (zweifelhaft: zerrissenes Foto); ohne Mini-Kopf das Portrait. */
export const headFace = (id, title = '', unreliable = false) => {
  const head = headUrl(id);
  if (head) return framed(unreliable ? 'photo_unreliable' : 'photo', head, [4, 6], 24, title, 'head');
  const p = portraitFor(id, 'neutral');
  return p ? `<span class="srcface face" title="${title}" style="${portraitBg(p)}"></span>` : '<span class="srcface"></span>';
};
/** Marker aus dem Journal-Rahmen (16x16). */
export const journalMark = (id, title) => {
  const [x, y] = JOURNAL_FRAME[id];
  return `<span class="jmark" title="${title}" style="background-image:url(${JOURNAL_FRAME_URL});background-position:-${x / 8}em -${y / 8}em"></span>`;
};
/** Risiko-Symbol (ui/H_06_risiko_icons.png). */
export const riskIcon = (id, title = '') => {
  const [x, y, n] = RISK_ICONS[id];
  const k = n === 8 ? 1 / 5 : 1 / 8; // die kleinen Punkte größer zeigen
  return `<span class="riskicon" title="${title}" style="width:${n * k}em;height:${n * k}em;background-image:url(${RISK_ICONS_URL});`
    + `background-size:${80 * k}em ${24 * k}em;background-position:-${x * k}em -${y * k}em"></span>`;
};
/** Paket I: Symbol der Reiseart (32x32). */
export const modeIcon = (id) => `<span class="modeicon" style="background-image:url(${TRAVEL_MODES_URL});background-position:-${TRAVEL_MODE_ICONS[id] * 4}em 0"></span>`;
export const RISK_TITLES = { risk_low: 'Wenig Risiko', risk_medium: 'Riskant', risk_high: 'Gefährlich' };
export const sourceFace = (content, clue, unreliable = false) => {
  const src = sourceOf(content, clue);
  const title = esc(`${clue.source} (${SOURCE_LABEL[src.type]})`);
  if (src.type === 'npc') return headFace(src.npc, title, unreliable);
  if (src.type === 'observation') return headFace('player', title, unreliable);
  if (src.type === 'vision') return headFace('spirit', title, unreliable);
  const kind = sourceKind(src.type, clue.source);
  if (kind) return framed('document', sourceKindUrl(kind), [4, 4], 24, title, 'doc');
  const [url, cell, cols] = SOURCE_ICONS[src.type] ?? SOURCE_ICONS.object;
  return `<span class="srcface icon" title="${title}" style="background-image:url(${url});background-size:${cols * 100}% 100%;background-position:${(cell / (cols - 1)) * 100}% 0"></span>`;
};
/** Paket G: Gefahrenstufe (1 bis 5) und Edelstein der Seltenheit. */
export const dangerIcon = (n) => {
  const [x, y] = DANGER_ICONS[Math.min(5, Math.max(1, n)) - 1];
  return `<span class="dangericon" style="background-image:url(${DANGER_URL});background-position:-${x / 8}em -${y / 8}em"></span>`;
};
export const rarityGem = (r) => {
  const [x, y] = RARITY_GEMS[RARITY_SHEET[r]] ?? [];
  return x === undefined ? '' : `<span class="raritygem" style="background-image:url(${RARITY_SHEET_URL});background-position:-${x / 8}em -${y / 8}em"></span>`;
};
export const coin = '<img class="coin" src="' + COIN_URL + '" alt="" width="16" height="16" onerror="this.remove()">';
/** Ausschnitt aus einem UI-Bogen (UI_SHEETS/UI_REGIONS), k = em pro Pixel. */
export const uiSprite = (sheet, region, k = 1 / 8, cls = '', title = '') => {
  const r = UI_REGIONS[sheet]?.[region];
  if (!r) return '';
  const [path, w, h] = UI_SHEETS[sheet];
  return regionIcon(SPRITE_BASE + path, r, w, h, `ui-${sheet} ${cls}`, k, title);
};
/** Paket PI: Werte-Symbol (leben, nerven, ansehen, verdaut, unruhe, konzentration, ueberladen, muede); 10 px an den Leisten, 16 px in Überschriften. */
export const werteIcon = (name, k = 1 / 8, gross = false) => uiSprite(gross ? 'werte16' : 'werte10', name, k, 'werteicon');
/** Paket BP: Korruptionsabzeichen (Knoten) bzw. gereinigt/beiseitegelegt aus ui/BP_korruption.png. */
export const korrIcon = (name = 'corrupted', title = 'korrumpiert') => uiSprite('bpkorr', name, 1 / 6, 'korricon', title);
/** Pfad-Bedarf (core/Bedarf.js): Marke „★ Seq 5 Hauptzutat / Trank / Ritual“ je Spieler, der das Stück noch braucht. */
export function bedarfHtml(alle, id, { players = false } = {}) {
  return Object.entries(alle ?? {}).map(([n, map]) => {
    const e = map.get(id);
    if (!e) return '';
    const seqs = [...new Set(e.reasons.map((r) => r.seq))].sort((a, b) => b - a);
    return seqs.map((seq) => {
      const rs = e.reasons.filter((r) => r.seq === seq);
      const main = rs.some((r) => r.main && r.kind === 'trank');
      const label = main ? 'Hauptzutat' : rs.length > 1 ? 'Trank + Ritual' : rs[0].kind === 'ritual' ? 'Ritual' : 'Trank';
      return ` <span class="badge need${main ? ' main' : ''}" title="Brauchst du noch für deinen Pfad">★ ${players ? `Sp. ${n}: ` : ''}Seq ${seq} ${label}</span>`;
    }).join('');
  }).join('');
}
export const korrBadge = () => `<span class="badge refuted korr">${korrIcon()}korrumpiert</span>`;
/** Paket AE: gezeichneter Touch-Knopf (32x32, nur im Touch-Modus sichtbar) und Einstellungs-Symbol (16x16). */
export const LONG_PRESS_MS = 450; // Handy: so lange drücken, bis der Hinweistext erscheint
/** Kleine Pixel-Kamera für den Fotomodus-Knopf am Handy (selbst gezeichnet, 12×9). */
export const FOTO_ICON = '<svg class="touch-only foto-icon" viewBox="0 0 12 9" shape-rendering="crispEdges" aria-hidden="true"><path fill="#d8c08a" d="M4 0h4v1h3v1h1v6h-1v1H1V8H0V2h1V1h3z"/><path fill="#2a2430" d="M5 2h2v1h1v1h1v2H8v1H7v1H5V7H4V6H3V4h1V3h1z"/><path fill="#7fd6c8" d="M5 4h2v2H5z"/><path fill="#f4e6b8" d="M9 1h1v1H9z"/></svg>';
export const touchIcon = (name) => uiSprite('aetouch', name, 1 / 16, 'touch-only aeicon');
export const setIcon = (name, cls = '') => uiSprite('aeset', name, 1 / 12, `aeicon ${cls}`);
export const damageDigits = (text, row, k) => [...text].map((ch) => {
  const i = DAMAGE_FONT.glyphs.indexOf(ch);
  const r = DAMAGE_FONT.rows[row];
  return i < 0 ? '' : regionIcon(SPRITE_BASE + UI_SHEETS.dmg[0], [i * 8, r * 10, 8, 10], 96, 50, 'glyph', k);
}).join('');
/**
 * Ausschnitte für 9-Slice-Rahmen und Zeiger: werden einmal auf ein Canvas kopiert und als CSS-Variable gesetzt
 * (border-image braucht ein eigenes Bild). Lädt ein Bogen nicht, bleibt der bisherige Rahmen.
 */
export const CROPS = {
  'bmenu-panel': ['bmenu', [0, 0, 48, 48]], 'bmenu-pointer': ['bmenu', [80, 0, 8, 8]],
  'shop-frame': ['shop', [0, 0, 48, 48]], 'shop-slot': ['shop', [0, 64, 20, 20]], 'shop-slot-hi': ['shop', [24, 64, 20, 20]],
  'shop-slot-locked': ['shop', [96, 64, 20, 20]], 'shop-tag': ['shop', [64, 0, 16, 8]],
  'loot-window': ['loot', [96, 0, 48, 48]], 'result-loot': ['bresult', [0, 96, 48, 48]],
  'strip-suspected': ['logstrips', [0, 0, 160, 24]], 'strip-likely': ['logstrips', [0, 24, 160, 24]],
  'equip-slot': ['equip', [112, 0, 20, 20]], 'equip-filled': ['equip', [112, 32, 20, 20]],
  // Paket AE: Zeitungsseite (9-Slice, 16px-Ränder) und Kopfleisten der beiden Blätter
  'paper-page': ['aezeitung', [0, 0, 48, 48]], 'paper-kopf-kurier': ['aezeitung', [0, 48, 160, 24]], 'paper-kopf-bote': ['aezeitung', [160, 48, 160, 24]],
  // Hauptmenü: Spielstand-Rahmen (DM, 9-Slice) und Schieberegler (AE: Schiene, Füllung, Knopf)
  'save-frame': ['spielrahmen', [0, 0, 48, 48]], 'regler-rail': ['regler', [0, 0, 48, 16]], 'regler-fill': ['regler', [48, 0, 48, 16]], 'regler-knob': ['regler', [96, 0, 16, 16]],
};
export function cropSkins(root) {
  const sheets = { ...Object.fromEntries(Object.entries(UI_SHEETS).map(([k, [p]]) => [k, p])), logstrips: 'ui/C_07_log_strips.png', spielrahmen: 'ui/spielstand_rahmen.png', regler: 'ui/AE_regler.png' };
  const byFile = {};
  for (const [name, [sheet, r]] of Object.entries(CROPS)) (byFile[sheets[sheet]] ??= []).push([name, r]);
  for (const [path, list] of Object.entries(byFile)) {
    const img = new Image();
    img.onload = () => {
      for (const [name, [x, y, w, h]] of list) {
        const cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h);
        root.style.setProperty(`--${name}`, `url(${cv.toDataURL()})`);
      }
      root.classList.add(`skin-${path.replace(/\W/g, '_')}`);
    };
    img.src = SPRITE_BASE + path;
  }
}
/** Notizbuch-Reiter → Symbol aus 07_03_icons.png (Fallakten: Lupe). */
export const TAB_ICONS = { lexikon: 'lupe', erfolge: 'notebook', quests: 'ausruf', items: 'schluessel', pfad: 'auge', personen: 'sprechen', bestiar: 'spuren', archiv: 'notebook', kulte: 'spuren' };
/**
 * Kampfleiste aus battle_hud.png pixelgenau: leerer Rahmen (Frame 5) unten, voller Frame 0 darüber,
 * auf die Füllung (x 7..58, 52 Pixel) zugeschnitten. So sinkt der Balken Pixel für Pixel statt in Sechsteln.
 */
export const HUD_FILL_X = 7, HUD_FILL_W = 52, HUD_BAR_W = 64;
export const hudMeter = (prefix, frac, k) => {
  const f = Math.max(0, Math.min(1, Number(frac) || 0));
  let px = Math.round(f * HUD_FILL_W);
  if (f > 0 && px === 0) px = 1; // noch am Leben: mindestens ein Pixel
  if (f < 1 && px === HUD_FILL_W) px = HUD_FILL_W - 1; // angekratzt: sichtbar weniger als voll
  const clip = px >= HUD_FILL_W ? HUD_BAR_W : HUD_FILL_X + px;
  return `<span class="hudmeter" style="--hk:${k}">${uiSprite('hud', `${prefix}5`, k)}<span class="hudclip" style="width:${clip * k}em">${uiSprite('hud', `${prefix}0`, k)}</span></span>`;
};
/** Wie hudMeter, aber die Füllung liegt allein (ohne Rahmenkappe) im Clip, damit ein CSS-Filter nur sie umfärbt (Unruhe). */
export const tintMeter = (prefix, frac, k) => {
  const f = Math.max(0, Math.min(1, Number(frac) || 0));
  let px = Math.round(f * HUD_FILL_W);
  if (f > 0 && px === 0) px = 1;
  return `<span class="hudmeter" style="--hk:${k}">${uiSprite('hud', `${prefix}5`, k)}<span class="hudclip tint" style="left:${HUD_FILL_X * k}em;top:${2 * k}em;height:${4 * k}em;width:${px * k}em"><span style="display:inline-block;margin:-${2 * k}em 0 0 -${HUD_FILL_X * k}em">${uiSprite('hud', `${prefix}0`, k)}</span></span></span>`;
};
/** Welt-HUD (Seb 2026-11-28): dieselben Leisten wie im Kampf, ohne Wort und Zahl; der Wert steht im Tooltip. */
export const setHudBar = (el, prefix, frac, title, low = false) => {
  if (!el) return;
  setIf(el, 'innerHTML', el.classList.contains('unruhe') || el.classList.contains('digest') || el.classList.contains('honor') ? tintMeter(prefix, frac, 1 / 8) : hudMeter(prefix, frac, 1 / 8));
  if (el.classList.contains('low') !== !!low) el.classList.toggle('low', !!low);
  setIf(el, 'title', title);
};
/**
 * Setzt el[prop] (innerHTML, title, textContent …) nur, wenn sich der Wert seit dem letzten Mal geändert hat.
 * Das HUD wird oft neu berechnet, ohne dass sich etwas ändert; jedes Neuschreiben kostete DOM-Aufbau, Stil, Übersetzung (I18n beobachtet das DOM) und Speicher.
 */
export const setIf = (el, prop, value) => {
  if (!el) return false;
  const memo = el.__setIf ?? (el.__setIf = {});
  if (memo[prop] === value && el[prop] !== undefined) return false;
  memo[prop] = value;
  el[prop] = value;
  return true;
};
export const pctStep = (frac, n) => Math.max(0, Math.min(n - 1, Math.round((1 - Math.max(0, Math.min(1, frac))) * (n - 1))));
export const moneyIcon = (n) => `<img class="coin" src="${moneyIconUrl(n)}" alt="" width="16" height="16" onerror="this.remove()">`;
/** Beute als Liste mit Icon, Anzahl und Seltenheit (Farbe). */
export const lootHtml = (loot, items) => {
  const rows = lootList(loot, items).map((e) => `<li class="loot-row rar-${e.rarity}">${itemIcon(e.id)}<strong>${esc(e.name)}</strong>${e.n > 1 ? ` ×${e.n}` : ''} <span class="rar">${rarityGem(e.rarity)}${RARITY_NAMES[e.rarity]}</span></li>`);
  if (loot?.money) rows.unshift(`<li class="loot-row">${moneyIcon(loot.money)}<strong>${loot.money} Schilling</strong></li>`);
  return rows.length ? `<ul class="loot">${rows.join('')}</ul>` : '';
};

// HTML-Oberfläche über dem Spiel-Canvas: HUD, Hinweise, Dialoge, Notizbuch,
// Stadtkarte und Enden. Text als HTML bleibt bei jeder Skalierung scharf.

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const fmtLb = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
/** Tragkraft-Balken: Pfund getragen / Pfund möglich, rot bei Überlast. */
export const carryHtml = (s) => {
  const w = s.carryWeight();
  const cap = s.carryCapacity();
  const heavy = w > cap;
  return `<div class="carry ${heavy ? 'heavy' : ''}" title="Tragkraft: ${esc(s.carryBreakdown())} Pfund. Jede Sequenz trägt mehr."><span>Last</span><div class="bar"><div class="cfill" style="width:${Math.min(100, (w / cap) * 100)}%"></div></div>
    <em>${fmtLb(w)}/${fmtLb(cap)} Pfund</em>${heavy ? '<span class="curse">Überladen: halbes Tempo, kein schneller Weg</span>' : ''}</div>`;
};
export const paragraphs = (s) => esc(s).split('\n\n').map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');

export const STATUS_LABEL = { suspected: 'Vermutung', likely: 'sehr wahrscheinlich', refuted: 'widerlegt' };

// Unterkategorien im Inventar, nach Gegenstandsart
export const ITEM_CATS = [
  { id: 'alle', title: 'Alle' },
  { id: 'waffen', title: 'Waffen', kinds: ['weapon'] },
  { id: 'kleidung', title: 'Kleidung & Schmuck', kinds: ['gear'] },
  { id: 'artefakte', title: 'Artefakte', kinds: ['artifact'] },
  { id: 'traenke', title: 'Tränke & Heilmittel', kinds: ['potion', 'consumable'] },
  { id: 'zutaten', title: 'Zutaten & Rezepte', kinds: ['ingredient', 'formula'] },
  { id: 'beute', title: 'Beute', kinds: ['trophy'] },
  { id: 'quest', title: 'Quest', kinds: ['key'] },
];

export const LOOT_ICONS = 9; // Beute-Vorschau im Kampf: so viele Symbole, der Rest als „+N“

/** Methoden der Teil-Klassen (UiHud, UiKampf, …) auf eine Klasse übertragen: gemeinsame Fassung in core/mixin.js. */
export { mixin } from '../core/mixin.js';
