/* batch4 — دوال متنقلة من src/legacy/app.js بنفس الكود بالحرف. */

function popAdd(q){q=String(q||"").trim();if(q.length<2)return;try{var a=popGet().filter(function(x){return x!==q});a.unshift(q);localStorage.setItem(POPK,JSON.stringify(a.slice(0,20)))}catch(e){}}
function leaveNew(){var u=AU.currentUser,fresh=NEW&&NEW.fresh;NEW=null;FRESH=null;if(!u){render(1);return}if(fresh)u.delete().catch(function(){return AU.signOut()});else AU.signOut()}
function rqMs(o){var t=o&&o.createdAt;if(!t)return 0;if(typeof t.toMillis=="function")return t.toMillis();if(t.seconds)return t.seconds*1000;if(typeof t=="number")return t;return 0}
function cpnCheckNow(c,sub,cb){if(!c){cb("");return}myOrd(function(a){if(!a){cb("");return}cb(cpnBlock(c,sub,{used:cpnUsedIn(c,a),hasOrders:a.length>0}))})}
function stitle(){var q=S.q.trim();return !q?"كل المنتجات":(SE.isModelQ(q)&&P.some(function(p){return fits(p,q,1)}))?"📱 كل اللي يخص جهازك":"نتائج البحث"}
/* → src/react/sheets (DelAccSheet) */ function delAccAsk(){if(!DB||!ME||!AU||!AU.currentUser){toast("سجّل دخولك الأول");return}oOpenR("delacc")}
function popGet(){try{var a=JSON.parse(localStorage.getItem(POPK)||"[]");return Array.isArray(a)?a:[]}catch(e){return[]}}
function ptsUse(){S.usePts=!S.usePts;save();render();if(S.usePts)toast("هتستخدم "+fmt(tot().pts)+" من نقاطك")}
function exitPV(){if(!S.pv)return false;S.pv=null;document.body.classList.remove("pvp");return true}
/* → src/react/sheets (DoneSheet) */ function doneSheet(t,x,sub){oOpenR("done",{t:t,x:x,sub:sub})}
/* → src/react/sheets (PkgsSheet) */ function pkgs(){PKGQ={};window.__pkgOut=null;oOpenR("pkgs")}
/* → src/lib/packages.js */ function pkgScale(list,budget){return __pk().pkgScale(list,budget)}
/* → src/lib/packages.js */ function pkgBudgetPlan(budget){return __pk().pkgBudgetPlan(budget)}
/* → src/lib/packages.js */ function pkgBestIn(c,maxPrice){return __pk().pkgBestIn(c,maxPrice)}

export { popAdd, leaveNew, rqMs, cpnCheckNow, stitle, delAccAsk, popGet, ptsUse, exitPV, doneSheet, pkgs, pkgScale, pkgBudgetPlan, pkgBestIn };
