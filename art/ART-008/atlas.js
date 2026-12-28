// Run from art with node plates.cjs M ART-008/atlas.js
{
  const fs=process.getBuiltinModule('node:fs');
  const focus={A:[4.1,21,5.9],B:[-3.7,30,27.7],C:[31,26,-8]};
  playing=false;weather=0;time=4;fit();
  function take(label,lit=false){
    ignition=lit?time-duration:null;
    draw();
    fs.writeFileSync('ART-008/frames/'+label+'.webp',view.toBuffer('image/webp',85));
  }
  for(const n of [100,30,65]){
    for(const key of ['A','B','C']){
      abyssFace=key;fit();switchLaw(3,n);
      for(const light of [1,0]){
        setLight(light);
        const prefix=key+(light?'d':'n');
        take(prefix+n);
        if(n===100){
          take(prefix+'lit',true);
          const [u,v]=worldPoint(...focus[key]);
          zoom=key==='B'?4:3.3;panX=u-C;panY=v-H/2;
          take(prefix+'near',true);
          fit();
        }
      }
      console.log(key,n);
    }
  }
}
