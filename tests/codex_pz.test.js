import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { inflateSync } from 'node:zlib'

const sprites = new URL('../public/sprites/', import.meta.url)
const manifest = JSON.parse(readFileSync(new URL('manifest-pz.json', sprites), 'utf8'))

// Die Sollmaße stammen aus dem Auftrag und sind unabhängig vom Manifest.
const formate = {
  treppe_zimmer_kg: [32, 48], buehne_links: [32, 40], buehne_mitte: [32, 40],
  buehne_rechts: [32, 40], vorhang_links: [32, 56], vorhang_rechts: [32, 56],
  theaterbank: [48, 24, 2], schreibpult_morrow: [32, 32],
  gilde_pult: [32, 32], namensregister: [32, 48], gilde_bank: [48, 24],
  ds_kanonenofen: [24, 32, 2], ds_kachelofen: [32, 40], ds_kantinentisch: [48, 32],
  ds_rundtisch: [32, 32], ds_stuhl: [16, 24, 2], ds_etagenbett: [32, 40],
  ds_spind: [24, 40, 2], ds_werkzeugregal: [32, 40], ds_waschtisch: [24, 32],
  ds_wanduhr_stempel: [16, 32], treppe_zimmer_ds: [32, 48],
  stellwerk_gleistafel: [48, 32], stellwerk_streckenbuch: [24, 32],
  stellwerk_signallaterne: [16, 32], cw_direktorentisch: [48, 32],
  cw_buecherwand: [32, 48], cw_ohrensessel: [24, 32], cw_sichtfenster_flach: [32, 16],
  cw_werkstattboden: [16, 16, 4], bh_kutsche: [64, 48], bh_kutsche_plane: [64, 40],
}

test('PZ – vollständiges Manifest der 32 Innenraum-Requisiten', () => {
  assert.equal(manifest.version, 1)
  assert.equal(manifest.batch, 'pz')
  assert.equal(manifest.origin, 'unten mittig')
  assert.deepEqual(manifest.assets.map(a => a.id).sort(), Object.keys(formate).map(k => 'pz_' + k).sort())
})

function paeth(a, b, c) {
  const p = a + b - c
  const da = Math.abs(p - a), db = Math.abs(p - b), dc = Math.abs(p - c)
  return da <= db && da <= dc ? a : db <= dc ? b : c
}

// Die PZ-Blätter sind RGBA8 ohne Interlacing. Die Zeilenfilter vor dem
// Zählen der Farben zurückrechnen, damit auch Differenzbytes korrekt sind.
function liesRGBA(png, breite, hoehe) {
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a')
  assert.equal(png.toString('ascii', 12, 16), 'IHDR')
  assert.equal(png.readUInt32BE(16), breite)
  assert.equal(png.readUInt32BE(20), hoehe)
  assert.deepEqual([...png.subarray(24, 29)], [8, 6, 0, 0, 0])
  const teile = []
  for (let i = 8; i < png.length;) {
    const n = png.readUInt32BE(i)
    if (png.toString('ascii', i + 4, i + 8) === 'IDAT') teile.push(png.subarray(i + 8, i + 8 + n))
    i += n + 12
  }
  const zeile = breite * 4
  const daten = inflateSync(Buffer.concat(teile))
  assert.equal(daten.length, (zeile + 1) * hoehe)
  const rgba = Buffer.alloc(zeile * hoehe)
  let pos = 0
  for (let y = 0; y < hoehe; y++) {
    const filter = daten[pos++]
    assert.ok(filter <= 4, 'Unbekannter PNG-Filter')
    for (let x = 0; x < zeile; x++) {
      const i = y * zeile + x
      const a = x >= 4 ? rgba[i - 4] : 0
      const b = y ? rgba[i - zeile] : 0
      const c = y && x >= 4 ? rgba[i - zeile - 4] : 0
      const versatz = [0, a, b, (a + b) >> 1, paeth(a, b, c)][filter]
      rgba[i] = daten[pos++] + versatz
    }
  }
  return rgba
}

for (const asset of manifest.assets) {
  test('PZ – ' + asset.id, () => {
    const { id, file, width, height, frames, zweck, orte, sha256 } = asset
    const [w, h, bilder = 1] = formate[id.slice(3)]
    assert.deepEqual([width, height, frames], [w, h, bilder])
    assert.equal(file, 'props/' + id + '.png')
    assert.ok(zweck.trim() && orte.trim())
    const png = readFileSync(new URL(file, sprites))
    assert.equal(createHash('sha256').update(png).digest('hex'), sha256)
    const rgba = liesRGBA(png, w * bilder, h)
    const farben = new Set()
    const bilderInhalt = new Set()
    for (let f = 0; f < bilder; f++) {
      const bild = []
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const pixel = rgba.readUInt32BE(((y * bilder + f) * w + x) * 4)
          const alpha = pixel & 255
          assert.ok(alpha === 0 || alpha === 255, 'Halbtransparenter Pixel')
          if (alpha) farben.add(pixel)
          bild.push(pixel)
        }
      }
      assert.ok(bild.slice(-w).some(p => p & 255), 'Fußlinie fehlt in Bild ' + f)
      bilderInhalt.add(bild.join(','))
    }
    assert.equal(bilderInhalt.size, bilder, 'Identische Einzelbilder')
    assert.ok(farben.size <= 40, farben.size + ' deckende Farben')
  })
}
