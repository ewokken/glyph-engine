{
time=4;weather=0;
for(const i of [2,5,7,3]){
  fit();setLight(false);switchLaw(i,100);ignition=time-3.68;draw();save(i+'-lamp',view);
  $('atBridge').click();ignition=time-1.6;draw();save(i+'-bridge',view);
  setLight(true);ignition=null;selected=choices.find(h=>h.id==='mill');focusHouse();zoom=5.45;draw();save(i+'-house',view);
}
}
