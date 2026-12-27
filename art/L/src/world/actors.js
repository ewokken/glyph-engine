"use strict";
// Entity positions are map X/Z, independent of resolution, camera and weather.
const climates=['Ясно','Дождь','Ветер','Обратный дождь'];
// Each route is a walk along connected segments of the town street graph.
const routes=[
  [[-7,-5],[-7,6],[0,6],[0,39]],
  [[11,-7],[11,6],[0,6],[0,21],[9,21],[9,19.5]],
  [[-19,3.5],[-19,6],[-13,6],[-13,15],[-19,15]],
  [[19,2.4],[19,6],[13,6],[13,15],[19,15]],
  [[-8,19.5],[-8,21],[0,21],[0,6],[11,6]],
  [[-19,6],[19,6]],
  [[0,41],[0,6],[-13,6],[-13,21],[13,21]],
  [[-14,41],[0,41],[13,41]]
];
function walkers(){
  return routes.map((path,i)=>({
    path,x:path[0][0],z:path[0][1],to:1,dir:1,step:0,
    ink:[FLAG,ICE,LEAF,GOLD,MAGIC,SLATE,BARK,RUNE][i],
    costume:i%4,speed:1.55+i%3*.55
  }));
}
function walk(a,distance){
  a.step+=distance*5.7;
  while(distance>0){
    const [x,z]=a.path[a.to],dx=x-a.x,dz=z-a.z,len=hypot(dx,dz);
    if(len>distance){a.x+=dx*distance/len;a.z+=dz*distance/len;return}
    a.x=x;a.z=z;distance-=len;
    if(a.to===0||a.to===a.path.length-1)a.dir*=-1;
    a.to+=a.dir;
  }
}
function townsfolk(pen,a){
  const [u,v,d]=worldPoint(a.x,(a.level??deck)+.1,a.z);
  const stride=sin(a.step),bob=.55*abs(stride);
  const hats=[' /^\\ ',' _^_ ',' ___ ',' /#\\ '];
  const coats=['/#%\\','/||\\','/==\\','/x:\\'];
  const k=a.worker&&lateCity()?1.63:1.42;
  function row(chars,j,ink,shift=0){
    for(let i=0;i<chars.length;i++){
      if(chars[i]===' ')continue;
      const x=u+(i-(chars.length-1)/2+shift)*k,y=v-j*k-bob;
      if(pen.visible(x,y,d+(v-y)/(2*V)+.55))pen.glyph(chars[i],x,y,ink,15,k,d+(v-y)/(2*V)+.55);
    }
  }
  if(pen.visible(u,v-4,d+1.6))pen.glow(u,v-4,2.4,.95,INK,d+1.6);
  row(a.busy?'_vv_':a.worker?'_^^_':hats[a.costume],6,a.ink);
  row('(o)',5,GOLD);
  if(!a.worker&&a.costume===0){
    for(let j=1;j<=7;j++)row(j===7?'^':'|',j,ICE,2.77);
  }
  if(!a.worker&&a.costume===1)row('o=o',6.9,ICE);
  if(!a.worker&&a.costume===3)row('[#]',3.3,BARK,-2.36);
  row(coats[a.costume],4,a.ink);
  if(a.load){
    row(a.load,4,a.cargo,-2.36);
    row('[_]',3,BARK,-2.36);
  }else if(a.worker){
    const swing=sin(a.step*.45);
    row('/',3,BARK,2.1);
    row(swing>0?'T':'Y',4+swing,SOIL,2.8);
  }
  row(a.worker?'[=]':'|:|',3,a.ink);
  row(a.costume===1?'====':'/X\\',2,a.ink);
  row(stride>0?'/ |':'| \\',1,ICE,stride*.25);
  row('_',0,BARK,stride*1.35);
  row('_',0,BARK,-stride*1.35);
}
function population(map){
  const residents=walkers();
  residents.forEach((a,i)=>walk(a,[12,6,9,17,5,21,6,13][i]));
  const workers=map.farms.flatMap(f=>[f.left+2.6,f.right-2.6].map((x,i)=>({
    worker:true,ink:i?BARK:GOLD,costume:2,speed:.78,dir:1,step:0,to:1,
    x,z:44,path:[[x,44],[x,50],[x+1,50],[x+1,44]]
  })));
  workers.forEach((a,i)=>walk(a,i*2.7));
  const {left,far}=map.pen;
  const goats=Array.from({length:3},(_,i)=>{
    const x=left+1.65+i*2.88,z=far+1.4;
    return {x,z,path:[[x,z],[x+.97,z+.53],[x+1.38,z+2.25],[x-.4,z+1.76]],
      to:1,dir:1,step:0,wait:i*.93,speed:.58+i*.06,facing:i%2?-1:1,ink:[ICE,SOIL,STONE][i]};
  });
  const rabbits=[[-8,54],[-14,56],[19,53]].map(([x,z],i)=>({
    id:'hare-'+i,x,z,dir:1,wait:i*.76,leap:0,speed:0,rng:map.seed+577*i,
    shelter:map.refuges[i],lift:0,dx:1,dz:0
  }));
  return {rabbits,residents,workers,goats};
}
// One prevailing wind. Integrate its velocity so the direction of travel
// stays constant even after hours of running the simulation.
function gust(t){return .67+.22*sin(t*.73)+.11*sin(t*1.17)}
function windPhase(t){return .67*t-.22/.73*cos(.73*t)-.11/1.17*cos(1.17*t)}
function advance(map,actors,pointer,dt,weather=0,t=0){
  for(const a of actors.residents)walk(a,dt*a.speed*(weather===1?1.5:1));
  if(!actors.work)for(const a of actors.workers)walk(a,dt*a.speed);
  for(const a of actors.goats){
    if(a.wait>0){a.wait-=dt;continue}
    const u=a.x-a.z,to=a.to;
    walk(a,dt*a.speed);
    a.facing=a.x-a.z>=u?1:-1;
    if(to!==a.to)a.wait=1.5+sin(a.step)*.65;
  }
  for(const a of actors.rabbits){
    const random=()=>((a.rng=(Math.imul(a.rng,1664525)+1013904223)>>>0)/4294967296);
    a.lift+=((weather===3?2.3+sin(t*2+a.x*.3):0)-a.lift)*min(1,dt*4);
    const [mx,mz]=pointer?onPlane(pointer.u,pointer.v+2*detail,deck+.2+a.lift):[0,0];
    const dist=pointer?hypot(a.x-mx,a.z-mz):Infinity;
    const flee=dist<6;
    a.wait-=dt;
    if(weather===1||flee){
      let vx,vz;
      if(flee){
        vx=a.x-mx;vz=a.z-mz;
        if(dist<.2)vx=a.dir;
      }else{
        vx=a.shelter[0]-a.x;vz=a.shelter[1]-a.z;
      }
      const mag=hypot(vx,vz);
      a.dx=vx/(mag||1);a.dz=vz/(mag||1);a.speed=mag<.18?0:flee?8:4;a.wait=.12;
    }else if(a.wait<=0){
      const angle=random()*TAU;
      a.dx=cos(angle);a.dz=sin(angle);a.speed=3+random()*2;
      a.wait=.6+random()*1.05;
    }
    const step=a.speed*dt*(weather===2?.52:weather===3?.34:1);
    const nx=a.x+step*a.dx,nz=a.z+step*a.dz;
    const valid=(x,z)=>(x<map.pen.left-.45||x>map.pen.right+.45)&&abs(x)<22&&z>51&&z<58&&ground(map,x,z)===MEADOW;
    if(valid(nx,nz)){a.x=nx;a.z=nz}
    else if(valid(nx,a.z))a.x=nx;
    else if(valid(a.x,nz))a.z=nz;
    else a.wait=0;
    a.dir=a.dx-a.dz>=0?1:-1;
    a.leap+=step*1.56;
    if(a.wait<=.1||!a.speed){
      if(a.speed)a.wait=(weather===2?2:1)*(.5+random()*2);
      a.speed=0;a.leap=0;
    }
  }
}
// Heights relative to a standing citizen (7 rows at 1.42 cells).
const hareScale=1,goatScale=1.16;
function goat(pen,a,t){
  const [u,v,d]=worldPoint(a.x,deck+.12,a.z);
  const grazing=a.wait>0,step=grazing?0:sin(a.step)*.34;
  function mark(ch,i,j,ink=a.ink){
    const x=u+i*goatScale*a.facing,y=v-j*goatScale;
    const depth=d+(v-y)/(2*V)+.46;
    pen.glyph(ch,x,y,ink,15,goatScale,depth);
  }
  const neck=grazing?1.26+.2*cos(5*t):3.1;
  mark('~',-2.55,3.15);
  for(let i=-2;i<=1;i++){
    mark(i===-2?'(':i===0?'x':'#',i,2.1);
    mark(i===-2?'/':'_',i,3.1);
  }
  mark('o',2,neck);
  mark(a.facing===1?'>':'<',3,neck,SOIL);
  mark('v',2,neck-1.03,STONE);
  for(const sign of [-1,1]){
    mark(sign*a.facing>0?'/':'\\',2+sign*.63,neck+1.08,GOLD);
    mark('|',sign*1.38,1.08,SOIL);
    mark(sign*a.facing>0?'/':'\\',sign*(1.38+step),.08,STONE);
  }
}
function inhabitants(pen,actors,t,weather){
  for(const a of actors.goats)goat(pen,a,t);
  if(lateCity())cityPeople(pen,actors);
  else for(const citizen of actors.residents)townsfolk(pen,citizen);
  if(actors.work)for(const job of actors.work.jobs)townsfolk(pen,workPose(job,t));
  else for(const worker of actors.workers)townsfolk(pen,worker);
  for(const a of actors.rabbits){
    const [x,y,d]=worldPoint(a.x,deck+.2,a.z);
    function mark(ch,u,v,ink,value,k){
      if(pen.visible(u,v,d+(y-v)/(2*V)+.62))pen.glyph(ch,u,v,ink,value,k,d+(y-v)/(2*V)+.62);
    }
      const k=hareScale,jump=abs(sin(a.leap)),u=y-1.27*jump-a.lift*V*2;
      if(pen.visible(x,u-1,d+1))pen.glow(x,u-1,1.42,.84,INK,d+1);
      const sprite=jump>.44?['   //','  (o>','o%#/ ','/  L ']:['  \\| ','  (o>','o%#/ ',' /L  '];
      sprite.forEach((s,j)=>[...s].forEach((ch,i)=>{
        if(ch===' ')return;
        if(a.dir<0)ch=({'/':'\\','\\':'/','>':'<','(':')',L:'J'})[ch]||ch;
        mark(ch,x+(i-2)*k*a.dir,u+(j-sprite.length+1)*k,
          ch==='o'&&i>1?GOLD:STONE,j===3?11:15,k);
      }));
  }
}
