"use strict";

// v1 is an in-memory copy, independent of both the active tab and the map.
function snapshotHouse(at){
  if(settings.object!=='House_01')throw Error('Выберите модель дома');
  const data=structuredClone({version:1,settings,partsState:{House_01:partsState.House_01},motion,at});
  const parts=data.partsState.House_01;
  for(const key of ['walls','foundation','roof','windows','frame','door','chimney']){
    const material=parts[key];
    if(!material||!(material.characterSet==='inherit'||Object.hasOwn(characterSets,material.characterSet)))
      throw Error('Проверьте материал дома');
    for(const [field,{max}] of Object.entries(materialFields)){
      const v=material[field];
      if(!Number.isFinite(v)||v<0||v>max)throw Error('Проверьте параметры материала');
    }
  }
  if(!['screen','surface'].includes(settings.mode)||!Object.hasOwn(characterSets,settings.characterSet)
    ||!(settings.resolution>=50&&settings.resolution<=180&&settings.density>=0&&settings.density<=100)
    ||!Number.isInteger(settings.seed)||settings.seed<0||settings.seed>4294967295)
    throw Error('Проверьте настройки модели');
  return data;
}

// One material palette for the scene, preview and Studio GIF.
const houseInks={windows:GOLD,roof:ROOF,door:BARK,frame:BARK,foundation:SLATE};
function moonlight(part,color){
  const level=parseInt(color.slice(1,3),16);
  if(!level)return '#000000';
  const ink=houseInks[part]??STONE;
  const gain=part==='windows'?3.2:part==='roof'?1.65:part==='frame'||part==='door'?1.65:1.21;
  return tables[0][ink*16+clamp(round(level*gain/17),1,15)];
}
const houseLayers=new WeakMap();
let baseHouse;
function stockHouse(){
  // First render can happen after edits. Never read a live draft here.
  return baseHouse??={settings:DEFAULTS,partsState:createMaterialState(objects),
    motion:{playing:false,time:0,speed:1,mode:'off'},at:0};
}
const pixelsPerUnit=126,layerSize=768;
function houseImage(asset,t){
  const step=asset.motion.playing?floor((t-asset.at)*15):0;
  let cache=houseLayers.get(asset);
  if(cache?.step===step)return cache.image;
  const image=cache?.image||canvasFor(layerSize,layerSize);
  const ctx=image.getContext('2d'),model=scenes.House_01;
  ctx.resetTransform();ctx.clearRect(0,0,layerSize,layerSize);
  ctx.translate(layerSize/2,layerSize/2);
  ctx.scale(pixelsPerUnit,pixelsPerUnit);
  ctx.translate(-model.centerX,-model.centerY);
  const scale=referenceHeight/(model.bounds.bottom-model.bounds.top)*asset.settings.resolution/100;
  ctx.scale(1/scale,1/scale);
  ctx.font=fontSize+'px '+getComputedStyle(canvas).fontFamily;
  ctx.textAlign='center';ctx.textBaseline='alphabetic';
  const playback={...asset.motion,time:asset.motion.time+step/15*asset.motion.speed};
  objectPainter(ctx,{...asset,motion:playback},moonlight)(model,scale,measureGrid(ctx));
  houseLayers.set(asset,{image,step});
  return image;
}
function paintEdits(g,cam,s,t){
  const {sx,sy,ox,oy,w,h}=cam,model=scenes.House_01;
  for(const slot of s.houses.slots){
    const asset=map.buildings[slot.id].asset||stockHouse();
    if(!slot.runs.length||ox+slot.right*sx<0||oy+slot.bottom*sy<0||
       ox+slot.left*sx>w||oy+slot.top*sy>h)continue;
    const image=houseImage(asset,t);
    const unit=slot.k*sx,size=layerSize*unit/pixelsPerUnit;
    const x=ox+(slot.u+.5)*sx+model.centerX*unit-size/2;
    const y=oy+(slot.v+.5)*sy+model.centerY*unit-size/2;
    g.save();
    g.beginPath();
    for(const [a,b,n] of slot.runs)g.rect(ox+a*sx,oy+b*sy,n*sx,sy);
    g.clip();
    g.fillStyle=backdrop;g.fillRect(x,y,size,size);
    if(size<layerSize/2)g.imageSmoothingQuality='medium';
    g.drawImage(image,x,y,size,size);
    g.restore();
  }
}
