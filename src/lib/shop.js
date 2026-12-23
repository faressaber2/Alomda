/* المخزون والمنتجات والمشاركة والسلة وكاش الكتالوج وقايمة الأكثر مبيعاً + رسالة واتساب + رسايل أخطاء الدخول.
   منقولة حرفياً من index.html الأصلي:
     النقية (متصدّرة مباشرة): trk, sold, avl, stk, galList, shareURL, pwf
       + authErrMsg (نص الرسالة اللي كانت authErr بتعرضها) و waText (نص رسالة واتساب اللي كانت waOrder بتبنيها):
         الدالتين الأصليتين اتقسموا: الحساب هنا، وعرضه على الشاشة (aerr / window.open / الشيت) لسه في الكود الأصلي.
     جوه createShop(env): count, bsList, oById, addHist, readCatCache, writeCatCache, oEditTot
       env: S ، P ، BSIDS ، DISC ، oEdit (window.__oEdit) ، cpnOn ، catFix ، save ، setHF — بيتقروا وقت الاستدعاء.
   مختبرة بمقارنة آلية ضد الأصل: tests/shop.test.mjs */

export function trk(p){return typeof p.s=="number"}

export function sold(p){return trk(p)&&p.s<p.m}

export function avl(p){return trk(p)?(p.s<p.m?0:p.s):1/0}

export function stk(p){if(!trk(p)||sold(p))return sold(p)?'<span class="stk out">نفد</span>':"";return p.s<=(p.lw||p.m*2)?'<span class="stk lo">باقي '+p.s.toLocaleString("ar-EG")+' قطعة</span>':""}

export function galList(p){var a=[];if(p&&Array.isArray(p.imgs))a=p.imgs.filter(function(u){return typeof u=="string"&&u});if(p&&p.img&&a.indexOf(p.img)<0)a.unshift(p.img);return a}

export function shareURL(id){return location.origin+location.pathname+"#p-"+id}

export function pwf(w){w=String(w);while(w.length<6)w+="#";return w}

export function authErrMsg(e){var c=e&&e.code;return (c=="auth/weak-password"?"كلمة السر ضعيفة، اكتب ٤ أحرف على الأقل.":c=="auth/network-request-failed"?"مفيش اتصال بالنت.":c=="auth/too-many-requests"?"محاولات كتير، استنى شوية وجرّب تاني.":c=="auth/operation-not-allowed"?"فعّل Email/Password من Firebase.":c=="auth/user-disabled"?"الحساب موقوف، كلّمنا.":c=="permission-denied"?"قواعد قاعدة البيانات منعت التسجيل.":"حصلت مشكلة، جرّب تاني.")}

export function waText(n,ph,c,nt,snap,t){
 var L=["طلب جديد من تطبيق العمدة","العميل: "+(n||"—"),"الموبايل: "+(ph||"—")];
 if(c)L.push("العنوان: "+c);
 L.push("—————————");
 (snap||[]).forEach(function(x,i){L.push((i+1)+") "+x.n+" × "+x.q+" = "+((x.q||0)*(x.price||0))+" ج.م")});
 L.push("—————————");
 if(t&&t.cpn)L.push("كوبون: "+t.cpn.code+" (−"+((t.cds||0))+" ج.م)");
 L.push("الإجمالي: "+((t&&t.all)||0)+" ج.م");
 if(nt)L.push("ملاحظة: "+nt);
 return L.join("\n")
}

export function createShop(env){
function count(){var n=0;for(var k in env.S.cart)n+=env.S.cart[k];return n}

function bsList(){if(env.BSIDS&&env.BSIDS.length){var m={},o=[];env.P.forEach(function(p){m[p.id]=p});env.BSIDS.forEach(function(id){var p=m[id];if(p&&!sold(p))o.push(p)});if(o.length)return o}var a=env.P.filter(function(p){return p.bs&&!sold(p)});return a.length?a:env.P.filter(function(p){return !sold(p)}).slice(0,8)}

function oById(i){var o=(env.S.hist||[])[i];return o||null}

function addHist(o){env.S.hist=[o].concat((env.S.hist||[]).filter(function(x){return x.id!==o.id})).slice(0,10);env.setHF(null);env.save()}

function catCacheRaw(){try{var c=JSON.parse(localStorage.getItem("omda-pc2")||"null");return c&&c.list&&c.list.length?c:null}catch(e){return null}}
/* كاش الكتالوج: صالح ٣٠ يوم، والتحديث بيحصل بس لما نسخة السيرفر (pv) تتغيّر */
function readCatCache(){try{localStorage.removeItem("omda-pc");var c=catCacheRaw();if(c&&(Date.now()-(c.at||0))<2592000000){c.list.forEach(function(p){p.m=p.m||1;try{env.catFix(p)}catch(e){}});return c.list}}catch(e){}return null}
function catCachePv(){var c=catCacheRaw();return c?+c.pv||0:-1}
function catCacheAt(){var c=catCacheRaw();return c?+c.at||0:0}

function writeCatCache(list,pv){try{localStorage.setItem("omda-pc2",JSON.stringify({at:Date.now(),pv:pv||0,list:list}))}catch(e){}}

function oEditTot(items){
 var sub=0,n=0;items.forEach(function(it){sub+=it.price*it.q;n+=it.q});
 var dr=0;env.DISC.forEach(function(t){if(sub>=t[0])dr=t[1]});
 var ds=Math.round(sub*dr/100),net=sub-ds,c=env.cpnOn(sub),cds=0;
 if(c){cds=c.type=="pct"?Math.round(net*c.val/100):(c.type=="ship"?0:Math.min(c.val,net));if(c.max&&cds>c.max)cds=c.max;if(cds>net)cds=net}
 var ship=env.oEdit?Math.max(0,+env.oEdit.ship||0):0;
 return {sub:sub,n:n,dr:dr,ds:ds,cds:cds,ship:ship,all:Math.max(0,net-cds)+ship};
}

return {count:count,bsList:bsList,oById:oById,addHist:addHist,readCatCache:readCatCache,writeCatCache:writeCatCache,catCachePv:catCachePv,catCacheAt:catCacheAt,oEditTot:oEditTot}
}
