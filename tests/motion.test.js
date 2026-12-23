const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const ctx = vm.createContext({settings:{seed:1}});
for(const file of ['effects.js','motion.js'])
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','src','studio',file),'utf8'),ctx);
const state = vm.runInContext('motion',ctx);
const style = Object.freeze({part:'roof',glyphs:'-+=',effectSeed:42});
const glyph = {text:'-',color:'#808080',dx:0,dy:0,scale:1};
for(const mode of ['instability','noise','flow','signal','glitch']) {
  test(mode+' is repeatable and respects the material alphabet',()=>{
    state.mode=mode;
    state.time=0;
    const frame=()=>Array.from({length:360},(_,i)=>ctx.animateGlyph({...glyph},style,i%10,Math.floor(i/10), (i%10-5)/20,Math.floor(i/10)/36));
    const still=frame();
    assert(still.every(g=>g.text===glyph.text && g.color===glyph.color));
    let changed=false;
    for(let i=1;i<=30;i++) {
      state.time=i/20;
      const a=frame();
      assert.deepEqual(frame(),a);
      changed ||= JSON.stringify(a)!==JSON.stringify(still);
      for(const g of a) if(g){
        assert(style.glyphs.includes(g.text));
        if(mode==='signal') assert.deepEqual([g.dx,g.dy,g.scale],[0,0,1]);
        if(mode==='glitch') assert(Math.abs(g.dx)<=0.72);
        assert.match(g.color,/^#[a-f0-9]{6}$/i);
        assert(Number.isFinite(g.dx+g.dy+g.scale));
      }
    }
    assert(changed);
  });
}

test('Material mode only animates affected surfaces and never reveals fully fragmented faces',()=>{
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','src','studio','materials.js'),'utf8'),ctx);
  const frame=(preset,t,fragmentation)=>vm.runInContext(`(()=>{
    const m={...materialDefaults,...effectPresets[${JSON.stringify(preset)}]};
    if(${fragmentation!==undefined})m.fragmentation=${fragmentation};
    const material=resolveMaterial({material:'roof',tone:'top'},m,'mixed',100);
    const style=prepareGlyphs('House_01','roof',123,material);
    const time=${t};
    return Array.from({length:300},(_,i)=>{
      const x=i%20,y=Math.floor(i/20);
      const glyph=computeGlyph(style,x,y,time);
      return glyph&&animateGlyph(glyph,style,x,y,x/20,y/15,{mode:'material',time},123);
    });
  })()`,ctx);
  assert.deepEqual(frame('Stable',0),frame('Stable',2));
  for (const preset of ['Drift','Unstable','Corrupted','Dissolving']){
    const first=frame(preset,.3), second=frame(preset,1.3);
    assert.deepEqual(first,frame(preset,.3));
    assert.notDeepEqual(first,second);
    assert.ok(second.some(Boolean));
    for(const g of second)if(g){
      assert.ok(Number.isFinite(g.dx+g.dy+g.rotation+g.scale));
      assert.ok('=+-'.includes(g.text));
    }
    assert.ok(frame(preset,.7,100).every(g=>g===null));
  }
});
