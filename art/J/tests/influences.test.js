const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx=vm.createContext({structuredClone});
for(const f of ['studio/geometry','studio/objects','studio/materials','studio/effects','studio/motion','world/landscape','world/houses','world/influences','world/renderer','world/transfer']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',f+'.js'),'utf8'),ctx);
}
const run=code=>vm.runInContext('(()=>{'+code+'})()',ctx);
test('9 modes × 6 homes × 3 silhouettes preserve the author and part names',()=>{
 assert.equal(run(`
   let n=0;
   for(const role of roles)for(let variant=0;variant<3;variant++){
     const art={...districtArt(role,714),variant,forest:40,lit:60};
     const s={object:'House_01',art,form:formKey(art)},saved=JSON.stringify(s);
     for(const law of laws){
       worldMode=law.id;
       for(const l of laws.slice(1))weights[l.key]=l.id===worldMode?100:0;
       const view=displaySettings(s);
       if(worldMode===0&&view!==s)throw Error('base identity');
       if(worldMode&&view.art[law.key]!==100)throw Error('weight');
       if(JSON.stringify(s)!==saved)throw Error('write-through');
       const model=createHouse(view.form);
       if(new Set(model.faces.map(f=>f.part)).size!==7)throw Error('parts');
       if(!model.vertices.flat().every(Number.isFinite))throw Error('invalid vertex');
       n++;
     }
   }
   worldMode=0;return n;
 `),162);
});
test('all world accents have separate daylight and night ramps',()=>{
 assert.equal(run('return laws.slice(1).every(l=>l.sun!==l.moon&&tables.every(t=>t[(l.id+18)*16+15]))'),true);
});
test('bridge event has no loop and no implicit clock when off',()=>{
 assert.equal(run('ignition=null;return signalPhase(9)'),0);
 assert.equal(run('ignition=2;return signalPhase(2+duration/2)'),.5);
 assert.equal(run('return signalPhase(800)'),1);
});
