(async()=>{
 const log=document.createElement('pre');
 log.style.cssText='position:fixed;left:8px;top:8px;z-index:90;padding:12px;background:#102234;color:#fff;font:14px monospace';
 document.body.append(log);
 const frame=()=>new Promise(requestAnimationFrame);
 playing=false;dirty=false;busy=true;await frame();await frame();
 const output=canvasFor(1280,720).getContext('2d',{alpha:false});
 for(const id of [0,4,8]){
   fit();switchLaw(id);renderWorld(output,time);
   const costs=[];let start;
   for(let i=-6;i<36;i++){
     await frame();const t=performance.now();if(i===0)start=t;
     zoom=1.6;panX=96*sin(i*.057);panY=34*cos(i*.041);
     time+=1/30;advance(map,actors,null,1/60,0,time-1/60);advance(map,actors,null,1/60,0,time);
     renderWorld(output,time);output.getImageData(0,0,1,1);
     if(i>=0)costs.push(performance.now()-t);
   }
   await frame();
   log.textContent+=id+' '+costs.sort((x,y)=>x-y)[18].toFixed(1)+' / '+costs[34].toFixed(1)+' fps '+(36000/(performance.now()-start)).toFixed(1)+'\n';
 }
 log.textContent+='DONE';
})();
