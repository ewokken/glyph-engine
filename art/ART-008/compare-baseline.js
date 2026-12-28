// From art run with Node 24, then compare the two outputs byte for byte.
// for group in 1 2; do node --expose-gc plates.cjs L ART-008/compare-baseline.js "$group"; done
// for group in 1 2; do node --expose-gc plates.cjs M ART-008/compare-baseline.js "$group"; done
{
  const {createHash}=process.getBuiltinModule('node:crypto');
  if(SCENE_SEED!==7320||view.width!==1280||view.height!==720)throw Error('wrong control canvas');
  playing=false;weather=0;time=4;fit();
  function frame(id,n,light,stage){
    setLight(light);
    draw();
    const rgba=screenCtx.getImageData(0,0,view.width,view.height).data;
    console.log(id,n,light?'day':'night',stage,createHash('sha256').update(rgba).digest('hex'));
  }
  for(const light of [true,false])frame(0,0,light,'start');
  // Run the two projects from a cold start with exactly the same drawing sequence.
  if(typeof abyssFace!=='undefined')abyssFace='K';
  // The headless raster backend retains native memory. Split long runs when needed.
  const order=[3,7,1,6,2,4,8,5],group=process.argv[4];
  for(const id of group==='1'?order.slice(0,7):group==='2'?order.slice(7):order){
    for(const n of [30,65,100]){
      globalThis.gc?.();
      chooseLaw(id,n);
      if(worldMode!==id||era!==n)throw Error('wrong stage '+id+'/'+n);
      if(id===3&&typeof abyssFace!=='undefined'&&abyssFace!=='K')throw Error('lost ART-007');
      frame(id,n,true,'still');
      frame(id,n,false,'still');
      $('ignite').click();
      $('phase').value=307;
      $('phase').oninput();
      frame(id,n,false,'lamp');
      $('stopSignal').click();
    }
  }
  chooseLaw(0,0);
  for(const light of [true,false])frame(0,0,light,'back');
}
