// Fixed 30 Hz simulation, force canvas flush. Independent of RAF.
function step(){
  time+=1/30;
  advance(map,actors,null,1/60,0,time-1/60);
  advance(map,actors,null,1/60,0,time);draw();screenCtx.getImageData(0,0,1,1);
}
function measure(name){
  const times=[];
  for(let i=0;i<78;i++){
    const t=performance.now();step();const dt=performance.now()-t;
    if(i>=18)times.push(dt);
  }
  times.sort((a,b)=>a-b);
  console.log(name,JSON.stringify({median: +((times[29]+times[30])/2).toFixed(2),p95:+times[56].toFixed(2),mean:+(times.reduce((a,b)=>a+b)/60).toFixed(2),slow:times.filter(x=>x>1000/30).length}));
}
function applyAt(slot){
  if(slot.form!==undefined)settings.form=slot.form;
  map.buildings[slot.id].asset=snapshotHouse(time);
}
for(let j=0;j<96;j++)step();
measure('clear');
applyEffectPreset([partsState.House_01.roof],'Corrupted');
motion.playing=true;motion.time=.4;
applyAt(selected);
measure('roof');
applyEffectPreset(Object.values(partsState.House_01),'Corrupted');
for(const slot of choices){settings.seed++;applyAt(slot)}
measure('six');
if(typeof ART!=='undefined'){
 for(const h of Object.values(map.buildings))h.asset=null;
 resetMaterials(Object.values(partsState.House_01));settings.seed=1;
 applyEffectPreset([partsState.House_01.roof],'Eclipse');applyAt(selected);
 measure('eclipse');
}
