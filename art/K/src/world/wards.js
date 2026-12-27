"use strict";
// Districts own streets, undercrofts and attachments. House recipes remain local.
function sunSeat(){return finalCity()?[0,29,-5]:[-7.62,23.2,-12.39]}
function orchard({limb,leaves,route,rail,road,street,line,chain,block,face,accent,full}){
  function shoot(nodes,r){
    for(let i=1;i<nodes.length;i++)limb(nodes[i-1],nodes[i],r*(nodes.length-i)/nodes.length,r*(nodes.length-i-.83)/nodes.length);
  }
  function tassels(x,y,z,n){
    for(let j=0;j<n;j++){
      const a=x+.38*j,b=z-.1*j;
      chain([[a,y,b],[a-.32,y-1,b+.32],[a+.15,y-2.1-.84*sin(j*4),b+.46]],'v}i:;',j%4?LEAF:accent,11);
    }
  }
  // One split trunk. Successive flights occupy the illuminated seam.
  for(const s of [-1,1]){
    const x=-7+s*2.7;
    const knee=[x,10,-3.8],fork=[-7+s*2.7,full?18:14,-5];
    limb([-7+s*6.4,2,-1],knee,1.55,1.19);limb(knee,fork,1.2,.87);
    for(let j=0;j<4;j++)shoot([knee,[x+s*3,3.8,-1],[x+s*(5+j),2,1+j]],1.37);
    if(!full)continue;
    const elbow=[x+s*6,s>0?22:18,-5],tip=[x+s*13,s>0?26:18.8,-7+s*3];
    shoot([fork,elbow,[x+10*s,20,-5],tip,[tip[0]+s*4,tip[1]+1,tip[2]+s*2]],2.6);
    for(let j=0;j<5;j++){
      const p=lerp3(elbow,tip,j/5),q=[p[0]+s*(1+j*.73),p[1]+3.6*sin(j*5)+2,p[2]+j%3*2];
      q[1]=min(q[1],(q[0]+q[2]+70)/2);
      shoot([p,q,[q[0]+s*3,q[1]+2,q[2]]],1.1);
      leaves(...q,1.89+j*.41,.75+j*.15);tassels(...q,6);
    }
    for(let i=0;i<6;i++){
      const q=lerp3(elbow,tip,i/6);
      shoot([q,[q[0]+s*1.36,q[1]+1,q[2]+2],[q[0]+s*1.12,q[1]+4,q[2]+1.6],[q[0]+s*3,q[1]+(s<0?3.2:5.5),q[2]+1]],.54);
    }
    const crown=[x+s*6,s<0?23.2:29,-7];
    shoot([fork,[x+s*2,s<0?21:24,-6],crown,[x+s*9,crown[1]+1.5,-8]],1.8);
    leaves(...crown,s<0?3.7:3,1.56);
  }
  for(let i=0;i<(full?29:19);i++){
    const t=i*.36;
    block(-7+1.23*sin(t),2+i*.49,-2.14+.5*cos(t),1.86,.24,.89,SOIL,BARK);
    if(i%6===5)line([-7.62,2.55+i*.49,-3],[-7.62,3.9+i*.49,-3],'#|',GOLD,15);
  }
  for(const h of Object.values(map.buildings)){
    const y=2+cityLift(h.id);
    if(y===2)continue;
    const s=Math.sign(h.x);
    limb([h.x+s*4,2,h.z+3],[h.x,y-.55,h.z],.45,1.44);
    const landing=[h.x,y,h.z+3];
    if(h.id!=='mill')street(landing,[h.x-s*5,2,h.z+4.4],1.42,BARK);
    if(full){
      leaves(h.x+1,y+4.9,h.z-1.3,2.3,.96);
      tassels(h.x+1.86,y+4.3,h.z,4);
    }
  }
  for(let j=1;j<route.length;j++){
    const a=route[j-1],b=route[j],angle=Math.atan2(b[2]-a[2],b[0]-a[0]);
    for(const s of [-1,1]){
      const offset=([x,y,z])=>[x-s*sin(angle),y-.5,z+s*cos(angle)];
      limb(offset(a),offset(b),.52,.47);
      if(j>=3)rail(offset(a),offset(b),1.13,SOIL);
    }
  }
  for(let i=0;i<8;i++){
    const a=TAU*i/8,x=5.8*cos(a),z=6+5.25*sin(a);
    if(i===2||i===5)continue;
    shoot([[x+2.6*cos(a),2.32,z+2.6*sin(a)],[x,2.84,z],[x*.69,2.08,6+(z-6)*.65]],.81);
    leaves(x,2.74,z,1.11,.57);
  }
  for(const s of [-1,1])shoot([[3*s,2.7,28],[4*s,6.45,29],[4.5*s,8.52,28],[6*s,9.13,27]],1.03);
  // A forked hand has grown around the last rung, its five tips budding.
  limb([-14,2,15],[-14,2+cityLift('mill'),15],1,.68);
  for(let i=-2;i<3;i++)chain([[-14,2+cityLift('mill'),15],[-14+i*.36,3.2+cityLift('mill'),15.9],[-14+i*.47,3.74+cityLift('mill')-.17*abs(i),15.8]],'Y|v',i===2?accent:BARK,15);
  for(const s of [-1,1]){
    for(let k=0;k<4;k++){
      const x=s*(1.72+k*.27);
      shoot([[x,2,26],[x+s*.2,3+sin(k),30],[x,2.12,35],[s*(4+k),2.6,40],[s*(6+k*2),2,full?50:43]],1.3);
    }
    if(full)for(const [x,z,height] of [[22,4,10],[21,22,6],[-22,19,7],[6,4,5],[6,36,6]]){
      const p=[x+s*2,height,z+1];
      shoot([[x,2,z],[x+s*.6,height*.76,z-.9],p,[x+s*4,height+.72,z]],.91);
      if(s===1){leaves(...p,2,.81);tassels(...p,5)}
    }
  }
}
function wards({out,id,full,accent,line,chain,face,arch,block,ring,hall,road,street,rail,support}){
  const sides=[-1,1];
  function steps(a,b,n,w,ink=STONE){
    for(let j=0;j<n;j++){
      const p=lerp3(a,b,j/n),q=lerp3(a,b,(j+1)/n);
      q[1]=p[1];street(p,q,w,j%4?ink:SLATE);
    }
  }
  // A repeatable bay with a relieved stone edge or a closed burial cell.
  function bay(x,y,z,w,h,closed=false,tone=STONE){
    for(const s of sides)block(x+s*w*.48,y,z,.32,h*.65,.54,tone);
    face([x-w*.5,y,z],[x+w*.5,y,z],[x-w*.5,y+h,z],'#=|',tone,10,(a,b,i,j)=>{
      const u=abs(2*a-1),k=b-.54-.36*sqrt(max(0,1-u*u));
      if(k<0&&u<.81)return closed?[b<.22?'=':u<.12&&b>.32?'i':':',u<.12?accent:INK,u<.12?12:5]:false;
      return [k<.095?'/|\\'[round(a*2)]:'[=:#]'[abs(i+2*j)%5],tone,k<.1?15:9];
    });
    block(x,y+h-.12,z,w+.14,.26,.81,SLATE,tone);
  }
  function roof(x,y,z,w,b,h,cloth=false,tone=ROOF){
    for(const s of sides){
      const a=[x-w/2,y,z+s*b/2],c=[x+w/2,y,z+s*b/2];
      face(a,c,[x-w/2,y+h,z],'/',tone,12,(u,v,i,j)=>{
        const stripe=floor(u*9)%2;
        return [v<.05?'=':cloth?'/%|/'[abs(i+2*j)%4]:'//-='[abs(j+i)%4],cloth&&stripe?PAVER:tone,10+s*2+2*cos(u*56)];
      });
      if(cloth)for(const p of [a,c]){
        block(p[0],2,p[2],.18,y-1.8,.18,BARK);
        line(p,[p[0]+(p===a?-1:1)*.62,2,p[2]+s*.4],'|/',SOIL,13);
      }
    }
    face([x+w/2,y,z-b/2],[x+w/2,y,z+b/2],[x+w/2,y+h,z-b/2],'|!/',cloth?tone:BARK,9,(a,b)=>abs(a-.5)*2+b>1?false:undefined);
    line([x-w/2,y+h,z],[x+w/2,y+h,z],'++==',cloth?accent:STONE,14);
  }
  function alcove(x,z,h=2.2,lit=true){
    block(x,2,z,1.1,h,.76,SLATE);
    arch(x,2+h*.62,z+.44,.43,h*.3,STONE);
    line([x,2.33,z+.46],[x,2+h*.72,z+.46],lit?'i#|':'::',lit?accent:INK,lit?15:3);
  }
  if([1,4,8].includes(id)){
    for(const h of Object.values(map.buildings)){
      const y=2+cityLift(h.id),x=h.x,z=h.z;
      if(y===2)continue;
      block(x,y-.45,z,6.6,.45,6.4,SLATE);
      const n=id===4&&full?2:1,story=(y-2-.36)/n;
      for(let f=0;f<n;f++){
        for(let j=-1;j<=1;j++)bay(x+j*2.1,2+story*f,z+2.9,2.1,story,id===4);
        for(let j=-1;j<=1;j++)block(x+3,2,z+2.44*j,.44,y-2,.44,SLATE);
      }
      if(id===4)hall(x,2,z,5.9,y-2.4,5.42);
      const s=Math.sign(x);
      steps([x,y,z+3.45],[x-s*5.2,2,z+3.45],Math.ceil((y-2)*3),1.28);
    }
  }
  if(id===1){
    const focus=sunSeat();
    // The remains of the exchange become an open rose-shaped court.
    for(let j=0;j<36;j++){
      const p=(a,r)=>[r*cos(a*TAU/36),2.19,7+r*sin(a*TAU/36)];
      for(const r of [2.4,5.75,6.1])line(p(j,r),p(j+1,r),'=+o',r===5.75?accent:STONE,14);
      if(j%3===0)chain([p(j-1,5.7),p(j,2.4),p(j+1,5.7)],'i::',SOIL,13);
      if(j%3===0&&abs(p(j,7)[0])>2.1){
        const [x,y,z]=p(j,7);
        alcove(x,z,z>8?1.7:4.8);
      }
    }
    for(const s of sides){
      for(let j=0;j<6;j++){
        const z=24-j*2;
        block(3.21*s,2,z,.49,2.6+j*.3,.49,STONE);
        line([3.21*s,4.6+j*.3,z],[s*3.21,4.95+j*.3,z-2],'=+',STONE);
      }
      for(let j=0;j<(full?6:3);j++)alcove(s*2.9+j*.48,35.6+j*2.75,2.8-.16*j);
    }
    alcove(-7,40,2.4,false);
    if(full){
      hall(0,2,-6,6.2,19,6);
      hall(4.5,2,-10,11,10,5);
      roof(4.5,12,-10,12,6,3);
      for(const s of sides){
        for(let k=0;k<4;k++){
          const x=s*(4.5+k*2.6),z=-2+k*.19,h=17-k*2.7;
          block(x,2,z,1.1,h,1.55,STONE);
          for(let t=0;t<6;t++)block(x,h+2+t*.66,z,1.6-.24*t,.71,1.7-.25*t,SLATE);
          for(const d of [0,4])for(let t=0;t<3;t++)
            chain([[x,h+1-d,z+t*.42],[x-s*1.28,h+3-d,z+t*.42],[x-s*2.6,h+3.66-d,z+t*.42]],'#+=',STONE,14);
          line([x,4,z+.88],[x,h+1,z+.88],'|i!|',accent,13);
        }
        for(const z of [-1,2,4.7])bay(s*10,2,z,3.12,5,false);
        for(const z of [1,6,11])chain([[s*13,2,z],[s*11,8,z],[s*8,12,z-4],[s*4,15,-3]],'/=+',SLATE,13);
      }
      for(let j=-3;j<=3;j++){
        const x=j*.92,y=27-abs(j)*1.24;
        block(x,13,-2.7,.64,y-13,.68,SLATE);
        line([x,14,-2.22],[x,y,-2.22],'|!|i',j%2?STONE:accent,15);
        line([x,y,-2.22],focus,'/+|',STONE,14);
      }
    }
    for(const r of [2.7,3.06,4.18])ring(focus,r,r===3.06?STONE:accent,15);
    for(let i=0;i<16;i++){
      const ray=r=>[focus[0]+r*cos(i*TAU/16)/sqrt(3),focus[1]+r*sin(i*TAU/16),focus[2]-r*cos(i*TAU/16)/sqrt(3)];
      line(ray(2.7),ray(i%2?4.3:5.2),'i+',accent,15);
    }
  }
  if(id===4){
    // Existing roads remain on the rim. Each lower course is set back.
    for(const s of sides){
      for(let j=0;j<7;j++){
        const z=2.1+j*2.85;
        if(j!==1&&j!==5)bay(s*11,2,z,2.52,2.3,true,SLATE);
        if(j%2===0)alcove(s*11+1,z,3.54);
      }
      for(let j=0;j<7;j++)alcove(s*(5.2+.22*j),42+j*1.72,j%3===0?2.36:1.55);
    }
    for(let i=0;i<5;i++){
      bay(4+i*3.1,2,-4,3.1,3.45,true);
      if(i%2===0)block(4+i*3.1,5.48,-4,1.3,1.24,1.6,STONE);
    }
    road([[-14,2.12,41],[0,2.12,41],[0,2.12,35]],1.35,PAVER);
    for(let j=0;j<6;j++)bay(-11+j*2,2,43.1,2,1.6,true);
    block(-10,2,40,1.85,3.3,.75,STONE);
    face([-10.6,2,40.46],[-9.4,2,40.46],[-10.6,4.59,40.46],'|!|',BARK,8);
    line([-10.72,2.7,40.5],[-9.28,4.38,40.5],'/#',STONE,14);
    street([-10,2.12,40.66],[-10,2.12,42.85],1.2,PAVER);
    if(full){
      block(0,-6.8,6.6,20.2,.6,15.9,SLATE);
      for(let j=0;j<3;j++){
        const y=2-j*2.66,x=10-j*1.83,z=-.8+j*1.83;
        for(let i=0;i<8;i++)bay(-x+(i+.5)*x/4,y-2.6,z+.78,x/4,2.6,true);
        for(const s of sides){
          street([s*(x-.74),y,z],[s*(x-.74),y,14-j*1.8],1.68,STONE);
          for(let k=0;k<6-j;k++)block(s*(x-.7),y-2.8,z+1+k*2.4,1.76,2.6,1.77,SLATE,STONE);
          for(let k=0;k<3;k++)bay(s*(2.5+k*1.99),y,13.7-j*1.8,2,1.02,true);
        }
        street([-x,y,z],[x,y,z],1.61,STONE);
      }
      steps([0,2,15],[0,-6,6],23,2.6);
      for(let j=-3;j<=3;j++)bay(j*2.7,2,-1,2.7,4.1,true);
      for(const s of sides)for(let k=0;k<3;k++)block(7.5*s,6+k*1.2,-1,3-k*.73,1.2,3-k*.73,SLATE,STONE);
    }else{
      for(let j=0;j<5;j++)bay(-6.3+j*3.15,2,6,3.15,2.8,true);
    }
  }
  if(id===6){
    function cordon(x,z,w,h,axis=false){
      const p=(u,v)=>[x+(axis?0:u*w),2+h*v,z+(axis?u*w:0)];
      face(p(0,0),p(1,0),p(0,1),'|',SOIL,10,(a,b,i,j)=>{
        if(abs(a-.5)*w<.62&&b>.33&&b<.81)return [b<.45?'=':'|',b<.45?accent:INK,8];
        return [floor(a*w*5)%4===0?'!':(j%3?'|':'#'),b>.85?SLATE:BARK,9+cos(a*w*7)*2];
      });
      for(let k=0;k<=w;k+=2)block(p(k/w,0)[0],2,p(k/w,0)[2],.32,h+.51,.32,SLATE);
      line(p(0,1),p(1,1),'==:+',STONE,12);
      line(p(.45,.32),p(.56,.32),'xX',accent,15);
    }
    for(const s of sides){
      const x=s*8;
      cordon(x-3.5,4,7,3.1);cordon(x-3.5,11,7,2.8);
      cordon(x-s*3.5,4,7,3.3,true);
      block(x,2,7,1.57,.82,1.56,SLATE,EMBER);
      for(const k of sides)line([x+.43*k,2.78,7],[x,4.11,7],'x!*',accent,15);
      if(full){
        for(const z of [-3,8])cordon(s*14.5,z,10,3.6,true);
        cordon(x-3.5,20,7,3.05);
        cordon(x-3.5,-1,7,3.4);
        hall(s*9,2,6.7,3.9,3.3,3.8,2);
        roof(s*9,5.3,6.7,4.6,4.4,1.8);
        for(const z of [1,13]){
          block(x,2,z,.48,6.95,.48,SOIL);
          line([x,8.85,z],[x-s*2,8.85,z],'#+=',STONE,14);
          line([x,6.85,z],[x-s*2,8.85,z],'/+',STONE);
        }
      }
    }
    if(full)for(const z of [1,13]){
      chain([[-7,8.85,z],[0,7.6,z],[7,8.85,z]],'=:',STONE,15);
      const x=z===1?2:-2;
      line([x,8,z],[x,6.4,z],'|',STONE);block(x,5.75,z,1.41,.84,1,BARK,accent);
    }
    // A crossing deliberately ends at a hatch. Wash stays on the inhabited side.
    cordon(-3,15.6,6,3.5);
    for(const x of [5,11])block(x,2,10,.21,4.22,.21,BARK);
    line([5,6.2,10],[11,6.2,10],'--',STONE);
    for(let j=0;j<4;j++)face([5.4+j*1.3,6.21,10],[6.26+j*1.3,6.21,10],[5.3+j*1.3,4.6+j%2*.7,10.15],'|/|',j===1?RUNE:ICE,13);
    cordon(-6.8,38,5.1,3);roof(-4.2,5.2,38,5.45,3.5,1.38,true,BARK);
    block(-3.2,2,40,1.27,1.04,1.27,SLATE,accent);
    line([-4.4,5.1,39],[-4.4,3.78,39],'J|',STONE);
    if(full){
      cordon(7,43,12,2.91);cordon(6,35,8,2.91,true);
      for(let j=0;j<5;j++)chain([[-21.45,2+j,14.4],[-20,2.42+j,14.92],[-18.48,2.16+j,14.5],[-16.44,2+j,14.25]],'/:#',j===2?accent:BARK,14);
    }
  }
  whole({out,id,full,accent,line,chain,face,arch,block,ring,hall,road,street,rail,support,steps,bay,roof});
  if(id===5){
    const wire=[[5,16.9,28.5],[6,10,35],[13,9,38],[19,6,43]];
    for(const p of wire.slice(1)){
      support(p[0],p[2],p[1],.56);
      block(p[0],p[1]-1,p[2],1.61,1,1.61,SLATE,accent);
    }
    for(let j=0;j<2;j++)chain(wire.map(([x,y,z])=>[x+j*.48,y,z]),'=:+',j?STONE:accent,13);
  }
  if(id===7){
    face([1.62,2.15,34],[9,2.15,34],[1.62,2.15,51],'~',LAKE,10,(a,b,i,j)=>{
      const shore=a-.18*sin(8*b);
      if(shore<.19*b||shore>(full?.82:.61)-.44*b||b>(full?1:.6))return false;
      return ['~~_-.='[abs(i+2*j)%6],shore<.25*b?FOAM:LAKE,10+sin(j)*3];
    });
    for(let j=0;j<9;j++){
      const z=6+1.73*j;
      face([-2.4,2.21,z],[-.65,2.21,z],[-2.4,2.21,z+1.22],'=~-.',j%3?PAVER:SLATE,9);
      line([-2.4,2.28,z],[-.65,2.28,z],'~~-',FOAM,10);
    }
    if(full){
      face([4,2.16,42],[8.6,2.16,42],[4,2.16,52],'~',LAKE,11,(a,b,i,j)=>{
        if(abs(a-.48-.21*sin(b*5))>.35+.1*cos(9*b))return false;
        return ['~_--'[abs(j+i)%4],i%6?LAKE:FOAM,11];
      });
      street([1,2.64,41],[8,2.64,41],1.54,BARK);
      for(const x of [1,4,7])support(x,41,3.18,.32);
    }
    street([-3,2+cityLift('mill'),21],[-3,2+cityLift('mill'),17],1.3,BARK);
    support(-3,17,2+cityLift('mill'),.45);
  }
}
