"use strict";

// Studio and the map share one orthographic model. Keep the visible owner
// even for empty glyphs, so effects never expose an occluded surface.
const houseScale=1.44;
function placeHouses(map,{cells,depth,wet,chimneys,lights}){
  const k=houseScale*U*Math.SQRT2;
  const owner=new Uint8Array(W*H),slots=[];
  for(const {id,x,z,baseY} of Object.values(map.buildings)){
    const form=homeForms[id],model=houseModel(form);
    const {left,right,top,bottom}=model.bounds;
    const [u,v,d]=worldPoint(x,baseY,z);
    const slot={id,u,v,k,form,runs:[],left:u+left*k,right:u+right*k,top:v+top*k*cell,bottom:v+bottom*k*cell};
    slots.push(slot);
    for(let row=max(0,Math.ceil(slot.top));row<=min(H-1,slot.bottom);row++){
      for(let col=max(0,Math.ceil(slot.left));col<=min(W-1,slot.right);col++){
        const a=(col-u)/k,b=(row-v)/(k*cell);
        const f=nearestFace(model.surfaces,a,b);
        if(!f)continue;
        const i=row*W+col,distance=d+lineValue(f.depth,a,b)*houseScale*sqrt(3);
        if(depth[i]>distance+.0001)continue;
        owner[i]=slots.length;depth[i]=distance;wet[i]=0;
        cells[i]=0; // Painted from the same material layer as Studio.
      }
    }
    chimneys.push(worldPoint(x+.845*houseScale,baseY+((ART?5.08:5.7)+(form===1?.34:form===2?-1.03:0))*houseScale,z-.585*houseScale));
    const [lu,lv,ld]=worldPoint(x-1.02*houseScale,baseY+1.65*houseScale,z+1.44*houseScale);
    lights.push({u:lu,v:lv,d:ld,size:3,strength:.5,ink:GOLD,house:id});
  }
  // Build hit regions after resolving overlaps between all neighbours.
  for(let i=0;i<owner.length;){
    const n=owner[i],start=i++;
    if(!n)continue;
    while(i%W&&owner[i]===n)i++;
    slots[n-1].runs.push([start%W,floor(start/W),i-start]);
  }
  return {owner,slots};
}
function houseAt(houses,x,y){
  if(x<0||y<0||x>=W||y>=H)return null;
  return houses.slots[houses.owner[floor(y)*W+floor(x)]-1]||null;
}
