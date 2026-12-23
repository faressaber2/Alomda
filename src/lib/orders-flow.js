/* المرحلة ٤: الطلب والحساب والمكن والرسايل — اتنقلت من src/legacy/app.js لـ ES module.
   نفس الكود بالحرف، والفرق إن الحالة العامة بتيجي من env بـ getters/setters زي باقي الموديولات.
   الكود القديم لسه بيوصّلها من الجسور في app.js → window.__omda.ordersFlow.* */

export function createOrdersFlow(env) {
  function gSend(){var n=document.querySelector("#gn").value.trim(),p=document.querySelector("#gp").value.trim(),c=document.querySelector("#gc2").value.trim(),nt=document.querySelector("#gm").value.trim();if(!n||env.nz(p).length<10){env.toast("اكتب الاسم ورقم موبايل صحيح");return}
var pl=env.GP=="buy"?{k:"buy",t:"تمليك",pr:env.GB}:{k:"dep",t:"تأمين",pr:env.GD};
if(!env.DB||!env.AU){env.toast("مفيش اتصال بقاعدة البيانات، جرّب تاني");return}
if(!env.ME){env.toast("سجّل دخولك الأول عشان الطلب يوصل للإدارة");env.setAUTHV(true);env.setGUEST(false);env.render(1);env.scrollTo(0,0);return}
var b=document.querySelector("[data-gsend]");if(b){b.disabled=true;b.textContent="جاري الإرسال…"}
env.DB.collection("gedia").add({uid:env.ME.uid,name:n,phone:env.nz(p),city:c,plan:pl.k,price:pl.pr,note:nt,status:"new",createdAt:window.firebase.firestore.FieldValue.serverTimestamp()}).then(function(ref){if(b){b.disabled=false;b.textContent="ابعت الطلب"}["#gn","#gp","#gc2","#gm"].forEach(function(k){var e=document.querySelector(k);if(e)e.value=""});env.RQ.gedia={id:ref.id,status:"new",plan:pl.k,price:pl.pr,createdAt:{seconds:Math.floor(Date.now()/1000)}};env.RQD.gedia=env.ME.uid;env.RQERR.gedia=0;env.render();env.doneSheet("وصل طلب مكنة جيديا","اتسجل في لوحة الإدارة وهنتواصل معاك.","رقم الطلب #"+String(ref.id).slice(-5).toUpperCase())}).catch(function(e){if(b){b.disabled=false;b.textContent="ابعت الطلب"}env.toast(e&&e.code=="permission-denied"?"الطلب مش بيتسجل دلوقتي، جرّب تاني بعد شوية":"الطلب ماتبعتش، اتأكد من النت وجرّب تاني")})}

  function fSend(){var n=document.querySelector("#fn").value.trim(),p=document.querySelector("#fp").value.trim(),c=document.querySelector("#fc").value.trim(),nt=document.querySelector("#fm").value.trim();if(!n||env.nz(p).length<10){env.toast("اكتب الاسم ورقم موبايل صحيح");return}
if(!env.DB||!env.AU){env.toast("مفيش اتصال بقاعدة البيانات، جرّب تاني");return}
if(!env.ME){env.toast("سجّل دخولك الأول عشان الطلب يوصل للإدارة");env.setAUTHV(true);env.setGUEST(false);env.render(1);env.scrollTo(0,0);return}
var b=document.querySelector("[data-fsend]");if(b){b.disabled=true;b.textContent="جاري الإرسال…"}
env.DB.collection("fawry").add({uid:env.ME.uid,name:n,phone:env.nz(p),city:c,price:env.FP,note:nt,status:"new",createdAt:window.firebase.firestore.FieldValue.serverTimestamp()}).then(function(ref){if(b){b.disabled=false;b.textContent="ابعت الطلب"}["#fn","#fp","#fc","#fm"].forEach(function(k){var e=document.querySelector(k);if(e)e.value=""});env.RQ.fawry={id:ref.id,status:"new",price:env.FP,createdAt:{seconds:Math.floor(Date.now()/1000)}};env.RQD.fawry=env.ME.uid;env.RQERR.fawry=0;env.render();env.doneSheet("وصل طلب ماكينة فوري","اتسجل في لوحة الإدارة وهنتواصل معاك.","رقم الطلب #"+String(ref.id).slice(-5).toUpperCase())}).catch(function(e){if(b){b.disabled=false;b.textContent="ابعت الطلب"}env.toast(e&&e.code=="permission-denied"?"الطلب مش بيتسجل دلوقتي، جرّب تاني بعد شوية":"الطلب ماتبعتش، اتأكد من النت وجرّب تاني")})}

  function rqAsk(k){var o=env.RQ[k],s=document.querySelector("#sheet");if(!o||!s)return;
 s.innerHTML='<h2>إلغاء الطلب</h2><p>هتلغي طلب '+(k=="gedia"?"مكنة جيديا":"ماكينة فوري")+'؟ بعد الإلغاء تقدر تقدّم تاني في أي وقت.</p><button data-rqdo="'+env.esc(k)+'" style="display:block;width:100%;box-sizing:border-box;height:56px;border:0;border-radius:16px;background:#B3261E;color:#fff;font:800 17px Alexandria,Tahoma,sans-serif;cursor:pointer">أيوه، الغي الطلب</button><button data-close="1" style="display:block;width:100%;box-sizing:border-box;height:52px;margin-top:10px;border:2px solid #E4E6EE;border-radius:16px;background:#fff;color:#14182B;font:800 16px Alexandria,Tahoma,sans-serif;cursor:pointer">رجوع</button>';
 document.querySelector("#ov").classList.add("show");s.classList.add("show")}

  function rqCancel(k){var o=env.RQ[k],b=document.querySelector("[data-rqdo]");if(!o||!env.DB||(b&&b.disabled))return;
 if(b){b.disabled=true;b.textContent="بيلغي…"}
 env.DB.doc(k+"/"+o.id).update({status:"cancelled",cancelledAt:window.firebase.firestore.FieldValue.serverTimestamp(),cancelledBy:"customer"}).then(function(){
  env.RQ[k]=null;env.RQD[k]=null;env.RQERR[k]=0;env.closeSheet();env.toast("تم إلغاء الطلب");env.render()
 }).catch(function(e){if(b){b.disabled=false;b.textContent="أيوه، الغي الطلب"}
  env.toast(e&&e.code=="permission-denied"?"الطلب مش بيتلغي دلوقتي، كلّمنا على واتساب":"الطلب مالاتلغاش، اتأكد من النت وجرّب تاني")})}

  function oEditSave(i){
 var o=env.oById(i);if(!o)return;
 if(o.status!="new"){env.toast("التعديل متاح والطلب لسه «جديد» بس");return}
 var r=env.oEditRead();if(!r||!r.items.length){env.toast("سيب صنف واحد على الأقل");return}
 if(!env.DB){env.toast("مفيش اتصال بقاعدة البيانات، جرّب تاني");return}
 var t=env.oEditTot(r.items),b=document.querySelector("[data-oesave]");if(b){b.disabled=true;b.textContent="بيحفظ…"}
 env.DB.collection("orders").doc(o.id).update({items:r.items,sub:t.sub,disc:t.ds+t.cds,cds:t.cds,ship:t.ship,total:t.all,editedAt:Date.now(),editedBy:"customer"}).then(function(){
  o.items=r.items;o.sub=t.sub;o.disc=t.ds+t.cds;o.ship=t.ship;o.total=t.all;env.save();env.closeSheet();env.render();env.toast("اتحفظ التعديل — الإجمالي "+env.fmt(t.all));
 }).catch(function(e){
  if(b){b.disabled=false;b.textContent="حفظ التعديل"}
  env.toast(e&&e.code=="permission-denied"?"التعديل مش متاح من التطبيق دلوقتي — كلّمنا على واتساب":"مقدرناش نحفظ التعديل، جرّب تاني");
 });
}

  function oCancelDo(i){
 var o=env.oById(i);if(!o)return;
 if(!env.DB){env.toast("مفيش اتصال بقاعدة البيانات، جرّب تاني");return}
 var b=document.querySelector("[data-ocanceldo]");if(b){b.disabled=true;b.textContent="بيلغي…"}
 env.DB.collection("orders").doc(o.id).update({status:"cancelled",canceledAt:Date.now(),canceledBy:"customer"}).then(function(){
  o.status="cancelled";env.save();env.closeSheet();env.render();env.toast("اتلغى الطلب");
 }).catch(function(e){
  if(b){b.disabled=false;b.textContent="أيوه، الغيه"}
  env.toast(e&&e.code=="permission-denied"?"الإلغاء مش متاح من التطبيق دلوقتي — كلّمنا على واتساب":"مقدرناش نلغي الطلب، جرّب تاني");
 });
}

  function reorderItems(items){var ok=0,skip=0;
 items.forEach(function(x){var p=env.byId(x.id);if(!p||env.sold(p)){skip++;return}var q=Math.max(p.m,+x.q||p.m),w=Math.min(env.avl(p),Math.max(q,env.S.cart[p.id]||0));if(w<p.m){skip++;return}env.S.cart[p.id]=w;ok++});
 env.save();env.go("cart");env.toast(ok?("اتضاف "+ok.toLocaleString("ar-EG")+" صنف للسلة"+(skip?" · "+skip.toLocaleString("ar-EG")+" مش متاح دلوقتي":"")):"الأصناف دي مش متاحة دلوقتي")}

  function waOrder(n,ph,c,nt,snap,t){
 var url="https://wa.me/"+env.WAORD+"?text="+encodeURIComponent(window.__omda.shop.waText(n,ph,c,nt,snap,t));
 try{window.open(url,"_blank")}catch(e){}
 var sh=document.querySelector("#sheet");
 if(sh){sh.innerHTML='<div class="empty" style="padding:24px 8px"><div style="font-size:52px">💬</div><b>طلبك جاهز على واتساب</b>الخدمة مشغولة دلوقتي، فبنبعت طلبك على واتساب على طول ومش بنضيعه.<br><a class="more" href="'+env.esc(url)+'" target="_blank" rel="noopener">افتح واتساب وابعت الطلب</a></div>';document.querySelector("#ov").classList.add("show");sh.classList.add("show")}}

  function shareProduct(id){var p=env.byId(id);if(!p)return;var url=env.shareURL(p.id),txt=p.n+" — "+env.fmt(p.p)+" من العمدة";
 if(navigator.share){try{navigator.share({title:p.n,text:txt,url:url}).catch(function(){})}catch(e){}return}
 env.copyTxt(url).then(function(){env.toast("اتنسخ لينك المنتج")}).catch(function(){env.shareFallback(url)})}

  function cpnApply(){var el=document.querySelector("#cpnin");var v=el?String(el.value||"").trim().toUpperCase():"";
 if(!v){env.toast("اكتب كود الخصم الأول");try{if(el)el.focus()}catch(e){}return}
 var c=env.CPNS.filter(function(x){return String(x.code||"").toUpperCase()==v})[0];
 var t0=env.tot(),f=env.cpnFacts();f.used=env.cpnUsedIn(c,f.a);
 var why=env.cpnBlock(c,t0.sub,f);
 if(why){env.toast(why);return}
 env.S.cpn=c.code;env.save();
 var t1=env.tot();env.render();
 var msg;
 if(t1.cpn&&t1.cpn.type=="ship")msg=(t0.ship>0)?("شحن مجاني اتطبق 🚚 — وفرت "+env.fmt(t0.ship)):"الكوبون بيلغي الشحن، والشحن على الطلب ده مجاني أصلاً";
 else if(t1.cds>0)msg="تم تطبيق الكوبون 🎟️ خصم "+env.fmt(t1.cds);
 else msg="الكوبون اتسجل بس الخصم طلع ٠ ج.م — نسبته من قيمة الطلب دي أقل من جنيه";
 env.toast(msg)}

  function send(){var b=document.querySelector("[data-send]");if(b&&b.disabled)return;var n=document.querySelector("#sn").value.trim(),ph=document.querySelector("#sp2").value.trim(),c=document.querySelector("#sc").value.trim(),nt=document.querySelector("#sm").value.trim();if(!n||!ph){env.toast("اكتب اسم المحل ورقم الموبايل");return}
if(!env.DB){var _s0=Object.keys(env.S.cart).map(function(id){var p=env.byId(id);return{id:p.id,n:p.n,q:env.S.cart[id],price:p.p}});env.S.shop={n:n,p:ph,c:c};env.save();env.waOrder(n,ph,c,nt,_s0,env.tot());return}
if(!env.ME){env.toast("سجّل دخولك الأول عشان الطلب يوصل للإدارة");return}
env.S.shop={n:n,p:ph,c:c};env.S.last=JSON.parse(JSON.stringify(env.S.cart));env.save();var t=env.tot(),done=false,snap=Object.keys(env.S.cart).map(function(id){var p=env.byId(id);return{id:p.id,n:p.n,q:env.S.cart[id],price:p.p}});
if(env.S.cpn&&!t.cpn){var wy=env.cpnWhy(t.sub);if(b){b.disabled=false;b.textContent="أرسل الطلب"}env.toast(wy||"الكوبون مش هيتطبق على الطلب ده");env.S.cpn="";try{env.save()}catch(e){}try{env.closeSheet();env.render()}catch(e){}return}
if(b){b.disabled=true;b.textContent="جاري الإرسال…"}
function doSend(){var ref=env.DB.collection("orders").doc(),pl=env.orderPayload(ref,t,nt);
 env.pendAdd({id:ref.id,uid:env.ME.uid,at:Date.now(),payload:pl});
 fin(ref.id,false);
 try{env.flushPend()}catch(e){}}
function fin(id,slow){if(done)return;done=true;env.S.usePts=false;env.S.pkg=null;env.S.cpn="";env.addHist({id:id||("L"+Date.now()),t:Date.now(),cpn:(t.cpn?t.cpn.code:""),items:snap,total:t.all,sub:t.sub,disc:(+t.ds||0)+(+t.cds||0)+(+t.pkgDs||0)+(+t.pts||0),ship:t.ship,paid:0,status:"new"});env.S.cart={};env.save();env.render();if(slow){env.closeSheet();env.toast("الاتصال ضعيف — الطلب هيوصل أول ما النت يرجع، ماتبعتوش تاني")}else env.okSheet(id,+t.earn||0)}
if(t.cpn){var answered=0,ct=setTimeout(function(){if(answered)return;answered=1;doSend()},2500);
 env.cpnCheckNow(t.cpn,t.sub,function(r){if(answered)return;answered=1;clearTimeout(ct);if(r){env.S.cpn="";try{env.save()}catch(e){}if(b){b.disabled=false;b.textContent="أرسل الطلب"}env.toast(r);try{env.closeSheet();env.render()}catch(e){}return}doSend()})}else{doSend()}}

  function sendMsg(){var b=document.querySelector("[data-msgsend]");if(b&&b.disabled)return;var n=document.querySelector("#msn").value.trim(),p=document.querySelector("#msp").value.trim(),t=document.querySelector("#mst").value.trim();if(!n){env.toast("اكتب اسمك");return}if(env.nz(p).length<10){env.toast("اكتب رقم موبايل صحيح");return}if(!t){env.toast("اكتب رسالتك");return}
if(!env.DB){env.toast("مفيش اتصال بقاعدة البيانات، جرّب تاني");return}
if(b){b.disabled=true;b.textContent="جاري الإرسال…"}
var d={name:n,phone:env.nz(p),msg:t,status:"new",createdAt:window.firebase.firestore.FieldValue.serverTimestamp()};if(env.ME&&env.ME.uid)d.uid=env.ME.uid;if(env.S.shop&&env.S.shop.n)d.shop=env.S.shop;
env.DB.collection("msgs").add(d).then(function(ref){try{env.tgNotify("msg",ref.id,{name:n,phone:env.nz(p),msg:t,at:Date.now()})}catch(e){}env.doneSheet("وصلت رسالتك","وصلت للوحة الإدارة وهنرد عليك في أقرب وقت.","")}).catch(function(e){if(b){b.disabled=false;b.textContent="ابعت الرسالة"}env.toast(e&&e.code=="permission-denied"?"الرسالة مش بتتسجل دلوقتي، جرّب تاني بعد شوية":"الرسالة ماتبعتتش، اتأكد من النت وجرّب تاني")})}

  function delAccGo(){var b=document.querySelector("[data-delaccdo]");if(b&&b.disabled)return;
 if(!env.DB||!env.ME||!env.AU||!env.AU.currentUser){env.toast("سجّل دخولك الأول");return}
 if(b){b.disabled=true;b.textContent="بيحذف…"}
 var uid=env.ME.uid,u=env.AU.currentUser,fail=0;
 var jobs=[env.DB.doc("shops/"+uid).delete().catch(function(){fail++})];
 ["orders","fawry","gedia","msgs"].forEach(function(k){
  jobs.push(env.DB.collection(k).where("uid","==",uid).get().then(function(q){
   var ds=[];q.forEach(function(d){ds.push(d.ref.delete().catch(function(){fail++}))});
   return Promise.all(ds)}).catch(function(){fail++}))});
 Promise.all(jobs).then(function(){
  if(fail)throw {code:"omda/partial"};
  return u.delete()}).then(function(){
  env.clearState();env.resetAsst();if(env.AU)env.AU.signOut();env.setME(null);env.setGUEST(false);env.setAUTHV(false);env.setADSHOWN(0);var a=document.querySelector("#adm");if(a)a.hidden=true;env.closeSheet();env.toast("اتحذف حسابك وكل بياناته");env.render(1);env.scrollTo(0,0)
 }).catch(function(e){if(b){b.disabled=false;b.textContent="أيوه، احذف حسابي"}env.closeSheet();
  var c=e&&e.code;
  env.toast(c=="auth/requires-recent-login"?"لأمان حسابك: اعمل خروج ودخول تاني وبعدين احذف الحساب":c=="omda/partial"?"فيه بيانات ماتمسحتش، فالحساب لسه موجود. جرّب تاني أو كلّمنا على واتساب":"الحساب ماتحذفش، جرّب تاني أو كلّمنا على واتساب")})}

  return { send: send, sendMsg: sendMsg, delAccGo: delAccGo, gSend: gSend, fSend: fSend, rqAsk: rqAsk, rqCancel: rqCancel, oEditSave: oEditSave, oCancelDo: oCancelDo, reorderItems: reorderItems, waOrder: waOrder, shareProduct: shareProduct, cpnApply: cpnApply };
}
