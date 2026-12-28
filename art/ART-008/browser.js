// Append to an isolated QA page, never to the shipping build.
window.addEventListener('DOMContentLoaded',async()=>{
  const report=document.createElement('pre');
  report.style.cssText='position:fixed;right:5px;top:52px;z-index:500;background:#10171e;color:white;font:14px monospace;padding:12px;max-width:49vw;white-space:pre-wrap';
  document.body.append(report);
  const say=m=>report.textContent+=m+'\n';
  const check=(v,m)=>{if(!v)throw Error(m)};
  const click=id=>$(id).click();
  const picture=()=>{draw();return view.toDataURL()};
  const tick=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const seek=n=>{
    $('phase').value=n;
    $('phase').oninput();
    check(!playing&&Math.abs(signalPhase(time)-n/560)<.001,'прокрутка '+n);
  };
  const stamp=()=>JSON.stringify([seed,time,weather,zoom,panX,panY,daylight,selected.id]);
  function face(key){
    const was=stamp(),stage=era;
    click('face'+key);
    check(worldMode===3&&abyssFace===key&&era===stage,'вариант '+key);
    check(was===stamp(),'камера или дом '+key);
  }
  try{
    playing=false;
    await tick();time=4;weather=0;fit();setLight(true);
    check(+seed===7320,'карта');
    say('Карта '+seed+' · '+($('districtName').textContent||'основной квартал'));
    const base=picture();
    click('law3');click('era100');
    const finals=new Set();
    for(const key of ['A','B','C']){
      face(key);
      const before=picture();
      finals.add(before);
      click('ignite');check(playing&&signalPhase(time)===0,'запуск');
      click('pause');check(!playing,'пауза');
      seek(290);
      const middle=picture();
      seek(560);
      const after=picture();
      check(after!==before&&middle!==after,'след '+key);
      await tick();check(picture()===after,'пауза в финале '+key);
      click('ignite');check(playing&&signalPhase(time)===0,'повтор');
      seek(290);check(middle===picture(),'перемотка '+key);
      click('stopSignal');check(picture()===before,'сброс '+key);
      say(key+' ✓ фонарь · пауза · след · повтор');
    }
    check(finals.size===3,'одинаковые финалы');
    face('A');check(finals.values().next().value===picture(),'A после B и C');
    setLight(false);click('atBridge');check(zoom>1,'мост');
    click('era65');face('K');face('T');face('B');
    check(!daylight&&era===65&&zoom>1,'ночь 65%');
    click('era30');face('C');click('era0');fit();setLight(true);
    check(base===picture(),'возврат в базу');
    say('A → B → C → A ✓ контроль · Прилив · мост · 0%');
    click('open');
    target.value='mill';target.onchange();
    const m=map.buildings.mill,baseParts=JSON.stringify(partsState.House_01);
    const machinery=JSON.stringify(scene.mills),neighbor=map.buildings.baker.asset;
    function apply(){
      [...$('parts').children].find(c=>c.textContent==='Крыша').click();
      localSet.value='linear';localSet.dispatchEvent(new Event('change'));
      click('apply');
      check(m.asset?.partsState.House_01.roof.characterSet==='linear','применение крыши');
    }
    apply();click('undo');check(!m.asset,'отмена');apply();
    const edited=JSON.stringify(m.asset),parts=JSON.parse(baseParts);
    for(const part in parts)if(part!=='roof')
      check(JSON.stringify(m.asset.partsState.House_01[part])===JSON.stringify(parts[part]),part);
    const lock=stamp();
    click('law6');click('era100');click('law3');
    for(const key of ['A','B','C']){
      face(key);check(JSON.stringify(m.asset)===edited,'рецепт '+key);
    }
    click('era0');
    check(stamp()===lock&&selected.id==='mill','фокус');
    check(edited===JSON.stringify(m.asset)&&!m.asset.settings.art.world,'авторский рецепт');
    check(machinery===JSON.stringify(scene.mills)&&neighbor===map.buildings.baker.asset,'мельница или сосед');
    click('undo');click('close');fit();
    await tick();check(picture()===base,'возврат после правки');
    say('Крыша ✓ Мор · Бездна · возврат · сосед · мельница · отмена');
    say('PASS');
  }catch(e){say('FAIL '+e.message+' '+e.stack)}
});
