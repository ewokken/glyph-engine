// From a dev checkout run node tests/world.cjs. No external dependencies.
const {join}=require('node:path');
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const assert=require('node:assert/strict');
const sources=['studio/geometry','studio/objects','world/landscape','world/houses','world/actors','world/renderer']
  .map(x=>readFileSync(join(__dirname,'..','src',x+'.js'),'utf8')).join('\n');
const model=runInNewContext(sources+'\n({geography,ground,population,advance,world,TRAIL,BRIDGE,WATER,MEADOW,deck,gust,windPhase,homeZ,worldPoint,onPlane,banners,W,H,houseAt})');
const {geography,ground,population,advance,world,TRAIL,BRIDGE,WATER,MEADOW,deck,gust,windPhase,homeZ,worldPoint,onPlane,banners,W,H,houseAt}=model;
assert.equal(W,1008);assert.equal(H,312);
for(let t=0;t<7200;t+=.37){
  const vel=(windPhase(t+.001)-windPhase(t))/.001;
  assert.ok(vel>.33&&vel<=1&&Math.abs(vel-gust(t))<.001);
}
{
  const m=geography(7864),a=population(m);
  const [u,v]=worldPoint(-5,deck+.2,34);
  for(let i=0;i<20;i++)advance(m,a,{u,v:v-4},1/60,0,i/60);
  assert.ok(a.rabbits[0].x< -8);
  const [x,y]=worldPoint(a.hero.x,deck+.2,homeZ);
  for(let i=0;i<60;i++)advance(m,a,{u:x+14,v:y-20},1/60,0,i/60);
  assert.ok(a.lantern>.9);
}
for(const [x,y,z] of [[5,2,-7],[10,12,34],[-12.5,8,7]]){
  const [u,v,d]=worldPoint(x,y,z),[a,b]=onPlane(u,v,y);
  assert.ok(Math.hypot(a-x,b-z)<1e-8);
  const [u1,v1,d1]=worldPoint(x+1,y+1,z+1);
  assert.ok(Math.hypot(u-u1,v-v1)<1e-8&&d1>d);
}
{
  const seed=7320;
  const m=geography(seed),copy=structuredClone(m);
  const h=copy.buildings['cottage-west'];
  assert.equal(h.type,'House_01');
  assert.equal(h.x,-14);
  assert.deepEqual(m.buildings,geography(seed).buildings);
  h.x+=1;
  const before=world(m),after=world(copy);
  assert.equal(before.chimneys.length,Object.keys(m.buildings).length);
  assert.deepEqual(before.chimneys.slice(1),after.chimneys.slice(1));
  assert.notDeepEqual(before.chimneys[0],after.chimneys[0]);
  const {houses}=before;
  assert.equal(houses.slots.length,6);
  assert.ok(houses.slots.every(s=>s.runs.length>10));
  let count=0;
  for(const slot of houses.slots)for(const [u,v,n] of slot.runs){
    for(let x=u;x<u+n;x++){
      assert.equal(houseAt(houses,x+.5,v+.5),slot);
      assert.equal(before.wet[v*W+x],0);
      count++;
    }
  }
  assert.equal(count,houses.owner.filter(Boolean).length);
  assert.equal(houseAt(houses,-1,H),null);
}
console.log('PASS model identity, depth masks, selection and chimney placement.');
const map=geography();
assert.deepEqual(geography(7320),geography(1234));
for(let t=-25;t<=25;t+=.25){
  for(const [x,z] of [[t,-25],[-25,t],[25,t],[t,25]]){
    assert.equal(ground(map,x,z),z===25&&Math.abs(x)<=2.15?BRIDGE:WATER);
  }
}
// Flood the walkable graph from the field entrance to all doors.
const found=new Set(),queue=[[0,31]];
while(queue.length){
  const [x,z]=queue.pop(),key=x+','+z;
  if(found.has(key)||![TRAIL,BRIDGE].includes(ground(map,x,z)))continue;
  found.add(key);
  queue.push([x-1,z],[x+1,z],[x,z-1],[x,z+1]);
}
for(const {x,z} of Object.values(map.buildings))assert.ok(found.has(x+','+(z+2)));
for(const entrance of ['-7,0','8,-5','1,0','5,40'])assert.ok(found.has(entrance),entrance);
for(let weather=0;weather<4;weather++){
  const actors=population(map);
  const {hero,rabbits,residents}=actors;
  assert.equal(new Set(residents.map(a=>a.ink)).size,8);
  let onBridge=false;
  for(let i=0;i<3600;i++){
    advance(map,actors,null,1/60,weather,i/60);
    assert.equal(hero.z,homeZ);assert.equal(hero.x,-2.7);
    for(const a of rabbits)assert.equal(ground(map,a.x,a.z),MEADOW);
    for(const a of residents){
      const tile=ground(map,a.x,a.z);
      assert.ok(tile===TRAIL||tile===BRIDGE,JSON.stringify(a));
      if(tile===BRIDGE)onBridge=true;
    }
  }
  assert.ok(onBridge);
  if(weather===1)assert.ok(rabbits.every(a=>Math.hypot(a.shelter[0]-a.x,a.shelter[1]-a.z)<.25));
  if(weather===3)assert.ok(rabbits.every(a=>a.lift>1));
}
{
    const scene=world(map);
    assert.ok(scene.depth.every(n=>n> -999&&Number.isFinite(n)));
    assert.ok(scene.wells.length===3&&scene.wells.every(([u,v])=>scene.wet[u+v*W]));
    assert.ok(scene.crowns.length>0&&map.woods.length>100);
    assert.deepEqual(scene.cells,world(geography()).cells);
    for(const p of scene.cells)if(p)assert.match(String.fromCharCode(p&255),/^[ -~]$/);
    for(const flag of scene.flags){
      assert.ok(flag.v>=1);
      const subset={flags:[flag]};
      const visible=(u,v,d)=>scene.depth[Math.round(v)*W+Math.round(u)]<=d+.01;
      for(let j=0;j<20;j++){
        let attached=false;
        banners({visible,cloth:(ch,u,v)=>{if(u===flag.u-1&&v===flag.v)attached=true}},subset,j*.17,j%4);
        assert.ok(attached,'detached flag at '+JSON.stringify(flag));
      }
      banners({visible:()=>false,cloth:()=>assert.fail('depth ignored')},subset,0,0);
    }
}
console.log('PASS one fortress, moat, six houses, connected routes, eight residents, 60s in each weather, depth and flags.');
