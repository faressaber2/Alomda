/* الراوتر وزرار الرجوع (كان src/legacy/router.js) — ES module بيتشغّل مرة واحدة من الـ runtime.
   نفس المنطق بالحرف: كل شاشة/نافذة بتتسجل في تاريخ المتصفح، والرجوع بيرجّعك خطوة جوه التطبيق.
   اللي اتغيّر: مين بيشغّله — بقى startRouter() من src/legacy/boot.js بدل سكربت كلاسيك في الترتيب. */

export function startRouter() {
/* ---- زرار الرجوع في الموبايل ----
   كل صفحة أو نافذة بتتفتح بتتسجّل خطوة في تاريخ المتصفح، فزرار الرجوع يرجّعك خطوة جوه التطبيق.
   بنراقب الشاشة نفسها، فمش محتاج تضيف حاجة لو عملت زرار جديد. */

if(!window.history||!history.pushState)return;
try{history.scrollRestoration="manual"}catch(e){}
var H=history.state&&history.state.omda?history.state:null,wait=0,Y=0;
function Q(s){return document.querySelector(s)}
function admOn(){var a=Q("#adm");return !!a&&!a.hidden}
/* الشاشة اللي ظاهرة دلوقتي */
function read(){
if(Q("#view .splash"))return null;
var sh=Q("#sheet.show"),m=null,a=admOn();
if(sh){var hh=sh.querySelector("h2");m=sh.querySelector(".big")&&window.sp?"p:"+window.sp.id:sh.querySelector(".thm")?"themes":sh.querySelector(".cst")?"custom":sh.querySelector("#sn")?"ck":"sh:"+(hh?String(hh.textContent).replace(/\s+/g," ").trim().slice(0,28):"")}
if(!m&&window.__omdaAsstOpen&&window.__omdaAsstOpen())m="asst";
return {tab:window.S.tab,cat:window.S.cat,sub:window.S.sub,q:window.S.q,auth:window.authOn()?1:0,sheet:m,adm:a?(window.ADM&&window.ADM.tab?window.ADM.tab():""):null,mdl:a&&Q("#mdl.show")?1:0,u:window.ME?1:0,y:0}}
function key(s){
if(s.adm!=null)return "adm:"+s.adm+(s.mdl?"+mdl":"");
var k=s.auth?"auth":s.tab+(s.tab=="cats"?":"+s.cat:"")+(s.tab=="home"&&String(s.q).trim()?":q":"");
return k+(s.sheet?"+"+s.sheet:"")}
function over(s){return !!(s.sheet||s.mdl||(s.auth&&s.adm==null))}
function put(fn,s,i,t){var h={omda:1,s:s,i:i,t:t};history[fn](h,"","#"+s.tab);H=h}
window.__omdaRouterSync=function(){try{sync()}catch(e){}};
function sync(){
if(wait)return;
var s=read();if(!s)return;
if(!H){put("replaceState",s,0,[key(s)]);return}
var k=key(s),i=H.i,t=H.t.slice(0,i+1),old=H.s;
if(k===t[i]){s.y=old.y;if(JSON.stringify(s)!==JSON.stringify(old))put("replaceState",s,i,t);return}
var j=i>0?t.lastIndexOf(k,i-1):-1,closing=over(old)&&!over(s);
/* قفل نافذة أو رجوع من جوه التطبيق: نرجع في التاريخ بدل ما نزوّد خطوة */
if(j>-1&&(j===i-1||closing||(j===0&&k==="home"))){wait=setTimeout(function(){wait=0},1000);history.go(j-i);return}
if(closing||(old.u&&!s.u)){t[i]=k;put("replaceState",s,i,t);return}
old.y=(typeof scrollY==="number"?scrollY:0);put("replaceState",old,i,t);put("pushState",s,i+1,t.concat(k))}
/* رسم الشاشة المحفوظة */
function apply(t){
if(Q("#sheet.show"))window.closeSheet();
if(t.adm!=null){
if(window.ADM){if(!admOn()&&window.AD)window.ADM.open(window.AD);if(Q("#mdl.show")&&!t.mdl)window.ADM.cm();if(window.ADM.tab&&t.adm&&window.ADM.tab()!==t.adm)window.ADM.go(t.adm)}
return}
if(admOn()&&window.ADM)window.ADM.close();
if(t.auth){if(!window.ME&&!window.authOn()){AUTHV=true;GUEST=false;window.render(1)}}
else{var was=window.authOn();if(was&&!NEW){AUTHV=false;GUEST=true}
if(was||window.S.tab!==t.tab||(t.tab=="cats"&&window.S.cat!==t.cat)||(t.tab=="home"&&window.S.q!==t.q)){window.S.tab=t.tab;window.S.cat=t.cat;window.S.sub=t.sub;window.S.q=t.q;window.render(1);window.scrollTo(0,t.y||0)}}
var m=t.sheet;if(!m){if(window.__omdaAsstClose)window.__omdaAsstClose();return}
if(m==="themes")window.openThemes();else if(m==="custom")window.cuView();else if(m==="asst"){if(window.__omdaAsstOpenSheet)window.__omdaAsstOpenSheet()}else if(m.indexOf("p:")===0&&window.byId(+m.slice(2)))window.openSheet(+m.slice(2));else if(m.indexOf("sh:")===0)restoreSheet(m.slice(3))}
/* رجوع لشيت كان مفتوح (الباكدجات، الطلبات…) — بنرجّع آخر محتوى اتقفل */
function restoreSheet(k){
var s=window.__omdaSheetSnap,sh=Q("#sheet");if(!s||!s.h||s.k!==k||!sh)return;
sh.innerHTML=s.h;Q("#ov").classList.add("show");sh.classList.add("show")}
addEventListener("popstate",function(e){
var n=e.state;
if(wait){clearTimeout(wait);wait=0;if(n&&n.omda)H=n;sync();return}
if(!n||!n.omda)return;
var cur=read(),from=H?H.i:0;H=n;if(!cur)return;
var k=key(cur),back=n.i<from;
if(key(n.s)===k){if(back&&n.i>0)history.back();else sync();return}
apply(n.s);
var now=read();if(!now)return;
/* لو الرجوع اترفض (مثلاً تعديلات مخزون لسه ما اتحفظتش) نفضل مكاننا */
if(back&&key(now)===k){put("pushState",cur,n.i+1,n.t.slice(0,n.i+1).concat(k));return}
now.y=n.s.y;put("replaceState",now,n.i,n.t.slice(0,n.i).concat(key(now)))});
/* مفيش مستمع سكرول: بنقرا scrollY وقت الحفظ بس */
new MutationObserver(sync).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class","hidden"]});
sync();


}
