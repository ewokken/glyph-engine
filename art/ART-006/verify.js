{
const ok=(b,msg)=>{if(!b)throw Error(msg)};
const picture=()=>{draw();return view.toBuffer('image/png')};
time=4;weather=0;fit();setLight(false);draw();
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
    if(n>=65){
      const sites=scene.sites;
      for(const key of ['keep','chapel','graves','gate','curtain','farm-mill','farm-barn','farm-mill/field','farm-barn/field','pen'])
        ok(sites.objects[key].law===id&&sites.objects[key].stage===n,key);
      ok(scene.flags.length===0&&scene.fires.length===0&&scene.mills.length===1&&scene.chimneys.length===6,'attachments');
      ok(scene.lights.filter(l=>!l.house).length===2,'bridge only');
      ok(![...plateFor(id).keys()].some(i=>i<W*2),'top clip '+id+' / '+n);
      let visible=0;
      const moving=movingLayer({visible:brush(screenCtx,camera,scene).visible,near:()=>true,glyph(){visible++}});
      sails(moving,scene,4,0);moving.flush();ok(visible>25,'rotor '+visible);
      if(id===8){
        ok(sites.stop&&freeStop(map,sites.stop),'cart');
        for(const f of map.farms)ok(!freeStop(map,f),'field');
        for(const a of actors.workers)for(const [x,z] of a.path)
          ok(!freeStop(map,{left:x-.3,right:x+.3,far:z-.3,near:z+.3}),'worker');
        ok(!freeStop(map,map.pen)&&!freeStop(map,{left:-1,right:1,far:30,near:40}),'pen/bridge');
        ok(!freeStop(map,{left:-20,right:-17.9,far:46,near:47}),'overhang');
        const clear=(x,z)=>{for(const h of Object.values(map.buildings))
          ok(abs(h.x-x)>4.4||abs(h.z-z)>4.1,'turn vs '+h.id)};
        const r=[[4,2,51],[0,2,41],[0,2,28],...sites.route];
        for(let i=1;i<r.length;i++)for(let j=0;j<=60;j++){
          const [x,y,z]=lerp3(r[i-1],r[i],j/60);
          clear(x,z);
          for(const d of [-1,0,1])ok(ground(map,x+d,z)!==WATER,'bridge');
        }
        for(let i=0;i<60;i++)clear(-5+4*cos(i*TAU/60),-10+4*sin(i*TAU/60));
      }
      if(id===3)ok(sites.fracture.cap[2]===(n===65?-12:26),'split');
    }
    if(n===100){
      save('night'+id,view);
      for(const k of Object.keys(map.landmarks)){
        $('destination').value=k;$('destination').onchange();
        const c=cameraFor(screenCtx),[u,v]=worldPoint(...map.landmarks[k]);
        ok(u*c.sx+c.ox>0&&u*c.sx+c.ox<c.w&&v*c.sy+c.oy>0&&v*c.sy+c.oy<c.h,k);
      }
      fit();draw();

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
