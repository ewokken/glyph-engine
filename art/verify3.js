{
const ok=(b,l)=>{if(!b)throw Error(l)};
const pixels=()=>{draw();return new Uint32Array(screenCtx.getImageData(0,0,view.width,view.height).data.buffer)};
const base=pixels(),depth=scene.depth.slice(),terrainBefore=layers.get(scene)[0];
const eq=(a,b)=>a.every((v,i)=>v===b[i]);
const n=scene.lights.length;
const clocks=()=>{
  const {zoom:z,panX:x,panY:y,weather:w,daylight:l,id}= {zoom,panX,panY,weather,daylight,id:selected.id};
  return [z,x,y,w,l,id].join('/');
};
ok(choices.length===6&&worldMode===0,'initial');
$('atBridge').click();changeWeather();$('daylight').click();$('ignite').click();
const stand=clocks();
const proofs=[];
for(let pass=0;pass<2;pass++){
 for(let i=1;i<=9;i++){
   time=0;
   $('lawNext').click();
   ok(worldMode===i%9&&clocks()===stand&&ignition===time,'switch');
   ok(Object.values(weights).reduce((a,b)=>a+b)===100*+(i!==9),'weights');
   ok(scene.lights.length===n,'light count');
   for(const h of choices){
     ok(slotAsset(h).settings.form===h.form&&h.runs.length>0,'projection '+h.id);
     ok(!map.buildings[h.id].asset,'no implicit writes');
   }
   $('phase').value=301;$('phase').oninput();ok(!playing&&Math.abs(signalPhase(time)-3.01/5.6)<.00001,'scrub');
   if(!pass)proofs.push(pixels());else ok(eq(proofs[i-1],pixels()),'repeat '+i);
   $('ignite').click();ok(playing&&signalPhase(time)===0,'restart');
   time+=6;draw();ok(signalPhase(time)===1,'hold');
   $('pause').click();ok(!playing,'pause');
 }
}
$('stopSignal').click();time=0;fit();for(let i=0;i<3;i++)changeWeather();$('daylight').click();
ok(eq(base,pixels())&&eq(depth,scene.depth),'rollback');
console.log('18 switches, camera/light/weather, replay, repeat pixels, depth, cache',prints.size,plates.size);
for(const [i,h] of choices.entries()){
 chooseLaw(i+1);editHouse(h);
 $('mix1').click();
 const saved=JSON.stringify(settings.art);
 partsState.House_01.roof.characterSet='linear';$('apply').click();
 const a=map.buildings[h.id].asset;
 ok(a&&JSON.stringify(a.settings.art)===saved&&Object.keys(a.partsState.House_01).length===7,'recipe');
 const copy=validateRecipe(JSON.parse(JSON.stringify(a)),time);
 ok(JSON.stringify(copy.settings.art)===saved,'old format');
 $('compareLaw').click();ok(h.form===a.settings.form&&a.partsState.House_01.roof.characterSet==='linear','derived');
 $('compareLaw').click();$('undo').click();ok(!map.buildings[h.id].asset,'undo');
 closeStudio();
}
chooseLaw(0);fit();ok(eq(base,pixels())&&layers.get(scene)[0]===terrainBefore,'restore after edits');
console.log('all 6 drafts, 7 parts, local mix, undo, base OK',location.href)
}
