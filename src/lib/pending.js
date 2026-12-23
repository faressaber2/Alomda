/* قايمة الطلبات المعلّقة (أوفلاين): الطلب بيتحفظ على الجهاز الأول وبعدين بيترفع للسيرفر، وبيتعاد رفعه لحد ما ينجح
   (مهلة 15 ثانية، وتنبيه بعد 3 محاولات فاشلة، وخصم النقاط مرة واحدة بس). منقولة حرفياً من pendList / pendSave / pendAdd /
   pendDel / pendSend / flushPend / saveOrder في index.html الأصلي.
   env: PENDK ، PENDTRIES (كائن بيتعدّل في مكانه) ، PENDBUSY (+ setPENDBUSY) ، DB ، AU ، ME ، PTS ، firebase ،
        orderPayload ، ptsMove ، loadHist ، toast — بيتقروا وقت الاستدعاء.
   مختبرة بمقارنة آلية ضد الأصل (مع قاعدة بيانات وتايمر وهميين): tests/pending.test.mjs */
export function createPending(env){
function pendList(){try{return JSON.parse(localStorage.getItem(env.PENDK)||"[]")||[]}catch(e){return []}}

function pendSave(a){try{localStorage.setItem(env.PENDK,JSON.stringify(a))}catch(e){}}

function pendAdd(o){var a=pendList().filter(function(x){return x.id!==o.id});a.push(o);pendSave(a);return o}

function pendDel(id){pendSave(pendList().filter(function(x){return x.id!==id}))}

function pendSend(x){var pl=Object.assign({},x.payload,{createdAt:env.firebase.firestore.FieldValue.serverTimestamp()});
 var w=env.DB.doc("orders/"+x.id).set(pl),tm=new Promise(function(_,rej){setTimeout(function(){rej(new Error("timeout"))},15000)});
 return Promise.race([w,tm]).then(function(){
  if(x.payload&&x.payload.ptsU&&!x.ptsDone){try{env.ptsMove(-x.payload.ptsU)}catch(e){}}
  env.PENDTRIES[x.id]=0;pendDel(x.id);try{env.loadHist()}catch(e){}
  try{if(env.tgOrder)env.tgOrder(x.id,x.payload)}catch(e){}
 }).catch(function(e){var n=(env.PENDTRIES[x.id]||0)+1;env.PENDTRIES[x.id]=n;if(n===3){try{env.toast("الطلب لسه بيرفع للسيرفر — هنحاول تاني لحد ما يوصل")}catch(_){}}throw e})}

function flushPend(){if(env.PENDBUSY||!env.DB||!env.AU||!env.AU.currentUser||!env.ME||!env.ME.uid)return Promise.resolve(0);
 var a=pendList().filter(function(x){return x.uid===env.ME.uid});
 if(!a.length)return Promise.resolve(0);
 env.setPENDBUSY(1);
 return a.reduce(function(p,x){return p.then(function(){return pendSend(x).catch(function(){})})},Promise.resolve()).then(function(){env.setPENDBUSY(0);return a.length},function(){env.setPENDBUSY(0)})}

function saveOrder(t,nt){var ref=env.DB.collection("orders").doc(),pl=env.orderPayload(ref,t,nt);pendAdd({id:ref.id,uid:env.ME.uid,at:Date.now(),payload:pl});
 return env.DB.doc("orders/"+ref.id).set(Object.assign({},pl,{createdAt:env.firebase.firestore.FieldValue.serverTimestamp()})).then(function(){pendDel(ref.id);var used=(t.pts?Math.round(t.pts/Math.max(1,env.PTS.val)):0);if(used)env.ptsMove(-used);return ref})}

return {pendList:pendList,pendSave:pendSave,pendAdd:pendAdd,pendDel:pendDel,pendSend:pendSend,flushPend:flushPend,saveOrder:saveOrder}
}
