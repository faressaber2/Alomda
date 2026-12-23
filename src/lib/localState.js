/* حفظ واستعادة حالة المستخدم المحلية (السلة، المفضلة، بيانات المحل، آخر طلب، السجل) في localStorage لكل حساب.
   منقولة حرفياً من clearState و loadState و save في index.html الأصلي — بما فيها ترحيل النسخة القديمة (مفتاح "omda").
   env: S ، ME ، LASTUID (+ setLASTUID) ، ukey(u) ، setHF(v) — بيتقروا وقت الاستدعاء.
   مختبرة بمقارنة آلية ضد الأصل: tests/localState.test.mjs */
export function createLocalState(env){
function clearState(){env.S.cart={};env.S.favs=[];env.S.shop={};env.S.last=null;env.S.hist=[];try{env.setHF(null)}catch(e){}}

function loadState(u){
clearState();
var raw=null;try{raw=localStorage.getItem(env.ukey(u))}catch(e){}
/* ترحيل النسخة القديمة: تتاخد بس لو صاحبها هو نفس الحساب اللي داخل */
if(!raw&&u){try{var old=JSON.parse(localStorage.getItem("omda")||"null");
if(old){var ph=String((old.shop&&old.shop.p)||"");if(ph&&env.ME&&env.ME.s&&String(env.ME.s.phone||"")===ph)raw=JSON.stringify(old);localStorage.removeItem("omda")}}catch(e){}}
if(raw){try{var sv=JSON.parse(raw);if(sv){env.S.cart=sv.cart||{};env.S.favs=sv.favs||[];env.S.shop=sv.shop||{};env.S.last=sv.last||null;env.S.hist=sv.hist||[]}}catch(e){}}
env.setLASTUID(u||null)}

function save(){try{localStorage.setItem(env.ukey(env.ME?env.ME.uid:env.LASTUID),JSON.stringify({cart:env.S.cart,favs:env.S.favs,shop:env.S.shop,last:env.S.last,hist:env.S.hist}))}catch(e){}}

return {clearState:clearState,loadState:loadState,save:save}
}
