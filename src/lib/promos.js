/* الكوبونات والنقاط: التحقق من الكوبون (موقوف/منتهي/حد أدنى/مرة واحدة/أول طلب)، الكوبون الفعّال، رصيد النقاط، معدّل النقاط.
   منقولة حرفياً من cpnFacts و cpnUsedIn و cpnBlock و cpnOn و cpnWhy و ptsBal و ptsRate في index.html الأصلي.
   الجزء اللي بيكلّم Firebase أو بيعرض توست (myOrd, cpnCheckNow, cpnApply, ptsMove) لسه في الكود الأصلي.
   الفرق الوحيد: المتغيرات العامة (S, CPNS, ME, fmt, PTS) بقت بتيجي من env / مدخل.
   مختبرة بمقارنة آلية ضد الأصل: tests/promos.test.mjs */
/* ptsRate بتعدّل كائن PTS اللي بتاخده (زي الأصل بالظبط) وبترجّعه */
export function ptsRate(x,PTS){if(x&&x.pts){if(+x.pts.ppk>0)PTS.per=Math.max(1,Math.round((1000/(+x.pts.ppk))*100)/100);else if(+x.pts.per>0)PTS.per=+x.pts.per;if(+x.pts.val>0)PTS.val=+x.pts.val;if(+x.pts.max>0)PTS.max=+x.pts.max}return PTS}

export function createPromos(env){
function cpnFacts(){var S=env.getS();var a=(S.hist||[]).filter(function(o){return o.status!="cancelled"});return {hasOrders:a.length>0,used:false,a:a}}

function cpnUsedIn(c,a){return (a||[]).some(function(o){return String(o.cpn||"").toUpperCase()==String(c&&c.code||"").toUpperCase()})}

function cpnBlock(c,sub,f){if(!c)return "الكود مش موجود";if(c.active===false)return "الكوبون موقوف";if(c.exp&&Date.now()>new Date(String(c.exp).length==10?c.exp+"T23:59:59":c.exp).getTime())return "الكوبون انتهى";if(c.min&&sub<c.min)return "أقل قيمة للطلب "+env.fmt(c.min);if(!sub)return "السلة فاضية — ضيف أصناف الأول";if(c.once&&f&&f.used)return "الكوبون ده استخدمته قبل كده — مرة واحدة لكل عميل";if(c.first&&f&&f.hasOrders)return "الكوبون ده لأول طلب بس، وفيه طلبات قديمة على حسابك";return ""}

function cpnOn(sub){var S=env.getS();var c=S.cpn?env.getCPNS().filter(function(x){return String(x.code||"").toUpperCase()==String(S.cpn).toUpperCase()})[0]:null;if(!c)return null;if(c.active===false)return null;if(c.exp&&Date.now()>new Date(String(c.exp).length==10?c.exp+"T23:59:59":c.exp).getTime())return null;if(c.min&&sub<c.min)return null;if(c.once||c.first){var f=cpnFacts();f.used=cpnUsedIn(c,f.a);if(cpnBlock(c,sub,f))return null}return c}

function cpnWhy(sub){var S=env.getS();var c=S.cpn?env.getCPNS().filter(function(x){return String(x.code||"").toUpperCase()==String(S.cpn).toUpperCase()})[0]:null;var f=cpnFacts();f.used=cpnUsedIn(c,f.a);return cpnBlock(c,sub,f)}

function ptsBal(){var ME=env.getME();var v=ME&&ME.s?+ME.s.pts:0;return v>0?Math.round(v):0}

return {cpnFacts:cpnFacts,cpnUsedIn:cpnUsedIn,cpnBlock:cpnBlock,cpnOn:cpnOn,cpnWhy:cpnWhy,ptsBal:ptsBal}
}
