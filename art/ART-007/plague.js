{
  time=4;weather=0;fit();setLight(true);
  view.width=1920;view.height=1080;
  for(const n of [30,65,100]){
    switchLaw(6,n);draw();save('plague'+n,view);
    console.log(n,choices.map(h=>h.runs.reduce((a,r)=>a+r[2],0)).join(' '));
  }
}
