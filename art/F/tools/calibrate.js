(async()=>{
 const log=document.createElement('pre');
 log.style.cssText='position:fixed;left:8px;top:8px;z-index:90;padding:12px;background:#102234;color:#fff;font:14px monospace';
 document.body.append(log);
 const frame=()=>new Promise(requestAnimationFrame);
 playing=false;dirty=false;busy=true;await frame();await frame();view.width=1280;view.height=720;
 for(const id of [-1,0,4,8]){
   fit();switchLaw(max(0,id));draw();
   const costs=[];let start;
   for(let i=-3;i<18;i++){
     await frame();const t=performance.now();if(i===0)start=t;
     if(id>=0){zoom=1.6;panX=96*sin(i*.057);panY=34*cos(i*.041);
       time+=1/30;advance(map,actors,null,1/60,0,time-1/60);advance(map,actors,null,1/60,0,time);draw()}
     if(i>=0)costs.push(performance.now()-t);
   }
   await frame();
   log.textContent+=id+' '+costs.sort((x,y)=>x-y)[9].toFixed(1)+' / '+costs[17].toFixed(1)+' fps '+(18000/(performance.now()-start)).toFixed(1)+'\n';
 }
 log.textContent+='DONE';
})();
