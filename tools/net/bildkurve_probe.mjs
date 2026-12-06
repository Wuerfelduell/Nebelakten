// Ausschließlich im isolierten Prüfcheckout ausführen.
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const modul = `// Position auf der gezeichneten Leiste. Jede Zeitzone bleibt auf der Kampfuhr unverändert.
export function taktAnzeige(pos, zone) {
  const d = pos - zone.center, radius = Math.min(0.13, zone.perfect * 3);
  if (Math.abs(d) >= radius || radius <= 0) return pos;
  const u = Math.abs(d) / radius;
  // Zwei kubische Teilstücke. Steigung 0,25 in der Mitte und 1 an beiden Übergängen.
  return zone.center + d * (1 - 0.75 * (1 - u) ** 2);
}

export function taktAnzeigeZone(zone, breite) {
  const halb = u => taktAnzeige(zone.center + u, zone) - zone.center;
  // Der bestehende rote Kern belegt mindestens zwei Spielpixel, mittig zur Sollzeit.
  return { center: zone.center, good: halb(zone.good), perfect: halb(zone.perfect),
    meister: zone.meister ? Math.max(1 / breite, halb(zone.meister)) : 0 };
}
`;
const { taktAnzeige, taktAnzeigeZone } = await import('data:text/javascript,' + encodeURIComponent(modul));
for (const center of [0.55, 0.7, 0.85]) for (const perfect of [0.018, 0.045, 0.062]) {
  const z = { center, perfect, good: 0.13, meister: 0.009 };
  assert.equal(taktAnzeige(center, z), center);
  assert.equal(taktAnzeige(0, z), 0);
  assert.equal(taktAnzeige(1, z), 1);
  let vorher = -1;
  for (let i = 0; i <= 10000; i++) {
    const u = i / 10000, pos = taktAnzeige(u, z);
    assert.ok(pos > vorher);
    if (Math.abs(u - center) >= Math.min(0.13, 3 * perfect)) assert.equal(pos, u);
    vorher = pos;
  }
  const sicht = taktAnzeigeZone(z, 200);
  assert.ok(sicht.meister * 400 >= 2 && sicht.perfect > sicht.meister);
  for (const k of ['good', 'perfect']) {
    assert.ok(Math.abs(center - sicht[k] - taktAnzeige(center - z[k], z)) < 1e-10);
  }
}
const scene = 'src/world/CombatScene.js';
let inhalt = readFileSync(scene, 'utf8').replaceAll('\r\n', '\n');
const tauschen = (alt, neu) => {
  assert.ok(inhalt.includes(alt), alt);
  inhalt = inhalt.replace(alt, neu);
};
tauschen("import { now, BAR }", "import { taktAnzeige, taktAnzeigeZone } from './taktAnzeige.js';\nimport { now, BAR }");
tauschen('const z = b.zone;',
  'const gast = onlineP2 && this.istSpielerZwei(this.combat.actor);\n      const z = gast ? (b.anzeigeZone ??= taktAnzeigeZone(b.zone, w)) : b.zone;');
tauschen('const breite = onlineP2 && this.istSpielerZwei(this.combat.actor) ? 4 : 2;',
  'const breite = gast ? 4 : 2;\n        const zeiger = gast ? taktAnzeige(pos, b.zone) : pos;');
tauschen('x + pos * w - breite / 2', 'x + zeiger * w - breite / 2');
writeFileSync('src/world/taktAnzeige.js', modul);
writeFileSync(scene, inhalt);
console.log('Optische Kurve mit 9 Zonenkombinationen geprüft. Wertung und Fristen verwenden weiterhin ausschließlich b.zone.');
