"use strict";

// The panel targets a map record. Files cannot select an object or change the camera.
const roofPanel = (() => {
  const panel=$('roof-panel'),toggle=$('cottage'),file=$('roof-file');
  const status=$('roof-status'),reset=$('roof-reset'),choose=$('roof-import');
  const house=()=>map.buildings[WEST_COTTAGE];
  let request=0;

  function report(message,error=false){
    status.textContent=message;
    status.dataset.error=String(error);
  }
  function refresh(){
    const glyphs=house().roofGlyphs;
    $('roof-current').textContent=glyphs??'Original';
    toggle.dataset.custom=String(!!glyphs);
    reset.disabled=!glyphs;
    choose.disabled=false;
    report(glyphs?'Applied in both phases. Changing maps clears the material.':
      'Choose a roof file from Object Lab to change both phases.');
  }
  function close(){
    request++;
    panel.hidden=true;
    toggle.setAttribute('aria-expanded','false');
  }
  toggle.onclick=()=>{
    if(!panel.hidden)return close();
    if(busy||generating)return;
    refresh();
    panel.hidden=false;
    toggle.setAttribute('aria-expanded','true');
  };
  $('roof-focus').onclick=()=>{
    if(busy||generating)return;
    const {x,z,baseY}=house();
    const [u,v]=project(x,baseY+4.85,z);
    zoom=3;panX=u-C;panY=v-H/2;
    cameraChanged();
  };

  function apply(glyphs){
    if(house().roofGlyphs===glyphs)return refresh();
    const target={...house()};
    if(glyphs===undefined)delete target.roofGlyphs;
    else target.roofGlyphs=glyphs;
    const nextMap={...map,buildings:{...map.buildings,[WEST_COTTAGE]:target}};
    // Finish both phases before replacing live state. New sides get fresh texture keys.
    const nextSides=[world(nextMap,false),world(nextMap,true)];
    for(const s of nextSides)texture(s);
    const previous=sides;
    map=nextMap;sides=nextSides;
    for(const s of previous)layers.get(s)?.base.close?.();
    refresh();
    dirty=true;
  }
  choose.onclick=()=>{
    if(!busy&&!generating)file.click();
  };
  file.onchange=async()=>{
    const source=file.files[0];
    file.value='';
    if(!source||busy||generating||panel.hidden)return;
    const ticket=++request;
    choose.disabled=true;
    report('Reading roof file…');
    try{
      const text=await source.text();
      if(ticket!==request)return;
      if(busy||generating)return report('Wait for the current task, then try again.',true);
      let glyphs;
      try{glyphs=RoofMaterial.parse(text)}
      catch(error){return report(error.message,true)}
      apply(glyphs);
    }catch{
      if(ticket===request)report('Could not load this roof. Try the file again.',true);
    }finally{
      if(ticket===request)choose.disabled=false;
    }
  };
  reset.onclick=()=>{
    if(busy||generating)return;
    request++;
    try{apply(undefined)}
    catch{report('Could not reset the roof. Try again.',true)}
  };
  return {close,refresh};
})();
