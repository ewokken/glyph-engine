// From art: node --expose-gc plates.cjs M ART-008/verify.js
{
  const {createHash}=process.getBuiltinModule('node:crypto');
  const hash=v=>createHash('sha256').update(v).digest('hex');
  const ok=(v,label)=>{if(!v)throw Error(label+' '+abyssFace+' / '+era)};
  const shot=()=>{draw();return hash(screenCtx.getImageData(0,0,view.width,view.height).data)};
  const depth=()=>hash(scene.depth);
  const click=id=>$(id).click();
  const stamp=()=>JSON.stringify([map.seed,time,weather,zoom,panX,panY,daylight,selected.id]);
  function face(key){
    globalThis.gc?.();
    const was=stamp(),n=era;
    click('face'+key);
    ok(stamp()===was&&worldMode===3&&era===n&&abyssFace===key,'selector moved scene');
    ok(hostLaw()===(key==='K'?3:key==='T'?7:0),'host');
    ok(choices.length===6&&choices.some(h=>h.runs.length),'all houses missing');
    ok(choices.every(h=>h.form===slotAsset(h).settings.form&&h.baseY===deck+cityLift(h.id)),'projection');
    ok(scene.depth.every(Number.isFinite),'depth buffer');
  }
  function seek(t){
    $('phase').value=t;
    $('phase').oninput();
    ok(!playing&&abs(signalPhase(time)-t/560)<.001,'timeline');
    return shot();
  }
  ok(SCENE_SEED===7320&&view.width===1280&&view.height===720,'reference setup');
  playing=false;weather=0;time=4;fit();setLight(true);
  const before=shot(),originalDepth=depth(),houses=JSON.stringify(map.buildings);
  const stages=new Map();
  for(const n of [30,65,100]){
    chooseLaw(3,n);
    const frames=new Map();
    for(const key of ['A','B','C','A','K','T','A']){
      face(key);
      const plate=plateFor(3);
      ok(plate.size>0,'empty relief');
      for(const [index,[z,ch,ink,l]] of plate){
        ok(index>=0&&index<W*H&&Number.isInteger(index),'cell');
        ok(Number.isFinite(z)&&Number.isFinite(l)&&typeof ch==='string'&&ch.length===1,'surface');
        ok(Number.isInteger(ink)&&ink>=0&&ink<swatches[0].length,'palette');
      }
      const day=shot(),z=depth();
      setLight(false);
      const night=shot();
      setLight(true);
      ok(day!==night&&day===shot(),'day/night');
      const signatures=[day,night,z].join('/');
      if(frames.has(key))ok(frames.get(key)===signatures,'cache eviction/re-entry');
      frames.set(key,signatures);
      if(key!=='K'&&key!=='T')stages.set(key+n,day);
      ok(plateFor(3)===plate&&plates.size<=3&&prints.size<=3,'cache bounds');
    }
    ok(new Set([...frames.values()].map(s=>s.split('/')[0])).size===5,'identical variant');
    click('compareLaw');ok(worldMode===0&&before===shot()&&depth()===originalDepth,'neutral');
    click('compareLaw');ok(era===n&&abyssFace==='A'&&shot()===stages.get('A'+n),'compare restore');
    console.log('day, night, depth, eviction, base and restore',n);
  }
  ok(new Set(stages.values()).size===9,'three distinct stages per face');
  for(const key of ['A','B','C','T']){
    face(key);
    const still=shot(),z=depth();
    click('ignite');ok(playing&&signalPhase(time)===0,'ignite');
    click('pause');ok(!playing,'pause');
    const ticks=[0,125,287,453,560],frames=ticks.map(seek);
    ok(new Set(frames).size>=3&&frames.at(-1)!==still,'no visible event or trace');
    ok(shot()===frames.at(-1),'end frame unstable');
    click('ignite');ok(playing&&signalPhase(time)===0,'replay');
    for(const i of [3,0,4,1,2])ok(seek(ticks[i])===frames[i],'nondeterministic scrub '+ticks[i]);
    click('stopSignal');ok(shot()===still&&depth()===z,'event rollback');
    zoomAt(2.42,.34,.62);ok(zoom>2&&shot()!==still&&depth()===z,'zoom changed geometry');
    fit();ok(shot()===still,'camera restore');
    click('ignite');seek(560);face(key==='B'?'C':'B');
    ok(ignition===null,'foreign event');
    console.log('lantern + seeking + reset + zoom',key);
  }
  chooseLaw(7,100);
  const tide=shot(),tideZ=depth();
  chooseLaw(3,100);face('T');ok(shot()!==tide,'visitor missing');
  chooseLaw(7,100);ok(shot()===tide&&depth()===tideZ,'tide rollback');
  chooseLaw(3,65);setLight(false);weather=2;click('atBridge');
  const lock=stamp();face('A');const bridge=shot();
  for(const key of ['B','C','K','T','A'])face(key);
  ok(stamp()===lock&&zoom>1&&shot()===bridge,'wind, night and bridge');
  chooseLaw(0);setLight(true);fit();weather=0;
  ok(shot()===before&&depth()===originalDepth&&JSON.stringify(map.buildings)===houses,'map rollback');
  const slot=choices.find(h=>h.id==='mill'),mill=map.buildings.mill;
  const neighbors=choices.filter(h=>h!==slot).map(h=>[h.id,map.buildings[h.id].asset]);
  const machine=JSON.stringify(scene.mills);
  editHouse(slot);
  const base=structuredClone(partsState.House_01);
  function roof(){
    $('parts').children.find(b=>b.textContent==='Крыша').click();
    partsState.House_01.roof.characterSet='linear';render();click('apply');
    ok(mill.asset?.partsState.House_01.roof.characterSet==='linear','roof');
  }
  roof();click('undo');ok(!mill.asset,'undo');roof();
  for(const name in base)if(name!=='roof')
    ok(JSON.stringify(mill.asset.partsState.House_01[name])===JSON.stringify(base[name]),'part '+name);
  const snapshot=JSON.stringify(mill.asset),author=validateRecipe(JSON.parse(snapshot),time);
  ok(!author.settings.art.world&&JSON.stringify(author.partsState)===JSON.stringify(mill.asset.partsState),'recipe');
  const edited=shot(),focus=stamp();
  chooseLaw(6,100);chooseLaw(3,100);
  for(const key of ['A','B','C','K','T','A']){
    face(key);
    ok(stamp()===focus&&JSON.stringify(mill.asset)===snapshot,'author data');
    ok(neighbors.every(([id,asset])=>map.buildings[id].asset===asset),'neighbor');
  }
  click('era0');
  ok(stamp()===focus&&shot()===edited&&JSON.stringify(mill.asset)===snapshot,'edited scene rollback');
  ok(JSON.stringify(scene.mills)===machine,'farm machinery');
  click('undo');closeStudio();fit();
  ok(!mill.asset&&shot()===before&&depth()===originalDepth,'final undo');
  console.log('PASS 7320: all faces, tide, wind, bridge, mill roof, JSON, neighbors and undo');
}
