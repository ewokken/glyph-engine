{
const modern=typeof laws!=='undefined';
const samples=36;
const median=a=>a.slice().sort((x,y)=>x-y)[floor(a.length/2)];
const fence=()=>screenCtx.getImageData(0,0,1,1);
function step(i,mode){
  time+=1/30;
  if(mode==='camera'){zoom=1.6;panX=96*sin(i*.057);panY=34*cos(i*.041)}
  if(mode==='event')ignition=time-5.6*max(0,i)/35;
  advance(map,actors,null,1/60,0,time-1/60);
  advance(map,actors,null,1/60,0,time);
  draw();fence();
}
function measure(mode){
  fit();
  if(modern)ignition=null;
  const times=[];
  for(let i=-6;i<samples;i++){
    const t=performance.now();step(i,mode);const dt=performance.now()-t;
    if(i>=0)times.push(dt);
  }
  times.sort((a,b)=>a-b);
  console.log(mode,JSON.stringify({median:+median(times).toFixed(2),p95:+times[34].toFixed(2),slow:times.filter(x=>x>1000/30).length}));
}
function scenario(on){
  for(const [i,slot] of choices.entries()){
    const b=map.buildings[slot.id];
    b.asset=null;
    if(!on)continue;
    loadDraft(slot.id);
    for(const m of Object.values(partsState.House_01))setCondition(m,'Corrupted',0);
    motion.time=.4;followEffects();
    b.asset=snapshotHouse(time);b.asset.phase=i/6;
  }
}
for(let n=0;n<65;n++)step(n,"idle");time=0;actors=population(map);
if(modern)for(let k=0;k<2;k++){
 const times=[];
 for(let i=1;i<=9;i++){
   const t=performance.now();switchLaw(i%9);draw();fence();times.push(round(performance.now()-t));
 }
 console.log('switch',times.join(','));
}
for(const id of modern?[0,4,8]:[0]){
 if(modern)switchLaw(id);
 console.log('theme',id);measure('idle');measure('camera');if(modern)measure('event');
 scenario(true);measure('six');scenario(false);
}
}
