const samples=60;
function step(i,mode){
  time+=1/30;
  if(mode==='camera'){zoom=1.6;panX=96*sin(i*.057);panY=34*cos(i*.041)}
  if(mode==='switch')setLight(i%2);
  advance(map,actors,null,1/60,0,time-1/60);
  advance(map,actors,null,1/60,0,time);
  draw();
  if(mode==='both'){motion.time+=1/30;render();context.getImageData(0,0,1,1)}
  screenCtx.getImageData(0,0,1,1);
}
function measure(mode){
  const times=[];
  for(let i=0;i<samples+18;i++){
    const t=performance.now();step(i,mode);const dt=performance.now()-t;
    if(i>=18)times.push(dt);
  }
  times.sort((a,b)=>a-b);
  console.log(mode,JSON.stringify({median: +((times[29]+times[30])/2).toFixed(2),p95:+times[56].toFixed(2),mean:+(times.reduce((a,b)=>a+b)/samples).toFixed(2),slow:times.filter(x=>x>1000/30).length}));
}
function scenario(count,roof,statics=false){
  for(const [i,slot] of choices.entries()){
    const b=map.buildings[slot.id];
    b.asset=null;
    if(count===1&&slot.id!=='mill'||count===0)continue;
    loadDraft(slot.id);
    for(const [key,m] of Object.entries(partsState.House_01)){
      if(!roof||key==='roof'){
        setCondition(m,statics?['Weathered','Abandoned','Overgrown'][i%3]:'Corrupted',0);
        if(statics){m.playing=false;m.offset=i/3}
      }
    }
    motion.time=.4;followEffects();
    b.asset=snapshotHouse(time);
  }
}
for(let j=0;j<96;j++)step(j);
measure('clear');
scenario(1,true);measure('roof');
scenario(1,false);measure('house');
scenario(6,false);measure('six');
scenario(6,false,true);measure('static');
scenario(0);measure('camera');
zoom=1;panX=panY=0;
const startDay=performance.now();step(1,'switch');console.log('firstDay',Math.round(performance.now()-startDay));
measure('switch');setLight(0);
scenario(1,false);studio.hidden=false;focusHouse();measure('both');
