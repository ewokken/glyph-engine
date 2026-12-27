{
  time=4;weather=0;fit();setLight(true);
  view.width=1920;view.height=1080;
  for(let id=1;id<=8;id++){
    switchLaw(id,100);draw();
    save('city-'+id,view);
    console.log(id,choices.map(h=>h.runs.reduce((a,r)=>a+r[2],0)).join(' '));
  }
}
