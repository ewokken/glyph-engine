"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = ["geometry.js", "objects.js", "atlas.js"].map(file =>
  fs.readFileSync(path.join(__dirname, "..", "src", "studio", file), "utf8"));
let draws = 0;
const { objects, prepareObject, nearestFace, faceOwners, glyphAtlas, plotInk } =
  vm.runInNewContext([...source,
    "({ objects, prepareObject, nearestFace, faceOwners, glyphAtlas, plotInk })",
  ].join("\n"), {
    canvasFor: (width,height) => ({width,height,getContext: () => ({fillText(){draws++}})}),
  });

test("screen animation uses the same visible face at every pixel as the geometry", () => {
  for (const object of objects) {
    const scene = prepareObject(object);
    const m = {a: 1.17, d: .94, e: 52.13, f: 46.32};
    const w = 104, h = 98, scale = 12.35;
    const owner = faceOwners(scene,m,scale,w,h);
    for(let i=0;i<owner.length;i++){
      const x = (i%w+.5-m.e)/(m.a*scale);
      const y = (Math.floor(i/w)+.5-m.f)/(m.d*scale);
      const face = nearestFace(scene.surfaces,x,y);
      assert.equal(owner[i],face ? face.order+1 : 0,object.id+" pixel "+i);
    }
  }
});

test("rotating a glyph cannot paint over another face or through an empty roof", () => {
  const target = {w:12,h:12,owner:new Uint16Array(144),pixels:{data:new Uint8ClampedArray(576)},
    m:{a:1,d:1,e:0,f:0},px:6,masks:new Map()};
  const solid = {alpha:new Uint8Array(100).fill(255),baseline:5,n:10,size:6};
  target.masks.set(0,new Map([["#",solid]]));
  target.owner.fill(2);
  target.owner[78]=1;
  plotInk(target,1,0,"#","rgb(75,90,100)",6,6,0,.7,1.3);
  assert.deepEqual([...target.pixels.data.slice(312,316)],[75,90,100,255]);
  assert.equal(target.pixels.data.filter(Boolean).length,4);
});

test("glyph pages reuse identical ink, isolate colors and evict old pages", () => {
  const lookup = glyphAtlas("12px monospace",12,"middle");
  const first = lookup("A","#000000");
  assert.equal(lookup("A","#000000"),first);
  assert.equal(draws,1);
  assert.notEqual(lookup("A","#ffffff"),first);
  for(let i=0;i<1800;i++){
    const g=lookup("#","rgb("+i%256+","+Math.floor(i/256)+",0)");
    assert.ok(g.x+g.size<=g.sheet.width && g.y+g.size<=g.sheet.height);
  }
  assert.notEqual(lookup("A","#000000").sheet,first.sheet);
});
