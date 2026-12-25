{
time=4;weather=0;fit();setLight(true);
for(let id=0;id<9;id++){switchLaw(id,30);draw();if(hasEras(id))save(id+"-30",view)}
for(const id of [2,5,7,3]){
  for(const n of [65,100]){
    const a=performance.now();switchLaw(id,n);ignition=null;draw();save(id+'-'+n,view);
    console.log(id,n,round(performance.now()-a),scene.houses.slots.map(s=>s.runs.reduce((a,r)=>a+r[2],0)).join(' '));
  }
}
}
