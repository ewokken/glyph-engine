// From a dev checkout run node tests/world.cjs. No external dependencies.
const {join}=require('node:path');
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const assert=require('node:assert/strict');
const sources=['studio/geometry','studio/objects','world/landscape','world/houses','world/actors','world/renderer']
  .map(x=>readFileSync(join(__dirname,'..','src',x+'.js'),'utf8')).join('\n');
const model=runInNewContext(sources+'\n({geography,ground,population,advance,world,TRAIL,BRIDGE,WATER,MEADOW,deck,gust,windPhase,cell,watchLoop,movingLayer,worldPoint,onPlane,banners,W,H,houseAt})');
const {geography,ground,population,advance,world,TRAIL,BRIDGE,WATER,MEADOW,deck,gust,windPhase,cell,watchLoop,movingLayer,worldPoint,onPlane,banners,W,H,houseAt}=model;
assert.equal(W,1280);assert.equal(H,400);
for(let t=0;t<7200;t+=.37){
  const vel=(windPhase(t+.001)-windPhase(t))/.001;
  assert.ok(vel>.33&&vel<=1&&Math.abs(vel-gust(t))<.001);
}
{
  const m=geography(7864),a=population(m);
  const [u,v]=worldPoint(-5,deck+.2,54);
  for(let i=0;i<20;i++)advance(m,a,{u,v:v-4},1/60,0,i/60);
  assert.ok(a.rabbits[0].x< -8);
  assert.ok(!('hero' in a)&&!('lantern' in a));
}
{
  // Account for the rectangular glyph cell before comparing projected axes.
  const [u,v]=worldPoint(0,0,0);
  const lengths=[[1,0,0],[0,1,0],[0,0,1]].map(axis=>{
    const [x,y]=worldPoint(...axis);
    return Math.hypot((x-u)*cell,y-v);
  });
  assert.ok(Math.max(...lengths)-Math.min(...lengths)<1e-8);
  for(const reverse of [false,true])for(const personDepth of [8,12]){
    const log=[],record=ch=>log.push(ch);
    const pen=movingLayer({visible:(u,v,d)=>d>5,glyph:record,cloth:record});
    const flag=()=>pen.cloth('#',2,3,15,10);
    if(reverse)flag();
    pen.glyph('o',2.2,3,1,15,1.42,personDepth);
    if(!reverse)flag();
    pen.glyph('X',3,4,1,15,1,4);
    pen.flush();
    assert.deepEqual(log,[personDepth>10?'o':'#']);
  }
  assert.ok(watchLoop(.5,5,7.15));
  for(let h=0;h<=4.55;h+=.1)assert.ok(!watchLoop(.5,h,7.15));
  assert.ok(!watchLoop(.15,5,7.15)&&!watchLoop(.5,6.6,7.15));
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
  assert.equal(h.x,-19);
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
const lots=[...map.precincts,
  ...Object.values(map.buildings).map(h=>({...h,name:h.id,w:5.7,b:4.6})),
  ...map.stalls.map(([x,z],i)=>({x,z,name:'stall-'+i,w:5.1,b:3.7})),
  {name:'well',x:9,z:10,w:3.4,b:3.3}];
for(const [i,a] of lots.entries()){
  assert.ok(Math.abs(a.x)+a.w/2<25&&Math.abs(a.z)+a.b/2<25);
  for(const b of lots.slice(i+1)){
    assert.ok(Math.abs(a.x-b.x)>(a.w+b.w)/2||Math.abs(a.z-b.z)>(a.b+b.b)/2,a.name+' overlaps '+b.name);
  }
}
for(let t=-30;t<=30;t+=.25){
  for(const [x,z] of [[t,-30],[-30,t],[30,t],[t,30]]){
    assert.equal(ground(map,x,z),z===30&&Math.abs(x)<=2.15?BRIDGE:WATER);
  }
}
// Flood the walkable graph from the field entrance to all doors.
const found=new Set(),queue=[[0,37]];
while(queue.length){
  const [x,z]=queue.pop(),key=x+','+z;
  if(found.has(key)||![TRAIL,BRIDGE].includes(ground(map,x,z)))continue;
  found.add(key);
  queue.push([x-1,z],[x+1,z],[x,z-1],[x,z+1]);
}
for(const {x,z} of Object.values(map.buildings))assert.ok(found.has(x+','+(z+2)));
for(const entrance of ['-7,-5','11,-7','1,0','0,41','-14,41','13,41'])assert.ok(found.has(entrance),entrance);
for(let weather=0;weather<4;weather++){
  const actors=population(map);
  const {workers,rabbits,residents,goats}=actors;
  assert.equal(goats.length,3);
  const {left,right,near,far}=map.pen;
  let grazing=false,walking=false;
  assert.equal(workers.length,4);
  assert.equal(new Set(residents.map(a=>a.ink)).size,8);
  let onBridge=false;
  for(let i=0;i<3600;i++){
    advance(map,actors,null,1/60,weather,i/60);
    for(const a of workers){
      assert.ok(a.z>=44&&a.z<=50&&map.farms.some(f=>a.x>f.left&&a.x<f.right));
    }
    for(const a of rabbits){
      assert.equal(ground(map,a.x,a.z),MEADOW);
      assert.ok(a.x<left||a.x>right||a.z<far||a.z>near);
    }
    for(const a of goats){
      assert.ok(a.x>left&&a.x<right&&a.z>far&&a.z<near);
      if(a.wait>0)grazing=true;
      else walking=true;
    }
    for(const a of residents){
      const tile=ground(map,a.x,a.z);
      assert.ok(tile===TRAIL||tile===BRIDGE,JSON.stringify(a));
      if(tile===BRIDGE)onBridge=true;
    }
  }
  assert.ok(onBridge&&walking&&grazing);
  if(weather===1)assert.ok(rabbits.every(a=>Math.hypot(a.shelter[0]-a.x,a.shelter[1]-a.z)<.25));
  if(weather===3)assert.ok(rabbits.every(a=>a.lift>1));
}
{
    const scene=world(map);
    assert.equal(scene.flags.length,4);
    assert.equal(scene.fires.length,4);
    assert.equal(scene.mills.length,1);
    // Corner stones must not form long vertical rails. Flag poles span 13 cells.
    for(let x=0;x<W;x++){
      let run=0;
      for(let y=0;y<H;y++){
        run=(scene.cells[y*W+x]&255)===124?run+1:0;
        assert.ok(run<=21,'vertical stripe at '+x+','+y);
      }
    }
    const surfaces=runInNewContext(sources+'\n({tables,ASH,TURF,PAVER,hareScale,goatScale})');
    const {tables,ASH,TURF,PAVER,hareScale,goatScale}=surfaces;
    assert.ok(4*hareScale<5*goatScale&&5*goatScale<7*1.42);
    for(const ink of [ASH,TURF,PAVER]){
      assert.ok(scene.cells.some(cell=>(cell>>12)===ink));
    }
    for(const palette of tables)for(const p of scene.cells)if(p)assert.ok(palette[p>>>8]);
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
console.log('PASS one fortress, moat, six houses, connected routes, four stalls, eight residents, four workers, three goats, both palettes, 60s in each weather, depth and flags.');
