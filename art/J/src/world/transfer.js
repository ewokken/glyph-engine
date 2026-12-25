"use strict";

// ART-002 v2 carries the recipe, not coordinates or a mesh. Validate before
// touching a slot. The receiving clock starts from the saved local instant.
function validateRecipe(input,at){
  const data=structuredClone(input);
  const {settings:s,motion:m}=data;
  const fail=()=>{throw Error('Неверные параметры рецепта ART-002')};
  const valid=(n,limit=100)=>Number.isInteger(n)&&n>=0&&n<=limit;
  if(data.version!==2||s.object!=='House_01'||m.mode!=='material'||m.speed!==1||
    !Number.isFinite(m.time)||m.time<0||m.time>1e9||typeof m.playing!=='boolean')fail();
  if(typeof s.characterSet!=='string'||!['screen','surface'].includes(s.mode)||!Object.hasOwn(characterSets,s.characterSet)||
    !valid(s.resolution,180)||s.resolution<50||!valid(s.density)||!valid(s.seed,4294967295))fail();
  const a=s.art;
  if(!roles.includes(a.role)||!valid(a.variant,2)||!valid(a.lineage,4294967295)||
     !['wealth','cut','lit','trade','forest','abyss'].every(k=>valid(a[k])))fail();
  delete a.world;
  s.form=formKey(a);
  const parts=data.partsState.House_01;
  if(Object.keys(parts).length!==7)fail();
  for(const key of ['walls','foundation','roof','windows','frame','door','chimney']){
    const b=parts[key];
    if(!b||typeof b.state!=='string'||typeof b.characterSet!=='string'||!Object.hasOwn(conditions,b.state)||!experiments.includes(b.lab)||
      !speeds.includes(b.rate)||!valid(b.stateSeed,4294967295)||!valid(b.intensity)||!valid(b.stage)||
      ![b.loop,b.playing,b.transition].every(x=>typeof x==='boolean')||
      ![b.epoch,b.offset].every(x=>Number.isFinite(x)&&x>=0&&x<=1e10)||b.epoch>m.time||
      !(b.characterSet==='inherit'||Object.hasOwn(characterSets,b.characterSet)))fail();
    for(const [field,{max}] of Object.entries(materialFields))if(!valid(b[field],max))fail();
  }
  for(const record of [s,m,a,...Object.values(parts)]){
    if(Object.hasOwn(record,'__proto__')||Object.hasOwn(record,'constructor'))fail();
  }
  m.playing=Object.values(parts).some(b=>active(b,m.time));
  return {version:2,settings:s,partsState:{House_01:parts},motion:m,at};
}
function snapshotHouse(at){
  if(settings.object!=='House_01')throw Error('Выберите модель дома');
  return validateRecipe({version:2,settings,partsState:{House_01:partsState.House_01},motion},at);
}
// One material palette for the scene, preview and Studio GIF.
const houseInks={windows:GOLD,roof:ROOF,door:BARK,frame:BARK,foundation:SLATE};
function modelFont(configuration){
  if(configuration.object==='House_01'&&configuration.mode==='screen'){
    const {top,bottom}=houseModel(configuration.form).bounds;
    const size=referenceHeight/(bottom-top)/(houseScale*U*Math.SQRT2*cell)*.99;
    return 'bold '+size+'px "DejaVu Sans Mono",Consolas,monospace';
  }
  return fontSize+'px '+getComputedStyle(canvas).fontFamily;
}
function moonlight(part,color,tone,column=0,row=0,accent){
  const level=parseInt(color.slice(1,3),16);
  if(!level)return '#000000';
  const ink=accent??(houseInks[part]??STONE);
  const grain=1+(((column*17+row*13)%7+7)%7-3)*.035;
  const gain=grain*(part==='windows'?(daylight?1.95:2.65):part==='roof'?(tone==='side'?1.06:1.28):
    part==='frame'?(accent===undefined?1.29:1.52):part==='door'?.82:tone==='side'?.8:1.03);
  return tables[daylight][ink*16+clamp(round(level*gain/17),1,15)];
}
const houseLayers=new WeakMap();
function releaseRasters(asset){
  const pair=houseLayers.get(asset);
  if(!pair)return;
  for(const entry of pair)if(entry)for(const level of entry.images)if(level)level.width=0;
  houseLayers.delete(asset);
}
const bases=Object.create(null);
function stockHouse(form=homeForms.mill){
  // First render can happen after edits. Never read a live draft here.
  return bases[form]??={settings:{...DEFAULTS,art:homeArt[form.split("/")[0]],form},partsState:createMaterialState(objects),
    motion:{playing:false,time:0,speed:1,mode:'material'},at:0};
}
const layerWidth=384;
const layerSize=576;
function modelPixels(){return houseScale*U*Math.SQRT2*cell*rasterHeight}
function houseImage(asset,t,level=0){
  const pixelsPerUnit=modelPixels();
  // Render at the requested mip level for motion. Stagger distant updates
  // by address so six independent clocks do not all invalidate on one frame.
  const playing=asset.motion.playing;
  const rate=!playing?0:level===2?10:15;
  const phase=level===2?(asset.phase??roles.indexOf(asset.settings.art.role)/6):0;
  let step=playing?max(0,floor((t-asset.at)*rate+phase)):0;
  const elapsed=playing?max(0,(step-phase)/rate):0;
  const baseLevel=playing?level:0;
  const unit=2**baseLevel;
  if(!houseLayers.has(asset))houseLayers.set(asset,[]);
  const cache=houseLayers.get(asset)[daylight]??={images:[]};
  const {images}=cache;
  const now=asset.motion.time+elapsed;
  const ended=playing&&!Object.values(asset.partsState.House_01).some(m=>active(m,now));
  if(ended)step=-1;
  if(cache.step!==step||cache.light!==daylight||cache.base!==baseLevel||cache.rate!==rate){
    const image=images[baseLevel]??=canvasFor(layerWidth/unit,layerSize/unit);
    const ctx=image.getContext('2d'),model=houseModel(asset.settings.form);
    ctx.resetTransform();ctx.clearRect(0,0,layerWidth,layerSize);
    ctx.scale(1/unit,1/unit);ctx.translate(layerWidth/2,layerSize/2);
    ctx.scale(pixelsPerUnit,pixelsPerUnit);
    ctx.translate(-model.centerX,-model.centerY);
    const scale=referenceHeight/(model.bounds.bottom-model.bounds.top)*asset.settings.resolution/100;
    ctx.scale(1/scale,1/scale);
    ctx.font=modelFont(asset.settings);
    ctx.textAlign='center';ctx.textBaseline='alphabetic';
    const playback={...asset.motion,time:now};
    paintModel(ctx,{...asset,motion:playback},moonlight,model,scale);
    cache.step=step;
    cache.light=daylight;
    cache.level=cache.base=baseLevel;cache.rate=rate;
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
    const model=houseModel(slot.form),asset=slotAsset(slot);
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
