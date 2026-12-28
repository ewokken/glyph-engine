"use strict";
// A. People tie the letters down. A loose stitch gravitates upward.
// The cloth is described by a ridge point and a sequence of tether eyes.
// Cords, net and lantern embroidery share material coordinates, not screen pixels.
function weavePlate({out,set,line,chain,block}){
  const pearl=ICE,verdigris=RUNE;
  const pattern=out.loom={cords:[],stars:[],stitches:[],lit:[],loose:[]};
  const eye=[-4.85,19.5,26.85],wick=[-2.08,6.6,34.2];
  const west=[-21.81,24.78,-3.3],spire=[3.56,36.68,3.8],east=[21.5,31,-4.58];
  const mill=[-8,16.23,42.68],barn=[14,14.4,42.68];
  function post([x,h,z],base=2,main=false){
    const w=main?.46:.23;
    block(x,base,z,w,h-base,w,SOIL,BARK);
    line([x+w*.49,base,z+w*.49],[x+w*.49,h,z+w*.49],'!::',main?GOLD:PAVER,14);
    if(main){
      block(x,h-.16,z,.91,.44,.91,BARK,GOLD);
      line([x,h,z],[x,h+1.53,z],'!|',GOLD,14);
      chain([[x,h+.5,z],[x+.48,h+1.2,z-.48],[x,h+2.1,z],[x-.48,h+1.2,z+.48],[x,h+.5,z]],'+:!',pearl,15);
    }
  }
  function cord(a,b,slack=0,color=STONE,power=11){
    const points=[];
    for(let i=0;i<=28;i++){
      const p=lerp3(a,b,i/28);
      p[1]-=4*slack*i*(28-i)/(28*28);
      points.push(p);
    }
    chain(points,'=|:',color,power);
    return points;
  }
  function run(a,b,slack,start,end){
    const points=cord(a,b,slack,PAVER,11);
    pattern.cords.push({points,start,end});
  }
  // Rasterise each triangular patch on the scene's rays. A blank
  // warp on a torn motif still owns its ray.
  function panel(top,A,B,index,shade,at){
    const width=hypot(A[0]-B[0],A[2]-B[2]);
    function pt(r,t){
      const edge=lerp3(A,B,t);
      edge[1]+=width*.18*4*t*(1-t);
      const q=lerp3(top,edge,r);
      q[1]-=(top[1]-edge[1])*.77*r*(1-r);
      const fold=.94-.13*sin(Math.PI*t)+.06*cos(2*Math.PI*t);
      q[0]=mix(top[0],q[0],fold);q[2]=mix(top[2],q[2],fold);
      return q;
    }
    const repeats=Math.max(2,round(width*.54));
    const bright=(A[0]-B[0])>(A[2]-B[2]);
    function material(r,t,i,j){
      const row=floor(r*42),thread=floor((t+index)*21),side=t<.02||t>.98;
      const braid=abs((t*repeats)%1-.5);
      const warp=abs(t*12-round(t*12));
      const mark=braid+abs(r-.845)*6.8;
      if(r>.97||side||r<.06)return ['#+=o'[(i+j)%4],PAVER,13];
      if(r>.75){
        if(mark<.135)return ['x',pearl,15];
        if(mark>.34&&mark<.5||r>.945||r<.774)return ['+/:='[(thread+row)%4],pearl,14];
        return [i%2?'!':'/',LAKE,8+4*braid];
      }
      const lift=2.7*cos(4.6*t+.6)+.76*cos(32*t)+r;
      if(warp<.075)return ['|',STONE,12+lift*.5];
      if(r>.66&&r<.705)return ['=',verdigris,11];
      const sign=t<.5?'/':'\\';
      return [(row+thread)%3?sign:'x',shade?verdigris:bright?FOAM:pearl,10+lift-(shade?2:0)-(bright?1:0)];
    }
    function patch(A,B,D){
      const [x,y,d,r,t]=A,[u,v,f,h,k]=B,[a,b,c,e,g]=D;
      const m=u-x,l=v-y,p=a-x,q=b-y,det=m*q-l*p;
      if(abs(det)<.001)return;
      for(let j=Math.ceil(min(y,v,b));j<=max(y,v,b);j++)for(let i=Math.ceil(min(x,u,a));i<=max(x,u,a);i++){
        const s=((i-x)*q-(j-y)*p)/det,o=((j-y)*m-(i-x)*l)/det;
        if(s<-.00001||o<-.00001||s+o>1.00001)continue;
        const R=r+s*(h-r)+o*(e-r),T=t+s*(k-t)+o*(g-t);
        const z=d+(f-d)*s+(c-d)*o,[ch,ink,value]=material(R,T,i,j);
        const loose=abs(T-.5)*2.1+abs(R-.43)*2.75<.31;
        // Exact material-to-screen samples. Use the same signed depth for
        // both the retained blank and the returning stitch.
        if(loose){
          const sign='o/|x=+'[(i+j)%6];
          const order=(R-.31)*4;
          const thread={u:i,v:j,d:z+.02,ch:sign,at:at+.095*order};
          pattern.lit.push(thread);
          if((i*3+j)%22===0){
            thread.lead=true;
            const key=hash32((i+j*W)^SCENE_SEED);
            thread.du=3+((key>>4)&31)*.39;
            thread.dv=min(j-4,9+((key>>9)&31)*.71);
            pattern.loose.push(thread);
          }
        }
        set(i,j,z,loose?' ':ch,ink,value,true);
      }
    }
    let prev=[];
    for(let i=0;i<=11;i++){
      const next=[],r=i/11;
      for(let j=0;j<=14;j++){
        const t=j/14;
        next.push([...worldPoint(...pt(r,t)),r,t]);
        if(i&&j){
          patch(prev[j-1],prev[j],next[j]);
          patch(prev[j-1],next[j-1],next[j]);
        }
      }
      prev=next;
    }
    const samples=(fn,count=20)=>Array.from({length:count+1},(_,i)=>fn(i/count));
    chain(samples(r=>pt(r,0)),'o-=',PAVER,15);
    chain(samples(t=>pt(1,t)),'x-+',pearl,15);
    // The tiny empty lozenge is repeated at each peak. Its stolen warp is
    // held above the fabric until the light follows the guide cord.
    const empty=t=>pt(.43+.12*sin(t),.5+.15*cos(t));
    chain(samples(t=>empty(TAU*t)),'o=:',GOLD,14);
    const star=[];
    for(let j=0;j<4;j++){
      const a=j*Math.PI/2;
      star.push(pt(.43+.115*sin(a),.5+.142*cos(a)));
    }
    pattern.stars.push({points:[...star,star[0],star[2]],start:at});
    pattern.stitches.push({point:pt(.43,.5),at});
    pattern.stars.push({points:samples(r=>pt(r,0)),start:at});
    if(A[0]+A[2]>top[0]+top[2]){
      for(let j=1;j<repeats;j++){
        const [x,h,z]=pt(1,j/repeats);
        const b=h-min(2.43,width*.18)*(j%2?.62:1);
        line([x,h,z],[x,b,z],'|!',GOLD,13);
        chain([[x-.16,b-.54,z+.16],[x,b,z],[x+.16,b-.54,z-.16]],'v+',FOAM,14);
      }
    }
  }
  function pavilion(top,eyes,at,base=2){
    post(top,base,true);
    for(let j=0;j<eyes.length;j++){
      const P=eyes[j],Q=eyes[(j+1)%eyes.length];
      post(P);
      panel(top,P,Q,j,j%3===0,at);
    }
  }
  // Returning shuttles hang below the longer lines. The iron guide passes
  // through the upper bracket, leaving the central road open for people.
  function shuttle(a,b,t){
    const [x,y,z]=lerp3(a,b,t);
    const saddle=y-4*5*t*(1-t);
    for(const side of [-1,1]){
      const q=side*.87;
      chain([[x+q,saddle-4.1,z],[x+.24*side,saddle,z],[x-q,saddle-4.1,z]],'/|',PAVER,14);
    }
    block(x,saddle-4.33,z,2.4,.32,1.25,BARK,SOIL);
    for(let j=-1;j<2;j++)block(x+j*.72,saddle-4.02,z,.63,.94-.33*abs(j),.88,LAKE,PAVER);
    block(x,saddle-.26,z,.85,.58,.85,SOIL,GOLD);
  }
  post(wick,2.1);
  run(lampOrigin,wick,0,0,.045);
  if(era===30){
    const hint=[-4.85,15.1,26.85];
    post(hint,11,true);
    run(wick,hint,1,.045,.58);
    panel(hint,[-4.85,10.2,29],[3.6,9,28],0,false,.58);
    line([-4.85,10.2,29],[-4.85,8.2,28],'!:',BARK);
    line([3.6,9,28],[4.85,8.3,28],'!:',BARK);
  }else{
    pavilion(eye,[[-10.6,7.6,26],[-4,11.9,22.64],[4.85,12.41,26.85],[2.12,6.3,32],[-2.12,6.3,32]],.14,10);
    pavilion(mill,[[-12,6.3,43],[-5,6.21,43],[-5,4.76,51],[-10,5.4,51]],.32);
    run(wick,eye,1,.045,.14);
    run(eye,mill,2.54,.14,.32);
    if(era===100){
      pavilion(west,[[-26.6,12.8,-7],[-16,11,-8],[-15,9.7,3.5],[-23,10.44,10],[-26.6,7.8,4]],.39);
      pavilion(spire,[[-12.2,17.4,-7.65],[1.55,16.62,-10.54],[11,18.48,-9.55],[16.4,12.7,3.71],[12,11.45,12.4],[-1.85,9.1,15.1],[-12.21,13.8,9.64]],.60);
      pavilion(east,[[15.82,13.1,-13],[26.8,10.42,-7],[26.6,9.7,11],[17,11.3,8.45],[16.4,12.7,3.71]],.8);
      pavilion(barn,[[8.44,5.72,43],[19,5.7,43],[19,5.44,51],[13.62,5.28,51]],.8);
      run(eye,west,5,.14,.39);
      shuttle(eye,west,.72);shuttle(eye,west,.29);
      run(west,spire,4.75,.39,.60);
      run(spire,east,6.76,.60,.8);
      run(eye,barn,5,.52,.8);
    }
  }
  // Compact the replay to the exposed skin. Hidden triangles and stolen
  // stitches on their far side must not show through the nearest canvas.
  const exposed=s=>{const ray=out.get(s.u+s.v*W);return ray&&ray[1]===' '&&ray[0]<=s.d};
  pattern.lit=pattern.lit.filter(exposed);
  pattern.loose=pattern.loose.filter(exposed);
}
function weaveSignal(pen,p){
  const {cords,stars,stitches,lit,loose}=plateFor(3).loom;
  // A displaced letter travels along -Y to return to its cell. Drift
  // sideways along (1,0,-1), so depth only changes by the rise in Y.
  for(const s of loose){
    const t=clamp((p-s.at)/.095);
    if(t===1||!pen.visible(s.u,s.v,s.d))continue;
    const rem=1-t*t*(3-2*t);
    const u=s.u+rem*s.du,v=s.v-rem*s.dv,d=s.d+rem*s.dv/(2*V);
    if(!pen.visible(u,v,d))continue;
    pen.glyph(s.ch,u,v,ICE,15,1.35+t*.62,d);
  }
  if(!p)return;
  for(const s of lit){
    if(p<s.at+(s.lead?.095:0)||!pen.visible(s.u,s.v,s.d))continue;
    pen.glyph(s.ch,s.u,s.v,s.lead?ICE:GOLD,15,1.39,s.d);
  }
  function show(q,ch,ink,l,k,hot=0){
    const [u,v,d]=worldPoint(...q),depth=d+.55;
    if(!pen.visible(u,v,depth))return;
    if(hot)pen.glow(u,v,hot,.68,ink,depth);
    pen.glyph(ch,u,v,ink,l,k,depth);
  }
  function sew({points,start,end},size){
    const t=clamp((p-start)/(end-start));
    if(!t)return;
    const stop=t*(points.length-1);
    for(let i=0;i<stop;i++){
      const a=points[i],b=points[i+1],n=Math.ceil(7*hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]));
      for(let j=0;j<n*min(stop-i,1);j++)show(lerp3(a,b,j/n),'o=+|'[(i+j)%4],GOLD,15,size);
    }
    if(t<1){
      const i=floor(stop);
      show(lerp3(points[i],points[i+1],stop-i),'*',ICE,15,2.8,8);
    }
  }
  for(const item of cords)sew(item,1.56);
  for(const item of stars)sew({...item,end:item.start+.2},1.7);
  for(const {point,at} of stitches){
    const s=clamp((p-at)/.17);
    if(s)show(point,'*',ICE,15,1.8,5*s+5*sin(s*Math.PI));
  }
}
