{
  time=4;weather=0;fit();
  for(const day of [false,true]){
    setLight(day);draw();save('base-'+Number(day),view);
    zoomAt(1.7,.26,.61);draw();fit();draw();save('back-'+Number(day),view);
  }
  for(let id=1;id<=8;id++){switchLaw(id,30);draw();save(id+"-30",view)}
}
