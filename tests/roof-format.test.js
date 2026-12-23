"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const roof = require("../src/shared/roof.js");

test("Roof v1 preserves order, escapes, duplicates and both length limits", () => {
  for (const glyphs of ["!", "~", "@#", "==+=-=", '/\\|-+"', "<>&", "#".repeat(64)]) {
    const text = roof.stringify(glyphs);
    assert.deepEqual(JSON.parse(text), { version: 1, part: "roof", glyphs });
    assert.equal(roof.parse(text), glyphs);
  }
  assert.equal(roof.parse('{"part":"roof","id":"other","version":1,"glyphs":"@@"}'), "@@");
});

test("Roof v1 rejects malformed input before the world receives an alphabet", () => {
  for (const value of ["", "{", "null", "[]", "{}", '{"version":2}', '{"version":"1"}',
    '{"version":1,"part":"walls","glyphs":"#"}', '{"version":1,"part":"roof"}']) {
    assert.throws(() => roof.parse(value));
  }
  for (const glyphs of [null, 1, ["#"], {}, "", "@ ", "\t", "@\n", "\x00", "\x7f", "Ж", "#".repeat(65)]) {
    assert.throws(() => roof.stringify(glyphs), /ASCII/);
    assert.throws(() => roof.parse(JSON.stringify({version: 1, part: "roof", glyphs})), /ASCII/);
  }
});
