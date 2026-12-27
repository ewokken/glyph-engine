const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx=vm.createContext({structuredClone});
for(const f of ['studio/geometry','studio/objects','studio/materials','studio/effects','studio/motion','world/landscape','world/houses','world/renderer','world/transfer']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',f+'.js'),'utf8'),ctx);
}
const run=code=>vm.runInContext('(()=>{'+code+'})()',ctx);
test('6 crafts × 3 shapes × 3 traditions × 2 seeds fit and retain seven parts',()=>{
 const report=run('const rows=[]; for(const role of roles)for(const variant of [0,1,2])for(const tradition of [{},{lit:90},{cut:100}])for(const lineage of [0,4294967295]){'+
 'const a={...originArt(role),variant,lineage,trade:88,wealth:94,...tradition}; const key=formKey(a),m=houseModel(key),b=m.bounds;'+
 'const fits=(b.right-b.left)*modelPixels()<=layerWidth&&(b.bottom-b.top)*modelPixels()<=layerSize;'+
 'rows.push([key,fits,new Set(m.surfaces.map(f=>f.part)).size,m===houseModel(formKey({...a,forest:81,abyss:43}))]);}return rows;');
 assert.equal(report.length,108);
 for(const [key,fits,count,reused] of report){assert.ok(fits,key);assert.equal(count,7,key);assert.ok(reused,key)}
});
test('structural tie favours steps, only one top, profession preserved',()=>{
 for(const [cut,lit] of [[60,60],[60,85],[24,0]]){
   const f=run('return createHouse(formKey({...originArt(),cut:'+cut+',lit:'+lit+'})).faces.map(x=>x.id)');
   assert.ok(f.some(x=>x.includes('hoist')));
   assert.equal(f.some(x=>x.includes('stair')),cut===60&&lit===60);
   assert.equal(f.some(x=>x.includes('votive')),lit===85);
 }
});
test('corruption grows in nested sets and remains seeded across motion',()=>{
 const fields=run('return [31,31,37].map(seed=>[0,.25,.5,.75,1].map(progress=>{const cells=[];for(let i=0;i<1800;i++){'+
 'const c=i%45,r=Math.floor(i/45);const g=inscribe({text:"a",dx:0,dy:0,color:"#999999"},'+
 '{part:"roof",power:1,clock:seed===31?2:1,progress,stateSeed:seed,effectSeed:5,state:"Corrupted"},c,r,c/12-2,r/12-1.6);if(!g||g.text!=="a")cells.push(i)}return cells}));');
 assert.deepEqual(fields[0],fields[1]);assert.notDeepEqual(fields[0][2],fields[2][2]);
 for(const masks of fields){
  assert.equal(masks[0].length,0);assert.equal(masks[4].length,1800);
  for(let i=1;i<5;i++){assert.ok(masks[i].length>masks[i-1].length);const sup=new Set(masks[i]);assert.ok(masks[i-1].every(k=>sup.has(k)))}
 }
});
test('transition, pause, speed and end use part time',()=>{
 const states=run('const m={...materialDefaults,stage:100,rate:2,loop:false};setCondition(m,"Corrupted",2);m.transition=true;'+
 'const p=phaseOf(m,3.5).progress;const done=phaseOf(m,6).progress;m.offset=partTime(m,3.5);m.playing=false;return [p,done,phaseOf(m,9).progress,active(m,9)]');
 assert.deepEqual(Array.from(states),[.5,1,.5,false]);
});
test('condition selection clears old lab, never edits siblings',()=>{
 const values=run('const p=createMaterialState(objects).House_01;const before=JSON.stringify(p.walls);p.roof.lab="flow";p.roof.shift=100;setCondition(p.roof,"Weathered",0);return [p.roof.shift,p.roof.lab,hasEffects(p.roof),before===JSON.stringify(p.walls)]');
 assert.deepEqual(Array.from(values),[0,'off',false,true]);
});
test('a shared quarter seed changes the mill and is independent of generation order',()=>{
 const r=run('const a=roles.map(id=>districtArt(id,714));const b=[...roles].reverse().map(id=>districtArt(id,714)).reverse();const form=formKey(a[0]);homeForms.mill=form;return [a,b,districtArt("mill",2076),houseModel().cap,createHouse(form).cap,form!==originalMill]');
 assert.deepEqual(r[0],r[1]);assert.notDeepEqual(r[0][0],r[2]);assert.equal(r[3],r[4]);assert.ok(r[5]);
});
test('different recipes may reuse the same silhouette and preserve unique inks',()=>{
 const r=run('const a=districtArt("mill",1859);return [formKey(a),originalMill,a,originArt()]');
 assert.equal(r[0],r[1]);assert.notDeepEqual(r[2],r[3]);
});
