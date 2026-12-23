/* hooks — بلوك متنقل من src/legacy/app.js بنفس الكود والترتيب.
   init() بتتنادى من app.js في نفس مكان البلوك، والدوال بتتحط على window زي الأول. */


export function init() {
  if (window.__omdaHooksInited) return;
  window.__omdaHooksInited = 1;
  /* ===== هوك للمساعد: بيانات المتجر اللي المساعد بيقرا منها ===== */
  window.omdaProducts=function(){return P};
  /* بانر إذن الإشعارات: المتصفح بيرفض طلب الإذن من غير ضغطة، فبنعرض بانر صغير
     أول مرة بس (لو الإذن لسه مش متحدد)، والزرار بينادي الطلب الأصلي في نفس اللحظة. */
  window.omdaPushAsk=function(){
    /* طلب الإشعارات من المتصفح نفسه، من غير أي واجهة من عندنا:
       بنحاول تلقائي أول ما التطبيق يفتح، ولو المتصفح رفض يطلعها من غير لمسة
       بنعيد الطلب عند أول لمسة أو تمرير من العميل. */
    try{
      if(!("Notification" in window))return;
      var sync=function(){try{
        if(Notification.permission==="granted"&&window.OneSignalDeferred){
          OneSignalDeferred.push(async function(OS){
            try{await OS.Notifications.requestPermission();
              if(window.ME&&ME.uid&&OS.login)await OS.login(String(ME.uid));
            }catch(e){}
          });
        }
      }catch(e){}};
      var req=function(){try{var p=Notification.requestPermission();if(p&&p.then)p.then(sync);else sync();}catch(e){}};
      if(Notification.permission==="default")req();
      else if(Notification.permission==="granted")sync();
      var evs=["pointerdown","touchstart","scroll","keydown","click"];
      var g=function(){
        evs.forEach(function(ev){window.removeEventListener(ev,g)});
        if(Notification.permission==="default")req();
      };
      evs.forEach(function(ev){window.addEventListener(ev,g,{passive:true})});
    }catch(e){}
  };
  /* إشعارات الويب (OneSignal) — بتشتغل بس لو ONESIGNAL_APP_ID متظبط على السيرفر */
  (function(){try{
   if(!window.fetch)return;
   fetch("/api/push?config=1",{cache:"no-store"}).then(function(r){return r.json()}).then(function(j){
    if(!j||!j.appId)return;
    window.OneSignalDeferred=window.OneSignalDeferred||[];
    OneSignalDeferred.push(function(OneSignal){
      try{
        OneSignal.init({appId:j.appId,serviceWorkerPath:"/OneSignalSDKWorker.js",allowLocalhostAsSecureOrigin:false,safari_web_id:undefined,promptOptions:{slidedown:{enabled:false,autoPrompt:false,prompts:[{type:"push",autoPrompt:false,text:{actionMessage:"فعّل الإشعارات عشان تعرف أول ما طلبك يتنقل",acceptButton:"فعّل",cancelButton:"بعدين",confirmMessage:"تم تفعيل الإشعارات ✅",cancelMessage:"",message:""}}]},slidedownPromptOptions:{enabled:false,text:{actionMessage:"فعّل الإشعارات عشان تعرف أول ما طلبك يتنقل",acceptButton:"فعّل",cancelButton:"بعدين"}},native:{enabled:false,autoPrompt:false}},autoResubscribe:false,notifyButton:{enable:false}}).then(function(){
          try{if(window.__osLogin)OneSignal.login(String(window.__osLogin))}catch(e){}
        }).catch(function(){});
      }catch(e){}
    });
    var sc=document.createElement("script");sc.src="https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";sc.defer=true;document.head.appendChild(sc);
   }).catch(function(){});
   setTimeout(function(){try{if(window.omdaPushAsk)omdaPushAsk()}catch(e){}},1500);
  }catch(e){}})();
  window.omdaCatName=function(id){return CN[id]||id};
  window.omdaImgUrl=function(id,w){try{var p=(window.omdaProducts?window.omdaProducts():[]).filter(function(x){return x.id===id})[0];if(!p)return "";w=w||300;var u=p.img||"";if(u&&/^https:\/\/res\.cloudinary\.com\/[^\/]+\/image\/upload\/(?![a-z]{1,3}_[^\/]*\/)/.test(u))u=u.replace("/image/upload/","/image/upload/f_auto,q_auto:good,c_fill,ar_1:1,w_"+w+"/");return u}catch(e){return ""}};
  window.omdaAddToCart=function(id){try{return add(id)}catch(e){return false}};
  window.omdaFmt=function(n){try{return fmt(n)}catch(e){return String(n)}};
  window.omdaStoreInfo=function(){
   var lo=null;
   try{var h=(S&&S.hist)||[];if(h.length){var o=h[0];lo={number:"#"+String(o.id||"").slice(-5).toUpperCase(),status:o.status||"",statusText:(OST&&OST[o.status])||"",total:o.total||0,date:new Date(o.t||Date.now()).toISOString().slice(0,10),items:(o.items||[]).slice(0,6).map(function(x){return {name:x.n,qty:x.q}}),itemsCount:(o.items||[]).length}}}catch(e){}
   return {whatsapp:WA,minOrder:MIN_ORDER,ship:SHIP,freeShip:FREE_SHIP,disc:(DISC||[]).map(function(t){return {min:t[0],pct:t[1]}}),lastOrder:lo}};
  window.omdaPushLogin=function(uid){try{window.__osLogin=uid;if(window.OneSignal&&OneSignal.login)OneSignal.login(String(uid)).catch(function(){})}catch(e){}};
}

export {  };
