/* حركات الصفحة وأعمال ما بعد الرسم — اتنقلت من src/legacy/app.js لـ ES module.
   نفس الكود بالحرف (fxIn دخول الصفحة، lz تحميل الصور، hsFx شريط الأكثر مبيعاً، tick العدّاد،
   bootCheck/bootDone شاشة التحميل). اللي اتغيّر: مين بينادي — بقى الـ runtime بتاع React بعد كل رسم
   (src/react/runtime.jsx → fx.afterRender) بدل ما render() القديمة تناديها.
   الكود القديم لسه بيوصلها من الجسور في app.js → window.__omdaFx. */

const w = () => window;
const $ = (q) => document.querySelector(q);

/* حالة الحركة (كانت متغيرات عامة في app.js) */
var FXS = "header.top,.sec,.deal,.search,.chips,.subs,.card,.tile,.row,.sum,.list,.gc,.info>div,.prog,.empty,.mh,.stp>div,.mfm,.bn,.mkc,.cbig button,.cstrip,.back,.plans>*";
var fxOrd = { home: 0, cats: 1, cart: 2, favs: 3, me: 4, gedia: 5, fawry: 5 };
var fxPT = null;
var fxGo = 0;
var BOOTD = false;

/* fxIn */
function fxIn(){var t=w().S.tab,prev=fxPT;fxPT=t;if(w().fxRM||prev===t)return;var v=$("#view");if(!v||!v.animate)return;
var dx=prev==null?0:(fxOrd[t]>fxOrd[prev]?-14:14),from="translate("+dx+"px,"+(dx?0:10)+"px)",h=innerHeight;
var els=[].slice.call(v.querySelectorAll(FXS)).filter(function(e){var p=e.parentElement&&e.parentElement.closest(FXS);return!(p&&v.contains(p))&&e.getBoundingClientRect().top<h});
if(!els.length)return;
document.body.classList.add("fx-go");clearTimeout(fxGo);fxGo=setTimeout(function(){document.body.classList.remove("fx-go")},260);
els.forEach(function(e){e.animate([{opacity:0,transform:from},{opacity:1,transform:"none"}],{duration:230,easing:"cubic-bezier(.2,.8,.25,1)"})})}
/* lz */
function lz(){var im=document.querySelectorAll("#view img");
 for(var i=0;i<im.length;i++){var x=im[i];if(x.getAttribute("data-lz"))continue;x.setAttribute("data-lz","1");
  var done=function(){var a=this.closest?this.closest(".art, .cimg, .pv-gal, .big"):null;this.classList.add("ok");if(a)a.classList.add("ok")};
  if(x.complete&&x.naturalWidth>0){done.call(x)}else{x.addEventListener("load",done,{once:true});x.addEventListener("error",done,{once:true})}}
 hsFx()}
/* hsFx */
function hsFx(){var h=document.querySelector("#view .hs");if(!h)return;var b=document.querySelector("#view .hsb");
 if(!h.__fx){h.__fx=1;
  var upd=function(){if(!b)return;var m=h.scrollWidth-h.clientWidth;if(m<=4){b.style.display="none";return}b.style.display="block";
   var w=Math.max(16,Math.round(100*h.clientWidth/h.scrollWidth)),pos=m?h.scrollLeft/m:0;b.firstElementChild.style.width=w+"%";b.firstElementChild.style.marginInlineStart=(pos*(100-w))+"%"};
  h.addEventListener("scroll",upd,{passive:true});
  h.addEventListener("pointerdown",function(e){if(e.pointerType!=="mouse")return;var sx=e.clientX,sl=h.scrollLeft;
   try{h.setPointerCapture(e.pointerId)}catch(x){}h.style.scrollSnapType="none";h.style.scrollBehavior="auto";
   var mv=function(ev){h.scrollLeft=sl-(ev.clientX-sx)};
   var up=function(){h.removeEventListener("pointermove",mv);h.removeEventListener("pointerup",up);h.style.scrollSnapType="";h.style.scrollBehavior="";upd()};
   h.addEventListener("pointermove",mv);h.addEventListener("pointerup",up)});
  addEventListener("resize",upd);h.__upd=upd}
 h.__upd&&h.__upd()}
/* tick */
function tick(){var el=$("#cd");if(!el)return;var n=new Date(),e=new Date(n);e.setHours(23,59,59,0);var s=Math.max(0,Math.floor((e-n)/1000)),f=function(x){return String(x).padStart(2,"0")};el.textContent="ينتهي خلال "+[Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(f).join(":")}
/* preload صور الرئيسية (أول ١٢ صورة منتج) — بتتحمّل والسبلاش لسه ظاهر */
var BOOTCAP=6000;
function preloadHome(){
 var P=(w().P||[]),urls=[],seen={};
 try{
  var bsl=w().bsList?w().bsList():[];
  var list=(bsl&&bsl.length?bsl:P);
  for(var i=0;i<list.length&&urls.length<12;i++){
   var u="";
   try{u=w().omdaImgUrl?w().omdaImgUrl(list[i].id,400):""}catch(e){}
   if(!u){try{u=(list[i]&&list[i].img)||""}catch(e){}}
   if(u&&!seen[u]){seen[u]=1;urls.push(u)}
  }
 }catch(e){}
 if(!urls.length)return Promise.resolve();
 return Promise.all(urls.map(function(u){return new Promise(function(res){var im=new Image();im.onload=im.onerror=function(){res()};im.src=u;setTimeout(res,BOOTCAP)})}));
}
/* bootCheck: السبلاش يفضل لحد ما صور الرئيسية تتحمّل (بسقف ٦ ثواني) */
function bootCheck(){if(BOOTD)return;
 var im=[].slice.call(document.querySelectorAll("#view img")).filter(function(x){return x.getBoundingClientRect().top<innerHeight*1.5}).slice(0,12);
 var dec=im.length?Promise.all(im.map(function(x){return (x.decode?x.decode():Promise.resolve()).catch(function(){})})):Promise.resolve();
 var pre=preloadHome();
 Promise.all([dec,pre]).then(bootDone,bootDone);
 setTimeout(bootDone,BOOTCAP)}
/* bootDone */
function bootDone(){if(BOOTD)return;BOOTD=true;var b=document.getElementById("boot");if(!b)return;b.classList.add("gone");setTimeout(function(){try{b.remove()}catch(e){}},420)}

/* اللي بيتنادى بعد كل رسم للشاشة — بنفس ترتيب render() الأصلية */
export function afterRender() {
  try { tick(); } catch (e) {}
  try { fxIn(); } catch (e) {}
  try { lz(); } catch (e) {}
  try { if (!w().S.pv && !w().PLOAD) bootCheck(); } catch (e) {}
}

export const fx = { fxIn, lz, hsFx, tick, bootCheck, bootDone, afterRender };
