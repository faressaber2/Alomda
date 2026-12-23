/* pending — بلوك متنقل من src/legacy/app.js بنفس الكود والترتيب.
   init() بتتنادى من app.js في نفس مكان البلوك، والدوال بتتحط على window زي الأول. */

var PENDK="omda-pend";
/* → src/lib/pending.js */ function pendList(){return __pd().pendList()}
/* → src/lib/pending.js */ function pendSave(a){return __pd().pendSave(a)}
/* → src/lib/pending.js */ function pendAdd(o){return __pd().pendAdd(o)}
/* → src/lib/pending.js */ function pendDel(id){return __pd().pendDel(id)}
function tgNotify(kind,id,fb){
 try{
  if(!id)return;
  var k="omda-tg-"+kind+"-"+id;
  try{if(localStorage.getItem(k))return}catch(e){}
  try{localStorage.setItem(k,"1")}catch(e){}
  fetch("/api/telegram-notify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:kind,id:id,fallback:fb||{}}),keepalive:true}).catch(function(){});
 }catch(e){}
}
function tgOrder(id,pl){
 var sh=(pl&&pl.shop)||{},its=(pl&&pl.items)||[];
 tgNotify("order",id,{shop:{n:sh.n||"",p:sh.p||"",c:sh.c||""},items:its.map(function(x){return{n:x.n,q:x.q,price:x.price}}),total:(pl&&pl.total)||0,ship:(pl&&pl.ship)||0,note:(pl&&pl.note)||"",cpn:(pl&&pl.cpn)||"",at:Date.now()});
}
var PENDBUSY=0,PENDTRIES={};
/* → src/lib/pending.js */ function pendSend(x){return __pd().pendSend(x)}
/* → src/lib/pending.js */ function flushPend(){return __pd().flushPend()}
/* → src/lib/pending.js */ function saveOrder(t,nt){return __pd().saveOrder(t,nt)}

export function init() {
  if (window.__omdaPendingInited) return;
  window.__omdaPendingInited = 1;
  /* ===== طابور الطلبات: التأكيد فورًا من الجهاز والرفع للسيرفر في الخلفية ===== */
  /* ===== إشعار تليجرام (طلبات + رسايل عملاء): في الخلفية — مايكسرش الحفظ أبدًا ===== */
  setInterval(function(){try{flushPend()}catch(e){}},20000);
  addEventListener("online",function(){try{flushPend()}catch(e){}});
  window.pendList = pendList; window.pendSave = pendSave; window.pendAdd = pendAdd; window.pendDel = pendDel; window.tgNotify = tgNotify; window.tgOrder = tgOrder; window.pendSend = pendSend; window.flushPend = flushPend; window.saveOrder = saveOrder;
  window.PENDK = PENDK; window.PENDBUSY = PENDBUSY; window.PENDTRIES = PENDTRIES;
}

export { pendList, pendSave, pendAdd, pendDel, tgNotify, tgOrder, pendSend, flushPend, saveOrder };
