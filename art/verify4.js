{
const ok=(b,msg)=>{if(!b)throw Error(msg)};
const picture=()=>{draw();return view.toBuffer('image/png')};
const initial=picture(),dep=scene.depth.slice(),terrain=layers.get(scene)[0];
const eq=(a,b)=>a.every((x,j)=>x===b[j]);
const button=(id,text)=>$(id).children.find(x=>x.textContent===text).click();
const stand=()=>[SCENE_SEED,zoom,panX,panY,weather,daylight].join('/');
for(const id of [7,2,5,3]){
  const before=stand();
  chooseLaw(id);
  for(const n of [30,65,100]){
    $('era'+n).click();
    ok(stand()===before&&worldMode===id&&era===n,'stage or camera');
    ok(choices.every(h=>h.runs.length>0&&h.form===slotAsset(h).settings.form),'projection');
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
    ok(a&&!a.settings.art.world&&a.partsState.House_01.roof.characterSet==='linear','author');
    ok(choices.every((x,k)=>x===h||slotAsset(x)===assets[k]),'neighbors');
    $('undo').click();ok(!map.buildings[h.id].asset,'undo');
    closeStudio();
  }
  $('ignite').click();ok(playing&&signalPhase(time)===0,'ignite');
  $('phase').value=305;$('phase').oninput();ok(!playing&&signalPhase(time)>.5,'scrub');
  $('ignite').click();ok(playing&&signalPhase(time)===0,'repeat');
  $('stopSignal').click();$('era0').click();fit();
  ok(eq(dep,scene.depth)&&layers.get(scene)[0]===terrain,'rollback');
  ok(initial.equals(picture()),'pixels');
  console.log('passed',id);
}
console.log('24 transfers, 12 stages, neighbors, replay, base pixels OK');
}
