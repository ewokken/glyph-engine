{
 time=4;weather=0;fit();setLight(true);
 draw();
 for(const n of [65,100])for(const id of [1,2,3,4,5,6,7,8]){
   const start=performance.now();switchLaw(id,n);draw();
   const dt=round(performance.now()-start);
   save(id+'-'+n,view);
   const times=[];
   for(let i=0;i<8;i++){const t=performance.now();draw();times.push(round(performance.now()-t))}
   console.log(id,n,dt,times.sort((a,b)=>a-b)[4],...choices.map(h=>h.runs.reduce((a,r)=>a+r[2],0)));
 }
}
