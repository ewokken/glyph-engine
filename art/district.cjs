const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
async function app(bundle){
 const dir=(process.argv[2]||'glyph-engine')+'/';
 const html=fs.readFileSync(dir+(bundle?'dev/editor.html':'index.html'),'utf8');
 const els={},downloads=[],files=new Map();
 function element(tag){
   return {tag,children:[],selectedOptions:[{textContent:'Surface Grid'}],htmlFor:{},content:{firstElementChild:{cloneNode:()=>element('slider')}},lastChild:{},hidden:false,classList:{toggle(){},contains(){return false}},
    style:{},dataset:{},toggleAttribute(k,v){if(v)this[k]=true;else delete this[k]},setAttribute(key,v){this[key]=v},removeAttribute(k){delete this[k]},addEventListener(type,fn){this['on'+type]=fn},
    append(node){this.children.push(node)},replaceChildren(...nodes){this.children=nodes},remove(){},
    querySelector(q){return q.startsWith('[')?this.children.find(e=>e['aria-pressed']==='true'):element(q)},
    click(){if(tag==='a')downloads.push([this.href,this.download]);else return this.onclick()}};
 }
 for(const [,id] of html.matchAll(/\bid="([^"]+)"/g))els[id]=element(id);
 els.studio.hidden=els.show.hidden=true;
 for(let [name,w,h] of [['preview',600,540],['view',1600,960]]){
 let c=els[name]=createCanvas(w,h);
 c.setPointerCapture=()=>{};c.style={};c.clientWidth=w;c.clientHeight=h;
 c.getBoundingClientRect=()=>({width:w,height:h,left:0,top:0});c.setAttribute=(k,v)=>{c[k]=v};
 }
 const doc={getElementById:id=>els[id],hidden:false,body:element('body'),addEventListener(){},querySelector:q=>element(q),createElement:k=>k==='canvas'?createCanvas(100,100):element(k),querySelectorAll:()=>[]};
 if(bundle)doc.body.dataset.edit='1';
 const ctx=({save:(name,canvas)=>fs.writeFileSync('frames/'+(process.argv[2].split('/').pop())+'-'+name+'.png',canvas.toBuffer('image/png')),document:doc,getComputedStyle:()=>({fontFamily:'"DejaVu Sans Mono"'}),window:{devicePixelRatio:1,addEventListener(){}},devicePixelRatio:1,performance,Blob,TextEncoder,alert:assert.fail,console,URL,Option:class{},location:{href:"file:///index.html?district="+process.argv[4]+"",protocol:"file:"},matchMedia:()=>({matches:true}),structuredClone,
   setTimeout:(f,n)=>n<1000&&setTimeout(f,n),clearTimeout,requestAnimationFrame(){},cancelAnimationFrame(){},
   ResizeObserver:class{constructor(cb){this.cb=cb}observe(){this.cb()}}});
 let body='';
 for(const [,attrs,txt] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){
   const src=attrs.match(/src="(.*?)"/)?.[1];
   body+=(src?fs.readFileSync(dir+src,'utf8'):txt)+'\n';
 }
 const f=new Function(...Object.keys(ctx),body+fs.readFileSync(process.argv[3]||'perfbody.js','utf8'));
 f(...Object.values(ctx));
}
app(false).catch(e=>{console.error(e);process.exit(1)});
