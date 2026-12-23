"use strict";
const detail=2,W=640*detail,H=200*detail,C=W/2,cell=.64,TAU=Math.PI*2;
const {floor,round,abs,min,max,cos,sin,exp,pow,sqrt,hypot}=Math;
const clamp=(a,b=0,c=1)=>max(b,min(c,a));
const mix=(a,b,u)=>a+(b-a)*u;
function randomStream(n){
  return (a=0,b=1)=>{
    n=(Math.imul(n,1664525)+1013904223)>>>0;
    return mix(a,b,n/4294967296);
  };
}
function layer(w,h){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  return c.getContext('2d',{willReadFrequently:true});
}
const SCENE_SEED=7320,deck=2;
const BLOCK=0,WATER=1,MEADOW=2,TRAIL=3,BRIDGE=4,COURT=5;
const code='10=~+%#[]/<>?{}*';
const U=3.25*detail,V=U*cell/sqrt(3),origin=202;
function worldPoint(x,y,z){
  return [C+(x-z)*U,origin+(x+z-2*y)*V,x+y+z];
}
function onPlane(u,v,y){
  const a=(u-C)/U,b=(v-origin)/V+2*y;
  return [(a+b)/2,(b-a)/2];
}
const wallLine=26,bank=27,shore=34;
function geography(){
  const buildings={},roads=[],woods=[],refuges=[[-6,54],[10,54],[19,51]];
  const house=(id,name,x,z)=>{buildings[id]={id,name,x,z,baseY:deck,type:'House_01'}};
  house('cottage-west','Дом ткача',-19,1);
  house('mill','Дом мельника',-19,12);
  house('baker','Пекарня',-8,17);
  house('cottage-east','Дом писца',19,0);
  house('potter','Дом гончара',19,12);
  house('herbalist','Дом травницы',9,17);
  // Footprints include overhangs. Keep service paths clear of the main hall.
  const precincts=[
    {name:'keep',x:-7,z:-12,w:15.5,b:13.8},
    {name:'chapel',x:12,z:-14,w:7.6,b:13},
  ];
  const stalls=[[-3.45,2,6],[3.45,2,13],[-4.8,10.6,13],[4.4,10.6,6]];
  const farms=[
    {x:-14,z:38,kind:'mill',left:-18,right:-5},
    {x:13,z:38,kind:'barn',left:7,right:19}
  ];
  const road=(a,b,width=1)=>roads.push({a,b,width});
  road([0,-1],[0,41],1.45);
  road([-22,6],[22,6],1.3);
  road([-7,-6],[-7,6],1.38);
  road([11,-9],[11,6],1.22);
  road([-21,21],[21,21]);
  for(const sign of [-1,1]){
    road([sign*13,6],[sign*13,21]);
    road([sign*13,15],[sign*19,15]);
  }
  for(const h of Object.values(buildings))road([h.x,h.z+1.6],[h.x,h.z<2?6:h.z===12?15:21],.82);
  road([-15,41],[15,41],.92);
  road([0,41],[4,51],1.55);
  road([4,51],[1,67],1.4);
  const trees=randomStream(SCENE_SEED+91);
  for(let x=-97;x<98;x+=1.75)for(let z=-97;z<98;z+=1.75){
    const a=x+trees(-.72,.72),b=z+trees(-.72,.72),edge=max(abs(a),abs(b));
    if(edge<35||b>34&&abs(a-2)<5||b>34&&b<58&&abs(a)<24)continue;
    const density=clamp((edge-37+3*sin(a*.25)+2*cos(b*.3))/23,0,.24);
    if(trees()>density)continue;
    const [u,v]=worldPoint(a,deck,b);
    if(u< -12||u>W+12||v<0||v>H+40)continue;
    woods.push({x:a,z:b,h:trees(3.2,8.2),far:edge>50});
  }
  for(const [x,z] of refuges)woods.push({x:x+2,z:z+1,h:5});
  const landmarks={keep:[-7,10,-12],church:[12,7,-14],market:[0,3,6],bridge:[0,2,30],
    mill:[-12,4,42],barn:[13,4,42],forest:[2,2,54]};
  return {seed:SCENE_SEED,landmarks,buildings,precincts,farms,stalls,roads,woods,refuges};
}
function roadAt(map,x,z){
  for(const {a:[ax,az],b:[bx,bz],width} of map.roads){
    if(x<min(ax,bx)-width||x>max(ax,bx)+width||z<min(az,bz)-width||z>max(az,bz)+width)continue;
    const dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz));
    if((x-ax-dx*t)**2+(z-az-dz*t)**2<=width**2)return true;
  }
  return false;
}
function ground(map,x,z){
  const edge=max(abs(x),abs(z));
  if(edge>bank&&edge<shore)return z>bank&&abs(x)<=2.15?BRIDGE:WATER;
  if((edge<=bank||z>=shore&&abs(x)<17)&&roadAt(map,x,z))return TRAIL;
  if(edge>bank)return MEADOW;
  if(edge>25.2)return BLOCK;
  return abs(x)<=8&&z>=-1&&z<=14?TRAIL:COURT;
}
function watchLoop(a,height,total){
  return height>4.55&&height<total-1.05&&abs(a-.5)<.065;
}
// A projected cell keeps the nearest surface along the camera ray.
// Packed style = 8-bit glyph plus a 4-bit intensity and a palette index.
const style=(ch,v,ink)=>ch.charCodeAt(0)|(clamp(round(v),1,15)<<8)|(ink<<12);
const STONE=0,ROOF=1,ICE=2,GOLD=3,LEAF=4,LAKE=5,FLAG=6,SOIL=7,
      MAGIC=8,FOAM=9,SLATE=10,BARK=11,INK=12,RUNE=13,FLAME=14,EMBER=15;
function world(map){
  const {seed}=map,r=randomStream(seed),pick=s=>s[floor(r()*s.length)];
  const cells=new Uint16Array(W*H),depth=new Float32Array(W*H).fill(-999);
  const wet=new Uint8Array(W*H),mirror=new Uint16Array(W*H);
  const crowns=[],chimneys=[],flags=[],lights=[],stems=[],spray=[],embers=[];

  const put=(u,v,d,ch,l,m)=>{
    u=round(u);v=round(v);
    if(u<0||u>=W||v<0||v>=H)return;
    const i=u+v*W;
    if(d<depth[i]-.0001)return;
    depth[i]=d;cells[i]=ch===' '?0:style(ch,l,m);wet[i]=0;
  };
  function light(x,y,z,size,strength,ink=GOLD){
    const [u,v,d]=worldPoint(x,y,z);lights.push({u,v,d,size,strength,ink});
  }
  // Rasterise planar faces in local face coordinates; interpolate true depth
  // before choosing a glyph. Reproject submerged mirror geometry into the lake.
  function face(A,B,D,material,triangle=false,reflect=true){
    for(let pass=0;pass<=(reflect?1:0);pass++){
      const vertex=p=>worldPoint(p[0],pass?-p[1]:p[1],p[2]);
      const [x,y,d]=vertex(A),b=vertex(B),c=vertex(D);
      const bx=b[0]-x,by=b[1]-y,cx=c[0]-x,cy=c[1]-y;
      const det=bx*cy-cx*by;
      if(abs(det)<1e-5)continue;
      const x0=max(0,Math.ceil(x+min(0,bx)+min(0,cx))),x1=min(W-1,floor(x+max(0,bx)+max(0,cx)));
      const y0=max(0,Math.ceil(y+min(0,by)+min(0,cy))),y1=min(H-1,floor(y+max(0,by)+max(0,cy)));
      for(let v=y0;v<=y1;v++)for(let u=x0;u<=x1;u++){
        const a=((u-x)*cy-(v-y)*cx)/det,k=((v-y)*bx-(u-x)*by)/det;
        if(a<0||k<0||a>1||k>1||(triangle&&a+k>1))continue;
        const i=v*W+u;
        const z=d+(b[2]-d)*a+(c[2]-d)*k;
        if(pass){
          if(wet[i]&&z>mirrorDepth[i]){
            mirrorDepth[i]=z;mirror[i]=material(a,k,u,v);
          }
        }else if(z>=depth[i]-.0001){
          depth[i]=z;cells[i]=material(a,k,u,v);wet[i]=0;
        }
      }
    }
  }
  const mirrorDepth=new Float32Array(W*H).fill(-999);
  // Stone terrace, lowered water and raised outer banks. Resolve the deck
  // first so paving and bridge entrances share their elevation exactly.
  for(let v=0;v<H;v++)for(let u=0;u<W;u++){
    const i=v*W+u,[x,z]=onPlane(u,v,deck);
    const tile=ground(map,x,z),edge=max(abs(x),abs(z));
    if(tile===WATER||tile===BRIDGE){
      const [a,b]=onPlane(u,v,0);
      depth[i]=a+b;wet[i]=1;
      const rim=max(abs(a),abs(b))>shore-.45||edge<bank+.45;
      const wave=sin(a*.55+b*.48)+cos(b*1.7);
      cells[i]=style(rim?pick('~~=_.'):pick('~-_=..~= '),rim?15:r(8,14)+wave,rim?FOAM:LAKE);
      continue;
    }
    depth[i]=x+z+deck;
    if(tile===MEADOW){
      // Two strips of grain give the approach a field before the tree line.
      if(z>43&&z<51&&map.farms.some(f=>x>f.left&&x<f.right)){
        const furrow=floor((x+17)*3)%3;
        const ear=sin(8*z+3*x)>0;
        cells[i]=style(furrow?pick(ear?'v!;Y':'|/,:'):'.',furrow?r(8,14):4,ear?GOLD:SOIL);
        if(furrow&&r()<.032)stems.push({u,v,d:depth[i],l:11,grain:true});
        continue;
      }
      const field=sin(x*.48+z*.13)+sin(z*.72+.5*sin(x*.32));
      const bank=edge<shore+.48;
      const shade=clamp(1-(edge-39)/28,.4,1);
      const blade=bank?pick('+~=#'):pick(" .,v'/%iw;: .");
      cells[i]=style(blade,bank?12:(r(6,12)+field*1.7)*shade,bank?RUNE:LEAF);
      if(edge<48&&r()<.015)stems.push({u,v,d:depth[i],l:8,flower:r()<.18});
    }else if(tile===TRAIL){
      const seam=floor(x*2+floor(z*2)%2*.5)%3===0;
      cells[i]=style(seam?pick('=+%#'):pick(':++_-=.'),r(10,15),edge>shore?BARK:SOIL);
    }else{
      const green=edge>20||x< -9||x>10;
      cells[i]=style(pick(green?' .;:,   ':'.  .:-_  '),r(4,8),green?LEAF:SLATE);
    }
  }
  function block(x,z,base,w,b,h,kind){
    const l=x-w/2,q=x+w/2,j=z-b/2,f=z+b/2,top=base+h;
    for(let side=0;side<2;side++){
      const length=side?b:w;
      const masonry=(a,k,u,v)=>{
        const col=floor(a*length*3.2),row=floor((1-k)*h*2.35);
        const tone=(side?6.6:12.3)+r(-1.6,1.6)-1.5*(1-k);
        if(kind==='watch'){
          if(watchLoop(a,k*h,h))return style(k*h<5?'|':'#',k*h<5?9:15,GOLD);
          if(a<.05||a>.95)return style('|',tone+2,STONE);
          return style(row%2?pick(':+%#'):pick('_=-:'),tone-.7,STONE);
        }
        if(kind==='iron')return style(pick('|!#'),tone,SLATE);
        if(kind==='hay')return style(pick('//vY'),tone+2,GOLD);
        if(kind==='crate')return style(abs(a-k)<.09||abs(a+k-1)<.09?'X':'|',tone,BARK);
        if(kind==='farm'){
          if(!side&&abs(a-.5)<.19&&k*h<2.8)return style(a<.5?'/':'\\',8,BARK);
          if(abs(a-.5)>.24&&abs(a-.5)<.34&&k*h>1.55&&k*h<2.55)return style('#',14,GOLD);
          return style(row%3===0?'=':pick('|:#%'),tone,side?SOIL:BARK);
        }
        if(kind==='lamp')return style(pick('#M@'),15,GOLD);
        if(kind==='produce')return style(pick('o@+'),13,GOLD);
        if(kind==='well')return style('~',14,FOAM);
        if(kind==='chapel'){
          const span=abs((a*round(length/3))%1-.5);
          if(span<.19&&k>.19&&k<.91-span*1.25)
            return style(span<.027?'|':pick('#%+'),15,span<.027?BARK:GOLD);
          return style(row%2?pick('::+%'):pick('=.-_'),tone+2,STONE);
        }
        if(kind==='rock')return style(pick('|!:/\\#.%'),tone*.73+sin(col*.37)*2,SOIL);
        if(kind==='wood')return style(row%3===0?'=':pick('|#:'),tone,SOIL);
        if(kind==='gate'&&!side&&abs(a-.5)<.27&&k<.9-abs(a-.5)*1.3)
          return style(abs(a-.5)<.025?'|':pick('M|#/'),k>.6?13:8,k>.6?GOLD:BARK);
        if(a<.055||a>.945)return style('|',side?9:15,STONE);
        if(row%8===0||row===1)return style(row?'=':'_',tone+3,STONE);
        if((kind==='tower'||kind==='gate')&&k*h>1.4&&k*h<h-1&&a>.16&&a<.84&&col%7<2&&row%8>1&&row%8<7){
          const bright=(floor(col/6)+floor(row/8)*3+round(x+z))%5!==0;
          return style(row%8===2?'^':row%8===6?'U':'#',bright?15:3,bright?GOLD:STONE);
        }
        return style(row%2?pick(':+%#'):pick('_=-:'),tone,STONE);
      };
      face(side?[q,base,f]:[l,base,f],side?[q,base,j]:[q,base,f],side?[q,top,f]:[l,top,f],masonry);
    }
    face([l,top,j],[q,top,j],[l,top,f],(a,k)=>style(pick(kind==='wood'?'#-||=':kind==='well'?'~~=_':'%#+:-'),r(10,15),kind==='wood'?BARK:kind==='well'?FOAM:kind==='produce'||kind==='lamp'?GOLD:STONE),false,false);
  }
  function roof(x,z,y,w,b,h,gable){
    const l=x-w/2,q=x+w/2,j=z-b/2,f=z+b/2;
    const tile=side=>(a,k,u,v)=>style(k<.07?'=':a<.05||a+k>.96?(side?'\\':'/'):pick(side?'/\\:x':'+xX/#'),(side?6:13.6)+r(-2,2)+((floor(k*h*2)%4===0)?2:0),ROOF);
    if(gable){
      face([l,y,f],[q,y,f],[x,y+h,f],(a,k)=>style(a<.1||a+k>.9?'#':pick('+=|%'),12,BARK),true);
      face([q,y,f],[q,y,j],[x,y+h,f],(a,k)=>style(k<.04||k>.95?'=':pick('/#xX:'),r(7,13),ROOF));
    }else{
      face([l,y,f],[q,y,f],[x,y+h,z],tile(false),true);
      face([q,y,f],[q,y,j],[x,y+h,z],tile(true),true);
    }
  }
  function pine(x,z,base,h,far=false){
    const [u,v,d]=worldPoint(x,base,z);
    const rows=round(h*2.4*detail);
    const sway=!far||rows>11*detail;
    if(sway)crowns.push([round(u),round(v-rows),d+rows/(2.4*detail)+.25,rows,far?SLATE:LEAF]);
    for(let i=sway?3:0;i<rows-2;i++){
      const branch=(i%8)/7;
      const w=floor((i+2)*.51*(.65+.35*branch));
      for(let j=-w;j<=w;j++){
        const rim=abs(j)===w;
        const ink=far?SLATE:LEAF;
        const shade=(far?.73:1)*(j<0?10:5.5)+3*branch;
        const ch=rim?(j<0?'/':'\\'):j===0?'|':pick(j<0?'/+v^*':'v:;./');
        put(u+j,v-rows+i,d+(rows-i)/(2.4*detail)+.25,ch,shade+r(-2,1.5),ink);
      }
    }
    put(u,v,d+.1,'|',9,BARK);
  }
  function tower(x,z,base,w,h,top,flag=false,kind='tower'){
    block(x,z,base,w,w,h,kind);
    block(x,z,base+h-.65,w+.64,w+.64,.7,'rampart');
    if(kind==='watch'){
      block(x,z,base+3.99,w+.27,w+.27,.31,'rampart');
      for(const sign of [-1,1]){
        block(x+sign*(w/2-.23),z+w/2,base,.38,.32,h-.6,'rampart');
        block(x+w/2,z+sign*(w/2-.23),base,.32,.38,h-.6,'rampart');
      }
    }
    roof(x,z,base+h+.05,w+1,w+1,top,false);
    const peak=base+h+top+.05;
    if(kind==='tower'&&!flag){
      const [u,v,d]=worldPoint(x,peak,z);
      for(let j=0;j<=12;j++){
        const w=j<3?2:j<7?1:0;
        for(let i=-w;i<=w;i++)put(u+i,v-j,d+j/(2*V)+.2,j===12?'^':'|',i===0?14:7,j===12?FLAG:SLATE);
      }
    }
    if(flag){
      const [u,v,d]=worldPoint(x,peak,z);
      const n=min(6*detail,max(3*detail,round(v)-4*detail));
      for(let k=0;k<=n;k++)put(u,v-k,d+k/(2*V)+.25,'|',15,ICE);
      flags.push({u:round(u),v:round(v)-n,d:d+n/(2*V)+.25});
    }
    light(x,base+h*.78,z+w/2,3.8,.29);
  }
  for(const p of map.woods)pine(p.x,p.z,deck,p.h,p.far);
  // Raised curtain wall and parapet. The only interruption faces the bridge.
  function wall(x,z,n,alongX){
    const w=alongX?n:1.35,b=alongX?1.35:n;
    block(x,z,deck,w,b,2.95,'rampart');
    block(x,z,deck+2.6,w+.24,b+.24,.44,'rampart');
    for(let i=1;i<n;i+=2){
      const t=i-n/2;
      block(x+(alongX?t:0),z+(alongX?0:t),deck+3.04,alongX?1.05:1.3,alongX?1.3:1.05,.88,'rampart');
    }
  }
  // Projecting flanking towers carry the parapet. Defensive loops are above
  // the merlons, never punched through the wall walk or the footing.
  block(0,0,-.1,bank*2,bank*2,2.08,'rock');
  wall(0,-wallLine,52,true);
  for(const s of [-1,1]){
    wall(s*wallLine,0,52,false);
    wall(s*14.5,wallLine,23,true);
    tower(s*26.6,26.6,deck,4.4,7.15,4.1,true,'watch');
    tower(s*26.6,-26.6,deck,4.4,7.15,3.55,s===1,'watch');
    tower(s*4.85,26.85,deck,4.2,7.25,4.1,false,'watch');
    tower(s*26.8,-7,deck,3.8,6.8,3.4,false,'watch');
  }
  block(0,26,deck+3.65,5.6,2.65,1.3,'rampart');
  roof(0,26,deck+4.95,6.1,3.3,1.7,false);
  for(let i=-6;i<=6;i++){
    const rise=sqrt(1-(i/6)**2);
    block(i*.4,26,deck+2.4+rise*1.16,.41,2.6,1.28-rise*1.16,'rampart');
    if(i%2===0)block(i*.4,27.28,deck+2+rise*1.16,.1,.12,.58,'iron');
  }
  // Forked standards on the outward face, suspended from iron rods.
  for(const x of [-4.85,4.85]){
    const z=29.03;
    block(x,z,7.44,2.38,.14,.12,'iron');
    face([x-.92,3.2,z],[x+.92,3.2,z],[x-.92,7.44,z],(a,k)=>{
      const edge=abs(a-.5);
      if(k<.34-edge*.62)return style('|',6,STONE);
      if(abs(edge*.65+abs(k-.61)-.23)<.048)return style('+',14,GOLD);
      return style(edge>.41?'|':'#',edge>.41?14:10+2*sin(a*16),edge>.41?BARK:EMBER);
    });
  }
  // Great hall, two flanking turrets and a tall central keep.
  block(-7,-12,deck,12,10,7.3,'tower');
  block(-7,-12,9.3,12.6,10.6,.64,'rampart');
  roof(-7,-12,9.94,13,11,4,false);
  tower(-7,-13,10,5.8,5,5.4,true);
  tower(-12.4,-16,deck,3.6,8.5,4.2);
  tower(-1.6,-16,deck,3.6,9,4.6);
  for(const x of [-12.2,-1.8])tower(x,-7.65,deck,3.8,8.45,5.1,x===-12.2);
  block(-7,-6.8,deck,4.1,1.9,4.8,'gate');
  roof(-7,-6.8,6.8,4.75,2.5,2.25,true);
  for(const x of [-10.2,-3.8]){
    face([x-.52,6,-6.94],[x+.52,6,-6.94],[x-.52,9.3,-6.94],
      (a,k)=>style(abs(a-.5)<.1||abs(k-.65)<.07?'+':'#',14,abs(a-.5)<.1||abs(k-.65)<.07?GOLD:FLAG));
  }
  // Chapel nave, buttresses, tall lancets, belfry and gilded cross.
  block(12,-14,deck,6.4,9,5.6,'chapel');
  roof(12,-14,7.6,7.1,9.7,4.5,true);
  for(const z of [-18,-15,-12,-10])block(15.32,z,deck,.56,.58,5.5,'rampart');
  block(11,-9.55,deck,3.45,3.55,4.15,'gate');
  block(11,-9.55,6.15,3.45,3.55,5.7,'chapel');
  block(11,-9.55,11.85,3.95,4,.45,'rampart');
  roof(11,-9.55,12.3,4.3,4.3,5.65,false);
  const [cu,cv,cd]=worldPoint(11,17.95,-9.55);
  for(let i=-1;i<=1;i++)for(let j=0;j<15;j++)put(cu+i,cv-j,cd+j/(2*V)+.2,'#',15,GOLD);
  for(let i=-1;i<=0;i++)for(let j=-7;j<=7;j++)put(cu+j,cv-10+i,cd+2.4,'#',15,GOLD);
  put(cu,cv-10,cd+2.5,'+',15,ICE);
  light(11,20,-9.55,4,.48);
  // A cross-shaped thoroughfare stays open between the market bays.
  function stall(x,z,ink,index){
    const canvas=(a,k)=>{
      const stripe=floor(a*9)%2;
      return style(k<.07?'=':pick('/#%X'),r(10,15),stripe?STONE:ink);
    };
    for(const a of [-1,1])for(const b of [-1,1])block(x+a*2.1,z+b*1.22,deck,.16,.16,2.65,'wood');
    block(x,z+1,deck,4.55,1.15,1,'wood');
    face([x-2.55,4.75,z+1.85],[x+2.55,4.75,z+1.85],[x-2.55,6.25,z],canvas);
    face([x+2.55,4.75,z+1.85],[x+2.55,4.75,z-1.85],[x+2.55,6.25,z],
      (a,k)=>style(pick('=:#'),9,ink),true);
    face([x-2.55,4.25,z+1.85],[x+2.55,4.25,z+1.85],[x-2.55,4.75,z+1.85],canvas);
    for(let i=0;i<9;i++){
      const l=x-2.55+i*5.1/9;
      face([l,4.25,z+1.85],[l+.56,4.25,z+1.85],[l+.28,3.91,z+1.85],
        ()=>style('V',14,i%2?STONE:ink),true);
    }
    const goods=[GOLD,LEAF,FLAG,FOAM][index];
    for(let i=-2;i<=2;i++){
      const xx=x+i*.7;
      block(xx,z+1.15,3,.6,.58,.22,'wood');
      for(let j=0;j<4;j++)put(...worldPoint(xx+r(-.2,.2),3.35+r(0,.35),z+1.45),pick(['oO','*+','%o','<>'][index]),15,goods);
    }
    for(const a of [-1,1])light(x+a*2,3.9,z+1.6,2,.48);
    block(x+1.7,z+2.15,deck,.92,.92,.86,'crate');
    block(x+.68,z+2.18,deck,.84,.84,.68,'crate');
  }
  map.stalls.forEach(([x,z,ink],i)=>stall(x,z,ink,i));
  // Covered stone well at the eastern edge, iron winch and bucket.
  block(9,10,deck,2.75,2.75,.95,'rampart');
  block(9,10,2.96,2.12,2.12,.06,'well');
  for(const s of [-1,1])block(9+s*1.17,10,2.95,.19,.25,2.4,'wood');
  block(9,10,4.6,2.5,.18,.18,'wood');
  block(9,10,3.6,.1,.1,1.15,'iron');
  block(9,10,3.4,.51,.51,.55,'wood');
  roof(9,10,5.3,3.4,3.3,1.45,true);
  // Trestle bridge under the gatehouse.
  block(0,30,1.32,4.3,8.4,.68,'wood');
  face([-2.15,deck+.01,34.2],[2.15,deck+.01,34.2],[-2.15,deck+.01,25.8],
    (a,k)=>style(floor(k*25)%3?'#':'=',r(10,15),a<.09||a>.91?GOLD:BARK));
  function lamp(x,z){
    block(x,z,deck,.22,.22,2.45,'iron');
    block(x,z,deck+2.45,.52,.52,.85,'lamp');
    roof(x,z,deck+3.3,.88,.88,.5,false);
    light(x,deck+2.84,z,4.25,.78);
  }
  for(const side of [-1,1]){
    const x=side*2.08;
    block(x,30.8,deck+.85,.16,7.45,.17,'wood');
    for(const z of [27.6,30.7,34.2])block(x,z,.1,.38,.38,3,'wood');
    for(const z of [28,34.2])lamp(x,z);
  }
  for(const [x,z] of [[-8.6,-4],[-5.4,-4],[-14.6,4.4],[-2,7.9],[2,15],[9.3,4.3],[12.6,-6],[16,7.6],[-14.5,19],[14.5,19],[2.5,37],[-2.3,40],[-10,40],[9,40],[-2,23],[2,23]])lamp(x,z);
  // The wheel and vanes share the building depth field. Farmyards open
  // onto the east-west track between the threshing floor and the furrows.
  const mills=[],fires=[];
  function brazier(x,z,y){
    block(x,z,y,.74,.74,.85,'iron');
    block(x,z,y+.85,1.04,1.04,.42,'iron');
    fires.push(worldPoint(x,y+1.35,z));
    light(x,y+1.55,z,5.6,.8,FLAME);
  }
  for(const x of [-3.1,3.1])brazier(x,29.3,deck);
  for(const x of [-9.9,-4.1])brazier(x,-4.45,deck);
  for(const {x,z,kind,left,right} of map.farms){
    if(kind==='mill'){
      block(x,z,deck,4.9,4.4,5.85,'farm');
      block(x,z,7.85,5.2,4.7,.45,'wood');
      roof(x,z,8.3,5.75,5.2,3.7,false);
      block(x,z+2.75,7.16,.62,1.55,.62,'wood');
      mills.push(worldPoint(x,7.48,z+3.58));
    }else{
      block(x,z,deck,6.9,4.4,3.95,'farm');
      roof(x,z,5.95,7.55,5,3.7,true);
      for(const s of [-1,1])block(x+s*3.18,z+2.22,deck,.25,.25,4,'iron');
      block(x,z+2.23,5.62,6.7,.24,.31,'wood');
    }
    const sign=x<0?-1:1;
    const shed=x+sign*6.6;
    block(shed,z,deck,3.85,4,2.9,'farm');
    roof(shed,z,4.9,4.5,4.6,2.12,true);
    light(x-1.85,4,z+2.42,3,.54);
    for(const gx of [left,right]){
      for(let i=0;i<=4;i++)block(gx,43+i*2,deck,.19,.19,1,'wood');
      block(gx,47,deck+.54,.16,8.1,.2,'wood');
    }
    for(let j=0;j<3;j++){
      const xx=sign*(6+j*1.28);
      block(xx,37,deck,1.16,1.5,1.05,'hay');
      if(j===1)block(xx,37,3.05,1.16,1.5,.95,'hay');
    }
    // A two-wheeled cart beside the granary.
    const cx=sign*20.8;
    block(cx,44,2.7,2.1,3,.86,'crate');
    for(const offset of [-1.12,1.12]){
      block(cx+offset,45.9,2.88,.16,3.1,.18,'wood');
      for(let j=0;j<32;j++){
        const a=TAU*j/32;
        put(...worldPoint(cx+offset,2.8+.77*sin(a),44+.77*cos(a)),'O',13,BARK);
      }
    }
  }
  const houses=placeHouses(map,{cells,depth,wet,chimneys,lights});
  // Fragment the inverted surface normals into horizontal glints.
  for(let i=0;i<wet.length;i++){
    if(!wet[i])continue;
    const u=i%W,v=floor(i/W);
    const ref=mirror[i+round(1.7*sin(v*1.72)+r(-1,1))];
    if(ref){
      const ink=ref>>12;
      cells[i]=style(pick('_~-=+'),((ref>>8)&15)*.85+r(-2,2),ink===GOLD?GOLD:LAKE);
    }
    if(r()<.027/(detail*detail))spray.push([u,v,ref>>12===GOLD?GOLD:FOAM]);
  }
  for(let i=0;i<53;i++)embers.push([r(32*detail,W-32*detail),r(40*detail,134*detail),r(0,TAU)]);
  const wells=[];
  for(const [x,y] of [[109,66],[333,111],[187,124]]){
    let best=Infinity,point;
    for(const [u,v] of spray){
      const dist=hypot((u-x*detail)*cell,v-y*detail);
      if(dist<best){point=[u,v,depth[u+W*v]];best=dist}
    }
    if(point)wells.push(point);
  }
  return {seed,mills,fires,houses,cells,wet,depth,wells,crowns,chimneys,flags,lights,stems,spray,embers};
}
