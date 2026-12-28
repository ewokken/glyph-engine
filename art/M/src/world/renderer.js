"use strict";
// Palette order follows the surface ids in landscape.js.
const swatches=[
 ['e0d4c7','82abc4','fff5cf','ffb95e','78a393','558695','d34a50','b79374','998ef7','b5dce1','aab1b9','dda471','0b1018','76d5c6','f68339','a8364a','9aaf73','d8b493','978b83'],
 ['f4dfbc','91b2c4','fffbe7','ffbf65','8dad88','589499','af3544','c5946a','9f87e7','c1e1dc','989fa9','bc7249','101a23','a3d8b8','de542c','af3d51','b6b974','e7c599','b8a18e']
];
if(typeof laws!=='undefined')swatches.forEach((s,i)=>s.push(...laws.slice(1).map(l=>i?l.sun:l.moon)));
const rgb=swatches.map(s=>s.map(c=>c.match(/../g).map(k=>parseInt(k,16))));
const tables=rgb.map(s=>s.flatMap(c=>Array.from({length:16},(_,i)=>
  'rgb('+c.map(v=>min(255,round(3+v*(i/15)**1.11))).join(',')+')')));
let daylight=0,backdrop='#0b111c';
function setLight(value){
  daylight=value?1:0;
  backdrop=daylight?'#21232a':('#0b111c');
}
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
  const id=ink+32*daylight;
  if(!lightMaps.has(id)){
    const c=canvasFor(96,96);
    const g=c.getContext('2d'),a=g.createRadialGradient(48,48,0,48,48,48);
    const color=rgb[daylight][ink].join(',');
    for(const [k,v] of [[0,1],[.4,ink===INK?.9:.34],[1,0]])a.addColorStop(k,'rgba('+color+','+v+')');
    g.fillStyle=a;g.fillRect(0,0,96,96);lightMaps.set(id,c);
  }
  return lightMaps.get(id);
}
const movingSheets = new Map();
function movingFont(px){
  // A finite set of raster sizes even during continuous wheel zoom.
  const size=px<5?5:px<9?9:px<16?16:32;
  if(!movingSheets.has(size)){
    const font=size+'px "DejaVu Sans Mono",Consolas,monospace';
    movingSheets.set(size,glyphAtlas(font,size,'middle'));
  }
  return {lookup:movingSheets.get(size),ratio:px/size};
}
function brush(g,cam,s){
  const {w,h,sx,sy,ox,oy}=cam,pal=tables[daylight];
  const [left,top,right,bottom]=cam.clip||[0,0,w,h];
  const x0=(left-ox)/sx-.5,x1=(right-ox)/sx-.5;
  const y0=(top-oy)/sy-.5,y1=(bottom-oy)/sy-.5;
  const near=(x,y,r)=>x>=x0-r&&x<=x1+r&&y>=y0-r&&y<=y1+r;
  const normal=movingFont(sy*1.14);
  let size=0,scaled;
  g.textAlign='center';g.textBaseline='middle';
  function glyph(ch,x,y,ink,v,k=1){
    const u=ox+sx*(x+.5),b=oy+sy*(y+.5);
    if(u<left-sy||b<top-sy||u>right+sy||b>bottom+sy)return;
    if(k!==1&&k!==size){
      size=k;scaled=movingFont(sy*1.14*k);
    }
    const font=k===1?normal:scaled;
    const stamp=font.lookup(ch,pal[ink*16+clamp(round(v),1,15)]);
    const side=stamp.size*font.ratio;
    g.drawImage(stamp.sheet,stamp.x,stamp.y,stamp.size,stamp.size,u-side/2,b-side/2,side,side);
  }
  function glow(x,y,r,alpha,ink){
    const u=ox+sx*(x+.5),b=oy+sy*(y+.5),R=r*sy*detail;
    if(u<left-R||u>right+R||b<top-R||b>bottom+R)return;
    g.globalAlpha=clamp(alpha);g.drawImage(halo(ink),u-R,b-R,2*R,2*R);g.globalAlpha=1;
  }
  function visible(x,y,d){
    x=round(x);y=round(y);
    return x>=0&&y>=0&&x<W&&y<H&&s.depth[y*W+x]<=d+.01;
  }
  function cloth(ch,x,y,v){
    g.fillStyle=backdrop;
    g.fillRect(ox+x*sx,oy+y*sy,sx+.3,sy+.3);
    glyph(ch,x,y,FLAG,v);
  }
  return {glyph,glow,visible,cloth,near};
}
// A single projection at fixed resolution for all zoom levels. Never
// switch the grid on drag or rebuild thousands of glyphs on pointerup.
const layers=new WeakMap();
const rasterHeight=8;
// A static letter needs one alpha stencil, independent of tint and day.
// Work in strips to avoid allocating another full-size terrain framebuffer.
const carvingMasks=new Map();
function cutMask(ch){
  if(carvingMasks.has(ch))return carvingMasks.get(ch);
  const g=canvasFor(12,14).getContext('2d',{willReadFrequently:true});
  g.font='bold 9.2px "DejaVu Sans Mono",Consolas,monospace';
  g.textAlign='center';g.textBaseline='middle';
  g.fillText(String.fromCharCode(ch),6,7);
  const mask=[],data=g.getImageData(0,0,12,14).data;
  for(let i=0;i<168;i++)if(data[4*i+3])mask.push(i%12-6,floor(i/12)-7,data[i*4+3]/255);
  carvingMasks.set(ch,mask);return mask;
}
function printTerrain(g,s,pal,w,h,sx,sy,ground){
  const inks=pal.map(inkChannels);
  const strip=25;
  for(let start=0;start<H;start+=strip){
    const end=min(H,start+strip),rows=(end-start)*sy;
    const block=g.createImageData(w,rows),out=block.data;
    const line=new Uint32Array(out.buffer);
    for(let y=start;y<end;y++){
      const offset=(y-start)*sy*w;
      let a=0;
      for(let x=0;x<W;x++){
        const b=round((x+1)*sx);
        line.fill(ground[y*W+x],offset+a,offset+b);a=b;
      }
      line[offset+w-1]=line[offset+w-2];
      for(let j=1;j<sy;j++)line.copyWithin(offset+j*w,offset,offset+w);
    }
    for(let y=max(0,start-1);y<min(H,end+1);y++)for(let x=0;x<W;x++){
      const p=s.cells[y*W+x],ch=p&255;
      if(!p||ch===32)continue;
      const ink=p>>12;
      const sun=daylight&&(ink===LEAF||ink===RUNE||ink===TURF||ink===PAVER||ink===ASH||ink===SOIL);
      const color=inks[sun?min((ink+1)*16-1,(p>>>8)+2):p>>>8];
      const px=round((x+.5)*sx),py=(y+.5-start)*sy,mask=cutMask(ch);
      for(let j=0;j<mask.length;j+=3){
        const u=px+mask[j],v=py+mask[j+1];
        if(u<0||u>=w||v<0||v>=rows)continue;
        const k=(v*w+u)*4,a=mask[j+2];
        out[k]+=(color[0]-out[k])*a;
        out[k+1]+=(color[1]-out[k+1])*a;
        out[k+2]+=(color[2]-out[k+2])*a;
      }
    }
    g.putImageData(block,0,start*sy);
  }
}
function paper(hex){
  const n=parseInt(hex.slice(1),16);
  return new Uint32Array(new Uint8Array([n>>16,n>>8,n,255]).buffer)[0];
}
function bake(s){
  s={...s,depth:s.houses.groundDepth};
  const sy=rasterHeight,sx=sy*cell,w=Math.ceil(W*sx),h=H*sy;
  const c=canvasFor(w,h);
  const g=c.getContext('2d',{alpha:false}),pal=tables[daylight];
  const groundInk=new Uint32Array(W*H).fill(paper(backdrop));
  const {glow}=brush(g,{w,h,sx,sy,ox:0,oy:0},s);
  if(daylight){
    // Invert the depth projection to trace sun shadows on the ground.
    // The light comes from upper left. Never darken a roof with its own shadow.
    const shade=new Uint8Array(W*H);
    for(let i=0;i<s.depth.length;i++){
      const y=floor(i/W),x=i%W;
      const height=(s.depth[i]-(y-origin)/V)/3-deck;
      const ink=s.cells[i]>>12;
      if(height<.4||ink===LEAF||ink===SLATE)continue;
      const u=x+round(height*U*.94),v=y+round(height*V*2.35);
      if(u+1<W&&v+1<H){
        const j=v*W+u;
        shade[j]=shade[j+1]=shade[j+W]=shade[j+W+1]=1;
      }
    }
    // A pine is a vertical billboard. Project its whole taper from its roots,
    // instead of collapsing the tip and trunk into a detached horizontal stripe.
    for(const tree of s.trees){
      const [x,y]=worldPoint(tree.x,deck,tree.z);
      const n=tree.h*U*.94;
      for(let j=0;j<=n;j++){
        const u=round(x+j),v=round(y+j*.35*V/(.94*U));
        const radius=(1-j/n)*tree.h*.67;
        if(u<0||u>=W)continue;
        for(let q=-floor(radius);q<=radius;q++){
          if(v+q>=0&&v+q<H)shade[(v+q)*W+u]=1;
        }
      }
    }
    const surfaces=['#505748','#765043','#455340','#8c7257','#704d3b','#405544'].map(paper);
    if(s.sites){
      surfaces[1]=paper('#50423e');surfaces[2]=paper('#414635');
      surfaces[3]=paper('#72604c');surfaces[4]=paper('#483126');
    }
    const shadows=['#232f36','#463137','#2f3c35','#634b40','#503732','#293737'].map(paper);
    const [water,forest,rock,tiles,shadowBase]=['#182b38','#182b29','#243039','#14202e',backdrop].map(paper);
    for(let i=0;i<s.cells.length;i++){
      const y=floor(i/W),x=i%W,ink=s.cells[i]>>12;
      const height=(s.depth[i]-(y-origin)/V)/3-deck;
      const ground=ink===PAVER?3:ink===TURF?2:ink===ASH?1:ink===SOIL?4:ink===GOLD?4:
        sin(x*.076+sin(y*.036))+cos(y*.16+x*.046)>.3?0:5;
      const shadow=shade[i]+(shade[i-1]||0)+(shade[i+1]||0)+(shade[i+W]||0)+(shade[i-W]||0)>2;
      groundInk[i]=s.wet[i]?water:height<-.08?rock:height<.06?(shadow?shadows:surfaces)[ground]:
        ink===LEAF?forest:ink===SLATE?rock:ink===ROOF?tiles:shadowBase;
    }
  }else{
    const earth=['#141f21','#302522','#221f23'].map(paper);
    for(let i=0;i<s.cells.length;i++){
      const ink=s.cells[i]>>12;
      if(ink>=TURF)groundInk[i]=earth[ink-TURF];
    }
  }
  printTerrain(g,s,pal,w,h,sx,sy,groundInk);
  if(!daylight){
    glow(C,124,65,.066,SLATE);
    glow(C-132,192,42,.065,FOAM);
    glow(C-42,180,56,.105,EMBER);
  }
  if(!daylight)for(let y=0;y<H;y+=4)for(let x=0;x<W;x+=3){
    const p=s.cells[y*W+x];
    if(p>>12===GOLD&&(p&255)===35)glow(x,y,1.9,.38,GOLD);
  }
  const fog=g.createRadialGradient(w*.49,h*.46,h*.13,w*.49,h*.46,w*.52);
  if(daylight){
    fog.addColorStop(0,'#ffecbe08');fog.addColorStop(.55,'#c7cfa804');fog.addColorStop(1,'#151c28bf');
  }else{
    fog.addColorStop(0,'#1a102200');fog.addColorStop(.58,'#130d2307');fog.addColorStop(1,'#02020de3');
  }
  g.fillStyle=fog;g.fillRect(0,0,w,h);
  // Filter the same pixels once for distant views. All levels contain
  // exactly the same glyphs. No full-size resampling on each pan.
  // Freeze distant vegetation in the base layer, retaining weather-driven tips.
  const pen=brush(g,{w,h,sx,sy,ox:0,oy:0},s);
  for(const [x,y,d,rows,ink] of s.crowns)if((x+y)%5)
    for(let j=0;j<3;j++)if(pen.visible(x,y+j,d-j/2.4+.2))pen.glyph('|',x,y+j,ink,9);
  for(const p of s.stems)if(!p.flower&&!p.grain&&(p.u+p.v)%7&&pen.visible(p.u,p.v,p.d+1.4))
    pen.glyph('/',p.u,p.v-.7,LEAF,p.l+2);
  const pyramid=[c];
  for(let level=1;level<=2;level++){
    const image=canvasFor(Math.ceil(W*sx/2**level),h/2**level);
    const target=image.getContext('2d',{alpha:false});
    target.drawImage(pyramid[level-1],0,0,pyramid[level-1].width/2,image.height);
    pyramid.push(image);
  }
  return pyramid;
}
function rasterLevel(sy){return sy<=2.68?2:sy<=5.36?1:0}
function terrain(g,cam,s){
  if(!layers.has(s))layers.set(s,[]);
  const cache=layers.get(s);
  cache[daylight]??=bake(s);
  const {w,h,sy,ox,oy}=cam;
  const level=rasterLevel(sy);
  const k=rasterHeight/(sy*2**level);
  g.drawImage(cache[daylight][level],-ox*k,-oy*k,w*k,h*k,0,0,w,h);
}
// Orthographic depth grows along (1,1,1). Moving glyphs first compete
// against the static surface, then against each other, not their draw order.
function movingLayer(pen){
  const front=new Map(),halo=[];
  function offer(type,args,d){
    const x=round(args[1]),y=round(args[2]);
    if(!pen.visible(x,y,d)||pen.near&&!pen.near(x,y,4))return;
    const index=y*W+x,old=front.get(index);
    if(!old||d>old.d)front.set(index,{type,args,d});
  }
  return {
    visible:pen.visible,near:pen.near,
    glyph:(ch,x,y,ink,value,k,d)=>offer('glyph',[ch,x,y,ink,value,k],d),
    cloth:(ch,x,y,value,d)=>offer('cloth',[ch,x,y,value],d),
    glow(x,y,r,alpha,ink,d){halo.push({x,y,r,alpha,ink,d})},
    flush(){
      for(const h of halo){
        const cover=front.get(round(h.y)*W+round(h.x));
        if(!cover||cover.d<=h.d+.6)pen.glow(h.x,h.y,h.r,daylight?h.alpha*.62:h.alpha,h.ink);
      }
      // Font footprints can span adjacent cells. Draw nearer footprints last.
      for(const p of [...front.values()].sort((a,b)=>a.d-b.d))pen[p.type](...p.args);
    }
  };
}
function sails(pen,s,t,weather){
  for(const [u,v,d,type] of s.mills){
    if(!pen.near(u,v,38))continue;
    const angle=t*.32+windPhase(t)*(weather===2?.75:.18);
    if(type==='water'||type==='gear'||type==='lace'){
      const radius=type==='water'?2.51:type==='gear'?3.23:4.26;
      for(let i=0;i<120;i++){
        const a=angle+i*TAU/120;
        for(let j=i%10?18:0;j<=20;j++){
          const r=j*radius/20,x=cos(a)*r,y=sin(a)*r;
          pen.glyph(i%10?'=':'#',u+x*U,v+(x-2*y)*V,j<18?BARK:type==='lace'?GOLD:STONE,15,1,d+x+y);
        }
      }
      pen.glyph('@',u,v,GOLD,15,2,d+.6);
      continue;
    }
    for(let b=0;b<4;b++){
      const a=angle+b*Math.PI/2,c=cos(a),sn=sin(a);
      for(let i=0;i<32;i++)for(let j=0;j<(i>9?6:1);j++){
        const along=i*.148,across=j*.154;
        const x=along*c-across*sn,y=along*sn+across*c;
        pen.glyph(j===0?'#':i%5?j%3?'/':'x':'+',u+x*U,v+(x-2*y)*V,j?(type?ICE:STONE):BARK,j?13:15,type?1.41:1,d+x+y);
      }
    }
    pen.glyph('@',u,v,GOLD,15,2,d+.6);
  }
}
function braziers(pen,s,t){
  for(const [u,v,d] of s.fires){
    for(let j=0;j<12;j++){
      const k=(j/12+t*.86)%1;
      const x=u+sin(j*7+t*4)*(1.6-k)-k;
      const y=v-7*k;
      if(pen.visible(x,y,d+k*1.5+.65))
        pen.glyph(k>.72?'^':j%3?'!':'#',x,y,k>.55?FLAME:GOLD,15-k*4,1.36-k*.5);
    }
    if(pen.visible(u,v,d+.55))pen.glow(u,v-2,4.4,.52+.11*sin(t*9+v),FLAME);
  }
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
        if(i>n-2-(j%3)*1.6&&j!==0||i>n*.65&&j===3)continue;
        const u=p.u-i,v=p.v+dy+j;
        const d=p.d-(dy+j)/(2*V)+.45;
        if(visible(u,v,d))
          cloth(i===6||j===3&&i>=4&&i<=8?'+':('/#X=')[(i+j)&3],u,v,15-j*.34,d);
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
    if(!p.flower&&!p.grain&&(p.u+p.v)%7||!pen.near(p.u,p.v,7))continue;
    const shift=bend(p.u,p.v),x=p.u+.36*sin(t*1.7+p.u*.1)-shift*3;
    if(visible(x,p.v,p.d+1.4)){
      glyph(p.flower?'*':shift>.35?'\\':'/',x,p.v-.7+.55*shift,p.flower?ICE:p.grain?GOLD:LEAF,p.flower?15:p.l+3);
      if(up&&p.flower)glyph('+',x,p.v-2-sin(t*3+p.u),MAGIC,15);
    }
  }
  for(const [x,y,d,rows,ink] of s.crowns){
    if((x+y)%5||!pen.near(x,y,10))continue;
    const lean=bend(x,y)*min(rows*.21,3.8)+.22*sin(t+x);
    for(let i=0;i<3;i++){
      const u=x-lean*(1-i/3);
      if(visible(u,y+i,d-i/2.4+.2))glyph(lean>1?'\\':'|',u,y+i,ink,ink===LEAF?11:7);
    }
  }
  for(const [x,y,d,id] of s.chimneys){
    const stack=map.buildings[id]?.asset?.partsState.House_01.chimney;
    if(stack&&(!stack.density||stack.state==='Abandoned'&&stack.stage>30&&stack.intensity>0))continue;
    for(let j=0;j<10;j++){
      const a=((up?-t:t)*.18+j/10+x)%1;
      const k=(a+1)%1;
      const u=x-k*detail*(3+15*bend(x,y))+sin(7*k-t+x)*k*2,v=y-k*detail*(9-force*6);
      if(visible(u,v,d+k*3))glyph(k<.34?'~':':',u,v,up?MAGIC:STONE,(weather===1?6:11)*(1-k));
    }
  }
  for(const [u,v,ink] of s.spray){
    const a=(gale?travel*2.8:t*1.5)+v*.42+u*.14;
    if(sin(a)>.12)glyph(gale?'=':sin(a)>.87?'~':'_',u-.65*cos(a),v,ink,8+6*sin(a));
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
const viewports=[];
function paintBackground(g,cam,s,t){
  const {w,h,sx,ox,oy}=cam;
  let viewportCache=viewports[daylight];
  const key=[w,h,sx,ox,oy,daylight,reliefKey(worldMode)].join('/');
  const assets=Object.values(map.buildings).map(house=>house.asset);
  const hit=viewportCache?.key===key&&viewportCache.scene===s&&
    assets.every((asset,i)=>asset===viewportCache.assets[i]);
  if(!hit){
    const c=viewportCache?.image;
    const image=c&&c.width===w&&c.height===h?c:canvasFor(w,h);
    const target=image.getContext('2d',{alpha:false});
    terrain(target,cam,s);
    if(worldMode)paintPlate(target,cam,s);
    paintEdits(target,cam,s,t,false);
    viewports[daylight]=viewportCache={key,scene:s,image,assets};
  }
  g.drawImage(viewportCache.image,0,0);
  paintEdits(g,cam,s,t,true);
}
function paint(g,cam,s,t){
  paintBackground(g,cam,s,t);
  const pen=brush(g,cam,s),{glyph,glow}=pen;
  for(const l of s.lights){
    if(lateCity()&&!l.house&&buriedLamp(l))continue;
    if(daylight&&l.ink===GOLD)continue;
    let lightInk=l.ink,lightPower=1;
    if(l.house){
      const asset=map.buildings[l.house].asset;
      const windows=asset?.partsState.House_01.windows;
      if(windows){
        if(!asset.settings.density||!windows.brightness||!windows.density||windows.fragmentation===100)continue;
        const {progress,power}=phaseOf(windows,asset.motion.time+max(0,t-asset.at));
        if(windows.state==='Abandoned'||windows.state==='Dissolving')lightPower=max(0,1-progress*power*1.7);
        if(progress*power>.18){
          if(windows.state==='Consecrated')lightInk=ICE;
          if(['Eclipse','Corrupted'].includes(windows.state))lightInk=MAGIC;
        }
      }
    }
    if(!pen.visible(l.u,l.v,l.d+1.2))continue;
    const pulse=weather===3?.67+.32*cos(t*4):.88+.12*sin(t*2+l.u);
    glow(l.u,l.v,l.size,l.strength*pulse*lightPower,weather===3?MAGIC:lightInk);
  }
  if(!daylight)for(const [x,y,a] of s.embers){
    const u=x+2.6*sin(t*.73+a)-(weather===2?gust(t)*11:0),v=y+1.6*cos(t*.62+a);
    const k=.5+.5*sin(t*1.37+a);
    if(weather!==1){glow(u,v,3.3,k*.46,MAGIC);glyph('+',u,v,MAGIC,6+9*k,1.3)}
  }
  if(!lateCity()||worldMode===5)braziers(pen,s,t);
  for(let i=0;i<7;i++){
    const u=weather===2?W+17-(windPhase(t)*11+W*.27+s.seed%23)%(W+62):(t*4.4+W*.27+s.seed%23)%(W+62)-17;
    const x=u+(weather===2?1:-1)*abs(i-3)*6,y=25*detail+(i-3)*2.1+sin(t*.72+i)*.76;
    const wings=sin(t*4.7+i*.86)>.1?'\\/':'/\\';
    glyph(wings[0],x,y,ICE,11);glyph(wings[1],x+1,y,ICE,11);
  }
  climate(pen,s,t,weather);
  const moving=movingLayer(pen);
  banners(moving,s,t,weather);
  sails(moving,s,t,weather);
  inhabitants(moving,actors,t,weather);
  moving.flush();
  if(worldMode)beacons(pen);
  if(ignition!==null)paintSignal(pen,t);
}
function renderWorld(g,t){
  const cam=cameraFor(g);
  paint(g,cam,scene,t);
  return cam;
}
