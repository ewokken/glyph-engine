"use strict";
const houseScale=1.44;
function placeHouses(map,{depth,chimneys,lights}){
  // The terrain is immutable. A house only contributes a sparse depth stamp.
  const k=houseScale*U*Math.SQRT2;
  const groundDepth=depth.slice(),owner=new Uint8Array(W*H),slots=[];
  for(const {id,x,z,baseY} of Object.values(map.buildings)){
    const [u,v,d]=worldPoint(x,baseY,z);
    const smoke=[];
    chimneys.push(smoke);
    slots.push({id,x,z,baseY,u,v,d,k,smoke,samples:[],index:slots.length+1});
    const [lu,lv,ld]=worldPoint(x-1.08*houseScale,baseY+1.65*houseScale,z+1.44*houseScale);
    lights.push({u:lu,v:lv,d:ld,size:3,strength:.5,ink:GOLD,house:id});
  }
  function projectSlot(slot,form){
    const {x,z,baseY,u,v,d}=slot,model=houseModel(form);
    const {left,right,top,bottom}=model.bounds;
    Object.assign(slot,{form,left:u+left*k,right:u+right*k,top:v+top*k*cell,bottom:v+bottom*k*cell});
    slot.smoke.splice(0,4,...worldPoint(x+.845*houseScale,baseY+model.cap*houseScale,z-.585*houseScale),slot.id);
    slot.memo??=new Map();
    if(slot.memo.has(form)){slot.samples=slot.memo.get(form);return}
    if(slot.memo.size>=10)slot.memo.delete(slot.memo.keys().next().value);
    slot.samples=[];slot.memo.set(form,slot.samples);
    for(let row=max(0,Math.ceil(slot.top));row<=min(H-1,slot.bottom);row++){
      for(let col=max(0,Math.ceil(slot.left));col<=min(W-1,slot.right);col++){
        const a=(col-u)/k,b=(row-v)/(k*cell),f=nearestFace(model.surfaces,a,b);
        if(!f)continue;
        const i=row*W+col,distance=d+lineValue(f.depth,a,b)*houseScale*sqrt(3);
        slot.samples.push([i,distance]);
      }
    }
  }
  function merge(){
    for(const slot of slots)for(const [i,d] of slot.samples){
      if(depth[i]>d+.0001)continue;
      owner[i]=slot.index;depth[i]=d;
    }
    for(const slot of slots){
      slot.runs=[];
      let last=-2;
      for(const [i] of slot.samples)if(owner[i]===slot.index){
        if(i===last+1&&i%W)slot.runs[slot.runs.length-1][2]++;
        else slot.runs.push([i%W,floor(i/W),1]);
        last=i;
      }
    }
  }
  function reshape(slot,form){
    if(form===slot.form)return;
    for(const [i] of slot.samples)if(owner[i]===slot.index){
      depth[i]=relief.get(i)?.[0]??groundDepth[i];owner[i]=0;
    }
    projectSlot(slot,form);
    merge();
  }
  for(const slot of slots)projectSlot(slot,homeForms[slot.id]);
  merge();
  let relief=new Map();
  function rebase(stamp){
    relief=stamp;
    depth.set(groundDepth);owner.fill(0);
    for(const [i,[d]] of stamp)depth[i]=d;
    for(const slot of slots){
      const base=deck+cityLift(slot.id);
      if(slot.baseY!==base){
        slot.baseY=base;
        [slot.u,slot.v,slot.d]=worldPoint(slot.x,base,slot.z);
        slot.memo.clear();
        const light=lights.find(l=>l.house===slot.id);
        [light.u,light.v,light.d]=worldPoint(slot.x-1.08*houseScale,base+1.65*houseScale,slot.z+1.44*houseScale);
      }
      projectSlot(slot,slotAsset(slot).settings.form);
    }
    merge();
  }
  return {owner,slots,groundDepth,reshape,rebase};
}
function houseAt(houses,x,y){
  if(x<0||y<0||x>=W||y>=H)return null;
  return houses.slots[houses.owner[floor(y)*W+floor(x)]-1]||null;
}
