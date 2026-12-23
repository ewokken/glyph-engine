'use strict';
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {test} = require('node:test');
const {runInNewContext} = require('node:vm');

const source = readFileSync(join(__dirname, '../src/world/landscape.js'), 'utf8');
const {geography, world, W, ROOF} = runInNewContext(source + '\n({geography,world,W,ROOF})');

// Seed 7320, both phases. In a separate copy of eb0948d we tagged the west
// gable roof with unused palette indices 14 (rim) and 15 (interior), then
// read the final cells after occlusion. Runs are [row, first, last], inclusive.
function indices(runs) {
  const result = new Set();
  for (const [v, first, last] of runs) {
    for (let u = first; u <= last; u++) result.add(v * W + u);
  }
  return result;
}
const rim = indices([
  [52,231,232], [53,228,229], [54,226,227], [55,223,224],
  [56,220,221], [57,217,218], [63,238,238]
]);
const interior = indices([
  [53,230,233], [54,228,234],
  [55,225,229], [55,234,235],
  [56,222,228], [56,235,235],
  [57,219,228], [57,235,236],
  [58,218,229], [58,235,237],
  [59,219,230], [59,235,238],
  [60,220,231], [60,233,239],
  [61,221,240], [62,221,240], [63,222,237],
  [64,223,235], [65,224,231], [66,225,228]
]);
const glyph = cell => String.fromCharCode(cell & 255);

for (const dark of [false, true]) {
  test(`7320 ${dark ? 'The Abyss' : 'Moonrise'}: only the visible west roof interior changes`, () => {
    const map = geography(7320);
    const house = map.buildings['cottage-west'];
    const base = world(map, dark);
    const original = '/#xX:';
    assert.equal(interior.size, 169);
    assert.equal(new Set([...rim, ...interior]).size, 182);
    for (const i of rim) assert.equal(glyph(base.cells[i]), '=');
    for (const i of interior) {
      assert.equal(base.cells[i] >>> 12, ROOF);
      assert.ok(original.includes(glyph(base.cells[i])));
    }

    for (const glyphs of ['@#', 'ABCDE', 'AABCD', '!']) {
      house.roofGlyphs = glyphs;
      const next = world(map, dark);
      assert.deepEqual(next.depth, base.depth);
      assert.deepEqual(next.wet, base.wet);
      assert.equal(next.cells.length, base.cells.length);
      let changed = 0;
      for (let i = 0; i < base.cells.length; i++) {
        const a = base.cells[i], b = next.cells[i];
        if (a === b) continue;
        const location = `${glyphs} at (${i % W}, ${Math.floor(i / W)})`;
        assert.ok(interior.has(i), 'outside the roof interior: ' + location);
        assert.equal((b >> 8) & 15, (a >> 8) & 15, 'brightness: ' + location);
        assert.equal(b >>> 12, a >>> 12, 'palette: ' + location);
        assert.ok(glyphs.includes(glyph(b)), 'unexpected glyph: ' + location);
        // Equal-length alphabets should select exactly the same slot.
        if (glyphs.length === original.length) {
          assert.equal(glyph(b), glyphs[original.indexOf(glyph(a))], location);
        }
        changed++;
      }
      assert.equal(changed, interior.size, glyphs);
      delete house.roofGlyphs;
      assert.deepEqual(world(map, dark), base, 'reset ' + glyphs);
    }
  });
}
