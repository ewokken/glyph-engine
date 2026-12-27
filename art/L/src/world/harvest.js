"use strict";
// A route is also the centre line of the walkable deck. Distances include ramps.
// The same clock drives empty travel, picking, carrying, then unloading.
function workPose(job,time){
  const {path,lengths,distance,period,phase}=job;
  const tick=(time+phase)%period,one=distance/1.32;
  const returning=tick>=one+1.6,busy=tick>=one&&!returning;
  let d=returning?max(0,distance-(tick-one-1.6)*1.32):min(distance,tick*1.32);
  const step=d*5.7;
  let i=0;
  while(i<lengths.length-1&&d>lengths[i])d-=lengths[i++];
  const [x,level,z]=lerp3(path[i],path[i+1],d/lengths[i]);
  return {x,z,level,step:busy?step+sin(7*tick):step,worker:true,ink:job.ink,costume:2,
    load:returning&&tick<period-.53?job.load:null,cargo:job.cargo,busy};
}
function harvestPlan({id,full,sites,site,accent,block,face,line,chain,street,rail,road,roof,bay,arch,ring,pile,slab,arcade,light}){
  const farm=sites.farm={jobs:[],zones:[],walks:[],waters:[],plots:[],barriers:[]};
  const {zones,jobs,walks,waters,plots}=farm;
  const [mill,barn]=map.farms;
  const rng=randomStream(hash32(map.seed+id*1031));
  const sides=[-1,1];
  const rect=(a,b,c,d,kind)=>({left:a,right:b,far:c,near:d,kind});
  function occupy(a,b,c,d,kind='bed'){
    const r=rect(a,b,c,d,kind);zones.push(r);return r;
  }
  for(const f of map.farms){
    site(f.id+"/field",f.x,47); const w=f===mill?3.25:5.24;
    occupy(f.x-w,f.x+w,35.35,40.46,'building');
    if(full)occupy(f===mill?-23:18.3,f===mill?-18.12:23,35.25,40.26,'shed');
  }
  const deckY=2.19,roadZ=41.68;
  function job(x,end,load,cargo=GOLD,y=deckY,via=null,start=roadZ){
    const path=[[x,deckY,start],...(via||[]),[x,y,end]];
    const lengths=path.slice(1).map((q,i)=>hypot(...q.map((v,j)=>v-path[i][j])));
    const distance=lengths.reduce((a,b)=>a+b),period=distance/1.32*2+2.8;
    const k=jobs.length;
    jobs.push({path,distance,period,lengths,phase:period*[.39,.9,.16,.51][k],load,cargo,ink:k%2?PAVER:GOLD});
    for(let i=1;i<path.length;i++){
      const [a,h,b]=path[i-1],[u,v,w]=path[i];
      walks.push(rect(min(a,u)-.5,max(a,u)+.5,min(b,w)-.45,max(b,w)+.45,'route'));
      street(path[i-1],path[i],1.28,id===4?STONE:id===1?PAVER:BARK);
      if(max(h,v)>2.57){
        const n=Math.ceil(lengths[i-1]/2.2);
        for(let j=1;j<=n;j++){
          const [px,py,pz]=lerp3(path[i-1],path[i],j/n);
          if(py>2.51)pile(px,pz,py,.42);
        }
        rail([a+.59,h,b],[u+.59,v,w],.45,STONE);
      }
    }
  }
  function wet(a,b,c,d,y){
    waters.push(rect(a,b,c,d,'water'));
    face([a,y,c],[b,y,c],[a,y,d],'~~~=',LAKE,11,(u,v,i,j)=>{
      const ripple=sin(i*.28+j*1.6)+cos(i*.1-j*.97);
      return ['~_..-='[abs(i+3*j)%6],ripple>1.45?FOAM:LAKE,10+ripple*3];
    });
  }
  function crop(x,y,z,w,b,tone=GOLD,height=.73){
    for(let i=0;i<w;i+=.65){
      for(let j=.24;j<b;j+=.68){
        const a=x+i+.14*sin(j),d=z+j,h=height*rng(.64,1.3);
        line([a,y,d],[a+.15,y+h,d],'|:Y',tone,12);
        line([a+.14,y+h,d],[a+.29,y+h+.13,d],'v*',tone,15);
      }
    }
  }
  function bed(a,b,c,d,y=2.31,tone=GOLD){
    plots.push(occupy(a,b,c,d));
    block((a+b)/2,2,(c+d)/2,b-a,y-2,d-c,SOIL,SOIL);
    crop(a+.25,y,c,b-a-.43,d-c,tone);
  }
  function rack(x,z,w,h,tone){
    for(const s of sides)pile(x+s*w/2,z,h,.26);
    for(let j=0;j<2;j++){
      const y=h-j*1.3;
      line([x-w/2,y,z],[x+w/2,y,z],'#=',PAVER,14);
      for(let a=-w/2+.24;a<w/2;a+=.53)
        line([x+a,y,z],[x+a+.07,y-rng(.56,1.14),z],'vY%!',tone,15);
    }
  }
  // An uninterrupted headland connects work lanes and the existing bridge.
  street([-22,deckY,roadZ],[22,deckY,roadZ],1.43,id===7?STONE:SOIL);
  street([0,deckY,roadZ],[0,2.1,34],2.55,BARK);
  for(const x of [-7,6]){
    for(let k=0;k<3;k++)block(x+k*.67,2,40.43,.58,.72+k%2*.26,.62,BARK,id===6?ASH:GOLD);
  }
  if(id===7){
    // Head race, wheel, spillway below a dry causeway and three flooded terraces.
    wet(-19,-10,33.85,40.98,2.09);
    wet(-16,-13,40.92,42.85,2.09);
    const n=full?3:2;
    for(let j=0;j<n;j++){
      const z=42.75+j*2.88,y=2.45+(n-1-j)*.69;
      const a=-20.9+j*1.8,b=-6.1-j*.54;
      block((a+b)/2,2,z+1.44,b-a,y-2,2.86,SLATE,SLATE);
      wet(a+.27,b-.28,z+.14,z+2.54,y+.06);
      for(let i=0;i<2;i++)crop(a+1.07,y+.1,z+.78+i*.85,b-a-1.78,.44,LEAF,.63);
      block((a+b)/2,y,z+2.68,b-a,.4,.32,STONE,SOIL);
      for(const x of [a,b])block(x,y,z+1.43,.44,.47,2.81,SLATE,PAVER);
      for(let i=0;i<4;i++)line([-14+i*.28,y+.45,z+2.64],[-14+i*.28,y-.65,z+3.26],'~/!',FOAM,14);
      plots.push(occupy(a-.22,b+.22,z,z+2.86));
    }
    const h=full?4.37:3.64;
    job(-21.87,46.6,'Yv',LEAF,2.98,[[-21.87,h,43.48]]);
    job(-5.09,47.26,'Yv',GOLD,h,[[-5.09,h,44]]);
    wet(7,20.8,43,51.25,2.14);
    wet(22,23,34,44,2.12); wet(20.3,22.1,43,44,2.12);
    for(const x of [7.16,20.7])block(x,2,47.1,.42,.69,8.5,STONE);
    for(const x of [10.9,17.33])for(const z of full?[45,49]:[46]){
      const w=4.26;
      plots.push(occupy(x-2.27,x+2.27,z-1.89,z+1.89,'net'));
      for(const s of sides){
        for(const t of sides)pile(x+s*w/2,z+t*1.65,3.54,.21);
        line([x-w/2,2.92,z+s*1.65],[x+w/2,2.92,z+s*1.65],'=##',BARK,15);
        line([x+s*w/2,2.92,z-1.65],[x+s*w/2,2.92,z+1.65],'=##',BARK,15);
        for(let j=0;j<=8;j++){
          const a=x-w/2+j*w/8;
          line([a,2.9,z+s*1.65],[a+s*.45,2.22,z+s*1.3],'/x',ICE,10);
        }
        chain([[x+s,2.36,z],[x+s*.2,2.6,z+.21],[x-s*.43,2.37,z]],'><>',ICE,15);
      }
    }
    for(const x of [8.04,14.1])job(x,50.34,'><',ICE,3.11,[[x,3.11,42.96]]);
    for(const x of [13.54,14.66])pile(x,50.42,6,.22);
    chain([[13.54,6,50.42],[17.7,5.25,49],[17.7,3.12,49]],'=/|',PAVER,15);
  }
  if(id===5){
    // A drive train connects the axle to the riser. Exposed end frames show the floor plates.
    const n=full?3:1;
    for(let j=0;j<n;j++){
      const y=2.5+j*3.48,a=-20.6+j*1.05,w=12.1-j*1.31;
      block(a+w/2,y,46.6,w,.42,6.45,SLATE,STONE);
      for(const s of sides){
        const z=46.6+s*3;
        for(const x of [a+.24,a+w-.24])pile(x,z,y+3.45,.31,SLATE);
        chain([[a,y+2.44,z],[a+w*.5,y+4.24,z],[a+w,y+2.44,z]],'//=',ICE,14);
        line([a,y+.62,z],[a+w,y+.62,z],'=:=',accent,15);
        for(let k=0;k<4;k++){
          const x=a+k*w*.25;
          line([x,y+.4,z],[x+w*.25,y+2.47,z],'/:',STONE,11);
        }
      }
      crop(a+.68,y+.48,44.22,w-1.2,4.96,j%2?GOLD:LEAF,1.25);
      for(const z of [45,47])line([a,y+.68,z],[a+w,y+.68,z],'~=~',LAKE,15);
    }
    plots.push(occupy(-20.7,-8.44,43.3,50));
    const top=2.98+3.48*(n-1);
    chain([[-10.4,5,39.7],[-7,7,39.7],[-7,7,43],[-9,7,43],[-9,top,43]],'=O:',accent,15);
    for(let i=0;i<n;i++)ring([-9.33,3+i*3.48,43.2],.8,STONE,15);
    job(-21.54,48,'Y#',LEAF,3.05);
    job(-7.41,49.19,'Y#',LEAF,full?6.6:3.07);
    for(let j=0;j<3;j++){
      const x=8.92+j*4.68;
      if(!full)bed(x-1.42,x+1.42,43,50.5,2.64,LEAF);
      else{
        plots.push(occupy(x-1.55,x+1.55,43,50.3,'sorter'));
        block(x,2,46.64,3,1.21,7.1,SLATE,STONE);
        for(let k=0;k<5;k++)block(x,3.2,43.82+k*1.36,2.26,.62,.97,BARK,[LEAF,PAVER,GOLD][j]);
        rack(x,49.84,2.71,5.21,accent);
      }
    }
    for(const x of [11.24,15.92]){
      wet(x-.69,x+.69,42.8,51,2.1);
      job(x,50,'##',GOLD,3.43,[[x,3.43,43.33]]);
    }
  }
  if(id===2){
    // Two clearings, staggered shelves. Fruit stays below the roofline.
    function fruit(x,z,h,r){
      for(const d of [-.6,.18,.88])face([x-r*1.3,h-1.29,z+d],[x+r*1.3,h-1.29,z+d],[x-r*1.3,h+1.35,z+d],"vY*",LEAF,13,(u,v,i,j)=>hypot(u-.5,v-.5)>.49?false:[(i+j)%11?"Y":"o",(i+j)%11?LEAF:GOLD,9+6*v]);
      occupy(x-.69,x+.69,z-.64,z+.64,'trunk');
      for(const s of sides){
        chain([[x,2,z],[x+s*.28,h*.76,z-.24],[x+s*r,h,z]],'Y|/',BARK,15);
        for(let j=0;j<6;j++){
          const p=t=>[x+s*.53*r+r*.77*cos(t),h+.28*j-.08*j*j+.72*sin(t),z+(j-2.5)*.36];
          for(let k=0;k<22;k++)line(p(k*.29),p((k+1)*.29),'vyY}',j===5?TURF:LEAF,11+3*sin(k));
          if(j%2===0)line([x+s*.56*r,h-.17,z+j*.19],[x+s*.56*r,h-.94,z+j*.19],'ioO',GOLD,15);
        }
      }
    }
    for(const [x,z,h] of [[-20,44.88,6.6],[-15,45.46,8.25],[-10.45,44.28,6.85],[-13.65,49,6.6],[-5.58,48,7.48]]){
      if(full)fruit(x,z,h,1.97);
      else bed(x-1.48,x+1.35,z-1.44,z+1.35,2.54,TURF);
      for(const s of sides)chain([[x+s*1.99,2,z+.5],[x,2.64,z],[x+s*.81,2.1,z-1.26]],'Yv/',BARK,12);
    }
    for(const [x,z] of [[9,44],[14,45.64],[19.78,44],[14.75,49.33],[20.6,49.29]]){
      occupy(x-1.48,x+1.48,z-.65,z+.65,'log');
      pile(x,z,full?7.3:5,.94,BARK);
      for(let j=0;j<(full?4:2);j++){
        const a=x+(j%2?1:-1)*.7,y=3+j*1.12;
        block(a,y,z,1.49,.27,1.35,BARK,SOIL);
        for(let k=0;k<3;k++){
          const b=a-.65+k*.55;
          line([b,y,z+.59],[b,y+.66,z+.59],'i!',PAVER,15);
          arch(b,y+.54,z+.62,.33,.32,k%2?PAVER:FLAG,15);
        }
      }
    }
    for(const x of [-17.6,-7.95])job(x,49.3,'oo',GOLD,full?3.6:deckY);
    job(11.45,49,'nn',PAVER,full?4.51:3.26);
    job(17.29,48.34,'nn',PAVER,full?4.46:3.16);
    rack(13,40.51,5,6.28,SOIL);
  }

  if(id===1){
    // Cropped half rings around a well. Leave the outer south-east sector fallow.
    const center=-13;
    for(let i=0;i<3;i++){
      const y=2.28+(full?2-i:0)*.81,r=3.12+i*2.34;
      for(let j=0;j<20;j++){
        if(j>=7+i&&j<=12-i)continue;
        const a=j*Math.PI/20,b=(j+1)*Math.PI/20;
        const p=(u,v,h=0)=>[center+u*cos(v),y+h,42.84+u*sin(v)];
        const A=p(r,a),B=p(r,b),D=p(r+2.18,a),E=p(r+2.18,b);
        const tri=(u,v)=>u+v>1?false:null;
        face(A,B,D,':.=',SOIL,10,tri);face(E,B,D,':.=',SOIL,10,tri);
        face(D,E,[D[0],2,D[2]],'=+#',STONE,10);
        line(D,E,'=:+',PAVER,14);
        if(i===2&&j>=4&&j<8)continue;
        for(let k=0;k<4+i*3;k++){
          const t=a+(b-a)*k/(4+i*3);
          for(let l=.3;l<2;l+=.48){
            const h=rng(.49,1.29);
            line(p(r+l,t),p(r+l,t,h),'/:Y',full?GOLD:LEAF,13);
            line(p(r+l,t,h),p(r+l+.23,t,h+.22),'**',GOLD,15);
          }
        }
      }
    }
    for(const s of sides){
      const x=center+s*1.59;
      pile(x,43.93,6.43,.34);
      job(center+s*.79,49.94,'Y*',GOLD,2.52,[[center+s*.79,4.36,46]]);
      plots.push(occupy(s<0?-22.88:-11.58,s<0?-14.42:-3.12,42.8,52.85,'terrace'));
    }
    street([-13,2.19,41.68],[-13,4.36,46],2.96,PAVER);
    block(-13,2,43.93,.51,2.34,1.42,STONE,LAKE);
    roof(-13,6.42,43.93,4.01,2.7,1.75);
    for(const x of [8.44,14.18,20]){
      bed(x-1.91,x+1.91,43.4,50.7,2.45,full?GOLD:LEAF);
      if(!full)continue;
      for(const z of [43.53,46.94,50.48])bay(x,2,z,3.82,3.85,false,STONE);
      roof(x,5.84,47,4.16,7.53,2.43);
      for(let j=0;j<3;j++)block(x-1+j,2.45,50.52,.88,1.16+j%2*.5,.92,BARK,GOLD);
    }
    for(const x of [11.28,17.1])job(x,49.94,'[]',GOLD);
  }
  if(id===4){
    for(const [x,s] of [[-21,-1],[-12.6,1],[7.42,-1],[15.81,1]]){
      const a=x+2.71;
      for(let j=0;j<3;j++){
        const z=43.9+2.96*j,h=full?1.67+j*1.15:.53;
        block(a,2,z,5.66,h,2.81,SLATE,STONE);
        if(full)arcade(a,2+h-1.62,z+1.44,3,1.78,1.5,true);
        slab(a,2+h,z-.84,.93);
        crop(x+.19,2+h,z-.3,5.21,1.46,full?ICE:LEAF,.82);
        plots.push(occupy(x-.13,x+5.54,z-1.41,z+1.45,'crypt'));
      }
      const dx=a+s*3.65;
      job(dx,50.54,'i+',ICE,full?6.03:2.55);
      if(full)for(let k=0;k<3;k++)block(dx-.52*s,2,44+k*3,.32,1+k,.61,STONE);
    }
  }
  if(id===3)splitRows();
  // ART-008 can replace just this paired bed. Local indices repeat across the gap.
  function splitRows(){
    for(const origin of [-20,8]){
      for(let i=0;i<(full?4:1);i++){
        const x=origin+i*3.32;
        for(let j=0;j<22;j++){
          const z=43+j*.37,dx=[0,0,0,.51,1.04,.52,.52][floor(j/3)%7];
          for(let k=0;k<3;k++){
            const a=x+dx+k*.47,h=.63+((k*3+j*5)%9)*.12;
            block(a,2,z,.49,.33,.41,BARK,SOIL);
            line([a,2.33,z],[a,2.33+h,z],'|:Y',j===9?accent:GOLD,13);
            line([a,2.33+h,z],[a+.2,2.6+h,z],'Y*',j===9?accent:PAVER,15);
          }
        }
      }
      if(!full)bed(origin+3.62,origin+12.22,43,50.52);
      plots.push(occupy(origin-.27,origin+12.24,42.8,51.03));
      for(const x of [origin-1.15,origin+13.11])job(x,49.74,'Y:',GOLD);
    }
  }
  if(id===8){
    bed(-17.48,-12.39,43,51,2.21,TURF);
    const a=-10.38,b=-4.15;
    for(const x of [a,b])rail([x,2,43],[x,2,51],1.39,BARK);
    for(const z of [43,51])rail([a,2,z],[b,2,z],1.12,BARK);
    occupy(a,b,43,51,'paddock');
    for(let j=0;j<(full?3:1);j++){
      const x=-7.65,z=44.37+2.49*j;
      for(const s of sides)for(const t of sides)block(x+s*.87,2,z+t*.42,.23,1.31,.24,BARK);
      block(x,3,z,2.61,1.14,1.21,SOIL,BARK);
      block(x+1.26,3.55,z,.65,1.43,.74,SOIL);
      block(x+1.58,4.53,z,1.07,.6,.81,SOIL,PAVER);
      for(const s of sides){
        line([x+1.15,5,z+s*.25],[x+1,5.82,z+s*.31],'!i',BARK,15);
        block(x,3.24,z+s*.69,1.3,1.17,.54,FLAG,GOLD);
      }
    }
    for(const x of [-18.29,-11.33])job(x,49,'YY',TURF);
    for(const x of [8.4,14.18,20.1]){
      bed(x-1.69,x+1.69,47.73,50.84,2.24,LEAF);
      if(full){
        for(const z of [43.49,46.52])rack(x,z,3.45,6.39,z<45?FLAG:GOLD);
        occupy(x-1.74,x+1.74,43.21,46.81,'dryer');
      }
    }
    for(const x of [11.36,17.28])job(x,50,'%%',FLAG);
    if(full){
      pile(6,39.65,7.94,.39);
      line([3.68,7.32,39.65],[8.32,7.72,39.65],'=+#',GOLD,15);
      for(const x of [4,8]){
        for(const s of sides)line([x,7.48,39.65],[x+s*.68,5.1,39.65],'/|',PAVER,15);
        block(x,4.82,39.65,1.45,.32,1.33,SOIL,GOLD);
      }
    }
  }


  if(id===6){
    const fruit=(...p)=>capsule({face,line,chain,accent},...p);
    const a=full?-20.66:-12.93,b=-6.17;
    if(!full){
      bed(-20.87,-16.46,43.32,50.77);
      block(-14.65,2,47,2.77,.16,8.48,INK,ASH);
      for(let j=0;j<20;j++)line([-15.85,2.18,43+j*.4],[-13.43,2.18,43.4+j*.4],'/x:',INK,13);
    }
    const corners=[[a,43],[b,43],[b,51],[a,51],[a,43]];
    for(let i=1;i<corners.length;i++){
      const [x,z]=corners[i-1],[u,v]=corners[i];
      farm.barriers.push([corners[i-1],corners[i]]);
      block((x+u)/2,2,(z+v)/2,abs(x-u)+.28,full?.91:2.55,abs(z-v)+.28,BARK,STONE);
      line([x,4.52,z],[u,4.52,v],'X:=',full?BARK:PAVER,14);
      pile(x,z,4.9,.45);
    }
    plots.push(occupy(a-.14,b+.14,42.86,51.14,'nursery'));
    block((a+b)/2,2,47,b-a-.3,.5,7.68,SLATE,ASH);
    for(let i=0;i<(full?4:2);i++)for(let j=0;j<2;j++){
      const x=a+1.69+i*3.44,z=44.96+j*3.95;
      fruit(x,2.45,z,full?rng(1.13,1.58):.89,full?rng(4.23,7.8):2.78);
    }
    for(const x of [a-.66,a+.66])for(let i=0;i<3;i++)block(x,2.24,44.82+i*.83,.83,1.41,.74,SOIL,PAVER);
    job(-21.75,48,'Y%',full?accent:GOLD);
    job(-5.09,49,'@o',accent);
    for(const x of [8.56,14.14,20]){
      plots.push(occupy(x-1.84,x+1.84,43.2,50.86,'drying'));
      for(const z of [44,47.12,50.4]){
        if(full&&x===14.14){
          block(x,2,z,3.54,1.87,2.66,SLATE,STONE);
          fruit(x,3.83,z,1.26,4.55);
          chain([[x,7.82,z],[x+.26,9,z],[x+2.25,8.58,z],[x+5.88,5.55,z]],'o+|',GOLD,14);
        }else if(full||z===44)rack(x,z,3.47,5.63,full?accent:BARK);
        else block(x,2,z,3.1,.77,2.22,SOIL,PAVER);
      }
    }
    for(const x of [11.36,17.1])job(x,49.94,'[o',full?accent:PAVER);
  }
  return farm;
}

// One seed case in three scales. Each triangular patch owns its depth, even
// in the shadow of a rib. The outer stone cage has intentionally open bays.
function capsule({face,line,chain,accent},x,y,z,r,h,cage=false){
  const n=cage?10:r>2?16:9,steps=r>2?18:9;
  const point=(k,t,raise=1)=>{
    const a=TAU*k/n+.23*t;
    const w=r*raise*(.13+.92*Math.pow(max(0,sin(Math.PI*t)),.61))*(1+.084*cos(3*a+5*t));
    return [x+w*cos(a)+r*.26*t*t,y+h*t,z+w*sin(a)+r*.1*sin(t*4)];
  };
  for(let k=0;k<n;k++){
    const hot=k===1||k===2;
    const rib=[];
    for(let i=0;i<steps;i++){
      const t=i/steps,u=(i+1)/steps;
      const A=point(k,t),B=point(k+1,t),D=point(k,u),E=point(k+1,u);
      if(!cage||t<.12||t>.89){
        const shade=9+4*sin(TAU*k/n)+2*t;
        const skin=(u,v,a,b)=>u+v>1.00001?false:
          ['(i/|:)'[abs(a+2*b)%6],cage?SLATE:hot?SOIL:ASH,shade-2*u];
        face(A,B,D,'/',ASH,9,skin);face(E,D,B,'/',ASH,9,skin);
      }
      if(cage){
        const a=point(k+.18,t),b=point(k+.18,u);
        face(A,a,D,'##+',STONE,13);face(b,D,a,'=+|',PAVER,13);
        if(i%4===0)line(A,B,'-:+',STONE,11);
      }
      const seam=k===2&&!cage&&t>.13&&t<.89;
      rib.push(point(k+(seam?.14*sin(i*1.7):0),t,1.035));
      if(seam)line(rib.at(-1),point(k+.24,u,1.04),'%x',accent,15);
    }
    rib.push(point(k,1));
    chain(rib,'|i/+',cage?PAVER:hot?GOLD:STONE,15);
    line(point(k,.94),point(k,1,3),'vY',cage?STONE:SOIL,14);
    line(point(k,1,3),point(k+1,1,3),'i=',PAVER,14);
  }
}

function symbiosis({face,line,chain,accent,block,light}){
  const pod=(...args)=>capsule({face,line,chain,accent},...args);
  const sides=[-1,1];
  block(-7,2,-9,6.1,3.95,7.32,SLATE,PAVER);
  pod(-7.45,5.8,-8.56,4.89,17.64);
  pod(-7.53,5.55,-8.66,5.88,20.33,true);
  for(const s of sides){
    const x=-7+s*5.36,h=s===1?11:14;
    for(const j of [0,.5,.92]){
      chain([[x+s*1.66,h,-7+j],[x+s*1.66,h+4.4+j,-7+j],
        [-7+s*4.76,19+j,-6.27],[-6+s*2.18,24+j,-7.12]],'|=o',j?STONE:GOLD,15);
    }
    for(const z of [4,11]){
      for(let j=0;j<3;j++)pod(8*s-2+j*2.02,2,z,.94,3.76+j*.94);
    }
    pod(s*4.86,6.13,27.78,1.35,5.67);
    light(s*4.86,8.32,29,accent);
    block(s*2.08,2,17.11,1.52,.83,2.73,BARK,SOIL);
    pod(s*2.08,2.8,17.1,.74,2.16);
  }
  light(-6,16,-3.3,accent);
  for(let j=0;j<5;j++){
    const z=-19+j*2.62;
    pod(14.55,2.75,z,1.19,3.85+j%3*1.63);
    pod(18,2.28,z,.83,2.25+j%2);
  }
  for(const [id,count] of [['baker',1],['mill',3]]){
    const {x,z}=map.buildings[id];
    for(let j=0;j<count;j++){
      const a=x-1.36+j*1.55,d=z+3.18;
      pod(a,2,d,count===1?.49:.9,4.62+j%2*1.72);
      for(const s of sides)chain([[a,2,d],[a+s*.94,4,d+.38],[a+s*.73,5.43,d+.27],[a,6.53,d]],'|:!',BARK,15);
    }
  }
}

