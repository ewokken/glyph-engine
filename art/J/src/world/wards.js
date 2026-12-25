"use strict";
// Districts own streets, undercrofts and attachments. House recipes remain local.
function sunSeat(){return finalCity()?[0,29,-5]:[-7.62,23.2,-12.39]}
function rift(x,z,full){
  const c=full?3:1;
  return z>1+abs(x-c)*.29&&z<18-abs(x-c)*.45&&
    abs(x-c-1.6*sin(.64*z))<(full?9.8:4.7)-abs(z-10)*.32+(floor(z*1.35)%3)*.51;
}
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
function wards({id,full,accent,line,chain,face,arch,block,ring,hall,road,street,rail,support}){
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
  if(id===8){
    function wagon(x,z,sign,shade){
      block(x,2.45,z,3.56,.86,1.97,BARK,SOIL);
      for(const s of sides){
        ring([x+s*1.08,2.72,z+1.12],.74,STONE,14);
        line([x+s*1.51,2.72,z+1.2],[x+s*.65,2.72,z+1.2],'X=',SOIL);
      }
      if(shade)roof(x,4.26,z,4.1,2.53,1.2,true,shade);
      line([x+sign*1.6,2.81,z],[x+sign*3.55,2.21,z],'=+',SOIL);
    }
    for(const s of sides){
      const x=s*7;
      roof(x,4.8,11,6.8,4.4,1.65,true,s===1?FLAG:accent);
      for(const z of [16,21,24,36,39])block(s*2.6,2,z,.34,2.84,.34,SOIL,GOLD);
      road([[s*1.14,2.2,24],[s*1.14,2.2,35],[s*4,2.22,41],[s*13,2.24,42]],1.27,SOIL);
      roof(s*4.35,4.87,37,4.1,3.1,1.53,true,accent);
      wagon(s*4.6,43.44,-s,s>0?RUNE:FLAG);
      if(full){
        hall(x,2,1,7.8,6.97,5,2);
        roof(x,9,1,8.4,5.65,3.45,false,s===1?SOIL:SLATE);
        for(let j=0;j<3;j++)bay(x+(j-1)*2.43,2,4.36,2.43,3.74);
        street([x-3.9,5.77,4.53],[x+3.9,5.77,4.53],2.42,BARK);
        rail([x-3.9,5.77,5.73],[x+3.9,5.77,5.73],1.3,SOIL);
        for(let j=0;j<3;j++)block(x-2.7+j*2.48,2,8,1.43,1+j*.31,1.43,BARK);
        roof(s*18,5,6,6.4,3.9,1.71,true,RUNE);
      }
    }
    if(full){
      road([[1.7,2.25,44],[-5,2.22,48],[-16,2.22,49],[-23,2.21,55]],2.54,BARK);
      street([2,2.2,45],[7,2.2,52],2,SOIL);
      for(const [x,z,w,c] of [[-11,45.3,6,FLAG],[-18,45.4,5,accent],[-7,52,7,accent],[0,54,4,RUNE],[-19,53.35,6,RUNE],[-21,39,4,FLAG],[9,46,5,accent]]){
        block(x,2,z,w+.54,.31,4,SOIL,BARK);roof(x,4.78,z,w,4,2.4,true,c);
        line([x,7.17,z],[x,8.43,z],'|!',SOIL);
        line([x,8.43,z],[x+1.43,8.04,z],'=%',c);
      }
      for(const [x,z,s,c] of [[-12,52,1,0],[-4,56,1,SOIL],[5,48,-1,0],[-21,48,1,STONE],[-1,46,-1,0]])wagon(x,z,s,c);
      for(const x of [12,16])rail([x,2,44],[x,2,49],1.1,BARK);
      for(const z of [44,49])rail([12,2,z],[16,2,z],1.1,BARK);
      for(const z of [46,47]){
        block(14,2.67,z,1.9,.75,.73,SOIL);
        block(14.86,3,z,.5,.89,.56,BARK);
        for(const x of [13.26,14.75])block(x,2,z,.19,.85,.23,BARK);
      }
      for(const x of [-16,-14])line([x,2.32,54],[x+2.55,2.26,59],'=.:',SOIL,12);
    }
  }
  if(id===3){
    // One missing voussoir, three notches. Seen from both sides of the street.
    function defect(x,y,z,sign){
      for(const s of sides)block(x+1.6*s,y+(sign<0?-2.8:0),z,.46,2.8,.58,SLATE);
      for(let j=0;j<4;j++)arch(x,y+sign*2.7,z,1.42+j*.12,sign*1.77,j?STONE:accent,14);
      for(let j=0;j<3;j++)line([x-1.6,y+j*.4*sign,z+.4],[x-.88,y+(j*.4+.24)*sign,z+.4],'/>',accent,15);
      line([x+.78,y+sign*4.12,z+.3],[x+1.24,y+sign*3.67,z+.3],'##',INK);
    }
    for(let j=0;j<15;j++)line([-1.83,2.1,34.04-j*.22],[1.83,2.1,34.04-j*.22],plankRun(j),j%4?BARK:STONE,13);
    for(let i=0;i<12;i++)block(-6+i*.55,9+i*.63,30,.63,.24,1.4,SLATE,accent);
    for(let i=0;i<4;i++)arch(.2,17,30,1.7+i*.16,3+i*.15,i?SLATE:accent);
    for(let i=0;i<(full?14:7);i++){
      const x=full?-6+i*1.42:-2+i*1.18,z=2+abs(x-(full?3:1))*.29;
      // Reverse lintels and lights. Each successive bay fades below its sill.
      for(let k=0;k<3;k++){
        if(k===2&&i%3||k===1&&i%2)continue;
        const y=2-2.7*k;
        face([x,y,z],[x+1.36,y,z],[x,y-2.64,z],'|',SLATE,9,(a,b,u,v)=>{
          const window=abs(a-.5)<.24&&b>.21&&b<.73;
          return [window?'|':b<.1?'=':'|:. '[abs(u+v)%4],window?(i%4?accent:GOLD):SLATE,(window?15:9)-k*3];
        });
        arch(x+.69,y-2,z+.21,.58,-.87,STONE,12-k*4);
      }
    }
    if(full){
      for(let j=0;j<6;j++){
        const z=4+j*1.96,x=-5+.86*sin(z);
        block(x,-1-j*.4,z,1.06,3+j*.4,1.6,SLATE);
        line([x,2.16,z],[x+1.2,2.16,z],'=#',STONE,14);
      }
      for(let j=0;j<3;j++)defect(-3.2+j*4,2,6.1+j*.68,-1);
      street([12,2.2,11],[8,2.2,11],2.7,STONE);
      steps([8,2.2,11],[5,-2,11],10,2.66,SLATE);
      street([5,-2,11],[0,-2,11],2.7,SLATE);
    }
    if(full){
      // Fold the cross-street into the same tread, behind the return flight.
      for(let j=0;j<3;j++){
        const a=2+j*2.2;
        block(a,2,3.8,1.85,3.7-j*.88,2.9,SLATE);
        for(let k=0;k<4;k++)line([a-.66,2.2+k*.53,5.34],[a+.57,2.2+k*.53,5.34],'i#|',k===2?GOLD:STONE,12);
        chain([[a,5.84-j*.88,5.41],[a+.54,4.6-j*.72,6.5],[a+.75,2,6.92],[a+.75,-1.62,6.92]],'|=+',accent,13);
      }
      steps([0,8.1,8],[-5,3.8,8],13,2.38);
      defect(-5,3.8,8,1);
      street([-5,3.8,8],[-5,2.1,2],2.42,SLATE);
      for(let j=0;j<7;j++){
        const x=10+.43*sin(j*3),z=5+j*1.4;
        block(x,1.1,z,1.32,1.15+j%3*.45,1.18,SLATE,SLATE);
      }
    }
    // The top tread returns to the underside of the same portal.
    street([0,2.08,23],[0,2.08,16],3.4,SLATE);
    steps([0,2.1,16],[0,8.1,11],16,3.54);
    street([0,8.1,11],[0,8.1,8],3.56,SLATE);

    face([-1.8,8,8],[1.8,8,8],[-1.8,-2,8],'=|##::',SLATE,9,(a,b,i,j)=>{
      const trace=abs(a-.52-.25*sin(5*b))<.08;
      return trace?['>:=:'[j%4],accent,15]:[j%4?'|':'=',SLATE,6+3*cos(i*.9)];
    });
    // Cantilevered return. The parapet tips into an inverted arcade.
    if(full){
      street([0,8.1,10],[6.4,8.1,10],1.95,SLATE);
      for(let j=0;j<3;j++){
        const x=1.98+j*2;
        block(x,4.93,10,.47,3.04,.81,SLATE);
        arch(x-1,6.2,10.4,.99,1.56,STONE,14);
        line([x,7.97,11],[x+1.6,7.97,11],'>>>:',accent,14);
      }
      face([6.43,8.12,9],[6.43,8.12,11],[6.43,-1.92,9],'=',SLATE,9,(a,b,i,j)=>
        [j%3?'|':'=',abs(a-.5)<.12?accent:SLATE,13-5*b]);
      line([6.5,8.1,11],[6.5,-1.9,11],'|v|:',accent,15);
      street([6.4,-1.93,10],[.2,-1.93,10],1.95,SLATE);
    }
    street([0,-2,8],[0,-2,14],3.56,SLATE);
    defect(0,8.13,8,1);defect(0,2.03,16,-1);
    for(const s of sides)chain([[s*1.8,2.2,21],[s*1.8,2.2,16],[s*1.8,8.2,11],[s*1.8,8.2,8],[s*1.8,-1.9,8],[s*1.8,-1.9,14],[s*1.8,2.2,16]],'::>=',accent,13);
    for(const [x,z] of [[2.3,36],[4.3,44]]){
      block(x,2,z,.48,2.37,.54,STONE);
      chain([[x,4.35,z],[x-.58,4.54,z],[x-.78,5.4,z]],'X=|',accent,14);
      for(let j=0;j<3;j++)line([x-3,2.21,z+j*.44],[x,2.21,z+j*.44],plankRun(j),STONE,12);
    }
  }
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
