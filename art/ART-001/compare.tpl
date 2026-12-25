<!DOCTYPE html>
<html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>ART–001 · Язык крепости</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;background:#0e1014;color:#ece3d4;font:16px/1.53 system-ui,sans-serif;max-width:1700px;padding:24px clamp(14px,3vw,54px) 60px}header,.row,.controls,.group{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px}header{font:13px monospace;letter-spacing:1.9px;color:#dab87a;border-bottom:1px solid #49433b;padding-bottom:19px}h1,h2,h3{font:normal clamp(30px,3vw,52px)/1.12 Georgia,serif;margin:26px 0 15px;letter-spacing:-.7px}h2{font-size:32px}h3{font-size:24px;margin-top:8px}p{color:#c1bdb7;margin:.4em 0 1em;max-width:85ch}b{color:#f3e8d2}.controls{margin:18px 0 12px}.group{justify-content:flex-start;gap:5px}button,select{font:inherit;font-weight:500;font-size:14px;color:#d4d0ca;background:#1a1c21;border:1px solid #393a41;border-radius:4px;padding:10px 15px;cursor:pointer}button:hover,select:hover{border-color:#e4c384;color:white}button[aria-pressed=true],button.gold{background:#e5c992;color:#171617;border-color:#e5c992}
#stage{position:relative;overflow:hidden;background:#080a10;margin:0;--pos:50%;aspect-ratio:5/3;max-height:78vh;max-width:130vh;margin:auto}#stage img{position:absolute;width:100%;height:100%;object-fit:contain;inset:0}#l{clip-path:inset(0 calc(100% - var(--pos)) 0 0)}
#cut{position:absolute;inset:0 auto 0 var(--pos);width:1px;background:#ffe4ae;pointer-events:none}#cut:after{content:"↔";position:absolute;top:50%;transform:translate(-50%,-50%);background:#ffe5af;color:#16140f;width:38px;line-height:38px;text-align:center;border-radius:50%;font-size:23px}
#drag{opacity:0;position:absolute;inset:0;width:100%;height:100%;margin:0;cursor:ew-resize;touch-action:pan-y}#stage:focus-within{outline:2px solid #ffe4ae}
#stage label{position:absolute;top:12px;left:12px;font:14px monospace;padding:7px 12px;background:#08090cdc;color:#eee4d0;border:1px solid #685f4a;border-radius:3px;pointer-events:none}#stage label:last-child{left:auto;right:12px}
small,.small{color:#aba9a4;font-size:13px}#legend{margin-top:11px;gap:4px}.twins{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}section{border-top:1px solid #45423c;margin-top:34px;padding-top:5px}.twins img{display:block;width:100%;max-height:480px;object-fit:contain;background:#080a10}.id{font:bold 14px monospace;color:#e3aa89;letter-spacing:.9px;margin:17px 0 12px}.id.b{color:#92d2c6}.caption{font-size:14px}table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}th,td{text-align:right;border-bottom:1px solid #3a3835;padding:11px 6px}th:first-child,td:first-child{text-align:left}th{color:#ddbe87;font-weight:500}dialog{border:none;background:#0e1014;color:white;padding:0;max-width:none;max-height:none;width:100vw;height:100dvh}dialog .row{padding:7px 16px;flex-wrap:nowrap;height:54px}iframe{display:block;width:100%;height:calc(100% - 54px);border:0}dialog b{font-size:14px}body:has(dialog[open]){overflow:hidden}#play div{margin-bottom:14px}
@media(max-width:760px){.twins{gap:9px}.text{grid-template-columns:1fr}#stage label{font-size:11px;top:4px;padding:4px}button,select{padding:8px;font-size:13px}body{font-size:14px}.id{font-size:11px}th,td{font-size:12px}dialog small{display:none}}
</style>
<header><span>GLYPH ENGINE　 /　 ART–001</span><span>MOONRISE　 ·　 7320</span></header>
<div class="row"><h1>Язык крепости</h1><div class="group"><button data-live="A">Запустить A</button><button data-live="B" class="gold">Запустить B</button></div></div>
<p>Как узнать святое место, если его название стёрлось? В первой крепости ориентиром служат надломленные зубцы и подвесной колокол. Во второй над крышами остаются световые кольца.</p>
<div class="controls">
<div class="group" id="viewset"><button data-view="">Общий план</button><button data-view="Keep">Замок</button><button data-view="Street">Улица мельника</button></div>
<div class="group" id="lightset"><button data-light="night">Ночь</button><button data-light="day">День</button></div>
<div class="group"><select id="left" aria-label="Слева"><option value="A">A · Зарубки</option><option value="glyph-engine">0.4.1 · Исходник</option></select><span> / </span><select id="right" aria-label="Справа"><option value="B">B · Литургия</option><option value="A">A · Зарубки</option><option value="glyph-engine">0.4.1 · Исходник</option></select></div>
</div>
<figure id="stage"><img id="r" alt="Правая версия"><img id="l" alt="Левая версия"><span id="cut"></span><input id="drag" type="range" min="0" max="100" step=".1" value="50" aria-label="Доля левой версии"><label id="tagl"></label><label id="tagr"></label></figure>
<div class="row" id="legend"><small id="conditions"></small><div class="group"><button data-pos="100">Слева</button><button data-pos="50">Сравнить</button><button data-pos="0">Справа</button></div><small>Потяни разделитель или выбери его и нажми стрелку.</small></div>
<div class="twins text">
<article><div class="id">A　/　ЗАРУБКИ</div><h3>Город резчиков</h3><p>Камень хранит историю в сколах и швах. Сдвинутый конёк, высокий дымоход, тяжёлые ступени фронтона. Диагонали черепицы идут поперёк светлого среза кладки. Красный отмечает власть, янтарь выдаёт жильё.</p><p class="caption"><b>Цена решения.</b> Днём улицу легко проследить, ночью тёмные скаты дальних домов теряются у стен. Светлой кладке нужен противовес.</p></article>
<article><div class="id b">B　/　ЛИТУРГИЯ</div><h3>Город хранителей света</h3><p>Латунная кайма, зелёная патина и остроконечные проёмы повторяются от двери до башни. Кольцо над световым проёмом выделяет место обряда. Буквы на скате собираются в ряды чешуи.</p><p class="caption"><b>Цена решения.</b> Кольца читаются издали, но одинаковая позолота на всём квартале мешает отличить жильё от святыни. Я бы оставил её у дома лишь на пороге и в коньке.</p></article>
</div>
<section><h2>Дом мельника</h2><p>Ниже — кадры из предпросмотра Studio. Один и тот же эффект применяется только к крыше. Палитры остальных частей не меняются.</p>
<div class="controls"><div id="effects" class="group"><button data-fx="nightHouse">Ночь</button><button data-fx="dayHouse">День</button><button data-fx="gray">Серая шкала</button><button data-fx="Weathered">Выветривание</button><button data-fx="Consecrated">Освящение</button><button data-fx="Eclipse">Разрыв</button></div><button id="location" hidden>На улице</button></div>
<div class="twins"><div><div class="id">A　/　ЗАРУБКИ</div><img id="sA" alt="Дом A"></div><div><div class="id b">B　/　ЛИТУРГИЯ</div><img id="sB" alt="Дом B"></div></div>
<p id="info" class="caption"></p></section>
<section id="play"><h2>Проверка в движении</h2><p>Открой мастерскую и нажми <b>Крыша → Eclipse → Применить дом целиком</b>. На карте фрагменты знаков должны исчезать и возвращаться вдоль трещины. Проверь «Отменить» и смени адрес на «Пекарню». У неё другой силуэт и две трубы.</p>
<div class="group"><button data-live="A" data-edit="1">Открыть мастерскую А</button><button data-live="B" data-edit="1">Открыть мастерскую B</button></div>
<small>Обе копии работают локально. При закрытии опыта правки сбрасываются. Если движение остановлено, нажми ▶ внизу карты. Пробел ставит мир на паузу, D меняет свет, P меняет погоду.</small></section>
<section><h2>Стоимость кадра</h2>
<p>Время в миллисекундах. Первая цифра — медиана, вторая — порог, в который уложились 95% кадров. Для 30 кадров в секунду на один кадр есть 33,3 мс.</p>
<table><thead><tr><th>Сцена</th><th>0.4.1</th><th>А</th><th>B</th></tr></thead><tbody><tr><td>Обычная сцена</td><td>28,9 / 40,1</td><td>18,8 / 22,6</td><td>15,4 / 20,2</td></tr><tr><td>Corrupted · крыша</td><td>31,9 / 42,0</td><td>18,7 / 24,7</td><td>18,5 / 37,7</td></tr><tr><td>Eclipse · крыша</td><td>—</td><td>21,0 / 27,7</td><td>18,0 / 25,8</td></tr><tr><td>Corrupted · 6 домов</td><td>63,5 / 98,1</td><td>49,7 / 90,1</td><td>47,6 / 92,2</td></tr></tbody></table>
<p class="small">Стенд Node.js и @napi-rs/canvas, 1280 × 720, ночь, ясно, общий план, панель закрыта. После прогрева по 60 кадров с шагом симуляции 1/30 с и чтением пикселя из готового кадра. Шесть домов с разными seed включены одновременно. Это нагрузочный тест. Браузер, видеокарта и частота дисплея влияют на реальный FPS.</p></section>
<section><h2>Как читать этот опыт</h2>
<p>Для контроля выбери 0.4.1 в левом списке. Во всех трёх версиях сохранены координаты улиц и домов, ход времени и погода. Общий план показывает вес башен, второй ракурс — замок и храм, третий — улицу между стеной и рынком. Графика получена из кода GLYPH ENGINE. На иллюстрациях показаны кадры Canvas.</p>
<div class="twins text">
<article><h3>Что осталось от 0.4.1</h3><p>Ров отделяет крепость от леса, мост даёт понятный вход, а освещённые окна обозначают жилые улицы. При увеличении заметно, что кладка и скаты собраны из похожих смесей знаков. У шести домов повторяется одна форма. Днём ослабевает эффект тёплых окон, и замку труднее удержать внимание.</p></article>
<article><h3>Что испытываем</h3><p>Ступени и колокол в A, кольца и световые проёмы в B видны по силуэту. В каждом варианте есть три формы House_01 — высокий дом мельника, дом с навесом и дом с двумя трубами. При смене адреса форма выбирается автоматически. Все семь материалов можно редактировать по отдельности.</p></article>
</div>
<details><summary style="cursor:pointer;color:#dbc598">Знаки, свет и ориентиры</summary>
<p>У камня рабочая единица — шов между блоками. Скобки обозначают стык, знак равенства — постель камня. На скате в A встречаются косые резы и пропуски, в B — цепочки букв v и u. Дерево держится на вертикалях и поперечных связях. Ткань обозначена изломом кромки, вода — горизонтальными волнами. Самые светлые знаки металла приходятся на стыки, коньки и подвесы.</p>
<p>В окнах живёт янтарный свет. При освящении бело-золотые знаки на время складываются в ромб. Чужой свет возникает на кромке разрыва. Для следующего опыта я бы дал каждому дому короткую надпись из трёх знаков на притолоке. При угасании света стирался бы один знак, потом второй. Это предложение для следующего этапа.</p>
<p>У Dark Souls я взял вопрос о масштабе, у Blasphemous — о роли обряда в силуэте, у Diablo II — о различимости пятен света, у Stronghold — о видимости ежедневного пути жителя. Для A ориентиром были оттиски с деревянных досок, для B — золочёные инициалы рукописей и готические окна. В обоих вариантах символ выбирается после расчёта ближайшей грани.</p>
<p>Здесь проверяется художественное направление. Рынок, поля, мост, животные и маршруты во многом унаследованы из 0.4.1. Экономики, второй карты и симуляции веры в опыте нет. Привычные эффекты Studio сохранены. У новых состояний пока нет правил перехода в игре.</p>
</details></section>
<section><h2>Что взять дальше</h2><p>Я бы начал с А. У обычной улицы должен оставаться запас контраста, чтобы появление света ощущалось событием. В качестве эксперимента взял бы у B только кольца. Первое появится над единственным освящённым зданием. Если ты заметишь его с общего плана без подписи, значит, символ работает.</p>
<small>Экспериментальные копии на базе The Crossing 0.4.1 и ASCII Object Studio 0.0.14　 /　 ART–001</small></section>
<dialog id="modal"><div class="row"><b id="which"></b><small>Локальный опыт · изменения действуют до закрытия</small><button id="exit">Вернуться к сравнению</button></div><iframe title="Экспериментальная сборка"></iframe></dialog>
<script id="assets" type="application/json">__ARCHIVE_IMAGES__</script>
<script>
const assets=JSON.parse(document.getElementById('assets').textContent);
const $=id=>document.getElementById(id);
let view='',light='night',fx='nightHouse',street=false;
function set(k,v){for(const node of document.querySelectorAll('[data-'+k+']'))node.setAttribute('aria-pressed',String(node.dataset[k]===v))}
function image(id,key){$(id).src='data:image/webp;base64,'+assets[key]}
function position(){
 const p=+$('drag').value;$('stage').style.setProperty('--pos',p+'%');
 $('tagl').hidden=p<22;$('tagr').hidden=p>78;$('cut').hidden=p===0||p===100;
}
function compare(){
 const a=$('left'),b=$('right');
 if(a.value===b.value){if(b.value==='A')a.value='glyph-engine';else b.value='B'}
 image('l',a.value+'-'+light+view);image('r',b.value+'-'+light+view);
 $('tagl').textContent=a.selectedOptions[0].textContent;$('tagr').textContent=b.selectedOptions[0].textContent;
 set('view',view);set('light',light);position();
 $('conditions').textContent='1600 × 960   ·   '+({Street:'360',Keep:'205','':'100'})[view]+'%   ·   Ясно   ·   4 с';
}
$('left').onchange=()=>{if($('left').value===$('right').value)$('right').value='B';compare()};
$('right').onchange=compare;$('drag').oninput=position;
function pair(){
 const canShow=['Weathered','Consecrated','Eclipse'].includes(fx);
 $('location').hidden=!canShow;$('location').textContent=street?'В мастерской':'На улице';
 set('fx',fx);
 for(const id of ['A','B'])image('s'+id,id+'-'+fx+(street?'Street':''));
 $('info').textContent=({nightHouse:'Ночь. Контрольный кадр без воздействий.',dayHouse:'День. Та же геометрия, освещение изменено.',gray:'Контроль в оттенках серого. Сравни ритм скатов и просветы вокруг дверей.',Weathered:'Weathered · Статичные проплешины следуют рисунку выветривания. Движение отключено.',Consecrated:'Consecrated · Свет проходит по границе ромба. Кадр на 2,2 с.',Eclipse:'Eclipse · В разрыве выпадают целые фрагменты строки. Края меняют алфавит и цвет. Кадр на 2,2 с.'})[fx];
}
$('location').onclick=()=>{street=!street;pair()};
const modal=$('modal'),frame=document.querySelector('iframe');
for(const button of document.querySelectorAll('[data-view],[data-light],[data-pos],[data-fx],[data-live]')){
 button.onclick=()=>{
  const d=button.dataset;
  if('live'in d){
   $('which').textContent=d.live==='A'?'A · Зарубки':'B · Литургия';
   modal.showModal();
   const code=new TextDecoder().decode(Uint8Array.from(atob(assets['live'+d.live]),v=>v.charCodeAt(0)));
   frame.srcdoc=d.edit?code.replace('<body>','<body data-edit="1">'):code;return;
  }
  if('fx'in d){fx=d.fx;street=false;pair();return}
  if('view'in d)view=d.view;if(d.light)light=d.light;if(d.pos)$('drag').value=d.pos;compare();
 };
}
$('exit').onclick=()=>modal.close();
modal.onclose=()=>{frame.removeAttribute('srcdoc')};
compare();pair();
</script></html>
