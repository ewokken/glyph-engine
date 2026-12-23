"use strict";
// Entity positions are map X/Z, independent of resolution, camera and weather.
const climates=['Ясно','Дождь','Ветер','Обратный дождь'];
// Each route is a walk along connected segments of the town street graph.
const routes=[
  [[-7,0],[-7,5],[0,5],[0,31]],
  [[8,-5.5],[8,5],[0,5],[0,15],[7,15],[7,14]],
  [[-14,1.4],[-14,5],[-10,5],[-10,15],[-14,15],[-14,11.4]],
  [[14,.4],[14,5],[10,5],[10,15],[14,15],[14,9.4]],
  [[-6,13.3],[-6,15],[0,15],[0,5],[8,5]],
  [[-14,5],[14,5]],
  [[0,31],[0,5],[-10,5],[-10,15],[10,15]],
  [[0,17],[0,32],[5,40.333]]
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
  const [u,v,d]=worldPoint(a.x,deck+.1,a.z);
  const stride=sin(a.step),bob=.55*abs(stride);
  const hats=[' /^\\ ',' _^_ ',' ___ ',' /#\\ '];
  const coats=['/#%\\','/||\\','/==\\','/@@\\'];
  const k=1.42;
  function row(chars,j,ink,shift=0){
    for(let i=0;i<chars.length;i++){
      if(chars[i]===' ')continue;
      const x=u+(i-(chars.length-1)/2+shift)*k,y=v-j*k-bob;
      if(pen.visible(x,y,d+(v-y)/(2*V)+.55))pen.glyph(chars[i],x,y,ink,15,k);
    }
  }
  if(pen.visible(u,v-4,d+1.6))pen.glow(u,v-4,2.4,.95,INK);
  row(hats[a.costume],6,a.ink);
  row('(o)',5,GOLD);
  row(coats[a.costume],4,a.ink);
  row('|#|',3,a.ink);
  row(a.costume===1?'====':'/X\\',2,a.ink);
  row(stride>0?'/ |':'| \\',1,ICE,stride*.25);
  row('_',0,BARK,stride*1.35);
  row('_',0,BARK,-stride*1.35);
}
function population(map){
  const residents=walkers();
  residents.forEach((a,i)=>walk(a,[12,6,9,17,5,21,6,13][i]));
  const hero={id:'traveller',x:-2.7,z:homeZ};
  const rabbits=[[-8,34],[8,33],[14,38]].map(([x,z],i)=>({
    id:'hare-'+i,x,z,dir:1,wait:i*.76,leap:0,speed:0,rng:map.seed+577*i,
    shelter:map.refuges[i],lift:0,dx:1,dz:0
  }));
  return {hero,rabbits,residents,lantern:0};
}
// One prevailing wind. Integrate its velocity so the direction of travel
// stays constant even after hours of running the simulation.
function gust(t){return .67+.22*sin(t*.73)+.11*sin(t*1.17)}
function windPhase(t){return .67*t-.22/.73*cos(.73*t)-.11/1.17*cos(1.17*t)}
function advance(map,actors,pointer,dt,weather=0,t=0){
  for(const a of actors.residents)walk(a,dt*a.speed*(weather===1?1.5:1));
  const h=actors.hero,ease=1-exp(-dt*6);
  const [hx,hy]=worldPoint(h.x,deck+.2,h.z);
  const near=pointer?clamp(1-hypot((hx+7*detail-pointer.u)*cell,hy-10*detail-pointer.v)/(22*detail)):0;
  actors.lantern+=ease*(near-actors.lantern);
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
    const valid=(x,z)=>abs(x)<17&&z>29&&z<42&&ground(map,x,z)===MEADOW;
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
const cloak=[
 '       _^_      ',
 '      /###\\     ',
 '     /#@@@#\\    ',
 '     |%@@@%|    ',
 '     /%%%%%\\    ',
 '    /@#M|M##\\   ',
 '   /@@#X|@M#|   ',
 '   |@#/M|#X#|   ',
 '  /@@//M|#M#\\   ',
 '  |@X///|#@M|   ',
 ' /@@/#/M|/#%\\   ',
 '/#//#/M/|#@M|   ',
 '~==##/M/|#%#\\   ',
 '   ^^==/^=^^    ',
 '      |   |     ',
 '     /_   L_    '
];

function inhabitants(pen,actors,t,weather){
  const {glyph,glow,visible}=pen;
  for(const citizen of actors.residents)townsfolk(pen,citizen);
  const {hero:h,rabbits}=actors;
  for(const a of [...rabbits,h].sort((a,b)=>a.x+a.z-b.x-b.z)){
    const [x,y,d]=worldPoint(a.x,deck+.2,a.z);
    const wind=weather===2?gust(t):.12;
    function mark(ch,u,v,ink,value,k){
      if(visible(u,v,d+(y-v)/(2*V)+1.4))glyph(ch,u,v,ink,value,k);
    }
    if(a===h){
      const size=.79*detail;

      const fabric=FLAG;
      glow(x,y-5*detail,6.6,.88,INK);
      for(let j=0;j<cloak.length;j++){
        for(let i=0;i<cloak[j].length;i++){
          const ch=cloak[j][i];if(ch===' ')continue;
          const leg=j>=14;
          const v=leg?12:clamp(9+i*.62+sin(i*2.7+j*.6)*2,6,15);
          mark(ch,x+(i-8)*size,y+(j-15)*size,leg?ICE:fabric,v,size);
        }
      }
      for(let i=0;i<20+wind*13;i++){
        const dy=sin(i*.28-(weather===2?windPhase(t)*4.7:t*2.7))*i*.058+i*(weather===1?.19:.08-wind*.14);
        mark('~%#M='[i%5],x-(4+i)*size,y+(dy-11)*size,fabric,15-i*.17,size);
      }
      for(let i=0;i<13;i++)mark('|',x+(8+.09*i)*size,y-i*size,SOIL,14,size);
      glow(x+9*size,y-13*size,3.8+actors.lantern*6,.85,GOLD);
      mark('*',x+9*size,y-13*size,GOLD,15,size*1.35);
    }else{
      const k=1.3*detail,jump=abs(sin(a.leap)),u=y-1.6*detail*jump-a.lift*V*2;
      glow(x,y-detail,3.6,.96,INK);
      const sprite=jump>.44?['    // ','   (o> ','o(@@/  ',' /  \\  ']:['   \\| ','   (o>','o(@@/ ',' /_L  '];
      sprite.forEach((s,j)=>[...s].forEach((ch,i)=>{
        if(ch===' ')return;
        if(a.dir<0)ch=({'/':'\\','\\':'/','>':'<','(':')',L:'J'})[ch]||ch;
        mark(ch,x+(i-3)*k*a.dir,u+(j-sprite.length+1)*k,
          ch==='o'&&i>1?GOLD:ICE,j===3?11:15,k);
      }));
    }
  }
}
