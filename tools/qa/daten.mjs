// Vom Repo aus: node tools/qa/daten.mjs. Exit 1 bei fehlenden Zielen, auch in Vorratsmanifesten.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { register } from 'node:module';
import { fileURLToPath } from 'node:url';
import { loadContent } from '../../tests/helpers.js';
import { pruefeVerweise } from '../verweise.mjs';
import { preloadSprites, itemIconUrl, itemIcon32Url, PULSE_ICONS, BATTLE_SHEETS,
  BOSS_INTROS, BOSS_FORM_INTROS, ENDING_IMAGES, ENDING_SCENE_IMAGES, CASE_ENDING_IMAGES, endingImageUrl } from '../../src/world/assets.js';
import { Audio } from '../../src/core/Audio.js';
import { compileStueck, validateInstrumente } from '../../src/core/MusicSynth.js';

const publicDir = fileURLToPath(new URL('../../public/', import.meta.url));
const json = (file) => JSON.parse(readFileSync(join(publicDir, file), 'utf8'));
const content = loadContent();
const counts = {};
const findings = [];
const count = (kind) => { counts[kind] = (counts[kind] ?? 0) + 1; };
const report = (source, message) => findings.push({ source, message });

function checkFile(source, file) {
  count('Dateiverweise');
  const stat = statSync(join(publicDir, file), { throwIfNoEntry: false });
  if (stat?.isFile() && stat.size > 0) return true;
  report(source, file + ' fehlt oder ist leer');
  return false;
}

function manifests(dir) {
  return readdirSync(join(publicDir, dir)).filter((name) => /^manifest-.*\.json$/.test(name))
    .sort().map((name) => [name, json(join(dir, name))]);
}

const references = pruefeVerweise(content);
for (const error of references.fehler) report(error.path, error.kind + ' → ' + error.id);
counts.uebersprungeneDatenvorraete = references.uebersprungen;
for (const type of ['encounters', 'quests', 'maps', 'npcs', 'dialogues', 'items']) {
  counts[type] = Object.keys(content[type]).length;
}
function checkId(source, id, registry) {
  count('ZusaetzlicheIDVerweise');
  if (!Object.hasOwn(registry, id)) report(source, 'ID fehlt: ' + id);
}
for (const [id, enemy] of Object.entries(content.encounters)) {
  if (enemy.sheet) checkId('encounters.' + id + '.sheet', enemy.sheet, BATTLE_SHEETS);
  for (const companion of enemy.begleiter ?? []) checkId('encounters.' + id + '.begleiter', companion, content.encounters);
}
for (const [id, loot] of Object.entries(content.lootTables)) {
  for (const item of Object.keys(loot.items ?? {})) checkId('lootTables.' + id + '.items', item, content.items);
}
for (const [id, item] of Object.entries(content.items)) {
  for (const ingredient of Object.keys(item.ingredients ?? {})) checkId('items.' + id + '.ingredients', ingredient, content.items);
  checkFile('Inventar ' + id, PULSE_ICONS[id] ?? itemIconUrl(id));
  checkFile('Inventar groß ' + id, itemIcon32Url(id) ?? itemIconUrl(id));
}

// Echte Loader-URLs erfassen, auch die im Browser verzögert geladenen Kampfblätter.
const exists = () => false;
const request = (key, file) => {
  count('SpriteLoaderAufrufe');
  checkFile('preloadSprites ' + key, file);
};
preloadSprites({ textures: { exists }, cache: { json: { exists } }, load: { image: request, spritesheet: request, json: request } });

// Seit #837 meldet die echte Kampfszene ihre Porträts erst für den jeweiligen Gegner an.
register('../art/bh_kulissen/stub/hooks.mjs', import.meta.url);
const { CombatScene } = await import('../../src/world/CombatScene.js');
for (const encounterId of new Set([...Object.keys(BOSS_INTROS), ...Object.keys(BOSS_FORM_INTROS)])) {
  const image = (key, file) => {
    count('BossPortraetLadeaufrufe');
    count('SpriteLoaderAufrufe');
    checkFile('CombatScene.preload ' + encounterId + '/' + key, file);
  };
  // Form-Szene der Verwandlung (CombatSceneFormSzene.js) gehört mit dazu: frischer Stand, also noch nicht gesehen
  const szene = Object.assign(Object.create(CombatScene.prototype), { encounterId, splitHalf: 0, textures: { exists }, load: { image }, registry: { get: () => ({ flags: new Set() }) } });
  szene.preload();
}
for (const id of new Set([...Object.keys(ENDING_IMAGES), ...Object.keys(ENDING_SCENE_IMAGES)])) {
  count('EndbildVerweise');
  checkFile('Endbild ' + id, endingImageUrl(id));
}
for (const id of Object.keys(CASE_ENDING_IMAGES)) {
  count('EndbildVerweise');
  checkFile('Fall-Endbild ' + id, endingImageUrl(null, id));
}

const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
for (const [name, manifest] of manifests('sprites')) {
  count('SpriteManifeste');
  if (!Array.isArray(manifest.assets)) { count("SpriteManifesteEigenesFormat"); continue; } // IH/II/IJ/JW: eigene Lader (Animationen, Handlung)
  for (const asset of manifest.assets) {
    count('SpriteEintraege');
    const source = name + '/' + asset.id;
    const files = ['file', 'file16', 'file32'].filter((key) => asset[key]);
    if (!files.length) report(source, 'Kein Dateiverweis');
    for (const key of files) {
      count('SpriteDateiverweise');
      const path = asset[key].startsWith('public/') ? asset[key].slice(7) : join('sprites', asset[key]);
      if (!checkFile(source, path)) continue;
      const png = readFileSync(join(publicDir, path));
      if (png.length < 24 || !png.subarray(0, 8).equals(pngSignature) || png.toString('ascii', 12, 16) !== 'IHDR') {
        report(source, 'Ungültiger PNG-Header ' + path);
        continue;
      }
      const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
      if (key !== 'file') continue;
      if ((asset.width && asset.width !== w) || (asset.height && asset.height !== h)) report(source, `PNG hat ${w}×${h} Pixel`);
      const frameWidth = asset.frameWidth ?? asset.frame_width;
      const frameHeight = asset.frameHeight ?? asset.frame_height;
      if (frameWidth && frameHeight) {
        const cells = Math.floor(w / frameWidth) * Math.floor(h / frameHeight);
        for (const [animation, def] of Object.entries(asset.animations ?? {})) {
          for (const frame of def.frames ?? []) {
            count('Animationsframes');
            if (Number.isInteger(frame)) {
              if (frame < 0 || frame >= cells) report(source + '/' + animation, `Frame ${frame} bei ${cells} Zellen`);
            } else {
              const { x, y, width, height } = frame ?? {};
              if (![x, y, width, height].every(Number.isInteger) || x < 0 || y < 0 || width < 1 || height < 1 || x + width > w || y + height > h) {
                report(source + '/' + animation, 'Ungültiger Bildausschnitt ' + JSON.stringify(frame));
              }
            }
          }
        }
      }
    }
  }
}

const audio = manifests('audio');
const tracks = new Set(audio.flatMap(([, m]) => Object.keys(m.tracks ?? {})));
const sfx = new Audio();
const soundFile = (key, urls) => {
  for (const url of urls) {
    count('EffektDateiverweise');
    checkFile(key, url);
  }
};
function checkTrack(source, value) {
  if (typeof value === 'string') {
    count('MusikZuordnungen');
    if (!tracks.has(value)) report(source, 'Stück fehlt: ' + value);
  } else {
    for (const [key, next] of Object.entries(value)) checkTrack(source + '/' + key, next);
  }
}
for (const [name, m] of audio) {
  count('AudioManifeste');
  if (m.sounds) {
    counts.EffektIDs = (counts.EffektIDs ?? 0) + Object.keys(m.sounds).length;
    sfx.register({ cache: { audio: { exists } }, load: { audio: soundFile } }, 'sfx', m);
    continue;
  }
  const bank = {};
  for (const file of m.instrumente ?? ['instrumente.json']) {
    const path = join(m.base, file);
    if (checkFile(name, path)) Object.assign(bank, validateInstrumente(json(path)));
  }
  for (const [id, entry] of Object.entries(m.tracks ?? m.klaenge ?? {})) {
    const source = name + '/' + id, path = join(m.base, entry.file);
    if (!checkFile(source, path)) continue;
    if (entry.datei) { count('MusikAufnahmen'); continue; } // Aufnahme (MP3, MusicSynth._startDatei), keine Notendaten
    const raw = json(path);
    const score = raw.art === 'sammlung' ? raw.stuecke[id] : raw;
    if (score?.id !== id) { report(source, 'Stück-ID fehlt in ' + path); continue; }
    try {
      compileStueck(score, bank);
      count(m.tracks ? 'MusikEintraegeKompiliert' : 'KlangEintraegeKompiliert');
    } catch (error) { report(source, error.message); }
  }
  if (m.zuordnung) checkTrack(name, m.zuordnung);
  for (const id of Object.keys(m.zuordnung?.maps ?? {})) if (!content.maps[id]) report(name, 'Karte fehlt: ' + id);
  for (const id of Object.keys(m.zuordnung?.zonen ?? {})) if (!content.zones[id] && !content.maps[id]) report(name, 'Zone fehlt: ' + id);
}
console.log(JSON.stringify({ umfang: counts, offeneVerweise: findings }, null, 2));
process.exitCode = findings.length ? 1 : 0;
