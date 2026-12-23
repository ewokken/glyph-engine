"use strict";

const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");
const RoofMaterial = require("../src/shared/roof.js");
const {
  createMaterialState, selectedMaterials, setMaterialValue, resetMaterials,
  resolveMaterial, roofGlyphsForExport,
} = require("../src/studio/materials.js");

const models = runInNewContext(readFileSync(join(__dirname, "../src/studio/objects.js"), "utf8") + "\nobjects");
const house = models.find(model => model.id === "House_01");

test("roof export matches the rendered alphabet for every global and local choice", () => {
  const state = createMaterialState(models);
  const roof = state.House_01.roof;
  const faces = house.faces.filter(face => face.part === "roof");
  assert.ok(faces.length);
  const sets = ["mixed", "solid", "linear", "minimal"];
  for (const characterSet of sets) {
    const settings = { object: house.id, characterSet };
    for (const local of ["inherit", ...sets]) {
      setMaterialValue([roof], "characterSet", local);
      const glyphs = roofGlyphsForExport(state, settings, "roof");
      for (const face of faces) {
        assert.equal(glyphs, resolveMaterial(face, roof, characterSet, 100).glyphs);
      }
      assert.deepEqual(JSON.parse(RoofMaterial.stringify(glyphs)), { version: 1, part: "roof", glyphs });
    }
  }
});

test("export follows House_01 → Roof across All Parts, switches and resets", () => {
  const state = createMaterialState(models);
  const settings = { object: house.id, characterSet: "minimal" };
  const glyphs = part => roofGlyphsForExport(state, settings, part);
  const all = selectedMaterials(state, house.id, null);
  const roof = selectedMaterials(state, house.id, "roof");
  setMaterialValue(all, "characterSet", "linear");
  assert.equal(glyphs(null), null);
  assert.equal(glyphs("walls"), null);
  assert.equal(glyphs("roof"), "/\\|-+");
  setMaterialValue(roof, "characterSet", "solid");
  setMaterialValue(roof, "fragmentation", 100);
  assert.equal(glyphs("roof"), "@#");
  settings.object = "Cube_01";
  assert.equal(glyphs("roof"), null);
  settings.object = house.id;
  assert.equal(glyphs("roof"), "@#");
  resetMaterials(roof);
  assert.equal(glyphs("roof"), ".:+");
  settings.characterSet = "mixed";
  resetMaterials(all);
  assert.equal(glyphs("roof"), "==+=-=");
});
