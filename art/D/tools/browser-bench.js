// Isolated local page. The caller supplies the same engine and both canvases.
(async function benchmark(){
  busy=true;
  const report=document.createElement('pre');
  report.style.cssText='white-space:pre-wrap;position:fixed;left:15px;top:64px;z-index:20;background:#10141bf2;color:#f0d7b6;padding:20px;line-height:1.55;border:1px solid #735b41;max-width:90vw;max-height:82vh;overflow:auto';
  document.body.append(report);
  const next=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  let log='ART-002  /  '+view.width+' × '+view.height+'  /  '+devicePixelRatio+' DPR\n';
  log+='Мир                         FPS   p50 мс   p95 мс   >33 мс\n';
  function configure(count,roof,statics){
    for(const [i,slot] of choices.entries()){
      const h=map.buildings[slot.id];h.asset=null;
      if(!count||count===1&&slot.id!=='mill')continue;
      loadDraft(slot.id);
      for(const [part,m] of Object.entries(partsState.House_01)){
        if(roof&&part!=='roof')continue;
        setCondition(m,statics?['Weathered','Abandoned','Overgrown'][i%3]:'Corrupted',0);
        if(statics){m.playing=false;m.offset=i/3}
      }
      motion.time=.4;
      h.asset=snapshotHouse(time);
      setPlaying(false);
    }
  }
  async function measure(name,mode){
    report.textContent=log+'\nИдёт замер · '+name+'\nОставь вкладку активной до окончания.';
    const delays=[];
    let prev=await next();
    for(let i=0;i<110;i++){
      if(document.hidden)throw Error('Вкладка скрыта. Повтори тест в активной вкладке.');
      if(mode==='camera'){zoom=1.6;panX=96*sin(i*.057);panY=34*cos(i*.041)}
      if(mode==='light')setLight(i%2);
      time+=1/30;
      for(const d of [1/60,0])advance(map,actors,null,1/60,0,time-d);
      draw();
      if(mode==='both'){motion.time+=1/30;render()}
      const now=await next();
      if(i>=20)delays.push(now-prev);
      prev=now;
    }
    delays.sort((a,b)=>a-b);
    const fmt=n=>n.toFixed(1).padStart(8);
    log+=name.padEnd(24)+fmt(90000/delays.reduce((a,b)=>a+b,0))+fmt(delays[44])+fmt(delays[85])+String(delays.filter(d=>d>1000/30).length).padStart(8)+'/90\n';
  }
  try{
    document.querySelector('header').inert=true;
    document.querySelector('footer').inert=true;
    studio.inert=true;
    await measure('Обычная сцена');
    configure(1,true);await measure('Одна крыша');
    configure(1,false);await measure('Один дом');
    configure(6,false);await measure('Шесть домов');
    configure(6,false,true);await measure('Разная статика');
    configure(0);await measure('Камера','camera');
    zoom=1;panX=panY=0;
    await next();const start=performance.now();setLight(1);draw();screenCtx.getImageData(0,0,1,1);
    const cold=performance.now()-start;
    await measure('День и ночь','light');setLight(0);
    configure(1,false);studio.hidden=false;focusHouse();resize();
    await measure('Мастерская + мир','both');
    report.textContent=log+'\nПервый день с чтением пикселя · '+cold.toFixed(1)+' мс\nГотово. Для повтора обнови страницу. Интервалы requestAnimationFrame включают ожидание дисплея.';
  }catch(e){report.textContent=log+'\n'+e.message}
})();
