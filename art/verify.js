const ok=(b,label)=>{if(!b)throw Error(label)};
const picture=()=>{draw();return view.toBuffer('image/png')};
const button=(id,text)=>$(id).children.find(x=>x.textContent===text).click();
const test=()=>{
 ok(choices.length===6,'6 houses');
 fit();
 const original=picture();
 let ids=[];
 for(const slot of choices){
   selected=slot;updateTarget();ids.push(slot.id);
   ok(settings.form===slot.form,'form');
   const model=houseModel(slot.form);
   const size=modelPixels()*Math.max(model.bounds.bottom-model.bounds.top,model.bounds.right-model.bounds.left);
   ok(size<=layerSize&&(model.bounds.right-model.bounds.left)*modelPixels()<=layerWidth,'fits layer '+size);
   const untouched=picture();
   $('apply').click();ok(untouched.equals(picture()),'unchanged '+slot.id);
   $('undo').click();
 }
 selected=choices.find(h=>h.id==='mill');updateTarget();
 button('parts','Крыша');
 for(const preset of ['Weathered','Consecrated','Eclipse']){
   button('presets',preset);motion.time=2.2;
   $('apply').click();
   const h=map.buildings.mill.asset;ok(h.partsState.House_01.roof.rite===preset,'rite');
   ok(!Object.values(map.buildings).some(x=>x.id!=='mill'&&x.asset),'neighbor');
   const frame=t=>houseImage(h,t)[0].toBuffer('image/png');
   const a=frame(0),b=frame(1.6);ok(a.equals(b)===(preset==='Weathered'),'movement');
   ok(a.equals(frame(0)),'repeat');
   const shot=picture();ok(!original.equals(shot),'scene changed');
   setLight(1);ok(!shot.equals(picture()),'day');
   setLight(0);ok(shot.equals(picture()),'night');
   $('undo').click();ok(original.equals(picture()),'undo');
 }
 $('reset').click();ok(!partsState.House_01.roof.rite,'reset');
 for(const mode of ['surface','screen']){
  settings.mode=mode;const vis=[];
  for(const n of [0,100]){
   partsState.House_01.roof.fragmentation=n;
   const count={};
   const g=canvasFor(432,432).getContext('2d');g.font=modelFont(settings);g.translate(216,216);g.scale(.6,.6);
   const m=houseModel(settings.form);
   const stats=paintModel(g,{settings,partsState,motion:{...motion,playing:true,time:2}},(p,c)=>{count[p]=(count[p]||0)+1;return c},m,referenceHeight/(m.bounds.bottom-m.bounds.top));
   vis.push([stats,count]);
  }
  ok(vis[0][1].roof>0&&!vis[1][1].roof,'roof occlusion');
  for(const key of Object.keys(vis[1][1]))ok(vis[0][1][key]===vis[1][1][key],'other glyphs '+key);
  ok(vis[0][0].potential===vis[1][0].potential,'grid');
  console.log(mode,vis.map(x=>x[0]));
 }
 console.log('PASS',ART,ids);
};test();
