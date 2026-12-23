/* تجهيز الطلب والفاتورة: بيانات الطلب اللي بتتبعت للسيرفر، رقم الفاتورة، إصلاح بيانات الفاتورة القديمة،
   تطبيع رقم الموبايل (وإيميل الدخول)، تهريب HTML، مفتاح تخزين المستخدم، وتصحيح السلة حسب المتاح.
   منقولة حرفياً من orderPayload و invNo و invFix و nz و em و esc و ukey و fixCart في index.html الأصلي.
   النقية (invNo, invFix, nz, em, esc) متصدّرة مباشرة؛ والباقي جوه createOrders(env) لأنها بتقرا حالة عامة:
   env.ME / env.S / env.PTS / env.UKEY (بيتقروا وقت الاستدعاء) و env.byId / env.avl.
   مختبرة بمقارنة آلية ضد الأصل: tests/orders.test.mjs */

export function invNo(n){if(typeof n=="string"&&n)return n;return "INV-"+("00000"+n).slice(-5)}

export function invFix(o){
 o=o&&typeof o=="object"?o:{};
 var items=Array.isArray(o.items)?o.items:[];
 var lineSum=0;items.forEach(function(i){lineSum+=Math.round((+i.q||0)*(+i.price||0))});
 var sub=+o.sub||0;if(sub<=0)sub=lineSum;
 var ship=+o.ship||0,total=+o.total||0,disc=+o.disc||0;
 if(!disc){var gap=sub+ship-total;if(gap>0)disc=gap}
 if(!total)total=Math.max(0,sub-disc)+ship;
 return {id:o.id,t:o.t,status:o.status,shop:o.shop,inv:o.inv,items:items,sub:sub,disc:disc,ship:ship,total:total,paid:+o.paid||0,note:o.note};
}

export function nz(p){var d=String(p).replace(/[٠-٩۰-۹]/g,function(c){return c.charCodeAt(0)&15}).replace(/\D/g,"");if(d.length==12&&d.indexOf("20")==0)d="0"+d.slice(2);return d}

export function em(p){return nz(p)+"@wasla.app"}

export function esc(x){return String(x||"").replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

export function createOrders(env){

function orderPayload(ref,t,nt){return {uid:env.ME.uid,shop:env.S.shop,items:Object.keys(env.S.cart).map(function(id){var p=env.byId(id);return{id:p.id,n:p.n,q:env.S.cart[id],price:p.p}}),sub:t.sub,disc:t.ds+(t.cds||0)+(t.pts||0)+(t.pkgDs||0),cds:t.cds||0,pkgPct:(t.pkgPct||0),pkgDs:(t.pkgDs||0),ptsU:(t.pts?Math.round(t.pts/Math.max(1,env.PTS.val)):0),ptsD:(t.pts||0),ptsE:(t.earn||0),ptsA:0,ptsR:0,cpn:(t.cpn?t.cpn.code:""),cpnUse:(t.cpn?{code:t.cpn.code,at:Date.now(),uid:env.ME.uid,phone:(env.ME.s&&env.ME.s.phone)||(env.S.shop&&env.S.shop.p)||"",type:t.cpn.type||"pct",val:t.cpn.val||0,cds:t.cds||0}:null),ship:t.ship,total:t.all,note:nt,status:"new",inv:{no:"#"+String(ref.id).slice(-5).toUpperCase(),at:Date.now(),by:(env.ME.s&&env.ME.s.name)||"الموقع"}}}

function ukey(u){return env.UKEY+(u||"guest")}

function fixCart(){Object.keys(env.S.cart).forEach(function(id){var p=env.byId(id);if(!p){delete env.S.cart[id];return}var q=Math.min(env.avl(p),Math.max(p.m,+env.S.cart[id]||p.m));if(q<p.m)delete env.S.cart[id];else env.S.cart[id]=q})}

return {orderPayload:orderPayload,ukey:ukey,fixCart:fixCart}
}
