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
setLight(0);
for(const slot of choices){
  selectDraft(slot);
  studioShot(slot.id);
}
selectDraft(choices.find(h=>h.id==='mill'));
for(const [id,patch] of Object.entries({wealth:{wealth:95},worship:{lit:80},erosion:{cut:84},green:{forest:80},mixed:{lit:60,forest:40},guild:{trade:50,lit:30,abyss:20}})){
  architecture({...originArt(),...patch});studioShot(id);
}
architecture(originArt());
for(const name of Object.keys(conditions)){
  motion.time=0;
  for(const m of Object.values(partsState.House_01))setCondition(m,name,0);
  motion.time=2.2;
  studioShot(name);
  if(name==='Corrupted'){
    for(const n of [0,25,50,75,100]){
      for(const m of Object.values(partsState.House_01))m.stage=n;
      studioShot('progress'+n);
    }
    for(const m of Object.values(partsState.House_01))m.stage=75;
  }
}
loadDraft('mill');
for(const [part,state] of [['roof','Overgrown'],['windows','Consecrated'],['walls','Weathered']])
 setCondition(partsState.House_01[part],state,0);
motion.time=2.2;followEffects();studioShot('layers');
map.buildings.mill.asset=snapshotHouse(time);
shoot('layersMap',3.6,-173,-29);
