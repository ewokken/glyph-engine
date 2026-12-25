<!DOCTYPE html>
<html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>ART–002 · Цифровая гравюра</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;background:#0e1014;color:#ece3d4;font:16px/1.53 system-ui,sans-serif;max-width:1700px;padding:24px clamp(14px,3vw,54px) 60px}header,.row,.controls,.group{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px}header{font:13px monospace;letter-spacing:1.9px;color:#dab87a;border-bottom:1px solid #49433b;padding-bottom:19px}h1,h2,h3{font:normal clamp(30px,3vw,52px)/1.12 Georgia,serif;margin:26px 0 15px;letter-spacing:-.7px}h2{font-size:32px}h3{font-size:24px;margin-top:8px}p{color:#c1bdb7;margin:.4em 0 1em;max-width:85ch}b{color:#f3e8d2}.controls{margin:18px 0 12px}.group{justify-content:flex-start;gap:5px}button,select{font:inherit;font-weight:500;font-size:14px;color:#d4d0ca;background:#1a1c21;border:1px solid #393a41;border-radius:4px;padding:10px 15px;cursor:pointer}button:hover,select:hover{border-color:#e4c384;color:white}button[aria-pressed=true],button.gold{background:#e5c992;color:#171617;border-color:#e5c992}
#stage{position:relative;overflow:hidden;background:#080a10;margin:0;--pos:50%;aspect-ratio:5/3;max-height:78vh;max-width:130vh;margin:auto}#stage img{position:absolute;width:100%;height:100%;object-fit:contain;inset:0}#l{clip-path:inset(0 calc(100% - var(--pos)) 0 0)}
#cut{position:absolute;inset:0 auto 0 var(--pos);width:1px;background:#ffe4ae;pointer-events:none}#cut:after{content:"↔";position:absolute;top:50%;transform:translate(-50%,-50%);background:#ffe5af;color:#16140f;width:38px;line-height:38px;text-align:center;border-radius:50%;font-size:23px}
#drag{opacity:0;position:absolute;inset:0;width:100%;height:100%;margin:0;cursor:ew-resize;touch-action:pan-y}#stage:focus-within{outline:2px solid #ffe4ae}
#stage label{position:absolute;top:12px;left:12px;font:14px monospace;padding:7px 12px;background:#08090cdc;color:#eee4d0;border:1px solid #685f4a;border-radius:3px;pointer-events:none}#stage label:last-child{left:auto;right:12px}
small,.small{color:#aba9a4;font-size:13px}#legend{margin-top:11px;gap:4px}.twins{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}section{border-top:1px solid #45423c;margin-top:34px;padding-top:5px}.twins img{display:block;width:100%;max-height:480px;object-fit:contain;background:#080a10}.id{font:bold 14px monospace;color:#e3aa89;letter-spacing:.9px;margin:17px 0 12px}.id.b{color:#92d2c6}.caption{font-size:14px}table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}th,td{text-align:right;border-bottom:1px solid #3a3835;padding:11px 6px}th:first-child,td:first-child{text-align:left}th{color:#ddbe87;font-weight:500}dialog{border:none;background:#0e1014;color:white;padding:0;max-width:none;max-height:none;width:100vw;height:100dvh}dialog .row{padding:7px 16px;flex-wrap:nowrap;height:54px}iframe{display:block;width:100%;height:calc(100% - 54px);border:0}dialog b{font-size:14px}body:has(dialog[open]){overflow:hidden}#play div{margin-bottom:14px}
@media(max-width:760px){.twins{gap:9px}.text{grid-template-columns:1fr}#stage label{font-size:11px;top:4px;padding:4px}button,select{padding:8px;font-size:13px}body{font-size:14px}.id{font-size:11px}th,td{font-size:12px}dialog small{display:none}}
</style>
<header><span>GLYPH ENGINE　 /　 ART–002</span><span>ПЕЧАТНЫЕ ЛИСТЫ　 ·　 7320</span></header>
<div class="row"><h1>Цифровая гравюра</h1><div class="group"><button data-live="glyph-engine">0.4.1</button><button data-live="A">Запустить A</button><button data-live="B">Запустить B</button><button data-live="D" class="gold">Запустить ART-002</button></div></div>
<p>Сравни конёк, кладку и окна. На общем плане хорошо виден силуэт замка. На улице мельника заметь, как меняется назначение дома, когда с крыши исчезают золотые навершия и появляется подъёмник.</p>
<div class="controls">
<div class="group" id="viewset"><button data-view="">Общий план</button><button data-view="Keep">Замок</button><button data-view="Street">Улица мельника</button></div>
<div class="group" id="lightset"><button data-light="night">Ночь</button><button data-light="day">День</button></div>
<div class="group"><select id="left" aria-label="Слева"><option value="B">B · Литургия</option><option value="D">ART-002 · Гравюра</option><option value="A">A · Зарубки</option><option value="glyph-engine">0.4.1 · Стабильная</option></select><span> / </span><select id="right" aria-label="Справа"><option value="B">B · Литургия</option><option value="D" selected>ART-002 · Гравюра</option><option value="A">A · Зарубки</option><option value="glyph-engine">0.4.1 · Стабильная</option></select></div></div><figure id="stage"><img id="r" alt="Правая версия"><img id="l" alt="Левая версия"><span id="cut"></span><input id="drag" type="range" min="0" max="100" step=".1" value="50" aria-label="Доля левой версии"><label id="tagl"></label><label id="tagr"></label></figure>
<div class="row" id="legend"><small id="conditions"></small><div class="group"><button data-pos="100">Слева</button><button data-pos="50">Сравнить</button><button data-pos="0">Справа</button></div><small>Потяни разделитель или выбери его и нажми стрелку.</small></div>
<section><h2>Одно ремесло, разные традиции</h2>
<p>По одному seed квартала меняются достаток, высота и отделка шести домов. Верхние балки и подвесной груз выдают дом мельника в обоих вариантах.</p>
<div class="twins"><article><div class="id">714　 /　 Ступенчатые фронтоны</div><img id="q1" alt="Улица с тяжёлыми фронтонами"></article><article><div class="id b">2076　 /　 Светлые вставки</div><img id="q2" alt="Улица с высокими кровлями"></article></div></section>
<section><h2>Материал крупным планом</h2><p>Слева исходный дом мельника. Справа тот же дом с выбранным воздействием. Для раздельной настройки выбери «Три части» и посмотри на крышу, кладку и окна.</p>
<div class="controls"><div id="choices" class="group"></div></div><div class="twins"><img id="plain" alt="Исходный дом"><img id="sample" alt="Результат"></div>
<p id="info"></p>
<label>Стадия заражения　<input id="stageSlider" type="range" min="0" max="4" value="2"> <b id="percent"></b></label>
</section>
<section><h2>Проверка в движении</h2><p>Нажми «Запустить ART-002» и выбери дом. В мастерской нажми «Крыша», затем «Заражение». Кнопка «Применить дом целиком» отправит семь частей на карту. Для отдельной генерации кварталов открой самостоятельный файл ART-002.html.</p>
<p class="small">Кадры Canvas получены из кода четырёх сборок с одинаковыми камерой, временем и погодой. Для этого альбома они сжаты в WebP. Интерактивные версии запускаются в отдельной рамке и начинают отсчёт заново. При закрытии рамки правки теряются.</p></section>
<dialog id="modal"><div class="row"><b id="which"></b><small>Локальный опыт · изменения действуют до закрытия</small><button id="exit">Вернуться к сравнению</button></div><iframe title="Экспериментальная сборка"></iframe></dialog>
<script id="assets" type="application/json">__ARCHIVE_IMAGES__</script>
<script>
const assets=JSON.parse(document.getElementById('assets').textContent);
const $=id=>document.getElementById(id);
let view='',light='night';
function set(k,v){for(const node of document.querySelectorAll('[data-'+k+']'))node.setAttribute('aria-pressed',String(node.dataset[k]===v))}
function image(id,key){$(id).src='data:image/webp;base64,'+assets[key]}
function position(){
 const p=+$('drag').value;$('stage').style.setProperty('--pos',p+'%');
 $('tagl').hidden=p<22;$('tagr').hidden=p>78;$('cut').hidden=p===0||p===100;
}
function compare(){
 const a=$('left'),b=$('right');
 
 image('l',a.value+'-'+light+view);image('r',b.value+'-'+light+view);
 $('tagl').textContent=a.selectedOptions[0].textContent;$('tagr').textContent=b.selectedOptions[0].textContent;
 set('view',view);set('light',light);position();
 $('conditions').textContent='1600 × 960   ·   '+({Street:'360',Keep:'205','':'100'})[view]+'%   ·   Ясно   ·   4 с';
}
const labels={'glyph-engine':'0.4.1 · Стабильная',A:'A · Зарубки',B:'B · Литургия',D:'ART-002 · Цифровая гравюра'};
$('left').onchange=$('right').onchange=compare;$('drag').oninput=position;
image('q1','D-street714');image('q2','D-street2076');image('plain','D-Intact');
function show(name,title){
  image('sample','D-'+name);$('info').textContent=title;
  set('sample',name);
}
for(const [key,text] of Object.entries({wealth:'Достаток',erosion:'Зарубки',worship:'Литургия',mixed:'Литургия + лес',guild:'Торг + литургия + бездна',layers:'Три части',Weathered:'Патина',Abandoned:'Покинут',Decaying:'Ветшание',Consecrated:'Освящение',Overgrown:'Заросли',Corrupted:'Заражение',Dissolving:'Распад',Eclipse:'Затмение'})){
 const b=document.createElement('button');b.textContent=text;b.dataset.sample=key;
 b.onclick=()=>show(key,key==='layers'?'Заросшая крыша, состаренная кладка и освящённые окна.':text+'  ·  '+key);
 $('choices').append(b);
}
$('stageSlider').oninput=()=>{
 const n=25*Number($('stageSlider').value);
 $('percent').textContent=n+'%';show('progress'+n,'Заражение · стадия '+n+'% · seed 37 · 2,2 с');
};
$('percent').textContent='50%';
const modal=$('modal'),frame=document.querySelector('iframe');
for(const button of document.querySelectorAll('[data-view],[data-light],[data-pos],[data-live]')){
 button.onclick=()=>{
  const d=button.dataset;
  if('live'in d){
   $('which').textContent=labels[d.live];modal.showModal();
   frame.srcdoc=new TextDecoder().decode(Uint8Array.from(atob(assets['live'+d.live]),v=>v.charCodeAt(0)));return;
  }
  if('view'in d)view=d.view;if(d.light)light=d.light;if(d.pos)$('drag').value=d.pos;compare();
 };
}
$('exit').onclick=()=>modal.close();
modal.onclose=()=>{frame.removeAttribute('srcdoc')};
compare();show('layers','Заросшая крыша, состаренная кладка и освящённые окна.');
</script></html>