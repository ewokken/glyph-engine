time=4; for(let i=0;i<240;i++)advance(map,actors,null,1/60,0,i/60);
function studioShot(name){
  render();save(name,canvas);
}
function shoot(name,z=1,x=0,y=0){
  zoom=z;panX=x;panY=y;draw();save(name,view);
}
for (const day of [0,1]){
  setLight(day);
  const label=day?'day':'night';
  shoot(label);
  shoot(label+'Street',3.6,-173,-29);
  shoot(label+'Keep',2.05,61,-102);
  studioShot(label+'House');
}
scenePalette=false;studioShot('gray');scenePalette=true;
if(typeof ART!=='undefined'){
  setLight(0);
  for(const name of ['Weathered','Consecrated','Eclipse']){
    applyEffectPreset([partsState.House_01.roof],name);motion.time=2.2;
    motion.playing=name!=='Weathered';
    studioShot(name);
    map.buildings.mill.asset=snapshotHouse(time);
    shoot(name+'Street',3.6,-173,-29);
  }
}
