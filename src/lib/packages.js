/* الباكدجات: توافر المنتجات، ترتيب الأفضل، الخصم المتدرّج، الشحن المجاني، وخطة الباكدج على الميزانية.
   منقولة حرفياً من دوال pkg* في index.html الأصلي (19 دالة نقية). الجزء اللي بيرسم HTML أو بيعدّل السلة
   (pkgs, pkgHtml, pkgAdd, pkgShare, pkgBudget) لسه في الكود الأصلي لحد ما الشاشات تتحوّل.
   الفرق الوحيد: المتغيرات العامة (P, CATS, MOQ, PKGQ, BSIDS, BSC, S, byId, sold, PKG_FREESHIP) بقت بتيجي من env:
   getP, getCats, getBsIds, getBsc, sold, getMOQ, getPkgq/setPkgq (كمية كل صنف في الباكدج، بتتشارك مع الكود الأصلي)،
   getS, byId, getFreeShipMin.
   مختبرة بمقارنة آلية ضد الأصل: tests/packages.test.mjs */
export function createPackages(env){
function pkgAvail(){return env.getP().filter(function(p){return p&&p.active!==false&&!env.sold(p)})}

function pkgCatName(c){var f=env.getCats().filter(function(x){return x[0]==c})[0];return f?f[1]:c}

function pkgRank(p){
 var s=0;
 try{var i=(env.getBsIds()||[]).indexOf(p.id);if(i>-1)s+=6-Math.min(i,5)}catch(e){}
 try{var BSC=env.getBsc();if(BSC&&BSC[p.id])s+=Math.min(3,Math.round(BSC[p.id]/5))}catch(e){}
 if(p.bs)s+=3;
 if(p.o&&p.o>p.p)s+=1;
 if(!(p.s>0))s-=2;
 return s;
}

function pkgCats(){
 var seen={},o=[];pkgAvail().forEach(function(p){if(!seen[p.c]){seen[p.c]=1;o.push(p.c)}});
 return o.sort(function(a,b){return env.getCats().map(function(x){return x[0]}).indexOf(a)-env.getCats().map(function(x){return x[0]}).indexOf(b)});
}

function pkgCheapestIn(c){var l=pkgAvail().filter(function(p){return p.c==c}).sort(function(a,b){return a.p-b.p});return l[0]||null}

function pkgBestIn(c,maxPrice){
 var l=pkgAvail().filter(function(p){return p.c==c});if(!l.length)return null;
 var fit=maxPrice?l.filter(function(p){return p.p<=maxPrice}):[];
 var pool=(fit.length?fit:l).slice().sort(function(a,b){return (pkgRank(b)-pkgRank(a))||(((b.o&&b.o>b.p)?1:0)-((a.o&&a.o>a.p)?1:0))||(b.p-a.p)});
 return pool[0];
}

function pkgMedian(c){
 var l=pkgAvail().filter(function(p){return p.c==c}).map(function(p){return p.p}).sort(function(a,b){return a-b});
 if(!l.length)return 0;return l[Math.floor(l.length/2)];
}

function pkgKey(p){return String(p&&p.n||"").replace(/\s+/g," ").trim()}

function pkgMoq(p){var m=+((p&&p.m)||0)||env.getMOQ()[p.c]||1;return Math.max(1,Math.floor(m))}

function pkgQ(p){var q=Math.floor(+env.getPkgq()[p.id]||0);return q>0?Math.max(pkgMoq(p),q):pkgMoq(p)}

function pkgLine(p){return (+p.p||0)*pkgQ(p)}

function pkgTotal(l){return l.reduce(function(s,p){return s+pkgLine(p)},0)}

function pkgDisc(n){n=+n||0;return n>=8?0.12:n>=5?0.08:n>=3?0.05:0}

function pkgCartPct(){
 var S=env.getS();
 if(!S.pkg||!S.pkg.ids)return 0;
 var n=0;S.pkg.ids.forEach(function(id){if(S.cart[id])n+=S.cart[id]});
 return pkgDisc(n);
}

function pkgFreeShip(){
 var S=env.getS();
 if(!S.pkg||!S.pkg.ids)return false;
 var sub=0,has=false;S.pkg.ids.forEach(function(id){if(S.cart[id]&&env.byId(id)){sub+=env.byId(id).p*S.cart[id];has=true}});
 return has&&sub>=env.getFreeShipMin();
}

function pkgSetList(set){
 var cats=set.s||pkgCats(),out=[],used={};
 cats.forEach(function(c){var p=pkgBestIn(c,pkgMedian(c))||pkgCheapestIn(c);
  if(p&&!used[pkgKey(p)]){used[pkgKey(p)]=1;out.push(p)}});
 return out;
}

function pkgScale(list,budget){
 env.setPkgq({});
 if(!list||!list.length)return 0;
 var base=0;list.forEach(function(p){base+=(+p.p||0)*pkgMoq(p)});
 if(base>0&&budget>base){var mult=budget/base;list.forEach(function(p){env.getPkgq()[p.id]=Math.max(pkgMoq(p),Math.round(pkgMoq(p)*mult))})}
 var tot=pkgTotal(list),g=0;
 while(tot>budget&&g++<600){
  var idx=-1;list.forEach(function(p,i){if(pkgQ(p)>pkgMoq(p)&&(idx<0||pkgLine(p)>pkgLine(list[idx])))idx=i});
  if(idx<0)break;env.getPkgq()[list[idx].id]=pkgQ(list[idx])-1;tot=pkgTotal(list);
 }
 g=0;
 while(g++<600){
  var best=-1,cheap=0;
  list.forEach(function(p,i){if((+p.p||0)>0&&(!cheap||p.p<cheap)&&tot+p.p<=budget){best=i;cheap=p.p}});
  if(best<0)break;env.getPkgq()[list[best].id]=pkgQ(list[best])+1;tot=pkgTotal(list);
 }
 return tot;
}

function pkgCost(p){return (+p.p||0)*pkgMoq(p)}

function pkgBudgetPlan(budget){
 var cats=pkgCats(),cheapest=cats.map(pkgCheapestIn).filter(Boolean);
 var coverCost=cheapest.reduce(function(t,p){return t+pkgCost(p)},0),out=[],covered=[],missed=[],spend=0;
 if(budget<coverCost){
  cheapest.slice().sort(function(a,b){return a.p-b.p}).forEach(function(p){
   if(spend+pkgCost(p)<=budget){out.push(p);covered.push(p.c);spend+=pkgCost(p)}else missed.push(p.c);
  });
  spend=pkgScale(out,budget);
  return {list:out,covered:covered,missed:missed,coverCost:coverCost,spend:spend,short:true};
 }
 var per=Math.floor(budget/cats.length),usedName={};
 cats.forEach(function(c){
  var ch=pkgCheapestIn(c);if(!ch)return;
  var p=pkgBestIn(c,Math.max(per,ch.p))||ch;
  if(usedName[pkgKey(p)])p=ch;
  if(usedName[pkgKey(p)])return;
  if(spend+pkgCost(p)>budget)p=ch;
  if(spend+pkgCost(p)>budget){missed.push(c);return}
  usedName[pkgKey(p)]=1;out.push(p);covered.push(c);spend+=pkgCost(p);
 });
 /* بعد التغطية: نكمّل بأحسن المنتجات (الأكثر طلبًا وبعده الأعلى قيمة) — بحد أقصى صنفين من كل قسم
    وبحد أقصى ١٤ صنف في الباكدج، عشان تفضل باكدج مش دُفعة منتجات */
 var cap=Math.min(14,Math.max(8,cats.length+6)),perCat={};
 out.forEach(function(p){perCat[p.c]=1});
 pkgAvail().filter(function(p){return out.indexOf(p)<0})
  .sort(function(a,b){return (pkgRank(b)-pkgRank(a))||(b.p-a.p)})
  .forEach(function(p){
   if(out.length>=cap)return;
   if((perCat[p.c]||0)>=2)return;
   if(usedName[pkgKey(p)])return;
   if(spend+pkgCost(p)<=Math.max(budget*0.55,coverCost)){out.push(p);usedName[pkgKey(p)]=1;perCat[p.c]=(perCat[p.c]||0)+1;spend+=pkgCost(p)}
  });
 spend=pkgScale(out,budget);
 return {list:out,covered:covered,missed:[],coverCost:coverCost,spend:spend,short:false};
}

return {pkgAvail:pkgAvail,pkgCatName:pkgCatName,pkgRank:pkgRank,pkgCats:pkgCats,pkgCheapestIn:pkgCheapestIn,pkgBestIn:pkgBestIn,pkgMedian:pkgMedian,pkgKey:pkgKey,pkgMoq:pkgMoq,pkgQ:pkgQ,pkgLine:pkgLine,pkgTotal:pkgTotal,pkgDisc:pkgDisc,pkgCartPct:pkgCartPct,pkgFreeShip:pkgFreeShip,pkgSetList:pkgSetList,pkgScale:pkgScale,pkgCost:pkgCost,pkgBudgetPlan:pkgBudgetPlan}
}
