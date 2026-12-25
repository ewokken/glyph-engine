{
const ok=(b,msg)=>{if(!b)throw Error(msg)};
const picture=()=>{draw();return view.toBuffer('image/png')};
const initial=picture(),dep=scene.depth.slice(),terrain=layers.get(scene)[0];
const eq=(a,b)=>a.every((x,j)=>x===b[j]);
const button=(id,text)=>$(id).children.find(x=>x.textContent===text).click();
const stand=()=>[SCENE_SEED,zoom,panX,panY,weather,daylight,time,selected.id].join('/');
for(const id of [1,4,6,8,2,3,5,7]){
  const before=stand();
  chooseLaw(id,30);
  for(const n of [30,65,100]){
    $('era'+n).click();
    ok(stand()===before&&worldMode===id&&era===n,'stage or camera');
    ok(choices.length===6&&choices.every(h=>h.runs.length>0&&h.form===slotAsset(h).settings.form&&h.baseY===deck+cityLift(h.id)),'projection');
    ok(scene.depth.every(Number.isFinite),'depth');
    ok([...plateFor(id).values()].every(a=>typeof a[1]==='string'&&a[1].length===1&&Number.isFinite(a[3])),'glyphs '+id+' / '+n);
    if(n===100){
      const late=picture();
      $('compareLaw').click();ok(eq(dep,scene.depth)&&initial.equals(picture()),'base');
      $('compareLaw').click();ok(era===100&&late.equals(picture()),'return');
    }
  }
  for(const h of choices){
    const assets=choices.map(x=>slotAsset(x));
    editHouse(h);
    button('parts','Крыша');
    partsState.House_01.roof.characterSet='linear';$('apply').click();
    const a=map.buildings[h.id].asset;
    ok(a&&!a.settings.art.world&&!a.settings.art.isolated&&a.partsState.House_01.roof.characterSet==='linear','author');
    ok(choices.every((x,k)=>x===h||slotAsset(x)===assets[k]),'neighbors');
    const copy=validateRecipe(JSON.parse(JSON.stringify(a)),time);
    ok(Object.keys(copy.partsState.House_01).length===7&&JSON.stringify(copy.partsState)===JSON.stringify(a.partsState),'round trip');
    $('undo').click();ok(!map.buildings[h.id].asset,'undo');
    closeStudio();
  }
  setLight(false);$('atBridge').click();draw();
  $('ignite').click();ok(playing&&signalPhase(time)===0,'ignite');
  for(const t of [50,220,305,473,559]){
    $('phase').value=t;$('phase').oninput();ok(!playing&&abs(signalPhase(time)-t/560)<.001,'scrub');draw();
  }
  save('bridge'+id,view);
  $('ignite').click();ok(playing&&signalPhase(time)===0,'repeat');
  $('pause').click();$('stopSignal').click();$('era0').click();fit();
  ok(eq(dep,scene.depth)&&layers.get(scene)[0]===terrain,'rollback');
  ok(initial.equals(picture()),'pixels');
  console.log('passed',id);
}
$('law1').click();$('era65').click();$('atBridge').click();
const before=stand();
for(let i=1;i<=8;i++){
  $('lawNext').click();ok(era===65&&stand()===before&&worldMode===i%8+1,'preserve at 65');
}
console.log('48 transfers, 24 stages, neighbors, replay, base pixels OK');
}
