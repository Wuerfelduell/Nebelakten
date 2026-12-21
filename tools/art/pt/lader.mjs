import { registerHooks } from 'node:module';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
// Nur statischer Aufbau. Kein eigener Pixelentwurf, keine Ausführung von Kampf oder Ereignissen.
// Der Lader erfasst PNG-Namen und Canvas-Kopien, die Szene selbst bestimmt die Platzierungen.
const dir = process.argv[2];
mkdirSync(dir, { recursive: true });
registerHooks({
  resolve(id, c, next) {
    if (id === 'phaser')
      return { shortCircuit: true, url: 'data:text/javascript,export default globalThis.Phaser' };
    return next(id, c);
  },
  load(url, ctx, next) {
    if (url.endsWith('.json'))
      return {
        shortCircuit: true,
        format: 'module',
        source: 'export default JSON.parse(' + JSON.stringify(readFileSync(new URL(url), 'utf8')) + ');',
      };
    return next(url, ctx);
  },
});
globalThis.window = globalThis;
globalThis.Phaser = {
  Scene: class {},
  Scenes: { Events: { CREATE: 'create' } },
  Math: {},
  Display: {},
  GameObjects: {},
  Events: { EventEmitter: class {} },
};
globalThis.location = { search: '', href: 'http://localhost/' };
const { WorldScene } = await import('../../../src/world/WorldScene.js');
const list = {};
const state = { flags: new Set(), map: 'revier' };
const scene = Object.create(WorldScene.prototype);
const loader = new Proxy(
  {},
  {
    get(t, k) {
      return (...a) => {
        const [key, url, config] = a;
        if (typeof url === 'string') list[key] = { url, config };

        return loader;
      };
    },
  },
);
Object.assign(scene, {
  cache: { json: { exists: () => false } },
  load: loader,
  registry: { get: (k) => (k === 'state' ? state : null) },
  events: loader,
  textures: { exists: (k) => !!list[k] },
});
scene.preload();
const { createTextures } = await import('../../../src/world/textures.js');
const chain = new Proxy(() => {}, { get: (t, k) => chain, apply: () => chain });
function canvas(w, h) {
  const c = { width: w, height: h, cuts: [] };
  const ctx = new Proxy(
    {
      canvas: c,
      drawImage: (img, ...a) => {
        if (img?.file) c.cuts.push([img.file, ...(a.length === 8 ? a : [0, 0, img.width, img.height, ...a])]);
      },
      getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    },
    { get: (t, k) => t[k] ?? chain },
  );
  c.getContext = () => ctx;
  return c;
}
globalThis.document = { createElement: () => canvas(1, 1) };
const textures = new Map();
function add(key, c, config) {
  const t = {
    key,
    has: () => true,
    getSourceImage: () => c,
    getContext: () => c.getContext('2d'),
    source: [{ image: c, width: c.width, height: c.height }],
    width: c.width,
    height: c.height,
    config,
    refresh() {},
    setFilter() {},
    add() {},
    get() {
      return { width: c.width, height: c.height };
    },
  };
  textures.set(key, t);
  return t;
}
for (const [key, { url, config }] of Object.entries(list)) {
  if (!url.endsWith('png')) continue;
  const file = url.replace(/^\.?\//, '/');
  const b = readFileSync('public' + file);
  add(key, { file, width: b.readUInt32BE(16), height: b.readUInt32BE(20) }, config);
}
Object.assign(scene, {
  textures: {
    exists: (k) => textures.has(k),
    get: (k) => textures.get(k),
    addCanvas: add,
    addSpriteSheet: add,
    addImage: add,
    createCanvas: (k, w, h) => add(k, canvas(w, h)),
  },
  anims: {
    exists: () => false,
    create() {},
    generateFrameNumbers() {
      return [];
    },
  },
  cache: {
    json: {
      get(k) {
        const a = list[k];
        return a ? JSON.parse(readFileSync('public/' + a.url)) : null;
      },
      exists: (k) => !!list[k],
    },
  },
});
createTextures(scene);
const cuts = {};
for (const [k, t] of textures) {
  const c = t.getSourceImage();
  if (c.cuts?.length) cuts[k] = c.cuts;
}
writeFileSync(dir + '/cuts.json', JSON.stringify(cuts));
const index = {};
for (const [key, t] of textures) {
  const img = t.getSourceImage();
  if (!img.file && !img.cuts?.length) continue;
  index[key] = { width: img.width, height: img.height, file: img.file, config: t.config };
}
writeFileSync(dir + '/groessen.json', JSON.stringify(index));
const { content } = await import('../../../src/data/index.js');
const maps = Object.fromEntries(
  Object.entries(content.maps).filter(
    ([id, m]) =>
      [null, 'kettlegate', 'wexmoor', 'dunscar'].includes(m.city ?? null) && !/^(ns_|treffen_)/.test(id),
  ),
);
const daten = {};
Object.assign(scene, {
  state: { content, flags: new Set(), meets: () => true },
  physics: { world: chain },
  make: {
    tilemap(options) {
      scene.tiled = options;
      return chain;
    },
  },
  animateTiles() {},
  buildLamp() {},
  critters: chain,
  tweens: chain,
  lighting: chain,
  addBlocker() {},
  visitAllows: () => true,
  registerVisibility() {},
  hidden: [],
  coverRects: [],
  interactables: [],
  flackerLampen: [],
  anims: {
    exists: () => false,
    create() {},
    generateFrameNumbers() {
      return [];
    },
  },
});
Phaser.Geom = { Rectangle: class {} };
Phaser.BlendModes = { ADD: 1 };
for (const id in maps) {
  const rows = [];
  scene.mapDef = content.maps[id];
  scene.state.map = id;
  scene.buildMap();
  function sprite(x, y, k, f = 0) {
    const cfg = index[k]?.config;
    const w = cfg?.frameWidth ?? index[k]?.width,
      h = cfg?.frameHeight ?? index[k]?.height;
    const t = {
      scene,
      key: k,
      frame: f,
      x,
      y,
      originX: 0.5,
      originY: 0.5,
      displayWidth: w,
      displayHeight: h,
      depth: 0,
      texture: { key: k },
      anims: chain,
      setTexture(k, f) {
        this.key = k;
        this.frame = f ?? 0;
        return this;
      },
      setFrame(f) {
        this.frame = f;
        return this;
      },
      setAlpha(a) {
        this.alpha = a;
        return this;
      },
      setOrigin(a, b) {
        this.originX = a;
        this.originY = b;
        return this;
      },
      setDepth(d) {
        this.depth = d;
        return this;
      },
      setScale(s) {
        this.displayWidth *= s;
        this.displayHeight *= s;
        return this;
      },
      setFlipX() {
        this.flip = true;
        return this;
      },
      setBlendMode() {
        return this;
      },
      play() {
        return this;
      },
    };
    if (w && h) rows.push(t);
    return t;
  }
  scene.add = { sprite, image: sprite, text: () => chain };
  scene.buildObjects();
  daten[id] = {
    data: scene.tiled.data,
    rows: rows.map(({ texture, anims, scene, ...r }) => r),
    clues: scene.mapDef.interactables
      ?.filter((i) => ['clue', 'read'].includes(i.kind ?? 'clue'))
      .map((i) => i.sprite)
      .filter(Boolean),
  };
}
writeFileSync(dir + '/aufbau.json', JSON.stringify(daten));
