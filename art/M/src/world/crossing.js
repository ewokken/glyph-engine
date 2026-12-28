"use strict";
const $=id=>document.getElementById(id);
const view=$('view'), screenCtx=view.getContext('2d',{alpha:false});
const seed=SCENE_SEED;
let time=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let zoom=1,panX=0,panY=0,busy=false,drag=null,scene,camera,last=0;
let map,actors,weather=0;
let dirty=false;
function cameraChanged(){dirty=true}
function changeWeather(){
  if(busy)return;
  weather=(weather+1)%climates.length;
  $('weatherName').textContent=climates[weather];
  $('weather').dataset.mode=weather;
  $('weather').querySelector('svg').innerHTML=[
    '<circle cx="12" cy="12" r="4"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3"/>',
    '<path d="M6 14a4 4 0 0 1 0-8 6 6 0 0 1 11 1 3.5 3.5 0 1 1 1 7M7 16l-2 4m8-5-3 7m9-6-2 4"/>',
    '<path d="M3 8h11a3 3 0 1 0-3-3m-9 7h17a3 3 0 1 0-3-3M4 16h10a3 3 0 1 1-3 3"/>',
    '<path d="M12 21V3m-5 5 5-5 5 5M3 15l3-3 3 3m6 0 3-3 3 3"/>'
  ][weather];
  dirty=true;
}
$('weather').onclick=changeWeather;
$('daylight').onclick=()=>{
  if(busy)return;
  setLight(!daylight);
  $('sky').textContent=daylight?'DAYLIGHT':'MOONRISE';
  $('period').textContent=daylight?'День':'Ночь';
  $('daylight').setAttribute('aria-label',daylight?'Включить ночь':'Включить день');
  $('daylight').querySelector('svg').innerHTML=daylight
    ?'<circle cx="12" cy="12" r="4"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M17 7l3-3M4 20l3-3"/>'
    :'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>';
  if(!studio.hidden)render();
  draw();
};
let pointer=null;

const studio=$('studio'),target=$('target'),marker=$('marker');
let selected,hovered,choices,toastTimer,overview;
function toast(message){
  clearTimeout(toastTimer);
  $('notice').textContent=message;$('notice').hidden=false;
  toastTimer=setTimeout(()=>$('notice').hidden=true,3000);
}
function applyDistrict(seed){
  for(const role of roles){
    homeArt[role]=districtArt(role,seed);
    homeForms[role]=formKey(homeArt[role]);
  }
}
function setup(){
  const n=new URL(location.href).searchParams.get('district');
  if(n!==null&&/^\d{1,10}$/.test(n)&&+n<=4294967295){
    applyDistrict(+n);
    loadDraft('mill');
    $('districtSeed').value=n;
    $('districtName').textContent=' · '+n;
  }
  map=geography();actors=population(map);scene=world(map);
  choices=scene.houses.slots.filter(slot=>slot.runs.reduce((n,r)=>n+r[2],0)>180);
  selected=choices.find(slot=>slot.id==='mill')||choices[0];
  target.replaceChildren(...choices.map(slot=>new Option(map.buildings[slot.id].name,slot.id)));
  hovered=null;
  updateTarget();
}
function updateTarget(){
  target.value=selected.id;
  const house=map.buildings[selected.id];
  $('undo').disabled=!Object.hasOwn(house,'previous');
  $('restore').disabled=!house.asset;
  $('apply').title='Применить 7 частей · '+house.name;
  $('summary').textContent=house.asset?(house.asset.motion.playing?'7 частей · в движении':'7 частей на карте'):'Весь дом · 7 частей';
  dirty=true;
}
function mark(){
  const slot=studio.hidden?hovered:selected;
  marker.hidden=!slot;
  if(!slot)return;
  const {w,h,sx,sy,ox,oy}=camera;
  const x=view.clientWidth/w,y=view.clientHeight/h;
  const left=(ox+slot.left*sx)*x-6,top=(oy+slot.top*sy)*y-6;
  Object.assign(marker.style,{left:left+'px',top:top+'px',width:((slot.right-slot.left+1)*sx*x+12)+'px',
    height:((slot.bottom-slot.top+1)*sy*y+12)+'px'});
  $('target-name').textContent=map.buildings[slot.id].name;
}
function draw(){
  if(ignition!==null){
    const value=round(signalPhase(time)*560);
    if(+$('phase').value!==value){
      $('phase').value=value;
      $('seconds').textContent=(value/100).toFixed(1)+' с';
    }
  }
  const previous=camera;
  camera=renderWorld(screenCtx,time);
  if(previous&&camera.ox===previous.ox&&camera.oy===previous.oy&&camera.sx===previous.sx&&camera.w===previous.w&&camera.h===previous.h)return;
  mark();
  $('fit').textContent=round(zoom*100)+'%';
}
function resize(){
  const {width,height}=view.getBoundingClientRect();
  if(!width||!height)return;
  const ratio=min(max(1,devicePixelRatio||1),2,max(1,sqrt(3800000/(width*height))));
  view.width=round(width*ratio);view.height=round(height*ratio);
  draw();
}
function focusHouse(){
  zoom=3.6;
  panX=(selected.left+selected.right)/2-C;
  panY=(selected.top+selected.bottom)/2-H/2;
  cameraChanged();
}
function editHouse(slot){
  if(busy)return;
  if(studio.hidden)overview={zoom,panX,panY};
  $('destination').disabled=true;
  selectDraft(slot);selected=slot;
  studio.hidden=false;
  $('open').setAttribute('aria-expanded','true');
  $('open').lastChild.textContent='К сцене';
  updateTarget();focusHouse();resize();mark();render();
}
function enlarge(value){
  $('viewport').classList.toggle('big',value);
  $('enlarge').setAttribute('aria-pressed',String(value));
  $('enlarge').textContent=value?'×':'⤢';
  $('enlarge').setAttribute('aria-label',value?'Свернуть предпросмотр':'Увеличить предпросмотр');
}
function closeStudio(){
  if(studio.hidden)return;
  enlarge(false);studio.hidden=true;
  $('destination').disabled=false;
  $('open').setAttribute('aria-expanded','false');
  $('open').lastChild.textContent='Изменить дом';
  ({zoom,panX,panY}=overview);
  hovered=null;cameraChanged();resize();
}
$('open').onclick=()=>studio.hidden?editHouse(selected):closeStudio();
$('close').onclick=closeStudio;
$('enlarge').onclick=()=>enlarge(!$('viewport').classList.contains('big'));
$('locate').onclick=focusHouse;
target.onchange=()=>editHouse(choices.find(h=>h.id===target.value));
function changeHouse(action){
  if(busy)return;
  const h=map.buildings[selected.id];
  if(action==='undo'){
    if(!Object.hasOwn(h,'previous'))return;
    h.asset=h.previous;delete h.previous;
  }else{
    let next=null;
    if(action==='apply'){
      try{
        next=snapshotHouse(time);next.phase=(selected.index-1)/6;
        houseImage(displayAsset(next),time);
      }catch(error){toast(error.message);return}
    }
    h.previous=h.asset;h.asset=next;
  }
  scene.houses.reshape(selected,slotAsset(selected).settings.form);
  if(action!=='apply')loadDraft(selected.id,h.asset);
  updateTarget();mark();
  const {ox,oy,sx,sy,w,h:height}=camera;
  if(ox+selected.left*sx<0||ox+selected.right*sx>w||oy+selected.top*sy<0||oy+selected.bottom*sy>height)focusHouse();
  draw();
  const suffix=action==='apply'&&h.asset.motion.playing?(playing?' · в движении':' · сцена на паузе'):'';
  toast(h.name+' · '+({apply:'применены все 7 частей',undo:'изменение отменено',reset:'возвращён исходный вид'})[action]+suffix);
}
$('apply').onclick=()=>changeHouse('apply');
$('undo').onclick=()=>changeHouse('undo');
$('restore').onclick=()=>changeHouse('reset');

function cursorPoint(){
  if(!pointer||drag?.pan)return null;
  const {w,h,sx,sy,ox,oy}=camera;
  return {u:(pointer.x*w-ox)/sx-.5,v:(pointer.y*h-oy)/sy-.5};
}
function track(e){
  const r=view.getBoundingClientRect();
  pointer={x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};
  const p=cursorPoint(),hit=p&&houseAt(scene.houses,p.u+.5,p.v+.5);
  const next=choices.includes(hit)?hit:null;
  if(next===hovered&&view.style.cursor===(drag?.pan?'grabbing':hovered?'pointer':'grab'))return;
  hovered=next;
  view.style.cursor=drag?.pan?'grabbing':hovered?'pointer':'grab';
  mark();
}
let frameCount=0,frameStart=0;
function worldTick(now){
  if(!busy&&(now-last>=16||dirty)){
    const delta=last?max(0,(now-last)/1000):0;
    const dt=min(delta,.16);
    // Slow refresh may drop samples, but must not stretch the lantern scene.
    if(playing&&ignition!==null&&signalPhase(time)<1&&!document.hidden)ignition-=delta-dt;
    last=now;
    if(playing){
      time+=dt;
      let left=dt;
      const point=cursorPoint();
      while(left>0){
        const step=min(left,1/60);
        advance(map,actors,point,step,weather,time-left);left-=step;
      }
    }
    if(playing||dirty){
      dirty=false;draw();frameCount++;
      if(now-frameStart>1000){
        $('meter').textContent=playing?round(frameCount*1000/(now-frameStart))+' fps':'';
        frameCount=0;frameStart=now;
      }
    }
  }
  requestAnimationFrame(worldTick);
}
function statusUI(){
  $('pause').textContent=playing?'Ⅱ':'▶';
  $('pause').setAttribute('aria-label',playing?'Приостановить сцену':'Запустить сцену');
}
$('destination').onchange=()=>{
  const id=$('destination').value;
  if(!id){fit();return}
  if(id==='farms'){
    const [u,v]=worldPoint(0,4,43);
    zoom=1.92;panX=u-C;panY=v-H/2;cameraChanged();return;
  }
  if(id==='bridge'){
    const [u,v]=worldPoint(-1.2,6.1,25.9);
    const high=lateCity()&&hostLaw()===3&&finalCity();
    zoom=high?1.66:2.52;panX=u-C;panY=v-H/2-(high?61:0);cameraChanged();return;
  }
  const [u,v]=worldPoint(...map.landmarks[id]);
  zoom=id==='keep'?1.9:id==='graves'||id==='goats'?3.6:2.55;panX=u-C;panY=v-H/2;
  cameraChanged();
};
$('pause').onclick=()=>{playing=!playing;last=0;statusUI()};
document.addEventListener('visibilitychange',()=>{last=0});
function clean(){
  $('show').hidden=!document.body.classList.toggle('clean');
  $('exports').hidden=true;$('save').setAttribute('aria-expanded','false');
}
$('hide').onclick=$('show').onclick=clean;
function fit(){$('destination').value='';zoom=1;panX=panY=0;cameraChanged()}
function zoomAt(factor,u=.5,v=.5){
  const {w,h,sx,sy,ox,oy}=cameraFor(screenCtx),x=u*w,y=v*h;
  const next=clamp(zoom*factor,1,7);
  const ax=sx*next/zoom,ay=sy*next/zoom;
  const dx=C-w/2/ax,dy=H/2-h/2/ay;
  panX=next===1?0:clamp((x-ox)/sx-C+(w/2-x)/ax,-dx,dx);
  panY=next===1?0:clamp((y-oy)/sy-H/2+(h/2-y)/ay,-dy,dy);
  zoom=next;cameraChanged();
}
$('fit').onclick=fit;
$('minus').onclick=()=>zoomAt(1/1.35);
$('plus').onclick=()=>zoomAt(1.35);
view.onwheel=e=>{
  e.preventDefault();if(busy)return;track(e);
  zoomAt(exp(-e.deltaY*.0011),pointer.x,pointer.y);
};
view.onpointerdown=e=>{
  if(!e.isPrimary||busy)return;
  track(e);
  const {w,h,sx,sy,ox,oy}=camera;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:(w/2-ox)/sx-C,b:(h/2-oy)/sy-H/2,pan:e.button!==0};
  view.setPointerCapture(e.pointerId);
};
view.onpointermove=e=>{
  if(!e.isPrimary)return;
  if(drag&&drag.id===e.pointerId){
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    if(hypot(x,y)>4)drag.pan=true;
    if(drag.pan){
      const {w,h,sx,sy}=camera,dx=C-w/2/sx,dy=H/2-h/2/sy;
      panX=clamp(drag.a-x/view.clientWidth*w/sx,-dx,dx);
      panY=clamp(drag.b-y/view.clientHeight*h/sy,-dy,dy);
      cameraChanged();
    }
  }
  track(e);
};
view.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const click=!drag.pan;
  drag=null;track(e);
  if(click&&hovered&&$('show').hidden)editHouse(hovered);
  if(!click){view.style.cursor=hovered?'pointer':'grab';cameraChanged()}
};
function leave(){pointer=null;hovered=null;mark()}
view.onpointerleave=leave;
view.onlostpointercapture=view.onpointercancel=()=>{if(drag){drag=null;leave();cameraChanged()}};
view.oncontextmenu=e=>e.preventDefault();
window.addEventListener('blur',()=>{drag=null;leave()});
window.onkeydown=e=>{
  if(busy||$("districtBox").open||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='Escape'){
    if(!$('show').hidden)clean();
    else if($('viewport').classList.contains('big'))enlarge(false);
    else if(!studio.hidden)closeStudio();
    else fit();
    return;
  }
  if(e.target.matches('input,select,textarea,summary')||e.code==='Space'&&e.target.matches('button'))return;
  const id=({Space:'pause',KeyD:'daylight',KeyP:'weather',KeyH:'hide'})[e.code];
  if(id){e.preventDefault();$(id).click()}
};
$('district').onclick=()=>$('districtBox').showModal();
$('districtClose').onclick=()=>$('districtBox').close();
$('districtForm').onsubmit=e=>{
  e.preventDefault();
  const url=new URL(location.href);
  url.searchParams.delete('edit');url.searchParams.set('district',$('districtSeed').value);
  window.open(url.href,'_blank','noopener');
  $('districtBox').close();
};
$('district').hidden=location.protocol==='about:';
let lastLaw=3,lastEra=30,showLaw=false;
const mysteries={
 A:['Прядильщики','Ненатянутый знак падает вверх. Огонь сшивает края.'],
 B:['Ловец теней','Каждый огонь здесь открывает чей-то глаз по ту сторону.'],
 C:['Камертон','Слова застывают там, где их произнесли. Свет возвращает им голос.'],
 K:['Контроль · ART-007','Отделённый верх замка и продолжение моста.']
};
const faceIds=['A','B','C','K','T'];
function selectFace(key){
  if(busy||!faceIds.includes(key)||worldMode===3&&abyssFace===key)return;
  abyssFace=key;showLaw=false;ignition=null;
  chooseLaw(3,era||lastEra,true);
}
for(const k of faceIds)$('face'+k).onclick=()=>selectFace(k);
$('reveal').onclick=()=>{showLaw=!showLaw;refreshLaw()};
function refreshFace(channel){
  $('abyssPanel').hidden=channel!==3;
  for(const k of faceIds)$('face'+k).setAttribute('aria-pressed',String(abyssFace===k&&worldMode===3));
  const [name,law]=mysteries[abyssFace==='T'?'B':abyssFace];
  $('reveal').textContent=showLaw?'Скрыть закон':'Открыть закон';
  $('lawSecret').hidden=!showLaw;
  $('lawSecret').textContent=showLaw?name+' · '+law:'';
  if(channel===3)$('eraName').textContent=worldMode?(abyssFace==='K'?eraTitle(3,era):
    (abyssFace==='T'?'B × Прилив':'Лик '+abyssFace)+' · '+(era===30?'Первая улика':era===65?'Повторение':'Развязка')):'Исходный город · выбери лик';
}
for(const id of [1,2,3,4,5,6,7,8])$('law'+id).onclick=()=>chooseLaw(id);
for(const n of [0,30,65,100])$('era'+n).onclick=()=>chooseLaw(n?worldMode||lastLaw:0,n);
function refreshLaw(){
  const l=laws[worldMode];
  $('law').value=String(worldMode);
  const channel=worldMode||lastLaw;
  for(const id of [1,2,3,4,5,6,7,8])$('law'+id).setAttribute('aria-pressed',String(worldMode===id));
  $('centuries').style.cssText='--tone:#'+l.moon;
  $('eras').hidden=!hasEras(channel);
  $('eras').style.cssText='--era:#'+laws[channel].moon;
  $('eraName').textContent=worldMode?eraTitle(worldMode,era):'Исходный город · '+laws[channel].name;
  for(const n of [0,30,65,100])$('era'+n).setAttribute('aria-pressed',String(era===n));
  refreshFace(channel);
  $('force').textContent=era+'%';
  $('force').style.color='#'+l.moon;
  $('compareLaw').disabled=!lastLaw;
  $('compareLaw').textContent=worldMode||!lastLaw?'К базе':'Вернуть';
  $('worldHint').hidden=!worldMode;
  $('worldHint').textContent=l.name+' · '+era+'%. Личные веса сохранятся и проявятся в базе.';
  $('scrub').hidden=ignition===null;
  $('ignite').textContent=ignition===null?'Зажечь фонарь':'Повторить';
}
function chooseLaw(id,n=era||lastEra,force=false){
  if(busy||!force&&id===worldMode&&n===era||!laws[id])return;
  if(id===3||worldMode===3){ignition=null;if(id!==worldMode)showLaw=false}
  if(id){lastLaw=id;lastEra=n}
  hovered=null;
  switchLaw(id,n);
  last=0;
  refreshLaw();mark();
  if(!studio.hidden)render();
  draw();
}
$('law').replaceChildren(...laws.map(l=>new Option(l.name,String(l.id))));
$('law').onchange=()=>chooseLaw(+$('law').value);
$('lawPrev').onclick=()=>chooseLaw(((worldMode||lastLaw||1)+6)%8+1);
$('lawNext').onclick=()=>chooseLaw((worldMode||lastLaw)%8+1);
$('compareLaw').onclick=()=>chooseLaw(worldMode?0:lastLaw,lastEra);
$('ignite').onclick=()=>{
  if(busy)return;
  ignition=time;playing=true;last=0;dirty=true;
  refreshLaw();statusUI();draw();
};
$('phase').oninput=()=>{
  playing=false;ignition=time-Number($('phase').value)/100;
  $('seconds').textContent=(+$('phase').value/100).toFixed(1)+' с';
  dirty=true;statusUI();draw();
};
$('stopSignal').onclick=()=>{ignition=null;dirty=true;refreshLaw();draw()};
$('atBridge').onclick=()=>{
  if(!studio.hidden)closeStudio();
  $('destination').value='bridge';$('destination').onchange();
};
$('gray').onclick=()=>{
  const mono=document.body.classList.toggle('mono');
  $('gray').setAttribute('aria-pressed',String(mono));
};
refreshLaw();
setup();resize();statusUI();
if(document.body.dataset.edit||new URL(location.href).searchParams.get('edit')==='1')editHouse(selected);
new ResizeObserver(resize).observe(view);
requestAnimationFrame(worldTick);
