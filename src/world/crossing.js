"use strict";
const $=id=>document.getElementById(id);
const view=$('view'), screenCtx=view.getContext('2d',{alpha:false});
let seed=Number(new URL(location.href).searchParams.get('seed'));
if(!Number.isInteger(seed)||seed<1||seed>999999)seed=7319;
let time=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let zoom=1,panX=0,panY=0,busy=false,drag=null,scene,camera,last=0;
let map,actors,weather=0;
let dirty=false,settleTimer;
function cameraChanged(){
  refineAfter=performance.now()+140;dirty=true;
  clearTimeout(settleTimer);
  settleTimer=setTimeout(()=>{dirty=true},165);
}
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
let pointer=null;

const studio=$('studio'),target=$('target'),marker=$('marker');
let selected,hovered,choices,toastTimer,overview;
function toast(message){
  clearTimeout(toastTimer);
  $('notice').textContent=message;$('notice').hidden=false;
  toastTimer=setTimeout(()=>$('notice').hidden=true,3000);
}
function setup(built){
  map=built?.map||geography(seed);actors=population(map);
  scene=built?.scene||world(map);
  if(built)layers.set(scene,{base:built.image});
  $('num').textContent=String(seed).padStart(4,'0');
  $('district').textContent=districts[map.type];
  choices=scene.houses.slots.filter(slot=>slot.runs.reduce((n,r)=>n+r[2],0)>180);
  selected=choices.find(slot=>slot.id==='island-2-b')||choices[0];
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
  $('summary').textContent=house.asset?'7 частей на карте':'Весь дом · 7 частей';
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
  camera=renderWorld(screenCtx,time);mark();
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
  if(generating||busy)return;
  if(studio.hidden)overview={zoom,panX,panY};
  selected=slot;
  studio.hidden=false;
  $('open').setAttribute('aria-expanded','true');
  $('open').lastChild.textContent='К сцене';
  updateTarget();focusHouse();resize();render();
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
  if(busy||generating)return;
  const h=map.buildings[selected.id];
  if(action==='undo'){
    if(!Object.hasOwn(h,'previous'))return;
    h.asset=h.previous;delete h.previous;
  }else{
    let next=null;
    if(action==='apply'){
      try{
        next=snapshotHouse(time);
        houseImage(next,time);
      }catch(error){toast(error.message);return}
    }
    h.previous=h.asset;h.asset=next;
  }
  updateTarget();
  const {ox,oy,sx,sy,w,h:height}=camera;
  if(ox+selected.left*sx<0||ox+selected.right*sx>w||oy+selected.top*sy<0||oy+selected.bottom*sy>height)focusHouse();
  draw();
  toast(h.name+' · '+({apply:'применены все 7 частей',undo:'изменение отменено',reset:'возвращён исходный вид'})[action]);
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
  hovered=choices.includes(hit)?hit:null;
  view.style.cursor=drag?.pan?'grabbing':hovered?'pointer':'grab';
  mark();
}
function worldTick(now){
  if(!busy&&(now-last>=30||dirty)){
    const dt=clamp((now-last)/1000,0,.16);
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
    if(playing||dirty){dirty=false;draw()}
  }
  requestAnimationFrame(worldTick);
}
function statusUI(){
  $('pause').textContent=playing?'Ⅱ':'▶';
  $('pause').setAttribute('aria-label',playing?'Приостановить сцену':'Запустить сцену');
}
// Offload generation and the overview to a worker when supported.
let generating=false;
function prepareSeed(value){
  if(typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined')return Promise.resolve(null);
  return new Promise(resolve=>{
    const source=['geometry','objects','landscape','houses','renderer'].map(name=>{
      const module=$(name+'-module');
      return module.src?'importScripts('+JSON.stringify(module.src)+');':module.textContent;
    }).join('\n')+`
      self.onmessage=({data})=>{
        const map=geography(data),scene=world(map);
        const image=texture(scene).base.transferToImageBitmap();
        self.postMessage({scene,map,image},[image]);
      };
    `;
    const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
    let worker,timer;
    const finish=out=>{
      clearTimeout(timer);worker?.terminate();URL.revokeObjectURL(url);resolve(out);
    };
    try{
      worker=new Worker(url);
      timer=setTimeout(()=>finish(null),8000);
      worker.onerror=e=>{e.preventDefault();finish(null)};
      worker.onmessage=e=>finish(e.data);
      worker.postMessage(value);
    }catch{finish(null)}
  });
}

async function next(){
  if(busy||generating)return;
  if(Object.values(map.buildings).some(h=>h.asset)&&!confirm('На новой карте дома вернутся к исходному виду. Создать карту?'))return;
  generating=true;$('next').disabled=true;$('num').textContent='····';
  const type=(indexOfSeed(seed)+1)%4;
  const value=1000+floor(Math.random()*2250)*4+(type+3)%4;
  try{
    const built=await prepareSeed(value).catch(()=>null);
    layers.get(scene)?.base.close?.();
    drag=null;pointer=null;time=0;zoom=1;panX=panY=0;seed=value;
    overview={zoom,panX,panY};setup(built);
    if(!studio.hidden)focusHouse();
    const url=new URL(location.href);url.searchParams.set('seed',seed);
    if(location.protocol!=='file:')history.replaceState(null,'',url);
    draw();
  }finally{
    generating=false;$('next').disabled=false;
  }
}
$('next').onclick=next;
$('pause').onclick=()=>{playing=!playing;statusUI()};
function clean(){
  $('show').hidden=!document.body.classList.toggle('clean');
  $('exports').hidden=true;$('save').setAttribute('aria-expanded','false');
}
$('hide').onclick=$('show').onclick=clean;
function fit(){zoom=1;panX=panY=0;cameraChanged()}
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
  if(!click)cameraChanged();
};
function leave(){pointer=null;hovered=null;mark()}
view.onpointerleave=leave;
view.onlostpointercapture=view.onpointercancel=()=>{if(drag){drag=null;leave();cameraChanged()}};
view.oncontextmenu=e=>e.preventDefault();
window.addEventListener('blur',()=>{drag=null;leave()});
window.onkeydown=e=>{
  if(busy||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='Escape'){
    if(!$('show').hidden)clean();
    else if($('viewport').classList.contains('big'))enlarge(false);
    else if(!studio.hidden)closeStudio();
    else fit();
    return;
  }
  if(e.target.matches('input,select,textarea,summary')||e.code==='Space'&&e.target.matches('button'))return;
  const id=({Space:'pause',KeyP:'weather',KeyH:'hide',KeyN:'next'})[e.code];
  if(id){e.preventDefault();$(id).click()}
};
setup();resize();statusUI();
if(document.body.dataset.edit||new URL(location.href).searchParams.get('edit')==='1')editHouse(selected);
new ResizeObserver(resize).observe(view);
requestAnimationFrame(worldTick);
