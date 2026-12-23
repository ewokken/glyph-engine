"use strict";
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { runInNewContext } = require("node:vm");
const RoofMaterial = require("../src/shared/roof.js");
const source = readFileSync(join(__dirname, "../src/world/roof-panel.js"), "utf8");

// Exercise the actual event handlers without relying on a host file picker or canvas.
function fixture() {
  const elements = new Map();
  function $(id) {
    if (!elements.has(id)) elements.set(id, { hidden: true, dataset: {}, setAttribute() {} });
    return elements.get(id);
  }
  const id = "cottage-west";
  const state = {
    $, RoofMaterial, WEST_COTTAGE: id, busy: false, generating: false, dirty: false,
    map: { buildings: { [id]: { id }, other: { id: "other" } } },
    sides: [], layers: new WeakMap(),
    world: (map, dark) => ({ dark, glyphs: map.buildings[id].roofGlyphs }),
    texture: () => {},
  };
  const panel = runInNewContext(source + "\nroofPanel", state);
  $("cottage").onclick();
  function load(text) {
    $("roof-file").files = [{ text: async () => text }];
    return $("roof-file").onchange();
  }
  return { $, state, panel, load };
}

test("Roof import updates both phases together and keeps the last good material on failure", async () => {
  const { $, state, load } = fixture();
  const base = state.map, neighbor = base.buildings.other;
  await load(RoofMaterial.stringify("@#"));
  assert.equal(state.map.buildings.other, neighbor);
  assert.equal(state.sides.length, 2);
  assert.equal(state.sides[0].dark, false);
  assert.equal(state.sides[1].dark, true);
  assert.ok(state.sides.every(s => s.glyphs === "@#"));
  const { map, sides } = state;
  for (const bad of ["{", '{"version":2}', '{"version":1,"part":"roof","glyphs":""}']) {
    await load(bad);
    assert.equal($("roof-status").dataset.error, "true");
    assert.equal(state.map, map);
    assert.equal(state.sides, sides);
  }
  state.texture = s => { if (s.dark) throw Error("second texture failed"); };
  await load(RoofMaterial.stringify("ABC"));
  assert.equal(state.map, map);
  assert.equal(state.sides, sides);
  assert.equal($("roof-current").textContent, "@#");
  state.texture = () => {};
  $("roof-reset").onclick();
  assert.deepEqual(structuredClone(state.map), base);
  assert.ok(state.sides.every(s => s.glyphs === undefined));
  assert.equal($("roof-reset").disabled, true);
});

test("An old file read cannot undo a reset or edit a new map", async () => {
  const { $, state, panel, load } = fixture();
  for (const action of ["reset", "change map"]) {
    await load(RoofMaterial.stringify("!"));
    let finish;
    const pending = load(new Promise(resolve => { finish = resolve; }));
    if (action === "reset") $("roof-reset").onclick();
    else {
      panel.close();
      state.map = { buildings: { "cottage-west": { id: "cottage-west" } } };
      panel.refresh();
      $("cottage").onclick();
    }
    const current = state.map;
    finish(RoofMaterial.stringify("@#"));
    await pending;
    assert.equal(state.map, current);
    assert.equal($("roof-current").textContent, "Original");
    assert.equal($("roof-import").disabled, false);
  }
});
