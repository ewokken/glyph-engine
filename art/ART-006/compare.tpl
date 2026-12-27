<!doctype html><html lang="ru"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Вся крепость · Атлас ART-006</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;padding:24px clamp(14px,3vw,56px);background:#101618;color:#ebe5d7;font:15px/1.45 system-ui,sans-serif;max-width:2050px}
header,nav,footer,.row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
header,footer,.row{justify-content:space-between}
header{border-bottom:1px solid #394649;padding-bottom:16px;margin-bottom:16px}
small,.num,figcaption,footer{font:12px/1.5 monospace;letter-spacing:1.2px;text-transform:uppercase;color:#b1bfbe}
small,.num{color:#d8b27e}h1{font:normal clamp(25px,3vw,44px) Georgia,serif;margin:4px 0}
button,select{background:#1b2529;font:inherit;border:1px solid #39494c;color:inherit;padding:8px 13px;border-radius:6px;cursor:pointer}
button:hover,select:hover{border-color:#e3c697}button[aria-pressed=true]{background:#e2c89d;color:#181d21;border-color:#e2c89d}
nav{margin:10px 0 16px}.pair,#grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
#grid{grid-template-columns:repeat(auto-fit,minmax(min(345px,100%),1fr))}
figure{margin:0;min-width:0}figcaption{padding:9px 0;color:#e3c697}
canvas,img{width:100%;display:block;border-radius:5px;background:#141d22}
#grid button{padding:0;text-align:left;overflow:hidden}#grid span{display:inline-block;padding:10px 12px}
#grid img{aspect-ratio:16/9}body.gray canvas,body.gray img{filter:grayscale(1)}
footer{margin-top:22px;border-top:1px solid #394649;padding-top:16px}
[hidden]{display:none!important}.solo{grid-template-columns:1fr;max-width:1420px;margin:auto}
@media(max-width:850px){.pair{grid-template-columns:1fr}body{padding:12px}button{padding:7px 10px}}
</style>
<header><div><small>GLYPH ENGINE　 /　 ART-006</small><h1>Вся крепость</h1></div>
<nav><button id="all">Восемь городов</button><button id="pair">Сравнение</button><button id="quiz">Узнать по фрагменту</button><button id="mono" aria-pressed="false">Ч/б</button></nav></header>
<div id="grid"></div>
<main hidden id="single">
<div class="row"><nav id="picker"><button id="prev" aria-label="Предыдущий город">←</button><select id="theme" aria-label="Цивилизация"></select><button id="next" aria-label="Следующий город">→</button></nav>
<nav id="blind" hidden><button id="answer">Показать ответ</button><button id="shuffle">Другой город</button><strong id="reveal"></strong></nav>
<nav id="views"></nav></div>
<section class="pair" id="pictures">
<figure id="old"><figcaption>ART-005　 /　 Восемь судеб</figcaption><canvas id="before"></canvas></figure>
<figure><figcaption>ART-006　 /　 Вся крепость</figcaption><canvas id="after"></canvas></figure>
</section>
</main>
<footer><span>Карта 7320　 ·　 100%　 ·　 День　 ·　 Ясно　 ·　 4 с</span><span>Canvas　 /　 1920 × 1080　 /　 DejaVu Sans Mono</span></footer>
<script>
const frames=__ARCHIVE_IMAGES__;
const $=id=>document.getElementById(id);
const names=['Литургия','Пуща','Бездна','Некрополь','Сеть','Мор','Прилив','Караван'];
// Coordinates of a reference 1280 × 720 viewport. The same crop is used on each side.
const views={'Общий план':[0,0,1280,720],'Замок':[425,20,500,310],'Церковь и погост':[686,93,344,265],'Ворота и стены':[115,98,608,466],'Оба хозяйства':[108,339,629,381],'Мельница':[120,340,297,246],'Амбар':[355,421,342,287]};
let city=3,mode='all',place='Общий план',revision=0;
const press=(b,v)=>b.setAttribute('aria-pressed',String(v));
function crop(target,key,rev){
 const img=new Image(),c=$(target),[x,y,w,h]=views[place].map(n=>Math.round(n*1.5));
 c.width=w;c.height=h;
 img.onload=()=>{if(rev===revision)c.getContext('2d').drawImage(img,x,y,w,h,0,0,w,h)};
 img.src=frames[key];
}
function render(){
 const quiz=mode==='quiz',all=mode==='all';
 ++revision;
 $('grid').hidden=!all;$('single').hidden=all;
 for(const id of ['all','pair','quiz'])press($(id),id===mode);
 $('old').hidden=$('picker').hidden=quiz;$('blind').hidden=!quiz;
 $('pictures').classList.toggle('solo',quiz);$('reveal').textContent='';
 $('theme').value=city;
 for(const b of $('views').children)press(b,b.textContent===place);
 if(all)return;
 if(!quiz)crop('before','J-'+city,revision);
 crop('after','K-'+city,revision);
}
function pick(n){city=(n+7)%8+1;render()}
function shuffle(){pick(city+1+Math.floor(Math.random()*7))}
names.forEach((name,i)=>{
 const b=document.createElement('button');
 b.innerHTML='<img alt="" src="'+frames['K-'+(i+1)]+'"><span class="num">0'+(i+1)+'</span>'+name;
 b.onclick=()=>{mode='pair';place='Общий план';pick(i+1)};$('grid').append(b);
 $('theme').add(new Option(name,i+1));
});
for(const k in views){
 const b=document.createElement('button');b.textContent=k;
 b.onclick=()=>{place=k;render()};$('views').append(b);
}
$('all').onclick=()=>{mode='all';render()};$('pair').onclick=()=>{mode='pair';render()};
$('quiz').onclick=()=>{mode='quiz';if(place==='Общий план')place='Церковь и погост';shuffle()};
$('theme').onchange=e=>pick(+e.target.value);$('answer').onclick=()=>$('reveal').textContent=names[city-1];
$('shuffle').onclick=shuffle;$('next').onclick=()=>pick(city+1);$('prev').onclick=()=>pick(city-1);
$('mono').onclick=()=>press($('mono'),document.body.classList.toggle('gray'));
render();
</script></html>
