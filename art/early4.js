{
time=4;weather=0;fit();setLight(true);
for(let id=0;id<9;id++){
 switchLaw(id,30);ignition=null;draw();save('early'+id,view);
}
}
