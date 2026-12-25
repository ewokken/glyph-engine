"use strict";
// Buildings keep their addresses. Elevation belongs to the viewing epoch.
const hasEras=id=>[2,3,5,7].includes(id);
const lateCity=()=>hasEras(worldMode)&&era>=65;
const finalCity=()=>era===100;
const cityNames={
  2:['Рынок на корнях','Дворы в кронах'],
  5:['Первая линия','Верхний город'],
  7:['Разлив','Гавань семи крыш'],
  3:['Раскол площади','Улица без дна']
};
function eraTitle(id,n){return hasEras(id)?n===30?'Раннее влияние · ART-003':cityNames[id][+(n===100)]:''}
function cityLift(id){
  if(!lateCity())return 0;
  const right=['cottage-east','potter','herbalist'].includes(id);
  switch(worldMode){
    case 7:return finalCity()?3.4:1.75;
    case 2:return (finalCity()?1:.5)*({mill:5,baker:4,'cottage-west':8,'cottage-east':9,potter:6,herbalist:3}[id]||0);
    case 5:return right&&finalCity()?5:0;
    case 3:return right?(finalCity()?13:6):0;
  }
}
function buriedLamp(l){
  const y=(l.d-(l.v-origin)/V)/3,[x,z]=onPlane(l.u,l.v,y);
  return abs(x)<29&&abs(z)<29;
}
function plankRun(j){return j%4?'||=|/|':'#==+#'}
function cityRelief({id,out,ground,accent,rng,set,dot,line,chain,face,block,arch,ring}){
  const full=finalCity(),sea=id===7,rent=id===3,wood=id===2,grid=id===5;
  // Reconstruct the visible point on the base ray. Where a district is
  // removed, install its new floor and depth before projecting structures.
  for(let j=0;j<H;j++)for(let i=230;i<1050;i++){
    const k=j*W+i,d=ground[k],y=(d-(j-origin)/V)/3;
    if(y<1.6)continue;
    const a=(i-C)/U,b=(j-origin)/V+4,X=(b+a)/2,Z=(b-a)/2;
    const x=X+y-2,z=Z+y-2;
    const yard=abs(x)<11&&z>-.5&&z<16;
    const edge=max(abs(x),abs(z)),inner=edge<26;
    let cut=false;
    if(sea)cut=(inner&&(yard||y<2.1||full&&abs(x)<14&&z>0))||
      abs(x)<(full?18:6.8)&&z>=25&&z<29.3||
      full&&abs(x)>25&&abs(x)<29&&z>1&&z<19;
    if(rent)cut=(abs(x)<(full?14:8)&&z>0&&z<24)||(full&&x>5&&z> -21&&edge<29.35);
    if(wood)cut=(yard&&full)||(full&&edge>=25&&edge<29&&abs(z-10)<10);
    if(grid)cut=full&&yard;
    if(!cut)continue;
    const pit=rent&&((abs(X)<(full?14:8)&&Z>0&&Z<24)||full&&X>4&&Z> -21);
    const wet=sea&&(full||abs(X)<7||abs(X)<14&&Z>1&&Z<15);
    const v=sin(.37*i+1.93*j)+sin(j*3.2-.08*i);
    const ch=pit?' ':wet?'~__--=._.~'[floor(rng(0,10))]:'.:+- '[floor(rng(0,5))];
    out.set(k,[b+2-(pit?48:0),ch,wet?(v>1.34?FOAM:v>-.15?accent:LAKE):PAVER,pit?1:wet?12+v*2:5,true,pit?1:wet?2:3]);
  }
  function street(A,B,w=2,tone=BARK,side=SLATE){
    const dx=B[0]-A[0],dz=B[2]-A[2],len=hypot(dx,dz)||1;
    const edge=(q,s,y=0)=>[q[0]+s*w*dz/len/2,q[1]+y,q[2]-s*w*dx/len/2];
    for(const s of [-1,1]){
      face(edge(A,s),edge(B,s),edge(A,s,-.63),'|#==+',side,s<0?8:6);
      line(edge(A,s),edge(B,s),'=+=-',tone,15);
    }
    face(edge(A,-1),edge(B,-1),edge(A,1),'#||/',tone,12,(r,t)=>[r*len*2%1<.27?'=':t<.12||t>.88?'+':'/\\'[+(dx===0)],tone,10+3*(t<.12||t>.88)]);
  }
  // Visible faces use rows in material space. A dark opening still owns its ray.
  function hall(x,y,z,w,h,b,kind=0){
    const skin=(side,len)=>(u,v,i,j)=>{
      const col=floor(u*len*5),row=floor(v*h*4),k=col%11,r=row%11;
      if(r===0||r===10)return ['=-+=='[col%5],kind===1?accent:STONE,r===0?13:7];
      if(k<2)return ['|',kind===2?SOIL:SLATE,side?9:13];
      if(k>4&&k<9&&r>2&&r<9){
        const warm=(floor(col/11)+floor(row/11)*3+side)%5===0;
        return [r===6?'-':k===7?'|':warm?'#':kind===1?'=':':',warm?GOLD:kind===1?accent:INK,warm?15:kind===1?10:4];
      }
      return [(kind===1?'||:=[+':kind===2?'!|//|:':'#=::[]')[(col+2*row)%6],kind===2?BARK:STONE,(side?6:9)+sin(i*.28+j*.08)];
    };
    const a=x-w/2,c=x+w/2,q=z-b/2,f=z+b/2;
    face([a,y,f],[c,y,f],[a,y+h,f],'#',STONE,11,skin(0,w));
    face([c,y,q],[c,y,f],[c,y+h,q],'#',SLATE,8,skin(1,b));
    face([a,y+h,q],[c,y+h,q],[a,y+h,f],'=+-:',SLATE,12);
  }
  function rail(A,B,tall=1,tone=STONE){
    const up=([x,y,z])=>[x,y+tall,z];
    line(up(A),up(B),'==+===',tone,15);
    const n=Math.ceil(hypot(A[0]-B[0],A[2]-B[2])/1.3);
    for(let i=0;i<=n;i++){const p=lerp3(A,B,i/n);line(p,up(p),'|!',tone,11)}
  }
  function road(path,width,tone){for(let j=1;j<path.length;j++)street(path[j-1],path[j],width,tone)}
  function support(x,z,y,w,b=w){ if(y>deck)block(x,deck-.1,z,w,y-deck+.1,b,wood?BARK:SLATE) }
  const route=cityRoad(),Y=2+cityLift('mill');
  for(const h of Object.values(map.buildings)){
    const y=deck+cityLift(h.id);
    if(y===deck)continue;
    block(h.x,y-.65,h.z,7.15,.65,6.6,wood?BARK:SLATE,sea?BARK:STONE);
    if(rent){
      hall(h.x,y-3.1,h.z,5.9,2.52,5.2);
      for(let j=0;j<4;j++)block(h.x,y-4-j*.85,h.z,4.7-j,.94,4.4-j,SLATE);
    }else{
      for(const s of [-1,1])for(const t of [-1,1]){
        const x=h.x+s*2.85,z=h.z+t*2.55;
        support(x,z,y-.4,wood?1.12:.45);
        if(sea)line([x,2,z],[h.x-s*2.65,y-.46,z],'/x',SOIL,14);
      }
      if(sea){
        hall(h.x,1.9,h.z,4.4,y-2.46,4,2);
        // The white line across old doors is always at the same elevation.
        line([h.x-2.3,2.18,h.z+2.1],[h.x+2.3,2.18,h.z+2.1],'~~-',FOAM);
        for(let i=0;i<5;i++)line([h.x-1.6,y-.68+i*.22,h.z+3.26],[h.x-.7,y-.68+i*.22,h.z+3.26],'=+',SOIL);
      }
    }
  }
  if(sea){
    for(const s of [-1,1])for(let i=0;i<9;i++){
      const z=4+i*2.35;
      line([s*2.9,2.18,z],[s*3.35,2.18,z+.46],'~~-',FOAM,14);
      if(i%3===0)block(s*3,2,z,.17,.88,.17,SOIL,ICE);
    }
    // Market quays. Gaps between timber piles act as reflection masks.
    for(const s of [-1,1]){
      const x=s*13;
      road([[x,Y,-5],[x,Y,21],[s*3,Y,21]],1.75,BARK);
      for(let z=-5;z<=21;z+=2.5)support(x,z,Y+.58,.42);
      for(const z of [4,15])street([x,Y,z],[s*19,Y,z],1.7,BARK);
      street([s*9,Y,21],[s*9,Y,19],1.7,BARK);
      street([x,Y,-5],[s*9,2,-5],2,BARK);
      for(let j=0;j<4;j++){
        const a=s*(5+2*j);
        support(a,21,Y+.55,.39);
        if(j%2)line([a,2.25,22],[a+.46,2.25,22.64],'~.',FOAM);
      }
      if(full)for(let k=0;k<8;k++){
        // Alternating stones of the former processional way under water.
        const z=4+k*2.37;
        face([s*1.83,2.07,z],[s*2.36,2.07,z],[s*1.83,2.07,z+1.6],'~--. ',SLATE,8);
      }
    }
    // A ship carries the market bell instead of a steeple.
    function vessel(x,z,w,h,sign,cloth){
      block(x,2.08,z,w,.73,w*.34,SOIL,BARK);
      for(const s of [-1,1])for(let i=0;i<4;i++)
        block(x+s*(w/2+.24+i*.41),2.16+i*.18,z,.54,.85,w*(.31-.069*i),BARK,STONE);
      block(x,2.86,z,.24,h,.28,SOIL);
      const top=[x,2.86+h,z],end=[x+sign*w*.67,3.8,z];
      line(top,end,'/|',STONE,15);
      face([x,4,z],[x+sign*w*.65,4,z],[x,2.82+h,z],'/|',cloth,14,(u,v)=>{
        if(u+v>1||v<.09*sin(u*3.14))return false;
        const seam=u*6%1<.14;
        return [seam?'|':'/##/'[floor(v*28)%4],seam?SOIL:cloth,13+2*cos(14*u)];
      });
      line(top,[x-sign*w*.64,3.45,z],'|/',PAVER,13);
      if(h>7){
        arch(x,5.5,z+.65,.96,2,BARK);
        for(let j=0;j<5;j++)line([x-.25-j*.1,6.5-.24*j,z+.8],[x+.25+j*.1,6.5-.24*j,z+.8],'#%',GOLD,15);
      }
    }
    vessel(1,8,6,full?11:7,1,ICE);
    if(full){
      vessel(-7,1,4,6,-1,PAVER);vessel(10,26,5,8,-1,FLAG);
      vessel(-16,28,5,5,1,STONE);vessel(22,-3,4,6,-1,ICE);
      street([-3,Y,21],[3,Y,21],1.7,SOIL);
      // The castle has become a lock station with paired lifting jibs.
      for(const s of [-1,1]){
        const x=s*16,z=23;
        hall(x,2,z,3.3,5,3.3,2);
        block(x,7,z,.6,7,.6,BARK);
        line([x,9,z],[x-s*4,13,z],'#|',SOIL,14);
        street([x+s*1.1,13,z],[x-s*5,13,z],.55,STONE);
        line([x-s*4.85,13,z],[x-s*4.85,6.3,z],'|',ICE);
        block(x-s*4.85,5.67,z,1.4,.72,1.15,SOIL);
      }
      for(let j=0;j<9;j++){
        const x=-14+j*3.45;
        block(x,2.08,-4,1.1,j%2?1.32:.47,.78,STONE);
      }
    }
    // Broken mirror of each elevated surface projected onto the flooded deck.
    const echoes=[];
    for(const [k,[d,ch,ink,l]] of out){
      const v=floor(k/W),y=(d-(v-origin)/V)/3-2;
      if(y<.4||rng()>.57)continue;
      const j=round(v+4*V*y),i=k%W+round(sin(j*.75)*1.8+rng(-1,1)),to=j*W+i;
      const cell=out.get(to);
      if(cell&&cell[5]===2)
        echoes.push([cell,ink,l]);
    }
    for(const [cell,ink,l] of echoes){cell[1]='~-='[floor(rng(0,3))];cell[2]=ink;cell[3]=l*.91}
  }
  if(grid){
    // A counterweighted bell lift joins the upper district to the old nave.
    function node(x,z,h,w,start=2){
      hall(x,start,z,w,h-start-1,w,1);
      const a=x+w*.29,b=z+w*.5;
      for(let j=0;j<3;j++){
        const span=w*(1.22-.19*j);
        block(x,h-2.6+j*1.27,z,span,.89,span,SLATE,j===2?STONE:accent);
      }
      for(const side of [-1,1]){
        block(a+side*.55,start,b+.26,.25,h-start+.42,.37,SLATE,accent);
        line([a+side*.55,start,b+.49],[a+side*.55,h+.4,b+.49],'!|:|',accent,14);
      }
      for(let j=0;j<3;j++){
        const y=mix(start,h-.7,(1+j)/4);
        block(a,y,b+.47,1.43,1.17,.82,SLATE,STONE);
        line([a-.53,y+.7,b+.95],[a+.58,y+.7,b+.95],'###',j===1?GOLD:accent,14);
      }
      for(let j=0;j<3;j++)line([x+j*.48,h,z],[x+j*.48,h+1+j*.82,z],'|',j===2?accent:STONE);
    }
    function gallery(A,B,w=2.1){
      street(A,B,w,SLATE);
      const dx=B[0]-A[0],dz=B[2]-A[2],len=hypot(dx,dz)||1;
      const front=dx>dz?-1:1;
      const lip=(p,s)=>[p[0]+s*w*dz/len/2,p[1],p[2]-s*w*dx/len/2];
      const lift=p=>[p[0],p[1]+1.9,p[2]];
      const a=lip(A,front),b=lip(B,front);
      face(a,b,lift(a),'|',SLATE,12,(r,t)=>{
        const i=floor(r*len*4);
        if(i%9<2)return ['|',STONE,12];
        if(t<.2||t>.8)return ['=',accent,14];
        if(i%9===5)return ['!',BARK,9];
        return [t>.49?'#':'=',i%17<4?GOLD:accent,i%5===1?12:7];
      });
      street(lift(A),lift(B),w,STONE);
      for(let j=0;j<len-1.6;j+=2.1){
        const p=lerp3(a,b,j/len),q=lerp3(a,b,(j+1.6)/len);
        chain([p,lift(q),q],'/|',SLATE,14);
      }
    }
    node(-7,-11,full?26:22,6,9);
    node(-10,4,full?19:15,3.2);
    node(.5,7,full?22:17,5);
    node(5,26,16,3.55,7);
    gallery([-10,13,4],[.5,13,7]);
    gallery([.5,13,7],[-7,13,-11]);
    gallery([.5,13,7],[5,13,26]);
    if(full){
      node(11,-10,32,5.1,10);
      node(26,-1,24,3.9);
      node(26,26,18,3.2,9);
      node(-26,26,17,3.2,9);
      for(let j=0;j<3;j++)hall(11+3.1*j,8,-14,3,18-5*j,7,1);
      gallery([-7,21,-11],[11,21,-10],2.65);
      gallery([11,21,-10],[26,21,-1],2.65);
      gallery([26,16,-1],[.5,16,7]);
      gallery([26,19,-1],[26,19,26]);
      gallery([-26,16,26],[-10,17,4]);
      for(const x of [9,19])street([x,7,20],[x,7,15],2,SLATE);
      street([9,7,20],[24,7,20],2,SLATE);
      street([24,7,20],[24,7,3],2,SLATE);
      street([24,7,3],[19,7,3],2,SLATE);
      for(let j=0;j<2;j++)for(const [A,B] of [[[26,17,26],[5,15,26]],[[5,15,26],[-26,16,26]],[[11,30,-10],[.5,21,7]]]){
        const wire=[];
        for(let i=0;i<=30;i++){
          const p=lerp3(A,B,i/30);p[1]-=sin(Math.PI*i/30)*3+j*.52;wire.push(p);
        }
        chain(wire,'==+==',j?SLATE:accent,14);
      }
    }
    for(let k=1;k<route.length;k++)rail(route[k-1],route[k],.76,accent);
    for(let i=0;i<5;i++)support(-11-i*.5,7+i*2,13-i*1.75,.48);
    line([-10.5,12,5.7],[-16.3,9.3,10.6],'=|+',STONE,15);
    // A millstone counts incoming pulses at the grain exchange.
    for(let i=0;i<3;i++)ring([-16.3,9.3,10.6],1.53-i*.46,i===1?accent:STONE,15);
    chain(networkWire().slice(-4),'==:|',accent,11);
  }
  if(wood){
    // Tapered cross sections around a continuous branch axis.
    function limb(A,B,r,t){
      const theta=Math.atan2(B[2]-A[2],B[0]-A[0]),dy=B[1]-A[1];
      const slope=Math.atan2(dy,hypot(B[0]-A[0],B[2]-A[2]));
      function point(p,w,j){
        const a=TAU*j/10,along=sin(a)*sin(slope),side=cos(a);
        return [p[0]+w*(along*cos(theta)-side*sin(theta)),p[1]-w*sin(a)*cos(slope),p[2]+w*(along*sin(theta)+side*cos(theta))];
      }
      for(let j=0;j<10;j++){
        const a=point(A,r,j),b=point(B,t,j),c=point(A,r,j+1),d=point(B,t,j+1);
        const lum=8+3*cos(j*TAU/10);
        const pat=(u,v)=>u+v>1.003?false:[v%1<.15?'!':dy>6?'|':'/',BARK,lum+1.4*sin(u*8)];
        face(a,b,c,'/',BARK,9,pat);face(d,c,b,'/',BARK,9,pat);
        if(j%2)line(a,b,'/||/Y',SOIL,11);
      }
    }
    // Ellipsoidal lobes, shaded from their own normals, with dark undercuts.
    function leaves(x,y,z,r,h){
      const [u,v,d]=worldPoint(x,y,z),w=r*U*1.47,b=hypot(r*1.42,2*h)*V;
      for(let j=-Math.ceil(b);j<=b;j++)for(let i=-Math.ceil(w);i<=w;i++){
        const a=i/w,k=j/b,s=1-a*a-k*k+.06*cos(i*.49+j*.36)+.04*sin(j*.91);
        if(s<0||s<.1&&rng()<.34)continue;
        const light=8.7-2.2*a-4.9*k+1.14*sin(j*.84+i*.37)+rng(-1.6,1.6);
        const vein=sin(i*.18+sin(j*.32)*1.8)*1.4+sin(.51*j+.28*i);
        const letters=k>.49?'vY|;:.':a<0?'//{Yy}':'vY>+ii';
        set(u+i,v+j,d+sqrt(s)*r*1.45-k*r*.62,letters[abs(i+2*j+floor(vein))%6],light+vein>12?accent:light>9?TURF:LEAF,light+vein,true);
      }
    }
    function elder(x,z,y,r){
      const base=[x,2,z],fork=[x-.8,y*.59,z+.4],top=[x,y,z];
      limb(base,fork,r*.36,r*.22);limb(fork,top,r*.22,r*.12);
      for(let i=0;i<7;i++){
        const a=i*TAU/7,dx=r*cos(a),dz=r*sin(a);
        const elbow=[x+.45*dx,y-4+rng(-1,1),z+.45*dz],p=[x+.83*dx,y+rng(-2,1.2),z+.83*dz];
        limb(fork,elbow,1.16,.71);limb(elbow,p,.71,.32);
        leaves(...p,r*.56,r*.38);
        limb([x+.64*dx,2,z+.64*dz],[x,6,z],.41,1.29);
      }
      leaves(x,y+1,z,r*.77,r*.51);
      hall(x,y-6,z,r*.81,2.7,r*.8,2);
      block(x,y-6.3,z,r+.8,.39,r+.8,SOIL,BARK);
      rail([x-r*.5,y-6,z+r*.5+.43],[x+r*.5,y-6,z+r*.5+.43],.81,BARK);
    }
    elder(-7,-12,full?21:19,full?8:6);
    elder(-24,-6,15,6.6);
    // Bell-shaped hollows frame the remnants of the old keep.
    for(const s of [-1,1]){
      const root=[-7+s*7,2,-3],joint=[-7+s*5.7,12,-4];
      limb(root,joint,1.63,1.17);limb(joint,[-7,18,-9],1.17,.87);
      for(let j=0;j<4;j++)limb([-7+s*(7+j),2,-3+j],[-7+s*6.4,6,-3.6],.3,.75);
    }
    arch(-7,9,-3.8,5.6,6.7,BARK,15);
    for(let i=0;i<5;i++)leaves(-12+i*2.56,14.7+cos((i-2)*.7),-4,2.3,1.1);
    if(full){
      elder(14,-12,24,7.85);elder(25,-3,17,5.2);
      elder(5,6,15,5.1);elder(23,26,13,6);elder(-23,26,11,4.9);
      elder(8,27,10,3.54);
      for(const [a,b] of [[[-7,16,-7],[5,10,9]],[[5,10,9],[14,18,-8]],[[5,10,9],[8,4,28]],[[14,18,-8],[25,11,0]]]){
        limb(a,b,.84,.59);rail(a,b,1.05,SOIL);
      }
    }
    for(const h of Object.values(map.buildings)){
      const y=2+cityLift(h.id),a=[h.x,y-.65,h.z];
      limb([h.x+4,2,h.z+4],a,.44,1.82);
      limb([h.x-5,2,h.z-2],a,.56,1.35);
      leaves(h.x+3,y,h.z-2,1.68,1.36);
    }
    for(let k=1;k<route.length;k++)for(const s of [-1,1]){
      const p=route[k-1],q=route[k],a=[p[0],p[1]-.71,p[2]+s],b=[q[0],q[1]-.71,q[2]+s];
      limb(a,b,.64,.74);
      rail(a,b,1.47,SOIL);
      if(k<4)limb([q[0]+s*3,2,q[2]+2],b,.36,.91);
    }
    limb([-14,Y,15.26],[-14,Y+1.67,15.26],.3,.16);
    for(let j=-1;j<2;j++)limb([-14,Y+1.12,15.26],[-14+j*1.32,Y-.1,16.3],.12,.08);
    if(full)road([[-19,7,15],[-14,9,6],[-19,10,4]],1.65,BARK);
  }
  if(rent){
    for(let j=0;j<15;j++){
      const z=34.04-j*.22;
      line([-1.83,2.1,z],[1.83,2.1,z],plankRun(j),j%4?BARK:STONE,13);
    }
    const y=2+cityLift('potter');
    // Translating a threshold up by one storey translates the district with it.
    function archway(x,h,z){
      for(const s of [-1,1])block(x+s*1.72,h,z,.56,3,.75,STONE);
      for(let j=0;j<5;j++)arch(x,h+3,z,1.51+.12*j,2.1,j===0?accent:STONE,15);
      for(let j=0;j<3;j++)line([x-.72,h+.2+j*.24,z+.4],[x+.72,h+.2+j*.24,z+.4],'/:=:',accent,14);
    }
    function flight(A,B,n,w){
      for(let j=0;j<n;j++){
        const a=lerp3(A,B,j/n),b=lerp3(A,B,(j+1)/n);
        b[1]=a[1];street(a,b,w,j%4?STONE:SLATE);
      }
    }
    if(full){
      block(12,y-2,-12,15,2,14,STONE);
      hall(12,y,-12,7,9,7);
      for(let k=0;k<5;k++)block(12,y+9+k*.87,-12,8-1.6*k,1,8-1.6*k,SLATE);
      for(const x of [6,17]){
        hall(x,3,-8,3.8,11,4);
        for(let i=0;i<6;i++)block(x,2-i*.94,-8,4-i*.62,1,4-i*.62,SLATE);
        hall(x,y,-8,3.8,6,4);archway(x,y+6,-8);
      }
      hall(17,y-3,26,21,3,1.9);
      hall(26,y-3,6,1.95,3,41);
      for(const z of [-14,26]){
        hall(26,y-7,z,4.4,14,4.4);
        for(let i=0;i<7;i++){
          block(26,y-8-i*.81,z,5-i*.68,.91,5-i*.68,SLATE);
          block(26,y+7+i*.81,z,5-i*.68,.91,5-i*.68,SLATE);
        }
      }
      for(let j=0;j<3;j++){
        const a=-11+j*.48;
        face([a,2,1],[a+22,2,1],[a,-13,1],'| | ',SLATE,4-j);
      }
    }
    for(let i=0;i<12;i++)block(-6+i*.55,9+i*.63,30,.63,.24,1.4,SLATE,accent);
    for(let i=0;i<4;i++)arch(.2,17,30,1.7+i*.16,3+i*.15,i?SLATE:accent);
    if(full){
      // A street of hanging bays. The ridge points towards the moat.
      for(let x=10;x<25;x+=4){
        hall(x,6,26,2.12,6,1.92);
        for(let j=0;j<5;j++)block(x,5.43-j*.55,26,2.7-j*.5,.59,2.7-j*.5,ROOF);
      }
      for(let z=1;z<=20;z+=5){
        hall(26,7,z,2.25,5,2.45);
        for(let j=0;j<5;j++)block(26,6.45-j*.55,z,2.84-j*.51,.6,2.85-j*.51,ROOF);
      }
    }
    // Long broken spiral and the same three incisions on both thresholds.
    flight([0,2,26],[0,9,15],20,2.44);
    flight([0,9,15],[9,15,15],17,2.35);
    flight([9,15,15],[9,21,6],17,2.35);
    street([9,21,6],[0,21,6],2.35,STONE);
    flight([0,21,6],[-8,25,6],14,2.36);
    flight([-8,25,6],[-8,29,17],18,2.36);
    archway(-8,29,17);
    archway(0,21,6);archway(0,2,26);
    archway(-10,9,20);archway(9,15,15);
    road([[9,y,20],[19,y,20],[19,y,15],[24,y,15],[24,y,3],[19,y,3]],1.8,STONE);
    street([9,y,20],[9,15,15],2,SLATE);
    if(full)flight([19,y,3],[19,y,-10],20,1.8);
    for(let i=0;i<4;i++)block(-8+i*.77,4+i*1.15,3,.83,.4,1.85,STONE);
  }
  if(wood){
    for(const h of Object.values(map.buildings)){
      const west=h.x<0,root=[h.x,2+cityLift(h.id),h.z+3];
      if(h.id!=='mill'&&h.id!=='cottage-west')road([root,[west?-6:6,Y+1,15]],1.37,SOIL);
    }
  }
  if(rent)street([-19,2.1,15],[-19,2.1,19],1.6,STONE);
  road(rent?route.slice(1):route,sea?1.68:2.4,grid?SLATE:wood?SOIL:sea?BARK:STONE);
}
function cityRoad(){
  const y=deck+cityLift('mill');
  if(worldMode===3)return [[0,2,26],[0,9,15],[-10,9,20],[-14,6,15],[-19,2,15]];
  if(worldMode===5)return [[0,2,26],[0,9,16],[0,13,7],[-11,13,7],[-13,6,15],[-19,2,15]];
  if(worldMode===7)return [[0,2,26],[-3,y,21],[-13,y,21],[-13,y,15],[-19,y,15]];
  return [[0,2,26],[0,y,16],[-6,y+2,15],[-12,y+1,16],[-19,y,15]];
}
function networkWire(){
  return [lampOrigin,[-2,3.12,30],[2.98,7,29.4],[5,16.9,28.5],[1,17,9.8],[-10,16,6.1],[-16.3,9.3,10.6],[-16.3,4,14.4],[-20.56,4.46,14.4]];
}
function cityPeople(pen,actors){
  const path=cityRoad();
  for(const [i,a] of actors.residents.entries()){
    if(i>4){if(a.z>34)townsfolk(pen,a);continue}
    // Reverse at the end of the lane instead of teleporting to the gate.
    const q=(1-abs((i*.217+a.step*.0026)%2-1))*(path.length-1),k=min(path.length-2,floor(q));
    const [x,level,z]=lerp3(path[k],path[k+1],q-k);
    townsfolk(pen,{...a,x,level,z});
  }
}
function cityLamps(pen){
  const {star}=signalPen(pen),a=18+worldMode;
  if(worldMode===5)for(const p of networkWire().slice(2,7))star(p,a,.54,3.48,'+');
  if(worldMode===2){
    const y=2+cityLift('mill');
    townsfolk(pen,{x:-14,z:15.32,level:y+.34,costume:1,step:0,ink:TURF});
    for(const p of [[-7,16,-3],[-24,10,-2],[5,11,9],[8,5,30]].slice(0,finalCity()?4:2))star(p,GOLD,.62,4);
  }
  if(worldMode===7)for(const x of [-13,13])for(const z of [4,14,21])star([x,2.65+cityLift('mill'),z],GOLD,.74,3,'i');
  if(worldMode===3)for(const p of [[0,21,6],[0,2,26],[-8,29,17]])star(p,a,.6,4,'>');
}
function citySignal(pen,p){
  const {thread,star,mark}=signalPen(pen),ink=18+worldMode;
  const phase=(a,b)=>clamp((p-a)/(b-a)),fade=1-phase(.17,.61);
  star(lampOrigin,GOLD,phase(0,.05)*fade,10);
  // Progress in path length keeps the pulse continuous at turns.
  function send(path,start,end,alphabet,hold=false,tone=ink){
    const lengths=path.slice(1).map((b,j)=>hypot(...b.map((v,k)=>v-path[j][k])));
    const d=lengths.reduce((x,y)=>x+y,0);
    let at=phase(start,end)*d,tail=hold?0:max(0,at-d*.22+phase(end,1)*d*.22);
    if(p<start)return;
    for(let i=0;i<lengths.length&&at>0;i++){
      const n=lengths[i],a=lerp3(path[i],path[i+1],clamp(tail/n)),b=lerp3(path[i],path[i+1],clamp(at/n));
      if(tail<n)thread(a,b,1,alphabet,tone,15,1.96);
      if(at<=n)star(b,tone,1,7,alphabet[0]);
      at-=n;tail-=n;
    }
  }
  if(worldMode===2){
    const y=2+cityLift('mill');
    send([lampOrigin,[-2,3,33],[0,3.1,29],[3,5,28],[7,7,29],[8,10,29]],0,.4,'Y|+');
    const crown=finalCity()?[5,17,10]:[-24,17,-2];
    const branch=[[7,7,29],[5,8,22],[3,12,16],crown];
    send(branch,.27,.87,'Yv+',true);
    for(let j=0;j<6;j++){
      const a=lerp3(branch[2],crown,.18+j*.15),b=[a[0]+(j%2?1:-1)*3,a[1]+1+j*.31,a[2]+2];
      send([a,b],.51+j*.05,.66+j*.05,'Y+',true);
      star(b,ink,phase(.64+j*.05,.74+j*.05),5,'Y');
    }
    send([[3,8,17],[-6,y+3,16],[-14,y+2,16]],.36,.74,'Yv.');
    star([-14,y+2,16],GOLD,phase(.7,.82),5);
  }else if(worldMode===5){
    const wire=networkWire();
    send(wire,0,.84,'#=+');
    for(let i=1;i<wire.length-1;i++)star(wire[i],ink,max(0,1-abs(p-i*.105)/.155),6,'#');
    const end=wire.at(-1),v=phase(.79,.92);
    star(end,GOLD,v,9,'#');
    if(v)for(let k=0;k<4;k++)thread([end[0]-.43,end[1]-.52+k*.25,end[2]],[end[0]+.43,end[1]-.52+k*.25,end[2]],v,'#M',GOLD);
  }else if(worldMode===7){
    const y=2+cityLift('mill');
    star([-3,.38,34],ink,phase(.03,.16)*(1-phase(.28,.62)),8,'*');
    const way=[[-3,.38,34],[-2.8,2.25,26],[0,2.23,17],[-3,2.2,8],[-9,2.25,5],[-13,y+.6,4]];
    send(way,.06,.88,'~=-');
    for(let i=0;i<5;i++){
      const q=phase(.065+i*.037,.83+i*.037);
      if(!q||q===1)continue;
      const z=28-23*q;
      for(let k=0;k<36;k++){
        const a=TAU*k/36;
        mark([-2+(1.6+q*6)*cos(a),2.3,z+1.6*sin(a)],k%2?'~':'-',i===0?FOAM:ink,15,1.56);
      }
    }
    star(way.at(-1),FOAM,phase(.76,.95)*.89,6,'*');
    star([-12,2.23,4.5],ink,phase(.84,1)*.7,4,'~');
  }else{
    // One board pattern is subtracted at the lamp and written above the roofs.
    const q=phase(.08,.51)*(1-phase(.8,1)),progress=phase(.25,.68)*(1-phase(.86,1));
    for(let j=0;j<15;j++){
      const chars=plankRun(j);
      const z=34.04-j*.22;
      if(j<15*q)thread([-1.83,2.35,z],[1.83,2.35,z],1,'###',INK,2,2.85);
      if(j<15*progress)thread([-9.83,29.24,z-14],[-6.17,29.24,z-14],1,chars,j%4?STONE:ink,15,2.17);
    }
    star([0,2.47,34.1-3.08*q],ink,q,6,'>');
    star([-8,29.5,20.04-3.08*progress],ink,progress,9,'<');
    send([[-8,29.3,17],[-8,25.3,6],[0,21.3,6]],.52,.93,'>==');
  }
}
