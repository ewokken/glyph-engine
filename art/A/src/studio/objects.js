const ART = false;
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

function createHouse(form=0) {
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

  // Same seven semantic materials in both studies. All decoration has depth.
  const e=(ART?2.77:2.55)+(form===1?.36:form===2?-.12:0), ridge=(ART?5.32:4.06)+(form===1?(ART?-.66:.78):form===2?-.45:0), cx=ART?(form===1?-.3:0):(form===1?-.12:-.43);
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
    if(!ART&&form!==1){
      for(let j=0;j<4;j++){
        const a=cx+(sign*1.71-cx)*(j+.5)/4, m=(1.74-cx*sign)/8;
        const b=e+(ridge-e)*(3-j)/4;
        box('frame','stair'+sign+j,[a-m,a+m],[b-.12,b+.51],[1.49,1.68]);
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
  const door=ART?0:-.42;
  arch('frame','arch',door,.4,.57,1.48,.57,[1.34,1.48]);
  arch('door','planks',door,.41,.42,1.38,.47,[1.49,1.54]);
  for(const x of (ART?[-1.08,1.08]:[-1.25,.78])){
    const w=ART?.18:x<0?.145:.38;
    arch('windows','lancet'+x,x,1.15,w,ART?.83:.55,ART?.42:.28,[1.35,1.45]);
    box('frame','ledge'+x,[x-w-.09,x+w+.09],[1.04,1.15],[1.35,1.53]);
  }
  for(const z of [-.61,.61]){
    const w=ART?.19:.36;
    box('windows','fire'+z,[1.7,1.79],[1.2,ART?2.22:1.88],[z-w,z+w]);
    box('frame','sill'+z,[1.7,1.9],[1.08,1.2],[z-w-.07,z+w+.07]);
    if(!ART)box('frame','bar'+z,[1.79,1.85],[1.2,1.88],[z-.052,z+.052]);
  }
  if(ART){
    prism('windows','star',[[0,3.04],[.43,3.63],[0,4.24],[-.43,3.63]],[1.35,1.49]);
    box('frame','needle',[-.07,.07],[e,ridge],[1.49,1.54]);
    for(const z of (form===2?[]:[-1.42,1.49])){
      box('frame','votive'+z,[-.065,.065],[ridge+.15,ridge+.99],[z-.063,z+.063]);
      box('windows','pearl'+z,[-.11,.11],[ridge+.56,ridge+.75],[z-.10,z+.10]);
    }
  }else{
    arch('windows','loft',cx,2.77,.22,.46,.32,[1.35,1.49]);
    for(const x of [-.98,.12,.66]){
      box('frame','loftbeam'+x,[x-.052,x+.052],[e,e+.58],[1.34,1.47]);
    }
  }
  const cap=(ART?5.08:5.27)+(form===1?.34:form===2?-1.03:0);
  if(form===1){
    box('frame','canopy',[-1.85,1.85],[2.5,2.7],[1.37,1.93]);
    for(const x of [-1.58,1.58])box('frame','porch'+x,[x-.09,x+.09],[0,2.54],[1.72,1.89]);
  }
  if(form===2){
    box('chimney','twin',[-1.18,-.78],[2.5,cap-.27],[-.66,-.16]);
    box('chimney','twin-cap',[-1.23,-.73],[cap-.37,cap-.16],[-.71,-.11]);
  }
  box('chimney','shaft',[.59,1.1],[2.5,cap-.12],[-.83,-.34]);
  box('chimney','cap',[.51,1.18],[cap-.18,cap],[-.91,-.26]);
  if(!ART){
    box('chimney','neck',[.56,1.13],[4.32,4.52],[-.86,-.31]);
    box('chimney','pot',[.66,1.03],[cap,cap+.43],[-.78,-.39]);
  }
  return {id:"House_01",vertices,faces};
}
const objects=[cube,createHouse()];
const homeForms={'cottage-west':1,mill:0,baker:2,'cottage-east':1,potter:2,herbalist:0};
const formModels=[];
function houseModel(form=0){
  if (!formModels[form]){
    const model=prepareObject(form?createHouse(form):objects[1]);
    model.form=form;
    formModels[form]=model;
  }
  return formModels[form];
}
