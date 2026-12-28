"use strict";
// B. A shoal carries the signs that look back. Local coordinates (u,v)
// run along the two fins and the spine, never along the viewport.
function visitorShoal(){
  const family=[];
  if(era>=65)family.push([-4,15,37,.32,-.05]);
  if(era>=100)family.push([-6,29,27,1,.29],[-25,14,39,.19,.15],[21,27,34,.21,.51]);
  return family;
}
function visitorFin([x,y,z,scale,a]){
  const c=cos(a),s=sin(a);
  return (u,v,lift=0)=>{
    const w=abs(u)/25;
    // A thick arched body, a rolling front edge and two differently folded tips.
    const back=1.84*exp(-u*u*.026-v*v*.013);
    const bend=-.24*v+3.82*sin(w*4.73)*w+2.42*w*w*sin(u*.084)-w*v*.04;
    return [x+scale*(u*s+v*c),y+scale*(back+bend+lift),z+scale*(v*s-u*c)];
  };
}
function visitorPlate({out,ground,set,line,chain}){
  // The seam belongs to the water surface. It also exists before any
  // creature is visible, in the same position in both host cities.
  for(const [x,z,r] of visitorPools()){
    for(const s of [-1,1]){
      const arc=[];
      for(let i=0;i<=44;i++){
        const a=i/22-1;
        arc.push([x+r*a,.19,z+s*(1-a*a)*.12*r]);
      }
      chain(arc,s>0?'___/':'-.:',s>0?FOAM:LAKE,13);
    }
    for(const s of [-1,1])for(let i=0;i<2;i++){
      const path=[];
      for(let j=0;j<=32;j++){
        const a=j/16-1;
        path.push([x+r*a*(1+i*.24),.21,z+s*(1-a*a)*(.32+.16*i)*r]);
      }
      chain(path,i?'....~':'-=~',i?ROOF:FOAM,i?8:11);
    }
    for(let i=-5;i<=5;i++){
      const a=i/5;
      line([x+r*a,.19,z+.1*r*(1-a*a)],[x+r*a+.27,.2,z+.32*r*(1-a*a)],'/:',ROOF,11);
    }
  }
  for(const fish of visitorShoal()){
    const skin=visitorFin(fish),scale=fish[3],big=scale===1;
    const steps=big?80:26,slices=big?22:8;
    // Triangulate in world space. Interpolate the depth and the engraving
    // coordinates on the same triangle, including at the rolled wingtips.
    function triangle(A,B,D){
      const [x,y,z,u,v]=A,a=B[0]-x,b=B[1]-y,c=D[0]-x,e=D[1]-y,det=a*e-b*c;
      if(abs(det)<1e-6)return;
      for(let j=Math.ceil(y+min(0,b,e));j<=y+max(0,b,e);j++)
      for(let i=Math.ceil(x+min(0,a,c));i<=x+max(0,a,c);i++){
        const t=((i-x)*e-(j-y)*c)/det,h=((j-y)*a-(i-x)*b)/det;
        if(t<0||h<0||t+h>1.00001)continue;
        const d=z+t*(B[2]-z)+h*(D[2]-z),k=i+j*W;
        if(d<(out.get(k)?.[0]??ground[k]))continue;
        const U=u+t*(B[3]-u)+h*(D[3]-u),V=v+t*(B[4]-v)+h*(D[4]-v);
        const w=abs(U),rib=w*.78-V*.49,wake=V+.41*w-.008*w*w;
        const score=sin(rib*4.27),frost=cos(5*wake),ridge=sin(w*.63-V*.13);
        const dash=abs(frost)>.94&&w>3;
        const seed=hash32(k);
        const ch=dash?'=':score>.46?(U>0?'/':'\\'):score<-.36?'|':'.';
        const l=(dash?5.4:2.2)+1.4*score+ridge+1.5*frost+1.15*(U<0);
        const edge=cos((V-.23*w)*3.47);
        const stars=(seed%181===0||seed%31===0&&edge>.54)&&w>2;
        set(i,j,d,stars?'*':ch,stars?FOAM:dash?ROOF:25,stars?14:max(1,l),true);
        const mark=out.get(k);
        if(mark&&mark[0]===d)mark[5]=1;
      }
    }
    for(const s of [-1,1]){
      let prior;
      const front=[],rear=[];
      for(let i=0;i<=steps;i++){
        const t=i/steps,u=25*s*t;
        const nose=10.6-15.6*t+.92*sin(3.14*t)+1.2*exp(-((t-.155)**2)*164);
        const tail=-5-7.5*((1-t)**3)+3.6*sin(Math.PI*t)-.56*sin(TAU*t);
        front.push(skin(u,nose));rear.push(skin(u,tail));
        const strip=[];
        for(let j=0;j<=slices;j++){
          const v=mix(tail,nose,j/slices);
          strip.push([...worldPoint(...skin(u,v)),u,v]);
          if(!j||!i)continue;
          triangle(prior[j-1],prior[j],strip[j]);
          triangle(prior[j-1],strip[j],strip[j-1]);
        }
        prior=strip;
      }
      chain(front,'+++==',FOAM,15);
      chain(rear,'/:._',ROOF,13);
      for(const inset of [0,.5,1.08]){
        const path=[];
        for(let j=0;j<=41;j++){
          const t=j/41,u=s*(4.68-inset+.37*sin(t*4.7)-t*t*1.15);
          path.push(skin(u,8.7+t*6.6,.16+.52*sin(Math.PI*t)));
        }
        chain(path,inset?'#|':'/+|',inset?25:ICE,inset?10:15);
      }
      // White epaulettes and tidal rows. Breaks in the markings are deliberate.
      for(let j=0;j<5;j++){
        const row=[];
        for(let k=0;k<57;k++){
          const t=k/56;
          const u=3.1+16.2*t,v=7.6-10.4*t-j*(1-t)*.52-1.6*sin(3.1*t);
          row.push(skin(s*u,v,.18));
        }
        chain(row,j%2?'..=::':'/|+',j===0||j===3?FOAM:25,j===0?15:10-j*.56);
      }
      for(let j=0;j<6;j++){
        const row=[];
        for(let i=0;i<=25;i++){
          const t=i/25;
          row.push(skin(s*(1.9+t*(5-j*.45)), -2.29-j*1.14+t*2.7+.66*sin(3.14*t),.15));
        }
        chain(row,'i:/',j%3===0?ROOF:25,11-j*.61);
      }
    }
    for(const [u,v,r] of visitorEyes(big)){
      for(const s of [-1,1]){
        const lid=[];
        for(let j=0;j<=42;j++){
          const t=j/21-1;
          lid.push(skin(u+t*r,v+s*(1-t*t)*r*.087,.26));
        }
        chain(lid,'__+--',s===1?FOAM:25,13);
        for(let j=-6;j<=6;j++){
          const t=j/6;
          line(skin(u+t*r,v,.23),skin(u+t*r+t*r*.1,v+s*(1-t*t)*r*.26,.27),'|:',ROOF,11);
        }
      }
    }
    // A continuous whip. The hooked end turns back toward the lantern.
    for(const offset of [-.24,0,.24]){
      const arc=[];
      for(let j=0;j<=112;j++){
        const t=j/112;
        arc.push(skin(offset*(1-t)-17*t*t+3.26*sin(t*TAU),-11-18*t-4*sin(t*3.14),.32-3.1*t));
      }
      chain(arc,offset?'|::':'o+=',offset?25:FOAM,offset?9:15);
    }
  }
}
function visitorPools(){
  const pools=[[-8.37,30.64,3.54]];
  if(era>=65)pools.push([8.2,31.25,2.14]);
  if(era>=100)pools.push([17.1,30.43,3.2],[-19.67,30.8,2.42]);
  return pools;
}
function visitorEyes(big){
  const eyes=[[0,2.4,4.35]];
  if(big)for(const s of [-1,1])for(let i=0;i<4;i++)eyes.push([s*(6.5+i*3.49),[1,.81,.39,-.68][i],[1.73,1.52,1.29,.91][i]]);
  return eyes;
}

function visitorSignal(pen,p){
  if(p<=0)return;
  const {mark,star}=signalPen(pen);
  const phase=(a,b)=>clamp((p-a)/(b-a));
  // Opening the iris uncovers successive chords of its surface.
  // Position, shade and blink are functions of this event's phase alone.
  function openEye(point,r,start,major,water=false){
    const t=phase(start,start+.24);
    if(!t)return;
    const aperture=1-(1-t)**3;
    const centre=point(0,0),[cx,cy,d]=worldPoint(...centre);
    if(!pen.near(cx,cy,12*r))return;
    if(pen.visible(cx,cy,d+1.6))pen.glow(cx,cy,r*2,.4*aperture,FOAM);
    const n=max(5,round(5.5*r)),m=max(3,round(3.2*r));
    for(let i=-n;i<=n;i++){
      const u=i/n,edge=(1-u*u)*.77*aperture;
      for(const s of [-1,1]){
        mark(point(u,s*edge),s<0?'/':'=',ICE,14,1.43);
        if(i%2===0)mark(point(u*1.07,s*edge*1.22),s<0?'|':'+',FOAM,13,1.23);
      }
      for(let j=-floor(edge*m);j<=edge*m;j++){
        const v=j/m,rr=hypot(u,v-.095),a=Math.atan2(v-.095,u);
        if(rr<.315){
          mark(point(u,v),'#',INK,2,1.86);
          continue;
        }
        const ray=sin(21*a+rr*3),iris=rr<.67;
        const ink=abs(rr-.365)<.065?GOLD:iris?FOAM:ICE;
        const l=iris?10+ray*5:15;
        mark(point(u,v),iris?(ray>0?'!':'+'):'#',ink,l,water?1.32:1.75);
      }
    }
    const here=point(-.125,-.072);
    if(aperture>.48){
      star(here,GOLD,aperture,major?2.16:1.04,'*');
      if(major){
        // A tiny lamplighter where a catchlight ought to be.
        mark(point(.046,-.093),'o',ICE,15,1.92);
        mark(point(.005,.096),'Y',ICE,15,1.96);
        mark(point(-.041,.277),'^',GOLD,15,1.89);
      }
    }
  }
  for(const [j,[x,z,r]] of visitorPools().entries()){
    openEye((u,v)=>[x+r*u,.44,z+v*r*.78],r,.09+j*.085,false,true);
  }
  for(const [i,fish] of visitorShoal().entries()){
    const skin=visitorFin(fish),big=fish[3]===1;
    const when=[.24,.46,.38,.53][i];
    for(const [u,v,r] of visitorEyes(big)){
      const a=when+.013*abs(u);
      openEye((q,h)=>skin(u+r*q,v+r*h,.75),r*fish[3],big&&!u?a+.04:a,big&&!u);
    }
    // A racing front reads out the inscriptions, then subsides.
    if(big&&p>.39&&p<.95){
      const t=phase(.39,.95);
      for(const s of [-1,1])for(let i=0;i<45;i++){
        const a=i/44;
        const u=t*24,v=mix(-4*(1-t)**3-3+2*sin(3.14*t),9-14*t,a);
        mark(skin(s*u,v,.39),'=|:'[i%3],FOAM,14*sin(Math.PI*t),1.25);
      }
    }
  }
}
