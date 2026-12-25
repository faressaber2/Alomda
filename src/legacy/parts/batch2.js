/* batch2 — دوال متنقلة من src/legacy/app.js بنفس الكود بالحرف. */
import { sizedUrl } from "../../lib/images.js";

function pkgShare(ids,title){
 var list=(ids||"").split(",").map(function(id){return byId(+id)}).filter(Boolean);
 if(!list.length)return;
 var tot=pkgTotal(list),pct=pkgDisc(list.length),off=Math.round(tot*pct),price=tot-off;
 var txt="*"+String(title||"باكدج")+"* من العمدة\n"+
  list.map(function(p){return "• "+p.n+" × "+pkgQ(p).toLocaleString("ar-EG")+" قطعة = "+fmt(pkgLine(p))}).join("\n")+
  "\n\nالسعر: "+fmt(price)+(off?" (بدل "+fmt(tot)+" — وفّرت "+fmt(off)+")":"")+
  (tot>=PKG_FREESHIP?"\nشحن مجاني":"")+
  "\nاطلبه من: "+location.origin;
 var num=String(typeof WA!=="undefined"?WA:"").replace(/\D/g,"");
 window.open("https://wa.me/"+(num?num:"")+"?text="+encodeURIComponent(txt),"_blank");
}
function copyTxt(t){var fb=function(){return new Promise(function(res,rej){var a=document.createElement("textarea");a.value=t;a.setAttribute("readonly","");a.style.cssText="position:fixed;top:0;left:0;opacity:0";document.body.appendChild(a);try{a.select()}catch(e){}try{var ok=document.execCommand("copy");document.body.removeChild(a);ok?res():rej(new Error("copy"))}catch(e){try{document.body.removeChild(a)}catch(x){}rej(e)}})};
 if(!(navigator.clipboard&&navigator.clipboard.writeText))return fb();
 return Promise.race([navigator.clipboard.writeText(t).catch(fb),new Promise(function(_,rej){setTimeout(function(){rej(new Error("slow"))},1500)})]).catch(fb)}
function oEditCalc(){
 var r=oEditRead();if(!r)return;var t=oEditTot(r.items);
 var e=$("#oetot");if(e)e.innerHTML='<div><span>المجموع</span><span>'+fmt(t.sub)+'</span></div>'+(t.ds?'<div class="sv"><span>خصم الكمية</span><span>− '+fmt(t.ds)+'</span></div>':"")+(t.cds?'<div class="sv"><span>خصم الكوبون'+(t.cpn&&t.cpn.max&&t.cds>=t.cpn.max?' (أقصى '+fmt(t.cpn.max)+')':'')+'</span><span>− '+fmt(t.cds)+'</span></div>':"")+'<div><span>الشحن</span><span>'+(t.ship?fmt(t.ship):"مجاني")+'</span></div><div class="t"><span>الإجمالي</span><span>'+fmt(t.all)+'</span></div>';
 var b=document.querySelector("[data-oesave]");if(b)b.classList.toggle("dis",!t.n);
}
function shareFallback(url){var s=$("#sheet");if(!s)return;s.innerHTML='<h2>لينك المنتج</h2><p>انسخ اللينك ده وابعته لأي حد.</p><input class="fld" id="slk" value="'+esc(url)+'" readonly dir="ltr" onclick="this.select()"><button data-close="1" style="display:block;width:100%;box-sizing:border-box;height:52px;margin-top:12px;border:0;border-radius:16px;background:var(--ac);color:var(--acink);font:800 16px Alexandria,Tahoma,sans-serif;cursor:pointer">تمام</button>';$("#ov").classList.add("show");s.classList.add("show");var i=$("#slk");if(i){try{i.focus();i.select()}catch(e){}}}
function pkgAdd(ids,btn){
 var n=0,ok=[];
 (ids||"").split(",").forEach(function(id){var p=byId(+id);if(p&&add(+id,pkgQ(p))){n++;ok.push(+id)}});
 if(n){S.pkg={ids:ok,at:Date.now()};save();
  var pct=pkgDisc(ok.length);
  toast("اتضاف "+n.toLocaleString("ar-EG")+" صنف للسلة"+(pct?" — خصم الباكدج "+Math.round(pct*100)+"٪":""));
  var pb=btn||document.querySelector('[data-pkgadd="'+ids+'"]');
  if(pb){pb.textContent="✓ اتضاف للسلة — افتح السلة";pb.setAttribute("data-pkgcart","1");pb.removeAttribute("data-pkgadd")}
 } else toast("مقدرناش نضيف الأصناف");
}
function rqLoad(k){if(!DB||!ME||!ME.uid)return;
 if(RQL[k]||RQD[k]===ME.uid)return;
 var nw=Date.now();if(RQERR[k]&&nw-RQERR[k]<60000)return;
 RQL[k]=1;
 DB.collection(k).where("uid","==",ME.uid).get().then(function(q){
  var a=[];q.forEach(function(d){var o=d.data()||{};o.id=d.id;if((o.status||"new")=="new"||o.status=="contacted")a.push(o)});
  a.sort(function(x,y){return rqMs(y)-rqMs(x)});
  RQ[k]=a[0]||null;RQD[k]=ME.uid;RQERR[k]=0;RQL[k]=0;
  if(S.tab==k)render()
 }).catch(function(){RQL[k]=0;RQERR[k]=Date.now()})}
function galHTML(p){var L=galList(p),inner=L.length>1?'<div class="gal" id="gal">'+L.map(function(u){return '<img src="'+esc(u)+'" alt="'+esc(p.n)+'" decoding="async">'}).join("")+'</div><div class="gald" id="gald">'+L.map(function(_,i){return '<i'+(i?'':' class="on"')+'></i>'}).join("")+'</div>':'<div class="big" style="--h:'+p.h+'">'+picFull(p)+'</div>';
 return '<div class="gwrap">'+inner+'<button class="gshare" data-share="'+p.id+'" aria-label="شارك المنتج" title="شارك المنتج">'+SHAREICON+'</button></div>'}
function oEditRead(){
 var o=window.__oEdit;if(!o)return null;
 var items=o.items.map(function(it){return{id:it.id,n:it.n,q:it.q,price:it.price}}),n=0;
 document.querySelectorAll("[data-oeq]").forEach(function(inp){var j=+inp.getAttribute("data-oeq");var q=parseInt(dg(inp.value),10)||0;if(q<0)q=0;if(items[j]){items[j].q=q;n+=q}});
 return {items:items.filter(function(x){return x.q>0}),n:n};
}
function ptsMove(delta){var uid=ME&&ME.uid;if(!uid||!delta||!DB)return Promise.resolve(0);var r=DB.doc("shops/"+uid);
 return DB.runTransaction(function(tr){return tr.get(r).then(function(d){var cur=d.exists?(+d.data().pts||0):0,to=Math.max(0,Math.round(cur+delta));tr.set(r,{pts:to},{merge:true});try{ME.s.pts=to}catch(e){}return to})}).catch(function(){return 0})}
function loadAdmin(){if(window.ADM)return Promise.resolve();if(ADMP)return ADMP;ADMP=new Promise(function(ok,no){var e=document.createElement("script");e.src="admin.js?v=124";e.onload=function(){if(window.ADM)ok();else{ADMP=null;no(new Error("adm"))}};e.onerror=function(){ADMP=null;no(new Error("adm"))};document.head.appendChild(e)});return ADMP}
function warmImgs(list){try{if(!("serviceWorker" in navigator)||!navigator.serviceWorker.controller)return;var u=[];(list||[]).forEach(function(x){if(!x)return;/* بنسخّن نفس الروابط اللي الشاشات بتطلبها بالظبط (مصغّرة) — الأصل 1200×1500 كان بيتخزّن كامل */if(x.img)u.push(sizedUrl(x.img,400));if(x.imgs&&x.imgs.length)x.imgs.forEach(function(g){if(g)u.push(sizedUrl(g,800))})});if(u.length){/* كل صور القايمة على دفعات — أول زيارة تحمّل الصور كلها في الخلفية */var CH=150;for(var i=0;i<u.length&&i<900;i+=CH)navigator.serviceWorker.controller.postMessage({type:"WARM",urls:u.slice(i,i+CH)})}}catch(e){}}
function useCatalog(list,src){if(!list||!list.length)return false;try{warmImgs(list)}catch(e){}list.forEach(function(p){p.m=p.m||1;catFix(p)});list.sort(function(x,y){return x.id-y.id});P=list;CACHED=true;PLOAD=false;PFAIL=false;try{window.__omdaCat=src||"cache"}catch(e){}fixCart();render();loadBest();return true}

export { pkgShare, copyTxt, oEditCalc, shareFallback, pkgAdd, rqLoad, galHTML, oEditRead, ptsMove, loadAdmin, warmImgs, useCatalog };
