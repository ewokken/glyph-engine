"use strict";
// A chord has a location and a rhythm independent of the direction of view.
// The little three-beat phrase cut into the brass returns at moat scale.
const syllables=':iI:V:ii:A:o:';
function choirScore(stage){
  const stops=[];
  function rank(x,y,z,dx,dz,unit,heights,spread,start){
    heights.forEach((v,i)=>{
      const offset=i-(heights.length-1)/2;
      const root=[x+dx*offset,y,z+dz*offset];
      const h=unit*v,lean=spread*offset*h;
      const head=[root[0]+lean/2,y+h,root[2]-lean/2];
      stops.push({root,head,h,r:unit*(v>8?1.14:.96),i,start:start+i*.019});
    });
  }
  rank(-6,.16,31,-1.47,0,.54,[5,9,6],-.06,.04);
  if(stage>=65){
    rank(-3,2,7.36,1.42,0,.51,[5,9,6],.042,.19);
    rank(10,.12,31,2.52,0,.98,[4,6,9,5],.077,.29);
    rank(30.65,.12,14,0,-2.36,.98,[5,9,6],.096,.44);
  }
  if(stage===100){
    // Offset two registers, leaving a breath between them.
    rank(30.7,.12,-7.2,0,-4.76,2.05,[5,8,11,16,18,14,7],.079,.51);
    rank(33.26,.12,-5.7,0,-2.31,.91,[6,9,6,12,16,8,15,12,6,9,5],.043,.55);
    rank(-30.8,.12,5.2,0,3.55,1.46,[5,9,13,10,6],-.118,.41);
    rank(-22,.12,31.42,2.6,0,1.1,[7,5,9,6],.089,.18);
    rank(15.27,2,-7,0,-1.61,.61,[5,9,6],.068,.3);
  }
  return stops;
}
function choirPlate({face,line,chain,out}){
  const stops=choirScore(era);
  out.voices=stops;
  for(const {root,head,h,r,i} of stops){
    const n=8,ang=.196;
    function pt(k,t,a=1){
      const theta=k*TAU/n+ang,[x,y,z]=lerp3(root,head,t);
      return [x+r*a*cos(theta),y+r*a*.33*(sin(theta)-cos(theta)),z+r*a*sin(theta)];
    }
    function casing(bottom,top,rad,base,ornament=false){
      for(let k=0;k<n;k++){
        const side=(u,v)=>{
          const strip=floor(u*r*6),j=floor(v*h*3.4),light=k===2?14:k===1?10:7;
          if(ornament)return ['[=+#=]'[strip%6],base,light+1];
          if(k===1&&abs(u-.5)<.2)return [syllables[j%syllables.length],PAVER,14];
          if(k===1&&v>.68&&v<.746)return ['_',INK,5];
          if(u<.11||u>.9)return ['!',k===1?GOLD:SOIL,13];
          const slit=strip%5===1;
          return ['!i:|/'[(j%9===1?4:strip%4)],slit?INK:base,slit?6:light+sin(u*6)];
        };
        face(pt(k,bottom,rad),pt(k+1,bottom,rad),pt(k,top,rad),'|',base,12,side);
      }
    }
    casing(0,1,1,i%3===0?EMBER:FLAG);
    for(const t of [.09,.17,.73,.92,.986]){
      casing(t-.18*r/h,t,1.075,t===.73?INK:GOLD,true);
      for(let k=0;k<n;k++)line(pt(k,t,1.08),pt(k+1,t,1.08),t===.73?'///':'-+=',t===.73?BARK:GOLD,14);
    }
    // A recessed black opening, with a bright lip on its cut edge.
    for(let k=0;k<n;k++){
      face(head,pt(k,1),pt(k+1,1),'::.',INK,4,(a,b)=>a+b>1?false:null);
      line(pt(k,1),pt(k+1,1),'V+',PAVER,15);
      line(pt(k,1,.71),pt(k+1,1,.71),':.',FLAME,13);
    }
    if(root[1]<1){
      for(const size of [1.32,1.56]){
        const wave=[];
        for(let j=0;j<=32;j++)wave.push([root[0]+size*r*cos(j*TAU/32),.14,root[2]+size*r*sin(j*TAU/32)]);
        chain(wave,'-.~',i%2?PAVER:SOIL,10);
      }
    }
  }
}
function choirSignal(pen,p){
  const {mark,star}=signalPen(pen),stops=plateFor(3).voices;
  // A single pulse climbs each reed. Three rings are held as a memory of speech.
  for(const {head,root,start,h,r,i} of stops){
    const q=clamp((p-start)/.22);
    if(!q)continue;
    const crest=lerp3(root,head,q);
    if(q<1){
      for(let k=0;k<21;k++){
        const a=k*TAU/20;
        mark([crest[0]+r*1.08*cos(a),crest[1],crest[2]+r*1.08*sin(a)],syllables[k%13],ICE,15,1.54);
      }
      star([crest[0]+.72*r,crest[1],crest[2]+.82*r],FLAME,.81,4*r);
    }
    if(q<.84)continue;
    const [x,y,z]=head;
    star([x,y+.6*r,z],GOLD,.92,3.9*r,'o');
    const age=clamp((p-start-.18)/.21);
    if(r<1.6&&i%2)continue;
    for(let j=0;j<3;j++){
      const radius=r*(.78+age*(1.07+j*.68));
      for(let k=0;k<65*age;k++){
        const a=k*TAU/65;
        mark([x+radius*cos(a),y+r*(.9+j*age+age*.64)+.19*sin(3*a),z+radius*sin(a)],
          syllables[k%13],j===0?ICE:j===1?GOLD:FLAME,15,1.54);
      }
    }
    if(r>1.5){
      for(let k=0;k<64*age;k++){
        const t=k/64,a=t*TAU*1.75;
        mark([x+3*r*t*cos(a),y+t*4*r,z+3*r*t*sin(a)],syllables[k%13],ICE,14,1.7);
      }
    }
  }
  // The missing phrase crosses the quiet strip of water in front of the gate.
  for(const sign of [-1,1]){
    for(let j=0;j<316*p;j++){
      const x=j*.092*sign;
      const t=j/316,a=t*TAU*3;
      const amp=(.4+sin(a)**6*3.5+cos(a*3)**4*.9)*min(1,t*8);
      for(let m=-1;m<=1;m++){
        const level=1.1+(m+1)*amp;
        mark([x,level,32.62],syllables[j%13],m===0?GOLD:FLAME,15,1.41);
      }
    }
  }
}
