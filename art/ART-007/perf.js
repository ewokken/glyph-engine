{
  time=4;weather=0;fit();setLight(true);playing=true;
  const bench=label=>{
    const sample=[];
    for(let i=0;i<34;i++){
      time+=1/30;
      const t=performance.now();draw();
      if(i>=4)sample.push(performance.now()-t);
    }
    sample.sort((a,b)=>a-b);
    console.log(label,'draw ms median / p90',sample[15].toFixed(2),sample[26].toFixed(2));
  };
  bench('base');
  const start=performance.now();switchLaw(6,100);draw();
  console.log('first switch+draw ms',Math.round(performance.now()-start));
  bench('symbiosis');
  const stamp=plateFor(6);
  for(const s of choices){
    editHouse(s);
    const roof=partsState.House_01.roof;
    setCondition(roof,'Corrupted',motion.time);
    Object.assign(roof,{stage:78,intensity:85,loop:true});
    setPlaying(true);$('apply').click();closeStudio();
    if(!map.buildings[s.id].asset.motion.playing||stamp!==plateFor(6))throw Error(s.id);
  }
  bench('six roofs');
}
