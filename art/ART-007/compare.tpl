<!doctype html>
<html lang="ru"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>За рвом · ART-007</title>
<style>
*{box-sizing:border-box}body{background:#10171c;color:#f3e7d2;margin:0;font:15px/1.5 system-ui,sans-serif}
main,header{width:min(96%,1630px);margin:auto}header,.row,nav{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
header{padding:18px 0;border-bottom:1px solid #49504b;justify-content:space-between}
small,.folio{color:#c8ab7a;font:13px monospace;letter-spacing:.13em}
.row{margin:22px 0 16px;justify-content:space-between}
button{color:inherit;cursor:pointer;background:#192226;border:1px solid #434c49;border-radius:4px;padding:9px 14px;font:inherit}
button:hover,button:focus-visible{border-color:#eac18a}button[aria-pressed=true]{color:#181d20;background:#e4c08d}
h1,h2,p{margin:0}h1{font:normal clamp(27px,3vw,46px) Georgia,serif}h2{font:normal 23px Georgia,serif}
p{color:#aab8b8}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;padding-bottom:24px}
#plague{grid-template-columns:repeat(2,1fr)}.plate{padding:0;border-radius:3px;text-align:left;overflow:hidden;position:relative}
img,canvas{display:block;width:100%;height:auto}.mono img,.mono canvas{filter:grayscale(1)}
.desc{display:block;padding:11px 15px 15px}.desc span{display:block;font:19px Georgia,serif;margin-bottom:5px}
.desc em{color:#b0beba;font:13px system-ui}.blind #fields .desc{display:none}
[hidden]{display:none!important}.idx{position:absolute;top:10px;left:11px;color:#dab87d;font:13px monospace;background:#10171ce8;padding:3px 6px}
dialog{background:#10171c;color:inherit;width:min(97vw,1760px);max-width:98vw;max-height:97vh;border:1px solid #79674b;padding:0}
dialog::backdrop{background:#03080aeb}dialog img{max-height:79vh;object-fit:contain}
dialog .row{padding:10px;margin:0}#title{padding-left:12px}footer{padding:14px 0 32px;border-top:1px solid #434c49}
@media(max-width:1150px){.grid{grid-template-columns:repeat(2,1fr)}}@media(max-width:670px){.grid,#plague{grid-template-columns:1fr}button{padding:7px 10px}}
</style></head>
<body><header><small>GLYPH ENGINE　/　ART–007</small><nav>
<button id="farmTab" aria-pressed="true">Хозяйства</button><button id="sickTab" aria-pressed="false">Мор</button></nav>
<nav><button id="mono" aria-pressed="false">Ч/б</button><button id="blind" aria-pressed="false">Скрыть подписи</button></nav></header>
<main><section id="fields"><div class="row"><div><h1>За рвом</h1><p>Восемь хозяйств при 100%. Открой кадр, чтобы рассмотреть людей и посадки.</p></div><small>01 — 08　/　ЕДИНЫЙ МАСШТАБ</small></div>
<div class="grid" id="farms"></div></section>
<section id="city" hidden><div class="row"><h1>От изоляции к симбиозу</h1><nav id="zooms"></nav></div>
<div class="grid" id="plague"></div></section>
<footer><small>КАРТА 7320　·　ДЕНЬ　·　ЯСНО　·　4 С</small>　 Нажми на изображение для увеличения. Стрелки переключают кадры, Esc закрывает просмотр.</footer></main>
<dialog id="lens"><div class="row"><h2 id="title"></h2><nav><button id="prev" aria-label="Предыдущий кадр">←</button><button id="next" aria-label="Следующий кадр">→</button><button id="exit">Закрыть</button></nav></div><img id="large" alt="Увеличенный фрагмент"></dialog>
<script>
const files=__ARCHIVE_IMAGES__;
const $=s=>document.getElementById(s);
const groups=[
[[7,'Прилив','Заливные террасы · рыбные садки'],[5,'Сеть','Ярусы теплицы · сортировочная линия'],[2,'Пуща','Плодовый сад · грибные полки'],[1,'Литургия','Полукруги зерна · крытая десятина'],[3,'Бездна','Один излом в двух удалённых полосах'],[4,'Некрополь','Сады на ступенях семейных склепов'],[8,'Караван','Фураж · вьючные животные · пряности'],[6,'Мор','Рассадник · сушка · перегонный двор']],
[['K-6','ART-006　·　100%','Архипелаг карантинов'],['L-plague30','ART-007　·　30%','Эпидемия'],['L-plague65','ART-007　·　65%','Изоляция'],['L-plague100','ART-007　·　100%','Симбиоз']]];
const views=[['Общий план',0,0,1920,1080],['Участок',72,506,840,472],['Замок',662,30,640,360],['Дома и ворота',432,360,760,428],['Лазарет',1080,253,540,304]];
let mode=0,index=0,zone=0;
const crops=[];
function show(i){
  const list=groups[mode];index=(i+list.length)%list.length;
  const [id,name]=list[index];
  $('large').src=mode?crops[index][1].toDataURL():files['L-farm'+id];
  $('title').textContent=(!mode&&document.body.classList.contains('blind'))?'Лист '+(index+1):name;
  if(!$('lens').open)$('lens').showModal();
}
function paint(){
 const [,x,y,w,h]=views[zone];
 for(const [im,c] of crops){
   if(!im.naturalWidth)continue;
   c.width=w;c.height=h;c.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h);
 }
 [...$('zooms').children].forEach((b,i)=>b.ariaPressed=String(i===zone));
}
views.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>{zone=i;paint()};$('zooms').append(b)});
groups.forEach((g,m)=>g.forEach(([key,name,note],i)=>{
 const btn=document.createElement('button'),im=new Image();
 btn.className='plate';btn.onclick=()=>show(i);
 im.alt='Лист '+(i+1);
 if(m){
   const c=document.createElement('canvas');crops.push([im,c]);btn.append(c);im.onload=paint;
 }else btn.append(im);
 im.src=files[m?key:'L-farm'+key];
 btn.insertAdjacentHTML('beforeend','<b class="idx">0'+(i+1)+'</b><span class="desc"><span>'+name+'</span><em>'+note+'</em></span>');
 $(m?'plague':'farms').append(btn);
}));
for(const k of ['mono','blind'])$(k).onclick=()=>{const v=document.body.classList.toggle(k);$(k).ariaPressed=String(v);if(k==='blind')$(k).textContent=v?'Вернуть подписи':'Скрыть подписи'};
['farmTab','sickTab'].forEach((s,i)=>$(s).onclick=()=>{
 mode=i;$('fields').hidden=!!i;$('city').hidden=!i;$('blind').hidden=!!i;
 $('farmTab').ariaPressed=String(!i);$('sickTab').ariaPressed=String(!!i);paint();
});
$('exit').onclick=()=>$('lens').close();
$('prev').onclick=()=>show(index-1);$('next').onclick=()=>show(index+1);
$('lens').onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key))show(index+(e.key==='ArrowRight'?1:-1))};
paint();
</script></body></html>
