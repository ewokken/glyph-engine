"use strict";

// Bounded pages instead of a canvas per glyph. Zoom, rotation and jitter are
// applied to the destination rectangle, so they never grow the cache.
function glyphAtlas(font, pixels, baseline, strokeWidth = 0) {
  const size = Math.ceil(pixels * 1.65), span = size * 12;
  const entries = new Map();
  let sheet, pen, cursor = 0;
  function lookup(ch, color) {
    const key = ch + color;
    let item = entries.get(key);
    if (item) return item;
    if (cursor === 144) cursor = 0;
    if (!cursor) {
      if (entries.size >= 144 * 12) entries.clear();
      sheet = canvasFor(span, span);
      pen = sheet.getContext("2d");
      pen.font = font;
      pen.textAlign = "center";
      pen.textBaseline = baseline;
      pen.lineWidth = strokeWidth || 1;
    }
    const x = (cursor % 12) * size, y = Math.floor(cursor / 12) * size;
    const cx = x + size / 2, cy = y + size / 2;
    const base = baseline === "alphabetic" ? pixels * .31 : 0;
    pen.fillStyle = color;
    if (strokeWidth) {
      pen.strokeStyle = color;
      pen.strokeText(ch, cx, cy + base);
    }
    pen.fillText(ch, cx, cy + base);
    item = {sheet, x, y, size, base};
    cursor++;
    entries.set(key, item);
    return item;
  }
  return lookup;
}

const modelSheets = new Map();
function materialSheet(font, stroke) {
  const key = font + '/' + stroke;
  if (!modelSheets.has(key)) {
    const px = parseFloat(font.match(/[\d.]+px/)[0]);
    const factor = 16 / px;
    const lookup = glyphAtlas(font.replace(/[\d.]+px/, "16px"),16,"alphabetic",stroke*factor);
    modelSheets.set(key, {lookup, factor});
  }
  return modelSheets.get(key);
}

// Preserve the face transform and clip. One draw replaces text shaping,
// stroking and an additional save/restore pair for every moving letter.
function stampGlyph(ctx, sheet, matrix, ch, color, x, y, baseline, rotation, scale) {
  const stamp = sheet.lookup(ch,color);
  const a = Math.cos(rotation)*scale, b = Math.sin(rotation)*scale;
  const m = matrix;
  ctx.setTransform(m.a*a + m.c*b, m.b*a + m.d*b,
    m.c*a - m.a*b, m.d*a - m.b*b,
    m.a*x + m.c*y + m.e, m.b*x + m.d*y + m.f);
  const side = stamp.size/sheet.factor;
  ctx.drawImage(stamp.sheet,stamp.x,stamp.y,stamp.size,stamp.size,
    -side/2,baseline-stamp.base/sheet.factor-side/2,side,side);
}

// Default scene grid: collect all transformed letters into one small RGBA
// image. Cache only the alpha of a letter; its tint can change every frame.
const inkMasks = new Map(), inkColors = new Map();
function inkMask(font, px, stroke, ch) {
  const size = Math.max(4, Math.ceil(px));
  const key = [font,size,stroke,ch].join("/");
  let mask = inkMasks.get(key);
  if (mask) return mask;
  const n = Math.ceil(size*1.65)+4, center = n/2;
  const ctx = canvasFor(n,n).getContext("2d",{willReadFrequently:true});
  ctx.font = font.replace(/[\d.]+px/,size+"px");
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const baseline = Math.round(center+size*.31);
  if (stroke) {
    ctx.lineWidth = stroke*size/parseFloat(font.match(/[\d.]+px/)[0]);
    ctx.strokeText(ch,center,baseline);
  }
  ctx.fillText(ch,center,baseline);
  const rgba=ctx.getImageData(0,0,n,n).data;
  const alpha=new Uint8Array(n*n);
  for(let i=0;i<alpha.length;i++)alpha[i]=rgba[4*i+3];
  mask={n,alpha,baseline,size};
  if(inkMasks.size>=1024)inkMasks.clear();
  inkMasks.set(key,mask);
  return mask;
}
function inkChannels(color) {
  let rgb = inkColors.get(color);
  if (!rgb) {
    rgb = color[0]==="#" ? color.slice(1).match(/../g).map(v=>parseInt(v,16)) : color.match(/\d+/g).map(Number);
    inkColors.set(color,rgb);
  }
  return rgb;
}

// Each visible region is convex. Fill its horizontal spans once per model
// transform. No foreground hole can reveal a hidden face, even mid-glitch.
function faceOwners(scene,m,scale,w,h) {
  const owner = new Uint16Array(w*h);
  for (const face of scene.surfaces) for (const region of face.regions) {
    const pts=region.map(([x,y])=>[x*m.a*scale+m.e,y*m.d*scale+m.f]);
    const ys=pts.map(p=>p[1]);
    const end=Math.min(h,Math.ceil(Math.max(...ys)-.5));
    for(let y=Math.max(0,Math.ceil(Math.min(...ys)-.5));y<end;y++){
      let left=w,right=0;
      for(let j=0;j<pts.length;j++){
        const a=pts[j],b=pts[(j+1)%pts.length];
        if((a[1]>y+.5)===(b[1]>y+.5))continue;
        const x=a[0]+(b[0]-a[0])*(y+.5-a[1])/(b[1]-a[1]);
        left=Math.min(left,x);right=Math.max(right,x);
      }
      if(right>left)owner.fill(face.order+1,y*w+Math.ceil(left-.5),y*w+Math.ceil(right-.5));
    }
  }
  return owner;
}
const inkTargets = new WeakMap();
function inkTarget(ctx,scene,scale) {
  const {width:w,height:h}=ctx.canvas,m=ctx.getTransform();
  if(w*h>500000||m.b||m.c||m.a<=0||m.d<=0)return null;
  const key=[scene.id,scene.form,w,h,m.a*scale,m.d*scale,m.e,m.f].join("/");
  let target=inkTargets.get(ctx);
  if(!target||target.key!==key){
    const sheet=canvasFor(w,h),pen=sheet.getContext('2d');
    target={key,w,h,sheet,pen,pixels:pen.createImageData(w,h),owner:faceOwners(scene,m,scale,w,h)};
    inkTargets.set(ctx,target);
  }
  target.pixels.data.fill(0);
  target.m=m;
  const px=m.a*parseFloat(ctx.font.match(/[\d.]+px/)[0]);
  if(target.font!==ctx.font||target.px!==px){
    target.font=ctx.font;
    target.px=px;
    target.masks=new Map();
  }
  return target;
}
function compositeInk(ctx,target){
  target.pen.putImageData(target.pixels,0,0);
  ctx.save();ctx.resetTransform();ctx.drawImage(target.sheet,0,0);ctx.restore();
}
function plotInk(target,face,stroke,ch,color,x,y,baseline,angle,scale) {
  const {m,w,h,owner,px}=target;
  const pixels=target.pixels.data;
  let masks=target.masks.get(stroke);
  if(!masks)target.masks.set(stroke,masks=new Map());
  let mask=masks.get(ch);
  if(!mask)masks.set(ch,mask=inkMask(target.font,px,stroke,ch));
  const {alpha,n,baseline:base,size}=mask;
  const tint=inkChannels(color);
  const cx=x*m.a+m.e-.5,cy=y*m.d+m.f-.5;
  const ratio=size/(px*scale),a=Math.cos(angle)*ratio,b=Math.sin(angle)*ratio;
  const offset=base-.5-baseline*m.d*size/px;
  const r=Math.ceil(px*scale*.9)+1;
  const endX=Math.min(w,Math.ceil(cx+r)),endY=Math.min(h,Math.ceil(cy+r));
  for(let j=Math.max(0,Math.floor(cy-r));j<endY;j++){
    const u0=(n-1)*.5+b*(j-cy),v0=offset+a*(j-cy);
    for(let i=Math.max(0,Math.floor(cx-r));i<endX;i++){
      const index=j*w+i;
      if(owner[index]!==face)continue;
      const u=u0+a*(i-cx),v=v0-b*(i-cx);
      if(u<0||v<0||u>=n-1||v>=n-1)continue;
      const p=u|0,q=v|0,k=q*n+p,fx=u-p,fy=v-q;
      const opacity=(alpha[k]*(1-fx)+alpha[k+1]*fx)*(1-fy)
        +(alpha[k+n]*(1-fx)+alpha[k+n+1]*fx)*fy;
      if(opacity<.5)continue;
      const d=index*4,weight=pixels[d+3]*(1-opacity/255),sum=weight+opacity;
      pixels[d]=(tint[0]*opacity+pixels[d]*weight)/sum;
      pixels[d+1]=(tint[1]*opacity+pixels[d+1]*weight)/sum;
      pixels[d+2]=(tint[2]*opacity+pixels[d+2]*weight)/sum;
      pixels[d+3]=sum;
    }
  }
}
