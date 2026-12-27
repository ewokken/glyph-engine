"use strict";
// Two lazy substrates, one set of editable addresses and one mutable Z buffer.
// Neutral retains its exact raster and RNG stream, even after a round trip.
let substrates;
function switchFoundation(){
  if(!substrates||substrates.map!==map)
    substrates={map,neutral:scene,original:scene.houses.groundDepth.slice()};
  const pair=substrates;
  if(lateCity()&&!pair.clear){
    const bare=world(map,true);
    pair.floor=bare.houses.groundDepth;
    const {depth,houses,chimneys,lights}=pair.neutral;
    pair.clear={...bare,depth,houses,chimneys,lights:bare.lights.filter(l=>!l.house).concat(lights.filter(l=>l.house))};
  }
  const next=lateCity()?pair.clear:pair.neutral;
  if(next!==scene)next.houses.groundDepth.set(lateCity()?pair.floor:pair.original);
  scene=next;
}
function whole({out,id,full,accent,line,chain,face,arch,block,ring,hall,road,street,rail,support,steps,bay,roof}){
  const sites=out.sites={mills:[],lamps:[],objects:{}};
  const sides=[-1,1];
  function site(key,x,z){
    sites.objects[key]={x,z,law:id,stage:era};
  }
  const light=(x,y,z,tone=GOLD)=>sites.lamps.push([[x,y,z],tone]);
  const {x:cx,z:cz}=map.precincts[1];
  site('chapel',cx,cz);site('graves',20,-15);
  function arcade(x,y,z,n,w,h,closed=false,tone=STONE){
    for(let i=0;i<n;i++)bay(x+(i-(n-1)/2)*w,y,z,w,h,closed,tone);
  }
  function slab(x,y,z,height=1.6){
    block(x,y,z,1.34,.3,.86,SLATE);
    block(x,y+.3,z,.85,height,.39,STONE,PAVER);
    line([x,y+.56,z+.25],[x,y+height,z+.25],'i:',accent,14);
  }
  if(id===4){
    // Empty nave. Long, descending side aisles retain the old processional axis.
    for(let i=0;i<5;i++){
      const z=cz-5+i*2.75,h=(5-i)*(full?.69:.38);
      block(16,2,z,16,h,2.77,SLATE,PAVER);
      for(const x of [9,15,18,22]){
        if(x<17)bay(x,2+h,z,2.32,full?4.7:3.4,true);
        else slab(x,2+h,z,1+i%2);
      }
      street([20,2+h+.1,z-1.36],[20,2+h-.57,z+1.4],1.6,STONE);
    }
    arcade(cx,5.35,-20,3,2.58,5.7,true);
    for(const x of [9,15])block(x,2,-19,1.4,full?10:7,1.48,SLATE);
    if(!full)roof(cx,8,-17.5,8,6,3);
    steps([cx,2,-5],[cx,5.65,-19],28,3,PAVER);
    for(const x of [9,15])light(x,4,-7.7,accent);
  }

  const [lit,wood,rift,dead,grid,fever,sea,trade]=Array.from({length:8},(_,i)=>id===i+1);
  function pile(x,z,y,w=.51,tone=BARK){block(x,1.98,z,w,y-1.98,w,tone)}
  function spire(x,y,z,w,h,tone=ROOF){
    const peak=[x,y+h,z];
    for(const a of [[x-w/2,y,z+w/2],[x+w/2,y,z-w/2]]){
      const b=[x+w/2,y,z+w/2];
      face(a,b,peak,'/',tone,12,(u,v,i,j)=>u+v>1?false:
        [v*h*3%1<.32?'=':i%2?'|':'/',tone,(a[0]<x?12:7)+cos(j)]);
      line(a,peak,'/+|',SLATE,15);line(b,peak,'|',STONE,14);
    }
  }
  function lodge(x,z,w,b,h,pitch,tone=ROOF,y=2){
    hall(x,y,z,w,h,b,fever||wood||trade?2:0);
    roof(x,y+h,z,w+.6,b+.65,pitch,false,tone);
    const f=z+b/2+.12;
    bay(x,y,f,2.1,min(h,3.8),true,BARK);
    light(x-1.33,y+2,f);
  }
  site('keep',-7,-12);
  function seamFort(){
    // A single profile in local coordinates. Both halves use it, including
    // the two halves of the rose. Only the upper transform changes.
    const bottom=[-7,12,-12],cap=full?[-1,28,26]:[-7,15.65,-12];
    const breaks=[[-6,0],[-3,0],[-3,2],[1,2],[1,-1],[4,-1],[4,0],[6,0]];
    sites.fracture={bottom,cap,breaks};
    for(const top of [false,true]){
      const [x,y,z]=top?cap:bottom;
      for(let j=0;j<breaks.length;j+=2){
        const [u,h]=breaks[j],w=breaks[j+1][0]-u,base=top?y+h:2;
        hall(x+u+w/2,base,z,w,top?6-h:y+h-2,8);
      }
      const edge=breaks.map(([u,h])=>[x+u,y+h,z+4.18]);
      for(let j=0;j<3;j++)chain(edge.map(([a,b,c])=>[a,b+(top?1:-1)*j*.22,c]),'=<=>',j===1?ICE:accent,15);
      for(const r of [1.32,1.65])for(let i=0;i<32;i++){
        const point=k=>[x-1+r*cos(k*Math.PI/32),y+2+(top?1:-1)*r*sin(k*Math.PI/32),z+4.45];
        line(point(i),point(i+1),'o#',ICE,15);
        if(i%8===0)line(point(i),[x-1,y+2,z+4.45],'i:',accent,14);
      }
      line([x+6.03,y,z+4],[x+6.03,y,z-4],'=:',accent,15);
      light(x-1,y+2,z+4.6,accent);
      if(top){
        roof(x,y+6,z,13,9,4.2);
        hall(x+3.86,y+6,z,3.3,5,3.3);
        spire(x+3.86,y+11,z,4,4);
      }else arcade(x,2,z+4.2,3,3.8,5.6,true);
    }
    // A single impossible flight. No central void.
    if(full){
      const foot=[13,2.26,15],end=[4.5,28,24];
      sites.stair=[foot,end];
      for(let j=0;j<39;j++){
        const [x,y,z]=lerp3(foot,end,j/39);
        block(x,y-.71,z,1.14,.74,3.4,SLATE,PAVER);
        line([x+.57,y+.05,z+1.71],[x+.57,y+.05,z-1.71],j%4?'==+':'###',j%4?STONE:accent,15);
      }
      chain([[13,2.2,16.7],[4.5,28,25.7]],'=:',accent,14);
    }
    lodge(12,-15,6.6,9,5.4,3);
    hall(11,2,-9,4,5,3.7);
    arcade(11,full?10:8,-7.3,2,2,3);
    spire(11,full?13:11,-9,4.9,3.4);
    for(const z of [-19,-15,-11]){
      for(const x of [18,22])slab(x,2,z);
      line([17,2.21,z],[23,2.21,z],'//=',SLATE,11);
    }
    road([[11,2.1,-7],[11,2.1,-4],[20,2.1,-4],[20,2.1,-19],[16,2.1,-19],[16,2.1,-7],[11,2.1,-7]],1.2,PAVER);
    block(15,2.1,-5,3,.1,2,INK,INK);
  }
  function caravanCourt(){
    // Outer stabling, a covered rear wing and sleeping rooms over the arcade.
    const X=-5;
    sites.turn={x:X,z:-10,r:5.3};
    hall(X,2,-19,20,5,4,2);
    arcade(X,2,-16.8,7,2.8,4.6);
    hall(X,6.8,-19,19.5,full?4:2.5,4,2);
    roof(X,full?10.8:9.3,-19,20.4,5,2.4,false,SOIL);
    for(const s of sides){
      const x=X+s*9;
      hall(x,2,-10,3.5,4.6,14,2);
      for(let j=0;j<6;j++){
        const z=-16+j*2.52;
        pile(x-s*2.5,z,6.7,.45,STONE);
        if(j%2===0)block(x-s*2.15,2,z+.5,1.5,1.32,1.38,SOIL,BARK);
      }
      if(full)hall(x,6.6,-10,4.5,3,14,2);
      roof(x,full?9.6:6.6,-10,5.4,14.4,1.16,false,SOIL);
      rail([x-s*2.55,6.6,-16],[x-s*2.55,6.6,-3.3],1,BARK);
      hall(X+s*5.8,2,-3,6.1,3.2,2.45);
      arcade(X+s*5.8,2,-1.62,2,3,3.2,true);
      // Booths only at the two edges of the former market.
      const k=s*9;
      for(const z of full?[3.5,9.5]:[3.5]){
        roof(k,5,z,4.4,3.45,1.47,true,z===4?FLAG:accent);
        block(k,2,z+.93,3.6,.96,.93,BARK,SOIL);
        light(k,4.6,z+1.67);
      }
    }
    bay(X,2,-3,6.45,6.6);roof(X,8.6,-3,6.9,3.25,1.6,false,SOIL);
    const route=[[0,2.15,25],[0,2.15,10],[X,2.15,1],[X,2.15,-7]];
    sites.route=route;
    road(route,4.45,PAVER);
    for(const s of sides){
      const track=route.map(([x,y,z])=>[x+s*.98,y+.11,z]);
      chain(track,'::--',BARK,15);
      for(let j=0;j<60;j++){
        const p=t=>[X+(3.8+s*.87)*cos(TAU*t/60),2.29,-10+(3.8+s*.87)*sin(TAU*t/60)];
        line(p(j),p(j+1),'=::',SOIL,14);
      }
    }
    lodge(12,-18,7,5.7,6,3,SOIL);
    arcade(12,2,-14.85,3,2.4,3.1);
    for(const x of [9,15])lodge(x,-10,2.72,8,3,1.35,BARK);
    rail([17,2,-21],[17,2,-6],2.65,STONE);
    for(let i=0;i<5;i++)slab(20+i%2*1.6,2,-19+i*2.77,1.5+i%3*.46);
  }
  if(rift)seamFort();
  if(trade)caravanCourt();

  // Each plan establishes its masses first, then attaches a site-specific facade.
  if(lit){
    for(let i=0;i<(full?4:3);i++){
      const y=2+i*4,w=16-i*2.35,z=-12-i*.48;
      for(const s of sides){
        const x=-7+s*(w/4+1.1);
        hall(x,y,z,w/2-2,4,12-i*1.6);
        arcade(x,y,z+6-i*.8+.17,2,w/4-1,4,false);
      }
      hall(-7,y,z-4.2,5,4,3);
      line([-7,y,z-2.6],[-7,y+4,z-2.6],'i|O',accent,15);
    }
    const focus=sunSeat();
    for(const s of sides){
      const x=-7+s*2.6;
      chain([[x,2,-6],[x,15,-9],focus],'//|',STONE,15);
      for(let j=0;j<5;j++){
        const z=-18+j*3;
        bay(12,2,z,5.9,full?8:6);
        pile(15,z,full?10:8,.48,STONE);
        if(full)bay(16,2,z,2.4,4);
        slab(20+s*1.74,2,z,1.52);
      }
      street([20+s*.75,2.14,-20],[20+s*.75,2.14,-4],1,STONE);
    }
    roof(12,full?10:8,-12,6.6,full?15:12,4.2);
    spire(12,full?10:8,-7,4.8,full?9:6);
    light(12,7,-5.75,accent);
  }
  if(wood){
    // Leave a slot in the roof behind the fork from orchard().
    hall(-7,2,-14,14,full?9:7,9,2);
    for(const s of sides){
      const x=-7+s*5;
      hall(x,2,-8,3.8,8,4,2);
      roof(x,10,-10,4.46,9,3.6,false,LEAF);
      chain([[x+s*3,2,-3],[x,7,-5],[x-s*2,9,-7]],'YY/',BARK,15);
      light(x,6,-5.93);
    }
    if(!full)roof(-7,9,-14,9,8,3);
    for(let k=0;k<5;k++){
      const z=-18+2.7*k,h=10+2*sin(k);
      for(const s of sides){
        const x=12+s*3;
        pile(x,z,7,.55);
        for(let i=0;i<4;i++)chain([[x+i*.15,6,z],[12+i*.1,h,z],[12-s*4,h+1.5,z+.6]],'Y/|',i===0?LEAF:BARK,14);
      }
      const x=19+3*(k%2);
      slab(x,2.5,z,1.26);
      for(const s of sides)chain([[x+s*1.5,2,z],[x,3,z],[x+.6,6,z],[x+s*1.4,full?10:7,z+1]],'Yv/',LEAF,15);
      pile(x,z,3,.6);
    }
    if(!full)roof(12,7,-16,7,6,3,false,BARK);
    street([20.5,2.1,-20],[20.5,2.1,-4],1.3,SOIL);
  }
  if(dead){
    for(let k=0;k<(full?5:3);k++){
      const w=17-k*2.94,b=14-k*2.38,y=2+k*2.83;
      const n=7-k;
      hall(-7,y,-12,w,2.83,b);
      arcade(-7,y,-11.8+b/2,n,w/n,2.72,true,SLATE);
      block(-7,y+2.78,-12,w+.31,.26,b+.31,SLATE,PAVER);
    }
    steps([-7,2,-2],[-7,full?16.32:10.66,-11],31,2,STONE);
    for(const x of [-14,0])slab(x,2,-4,4);
    light(-7,full?16.54:10.86,-11,accent);
  }
  if(grid){
    for(const s of sides){
      hall(-7+s*5,2,-12,4.2,full?15:11,11,1);
      const x=11+s*3.2;
      hall(x,2,-13,1.55,full?17:12,10,1);
      for(let k=0;k<3;k++){
        const y=4+k*3.85;
        line([x,y,-7.95],[11-s*3,y+3.8,-7.95],'#=+',accent,13);
      }
    }
    hall(-7,2,-16,6.1,10,3,1);
    for(const x of [-9,-5])line([x,2,-7],[x,14,-7],'!|:',accent,15);
    block(-7,8.48,-11,6.4,.63,8,SLATE,accent);
    block(11,9.42,-11,8,.6,6,SLATE);
    for(const y of [5,9,13])ring([11,y,-7.3],1.67,accent,15);
    for(let i=0;i<4;i++)for(let j=0;j<5;j++){
      const x=17+i*1.8,z=-20+j*2.6;
      block(x,2,z,1.43,.92,1.83,SLATE,STONE);
      line([x-.51,3,z],[x+.52,3,z],'01'+j+i,accent,15);
    }
  }
  if(fever){
    for(const s of sides){
      const x=-7+s*5.36;
      lodge(x,-12,5.85,13,full?(s<0?12:9):8,3.7,BARK);
      steps([x,2,-1],[x,7,-5.45],13,1.75,BARK);
      bay(x,7,-5.32,2.1,3,true,BARK);
      line([x-.92,7,-5],[x+.92,10,-5],'XXX',accent,15);
    }
    if(!full)street([-12,7,-12],[-2,7,-12],3,BARK);
    lodge(11,-15,4.54,10,6,2.34,SLATE);
    for(let j=0;j<5;j++){
      const z=-19+j*2.62;
      bay(14.55,2,z,3.18,4,false,BARK);
      block(14.4,2,z+.67,2.2,.73,1.19,BARK,ICE);
      slab(21,2,z,1.2);
      block(18,2,z,1.29,.29,2.16,SOIL,ASH);
    }
    if(full)roof(14.52,6,-13.5,4,14,1.1,true,PAVER);
    rail([19.6,2,-21],[19.6,2,-6],3,BARK);
  }
  if(sea){
    for(const s of sides){
      const x=-7+s*5.24;
      hall(x,2,-12,4.6,full?13:9,10);
      block(x,2,-5,.9,6,.9,BARK);
      street([x,7,-6],[x,2.15,0],1.53,BARK);
      for(let i=0;i<4;i++)block(12+s*3,2,-18+3*i,.83,6.7-i*.78,1.1,STONE);
    }
    for(const z of [-16,-7])bay(-7,2,z,7.3,7.1);
    hall(-7,9,-12,7,5,10,2);
    roof(-7,14,-12,8,11,2.6,false,SLATE);
    if(full)for(let i=0;i<4;i++)line([-10,7+i*.42,-6.7],[-4,7+i*.42,-6.7],'#=|',BARK,14);
    for(const z of [-18,-14,-10])bay(12,2,z,6,5.7);
    for(let i=0;i<4;i++)hall(11,2+i*4,-8,4-i*.38,4,4-i*.38);
    bay(11,18,-6.5,3.2,3.3);
    spire(11,21.3,-8,4,3.4);light(11,19.5,-6.38,ICE);
    street([19,4,-21],[19,4,-6],1.56,BARK);
    street([19,4,-6],[13,2+cityLift('mill'),-5],1.56,BARK);
    for(const z of [-19,-16,-13,-10,-7]){
      pile(19,z,4.5);
      for(const x of [17,21])slab(x,1.44,z,.82);
    }
  }

  function circuit(){
    site('curtain',0,-26);site('gate',0,26);
    const H=[0,5,4,5,4.4,6,4.3,3.6,4.8][id];
    const skin=wood||fever?BARK:sea?SLATE:STONE;
    for(const s of sides)for(const along of [true,false]){
      const front=along&&s>0;
      const pos=(a,y,offset=0)=>along?[a,y,26*s+offset]:[26*s+offset,y,a];
      const prism=(a,y,len,h,w,tone=skin,off=0)=>block(...pos(a,y,off),along?len:w,h,along?w:len,tone,SLATE);
      for(let i=0;i<12;i++){
        const u=(i-6)*4.3+2.15;
        if(front&&abs(u)<4)continue;
        const split=rift&&s>0&&!along&&i===5;
        const lift=split?(full?2.4:1.75):0;
        const h=H+lift;
        const thick=dead||sea?3.45:trade?2.45:1.88;
        const grain=fever&&i%3===0?STONE:skin;
        prism(u,2,4.32,h-2.1,thick,grain);
        if(wood&&i%2){
          for(let t=0;t<5;t++){
            const l=u-2.1+t*.87;
            chain([pos(l,2,.52),pos(l+.44,4,.9),pos(l-.3,h+2.35,.38)],'Y|v',t%2?LEAF:BARK,14);
          }
          for(const d of sides)chain([pos(u+2*d,H-.1),pos(u,3),pos(u-d*2,H+2.5)],'/Y|',BARK,15);
        }else prism(u,h-.14,4.32,2.12,thick,grain);
        prism(u,h+1.98,4.34,.34,thick+.45,SLATE);
        const f=thick/2+.1;
        if(s>0){
          for(let k=0;k<4;k++){
            const a=u-1.62+k*1.08;
            line(pos(a,2.27,f),pos(a,h+1.85,f),'|:i..',k===0?STONE:grain,k===0?12:6);
          }
          for(let j=0;j<3;j++)line(pos(u-2.16,h+j*.47,f),pos(u+2.16,h+j*.47,f),'[_=:]',j===1?grain:SLATE,12);
          if(i%2===0)prism(u-1.6,2,.75,h-.46,1.3,grain,f);
        }
        if(lit||dead||trade&&s<0){
          if(along)arcade(u,2,26*s+f,dead?2:1,dead?2.12:4.22,H,dead||trade);
          else for(let j=-1;j<2;j++)line(pos(u+j,2.38,f),pos(u+j,H+.86,f),'|:i',dead?accent:BARK,11);
        }
        if(grid||sea||fever||split){
          for(const j of [0,.5])line(pos(u-2.15,h+1-j,f),pos(u+2.15,h+1-j,f),grid?'=:#':sea?'~=-':'/X/',accent,14);
        }
        if(full&&(lit||rift||trade||fever)){
          for(const d of [-1,1])prism(u+d,h+2.3,.96,.82,.87,grain,.51);
        }
        if(sea&&i%3===0)prism(u,1.8,1.3,H,5.6,SLATE);
        if(trade&&full&&s<0&&i%3===0)prism(u,2,4.1,H-1,2,BARK,2.22);
      }
    }
    function turret(x,z,gate=false){
      const w=gate?3.9:dead||sea?5.3:4.6;
      const h=min(H+(gate?1:0)+(full?2.55:1.4),x+z< -45?5:20);
      site('tower/'+x+'/'+z,x,z);
      hall(x,2,z,w,h,w,grid?1:wood||fever?2:0);
      block(x,h+1.95,z,w+.52,.46,w+.52,SLATE);
      const y=h+2.42;
      if(x+z< -45)return;
      if(wood){
        for(const s of sides)for(const t of sides)chain([[x+s*2,2,z+t*2],[x,y,z],[x+s*3,y+3+t,z+t*2]],'Y|/',s<0?BARK:LEAF,15);
      }else if(dead){
        for(let j=0;j<3;j++)block(x,y+j*.61,z,w-j,.61,w-j,SLATE,PAVER);
        arcade(x,2,z+w*.5+.12,2,w/2,h-1,true);
      }else if(sea){
        block(x,1.2,z,7,2,7,SLATE);rail([x-w/2,y,z+w/2],[x+w/2,y,z+w/2],1,STONE);
        if(gate)block(x,y,z,.51,3,.51,BARK,ICE);
      }else if(grid){
        for(const k of [0,1.6])block(x,y+k,z,5,.46,5,SLATE,accent);
        line([x,y,z],[x,y+3,z],'|!',accent,15);
      }else{
        if(lit||trade||fever){
          const n=lit?4.7:trade?3:2;
          for(const t of sides)bay(x,y,z+t*1.76,w,n,false,fever?BARK:STONE);
          yRoof(y+n);
          if(lit)line([x,y+n,z+1.82],[x,y+1,z+1.82],'!#O',GOLD,15);
        }else yRoof(y);
        function yRoof(base){
          if(trade||fever)roof(x,base,z,w+1,w+1,fever?1.7:2.6,false,trade?SOIL:BARK);
          else spire(x,base,z,w+.8,lit?5:3.3);
        }
      }
      light(x,y-1.55,z+w/2+.29,grid||dead?accent:GOLD);
    }
    for(const s of sides){
      for(const t of sides)turret(26*s,26*t);
      turret(s*4.85,26,true);
      if(full)turret(26*s,-6);
    }
    if(rift&&full){
      for(const z of [1.8,6.1])block(26,2,z,.86,8,.93,SLATE);
      block(26,10,3.95,2.46,1.3,5.1,SLATE);
      line([27.24,10,1.42],[27.24,10,6.51],'+=',accent,15);
    }
    const lintel=lit?12:trade?9:dead?7:6;
    for(const z of [24,28])bay(0,2,z,6.72,lintel,false,skin);
    block(0,lintel+2,26,6.72,.46,4.85,SLATE);
    if(fever)for(const x of sides){
      rail([x*2.7,2,20],[x*2.7,2,25],2.54,BARK);
      bay(x*1.38,2,20,2.84,4.52,false,BARK);
      line([x,3,20],[x,6.5,20],'X!',accent,14);
    }
    if(full&&trade){
      hall(0,11.45,26,7,2.6,4.4,2);
      roof(0,14,26,8.1,5,2,false,SOIL);
      street([0,2.27,28],[0,2.27,23],4.6,BARK);
      for(const s of sides){
        chain([[0,10.7,28],[s*2,9.3,28],[s*2,8,28]],'|=',GOLD,15);
        line([s*2-.55,8,28],[s*2+.55,8,28],'###',accent,15);
      }
    }
    if(grid)hall(0,8.45,26,5.8,3.1,3,1);
    if(wood)for(let k=0;k<4;k++)arch(0,2.2,25+k,3.36,6.76,LEAF);
    if(sea)for(const x of sides)block(x*2.4,1.46,29,.54,3.17,4,SLATE,FOAM);
  }
  circuit();


  function fields(f){
    const {x,z,far,near,left,right}=f;
    site(f.id,x,z);site(f.id+'/field',(left+right)/2,(near+far)/2);
    const mid=(left+right)/2;
    for(const a of [left,right])rail([a,2,far],[a,2,near],.87,dead?STONE:BARK);
    for(const a of [far,near])for(const s of sides)
      rail([mid+s,2,a],[s>0?right:left,2,a],.68,BARK);
    for(let i=1;i<right-left;i++){
      const path=[];
      for(let j=0;j<=16;j++){
        const t=j/16;
        const bend=wood?.86*sin(t*TAU):lit?(mid-left-i)*(.35-.35*t):
          rift?max(0,1-abs(t-.4)*6)*(full?1.24:.63):0;
        path.push([left+i+bend,2.21,far+t*8]);
      }
      const idle=fever&&abs(left+i-mid)<2;
      if(sea&&i%4===0||dead&&i===1){
        street(path[0],path.at(-1),.68,SLATE);
        if(dead)for(const dz of [1,3,5,7])slab(left+i,2,far+dz,1);
      }else{
        chain(path,idle?'..:':grid?'|==:':'yY!v|',idle?ASH:grid?SOIL:GOLD,idle?5:12);
        chain(path.map(([a,y,b])=>[a+.31,y+.12,b]),idle?'..':'|//v',idle?SOIL:wood?LEAF:BARK,13);
      }
    }
    if(grid)for(let a=left;a<=right;a+=3)block(a,2,far,.55,1.3,.55,SLATE,accent);
    if(fever)rail([mid,2,far],[mid,2,near],1.6,BARK);
  }
  for(const f of map.farms){
    const {x,z,kind}=f;
    fields(f);
    const isMill=kind==='mill';
    const w=isMill?5:7,h=isMill?6:4;
    if(lit){
      lodge(x,z,w,4,h,full?4.5:3);
      if(isMill)spire(x,8,z,4.46,6);
      else{
        arcade(x,2,z+2.19,3,2.44,4);
        roof(x,6.1,z+2.17,8,2,1.24,false,PAVER);
      }
    }
    if(wood){
      const y=isMill?2:4.4;
      lodge(x,z,w,4,h,2.56,LEAF,y);
      for(const s of sides)for(const t of sides){
        const a=x+s*w*.42;
        for(let j=0;j<4;j++)chain([[a+s*1.6,2,z+t*2.4],[a-s*.38,4,z+t*1.9],[a+j*.17,7,z+t*1.84]],'Y|i',BARK,15);
        pile(a,z+t*1.65,y+1,.72);
      }
      if(!isMill)steps([x-6,2,39.6],[x-3,4.4,39.6],7,1.6,BARK);
    }
    if(dead){
      hall(x,2,z,w,h,4);
      arcade(x,2,z+2.12,isMill?1:3,isMill?4.9:2.4,h,true);
      for(let i=0;i<3;i++)block(x,2+h+i*.62,z,w-i*.81,.64,4-i*.76,SLATE,PAVER);
      if(isMill)ring([x,7.5,z+2.4],1.26,STONE,15);
    }
    if(grid){
      hall(x,2,z,w,h,4,1);
      for(let j=0;j<3;j++)block(x,h+2+j*.64,z,w+.45-j*.46,.46,4.5-j*.33,SLATE,accent);
      const a=x+3.6;
      pile(a,z,11,.83,SLATE);
      if(isMill){
        for(let j=0;j<3;j++)ring([a,5,z+1.7],2-j*.57,accent,14);
        line([x,7.5,z+3.46],[a,5,z+1.7],'#=:|',STONE,15);
      }else{
        line([a,11,z],[a-2,11,z+2.5],'#=',STONE,15);
        line([a-2,11,z+2.5],[a-2,4,z+2.5],'|',accent,15);
        block(a-2,3,z+2.5,1.6,1.12,1.6,BARK);
      }
    }
    if(fever){
      if(isMill){
        lodge(x,z,w,4,h,2.5,BARK);
        block(x+3.41,2,z+.78,2.5,2,2.35,BARK);
        bay(x+3.4,2,z+2,2.34,2.84,true,BARK);
      }else for(const i of [-1,0,1]){
        lodge(x+i*3.3,z,2.72,4,3.6,2.48,BARK);
        line([x+i*3.3-.9,2.2,z+2.44],[x+i*3.3+.9,5.44,z+2.44],'XX',accent,15);
      }
    }
    if(sea){
      if(isMill){
        face([x-4,2.17,34],[x+5,2.17,34],[x-4,2.17,42],'~_.-',LAKE,13);
        lodge(x,z-1,w,3.4,4,2.19,SLATE);
        block(x,4.19,z+1.6,.68,.68,2.5,BARK);
        sites.mills.push([...worldPoint(x,4.55,z+2.72),'water']);
        continue;
      }
      for(const s of sides)for(const t of sides)pile(x+3*s,z+1.71*t,5);
      lodge(x,z,w,4,4,2.7,SLATE,5);
      street([x,5,z+2],[x-6,2.59,z+2],1.61,BARK);
      block(7,2.35,38,1.83,.71,4,SOIL);
    }

    if(rift){
      hall(x,2,z,w,h,4.2,2);
      roof(x-1.42,2+h,z,w-2.22,5,2.8);
      const a=full&&!isMill?x+w/2+1.57:x+w/2-1;
      if(!full||!isMill){
        block(a,2+h,z,3,.3,5,SLATE,accent);
        roof(a,2+h+.3,z,3,5,2.8);
      }
      if(full&&!isMill){
        for(const t of sides)pile(a+1,z+t*2,6);
        roof(x+w/2-1,2+h,z,3,5,2.8);
      }
      line([x+w/2-2.59,h+2,z+2.42],[x+w/2,h+2,z+2.42],'=:',accent,15);
    }
    if(trade){
      lodge(x,z,isMill?5:9,4,h,full?3:2,SOIL);
      if(!isMill){
        arcade(x,2,z+2.2,3,3,3.8);
        street([x-4,2.14,z+1.78],[x-8,3.12,z+1.78],1.68,BARK);
      }
      for(let i=0;i<6;i++)block(x+(isMill?1:-1)*(3+i%3*.84),2+floor(i/3)*.65,z+.9,.82,.67,.91,SOIL,PAVER);
    }
    // A work yard on each outer shoulder. Leave the cross road at z=41 open.
    if(full){
      const a=x+(isMill?-6.65:7.7);
      rail([a-2,2,35.56],[a+2,2,35.56],1.53,BARK);
      if(wood){
        for(const t of sides)chain([[a+2*t,2,39],[a,4,38],[a+2*t,7,37]],'Y|v',LEAF,15);
        for(let k=0;k<3;k++)block(a,2+k*.55,39,3-k*.73,.57,.85,BARK);
      }else if(sea){
        street([a,2.4,35],[a,2.4,40],1.52,BARK);
        for(const t of sides)pile(a+t,36,5);
        line([a-1,5,36],[a+1,5,36],'|=',GOLD);
      }else if(grid){
        pile(a,38,7.6,.91,SLATE);
        chain([[a,7.6,38],[x,9,38],[x,3,43]],'=:+',accent,15);
        for(const y of [5,6,7])block(a,y,38,1.76,.35,1.82,SLATE,accent);
      }else if(dead){
        arcade(a,2,39,2,2,3,true);slab(a,2,37,3);
      }else if(rift){
        for(const t of sides)block(a+t*.87,2,38,1.54,1.46,2.6,SOIL,BARK);
        line([a,2.45,39.36],[a,3.54,39.36],'=:|',accent,14);
      }else{
        arcade(a,2,39.6,2,2.05,3,fever,BARK);
        for(const t of sides)pile(a+t*1.83,36.57,5);
        roof(a,5,38,4.62,3.87,lit?2.54:1.55,false,trade?SOIL:fever?BARK:ROOF);
        block(a,2,38,2,1.5,2,BARK,PAVER);
        light(a,4.1,39.7);
      }
    }
    if(isMill){
      block(x,7.23,z+2.5,.51,.5,2,SOIL);
      sites.mills.push([...worldPoint(x,7.5,z+3.46),lit?'lace':grid?'gear':'wind']);
    }
  }
  const {left,right,far,near}=map.pen;
  site('pen',left,far);
  for(const a of [left,right])rail([a,2,far],[a,2,near],1.34,BARK);
  for(const a of [far,near])rail([left,2,a],[right,2,a],1.34,dead?STONE:BARK);
  block(left+.93,2,far+.92,1.4,.85,1.37,BARK,GOLD);
  if(trade){
    // Bounding box includes shafts, both axles and a clearance strip.
    const x=-21,z=45;
    const rect={left:x-1.91,right:x+1.91,far:z-1.48,near:z+3.63};
    if(freeStop(map,rect)){
      sites.stop=rect;
      block(x,2.74,z,2.94,1.1,2.28,BARK,SOIL);
      for(const s of sides){
        ring([x+s*1.12,2.77,z+.94],.79,STONE,15);
        line([x+s*.74,3,z],[x+s*.74,2.48,z+3.27],'=|',BARK,14);
      }
    }
  }
}
function freeStop(map,r){
  const hits=b=>b.right>=r.left&&b.left<=r.right&&b.near>=r.far&&b.far<=r.near;
  if(r.far<=shore||hits(map.pen))return false;
  for(const f of map.farms){
    if(hits(f)||hits({left:f.x-8.5,right:f.x+8.5,far:f.z-3,near:f.far}))return false;
    for(const x of [f.left+2.6,f.right-2.6])if(hits({left:x-.56,right:x+1.56,far:41,near:51.6}))return false;
  }
  // Conservative swept rectangles include every road bend.
  return !map.roads.some(({a,b,width:w})=>hits({left:min(a[0],b[0])-w,right:max(a[0],b[0])+w,far:min(a[1],b[1])-w,near:max(a[1],b[1])+w}));
}

