<!doctype html>
<html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Атлас · ART-005</title>
<style>
*{box-sizing:border-box}body{background:#0d1216;color:#eee7d9;margin:auto;width:min(96%,1880px);font:14px system-ui}
header,nav,footer,.labels{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
header,footer{justify-content:space-between;padding:18px 0}
h1{font:normal clamp(21px,2.1vw,39px) Georgia;margin:5px 0}
small,footer,.labels{font:12px monospace;letter-spacing:1px;color:#b1bfbe}
b{color:#d9b982;font-weight:400}
button{color:#dce1dc;border:1px solid #3c494b;border-radius:6px;background:#1a2228;font:inherit;padding:9px 13px;cursor:pointer}
button[aria-pressed=true]{background:#233e39;border-color:#629a90;color:#cbffec}
button:focus-visible,button:hover{border-color:#f5ca7a}
main{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px 8px}
.frame{padding:0;text-align:left;overflow:hidden;border-radius:4px;background:#131c22}
img{width:100%;display:block}
.frame span{display:flex;align-items:baseline;gap:10px;font:18px Georgia;padding:9px 11px;color:var(--ink)}
.frame i{font:12px system-ui;color:#b9c1c5}
.gray img{filter:grayscale(1)}
.blind span,.blind footer{display:none}
.all main{grid-template-columns:repeat(3,minmax(0,1fr))}
.labels{display:none;position:sticky;top:0;padding:10px 0;background:#0d1216;z-index:2}
.all:not(.blind) .labels{display:grid;grid-template-columns:repeat(3,1fr)}
dialog{background:#101820;border:1px solid #566570;color:inherit;width:min(98vw,1620px);padding:6px}
dialog::backdrop{background:#030408ec}
dialog img{max-height:83vh;object-fit:contain;cursor:zoom-out}
dialog nav{justify-content:center;padding:9px 0 3px}output{min-width:170px;text-align:center}
@media(min-width:1051px){body:not(.all) main{max-width:min(100%,calc((100vh - 220px)*3.55));margin:auto}}
@media(max-width:1050px){main{grid-template-columns:repeat(2,minmax(0,1fr))}.frame i{display:none}}
@media(max-width:650px){body.all main{grid-template-columns:1fr}body.all .labels{display:none!important}.frame span{font-size:16px}button{padding:8px}}
</style>
<header><div><small>GLYPH ENGINE　 /　 <b>ART-005</b></small><h1>Восемь судеб одной крепости</h1></div>
<nav aria-label="Стадия"><button data-n="30">30%</button><button data-n="65">65%</button><button data-n="100">100%</button><button data-n="0">Все стадии</button></nav>
<nav><button id="gray" aria-pressed="false">Ч/б</button><button id="blind" aria-pressed="false">Без подписей</button></nav></header>
<div class="labels"><div>30%　/　ПЕРВЫЕ ЗНАКИ</div><div>65%　/　ПЕРЕСТРОЙКА</div><div>100%　/　ПРЕДЕЛ</div></div>
<main></main>
<footer><div>7320　·　День　·　Ясно　·　4,00 с　·　1280 × 720　·　DejaVu Sans Mono</div><div>Клик — крупный план　·　← → — листать　·　Esc — закрыть</div></footer>
<dialog><img alt="Крепость"><nav><button id="prev" aria-label="Назад">←</button><output></output><button id="next" aria-label="Вперёд">→</button><button id="close">Закрыть</button></nav></dialog>
<script>
const frames=__ARCHIVE_IMAGES__;
const data=[
[1,'Литургия','Путь паломников','Город-собор','ffd15c'],
[4,'Некрополь','Улицы памяти','Город поколений','e9e1c9'],
[6,'Мор','Закрытые дворы','Архипелаг карантинов','f54761'],
[8,'Караван','Рынок пересекает стену','Два города','ff9042'],
[2,'Пуща','Корни под двором','Дерево-донжон','89d968'],
[3,'Бездна','Обратная сторона','Улица возвращается','bc83ff'],
[5,'Сеть','Первая линия','Верхний город','35eee4'],
[7,'Прилив','Разлив','Гавань семи крыш','5594ff']];
const $=s=>document.querySelector(s),dialog=$('dialog'),showing=[];
let index=0,stage=100;
function openFrame(i){
 index=(i+showing.length)%showing.length;
 const [key,title]=showing[index];
 $('dialog img').src=frames[key];
 $('output').textContent=document.body.classList.contains('blind')?'Кадр '+(1+index):title;
 if(!dialog.open)dialog.showModal();
}
function render(){
 document.body.classList.toggle('all',!stage);
 const blind=document.body.classList.contains('blind');
 for(const b of document.querySelectorAll('[data-n]'))b.setAttribute('aria-pressed',String(+b.dataset.n===stage));
 $('main').replaceChildren();showing.length=0;
 for(const [id,title,middle,end,color] of data)for(const n of stage?[stage]:[30,65,100]){
   const k=id+'-'+n,label=title+' · '+n+'%',note=n===30?'Первые знаки':n===65?middle:end,i=showing.length;
   const b=document.createElement('button'),im=new Image();
   b.className='frame';b.style.setProperty('--ink','#'+color);
   im.src=frames[k];im.alt=blind?'Кадр '+(1+i):label;
   b.append(im);
   if(!blind)b.insertAdjacentHTML('beforeend','<span>'+title+'<i>'+(stage?'':n+'% · ')+note+'</i></span>');
   showing.push([k,label]);b.onclick=()=>openFrame(i);$('main').append(b);
 }
}
for(const b of document.querySelectorAll('[data-n]'))b.onclick=()=>{stage=+b.dataset.n;render()};
for(const key of ['blind','gray'])$('#'+key).onclick=e=>{
 e.target.setAttribute('aria-pressed',String(document.body.classList.toggle(key)));
 if(key==='blind')render();
};
$('#next').onclick=()=>openFrame(index+1);$('#prev').onclick=()=>openFrame(index-1);
$('#close').onclick=$('dialog img').onclick=()=>dialog.close();
document.onkeydown=e=>{if(dialog.open&&['ArrowRight','ArrowLeft'].includes(e.key))openFrame(index+(e.key==='ArrowRight'?1:-1))};
render();
</script></html>
