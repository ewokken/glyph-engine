"use strict";
const laws=[
 ['Базовый город','human','ffb95e','ffbf65','+'],
 ['Литургия','lit','ffd15c','f3b84c','|+i|'],
 ['Пуща','forest','89d968','94cd63','Yv{}/'],
 ['Бездна','abyss','bc83ff','a272e7','>??:0'],
 ['Некрополь','memory','e9e1c9','d6d4ce','i|:|'],
 ['Сеть','relay','35eee4','38c9bc','[==:+]'],
 ['Мор','fever','f54761','ca3750','xx/:%'],
 ['Прилив','tide','5594ff','599cdd','~=-~'],
 ['Караван','trade','ff9042','ed7e38','%//+']
].map(([name,key,moon,sun,marks],id)=>({name,key,moon,sun,marks,id}));
let era=0,worldMode=0,ignition=null;
// Selector and host are independent. Neutral faces keep the author's
// own assets. T uses the same houses and terrain as tide, plus one visitor.
let abyssFace='A';
const inAbyss=()=>worldMode===3&&era>0&&abyssFace!=='K';
const hostLaw=()=>inAbyss()?(abyssFace==='T'?7:0):worldMode;
const reliefKey=id=>[id,era,id===3?abyssFace:''].join('/');
const weights=Object.fromEntries(laws.slice(1).map(l=>[l.key,0]));
const derived=new WeakMap();
function displaySettings(s){
  if(!hostLaw()||s.object!=='House_01')return s;
  const art={...s.art,...weights,world:hostLaw()};
  if(hostLaw()===2&&era>=65)art.forest=24;
  const oldest=hostLaw()===6&&era===100&&art.role==='mill';
  if(hostLaw()===6&&era>=65)art.isolated=true;
  return {...s,art,form:formKey(art)+'/'+hostLaw()+(oldest?'/1':'')};
}
function displayAsset(a){
  if(!hostLaw())return a;
  // Ordinary houses share one view across eras. Keep at most three
  // projections per author, so a tour cannot pin 24 sets of day/night rasters.
  const key=hostLaw()+(hostLaw()===6&&era===100&&a.settings.art.role==='mill'?20:
    (hostLaw()===6||hostLaw()===2)&&era>=65?10:0);
  if(!derived.has(a))derived.set(a,new Map());
  const views=derived.get(a);
  if(!views.has(key)){
    if(views.size>=3){
      const first=views.keys().next().value;
      releaseRasters(views.get(first));
      views.delete(first);
    }
    views.set(key,{...a,settings:displaySettings(a.settings)});
  }
  return views.get(key);
}
function slotAsset(slot){return displayAsset(map.buildings[slot.id].asset||stockHouse(homeForms[slot.id]))}
function switchLaw(id,n=100){
  era=id?(hasEras(id)?n:100):0;
  worldMode=id;
  for(const l of laws.slice(1))weights[l.key]=l.id===hostLaw()?100:0;
  switchFoundation();
  const stamp=plateFor(id);
  scene.houses.rebase(stamp);
  if(lateCity()){
    scene.sites=stamp.sites;
    scene.mills=stamp.sites.mills;
  }
  actors.work=stamp.sites?.farm;
  if(ignition!==null)ignition=time;
  dirty=true;
}
// Sparse, camera-independent relief. An opaque face owns depth even at a blank.
// The base atlas and the generation stream of the map stay untouched.
const reliefAtlas=()=>glyphAtlas('bold 13px "DejaVu Sans Mono",Consolas,monospace',13,'middle',.7);
const plates=new Map(),prints=new Map();
const lampOrigin=[-2.08,4.84,34.2],solar=[-7.62,23.2,-12.39];
const receiver=[-20.56,4.46,14.1],gateNode=[.2,8.85,27.8];
const relay=[lampOrigin,[-2.08,3.2,34.2],[-2.08,3.2,29.52],[-2.08,8.85,29.52],gateNode,[-4.85,9.4,29.52],[-4.85,15.7,29.52],[-4.85,15.7,26.85],[-20.56,15.7,26.85],[-20.56,15.7,14.1],receiver];
const lerp3=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
function plateFor(id){
  const key=reliefKey(id);
  if(!plates.has(key)){
    if(plates.size>=3)plates.delete(plates.keys().next().value);
    plates.set(key,makePlate(id));
  }
  return plates.get(key);
}
function makePlate(id){
  const out=new Map();
  if(!id)return out;
  const experiment=id===3&&inAbyss();
  if(experiment&&abyssFace==='T')id=7;
  let rng=randomStream(hash32(SCENE_SEED^id*1349));
  const accent=18+id;
  const ground=scene.houses.groundDepth;
  function set(u,v,d,ch,ink,l,solid=false){
    u=round(u);v=round(v);
    if(u<0||u>=W||v<0||v>=H)return;
    const i=u+v*W;
    if(d+.001<(out.get(i)?.[0]??ground[i]))return;
    if(out.farming)(out.land??=new Set()).add(i);
    out.set(i,[d,ch,ink,l,solid||!!out.get(i)?.[4]]);
  }
  function dot(p,ch,ink=accent,l=13){
    const [u,v,d]=worldPoint(...p);
    set(u,v,d+.24,ch,ink,l);
  }
  function line(a,b,alphabet='|:',ink=accent,l=13){
    const n=Math.ceil(max(1,8*hypot(...a.map((x,i)=>x-b[i]))));
    for(let j=0;j<=n;j++)dot(lerp3(a,b,j/n),alphabet[j%alphabet.length],ink,l);
  }
  function chain(ps,...args){for(let i=1;i<ps.length;i++)line(ps[i-1],ps[i],...args)}
  function face(A,B,D,chars,ink,l,pattern){
    const [x,y,d]=worldPoint(...A),[u,v,f]=worldPoint(...B),[h,k,t]=worldPoint(...D);
    const a=u-x,b=v-y,c=h-x,e=k-y,det=a*e-b*c;
    if(abs(det)<.01)return;
    for(let j=Math.ceil(y+min(0,b)+min(0,e));j<=y+max(0,b)+max(0,e);j++)
    for(let i=Math.ceil(x+min(0,a)+min(0,c));i<=x+max(0,a)+max(0,c);i++){
      const r=((i-x)*e-(j-y)*c)/det,s=((j-y)*a-(i-x)*b)/det;
      if(r<0||s<0||r>1||s>1)continue;
      const z=d+r*(f-d)+s*(t-d);
      if(z<(lateCity()?(out.get(i+j*W)?.[0]??ground[i+j*W]):ground[i+j*W]))continue;
      const val=pattern?.(r,s,i,j);
      if(val===false)continue;
      set(i,j,z,val?.[0]??chars[abs(i+3*j)%chars.length],val?.[1]??ink,(val?.[2]??l)+rng(-1.3,1.3),true);
    }
  }
  function block(x,y,z,w,h,b,ink=SLATE,top=STONE){
    let a=x-w/2,c=x+w/2,q=z-b/2,f=z+b/2;
    face([a,y,f],[c,y,f],[a,y+h,f],'##=:|',ink,9);
    face([c,y,q],[c,y,f],[c,y+h,q],':i/|',ink,6);
    face([a,y+h,q],[c,y+h,q],[a,y+h,f],'=+-:',top,11);
  }
  function arch(x,y,z,w,h,ink=accent,l=13){
    const arc=[];
    for(let j=0;j<=30;j++)arc.push([x+w*cos(j*Math.PI/30),y+h*sin(j*Math.PI/30),z]);
    chain(arc,'|+/i',ink,l);
  }
  function ring([x,y,z],r,ink,l,steps=96){
    for(let j=0;j<steps;j++){
      const a=TAU*j/steps,k=r*cos(a)/sqrt(3);
      dot([x+k,y+r*sin(a),z-k],j%4?'+':'o',ink,l);
    }
  }
  const towers=[[-26.6,26.6],[26.6,26.6],[26.6,-26.6],[-4.85,26.85],[4.85,26.85]];
  function addFace(){
    // Neither the host's variation stream nor Studio data belongs to the event.
    const hostStream=rng;
    rng=randomStream(hash32(SCENE_SEED+331));
    const ctx={out,ground,rng:randomStream(hash32(SCENE_SEED+330)),set,dot,line,chain,face,block,arch,ring};
    if(abyssFace==='A')weavePlate(ctx);
    else if(abyssFace==='C')choirPlate(ctx);
    else visitorPlate(ctx);
    rng=hostStream;
  }
  if(lateCity()||experiment&&id===3) {
    if(lateCity())cityRelief({id,out,ground,accent,rng,set,dot,line,chain,face,block,arch,ring});
    if(experiment)addFace();
    out.shade=new Set();
    function shade(i,d){
      const v=floor(i/W),h=(d-(v-origin)/V)/3-2;
      if(h<.82)return;
      const to=i+round(h*3.4)+round(h*4.4)*W;
      if(!out.has(to)&&!scene.wet[to]&&abs(ground[to]-(floor(to/W)-origin)/V-6)<.07)out.shade.add(to);
    }
    for(const [i,[d]] of out)shade(i,d);
    for(const home of Object.values(map.buildings)){
      // Shadow footprint derived from the permanent plot, not Studio materials.
      for(let x=-3;x<=3;x+=.12)for(let z=-2.5;z<=2.5;z+=.12){
        const [u,v,d]=worldPoint(home.x+x,7+cityLift(home.id),home.z+z);
        shade(round(v)*W+round(u),d);
      }
    }
    // Reflections of the new silhouettes only on uncovered moat cells.
    const gleams=[];
    for(const [i,[d,ch,ink,l]] of out){
      const v=floor(i/W),height=(d-(v-origin)/V)/3;
      if(height<2.6||rng()>.41)continue;
      const j=round(v+4*V*height),k=j*W+i%W+round(sin(j*.91)*2+rng(-1,1));
      if(scene.wet[k]&&!out.has(k))gleams.push([k,[ground[k],j%3?'~':'=',ink,l*.57,false]]);
    }
    for(const [k,item] of gleams)out.set(k,item);
    return out;
  }
  if(id===5){
    const receivers=[...towers,[-7.62,-12.39]];
    for(const [x,z] of receivers){
      const h=x===-7.62?20:12;
      for(let j=0;j<3;j++){
        const w=3.45-.83*j;
        block(x,h+j*1.14-1,z,w,1.22,w,SLATE,accent);
        line([x-w/2,h+j*1.14,z+w/2],[x+w/2,h+j*1.14,z+w/2],'[]==:===',accent,13);
      }
      for(const i of [-1,0,1]){
        const a=x+i*.7,m=h+6-abs(i)*2;
        line([a,h+2,z],[a,m,z],'!|',STONE);
        line([a-.61,m-.57,z],[a+.61,m-.57,z],'=+');
        dot([a,m,z],'#',accent,15);
      }
    }
    for(const [a,b] of [[0,3],[3,4],[4,1],[1,2],[3,5],[5,2]]){
      const high=i=>[receivers[i][0],i===5?24:16,receivers[i][1]];
      for(let j=0;j<2;j++)for(let k=0;k<=210;k++){
        const p=lerp3(high(a),high(b),k/210);
        p[1]-=(j+2)*sin(k/210*Math.PI);
        dot(p,k%13?'=':'#',k%13?SLATE:accent,k%13?11:15);
      }
    }
    chain(relay,'=:=::+==',accent,9);
    for(const p of relay)block(...p,.4,.32,.4,accent);
    for(let j=-22;j<=22;j+=2)for(const side of [-1,1]){
      const y=3.6+j%3*.12;
      chain([[j,y,side*26+.8],[j+1,y,side*26+.8],[j+1,y+.69,side*26+.8],[j+2,y+.69,side*26+.8]],'=:=+:',accent,10);
    }
  }
  if(id===1){
    for(const r of [2.4,3.73,3.96,5.1])ring(solar,r,r===3.73?STONE:accent,14,180);
    for(let i=0;i<32;i++){
      const a=i/32*TAU;
      const spoke=r=>[solar[0]+r*cos(a)/sqrt(3),solar[1]+r*sin(a),solar[2]-r*cos(a)/sqrt(3)];
      line(spoke(i%2?3.9:2.4),spoke(i%4?5.4:6.4),'i+:',accent,12);
    }
    for(const [x,z] of towers){
      for(const j of [-1,0,1]){
        const y=16-2*abs(j);
        line([x+j,10,z],[x+j,y,z],'|i!');
        ring([x+j,y,z],j?.56:1,accent,14);
      }
      for(const k of [1.1,1.42,1.71])arch(x,6,z+2.25,k,2.7,accent,11);
    }
    for(let j=0;j<3;j++)arch(0,5.4,28.2,2.5+j*.35,4+j*.65);
    for(const z of [29,33])for(const x of [-2.2,2.2]){
      block(x,1,z,.25,4,.25,STONE);
      ring([x,5.7,z],.73,accent,15);
    }
    for(let j=-22;j<23;j+=3)if(abs(j)>6)arch(j,3.4,26.8,1.25,1.49,accent,10);
  }
  if(id===2){
    function tree(x,y,z,h,r){
      function branch(p,len,k,dx,dz){
        const q=[p[0]+dx*len,p[1]+len,p[2]+dz*len];
        for(let i=-k;i<=k;i++)line([p[0]+i*.12,p[1],p[2]],q,'//|Y:',i===k?LEAF:BARK,8+i);
        if(k>0)for(const a of [-1,1])branch(q,len*.68,k-1,dx*.32+a*rng(.25,.97),rng(-.5,.5));
        else for(let j=0;j<170;j++){
          const a=rng(0,TAU),b=rng(.1,r);
          dot([q[0]+b*cos(a),q[1]+rng(-.6,.6)+.45*(r-b),q[2]+b*sin(a)],'v/}Y;*'[j%6],j%4?LEAF:accent,9+j%6);
        }
      }
      branch([x,y,z],h*.4,3,rng(-.19,.19),.04);
      for(let j=0;j<8;j++)line([x,y+h*.32,z],[x+rng(-2,2),y,z+rng(-1,1)],'|Y/',BARK,10);
    }
    for(const [x,z] of towers)tree(x,7,z,12,2.1);
    tree(-7.6,14,-12,14,2.9);
    // Heavy asymmetric boughs follow the two outward faces of the wall.
    for(const s of [-1,1])for(let i=0;i<5;i++){
      const x=s*(8.4+3.45*i),z=27;
      for(let j=0;j<6;j++){
        chain([[x,2,z+j*.09],[x+s*.82,4.3,z+j*.07],[x+s*2.7,5.1+j*.35,z]],'|/Y',j%3?BARK:LEAF,11);
      }
      for(let j=0;j<133;j++){
        const a=rng(.2,3.8);
        dot([x+s*a,6+sin(a)*.5+rng(-.65,.76),z+rng(-.6,.6)],'v|Y*'[j%4],j%4?LEAF:accent,10+j%5);
      }
    }
    for(const j of [-18,-10,11,19])tree(j,2,27,9,1.53);
    for(const x of [-2.4,2.4]){
      for(let j=0;j<8;j++)chain([[x,0,33+j*.12],[x+.23,2+j*.2,31],[x,1,27+j*.1]],'/v|Y',j%3?BARK:LEAF,12);
    }
    tree(2.62,0,30,7.8,1);
  }
  if(id===3){
    for(const [x,z,y] of [[-7.62,-12.39,21],[4.85,26.85,13],[26.6,-26.6,12]]){
      for(let j=0;j<5;j++){
        const k=y-j*1.25,a=x-2.6+rng(-1,1),b=z+3.1;
        face([a,k,b],[a+5.4,k,b],[a,k+.74,b],'    .',INK,2);
        line([a,k,b],[a+5,k,b],'::?/>',accent,9);
        block(a+6.6+j*.4,k+2,b,2.2+rng(),.66,1.51,SLATE,accent);
      }
      for(let j=0;j<59;j++)dot([x+rng(-6,6),y+rng(1,6),z+rng(-2,2)],'0?+>'[j%4],accent,12);
    }
    for(let j=0;j<12;j++)block(-6+j*.55,9+j*.63,30,.63,.24,1.4,SLATE,accent);
    for(let j=0;j<4;j++)arch(.2,17,30,1.7+j*.16,3+j*.15,j?SLATE:accent);
    for(let j=0;j<4;j++)block(-3+j*.49,5+j*.46,33,.52,.32,1,SLATE,accent);
  }
  if(id===4){
    function cypress(x,z,h){
      for(let j=0;j<h*105;j++){
        const t=rng(),a=rng(0,TAU),w=sin(t*Math.PI)**.62*(1.02-t*.46);
        dot([x+w*cos(a),2+t*h,z+w*sin(a)],j%2?'!':'|',j%22?SLATE:accent,j%22?4:11);
      }
    }
    for(const x of [-1,1]){
      for(const j of [9,12,16,19,22]){
        cypress(x*j,26.91,11+rng(1,6));
        for(let i=0;i<3;i++)arch(x*j,3.5,27.39,.86+i*.17,2.74+i*.62,accent,12);
        line([x*j,3.5,27.47],[x*j,7.23,27.47],'i|:',accent,14);
        block(x*j,2.05,27,.93,1.73,.54,STONE);
        arch(x*j,3,27.34,.4,.64);
      }
      for(const z of [29,31.5,34]){
        block(2.52*x,.1,z,.77,3.12,.76);
        block(2.52*x,3.22,z,.91,.32,.93,STONE,accent);
      }
    }
    for(let i=0;i<7;i++){
      const sx=-14+i*2.35;
      if(abs(sx+7)<2.5)continue;
      block(sx,2,-3.11,1.85,1.83,1.48,SLATE);
      arch(sx,3.7,-2.36,.87,.96,accent,12);
      cypress(20.8,-20+i*1.82,7+rng(2,7));
      arch(0,3.2,27+i*1.04,2.4,3.9,i%2?STONE:accent,11);
    }
    for(const [x,z] of [...towers,[-7.6,-12.39]]){
      const h=x===-7.6?18:10;
      for(let i=-2;i<=2;i++){
        const a=x+i*.74;
        block(a,h-3,z,.53,7-abs(i)*1.3,.7);
        line([a,h-2,z+.4],[a,h+4-abs(i)*1.3,z+.4],'i|:',accent,11);
        arch(a,5,z+2.24,.34,1.75,accent,11);
      }
    }
  }
  if(id===6){
    function cordon(x,z,y,w,h){
      const a=x-w/2,b=x+w/2;
      for(const i of [-1,1]){
        const v=i<0?y:y+h;
        face([a,v,z],[b,v+i*h,z],[a,v+.58,z],'#=/|',BARK,12);
        line([a,v+.53,z],[b,v+i*h+.53,z],'/x:#',accent,11);
      }
      for(let j=0;j<90;j++){
        const a=rng(0,TAU),b=rng(.01,.65);
        dot([x+b*cos(a),y+h/2+.24+b*sin(a),z+.11],'x%:#'[j%4],accent,13);
      }
    }
    for(const [x,z] of [...towers,[-7.6,-12.39]]){
      const h=x===-7.6?18:10;
      line([x-2,h,z+2.25],[x+2,h,z+2.25],'=|',BARK);
      face([x-1.6,h,z+2.25],[x+1.6,h,z+2.25],[x-1.6,h-6.2,z+2.25],'//:%',FLAG,8,
        (a,b)=>b>.75+.22*abs(cos(a*11))?false:null);
      cordon(x,z+2.34,h-4.4,3.8,3.51);
      for(const j of [-1,1]){
        for(let i=0;i<4;i++)line([x+j*.34+i*.12,h-1,z],[x+j*2+i*.12,h+5,z],'|/x',BARK,11);
        chain([[x+j*2,h+5,z],[x+j*2,h+3.1,z],[x+j*3,h+2,z]],'x:|',accent);
      }
      for(let i=0;i<300;i++){
        const t=rng(),k=sin(t*15)*.71+rng(-1.5,1.5);
        dot([x+k,2+t*h,z+2.4],'.:o%x'[i%5],i%4?FLAG:accent,9+rng(0,5));
      }
    }
    block(-2.11,2,29.55,.18,2.92,.17,BARK);
    block(-2.11,4.92,29.55,.47,.54,.5,GOLD);
    for(const x of [-2.7,2.7])for(const z of [29,33,36,39]){
      block(x,2,z,.17,2,.17,BARK);
      cordon(x,z+.15,2.4,1.92,1.37);
    }
    for(let i=-21;i<=21;i+=3)if(abs(i)>6)cordon(i,26.86,3,2.91,1.33);
  }
  if(id===7){
    const x=26.6,z=26.6;
    for(let i=0;i<5;i++)block(x,9+i*1.63,z,4.14-i*.37,1.65,4.14-i*.37,i%2?STONE:SLATE,accent);
    block(x,17,z,4.41,.63,4.41);
    block(x,17.63,z,2.9,2.51,2.9,GOLD,ICE);
    for(let j=0;j<9;j++)block(x,20+j*.35,z,4.02-j*.45,.37,4.02-j*.45,SLATE,accent);
    for(const s of [-1,1]){
      for(let j=0;j<12;j++){
        if(s<0&&j<9)continue;
        const X=s*(3.52+j*1.48);
        block(X,.05,30,.19,2.35,.24,BARK);
        block(X,.05,28.5,.19,2.35,.24,BARK);
        block(X,1.77,29.3,1.42,.25,2.64,BARK,SOIL);
        line([X-.72,2.27,30],[X+.72,2.27,30],'=-~',ICE,11);
      }
      for(let j=0;j<3;j++)line([s*3,2+j*.24,27.15],[s*24,2+j*.24,27.15],'=-~',accent,12);
      for(const p of [5,14]){
        const a=p*s;
        face([a,2.11,14],[a+2*s,2.11,14],[a,2.11,25],'~=-.',accent,8);
        for(let k=0;k<3;k++)block(a+s,2.14,20.6+k*.44,2.42,.1,.4,BARK,SOIL);
      }
      const a=s*5;
      line([a,8,27],[a,17,27],'|',STONE);
      for(let i=0;i<6;i++)line([a,16-i*.85,27],[a+s*(i*.51+.22),16-i*.85,27],'=~',accent,14);
    }
    for(const [x,z] of towers)for(let k=0;k<4;k++)block(x,7.6+k*.55,z,4.46,.17,4.46,accent,ICE);
    for(let j=0;j<1300;j++){
      const a=rng(-22,22),v=31.28+rng(0,2.57);
      dot([a,.12,v],j%4?'~':'=',j%7?accent:ICE,7+rng(0,4));
    }
  }
  if(id===8){
    function tent(x,z,w,b,h,cloth){
      for(const s of [-1,1]){
        for(const t of [-1,1])block(x+s*w/2,2,z+t*b/2,.12,h,.12,BARK);
        const X=x+s*w/2,Y=h+2;
        face([x,Y+1.6,z-b/2],[X,Y,z-b/2],[x,Y+1.6,z+b/2],'//%|',cloth,12,
          (r,k)=>floor(k*7)%2?['|',STONE,12]:null);
        for(let j=0;j<7;j++){
          const a=z-b/2+j*b/7;
          face([X,Y,a],[X,Y,a+b/7],[X,Y-.66,a],'V|/',j%2?STONE:cloth,11,(r,t)=>t>1-abs(r-.5)?false:null);
        }
        line([x,Y+1.6,z+s*b/2],[X,Y,z+s*b/2],'//',SOIL);
      }
      block(x,2,z,w*.84,.97,b*.85,BARK,SOIL);
      line([x,3+h,z],[x,4.7+h,z],'|',BARK);
      chain([[x,4.7+h,z],[x-1,4.42+h,z],[x,4.15+h,z]],'%%',accent);
    }
    for(const s of [-1,1]){
      tent(s*5,36,4.8,3.48,2.8,s<0?FLAG:accent);
      tent(s*5.4,38.99,4.8,1.86,2.44,s<0?accent:LEAF);
      tent(s*13,23.5,6.6,3.14,2.53,accent);
      tent(s*9.7,3,4,4,2.83,FLAG);
      for(const j of [9,15,21]){
        block(s*j,2.05,27,.16,5.29,.17,BARK);
        for(let i=0;i<=54;i++){
          const t=i/54;
          dot([s*(j-6+t*6),7.3-1.43*sin(Math.PI*t),27.22],i%9?'=':'O',i%9?BARK:GOLD,13);
        }
      }
      for(const z of [44,48]){
        const x=s<0?-2.7:5.54;
        if(!freeStop(map,{left:x-1.36,right:x+1.36,far:z-1.55,near:z+1.55}))continue;
        block(x,2.55,z,2.22,1.13,3.04,BARK,accent);
        for(const k of [-1,1])ring([x+1.1,2.64,z+.8*k],.66,SOIL,14);
      }
    }
    for(const z of [35,39])for(let i=0;i<=80;i++)dot([i*.12-4.8,7.32-1.34*sin(i*Math.PI/80),z],i%8?'=':'o',i%8?BARK:accent,13);
  }
  // Reflect only into cells marked wet by the original terrain.
  const echoes=[];
  for(const [i,[d,ch,ink,l]] of out){
    const v=floor(i/W),y=(d-(v-origin)/V)/3;
    const k=round(v+4*V*y)*W+i%W+round(1.45*sin(v*1.61));
    if(y>0&&scene.wet[k]&&!out.has(k)&&rng()<.54)echoes.push([k,[ground[k],ch===' '?'~':ch,ink,l*.57,false]]);
  }
  for(const [k,val] of echoes)out.set(k,val);
  if(experiment)addFace();
  return out;
}
// Only occupied tiles are rasterised. Bound memory even across repeated changes.
function paintPlate(g,cam,s){
  const key=reliefKey(worldMode)+'/'+daylight;
  const w=48,h=32,sy=6.25,sx=4;
  if(!prints.has(key)){
    const chunks=new Map();
    const plate=plateFor(worldMode);
    for(const [i,[d,ch,ink,l,solid,bed]] of plate){
      const x=i%W,y=floor(i/W),a=floor(x/w)*w,b=floor(y/h)*h,n=b*W+a;
      if(!chunks.has(n)){
        const c=canvasFor(w*sx,h*sy);
        chunks.set(n,{a,b,c,ctx:c.getContext('2d'),cells:[]});
      }
      const tile=chunks.get(n);
      if(solid){
        tile.ctx.fillStyle=bed===1?'#050512':bed===2?(daylight?'#173856':'#0a1c31'):bed===3?(daylight?'#433d38':'#201c20'):bed===4?(daylight?'#26382a':'#0d1915'):bed===5?(daylight?'#292634':'#171525'):backdrop;
        tile.ctx.fillRect((x-a)*sx,(y-b)*sy,sx,sy+.6);
      }
      if(ch!==' ')tile.cells.push([ch,x-a,y-b,ink,l]);
    }
    if(daylight&&plate.shade)for(const i of plate.shade){
      const x=i%W,y=floor(i/W),a=floor(x/w)*w,b=floor(y/h)*h,n=b*W+a;
      if(!chunks.has(n)){
        const c=canvasFor(w*sx,h*sy);
        chunks.set(n,{a,b,c,ctx:c.getContext('2d'),cells:[]});
      }
      const g=chunks.get(n).ctx;
      g.fillStyle='#070e1f70';g.fillRect((x-a)*sx,(y-b)*sy,sx,sy+.3);
    }
    const lookup=reliefAtlas();
    for(const tile of chunks.values()){

      for(const [ch,x,y,ink,l] of tile.cells){
        const glyph=lookup(ch,tables[daylight][ink*16+clamp(round(l*1.18),1,15)]);
        const size=glyph.size*.59;
        tile.ctx.drawImage(glyph.sheet,glyph.x,glyph.y,glyph.size,glyph.size,(x+.5)*sx-size/2,(y+.5)*sy-size/2,size,size);
      }
      delete tile.cells;
    }
    // At village scale the marks fit on one half-size sheet. A pan now
    // needs a single source crop instead of dozens of resampled tiles.
    const all=[...chunks.values()];
    const a=min(...all.map(t=>t.a)),b=min(...all.map(t=>t.b));
    const dx=max(...all.map(t=>t.a))-a+w,dy=max(...all.map(t=>t.b))-b+h;
    const c=canvasFor(dx*sx/2,dy*sy/2),ctx=c.getContext('2d');
    for(const t of all)ctx.drawImage(t.c,(t.a-a)*sx/2,(t.b-b)*sy/2,w*sx/2,h*sy/2);
    chunks.overview={a,b,c,dx,dy};
    if(prints.size>=3){
      const first=prints.keys().next().value,stale=prints.get(first);
      stale.overview.c.width=0;
      for(const tile of stale.values())tile.c.width=0;
      prints.delete(first);
    }
    prints.set(key,chunks);
  }
  if(cam.sy<3.6){
    const {a,b,c,dx,dy}=prints.get(key).overview;
    g.drawImage(c,cam.ox+a*cam.sx,cam.oy+b*cam.sy,dx*cam.sx,dy*cam.sy);
    return;
  }
  for(const {a,b,c} of prints.get(key).values()){
    const x=cam.ox+a*cam.sx,y=cam.oy+b*cam.sy;
    if(x>cam.w||y>cam.h||x+w*cam.sx<0||y+h*cam.sy<0)continue;
    g.drawImage(c,x,y,w*cam.sx,h*cam.sy);
  }
}
const duration=5.6;
const signalPhase=t=>ignition===null?0:clamp((t-ignition)/duration);
function signalPen(pen){
  function star(p,ink=GOLD,power=1,size=4,ch='*'){
    const [u,v,d]=worldPoint(...p);
    if(power<=0||!pen.visible(u,v,d+.96))return;
    pen.glow(u,v,size,power*.85,ink);
    pen.glyph(ch,u,v,ink,8+7*power,1.15+.72*power);
  }
  function mark(p,ch,ink,l=14,k=1.45){
    const [u,v,d]=worldPoint(...p);
    if(pen.visible(u,v,d+.78))pen.glyph(ch,u,v,ink,l,k);
  }
  function thread(A,B,q,chars,ink,l=15,k=1.45){
    const n=Math.ceil(max(1,8*hypot(...A.map((v,i)=>v-B[i]))));
    for(let i=0;i<=n*clamp(q);i++)mark(lerp3(A,B,i/n),chars[i%chars.length],ink,l,k);
    return lerp3(A,B,clamp(q));
  }
  function walker(p,ink,a){
    const [u,v,d]=worldPoint(...p);
    const step=sin(36*a)>0;
    ['o','/|\\',step?'/ >':'< \\'].forEach((row,j)=>{
      for(let i=0;i<row.length;i++){
        const x=u+(i-(row.length-1)/2)*1.97,y=v-7+2.7*j;
        if(pen.visible(x,y,d+2-j*.57))pen.glyph(row[i],x,y,ink,15,2.1);
      }
    });
    star([p[0]+.49,p[1]+1.07,p[2]],ink,.81,2.88);
  }
  return {star,mark,thread,walker};
}
function beacons(pen){
  if(inAbyss()&&abyssFace==='A'&&ignition===null)return weaveSignal(pen,0);
  if(lateCity()){
    const {star}=signalPen(pen);
    for(const [p,ink] of scene.sites.lamps)if(!daylight||ink!==GOLD)star(p,ink,.61,4.35);
    if([6,8].includes(hostLaw()))return;
  }
  if(lateCity()&&[2,3,5,7].includes(hostLaw()))return cityLamps(pen);
  const {star}=signalPen(pen),ink=18+hostLaw();
  switch(hostLaw()){
    case 1:star(lateCity()?sunSeat():solar,ink,.52,9);break;
    case 2:for(const p of [[-7,24,-12],[4.4,15,26],[2.65,5,30]])star(p,ink,.43,5,'Y');break;
    case 3:star([0,20,30],ink,.6,6,'?');break;
    case 4:for(const z of [29,31.5,34])star([-2.52,3.8,z],ink,.47,2,'i');break;
    case 5:for(const x of [-4.85,4.85,26.6,-26.6])star([x,18,26.85],ink,.58,3.4,'+');break;
    case 6:for(const x of [-4.85,4.85,26.6,-26.6])star([x,7.6,29.24],ink,.65,4.45,'X');break;
    case 7:star([27.84,19,28.08],ICE,1,7);star([27.84,19,28.08],ink,.67,12);break;
    case 8:for(const x of [-4,4])for(const z of [35,39])star([x,6.65,z],ink,.7,4.4,'o');
  }
}
function paintSignal(pen,t){
  const id=worldMode,p=signalPhase(t),ink=id?18+id:GOLD,L=lampOrigin;
  const {star,mark,thread,walker}=signalPen(pen);
  const phase=(a,b)=>clamp((p-a)/(b-a)),pulse=(at,w)=>max(0,1-abs(p-at)/w);
  if(inAbyss()){
    star(L,GOLD,phase(0,.06)*(.66+.34*pulse(.13,.15)),10);
    if(abyssFace==='A')return weaveSignal(pen,p);
    if(abyssFace==='C')return choirSignal(pen,p);
    return visitorSignal(pen,p);
  }
  if(lateCity()&&[2,3,5,7].includes(id))return citySignal(pen,p);
  const flash=phase(0,.09)*(1-.67*phase(.13,.41));
  star(L,GOLD,flash,7+flash*3);
  star([-1.37,2.16,33.85],GOLD,.76*flash,6);
  for(let i=0;i<10;i++){
    const a=-4.82+sin(i+5*p)*.41;
    mark([a,.12,32.13-i*.27],'~',GOLD,5+9*flash);
  }
  if(!id){
    star(L,GOLD,phase(.04,.31),6);
    star([-5.08,.32,31.1],GOLD,phase(.13,.49)*.6,4,'~');
  }
  if(id===1){
    const focus=lateCity()?sunSeat():solar;
    const windows=[[2.08,4.9,34.2],[4.85,8.2,29.4],receiver,[7.44,4.46,19.1],[-6.44,4.46,19.1],[17.44,4.46,14.1],[-20.56,4.46,3.1],[17.44,4.46,2.1]];
    windows.forEach((v,j)=>{
      if(lateCity()&&j>=2)v=[v[0],v[1]+cityLift(['mill','herbalist','baker','potter','cottage-west','cottage-east'][j-2]),v[2]];
      const start=.1+j*.052,h=phase(start,start+.09);
      star(v,ink,h,6);
      if(h&&p<.78)star(lerp3(v,L,phase(start+.09,.78)),ink,.8,2.4);
      const a=j*TAU/8;
      star([focus[0]+2.16*cos(a),focus[1]+3.74*sin(a),focus[2]-2.16*cos(a)],ink,h,3.7,'o');
    });
    star(L,ink,phase(.58,.8),9);
    star(focus,ink,phase(.73,.97),12);
    for(let j=0;j<13;j++){
      const a=j*Math.PI/12;
      const ray=r=>[focus[0]+r*cos(a)/sqrt(3),focus[1]+r*sin(a),focus[2]-r*cos(a)/sqrt(3)];
      if(p>.72)thread(ray(4),ray(j%2?7:9),phase(.72,1),'i+',ink);
    }
  }
  if(id===2){
    const root=[2.5,2.97,30],shoulder=[2.63,4.35,30];
    const q=phase(.08,.47);
    star(thread([-2.03,2.25,34.2],root,q,'/Yv',ink),ink,q,3);
    thread(root,shoulder,phase(.44,.62),'Y|',ink);
    for(const s of [-1,1]){
      const arm=[2.63+s*1.25,5.1,30-s*.44];
      thread(shoulder,arm,phase(.6,.79),'/Y',ink);
      thread(root,[2.52+s*.63,1.5,30-s*.6],phase(.45,.7),'Y/',ink);
      for(let j=0;j<4;j++){
        const bud=[arm[0]+s*(j-1),arm[1]+.9+j%2*.9,arm[2]+j*.46];
        const h=phase(.7+j*.04,.86+j*.04);
        if(h)star(thread(arm,bud,h,'Yv',ink),ink,h,3.16,'*');
      }
    }
    star([2.63,5.08,30],ink,phase(.71,.91),2,'O');
    if(p>.73)mark([2.63,5.09,30],'O',ICE,15,2.65);
  }
  if(id===3){
    const a=phase(.09,.4),b=phase(.35,.76);
    for(let j=-9;j<=9;j++){
      const r=sin(j*3.1+p*7)*.23;
      if(a)thread([-2.36+r,5+j*.25*a,34.94],[-1.83+r,5+j*.25*a,34.94],1,'###',INK,2,2);
      mark([-1.78+r,5+j*.25*a,34.95],'>',ink,15);
    }
    for(let j=0;j<30*b;j++){
      const z=34.3-j*.17;
      thread([-.8,8.1+j*.31,z],[2.16,8.1+j*.31,z],1,j%3?'::=':'##+',ink,15-phase(.79,1)*7);
    }
    star([2.16,8.1+b*9.3,34.3-b*5.1],ink,b,7,'?');
  }
  if(id===4){
    const q=phase(.1,.91),a=q*4;
    const pos=k=>[-1.05+.33*k,2.24,34.4-1.72*k];
    for(let j=0;j<=4;j++)if(a>=j)star(pos(j),ink,.91,3,'+');
    if(q>0&&q<1){
      const at=pos(floor(a)+clamp((a%1-.22)/.78));
      star([at[0],3.18,at[2]],ink,.47,4.4,'i');
      walker(at,ink,q);
    }
  }
  if(id===5){
    const a=phase(.06,.9)*(relay.length-1);
    for(let j=0;j<a;j++){
      const q=clamp(a-j),power=max(.17,1-abs(a-j-1)*.52-phase(.87,1));
      const end=thread(relay[j],relay[j+1],q,'++=:#===',ink,8+power*7,1.7);
      star(end,ink,power,4,'#');
    }
    star(receiver,ink,phase(.84,.94),9,'#');
  }
  if(id===6){
    const z=36.2-2.24*phase(.03,.25)-5.44*phase(.33,.56);
    const pos=[-1.11,2.36,z],target=[-2.11,5.08,29.55];
    if(p<.74)walker(pos,STONE,p);
    if(p>.21&&p<.71)star([-1.03,3.64,z],ink,.77+.23*sin(p*62),5,'X');
    star(L,ink,pulse(.26,.12),6);
    star(target,ink,phase(.6,.69),5,'x');
    if(p>.69)star(lerp3(target,receiver,phase(.69,.85)),ink,.8,3);
    if(p>.84){
      star(receiver,ink,phase(.84,.91),7,'x');
      for(const i of [-1,1])thread([-21.35,4.4-i,14.31],[-19.75,4.4+i,14.31],phase(.84,.99),'x%/',ink,15,2);
    }
  }
  if(id===7){
    const q=phase(.12,.77),wave=[-5.1-q*7,1.02,31.78-q*3.93];
    for(let j=0;j<6;j++){
      const v=[wave[0]+j*.41,wave[1],wave[2]+j*.16];
      star(v,ink,(1-j*.15)*phase(0,.21)*(1-.83*phase(.74,.97)),4.6,'~');
      thread([v[0]-1,.32,v[2]],[v[0]+1,.32,v[2]],1,'~~=-',ink,14-j);
    }
    for(let j=0;j<=48;j++){
      const a=j*Math.PI/48;
      if(q>0)mark([wave[0]+2.2*cos(a),.3,wave[2]+2.49*sin(a)],'+',ICE,7+8*pulse(.55,.28));
    }
    const h=phase(.74,.97);
    if(h)star(thread([-12.1,.52,27.28],[-12.1,4.5,27.28],h,'~=',ink),ink,.74,5);
  }
  if(id===8&&lateCity()){
    const path=[[1.92,2.36,46],[0,2.36,41],[0,2.36,30],...scene.sites.route];
    for(let j=0;j<4;j++){
      const u=phase(.06+j*.06,.81+j*.06)*(path.length-1),k=min(path.length-2,floor(u));
      const a=lerp3(path[k],path[k+1],u-k);
      walker(a,SOIL,u);star([a[0],3.7,a[2]],ink,.92,4,'o');
    }
    return;
  }
  if(id===8){
    for(let j=0;j<4;j++){
      const q=phase(.14+j*.055,.83+j*.055);
      if(!q)continue;
      const a=[j%2?.74:-.66,2.14,47-j*.89-(24-j*2.7)*q+.12*sin(40*q)];
      walker(a,SOIL,q);
      star([a[0]+.47,3.33,a[2]],ink,1,4.9,'o');
    }
    for(let j=0;j<3;j++){
      const h=phase(.42+.15*j,.57+.15*j);
      star([j%2?3.7:-3.7,5.28,41-j*4.48],ink,h,4,'o');
    }
    const q=phase(.72,.95);
    if(q)for(let j=0;j<32*q;j++){
      const x=-2-j*.17;
      thread([x,6.3,10],[x,4.78,13],1,'//%|',j%8<4?ink:STONE);
      if(j%8===0)star([x,4.77,13],ink,.68,3);
    }
  }
}
