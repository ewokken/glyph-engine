// Append after the application scripts in a temporary QA copy only.
(async()=>{
 const report=document.createElement('pre');
 report.style.cssText='position:fixed;right:4px;top:50px;z-index:500;background:#10171e;color:white;font:14px monospace;padding:12px;max-width:48vw;white-space:pre-wrap';
 document.body.append(report);
 const say=m=>report.textContent+=m+'\n';
 const check=(v,m)=>{if(!v)throw Error(m)};
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const click=id=>$(id).click();
 const paint=()=>{draw();return view.toDataURL()};
 const tick=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 try{
   playing=false;await tick();time=4;fit();setLight(true);draw();
   say('Карта '+seed+' · квартал '+($('districtName').textContent||'основной'));
   const stamp=()=>[time,weather,zoom,panX,panY,daylight,selected.id];
   const delays=[];
   const start=stamp(),original=paint();
   for(const id of [1,4,6,8,2,3,5,7]){
     click('law'+id);
     for(const n of [30,65,100]){
       const before=performance.now();click('era'+n);delays.push(performance.now()-before);check(worldMode===id&&era===n&&same(stamp(),start),'камера или стадия');
       check(n<65?!actors.work:actors.work?.jobs.length===4,'смена работников');
       check(choices.length===6&&choices.every(s=>s.runs.length),'скрыт дом');
       await tick();
     }
     setLight(false);click('atBridge');click('ignite');
     check(playing&&ignition===time,'запуск');
     $('phase').value=356;$('phase').oninput();check(!playing&&signalPhase(time)>.61,'пауза');
     click('ignite');check(playing&&signalPhase(time)===0,'повтор');
     click('pause');click('stopSignal');click('era0');fit();setLight(true);
     check(original===paint(),'пиксели '+id);say(laws[id].name+' ✓ 30·65·100 · мост · 0 = база');
   }
   say('Выбор стадии, мс · медиана '+Math.round(delays.sort((a,b)=>a-b)[12])+' · макс '+Math.round(delays.at(-1)));
   click('law2');click('open');
   const machinery=JSON.stringify(scene.mills),relief=plateFor(2);
   const m=map.buildings.mill,base=structuredClone(partsState.House_01),baker=slotAsset(choices.find(s=>s.id==='baker'));
   function apply(){
     [...$('parts').children].find(c=>c.textContent==='Крыша').click();
     localSet.value='linear';localSet.dispatchEvent(new Event('change'));click('apply');
     check(m.asset?.partsState.House_01.roof.characterSet==='linear','крыша');
   }
   apply();click('undo');check(!m.asset,'отмена');apply();
   check(JSON.stringify(scene.mills)===machinery&&relief===plateFor(2),'мельница');
   const copy=structuredClone(m.asset);
   for(const k in base)if(k!=='roof')check(same(base[k],copy.partsState.House_01[k]),k);
   check(!copy.settings.art.world&&slotAsset(choices.find(s=>s.id==='baker'))===baker,'сосед');
   const save=downloadFile;let file;
   try{downloadFile=(blob,name)=>{file=new File([blob],name)};click('writeJSON')}finally{downloadFile=save}
   const lock=stamp();click('law6');check(same(stamp(),lock),'позиция');click('era0');
   check(same(copy,m.asset)&&selected.baseY===2,'возврат');
   click('restore');
   const dt=new DataTransfer();dt.items.add(file);$('recipeFile').files=dt.files;await $('recipeFile').onchange();
   click('apply');check(same(m.asset.partsState,copy.partsState),'загрузка');
   say('Мельник ✓ крыша · отмена · повтор · стена · сосед · JSON');
   for(const s of choices){
     target.value=s.id;target.onchange();click('apply');
     check(selected===s&&Object.keys(map.buildings[s.id].asset.partsState.House_01).length===7,s.id);
     click('undo');
   }
   click('close');click('law2');click('era65');click('law3');check(era===65,'сравнение');click('compareLaw');click('compareLaw');check(worldMode===3&&era===65,'вернуть');
   say('6 × 7 ✓ · 65% ✓ · PASS');
 }catch(e){say('FAIL '+e.message+' '+e.stack)}
})();
