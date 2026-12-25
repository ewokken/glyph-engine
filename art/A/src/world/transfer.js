"use strict";

// v1 is an in-memory copy, independent of both the active tab and the map.
function snapshotHouse(at){
  if(settings.object!=='House_01')throw Error('Выберите модель дома');
  const data=structuredClone({version:1,settings,partsState:{House_01:partsState.House_01},motion,at});
  const parts=data.partsState.House_01;
  const m=data.motion;
  if (!['material','off','glitch','flow','noise','signal','instability'].includes(m.mode) ||
    !Number.isFinite(m.time)||m.time<0||![.25,.5,1,1.5,2].includes(m.speed)||typeof m.playing!=='boolean')
    throw Error('Проверьте параметры движения');
  if(m.mode==='off'||m.mode==='material'&&!Object.values(parts).some(hasEffects))m.playing=false;
  for(const key of ['walls','foundation','roof','windows','frame','door','chimney']){
    const material=parts[key];
    if(!material||![null,'Weathered','Consecrated','Eclipse'].includes(material.rite)||!(material.characterSet==='inherit'||Object.hasOwn(characterSets,material.characterSet)))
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
function modelFont(configuration){
  if(configuration.object==='House_01'&&configuration.mode==='screen'){
    const {top,bottom}=houseModel(configuration.form).bounds;
    const size=referenceHeight/(bottom-top)/(houseScale*U*Math.SQRT2*cell)*1.15;
    return 'bold '+size+'px "DejaVu Sans Mono",Consolas,monospace';
  }
  return fontSize+'px '+getComputedStyle(canvas).fontFamily;
}
function moonlight(part,color,tone,column=0,row=0,accent){
  const level=parseInt(color.slice(1,3),16);
  if(!level)return '#000000';
  const ink=accent??(ART&&part==='frame'?GOLD:houseInks[part]??STONE);
  const grain=1+(((column*17+row*13)%7+7)%7-3)*.035;
  const gain=grain*(part==='windows'?(daylight?1.95:2.65):part==='roof'?(tone==='side'?.9:1.05):
    part==='frame'?(ART?1.6:.62):part==='door'?.82:tone==='side'?.68:1.17);
  return tables[daylight][ink*16+clamp(round(level*gain/17),1,15)];
}
const houseLayers=new WeakMap();
const bases=[];
function stockHouse(form=0){
  // First render can happen after edits. Never read a live draft here.
  return bases[form]??={settings:{...DEFAULTS,form},partsState:createMaterialState(objects),
    motion:{playing:false,time:0,speed:1,mode:'off'},at:0};
}
const layerWidth=360;
const layerSize=ART?496:448;
function modelPixels(){return houseScale*U*Math.SQRT2*cell*rasterHeight}
function houseImage(asset,t,level=0){
  const pixelsPerUnit=modelPixels();
  const step=asset.motion.playing?floor((t-asset.at)*15):0;
  let cache=houseLayers.get(asset);
  if(!cache){
    cache={images:[canvasFor(layerWidth,layerSize)]};
    houseLayers.set(asset,cache);
  }
  const {images}=cache;
  if(cache.step!==step||cache.light!==daylight){
    const image=images[0];
    const ctx=image.getContext('2d'),model=houseModel(asset.settings.form);
    ctx.resetTransform();ctx.clearRect(0,0,layerWidth,layerSize);
    ctx.translate(layerWidth/2,layerSize/2);
    ctx.scale(pixelsPerUnit,pixelsPerUnit);
    ctx.translate(-model.centerX,-model.centerY);
    const scale=referenceHeight/(model.bounds.bottom-model.bounds.top)*asset.settings.resolution/100;
    ctx.scale(1/scale,1/scale);
    ctx.font=modelFont(asset.settings);
    ctx.textAlign='center';ctx.textBaseline='alphabetic';
    const playback={...asset.motion,time:asset.motion.time+step/15*asset.motion.speed};
    paintModel(ctx,{...asset,motion:playback},moonlight,model,scale);
    cache.step=step;
    cache.light=daylight;
    cache.level=0;
  }
  // Match terrain downsampling, but build only levels needed by this camera.
  while(cache.level<level){
    const i=cache.level+1,width=layerWidth/(2**i),size=layerSize/(2**i);
    const c=images[i]??=canvasFor(width,size),g=c.getContext('2d');
    g.clearRect(0,0,width,size);
    g.drawImage(images[i-1],0,0,width,size);
    cache.level=i;
  }
  return images;
}
function paintEdits(g,cam,s,t,animated){
  const {sx,sy,ox,oy,w,h}=cam;
  for(const slot of s.houses.slots){
    const model=houseModel(slot.form),asset=map.buildings[slot.id].asset||stockHouse(slot.form);
    if(asset.motion.playing!==animated)continue;
    if(!slot.runs.length||ox+slot.right*sx<0||oy+slot.bottom*sy<0||
       ox+slot.left*sx>w||oy+slot.top*sy>h)continue;
    const level=rasterLevel(sy),image=houseImage(asset,t,level)[level];
    const unit=slot.k*sx,width=layerWidth*unit/modelPixels(),size=layerSize*unit/modelPixels();
    const x=ox+(slot.u+.5)*sx+model.centerX*unit-width/2;
    const y=oy+(slot.v+.5)*sy+model.centerY*unit-size/2;
    g.save();
    g.beginPath();
    for(const [a,b,n] of slot.runs)g.rect(ox+a*sx,oy+b*sy,n*sx,sy);
    g.clip();
    g.fillStyle=backdrop;g.fillRect(x,y,width,size);

    g.drawImage(image,x,y,width,size);
    g.restore();
  }
}
