<!DOCTYPE html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ART-003 · Атлас света</title>
<style>
*{box-sizing:border-box}body{margin:auto;padding:2.5vw;max-width:1800px;background:#090e15;color:#efebdf;font:15px/1.48 system-ui,sans-serif}
header,nav,section{display:flex;align-items:center;gap:8px;flex-wrap:wrap}header{justify-content:space-between;margin-bottom:15px}h1{font:normal clamp(25px,3vw,48px) Georgia,serif;margin:0}small,figcaption,b{font:12px/1.55 ui-monospace,monospace;text-transform:uppercase;letter-spacing:1.3px;color:#cfba89}button,select{cursor:pointer;background:#121c27;border:1px solid #304053;border-radius:6px;color:#ced6e2;padding:8px 12px;font:inherit}button:hover,select:hover{border-color:#dbca9f}button[aria-pressed=true]{color:#102123;background:#a4dccb;border-color:#a4dccb}nav{margin:12px 0}main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}figure{margin:0}img{width:100%;display:block;border:1px solid #293648;border-radius:6px;cursor:zoom-in}figcaption{padding:9px 0}.mono img{filter:grayscale(1)}article{display:grid;grid-template-columns:repeat(4,1fr);gap:22px;border-top:1px solid #293648;margin-top:8px;padding:18px 0;color:#aab8c7}p{margin:6px 0 0}a{color:#b6dbd0}article div:first-child{color:#f3ecdb}dialog{background:#080c13;border:0;padding:4px;max-width:99vw}dialog img{max-height:92vh;object-fit:contain;cursor:zoom-out}dialog::backdrop{background:#02060aef}dialog button{position:absolute;right:10px;top:10px}#mask{margin-left:auto}.blind :is(article,figcaption,nav,#pair){display:none}#swap{display:none}.blind #swap{display:block}footer{color:#8e9ba8;font-size:13px} @media(max-width:900px){main{grid-template-columns:1fr}article{grid-template-columns:1fr 1fr}#mask{margin:0}}
</style>
<header><div><small>GLYPH ENGINE　/　ART-003</small><h1>Один город, восемь законов</h1></div><small>7320　·　Ясно　·　1280 × 720</small></header>
<section><select id="where" aria-label="Ракурс"><option>Вся крепость</option><option>Мост · 3,42 с</option><option>Дом мельника</option></select>
<button id="light">Ночь</button><button id="gray">Ч/б</button><button id="swap">Другая пара</button>
<button id="mask">Без подписей</button></section>
<nav><label id="pair">Слева <select id="left"></select></label></nav>
<main><figure><img id="a" tabindex="0" alt="Левый кадр"><figcaption id="captionA"></figcaption></figure><figure><img id="b" tabindex="0" alt="Правый кадр"><figcaption id="captionB"></figcaption></figure></main>
<article></article>
<footer>Щелчок по кадру увеличивает его. Стрелки ← → меняют правую тему. В режиме без подписей сравни четыре пары, затем открой имена. Общий план и дом сняты до события. Внешние ссылки ведут к текстам, описаниям и работам, которые послужили ориентирами.</footer>
<dialog><img alt="Увеличенный кадр"><button>Закрыть</button></dialog>
<script>
const data=@@NOTES@@,urls=@@URLS@@,images=@@PHOTOS@@;
const el=id=>document.getElementById(id),nav=document.querySelector('nav'),dlg=document.querySelector('dialog'),info=document.querySelector('article');
let l=0,r=1,day=0,blind=false,pair=0;
data.forEach((v,i)=>{el('left').add(new Option(v[0],i));const btn=document.createElement('button');btn.textContent=v[0];btn.onclick=()=>{r=i;draw()};nav.append(btn)});
function draw(){
 for(const [id,n] of [['a',l],['b',r]]){
 const img=el(id);img.src=images[n+'-'+day+'-'+el('where').selectedIndex];img.nextElementSibling.textContent=data[n][0]+'　/　'+data[n][1];
 img.onclick=()=>{dlg.querySelector('img').src=img.src;dlg.showModal()};img.onkeydown=e=>{if(e.key==='Enter')img.click()}
 }
 el('left').value=l;el('light').textContent=day?'День':'Ночь';
 nav.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',r===i));
 const row=data[r];info.replaceChildren();
 for(let j=0;j<row.length-1;j+=2){
 const cell=document.createElement('div'),head=document.createElement(j?'a':'b');
 head.textContent=row[1+j];if(j){head.href=urls[r-1][j/2-1];head.target='_blank';head.rel='noopener noreferrer'}
 const p=document.createElement('p');p.textContent=row[j+2];cell.append(head,p);info.append(cell)
 }
}
el('left').onchange=e=>{l=+e.target.value;draw()};el('where').onchange=draw;
el('gray').onclick=e=>e.target.setAttribute('aria-pressed',document.body.classList.toggle('mono'));
el('light').onclick=()=>{day=1-day;draw()};dlg.onclick=()=>dlg.close();
const pairs=[[5,2],[4,6],[8,1],[3,7]];
function change(){[l,r]=pairs[pair++%4];draw()}
el('swap').onclick=change;el('mask').onclick=e=>{blind=document.body.classList.toggle('blind');e.target.textContent=blind?'Открыть имена':'Без подписей';if(blind)change()};
window.onkeydown=e=>{if(dlg.open||e.target.tagName==='SELECT'||!['ArrowRight','ArrowLeft'].includes(e.key))return;if(blind)return change();r=(r+(e.key==='ArrowRight'?1:8))%9;draw()};
draw();
</script></html>
