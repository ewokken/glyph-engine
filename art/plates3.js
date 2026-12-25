{
const capture=(name)=>{
 draw();save(name,view);
};
time=4;weather=0;
for(let i=0;i<9;i++){
 switchLaw(i);
 for(let d=0;d<2;d++){
   setLight(d);
   fit();ignition=null;capture(i+'-'+d+'-0');
   $('atBridge').click();ignition=time-3.42;capture(i+'-'+d+'-1');
   ignition=null;focusHouse();zoom=5.45;capture(i+'-'+d+'-2');
 }
 console.log('captured',i);
}
}
