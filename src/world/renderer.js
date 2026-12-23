"use strict";
// Palette order follows the surface ids in landscape.js.
const swatches=[
 ['cbd9ef','72a6df','e7f6ff','ffcc73','67c7a6','4b98e3','ff5747','a99281','78efff','97dfff','769dd1','d89768','02050d','9fe5cf'],

];
const rgb=swatches.map(s=>s.map(c=>c.match(/../g).map(k=>parseInt(k,16))));
const tables=rgb.map(s=>s.flatMap(c=>Array.from({length:16},(_,i)=>
  'rgb('+c.map(v=>min(255,round(3+v*(i/15)**1.11))).join(',')+')')));
const backdrop='#040812';
function cameraFor(g){
  const {width:w,height:h}=g.canvas;
  const sy=max(w/((W-2)*cell),h/H)*zoom,sx=sy*cell;
  const cx=clamp(C+panX,w/(2*sx),W-w/(2*sx));
  const cy=clamp(H/2+panY,h/(2*sy),H-h/(2*sy));
  return {w,h,sx,sy,ox:w/2-cx*sx,oy:h/2-cy*sy};
}
const lightMaps=new Map();
function canvasFor(w,h){
  if(typeof document==='undefined')return new OffscreenCanvas(w,h);
  const c=document.createElement('canvas');c.width=w;c.height=h;return c;
}
function halo(ink){
  const id=ink;
  if(!lightMaps.has(id)){
    const c=canvasFor(96,96);
    const g=c.getContext('2d'),a=g.createRadialGradient(48,48,0,48,48,48);
    const color=rgb[0][ink].join(',');
    for(const [k,v] of [[0,1],[.4,ink===INK?.9:.34],[1,0]])a.addColorStop(k,'rgba('+color+','+v+')');
    g.fillStyle=a;g.fillRect(0,0,96,96);lightMaps.set(id,c);
  }
  return lightMaps.get(id);
}
function brush(g,cam,s){
  const {w,h,sx,sy,ox,oy}=cam,pal=tables[0];
  const [left,top,right,bottom]=cam.clip||[0,0,w,h];
  let size=0;
  g.textAlign='center';g.textBaseline='middle';
  function glyph(ch,x,y,ink,v,k=1){
    const u=ox+sx*(x+.5),b=oy+sy*(y+.5);
    if(u<left-sy||b<top-sy||u>right+sy||b>bottom+sy)return;
    if(k!==size){
      size=k;g.font=(sy*1.14*k).toFixed(2)+'px "DejaVu Sans Mono",Consolas,monospace';
    }
    g.fillStyle=pal[ink*16+clamp(round(v),1,15)];
    g.fillText(ch,u,b);
  }
  function glow(x,y,r,alpha,ink){
    const u=ox+sx*(x+.5),b=oy+sy*(y+.5),R=r*sy*detail;
    if(u<left-R||u>right+R||b<top-R||b>bottom+R)return;
    g.globalAlpha=clamp(alpha);g.drawImage(halo(ink),u-R,b-R,2*R,2*R);g.globalAlpha=1;
  }
  function visible(x,y,d){
    return x>=0&&y>=0&&x<W&&y<H&&s.depth[round(y)*W+round(x)]<=d+.01;
  }
  function cloth(ch,x,y,v){
    g.fillStyle=backdrop;
    g.fillRect(ox+x*sx,oy+y*sy,sx+.3,sy+.3);
    glyph(ch,x,y,FLAG,v);
  }
  return {glyph,glow,visible,cloth};
}
// A single projection at fixed resolution for all zoom levels. Never
// switch the grid on drag or rebuild thousands of glyphs on pointerup.
const layers=new WeakMap();
const rasterHeight=10;
function bake(s){
  const sy=rasterHeight,sx=sy*cell,w=Math.ceil(W*sx),h=H*sy;
  const c=canvasFor(w,h);
  const g=c.getContext('2d',{alpha:false}),pal=tables[0];
  g.fillStyle=backdrop;g.fillRect(0,0,w,h);
  const {glow}=brush(g,{w,h,sx,sy,ox:0,oy:0},s);
  glow(C,124,75,.14,ROOF);
  glow(C-132,192,42,.13,FOAM);
  glow(C+48,150,46,.1,GOLD);
  g.font='bold 11.5px "DejaVu Sans Mono",Consolas,monospace';
  for(let i=0;i<s.cells.length;i++){
    const p=s.cells[i];
    if(!p||(p&255)===32||s.houses.owner[i])continue;
    const x=i%W,y=floor(i/W);
    g.fillStyle=pal[p>>>8];
    g.fillText(String.fromCharCode(p&255),(x+.5)*sx,(y+.5)*sy);
    if(p>>12===GOLD&&(p&255)===35&&y%4===0&&x%3===0)glow(x,y,1.9,.38,GOLD);
  }
  // Filter the same pixels once for distant views. All levels contain
  // exactly the same glyphs. No full-size resampling on each pan.
  const pyramid=[c];
  for(let level=1;level<=2;level++){
    const image=canvasFor(Math.ceil(W*sx/2**level),h/2**level);
    const target=image.getContext('2d',{alpha:false});
    target.drawImage(pyramid[level-1],0,0,pyramid[level-1].width/2,image.height);
    pyramid.push(image);
  }
  return pyramid;
}
function terrain(g,cam,s){
  if(!layers.has(s))layers.set(s,bake(s));
  const {w,h,sy,ox,oy}=cam;
  const level=sy<=3.35?2:sy<=6.7?1:0;
  const k=rasterHeight/(sy*2**level);
  g.drawImage(layers.get(s)[level],-ox*k,-oy*k,w*k,h*k,0,0,w,h);
}
function banners(pen,s,t,weather){
  const {visible,cloth}=pen;
  const force=weather===2?gust(t):0;
  for(const p of s.flags){
    const n=round((11+force*5)*detail);
    for(let i=1;i<=n;i++){
      const a=(i-1)/n;
      const dy=a*(1.15*sin(i*.57/detail-(weather===2?windPhase(t)*5.2:t*2.9))+(weather===1?3:1.1)-2.4*force);
      // Top edge stays attached even in a gale. Test the displaced letter,
      // not its original row, against the same depth field as the masonry.
      for(let j=0;j<4*detail;j++){
        if(i>n-3&&(j===1||j===2))continue;
        const u=p.u-i,v=p.v+dy+j;
        if(visible(u,v,p.d-j/(2*V)+.45))
          cloth(('%#M=')[(i+j)&3],u,v,15-j*.42/detail);
      }
    }
  }
}
function climate(pen,s,t,weather){
  const {glyph,glow,visible}=pen,gale=weather===2,up=weather===3;
  const travel=windPhase(t),force=gale?gust(t):0;
  const rng=randomStream(s.seed+421);
  // A crest arrives from the right, and passes canopy, stems and smoke together.
  function bend(u,v){return gale?force*(.76+.24*sin(u*.052+v*.019+travel*2.7)):0}
  for(const p of s.stems){
    const shift=bend(p.u,p.v),x=p.u+.36*sin(t*1.7+p.u*.1)-shift*3;
    if(visible(x,p.v,p.d+1.4)){
      glyph(p.flower?'*':shift>.35?'\\':'/',x,p.v-.7+.55*shift,p.flower?ICE:p.grain?GOLD:LEAF,p.flower?15:p.l+3);
      if(up&&p.flower)glyph('+',x,p.v-2-sin(t*3+p.u),MAGIC,15);
    }
  }
  for(const [x,y,d,rows,ink] of s.crowns){
    const lean=bend(x,y)*min(rows*.21,3.8)+.22*sin(t+x);
    for(let i=0;i<3;i++){
      const u=x-lean*(1-i/3);
      if(visible(u,y+i,d-i/2.4+.2))glyph(lean>1?'\\':'|',u,y+i,ink,ink===LEAF?11:7);
    }
  }
  for(const [x,y,d] of s.chimneys){
    for(let j=0;j<10;j++){
      const a=((up?-t:t)*.18+j/10+x)%1;
      const k=(a+1)%1;
      const u=x-k*detail*(3+15*bend(x,y))+sin(7*k-t+x)*k*2,v=y-k*detail*(9-force*6);
      if(visible(u,v,d+k*3))glyph(k<.34?'~':':',u,v,up?MAGIC:STONE,(weather===1?6:11)*(1-k));
    }
  }
  for(const [u,v,ink] of s.spray){
    const a=(gale?travel*2.8:t*1.5)+v*.42+u*.14;
    if(sin(a)>.12)glyph(gale?'=':'~',u-.65*cos(a),v,ink,8+6*sin(a));
    if(gale&&sin(a)>.65&&s.wet[v*W+u-1])glyph('-',u-1,v,ICE,12);
  }
  if(weather===1){
    // Randomise each impact, then trace its drop back from the landing site.
    for(let j=0;j<930;j++){
      const clock=rng()+t*rng(.58,1.35),id=floor(clock),a=clock-id;
      const rand=randomStream((s.seed^Math.imul(id,1387919)^Math.imul(j,908521))>>>0);
      const x=floor(rand(0,W)),y=floor(rand(0,H+32)),run=rand(45,99);
      const shower=.68+.19*sin(x*.047+t*.88)+.12*sin(y*.13+t*.61);
      if(rand()>shower)continue;
      if(a<.68){
        const h=run*(1-a/.68),u=x+h*rand(.12,.27);
        const light=rand(7,15)*min(1,a*9);
        glyph('/',u,y-h,FOAM,light,j%3?1:1.35);
        if(j%5===0)glyph('/',u+.26,y-h-1,FOAM,light*.55);
      }else if(s.wet[x+y*W]){
        const k=(a-.68)/.32;
        for(const sign of [-1,1]){
          const u=round(x+sign*(1+3*k));
          if(u>=0&&u<W&&s.wet[y*W+u])glyph(sign<0?'(':')',u,y,ICE,15-13*k);
        }
      }
    }
  }else if(gale){
    for(let j=0;j<18;j++){
      const u=((rng()-travel*rng(.045,.075))%1+1)%1*W,v=rng(0,H)+sin(t*1.2+j)*2;
      glyph(j%3?'~':'*',u,v,j%2?LEAF:BARK,12);
    }
  }else if(up){
    // Inverted currents draw glyphs out of actual lake cells.
    for(const [x,y,depth] of s.wells){
      for(let i=0;i<56;i++){
        const a=i/56*TAU+t*.52,r=detail*(12+2*sin(t*1.7+x));
        const u=round(x+r*cos(a)),v=round(y+r*.37*sin(a));
        if(s.wet[u+W*v])glyph(i%2?'~':'=',u,v,FOAM,11+4*sin(3*a+t));
      }
      for(let j=0;j<73;j++){
        const k=(t*.19+j/73)%1,a=k*9+j%2*Math.PI+t*.55;
        const u=x+(10-7*sin(k*2.7))*cos(a),v=y-k*47*detail+3*sin(a);
        if(!visible(u,v,depth+k*19+3))continue;
        glyph(code[j%code.length],u,v,j%4?MAGIC:ICE,15*(1-k**3));
        if(j%9===0)glow(u,v,3,.44*(1-k),MAGIC);
      }
    }
    for(let i=0;i<140&&s.spray.length;i++){
      const [x,y]=s.spray[floor(rng()*s.spray.length)];
      const a=(rng()+t*.29)%1,u=x+4*sin(6*a+i),v=y-38*detail*a;
      if(visible(u,v,s.depth[x+y*W]+16*a+1))glyph(i%2?'^':code[i%code.length],u,v,MAGIC,15-10*a);
    }
  }
}
// Reuse the cropped background while only the weather and actors move.
let viewportCache;
function paintBackground(g,cam,s,t){
  const {w,h,sx,ox,oy}=cam;
  const key=[w,h,sx,ox,oy].join('/');
  const assets=Object.values(map.buildings).map(house=>house.asset);
  const animated=assets.some(asset=>asset?.motion.playing);
  const hit=viewportCache?.key===key&&viewportCache.scene===s&&
    assets.every((asset,i)=>asset===viewportCache.assets[i]);
  if(!hit){
    const c=viewportCache?.image;
    const image=c&&c.width===w&&c.height===h?c:canvasFor(w,h);
    const target=image.getContext('2d',{alpha:false});
    terrain(target,cam,s);
    if(!animated)paintEdits(target,cam,s,t);
    viewportCache={key,scene:s,image,assets};
  }
  g.drawImage(viewportCache.image,0,0);
  if(animated)paintEdits(g,cam,s,t);
}
function paint(g,cam,s,t){
  paintBackground(g,cam,s,t);
  const pen=brush(g,cam,s),{glyph,glow}=pen;
  for(const l of s.lights){
    if(l.house){
      const asset=map.buildings[l.house].asset;
      const windows=asset?.partsState.House_01.windows;
      if(windows&&(!asset.settings.density||!windows.brightness||!windows.density||windows.fragmentation===100))continue;
    }
    if(!pen.visible(l.u,l.v,l.d+1.2))continue;
    const pulse=weather===3?.67+.32*cos(t*4):.88+.12*sin(t*2+l.u);
    glow(l.u,l.v,l.size,l.strength*pulse,weather===3?MAGIC:l.ink);
  }
  for(const [x,y,a] of s.embers){
    const u=x+2.6*sin(t*.73+a)-(weather===2?gust(t)*11:0),v=y+1.6*cos(t*.62+a);
    const k=.5+.5*sin(t*1.37+a);
    if(weather!==1){glow(u,v,3.3,k*.46,MAGIC);glyph('+',u,v,MAGIC,6+9*k,1.3)}
  }
  banners(pen,s,t,weather);
  for(let i=0;i<7;i++){
    const u=weather===2?W+17-(windPhase(t)*11+W*.27+s.seed%23)%(W+62):(t*4.4+W*.27+s.seed%23)%(W+62)-17;
    const x=u+(weather===2?1:-1)*abs(i-3)*6,y=25*detail+(i-3)*2.1+sin(t*.72+i)*.76;
    const wings=sin(t*4.7+i*.86)>.1?'\\/':'/\\';
    glyph(wings[0],x,y,ICE,11);glyph(wings[1],x+1,y,ICE,11);
  }
  climate(pen,s,t,weather);
  inhabitants(pen,actors,t,weather);
}
function renderWorld(g,t){
  const cam=cameraFor(g);
  paint(g,cam,scene,t);
  return cam;
}
