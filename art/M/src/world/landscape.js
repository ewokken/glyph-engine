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
  const buildings={},roads=[],woods=[],refuges=[[-6,54],[-15,54],[19,53]];
  const pen={left:7,right:17,near:57,far:52};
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
    {id:"farm-mill",far:43,near:51,x:-14,z:38,kind:'mill',left:-18,right:-5},
    {id:"farm-barn",far:43,near:51,x:13,z:38,kind:'barn',left:7,right:19}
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
    mill:[-12,4,42],barn:[13,4,44],graves:[20,6.5,-15],goats:[12,2,54],forest:[2,2,54]};
  return {seed:SCENE_SEED,landmarks,buildings,precincts,farms,pen,stalls,roads,woods,refuges};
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
      MAGIC=8,FOAM=9,SLATE=10,BARK=11,INK=12,RUNE=13,FLAME=14,EMBER=15,TURF=16,PAVER=17,ASH=18;
// Digital Engraving. Signed courses are in projected world space, not screen pixels.
const strokes={roof:'//vVx=',walls:'[]+#:.',frame:'|!#=',door:'||!#',foundation:'#%[]',chimney:'[]:#',windows:'#M|'};
function score(part,u,v,side){
  const x=floor(u),y=floor(v),band=(y%6+6)%6,stagger=x+3*floor(y/3);
  switch(part){
    case 'roof':
      if(!band)return stagger%5?'=':'+';
      if(band===1)return stagger%4?'v':'V';
      return side?(stagger%3?'\\':'x'):(stagger%4?'/':':');
    case 'frame':case 'door':return x%3===0&&y%5===0?'+':side?'/':'|';
    case 'windows':return y%5===0?'+':x%3?'#':'|';
    default:
      const joint=(stagger%8+8)%8;
      return y%3===0?(joint?'=':'+'):joint===0?'[':joint===7?']':side?(joint%3?'x':'/'):joint%3?'#':':';
  }
}
// Value noise is fixed in the house coordinate system. Stage only moves
// the threshold, never its origin. All faces see the same infection field.
function reach(seed,x,y){
  const n=.55*surfaceNoise(seed,x*1.53,y*1.53)+.13*surfaceNoise(seed^413,x*4.8,y*4.8);
  return clamp(.5+n*(1.46-.87*abs(n)),.005,.995);
}
function inscribe(g,s,c,r,x,y){
  const a=s.part,A=s.art,side=s.tone==='side',u=floor(x*11),v=floor((y+x*.57735)*10);
  const key=hash32(gridKey(s.effectSeed,c,r)),chance=key%100;
  let value=parseInt(g.color.slice(1,3),16);
  if(!value)return g;
  if(s.house&&s.engraved){
    const row=a==='roof'?v:floor((y+(side?1:-1)*x*.57735)*13);
    const band=(row%6+6)%6;
    g.text=score(a,u,row,side);
    if(a==='roof'){
      if(!band)g.ink=u%5?SLATE:RUNE;
      value=round(value*(!band?1.19:band===2?.77:1));
    }else if(s.band){
      g.text=['<+==:=>','[=+==:]','||:x:||','<=>:+:=','[]::+=:','/:+:/:+'][roles.indexOf(A.role)][abs(c+7*100)%7];
      if(c%7===0)g.ink=SLATE;
    }else if(s.fabric){
      g.text=c%5?'%':'|';g.ink=(floor(c/3)&1)?FLAG:STONE;
    }else if(s.herbs){g.text='Yv;/'[key%4];g.ink=LEAF}
    else if(a==='walls'&&band===2&&chance<12)g.text='.';
    if(A.cut&&chance<A.cut*.65&&(a==='foundation'||a==='walls')){g.ink=SLATE;g.text='[#%/]#'[key%6]}
    if(A.wealth>40&&a==='frame'&&chance<A.wealth*.35)g.ink=SOIL;
    if(A.trade&&s.band&&chance<A.trade)g.ink=FLAG;
    if(A.lit&&chance<A.lit&&(s.band||a==='roof'&&!band||a==='windows')){
      g.ink=a==='windows'?ICE:GOLD;
      if(u%5===0)g.text='+';
    }
    if(A.forest&&a!=='windows'&&reach(A.lineage,x,y)<A.forest*.008){
      g.ink=LEAF;g.text='vY}/:'[key%5];
    }
    if(A.abyss&&reach(A.lineage^914,x,y)<A.abyss*.007){
      g.text='<>:0?/'[key%6];g.ink=chance<24?MAGIC:SLATE;g.dx+=.35*sin(y*13);
    }
    if(A.world){
      const mode=A.world;
      let mark=/port|aerial|bus|wire/.test(s.name);
      if(mode===1)mark ||= /tabernacle/.test(s.name)||s.band&&u%3===0;
      if(mode===2)mark ||= /bough|root/.test(s.name)||s.band&&chance<46;
      if(mode===3)mark ||= /echo/.test(s.name)||a==='roof'&&abs(v+u*.44)%13<1;
      if(mode===4)mark ||= /tablet|tooth/.test(s.name)||a==='windows'||a==='roof'&&u%6===0;
      if(mode===6)mark ||= /batten|seal/.test(s.name)||a==='roof'&&!A.isolated&&reach(A.lineage^121,x,y)<.29&&chance<73;
      if(mode===7)mark ||= /waterline|pile/.test(s.name)||a==='roof'&&v%5===0||s.band&&u%4;
      if(mode===8)mark ||= /token|fringe|canopy/.test(s.name)&&floor(u/4)%2===0||a==='roof'&&abs(v)%9<2;
      if(mode===5)mark ||= s.band&&u%6!==0||a==='roof'&&((v%7===0&&abs(u)%12<9)||(u%12===0&&abs(v)%7<4));
      if(mark){
        const chars=laws[mode].marks;
        g.ink=18+mode;g.text=chars[abs(u+row)%chars.length];
        value=round(value*1.26+42);
      }
    }
    value=clamp(value,0,255);g.color=grayColors[value];
  }
  if(s.state==='Intact'||!s.progress||!s.power)return g;
  const t=s.clock,p=s.progress,k=s.power,n=reach(s.stateSeed,x,y);
  const salt=hash32(key^s.stateSeed)/uint32Range;
  const wave=(salt+t/3)%1;
  let gain=1;
  if(s.state==='Abandoned'&&a==='windows'){
    g.ink=SLATE;gain=1-.94*p*k;
    if(n<p)g.text=chance<55?'|':'.';
  }else if(s.state==='Eclipse'){
    const d=x+.34*y-.29*sin(y*4+t*1.57)-.42+.45*(n-.5);
    const width=p*k*.36;
    if(abs(d)<width*.53)return null;
    if(abs(d)<width*1.42){
      g.text='<>?:%/+'[abs(u+v+floor(t*5))%7];g.ink=MAGIC;
      g.dy+=.59*sin(t*4+v)*k;gain=3;
    }else if(abs(d)<width*2.7){g.ink=RUNE;gain=.71;g.dx+=Math.sign(d)*k}
  }else if(n<=p){
    const age=clamp((p-n)*4),w=k*(.48+.52*age);
    switch(s.state){
      case 'Weathered':
        if(a==='windows')break;
        if(salt<.57*k){g.text='.:;/+'[key%5];g.ink=chance<34?TURF:ASH}
        gain=1-.39*w;break;
      case 'Abandoned':
        g.ink=ASH;gain=1-.61*w;
        if(salt<k*.22)g.text=sin(t*1.47+salt*25)>.88?'/':'.';
        break;
      case 'Decaying':
        gain=1-.53*w;
        if(salt<.39*k){
          const fall=(t*.46+salt*19)%1;
          if(fall>.64)return null;
          g.text=';,:#'[key%4];g.dy+=fall*fall*6;g.rotation+=fall*1.5;g.ink=SOIL;
        }break;
      case 'Consecrated':{
        const arc=abs(x)*.68+abs(y+1.15),ray=(arc*.56+t*.34)%1;
        const pulse=Math.pow(ray,7);
        g.ink=ray>.82?ICE:GOLD;gain=1+w*(.38+pulse*5);
        if((u+v)%5===0||ray>.9){g.text=c%3?'+':'*';g.scale+=.22*w}
        break;
      }
      case 'Overgrown':{
        const stem=sin(x*15+sin(y*4)*1.2);
        const tip=(t*.23+y*.34+salt*.09+10)%1;
        if(stem<k*1.42-.5||p>.9){
          g.text=tip<.21?'.':tip<.39?'i':stem<-.5?'Y':c%2?'v':'/';
          g.dy+=w*(.44-tip);g.ink=tip>.82?TURF:LEAF;gain=1.2+w*.45;
        }else gain=1-.45*w;
        break;
      }
      case 'Corrupted':{
        const surge=.5+.5*cos(n*17-t*4+y*1.4);
        if(salt<k||p===1)g.text='01%?/[]#'[abs(key%8+floor(t*2*salt))%8];
        g.ink=p>=.65&&surge>.63?MAGIC:chance<42?SLATE:ROOF;
        gain=.86+w*(.18+surge*3.1);
        if(p>.25)g.dx+=w*(p-.25)*2.8*sin(floor(y*4)*17+t*4);
        if(p>.6&&surge<.23&&salt<(p-.6)*k)return null;
        break;
      }
      case 'Dissolving':
        if(salt<k&&wave>.8)return null;
        g.ink=FOAM;g.text=wave>.5?'.':':';
        g.dy-=wave*2.6*w;g.dx+=sin(y*9+t*2)*w;g.scale*=1-.76*wave*w;gain=1.6-wave;
        break;
    }
  }
  if(gain!==1)g.color=glyphColor(value,gain);
  return g;
}

function world(map,bare=false){
  const {seed}=map,r=randomStream(seed),pick=s=>s[floor(r()*s.length)];
  const cells=new Uint32Array(W*H),depth=new Float32Array(W*H).fill(-999);
  const wet=new Uint8Array(W*H),mirror=new Uint32Array(W*H);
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
            const paint=material(a,k,u,v);
            if(paint===null)continue;
            mirrorDepth[i]=z;mirror[i]=paint;
          }
        }else if(z>=depth[i]-.0001){
          const paint=material(a,k,u,v);
          if(paint===null)continue;
          depth[i]=z;cells[i]=paint;wet[i]=0;
        }
      }
    }
  }
  // Local soil noise is independent of the order in which the map is drawn.
  function paving(x,z,road){
    const row=floor(z*1.52),a=x*.88+(row&1)*.5,b=z*1.52;
    const px=a-floor(a),pz=b-row;
    const stone=sin(floor(a)*253.37+row*37.61);
    const moss=sin(x*1.35+z*.66)+cos(z*2.35-x*.45)+sin(z*.95-x*.34);
    const worn=road||abs(x+7)<4&&z<1||abs(x-11)<3&&z<0;
    if(!worn&&moss>.37){
      return style(pick(".,:;v'`"),8+moss*1.7+r(-2,2),TURF);
    }
    const edge=min(px,1-px,pz,1-pz);
    // A radial inlay marks the centre of the market, aligned with the two streets.
    const dist=hypot(x,z-6);
    if(dist<2.2){
      const spoke=abs(sin(6*Math.atan2(z-6,x)));
      if(abs(dist-1.93)<.15||dist<1.6&&spoke<.2)return style('+',14,PAVER);
      return style(pick('#:%'),dist<.62?14:7,dist<.62?BARK:ASH);
    }
    const seam=edge<.093;
    const ink=worn?PAVER:ASH;
    const light=(worn?12.4:9.6)+stone*1.45+r(-1.6,1.6);
    return style(seam?pick('.:'):stone>.46?pick('/:+x'):pick('::+/;.'),seam?light*.44:light,ink);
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
      cells[i]=style(rim?pick('~~=_.'):pick('~~__-..=  '),rim?15:r(8,14)+wave,rim?FOAM:LAKE);
      continue;
    }
    depth[i]=x+z+deck;
    if(tile===MEADOW){
      // Two strips of grain give the approach a field before the tree line.
      if(map.farms.some(f=>z>f.far&&z<f.near&&x>f.left&&x<f.right)){
        const furrow=floor((x+17)*3)%3;
        const ear=sin(8*z+3*x)>0;
        cells[i]=style(furrow?pick(ear?'v!YY':'|//:'):'.',furrow?r(8,14):4,ear?GOLD:SOIL);
        if(bare)cells[i]=style(" .v.:,i"[hash32(i^seed)%7],(8+sin(x*.48+z*.13)*2)*clamp((67-edge)/28,0,1),LEAF);
        if(furrow&&r()<.032&&!bare)stems.push({u,v,d:depth[i],l:11,grain:true});
        continue;
      }
      const field=sin(x*.48+z*.13)+sin(z*.72+.5*sin(x*.32));
      const bank=edge<shore+.48;
      const shade=clamp(1-(edge-39)/28,.4,1);
      const blade=bank?pick('+~=#'):pick(" .,v'//iv;: .");
      cells[i]=style(blade,bank?12:(r(6,12)+field*1.7)*shade,bank?RUNE:LEAF);
      if(edge<48&&r()<.015)stems.push({u,v,d:depth[i],l:8,flower:r()<.18});
    }else if(edge<=bank){
      cells[i]=paving(x,z,tile===TRAIL);
    }else if(tile===TRAIL){
      const seam=floor(x*2+floor(z*2)%2*.5)%3===0;
      cells[i]=style(seam?pick('=[=]'):pick(':++_-=.'),r(10,15),edge>shore?BARK:SOIL);
    }else{
      const green=edge>20||x< -9||x>10;
      cells[i]=style(pick(green?' .;:,   ':'.  .:-_  '),r(4,8),green?LEAF:SLATE);
    }
  }
  // Dressed corner stones follow the same horizontal courses as the wall.
  function quoin(row,tone){
    return style(['=',':','#','+','_','%','+','.'][row%8],tone-(row%4===0?2:0),STONE);
  }
  function block(x,z,base,w,b,h,kind){
    const l=x-w/2,q=x+w/2,j=z-b/2,f=z+b/2,top=base+h;
    for(let side=0;side<2;side++){
      const length=side?b:w;
      const masonry=(a,k,u,v)=>{
        const col=floor(a*length*3.2),row=floor((1-k)*h*2.35);
        const tone=(side?7.3:12.9)+r(-1.6,1.6)-1.5*(1-k);
        if(kind==='beacon'){
          const slot=abs(a-.5);
          return slot<.29&&k>.16&&k<.99-slot*.64?style(slot<.06?'!':'#',15,slot<.06?GOLD:ICE):style('|',12,BARK);
        }
        if(kind==='watch'){
          if(watchLoop(a,k*h,h))return style(k*h<5?'|':'#',k*h<5?9:15,GOLD);
          if(a<.05||a>.95)return quoin(row,tone+1);
          return style(score('walls',col*2,row,side),tone+r(-1,1),STONE);
        }
        if(kind==='buttress')return quoin(row,tone+.35);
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
          return style(abs(a-.5)<.025?(row%3?'!':'+'):pick('M|#/'),k>.6?13:8,k>.6?GOLD:BARK);
        if(a<.055||a>.945)return quoin(row,tone+1);
        if(row%8===0||row===1)return style(row?'=':'[==+===]'[col%8],tone+3,row?STONE:SLATE);
        if((kind==='tower'||kind==='gate')&&k*h>1.4&&k*h<h-1&&a>.16&&a<.84&&col%7<2&&row%8>1&&row%8<7){
          const bright=(floor(col/6)+floor(row/8)*3+round(x+z))%5!==0;
          return style(row%8===2?'^':row%8===6?'U':'#',bright?15:3,bright?GOLD:STONE);
        }
        const patch=sin(col*.62+row*.36+x);
        return style(score('walls',col*2,row,side),tone+r(-1,1)+(patch>.85?-3:1),kind==='rampart'&&row===0?SLATE:STONE);
      };
      face(side?[q,base,f]:[l,base,f],side?[q,base,j]:[q,base,f],side?[q,top,f]:[l,top,f],masonry);
    }
    face([l,top,j],[q,top,j],[l,top,f],(a,k)=>style(pick(kind==='wood'?'#-||=':kind==='well'?'~~=_':'%#+:-'),r(10,15),kind==='wood'?BARK:kind==='well'?FOAM:kind==='produce'||kind==='lamp'?GOLD:STONE),false,false);
  }
  function roof(x,z,y,w,b,h,gable){
    const l=x-w/2,q=x+w/2,j=z-b/2,f=z+b/2;
    // Keep the landscape RNG at the same offset for a given roof sample.
    function tile(side){
      return (a,k,u,v)=>{
        if(k>=.07&&a>=.05&&a+k<=.96)r();
        r();
        const line=floor(k*h*4.8);
        const edge=a<.04||a+k>.96||k<.054;
        const seam=edge||line%12===0;
        const grain=sin(u*3.71+v*1.55)*1.1;
        return style(edge?(side?'/':String.fromCharCode(92)):score('roof',u,line,side),
          seam?15:(side?8.7:14.3)+grain+(line%5===0?2:0),seam?(edge?STONE:RUNE):ROOF);
      };
    }
    if(gable){
      face([l,y,f],[q,y,f],[x,y+h,f],(a,k)=>style(a<.1||a+k>.9?'#':pick('+=|%'),12,BARK),true);
      face([q,y,f],[q,y,j],[x,y+h,f],(a,k,u,v)=>{r();const tone=r(11,15);return style(score('roof',u,k*h*5,true),tone,(k<.07||k>.94)?SLATE:ROOF)});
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
        const ch=rim?(j<0?'/':'\\'):j===0?(i%4?'|':'+'):(i%7===0?'+':pick(j<0?'//v^:':'x:;./'));
        const age=sin(u*1.22+v*.54);
        const tip=age*sin(i*.24)*(i/rows)*w*.47;
        const level=shade+r(-2,1.5);
        if(!rim&&abs(j)>w*.45&&sin(i*.18+age*7)>.66)continue;
        put(u+j+tip,v-rows+i,d+(rows-i)/(2.4*detail)+.25,ch,level*(far?.58:.83),ink);
      }
    }
    put(u,v,d+.1,'|',9,BARK);
  }
  function finial(x,z,y,w){
    const [u,v,d]=worldPoint(x,y,z);
    const n=round(w*V*2);
    for(let k=0;k<=n;k++){
      const radius=k===n-3?2:k===n-4||k<3?1:0;
      for(let j=-radius;j<=radius;j++)put(u+j,v-k,d+k/(2*V),k===n?'^':j?'+':'|',k%3?15:12,SLATE);
    }
  }
  function beacon(x,z,y,w,h,large=false) {
    const stage=h*.34;
    roof(x,z,y,w,w,stage,false);
    block(x,z,y+stage*.53,w*.37,w*.37,h*.44,'beacon');
    block(x,z,y+h*.61,w*.5,w*.5,.34,'iron');
    roof(x,z,y+h*.61+.34,w*.57,w*.57,h*.41,false);
    finial(x,z,y+h*1.02+.34,large?2.45:1.55);
    light(x,y+h*.45,z+w*.2,large?6:3,.48,ICE);

  }
  function stepped(x,z,y,w,h){
    const band=w/5;
    for(let j=-2;j<=2;j++){
      const lift=h*(1-.34*abs(j));
      block(x+j*band,z,y,band,.31,lift,'rampart');
      block(x+j*band,z,y+lift,band+.15,.52,.24,'iron');
    }

  }

  function tower(x,z,base,w,h,top,flag=false,kind='tower'){
    block(x,z,base,w,w,h,kind);
    block(x,z,base+h-.65,w+.64,w+.64,.7,'rampart');
    if(kind==='watch'){
      block(x,z,base+3.99,w+.27,w+.27,.31,'rampart');
      for(const sign of [-1,1]){
        block(x+sign*(w/2-.23),z+w/2,base,.48,.42,h-.6,'buttress');
        block(x+w/2,z+sign*(w/2-.23),base,.42,.48,h-.6,'buttress');
      }
    }
    const watch=kind==='watch',gate=watch&&abs(x)<6;
    top*=watch?(gate?.98:x<0?.89:1.13):x<-6?1.06:.86;
    const lip=base+h+.05;
    roof(x,z,lip,w+1,w+1,top,false);
    if(w>5){
      // A stepped archive, flanked by two offset chimney stacks.
      stepped(x,z+w*.51,lip,w,top*.84);
      for(const a of [-1,1]){
        const py=lip+top*(a<0?.88:.65);
        block(x+a*w*.33,z-.73,lip,.72,.94,py-lip,'buttress');
        block(x+a*w*.33,z-.73,py,.99,1.13,.37,'iron');
      }
    }else if(gate||x<-10&&!watch){
      stepped(x,z+w*.51,lip,w*.83,top*.73);
    }else if(watch){
      block(x-.78,z-.68,lip,.63,.77,top+.39,'buttress');
      block(x-.78,z-.68,lip+top+.39,.81,.94,.33,'iron');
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
  if(!bare){
  wall(0,-wallLine,52,true);
  for(const s of [-1,1]){
    wall(s*wallLine,0,52,false);
    wall(s*14.5,wallLine,23,true);
    tower(s*26.6,26.6,deck,4.4,7.15,4.1,true,'watch');
    tower(s*26.6,-26.6,deck,4.4,s<0?5.32:7.15,s<0?2.2:3.55,s===1,'watch');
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
  // Sagging iron chain across the gate, with three pendants.
  for(let i=0;i<=96;i++){
    const k=i/96,x=(k-.5)*9.7,y=8.5-2.25*4*k*(1-k);
    const [u,v,d]=worldPoint(x,y,28.28);
    put(u,v,d+.12,i%3?'o':'#',i%3?11:15,i%3?SLATE:STONE);
    if(i===24||i===48||i===72){
      for(let j=1;j<=6;j++)put(u,v+j,d+.2-j/(2*V),j===6?'V':'o',14,j===6?FLAG:BARK);
    }
  }
  // Forked standards on the outward face, suspended from iron rods.
  for(const x of [-4.85,4.85]){
    const z=29.03;
    block(x,z,7.44,2.38,.14,.12,'iron');
    face([x-.92,3.2,z],[x+.92,3.2,z],[x-.92,7.44,z],(a,k)=>{
      const edge=abs(a-.5);
      if(k<.34-edge*.62)return null;
      if(abs(edge*.65+abs(k-.61)-.23)<.048)return style('+',14,GOLD);
      return style(edge>.41?'|':'#',edge>.41?14:10+2*sin(a*16),edge>.41?BARK:EMBER);
    });
  }
  // Great hall, two flanking turrets and a tall central keep.
  block(-7,-12,deck,12,10,7.3,'tower');
  block(-7,-12,9.3,12.6,10.6,.64,'rampart');
  roof(-7,-12,9.94,13,11,4,false);
  tower(-7.62,-12.39,10,5.95,5.38,6.42);
  // Iron crown over the keep. Each tooth has a masonry base and a tapered blade.
  function pinnacle(x,z,y,h,w){
    block(x,z,y,w,w,h*.32,'buttress');
    block(x,z,y+h*.29,w*1.24,w*1.24,.26,'iron');
    roof(x,z,y+h*.32,w*1.15,w*1.15,h*.68,false);
    const [u,v,d]=worldPoint(x,y+h,z);
    for(let i=0;i<6;i++)put(u,v-i,d+i/(2*V)+.3,i===5?'^':i===2?'+':'!',14,i===2?GOLD:ICE);
  }
  tower(-12.4,-16,deck,3.6,8.5,4.2);
  tower(-1.6,-16,deck,3.6,9,4.6);
  for(const x of [-12.2,-1.8])tower(x,-7.65,deck,3.8,x< -10?10.6:7.2,5.16);
  block(-7,-6.8,deck,4.1,1.9,4.8,'gate');
  roof(-7,-6.8,6.8,4.75,2.5,2.25,true);
  for(const x of [-10.2,-3.8]){
    face([x-.52,6,-6.94],[x+.52,6,-6.94],[x-.52,9.3,-6.94],
      (a,k)=>style(abs(a-.5)<.1||abs(k-.65)<.07?'+':'#',14,abs(a-.5)<.1||abs(k-.65)<.07?SOIL:FLAG));
  }
  // Three split tally boards hang on the upper stepped facade.
  // Read as a comb from afar and as a woven mark on approach.
  const fasciaZ=-8.99;
  block(-7.62,fasciaZ,17.91,3.54,.28,.24,'iron');
  for(const n of [-1,0,1]){
    const x=-7.62+n*1.11,bottom=n?15.93:15.41;
    face([x-.47,bottom,fasciaZ+.155],[x+.47,bottom,fasciaZ+.155],[x-.47,17.91,fasciaZ+.155],(a,k)=>{
      if(k<.22-.39*abs(a-.5))return null;
      const knot=abs(abs(a-.5)+abs(k-.61)*2-.31)<.09;
      return style(knot?'+':k>.89?'=':a>.48?'/':'x',knot?15:13,knot?ICE:k>.89?SOIL:FLAG);
    });
  }
  light(-7.62,16.75,fasciaZ+.2,3.18,.24,EMBER);
  // The guild's tally, pinned beneath the parapet above the hall.
  block(-7,-6.69,8.52,4.87,.49,.79,'iron');
  face([-9.33,8.56,-6.41],[-4.67,8.56,-6.41],[-9.33,9.3,-6.41],
    (a,k,u,v)=>style(k<.2||k>.8?'=':'[+|:<>:|+]'[floor(a*20)%10],13,k<.2||k>.8?SLATE:STONE));
  for(const x of [-10.65,-3.35]){
    block(x,-6.49,deck,.75,1,7.16,'buttress');
    face([x-.61,4,-5.95],[x+.61,4,-5.95],[x-.61,9.11,-5.95],(a,k)=>{
      if(k<.22-.38*abs(a-.5))return null;
      const seam=abs(a-.5)<.065&&k>.35;
      return style(seam?'!':(a<.2||a>.8?'|':'#'),13,seam?STONE:FLAG);
    });
  }
  for(const x of [-11.23,-9.23,-4.77,-2.77]){
    block(x,-6.89,deck,.48,.68,7.48,'buttress');
    block(x,-6.78,deck,.69,.8,2.38,'buttress');
  }
  stepped(0,27.28,deck+4.95,5.22,2.38);
  // Chapel nave, buttresses, tall lancets, belfry and gilded cross.
  block(12,-14,deck,6.4,9,5.6,'chapel');
  roof(12,-14,7.6,7.1,9.7,4.5,true);
  for(const z of [-18,-15,-12,-10]){
    block(15.85,z,deck,1.44,.64,2.1,'buttress');
    block(16.1,z,deck,.65,.65,4.3,'buttress');
    pinnacle(16.1,z,6.3,3.8,.85);
    face([15.12,6.85,z+.29],[16.4,5.26,z+.29],[15.12,7.65,z+.29],
      (a,k)=>style(k>.68?'=':'%',13,STONE));
  }
  block(11,-9.55,deck,3.45,3.55,4.15,'gate');
  block(11,-9.55,6.15,3.45,3.55,5.7,'chapel');
  block(11,-9.55,11.85,3.95,4,.45,'rampart');
  beacon(11,-9.55,12.3,4.3,5.15,true);
  // Chapel burial ground. Stone steles, votive embers and a lightning-split yew.
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const x=18.5+i*2.35,z=-17.5+j*3.1;
    block(x,z,deck,1.34,2.28,.19,'buttress');
    block(x,z-.89,deck+.19,1.05,.42,.88,'buttress');
    roof(x,z-.89,deck+1.07,1.18,.54,.67,true);
    if((i+j)%2===0){
      const [u,v,d]=worldPoint(x,deck+1.65,z-.89);
      for(let q=0;q<10;q++)put(u,v-q,d+q/(2*V)+.2,'#',15,ICE);
      for(let q=-3;q<=3;q++)put(u+q,v-6,d+1.59,'+',15,ICE);
      light(x+.41,deck+.72,z+.45,2.52,.72,FLAME);
      block(x+.41,z+.45,deck+.19,.18,.18,.47,'lamp');
      put(...worldPoint(x+.41,deck+.78,z+.45),'*',15,FLAME);
    }
  }
  function thorn(x,y,z,height,tilt,levels){
    const steps=Math.ceil(height*9);
    for(let i=0;i<=steps;i++){
      const k=i/steps;
      const [u,v,d]=worldPoint(x+k*tilt+.14*sin(k*6),y+height*k,z);
      const w=floor(levels*.95*(1-.48*k));
      for(let j=-w;j<=w;j++)put(u+j,v,d+.08,j===-w?'/':i%3?'!':'#',j===-w?15:9,j===-w?SOIL:BARK);
    }
    if(!levels)return;
    for(const a of [-1,1]){
      const k=a<0?.58:.84;
      thorn(x+tilt*k,y+height*k,z,height*(a<0?.62:.49),a*(levels+.52),levels-1);
    }
  }
  thorn(20.3,deck,-20.4,6.5,-.51,3);
  light(20.3,deck+5.25,-20.4,7.4,.28,MAGIC);
  // A cross-shaped thoroughfare stays open between the market bays.
  function stall(x,z,ink,index){
    const canvas=(a,k)=>{
      const stripe=floor(a*9)%2;
      const hem=k<.14||k>.88,stitch=abs(a*12-floor(a*12)-.5)<.13;
      return style(hem?'=+v='[floor(a*32)%4]:stitch?'|':stripe?'/':'x',r(10,15),stripe?STONE:ink);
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
  }
  // Trestle bridge under the gatehouse.
  block(0,30,1.32,4.3,8.4,.68,'wood');
  face([-2.15,deck+.01,34.2],[2.15,deck+.01,34.2],[-2.15,deck+.01,25.8],
    (a,k)=>style(floor(k*25)%3?floor(a*17)%4?'|':'x':'=',r(10,15),a<.09||a>.91?SLATE:BARK));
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
    lamp(x,34.2);
  }
  const mills=[],fires=[];
  if(!bare){
  for(const [x,z] of [[-14.6,4.4],[-2,7.9],[2,15],[9.3,4.3],[12.6,-6],[16,7.6],[-14.5,19],[14.5,19],[2.5,37],[-2.3,40],[-10,40],[9,40],[-2,23],[2,23]])lamp(x,z);
  // The wheel and vanes share the building depth field. Farmyards open
  // onto the east-west track between the threshing floor and the furrows.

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
      for(const sign of [-1,1])block(x+sign*2.39,z+2.18,deck,.42,.55,5.8,'buttress');
      block(x,z+2.26,5.61,5,.34,.3,'wood');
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
    block(shed,z+2.03,4.61,4.15,.22,.21,'wood');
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
  // Goat fold on the far side of the crop rows, with a hinged gate and manger.
  const {left,right,near,far}=map.pen;
  for(const z of [far,near]){
    for(let x=left;x<=right;x+=2)block(x,z,deck,.21,.21,1.29,'wood');
    for(const level of [.43,.98])block((left+right)/2,z,deck+level,right-left,.14,.15,'wood');
  }
  for(const x of [left,right]){
    for(const z of [far+1.5,near-1.5])block(x,z,deck,.22,.22,1.29,'wood');
    for(const level of [.43,.98])block(x,(far+near)/2,deck+level,.14,near-far,.15,'wood');
  }
  block(left+.85,far+.7,deck,1.3,.75,.59,'crate');
  block(left+.85,far+.7,deck+.59,1.15,.62,.22,'hay');
  for(let i=0;i<=12;i++)put(...worldPoint(left+.1,deck+.4+i*.06,far+1.5+i/6),'/',15,BARK);
  light(left+.8,deck+.9,far+1.1,3.75,.41,GOLD);
  }
  const houses=placeHouses(map,{cells,depth,wet,chimneys,lights});
  // Fragment the inverted surface normals into horizontal glints.
  for(let i=0;i<wet.length;i++){
    if(!wet[i])continue;
    const u=i%W,v=floor(i/W);
    const sample=clamp(u+round(1.7*sin(v*1.72)+r(-1,1)),0,W-1);
    const ref=mirror[v*W+sample];
    if(ref){
      const ink=ref>>12;
      cells[i]=style(pick('_~-=.'),((ref>>8)&15)*.85+r(-2,2),ink===GOLD?GOLD:LAKE);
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
  return {seed,trees:map.woods,mills,fires,houses,cells,wet,depth,wells,crowns,chimneys,flags,lights,stems,spray,embers};
}
