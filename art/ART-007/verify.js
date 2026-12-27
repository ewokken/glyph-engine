// Sweep a complete cycle for every worker on the installed relief.
function inspectFarm(id,n) {
  function check(v,label){if(!v)throw Error(id+'/'+n+' '+label)}
  const f=actors.work;
  if(n<65){check(!f,'stale work');return}
  check(f===scene.sites.farm&&f.jobs.length===4,'job count');
  check(actors.goats.length===3,'goats');
  const inside=(x,z,r,p=0)=>x>=r.left-p&&x<=r.right+p&&z>=r.far-p&&z<=r.near+p;
  for(const a of actors.goats)for(const [x,z] of a.path)check(inside(x,z,map.pen,-.45),'pen');
  check(f.jobs.filter(j=>j.path[0][0]<0).length===2,'pair');
  for(const r of f.zones){
    check(r.right< -1.6||r.left>1.6,'bridge');
    check(r.near<41.29||r.far>42.07,'road '+r.kind);
  }
  for(const j of f.jobs){
    let pickup=false,carried=false,empty=false;
    for(let i=0;i<=150;i++){
      const p=workPose(j,j.period-j.phase+i*j.period/150);
      const {x,z,level}=p;
      pickup||=p.busy;carried||=!!p.load;
      empty||=!!(carried&&!p.load);
      check(level>=2.18&&f.walks.some(r=>inside(x,z,r)),'off track');
      check(!inside(x,z,map.pen,.38),'goat');
      for(const r of f.zones)check(!inside(x,z,r,.39),'hit '+r.kind+' '+[x,z]);
      for(const r of f.waters)if(inside(x,z,r))check(level>2.16,'wet');
      check(!scene.sites.stop||!inside(x,z,scene.sites.stop,.38),'cart');
      check(z>40.87+.38,'blades');
      let onDeck=false;
      for(let k=1;k<j.path.length;k++){
        const a=j.path[k-1],b=j.path[k],t=(z-a[2])/(b[2]-a[2]);
        if(t>=-1e-6&&t<1.000001&&abs(mix(a[1],b[1],t)-level)<.001)onDeck=true;
      }
      check(onDeck,'deck');
    }
    check(pickup&&carried&&empty,'cycle');
  }
  if(id===8)check(scene.sites.stop&&freeStop(map,scene.sites.stop,f),'cart overhang');
  if(id===6){
    check(f.barriers.length===4,'sides');
    f.barriers.forEach((s,i)=>check(String(s[1])===String(f.barriers[(i+1)%4][0]),'gap'));
  }
}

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
    inspectFarm(id,n);
    if(id===6&&n===100)ok(cityRoad().at(-1)[2]>map.buildings.mill.z+4.5,'mill seam');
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
