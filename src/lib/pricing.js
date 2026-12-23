/* حسابات الفلوس: إجمالي السلة، شرائح الخصم، الشحن، الكوبون، النقاط، خصم الباكدج.
   منقولة حرفياً من الدوال tot و dg و qfix و cpnLeft في index.html الأصلي.
   الفرق الوحيد: المتغيرات العامة (S.cart, byId, DISC, FREE_SHIP, SHIP, PTS, cpnOn, ptsBal, pkgCartPct, pkgFreeShip, avl)
   بقت مدخلات (env / avl) بدل ما تتقرا من النطاق العام — فبقت دوال نقية تتختبر.
   مختبرة بمقارنة آلية ضد الأصل: tests/pricing.test.mjs */

/* env = { cart, usePts, byId, DISC, FREE_SHIP, SHIP, PTS, cpnOn, ptsBal, pkgCartPct, pkgFreeShip } */
export function computeTotals(env){var sub=0,n=0;for(var id in env.cart){sub+=env.byId(id).p*env.cart[id];n+=env.cart[id]}var dr=0;env.DISC.forEach(function(t){if(sub>=t[0])dr=t[1]});var ds=Math.round(sub*dr/100),net=sub-ds,ship=(!net||net>=env.FREE_SHIP)?0:env.SHIP;var c=env.cpnOn(sub),cds=0;if(c){if(c.type=="ship"){ship=0}else{cds=c.type=="pct"?Math.round(net*c.val/100):Math.min(c.val,net);if(c.max&&cds>c.max)cds=c.max;if(cds>net)cds=net}}
 var bal=env.ptsBal(),after=Math.max(0,net-cds),pd=0;
 var pct=env.pkgCartPct(),pds=pct?Math.round(after*pct):0,pay0=Math.max(0,after-pds);
 if(env.usePts&&bal>0&&pay0>0){var cap=Math.floor(pay0*(env.PTS.max/100));pd=Math.min(Math.round(bal*env.PTS.val),cap);if(pd<0)pd=0}
 var pay=Math.max(0,pay0-pd);
 if(env.pkgFreeShip())ship=0;
 return{sub:sub,n:n,dr:dr,ds:ds,cpn:c,cds:cds,ship:ship,pts:pd,pkgPct:pct,pkgDs:pds,earn:Math.floor(pay/Math.max(1,env.PTS.per)),all:pay+ship}}

export function dg(v){return String(v==null?"":v).replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).replace(/[۰-۹]/g,function(c){return c.charCodeAt(0)-1776}).replace(/\D/g,"").slice(0,6)}

/* avl(p): دالة الأصناف المتاحة (من التطبيق) */
export function qfix(p,raw,avl){var n=parseInt(dg(raw),10)||0,m=p.m,why="";if(n<m){n=m;why="min"}var mx=avl(p);if(mx>=m&&n>mx){n=mx;why="max"}return{q:n,why:why}}

export function cpnLeft(c){if(!c||!c.exp)return "من غير تاريخ انتهاء";var m=new Date(String(c.exp).length==10?c.exp+"T23:59:59":c.exp).getTime()-Date.now();if(m<=0)return "انتهى";var d=Math.floor(m/864e5),hh=Math.floor(m%864e5/36e5),mi=Math.floor(m%36e5/6e4);return d>0?("باقي "+d+" يوم و"+hh+" ساعة"):(hh>0?("باقي "+hh+" ساعة و"+mi+" دقيقة"):("باقي "+mi+" دقيقة"))}
