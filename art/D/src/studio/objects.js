"use strict";

const cubeVertices = [
  [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
  [-1, -1,  1], [1, -1,  1], [1, 1,  1], [-1, 1,  1],
];

const cube = {
  id: "Cube_01",
  vertices: cubeVertices,
  faces: [
    ["top", [3, 7, 6, 2]],
    ["left", [4, 5, 6, 7]],
    ["right", [1, 2, 6, 5]],
    ["bottom", [0, 3, 2, 1], "right"],
    ["west", [0, 4, 7, 3], "left"],
    ["back", [0, 1, 5, 4], "right"],
  ].map(([part, indices, material = part], id) => {
    const gridOrder = [[0, 3, 1], [3, 2, 0], [2, 1, 3]][id] || [0, 1, 3];
    return { id, part, indices, grid: gridOrder.map(index => cubeVertices[indices[index]]), material };
  }),
};

// A house is a construction recipe. A structural cache key contains only
// discrete changes. Patina and illumination never fork a mesh.
const roles=['mill','baker','cottage-east','cottage-west','potter','herbalist'];
function originArt(role='mill'){
  return {role,variant:0,lineage:137+roles.indexOf(role)*59,wealth:30,cut:0,lit:0,forest:0,trade:0,abyss:0};
}
function formKey(a){
  const n=Math.imul(a.lineage^(a.lineage>>>16),2654435761)>>>0;
  return [a.role,a.variant,(n>>>24)%13,+((n>>>18)&1),+(a.wealth>=65),
    +(a.cut>=45 && a.cut>=a.lit),+(a.lit>=45 && a.lit>a.cut),+(a.trade>=40)].join('/');
}
// Every craft has its own stream. Reordering addresses or drawing the
// landscape cannot change the workshop forms.
function districtArt(role,seed){
  const a=originArt(role);
  if(seed===null)return a;
  const clan=hash32(seed^0x95bc74e1),key=hash32(seed^faceKey(role));
  a.lineage=key;
  a.variant=(key>>>10)%3;
  a.wealth=15+hash32(key^3)%78;
  const tilt=(key>>>4)%21-10;
  a.cut=clamp(clan%77+tilt,0,85);
  a.lit=clamp((clan>>>8)%69-tilt,0,80);
  a.trade=(clan>>>16)%35+(role==='baker'||role==='potter'?34:0);
  a.forest=(key>>>21)%24+(role==='herbalist'?27:0);
  return a;
}
const homeArt=Object.fromEntries(roles.map(id=>[id,originArt(id)]));
const homeForms=Object.fromEntries(roles.map(id=>[id,formKey(homeArt[id])]));
function createHouse(form=homeForms.mill) {
  const vertices = [];
  const faces = [];

  function addVertices(points) {
    const start = vertices.length;
    vertices.push(...points);
    return points.map((point, index) => start + index);
  }

  // Грани выпуклы и обходятся против часовой стрелки при взгляде снаружи.
  // Три точки grid задают начало, ось столбцов и ось строк в пространстве.
  function addFace(part, name, indices, gridOrder, tone, grid) {
    faces.push({
      id: `${part}/${name}`,
      part,
      indices,
      grid: grid || gridOrder.map(index => vertices[indices[index]]),
      material: part,
      tone,
    });
  }

  function box(part, name, [x0, x1], [y0, y1], [z0, z1]) {
    const [a, b, c, d, e, f, g, h] = addVertices([
      [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
      [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1],
    ]);
    addFace(part, `${name}/top`, [d, h, g, c], [0, 3, 1], "top");
    addFace(part, `${name}/front`, [e, f, g, h], [3, 2, 0], "front");
    addFace(part, `${name}/right`, [b, c, g, f], [2, 1, 3], "side");
    addFace(part, `${name}/bottom`, [a, b, f, e], [0, 1, 3], "side");
    addFace(part, `${name}/left`, [a, e, h, d], [3, 2, 0], "side");
    addFace(part, `${name}/back`, [a, d, c, b], [2, 1, 3], "side");
  }

  // Сечение в XY идёт против часовой стрелки. Торцы лежат в плоскостях Z.
  function prism(part, name, profile, [z0, z1], endGrid) {
    const back = addVertices(profile.map(([x, y]) => [x, y, z0]));
    const front = addVertices(profile.map(([x, y]) => [x, y, z1]));
    addFace(part, `${name}/front`, front, [0, 1, front.length - 1], "front", endGrid?.(z1));
    addFace(part, `${name}/back`, [...back].reverse(), [0, 1, back.length - 1], "side", endGrid?.(z0));
    for (let index = 0; index < profile.length; index++) {
      const next = (index + 1) % profile.length;
      const tone = profile[next][0] < profile[index][0] ? "top" : "side";
      addFace(part, `${name}/edge-${index}`, [back[index], back[next], front[next], front[index]], [3, 0, 2], tone);
    }
  }

  const [role,...flags]=(form||homeForms.mill).split('/');
  const [variant,grain,flip,wealth,stepped,spire,market]=flags.map(Number);
  const mill=role==='mill',scribe=role==='cottage-east',loom=role==='cottage-west';
  const herb=role==='herbalist',kiln=role==='potter',baker=role==='baker';
  const e=2.68+(scribe?.64:loom?.25:0)+(variant===1?.36:0)+wealth*.21;
  const ridge=e+(mill?2.28:herb?1.95:baker?1.49:1.75)+grain*.025+spire*.42-(variant===2?.32:0);
  const cx=(flip?1:-1)*(.08+grain*.015+(variant===2?.18:0));
  const depth=[-1.35,1.35], width=[-1.7,1.7];
  box('foundation','stone-base',[-1.81,1.81],[0,.44],[-1.44,1.44]);
  box('foundation','step',[-.62,.62],[0,.21],[1.41,1.7]);
  box('walls','main',width,[.44,e],depth);
  prism('walls','gable',[[-1.7,e],[1.7,e],[cx,ridge]],depth,
    z=>[[-1.7,ridge,z],[1.7,ridge,z],[-1.7,e,z]]);
  for (const sign of [-1,1]){
    const x=sign*1.93, y=e-.23*(ridge-e)/(1.7-cx*sign);
    const path=[[x,y],[cx,ridge],[cx,ridge+.16],[x,y+.16]];
    if(sign===1)path.reverse();
    prism('roof',sign<0?'west-slope':'east-slope',path,[-1.54,1.58]);
    const fascia=path.map(([u,v],i)=>[u,v+.07]);
    prism('frame','verge'+sign,fascia,[1.58,1.67]);
    const q=sign*1.62;
    box('frame','pilaster'+sign,[q-.09,q+.09],[.43,e],[1.31,1.47]);
    box('foundation','plinth'+sign,[q-.17,q+.17],[.03,.86],[1.32,1.55]);
    if(stepped||scribe&&!spire){
      for(let j=0;j<4;j++){
        const a=cx+(sign*1.71-cx)*(j+.5)/4, m=(1.74-cx*sign)/8;
        const b=e+(ridge-e)*(3-j)/4;
        box('frame','stair'+sign+j,[a-m,a+m],[b-.12,b+(ridge-e)/4+.16],[1.49,1.68]);
      }
    }
  }
  box('frame','frieze',width,[e-.18,e],[1.33,1.46]);
  box('frame','eaves',[1.7,1.92],[e-.23,e-.04],[-1.53,1.58]);
  box('frame','ridge',[cx-.105,cx+.105],[ridge+.1,ridge+.27],[-1.61,1.67]);
  for(const z of [-1.25,0,1.25]){
    box('frame','pier'+z,[1.68,1.84],[.41,e-.08],[z-.083,z+.083]);
    box('foundation','foot'+z,[1.67,1.9],[0,.81],[z-.14,z+.14]);
  }
  // Pointed hoods carried by the frame. Slender paired lights on the side.
  function arch(part,id,x,y,w,h,t,z){
    prism(part,id,[[x-w,y],[x+w,y],[x+w,y+h],[x,y+h+t],[x-w,y+h]],z,
      d=>[[x-w,y+h+t,d],[x+w,y+h+t,d],[x-w,y,d]]);
  }
  const door=flip?.19:-.19;
  arch('frame','arch',door,.4,.55,1.52,spire?.64:.23,[1.34,1.48]);
  arch('door','planks',door,.41,.42,1.38,spire?.52:.18,[1.48,1.54]);
  for(const x of [-1.1,1.1]){
    const w=scribe?.28:.235;
    arch('windows','lancet'+x,x,1.12,w,scribe?1.28:.78,spire?.45:.14,[1.35,1.45]);
    box('frame','ledge'+x,[x-w-.09,x+w+.09],[1.01,1.12],[1.35,1.53]);
  }
  for(const z of [-.61,.61]){
    const w=wealth?.43:.32;
    box('windows','fire'+z,[1.7,1.79],[1.19,e-.58],[z-w,z+w]);
    box('frame','sill'+z,[1.7,1.9],[1.05,1.19],[z-w-.07,z+w+.07]);
    box('frame','bar'+z,[1.79,1.85],[1.19,e-.58],[z-.046,z+.046]);
  }
  if(mill){
    arch('door','loft',cx,e,.43,.84,.19,[1.35,1.5]);
    box('frame','hoist',[cx-.095,cx+.095],[e+1.12,e+1.29],[1.34,2.25]);
    box('frame','cord',[cx-.038,cx+.038],[e+.28,e+1.14],[2.12,2.21]);
    box('foundation','weight',[cx-.19,cx+.19],[e-.04,e+.33],[1.99,2.35]);
  }else{
    for(const n of (scribe?[-1,0,1]:[0]))
      arch('windows','loft'+n,cx+n*.41,e+.13,scribe?.123:.23,n===0?.55:.39,spire?.37:.16,[1.35,1.49]);
  }
  if(spire){
    box('frame','votive',[cx-.055,cx+.055],[ridge+.24,ridge+.93],[1.44,1.56]);
    box('windows','pearl',[cx-.112,cx+.112],[ridge+.49,ridge+.71],[1.39,1.61]);
  }
  if(baker||market||wealth){
    const y=Math.max(e-.29,spire?2.54:2.31);
    prism('frame','canopy',[[-1.68,y-.16],[1.68,y-.16],[1.68,y],[-1.68,y]],[1.35,2.04]);
    for(const x of [-1.49,1.49])box('frame','porch'+x,[x-.077,x+.077],[0,y],[1.81,1.96]);
  }
  if(loom||herb){
    for(const z of [-1.24,1.24])box('frame','rod'+z,[1.72,2.19],[e-.3,e-.16],[z-.065,z+.065]);
    box('frame','rail',[2.08,2.18],[e-.27,e-.14],[-1.28,1.28]);
    for(let i=0;i<5;i++){
      const z=(i-2)*.49,w=herb?.096:.185;
      box('frame',(herb?'bundle':'weft')+i,[2.08,2.16],[e-(herb?.71:1.46)-(i%3)*.17,e-.26],[z-w,z+w]);
    }
  }
  if(kiln||baker){
    const z=kiln?.52:-.62;
    box('foundation','oven',[1.7,2.52],[0,.98],[z-.59,z+.59]);
    box('chimney','hood',[1.72,2.32],[.98,1.22],[z-.44,z+.44]);
    box('door','mouth',[2.52,2.57],[.11,.69],[z-.34,z+.34]);
    if(kiln)box('chimney','kiln',[1.98,2.25],[1.21,2.88],[z-.17,z+.17]);
  }
  const cap=ridge+.12+grain*.02;
  if(baker){
    box('chimney','twin',[-1.18,-.78],[e-.26,cap-.27],[-.66,-.16]);
    box('chimney','twin-cap',[-1.23,-.73],[cap-.37,cap-.16],[-.71,-.11]);
  }
  box('chimney','shaft',[.59,1.1],[e-.26,cap-.14],[-.83,-.34]);
  box('chimney','cap',[.51,1.18],[cap-.18,cap],[-.91,-.26]);
  return {id:"House_01",vertices,faces,cap};
}
const originalMill=homeForms.mill;
const objects=[cube,createHouse()];
const formModels=new Map();
function houseModel(form=homeForms.mill){
  if(!formModels.has(form)){
    const raw=form===originalMill?objects[1]:createHouse(form);
    const model=prepareObject(raw);
    model.form=form;model.cap=raw.cap;
    if(formModels.size>=36)formModels.delete(formModels.keys().next().value);
    formModels.set(form,model);
  }
  return formModels.get(form);
}
