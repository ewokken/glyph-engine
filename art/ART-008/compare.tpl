<!doctype html>
<html lang="ru"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>GLYPH ENGINE · ART-008 · Три лика Бездны</title>
<style>
*{box-sizing:border-box}
body{background:#0d0f12;color:#e9dfcc;margin:0 auto;padding:2.5vw;max-width:2300px;font:14px/1.45 system-ui,sans-serif}
header,nav,footer,.group{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
small,b,figcaption,footer{font:12px monospace;letter-spacing:.1em;color:#d4a980}
h1{font:normal clamp(27px,3vw,54px) Georgia,serif;margin:6px 0 14px;letter-spacing:-.03em}
nav,footer{padding:14px 0;border-top:1px solid #423834}
button{color:#d8d1c5;cursor:pointer;background:#181b20;border:1px solid #3e4148;padding:8px 14px;border-radius:4px;font:inherit}
button:hover{border-color:#e6bf8c}
button:focus-visible{outline:2px solid #ffdfa9;outline-offset:3px}
[aria-pressed=true]{background:#e2c197;color:#241e19;border-color:#e2c197}
main{display:grid;grid-template-columns:repeat(3,1fr);gap:1vw;margin:4px 0 18px}
main button{border-radius:1px;padding:0;position:relative;overflow:hidden;cursor:zoom-in}
main b{position:absolute;top:0;left:0;padding:7px 12px;color:#ffe4bd;background:#13161be8;font-size:16px}
img{display:block;width:100%;aspect-ratio:16/9}
.mono img{filter:grayscale(1)}
p{color:#aeaba9;margin:0 0 16px}
dialog{background:#0e1014;border:1px solid #4e433d;color:inherit;width:min(97vw,150vh);padding:10px}
dialog::backdrop{background:#000d}
dialog img{max-height:calc(100dvh - 105px);object-fit:contain}
dialog header{padding-bottom:10px}
@media(max-width:780px){main{grid-template-columns:1fr;gap:10px}button{padding:7px 10px}body{padding:18px}}
</style>
<header><div><small>GLYPH ENGINE　 /　 ART–008</small><h1>Три лика Бездны</h1></div><small>7320　 ·　 ЯСНО　 /　 04,00 с</small></header>
<nav aria-label="Сравнение">
<div class="group" id="stage"><button data-v="30">30%</button><button data-v="65">65%</button><button data-v="100">100%</button><button data-v="lit">После огня</button><button data-v="near">Детали</button></div>
<div class="group" id="light"><button data-v="d">День</button><button data-v="n">Ночь</button><button id="gray" aria-pressed="false">Ч/б</button></div></nav>
<main></main><p>Нажми на кадр, чтобы рассмотреть знаки. Стрелки ← → переключают лики, Esc возвращает к сравнению.</p>
<footer><span id="note"></span><span>30 КАДРОВ　 /　 1280 × 720</span></footer>
<dialog aria-label="Увеличенный кадр"><header><b id="label"></b><div class="group"><button id="prev" aria-label="Предыдущий лик">←</button><button id="next" aria-label="Следующий лик">→</button><button id="close">Закрыть</button></div></header><img alt=""></dialog>
<script>
const files=__ARCHIVE_IMAGES__;
const $=q=>document.querySelector(q), faces=['A','B','C'], modal=$('dialog');
let selected=0, step='100',sun='d';
function focusFrame(n){
  selected=(n+3)%3;
  const f=faces[selected], caption=f+'　 /　 '+$('#stage [aria-pressed=true]').textContent+'　 /　 '+(sun==='d'?'День':'Ночь');
  $('#label').textContent=caption;
  $('dialog img').src=files[f+sun+step];
  $('dialog img').alt=caption;
  if(!modal.open)modal.showModal();
}
faces.forEach((f,i)=>{
  const button=document.createElement('button');
  button.innerHTML='<img alt=""><b>'+f+'</b>';
  button.setAttribute('aria-label','Увеличить '+f);
  button.onclick=()=>focusFrame(i);
  $('main').append(button);
});
function draw(){
  document.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',String([step,sun].includes(b.dataset.v))));
  document.querySelectorAll('main img').forEach((img,i)=>img.src=files[faces[i]+sun+step]);
  $('#note').textContent=step==='near'?'100% · ПОСЛЕ ОГНЯ · РАЗНЫЕ ТОЧКИ КАМЕРЫ':(step==='lit'?'100% · ПОСЛЕ ОГНЯ':step+'% · ДО ОГНЯ')+' · ОБЩИЙ ПЛАН';
}
document.querySelectorAll('#stage button').forEach(b=>b.onclick=()=>{step=b.dataset.v;draw()});
document.querySelectorAll('#light [data-v]').forEach(b=>b.onclick=()=>{sun=b.dataset.v;draw()});
$('#gray').onclick=e=>e.target.setAttribute('aria-pressed',String(document.body.classList.toggle('mono')));
$('#close').onclick=()=>modal.close();
$('#prev').onclick=()=>focusFrame(selected-1);
$('#next').onclick=()=>focusFrame(selected+1);
modal.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();focusFrame(selected+(e.key==='ArrowLeft'?-1:1))}};
draw();
</script></html>
