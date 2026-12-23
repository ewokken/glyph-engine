"use strict";

// v1 carries the resolved alphabet only. The receiving map owns the building id.
const RoofMaterial = (() => {
  function alphabet(glyphs) {
    if (typeof glyphs !== "string" || glyphs.length < 1 || glyphs.length > 64 || /[^!-~]/.test(glyphs)) {
      throw new Error("Use 1–64 visible ASCII characters without spaces.");
    }
    return glyphs;
  }

  function stringify(glyphs) {
    return JSON.stringify({ version: 1, part: "roof", glyphs: alphabet(glyphs) });
  }

  function parse(text) {
    let material;
    try {
      material = JSON.parse(text);
    } catch {
      throw new Error("Invalid JSON. Choose a roof file exported from Studio.");
    }
    if (material?.version !== 1) throw new Error("Only material version 1 is supported.");
    if (material.part !== "roof") throw new Error("Choose a material for the roof.");
    return alphabet(material.glyphs);
  }

  return { stringify, parse };
})();

if (typeof module !== "undefined" && module.exports) module.exports = RoofMaterial;
