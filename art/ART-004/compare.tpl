<!DOCTYPE html>
<html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Четыре судьбы одной крепости · ART-004</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;background:#0b0e12;color:#e3ddcf;font:14px system-ui;max-width:1800px;padding:0 3vw 36px}
header{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:25px 0 16px}
small,.col,footer{font:12px monospace;letter-spacing:1px;color:#a7afa9}
h1{font:normal clamp(23px,3vw,38px) Georgia;margin:7px 0 0}
nav{display:flex;gap:6px;flex-wrap:wrap}
button{color:#d5d9d7;border:1px solid #394449;background:#161d23;border-radius:6px;padding:10px 13px;font:inherit;cursor:pointer}
button[aria-pressed=true]{color:#b4eddf;background:#173634;border-color:#509389}
button:hover,button:focus-visible{border-color:#e4c589}section{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
h2{grid-column:1/-1;font:normal 21px Georgia;margin:12px 0 3px;display:flex;align-items:center;gap:10px}
h2 span{font:13px system-ui;color:#b9b6aa}img{width:100%;display:block}
.frame{padding:0;cursor:zoom-in;border-radius:3px;overflow:hidden}
.gray img{filter:grayscale(1)}.blind h2,.blind .col,.blind button:not([data-limit]).frame{display:none}
.blind section{grid-template-columns:repeat(2,1fr);gap:9px}
.blind main{margin:auto;max-width:min(100%,calc((100vh - 155px)*1.75))}
.col{background:#0b0e12;padding:9px 0;position:sticky;top:0;z-index:2;border-top:1px solid #575447}
footer{padding:18px 0;line-height:1.75;letter-spacing:0}
dialog{background:#0b0e12;max-width:99vw;width:1500px;color:inherit;padding:5px;border:1px solid #46565a}
dialog::backdrop{background:#000c}dialog img{max-height:85vh;object-fit:contain;cursor:zoom-out}
dialog nav{justify-content:center;align-items:center;padding:7px}output{min-width:170px;text-align:center}
@media(max-width:680px){section,.blind section{grid-template-columns:1fr}.col{display:none}header{padding:15px 0}h2 span{font-size:11px}}
</style>
<header><div><small>GLYPH ENGINE　/　ART-004</small><h1>Четыре судьбы одной крепости</h1></div>
<nav><button id="all" aria-pressed="true">Все стадии</button><button id="test" aria-pressed="false">Угадать по силуэту</button><button id="mono" aria-pressed="false">Ч/б</button></nav></header>
<main><section id="rows"><div class="col">30%　/　ART-003</div><div class="col">65%　/　ПЕРЕЛОМ</div><div class="col">100%　/　ПРЕДЕЛ</div></section></main>
<footer>Карта 7320　·　День　·　Ясно　·　4,00 с　·　1280 × 720　·　DejaVu Sans Mono<br>Нажмите на кадр, чтобы открыть его крупно. Перелистывайте стрелками. Esc закроет просмотр.</footer>
<dialog id="zoom"><img alt="Увеличенный вид крепости"><nav><button id="prev" aria-label="Предыдущий кадр">←</button><output></output><button id="next" aria-label="Следующий кадр">→</button><button id="close">Закрыть</button></nav></dialog>
<script>
const frames=__ARCHIVE_IMAGES__;
const $=s=>document.querySelector(s),portfolio=[],dialog=$('#zoom');
let current=0,blind=false;
function openFrame(i){
  current=(i+12)%12;
  const f=portfolio[current];
  $('dialog img').src=f.src;
  $('output').textContent=blind?'Кадр '+(1+Math.floor(current/3)):f.alt;
  if(!dialog.open)dialog.showModal();
}
for(const [id,title,note] of [[2,'Пуща','Свет растёт'],[5,'Сеть','Свет передаётся'],[7,'Прилив','Свет отражается'],[3,'Бездна','Свет переписывает пространство']]){
 const h=document.createElement('h2');h.innerHTML=title+' <span>'+note+'</span>';$('#rows').append(h);
 for(const n of [30,65,100]){
   const b=document.createElement('button'),im=new Image(),k=portfolio.length;
   b.className='frame';im.src=frames[id+'-'+n];im.alt=title+' · '+n+'%';
   if(n===100)b.dataset.limit='1';
   b.onclick=()=>openFrame(k);portfolio.push(im);b.append(im);$('#rows').append(b);
 }
}
function gray(g){document.body.classList.toggle('gray',g);$('#mono').setAttribute('aria-pressed',String(g))}
function mode(v){
 blind=v;document.body.classList.toggle('blind',v);gray(v);
 $('#all').setAttribute('aria-pressed',String(!v));$('#test').setAttribute('aria-pressed',String(v));window.scrollTo(0,0);
}
$('#all').onclick=()=>mode(false);$('#test').onclick=()=>mode(true);
$('#mono').onclick=()=>gray(!document.body.classList.contains('gray'));
$('#next').onclick=()=>openFrame(current+(blind?3:1));$('#prev').onclick=()=>openFrame(current-(blind?3:1));
$('#close').onclick=$('dialog img').onclick=()=>dialog.close();
document.onkeydown=e=>{if(dialog.open&&['ArrowRight','ArrowLeft'].includes(e.key))$(e.key==='ArrowRight'?'#next':'#prev').click()};
</script></html>
