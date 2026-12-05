import Phaser from 'phaser';
import { lesedauer } from '../core/Zugang.js';
import { moeweUeberflug, speechBubble } from './WexmoorLife.js';
import { fxStufe } from '../core/Grafik.js';
import { gezeitPegel, gezeitRest, gezeitSteigt, VM_ANKUENDIGUNG, VM_ANKUENDIGUNG_S, VM_RUFE, VM_UFERKARTEN } from '../data/gezeitenStimmung.js';

// Varrowmouth (Kapitel 7): Gezeiten sieht und hört man. Reine Stimmung, keine Spielmechanik (data/gezeitenStimmung.js).
//  - Uferlinie: an jeder Kante zwischen Wasser und Land steigt und fällt ein Wasserstreifen mit Schaumkante mit dem Pegel.
//    Bei Ebbe kriecht er über den Schlick (bis fast eine Kachel kurz vor der Flut), bei Flut leckt er nur an Planken und Pflaster.
//  - Schaumflocken treiben über das Wasser, mit der Strömung (Flut landwärts nach rechts, Ebbe zurück).
//  - Möwen ziehen übers Bild (bei Ebbe öfter, sie suchen im Schlick).
//  - 30 s vor dem Wechsel schlägt die Pegelglocke, ein Hinweis erscheint und eine Figur in der Nähe ruft den Wechsel aus;
//    nach dem Wechsel sagt jemand etwas dazu.

const TILE = 16;
const REG_ANGEKUENDIGT = 'vmGezeitAngekuendigt';
export const REG_WECHSEL = 'vmGezeitWechsel';

/** Wasser- und Uferkanten der Karte für eine Gezeit: Land-Kacheln mit Wasser auf einer Seite. Rein, getestet. */
export function uferKanten(rows, flut) {
  const nass = (ch) => ch === '~' || (flut && ch === ',');
  const land = (ch) => ch === '.' || ch === '=' || (!flut && ch === ',');
  const out = [];
  for (let y = 0; y < rows.length; y++) {
    for (let x = 0; x < rows[y].length; x++) {
      if (!land(rows[y][x])) continue;
      if (nass(rows[y - 1]?.[x])) out.push([x, y, 0, -1]);
      if (nass(rows[y + 1]?.[x])) out.push([x, y, 0, 1]);
      if (nass(rows[y][x - 1])) out.push([x, y, -1, 0]);
      if (nass(rows[y][x + 1])) out.push([x, y, 1, 0]);
    }
  }
  return out;
}

/** Wie weit (px) das Wasser über die Uferkachel reicht. Ebbe: 0 … 12 px über den Schlick, Flut: 0 … 5 px über die Planken. */
export function uferHoehe(pegel, flut) {
  return flut ? Math.max(0, (pegel - 0.5) * 2) * 5 : Math.max(0, Math.min(1, pegel * 2)) * 12;
}

export class VarrowmouthLife {
  constructor(scene) {
    this.scene = scene;
    this.on = scene.mapDef?.city === 'varrowmouth' && scene.splitRole !== 2;
    this.t = 0;
    this.drawT = 0;
    this.gullT = 3000 + Math.random() * 4000;
    this.rufT = 0;
  }

  get state() { return this.scene.state; }
  get flut() { return this.state.flags.has('gezeit_flut'); }
  get angekommen() { return this.state.flags.has('k6_arrived'); }

  build() {
    if (!this.on) return;
    const s = this.scene;
    const rows = s.mapDef.rows ?? [];
    this.ufer = VM_UFERKARTEN.includes(s.mapDef.id);
    this.kanten = this.ufer ? uferKanten(rows, !!s.flutBild) : [];
    // Wasserfelder für die Schaumflocken
    this.wasser = [];
    if (this.ufer) rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] === '~' || (s.flutBild && row[x] === ',')) this.wasser.push([x, y]); });
    this.flocken = [];
    this.gfx = s.add.graphics().setDepth(1); // über dem Boden (0), unter Deko und Figuren (100 + y)
  }

  update(delta, blocked) {
    if (!this.on) return;
    this.t += delta / 1000;
    const stufe = fxStufe();
    if (this.gfx) {
      this.drawT -= delta;
      if (this.drawT <= 0) { this.drawT = stufe === 'voll' ? 70 : 140; this.draw(stufe); }
    }
    if (this.ufer && stufe !== 'aus') {
      this.gullT -= delta;
      if (this.gullT <= 0) {
        const w = this.state.wetter?.();
        const base = this.flut ? 15000 : 9000;
        this.gullT = (w === 'sturm' ? base * 2.5 : base) * (0.6 + Math.random() * 0.8) * (stufe === 'sparsam' ? 1.6 : 1);
        if (!blocked && moeweUeberflug(this.scene) && Math.random() < 0.45) this.scene.sfx?.('vm_moewen', { volume: 0.4 });
      }
    }
    if (!blocked && this.angekommen) { this.ankuendigen(); this.nachWechsel(delta); }
  }

  /** Uferstreifen, Schaumkante und treibende Flocken (nur im sichtbaren Ausschnitt). */
  draw(stufe) {
    const g = this.gfx;
    g.clear();
    if (stufe === 'aus' || !this.ufer) return;
    const s = this.scene;
    const view = s.cameras.main.worldView;
    const pegel = gezeitPegel(this.state.playTime ?? 0);
    const flut = !!s.flutBild;
    const h = uferHoehe(pegel, flut);
    const t = this.t;
    const x0 = Math.floor(view.x / TILE) - 1;
    const y0 = Math.floor(view.y / TILE) - 1;
    const x1 = Math.ceil(view.right / TILE) + 1;
    const y1 = Math.ceil(view.bottom / TILE) + 1;
    for (const [tx, ty, dx, dy] of this.kanten) {
      if (tx < x0 || tx > x1 || ty < y0 || ty > y1) continue;
      // Welle: jede Kante atmet leicht versetzt, damit die Linie nicht starr wirkt
      const wob = Math.sin(t * 1.7 + tx * 0.9 + ty * 1.3) * 1.5;
      const d = Math.max(0, Math.min(15, h + wob));
      if (d < 0.5) continue;
      const px = tx * TILE;
      const py = ty * TILE;
      // nasser Rand: Wasserstreifen von der Wasserseite her, darüber eine helle Schaumkante
      let r;
      let f;
      if (dy === -1) { r = [px, py, TILE, d]; f = [px, py + d - 1, TILE, 1]; }
      else if (dy === 1) { r = [px, py + TILE - d, TILE, d]; f = [px, py + TILE - d, TILE, 1]; }
      else if (dx === -1) { r = [px, py, d, TILE]; f = [px + d - 1, py, 1, TILE]; }
      else { r = [px + TILE - d, py, d, TILE]; f = [px + TILE - d, py, 1, TILE]; }
      g.fillStyle(0x2c4656, flut ? 0.55 : 0.42).fillRect(...r);
      g.fillStyle(0xcfdcd8, 0.35 + 0.2 * Math.sin(t * 3 + tx + ty)).fillRect(...f);
    }
    // Schaumflocken treiben mit der Strömung: Flut steigt (nach rechts, landwärts), Ebbe fällt (zurück nach links)
    const maxN = stufe === 'voll' ? 16 : 7;
    const vx = (gezeitSteigt(this.state.playTime ?? 0) ? 1 : -1) * (5 + 6 * Math.abs(pegel - 0.5) * 2);
    const sichtbar = this.wasser.filter(([x, y]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
    while (this.flocken.length < maxN && sichtbar.length) {
      const [x, y] = sichtbar[Math.floor(Math.random() * sichtbar.length)];
      this.flocken.push({ x: x * TILE + Math.random() * TILE, y: y * TILE + Math.random() * TILE, life: 2 + Math.random() * 3, age: 0, w: Math.random() < 0.3 ? 3 : 2 });
    }
    const dt = (stufe === 'voll' ? 70 : 140) / 1000;
    this.flocken = this.flocken.filter((p) => {
      p.age += dt;
      p.x += vx * dt;
      if (p.age >= p.life) return false;
      const a = Math.sin((p.age / p.life) * Math.PI) * 0.5;
      g.fillStyle(0xdde7e3, a).fillRect(Math.round(p.x), Math.round(p.y), p.w, 1);
      return true;
    });
  }

  /** 30 s vor dem Wechsel: Pegelglocke, Hinweis, eine Figur ruft. Einmal je Phase, über Kartenwechsel hinweg. */
  ankuendigen() {
    const s = this.scene;
    const { rest, phase } = gezeitRest(this.state.playTime ?? 0);
    if (rest > VM_ANKUENDIGUNG_S || rest < 3 || s.registry.get(REG_ANGEKUENDIGT) === phase || s.leaving) return;
    s.registry.set(REG_ANGEKUENDIGT, phase);
    const kommtFlut = !this.flut;
    const text = kommtFlut ? (s.mapDef.flut_raus ? VM_ANKUENDIGUNG.raeumen : VM_ANKUENDIGUNG.flut) : VM_ANKUENDIGUNG.ebbe;
    s.ui.toast?.(text[0], kommtFlut && s.mapDef.flut_raus ? 'warn' : 'info');
    s.sfx?.('vm_pegelglocke', { volume: 0.7 });
    s.time.delayedCall(1800, () => this.rufen(kommtFlut ? VM_RUFE.vor_flut : VM_RUFE.vor_ebbe));
  }

  /** Nach dem Wechsel (auch nach dem Neuaufbau der Karte): eine Figur in der Nähe sagt etwas dazu. */
  nachWechsel(delta) {
    const s = this.scene;
    const w = s.registry.get(REG_WECHSEL);
    if (!w) return;
    if ((this.state.playTime ?? 0) - w.zeit > 25) { s.registry.remove(REG_WECHSEL); return; }
    this.rufT -= delta;
    if (this.t < 1.5 || this.rufT > 0) return;
    this.rufT = 1000;
    if (this.rufen(w.flut ? VM_RUFE.flut : VM_RUFE.ebbe)) s.registry.remove(REG_WECHSEL);
  }

  /** Sprechblase über einer sichtbaren Figur nahe beim Spieler. Rückgabe: ob jemand gerufen hat. */
  rufen(liste) {
    const s = this.scene;
    if (!s.player || s.leaving || !liste?.length) return false;
    const near = s.interactables.filter((i) => i.kind === 'npc' && i.active && i.sprite?.visible
      && Phaser.Math.Distance.Between(i.x, i.y, s.player.x, s.player.y) < 190);
    if (!near.length) return false;
    const who = near[Math.floor(Math.random() * near.length)];
    const [text] = liste[Math.floor(Math.random() * liste.length)];
    s.gossipBubble?.destroy();
    const bubble = speechBubble(s, text, who.sprite, s.cameras.main.worldView);
    s.gossipBubble = bubble;
    s.gossipT = Math.max(s.gossipT ?? 0, 6000); // das normale Gerede wartet kurz
    s.tweens.add({ targets: bubble, alpha: 0.95, duration: 200 });
    s.tweens.add({ targets: bubble, alpha: 0, delay: lesedauer(3600), duration: 400, onComplete: () => bubble.destroy() });
    return true;
  }

  destroy() { this.gfx?.destroy(); this.gfx = null; }
}

/** Beim Wechsel (WorldScene.gezeitWechsel): Klang und Merker für die Reaktion der Einwohner nach dem Neuaufbau. */
export function gezeitWechselStimmung(scene, flut) {
  scene.sfx?.(flut ? 'vm_flut_kommt' : 'vm_ebbe_geht', { volume: 0.65 });
  scene.registry.set(REG_WECHSEL, { flut, zeit: scene.state.playTime ?? 0 });
}
