{
const measure=(fn,n=12)=>{
  const frames=[];
  for(let i=0;i<n;i++){const t=performance.now();fn(i);frames.push(round(performance.now()-t))}
  return frames.sort((a,b)=>a-b)[floor(n/2)];
};
setLight(true);time=4;draw();
for(const id of [0,2,5,7,3]){
  fit();ignition=null;
  const enter=measure(()=>{switchLaw(id);draw()},1);
  const event=measure(j=>{ignition=time-5*j/12;draw()});
  ignition=null;zoom=1.52;
  const move=measure(j=>{panX=j*2;draw()});
  console.log({id,enter,event,move});
}
}
