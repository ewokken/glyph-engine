{
  time=4;weather=0;setLight(true);
  view.width=1440;view.height=850;
  for(const id of [7,5,2,1,3,4,8,6]){
    switchLaw(id,100);
    const stamp=plateFor(id),cam={w:1440,h:850,sx:2.54,sy:2.54/cell,ox:720-(C-44*U)*2.54,oy:435-(origin+36*V)*2.54/cell};
    // Remove all except the actual farm glyphs. No homes, walls or residents.
    for(const k of stamp.keys())if(!stamp.land.has(k))stamp.delete(k);
    scene.depth.set(scene.houses.groundDepth);
    for(const [k,c] of stamp)scene.depth[k]=c[0];
    const g=screenCtx;
    g.fillStyle='#10171c';g.fillRect(0,0,cam.w,cam.h);
    g.save();g.beginPath();
    for(const [x,z] of [[-24,34],[24,34],[24,58],[-24,58]]){
      const [u,v]=worldPoint(x,2,z);g.lineTo(cam.ox+cam.sx*u,cam.oy+cam.sy*v);
    }
    g.closePath();g.clip();terrain(g,cam,scene);g.restore();
    stamp.shade.clear();
    paintPlate(g,cam,scene);
    const pen=movingLayer(brush(g,cam,scene));
    sails(pen,scene,time,0);
    for(const a of actors.goats)goat(pen,a,time);
    for(const job of actors.work.jobs)townsfolk(pen,workPose(job,time));
    pen.flush();
    save('farm'+id,view);console.log(id,actors.work.jobs.length);
  }
}
