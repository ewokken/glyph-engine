// Instrumented build only. Drive the same world draw and actor update on rAF.
(async function(){
  const modern=typeof laws!=='undefined';
  const log=document.createElement('pre');
  log.style.cssText='position:fixed;left:8px;top:8px;z-index:90;padding:12px;background:#102234;color:#fff;font:14px monospace';
  document.body.append(log);
  const say=s=>log.textContent+=s+'\n';
  try{
    playing=false;dirty=false;busy=true;
    const frame=()=>new Promise(requestAnimationFrame);
    await frame();await frame();
    view.width=1280;view.height=720;
    const ms=n=>n.toFixed(1),med=a=>a.slice().sort((x,y)=>x-y)[floor(a.length/2)];
    const fence=()=>screenCtx.getImageData(0,0,1,1);
    const check=(v,name)=>{if(!v)throw Error(name)};
    const pix=()=>screenCtx.getImageData(0,0,view.width,view.height).data;
    const match=(a,b)=>a.every((v,i)=>v===b[i]);
    fit();draw();const base=pix();
    say((modern?'ART-003':'ART-002')+' · 1280 × 720 · JS med / p95 · rAF fps');
    if(modern){
      const lat=[],lights=scene.lights.length;
      for(let cycle=0;cycle<2;cycle++){
        const passes=[];
        for(let i=1;i<=9;i++){
          await frame();
          const t=performance.now();
          switchLaw(i%9);draw();fence();passes.push(round(performance.now()-t));
          check(choices.every(h=>slotAsset(h).settings.form===h.form),'house form');
          check(scene.lights.length===lights,'lights');
        }
        lat.push(passes);
        say('switch '+cycle+' · '+passes.join(' '));
      }
      check(match(base,pix()),'fixed pixel rollback');
      say('2 × 9 OK · base pixels OK');
      switchLaw(5);
      const h=map.buildings.mill,other=map.buildings.baker.asset;
      busy=false;
      loadDraft('mill');partsState.House_01.roof.characterSet='linear';changeHouse('apply');
      check(h.asset.partsState.House_01.roof.characterSet==='linear'&&!h.asset.settings.art.world,'roof');
      changeHouse('undo');check(!h.asset&&map.buildings.baker.asset===other,'undo');
      $('ignite').click();$('pause').click();check(!playing,'pause');
      time+=2;chooseLaw(7);check(ignition===time&&!playing,'replay');
      $('stopSignal').click();chooseLaw(0);busy=true;
      check(ignition===null,'reset');say('mill / pause / replay OK');
    }
    function houses(enabled){
      for(const [i,slot] of choices.entries()){
        const b=map.buildings[slot.id];
        if(!enabled){b.asset=null;continue}
        loadDraft(slot.id);
        for(const m of Object.values(partsState.House_01))setCondition(m,'Corrupted',0);
        motion.time=.4;followEffects();
        b.asset=snapshotHouse(time);b.asset.phase=i/6;
      }
    }
    for(const theme of modern?[0,4]:[0]){
      if(modern)switchLaw(theme);
      for(const name of ['idle','camera','event','six']){
        if(name==='event'&&!modern)continue;
        fit();if(modern)ignition=name==='event'?time:null;
        houses(name==='six');
        const costs=[];let start;
        for(let i=-6;i<36;i++){
          await frame();const t=performance.now();
          if(i===0)start=t;
          if(name==='camera'){zoom=1.6;panX=96*sin(i*.057);panY=34*cos(i*.041)}
          time+=1/30;
          if(name==='event')ignition=time-5.6*max(0,i)/35;
          advance(map,actors,null,1/60,0,time-1/60);advance(map,actors,null,1/60,0,time);
          draw();
          if(i>=0)costs.push(performance.now()-t);
        }
        await frame();
        say(theme+' '+name+' · '+ms(med(costs))+' / '+ms(costs.sort((x,y)=>x-y)[34])+' · '+ms(36000/(performance.now()-start)));
      }
      houses(false);
    }
    say('DONE');
  }catch(e){say('FAIL '+e.message+' '+e.stack.slice(0,260))}
})();
