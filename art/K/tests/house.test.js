const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
function makeStudio(){
  const ctx=vm.createContext({structuredClone});
  for(const name of ['studio/objects','studio/materials','studio/motion','world/landscape','world/transfer']){
    vm.runInContext(fs.readFileSync(path.join(__dirname,'..','src',name+'.js'),'utf8'),ctx);
  }
  vm.runInContext(`
    const partsState=createMaterialState(objects);
    const settings={object:'House_01',art:originArt(),form:homeForms.mill,resolution:100,density:100,characterSet:'mixed',mode:'surface',seed:42};
    const parts=partsState.House_01;
  `,ctx);
  return src=>vm.runInContext(src,ctx);
}
test('A complete house snapshot is independent of later edits, playback and other targets',()=>{
  const run=makeStudio();
  const a=run(`
    Object.values(parts).forEach((m,i)=>m.brightness=i*20);
    parts.roof.characterSet='solid';parts.windows.density=0;
    motion.playing=true;motion.time=2;
    snapshotHouse(31)
  `);
  const b=run("settings.mode='screen';parts.roof.characterSet='linear';motion.time=5;snapshotHouse(32)");
  assert.deepEqual(Object.keys(a.partsState),['House_01']);
  assert.deepEqual(Object.values(a.partsState.House_01).map(x=>x.brightness),[0,20,40,60,80,100,120]);
  assert.equal(a.version,2);assert.equal(a.at,31);
  assert.equal(a.settings.mode,'surface');assert.equal(a.motion.time,2);
  assert.equal(a.partsState.House_01.windows.density,0);
  assert.equal(a.partsState.House_01.roof.characterSet,'solid');
  assert.equal(b.partsState.House_01.roof.characterSet,'linear');
  assert.equal(b.settings.mode,'screen');
});
test('Reject invalid assets before replacing the current house',()=>{
  for(const invalid of ["settings.object='Cube_01'","settings.seed=-1","settings.resolution=181",
      "delete parts.door","parts.walls.brightness=NaN","parts.windows.characterSet='???'",
      "motion.time=NaN","motion.speed=0","motion.mode='invalid'","motion.playing=1"]){
    const run=makeStudio();
    const before=run('let current=snapshotHouse(0);current');
    assert.throws(()=>run(invalid+';current=snapshotHouse(1)'));
    assert.equal(run('current'),before);
  }
});
test('Moonrise assigns blue roofs and warm windows, and respects zero brightness',()=>{
  const ctx=vm.createContext({});
  for(const name of ['studio/objects','world/landscape','world/renderer','world/transfer']){
    vm.runInContext(fs.readFileSync(path.join(__dirname,'..','src',name+'.js'),'utf8'),ctx);
  }
  const channel=part=>ctx.moonlight(part,'#808080').match(/\d+/g).map(Number);
  const [red,,blue]=channel('roof'),[amber,,cool]=channel('windows');
  assert.ok(blue>red&&amber>cool);
  assert.equal(ctx.moonlight('windows','#000000'),'#000000');
});
