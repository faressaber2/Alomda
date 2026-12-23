/* fbauth — بلوك متنقل من src/legacy/app.js بنفس الكود والترتيب.
   init() بتتنادى من app.js في نفس مكان البلوك، والدوال بتتحط على window زي الأول. */

function claimOwner(uid){var d={name:"المالك",phone:OWNER,role:"owner"},b=DB.batch();b.set(DB.doc("meta/owner"),{uid:uid});b.set(DB.doc("admins/"+uid),d);return b.commit().then(function(){return loadAdmin().then(function(){return ADM.seedIfEmpty()}).catch(function(){toast("استورد المنتجات من تاب المنتجات")}).then(function(){return d})}).catch(function(){toast("حساب المالك ما اتفعّلش، راجع الرولس");return null})}
/* → src/lib/orders.js */ function nz(p){return window.__omda.orders.nz(p)}
/* → src/lib/orders.js */ function em(p){return window.__omda.orders.em(p)}
/* → src/lib/orders.js */ function fixCart(){return __or().fixCart()}
/* → src/lib/firebase.js */ function fetchShopDocs(uid){return __fb().fetchShopDocs(uid)}
/* → src/lib/firebase.js */ function loadShop(uid){return __fb().loadShop(uid)}
/* → src/lib/firebase.js */ function fbInit(){return __fb().fbInit()}
/* → src/lib/firebase.js */ function fbOn(){return __fb().fbOn()}
/* → src/lib/firebase.js */ function authOn(){return __fb().authOn()}
function defLC(){return [{id:2,emo:"\uD83D\uDD0C",label:"شواحن"},{id:1,emo:"\uD83C\uDFA7",label:"سماعات"},{id:3,emo:"\uD83D\uDD0B",label:"باور بانك"}]}
function loginCards(){var d=defLC(),a=(typeof LCARDS!=="undefined"&&LCARDS&&LCARDS.length==3)?LCARDS:[];return [0,1,2].map(function(i){var c=a[i]||{};return {id:d[i].id,emo:c.emo||d[i].emo,label:c.label||d[i].label,img:c.img||""}})}
function aerr(m,f){var e=$("#ae");if(!e)return;e.textContent=m||"";document.querySelectorAll(".au-f.bad").forEach(function(x){x.classList.remove("bad")});if(!m)return;var b=$("#ab"),c=$(".au-card");if(b)b.disabled=false;if(f&&$("#"+f))$("#"+f).parentNode.classList.add("bad");c.classList.remove("shake");void c.offsetWidth;c.classList.add("shake")}
/* → src/lib/shop.js */ function pwf(w){return window.__omda.shop.pwf(w)}
/* → src/lib/shop.js (authErrMsg) */ function authErr(e){aerr(window.__omda.shop.authErrMsg(e))}
/* → src/lib/firebase.js */ function doAuth(){return __fb().doAuth()}
/* → src/lib/firebase.js */ function saveShop(b){return __fb().saveShop(b)}

export function init() {
  if (window.__omdaFbAuthInited) return;
  window.__omdaFbAuthInited = 1;
  window.FB={apiKey:"AIzaSyB6xv1xMhMwwiiJiR0AxLGXrbvOxOlHqX4",authDomain:"yossef-7676e.firebaseapp.com",projectId:"yossef-7676e",appId:"1:57581586087:web:22c0d22a42ae31bf40bd82"};
  window.DB=null;
  window.AU=null;
  window.ME=null;
  window.OWNER="01040986955"; /* رقم المالك. كلمة السر مش بتتكتب هنا */;
  window.PAUSED=false;
  window.PAUSEMSG="";function ann(t,end){var e=document.getElementById("ann");if(!t){if(e)e.remove();return}if(!e){e=document.createElement("div");e.id="ann";var m=document.getElementById("app");m.parentNode.insertBefore(e,m)}e.textContent=t;var cd=end?new Date(String(end).length==10?end+"T23:59:59":end).getTime():0;if(cd>0){var s=document.createElement("span");s.id="anncd";s.style.cssText="display:block;font-size:12px;opacity:.85;margin-top:2px";e.appendChild(s);var up=function(){var x=document.getElementById("anncd");if(!x){clearInterval(window._annT);return}var m2=cd-Date.now();if(m2<=0){x.textContent="انتهى العرض";clearInterval(window._annT);return}var d=Math.floor(m2/864e5),hh=Math.floor(m2%864e5/36e5),mi=Math.floor(m2%36e5/6e4);x.textContent="باقي "+(d>0?d+" يوم و"+hh+" ساعة":(hh>0?hh+" ساعة و"+mi+" دقيقة":mi+" دقيقة"))};up();clearInterval(window._annT);window._annT=setInterval(up,30000)}};
  window.AI={phone:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',lock:'<rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',store:'<path d="M5 11.5V20h14v-8.500M3.500 9 5.500 4h13l2 5a2.8 2.8 0 0 1-5.6 0 2.8 2.8 0 0 1-5.8 0 2.8 2.8 0 0 1-5.6 0M10 20v-5h4v5"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500a7.500 7.500 0 0 1 15 0"/>',pin:'<path d="M12 21s7-6 7-11.500a7 7 0 0 0-14 0C5 15 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',eye:'<path d="M2 12s3.500-6.500 10-6.500S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M4 4l16 16"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.800 1.800M17.200 17.200 19 19M5 19l1.800-1.800M17.200 6.800 19 5"/>',moon:'<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>',ok:'<path d="M5 12.500 9.500 17 19 7.500"/>'};
  window.omdaIdToken=function(){try{return AU&&AU.currentUser?AU.currentUser.getIdToken():""}catch(e){return ""}};
  /* GUEST/AUTHV/NEW/FRESH/INTRO/AR/AD/ADSHOWN/GB/GD/FP/GP بقوا في src/react/store.js */
  if(fbOn())setTimeout(function(){if(!AR){AR=1;render(1)}},8000);
  /* Firebase بيرفض أقل من ٦ أحرف، فبنكمّل كلمة السر القصيرة لـ٦ داخليًا (كلمات السر الأطول زي ما هي) */
  /* خانة واحدة للدخول والتسجيل: نجرّب ندخل، ولو الرقم مش مسجّل نعمل حساب */
  window.claimOwner = claimOwner; window.nz = nz; window.em = em; window.fixCart = fixCart; window.fetchShopDocs = fetchShopDocs; window.loadShop = loadShop; window.fbInit = fbInit; window.fbOn = fbOn; window.authOn = authOn; window.defLC = defLC; window.loginCards = loginCards; window.aerr = aerr; window.pwf = pwf; window.authErr = authErr; window.doAuth = doAuth; window.saveShop = saveShop;
  window.FB = FB; window.DB = DB; window.AU = AU; window.ME = ME; window.OWNER = OWNER; window.PAUSED = PAUSED; window.PAUSEMSG = PAUSEMSG; window.AI = AI;
}

export { claimOwner, nz, em, fixCart, fetchShopDocs, loadShop, fbInit, fbOn, authOn, defLC, loginCards, aerr, pwf, authErr, doAuth, saveShop };
