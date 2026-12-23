/* محرك البحث (عربي/إنجليزي): تطبيع، مرادفات، تصحيح إملائي، موديلات الأجهزة، ترتيب النتائج.
   منقول حرفياً من الـ IIFE `SE` في index.html الأصلي، ومتحوّل لموديول مستقل بدل متغيرات عامة.
   التعديلات الوحيدة عن الأصل (والباقي سطر بسطر):
     1) اتلفّ جوه createSearchEngine(env) وبيرجّع نفس الواجهة {run, isModelQ, nrm}.
     2) المتغيرات العامة اللي كان بيقراها بقت بتيجي من env:
        BRD (قاموس الماركات) ، sold(p) ، getCats() ← CATS ، getBsIds() ← BSIDS ، getBsc() ← BSC
        (الأخيرين بيتقروا مع كل عملية بحث لأنهم بيتغيّروا بعد تحميل الأكثر مبيعاً).
   مختبر بمقارنة آلية ضد الأصل: tests/searchEngine.test.mjs */
export function createSearchEngine(env) {
var BRD=env.BRD,sold=env.sold;
var STOP={};
"عايز عاوز عايزه عاوزه محتاج محتاجه اريد ابغي ابغا اشتري هات هاتلي فين عندكم عندك عندنا ممكن لو سمحت فضلك من في علي الي مع و ب ل ده دي دا ايه اي كام بكام سعر اسعار for the and of with price buy want need".split(" ").forEach(function(w){STOP[w]=1});

function nrm(s){
 s=String(s==null?"":s).toLowerCase()
  .replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632})
  .replace(/[۰-۹]/g,function(c){return c.charCodeAt(0)-1776})
  .replace(/[\u064B-\u065F\u0670\u0640]/g,"")
  .replace(/[أإآٱ]/g,"ا").replace(/ء/g,"").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي")
  .replace(/پ/g,"ب").replace(/چ/g,"ج").replace(/ڤ/g,"ف").replace(/گ/g,"ك").replace(/ک/g,"ك").replace(/ی/g,"ي")
  .replace(/[^a-z0-9\u0621-\u064A]+/g," ")
  .replace(/([a-z\u0621-\u064A])\1{2,}/g,"$1")
  .replace(/(\d+)\s*(?:وات|واط|watts?|w)(?=\s|$)/g,"$1w")
  .replace(/(\d+)\s*(?:مللي امبير|ميلي امبير|مللي|ملي|ميلي|mah)(?=\s|$)/g,"$1mah")
  .replace(/(\d+)\s*(?:سم|cm)(?=\s|$)/g,"$1cm")
  .replace(/(\d+)\s*(?:متر|م|m|meters?)(?=\s|$)/g,"$1m")
  .replace(/(\d+)\s*h(?=\s|$)/g,"$1h")
  .replace(/\s+/g," ").replace(/^ | $/g,"");
 return s}

function stem(t){
 if(!/[\u0621-\u064A]/.test(t)){if(t.length>=6&&/[a-z]s$/.test(t)&&!/ss$/.test(t))t=t.slice(0,-1);return t}
 if(t.length>=6&&t.slice(0,2)=="لل")t=t.slice(2);
 else if(t.length>=5&&t.slice(0,2)=="ال")t=t.slice(2);
 if(t.length>=5&&t.slice(-2)=="ات")t=t.slice(0,-2);
 else if(t.length>=4&&t.slice(-1)=="ه")t=t.slice(0,-1);
 return t}

function tok(str){var n=nrm(str);if(!n)return[];var a=n.split(" "),o=[];for(var i=0;i<a.length;i++)if(a[i])o.push({r:a[i],s:stem(a[i])});return o}

/* المرادفات: العلامة ">" قبل الكلمة = بتتفهم في البحث بس (مش بتتحسب وصف للمنتج) */
var GROUPS=[
["charger",["شاحن","شارجر","شاجر","شواحن","charger","adapter","ادابتر","اداپتر","راس شاحن","فيشه شاحن","محول كهرباء",">شحن",">فيشه"]],
["cable",["كابل","كيبل","كابلات","cable","وصله","wire",">سلك",">اسلاك",">وايير"]],
["case",["جراب","جرابات","كفر","كفرات","كوفر","cover","case","cases","غطاء","غطا","غطوه","بامبر","bumper","جلد موبايل","غلاف","back cover","حافظه موبايل"]],
["screen",["واقي شاشه","واقي الشاشه","حامي شاشه","حمايه شاشه","سكرينه","سكرين","اسكرينه","اسكرين","screen protector","protector","لزقه شاشه"]],
["glass",["زجاج","زجاجي","glass","تمبرد","tempered"]],
["headphones",["سماعه","سماعات","هيدفون","هيدفونز","هنفري","هاند فري","هاندفري","ايربودز","اير بودز","ايربدز","airpods","earbuds","earphone","earphones","headphone","headphones","headset","هيدست"]],
["powerbank",["باور بانك","باوربانك","باور بنك","بور بانك","power bank","powerbank","بطاريه متنقله","بطاريه خارجيه","شاحن متنقل","شاحن محمول","بنك طاقه"]],
["watch",["ساعه","ساعه ذكيه","ساعات","smart watch","smartwatch","watch","سمارت واتش","سمارت ووتش","واتش"]],
["car",["عربيه","عربيات","سياره","سيارات","car","اتوموبيل"]],
["smart",["ذكي","ذكيه","smart","سمارت"]],
["wireless",["لاسلكي","لاسلكيه","wireless","وايرلس","ويرلس","بدون سلك","بلا سلك","من غير سلك","بدون كابل","من غير كابل"]],
["fast",["سريع","سريعه","fast","quick","فاست","سرعه"]],
["magnet",["مغناطيس","مغناطيسي","مغناطيسيه","magnetic","magnet","ماجنت","ماغنت","ماج سيف","magsafe"]],
["holder",["حامل","حاملات","ستاند","holder","stand","ماسك","قاعده"]],
["tripod",["ترايبود","تراي بود","tripod","سيلفي","selfie","ستاند تصوير"]],
["light",["اضاءه","انارة","light","led","لايت"]],
["bluetooth",["بلوتوث","بلوتوس","بلوتوت","bluetooth","blutooth","bt"]],
["mic",["ميكروفون","ميكرفون","ميك","مايك","mic","microphone"]],
["noise",["ضوضاء","عزل ضوضاء","نويز","noise","anc","كتم ضوضاء"]],
["clear",["شفاف","شفافه","clear","transparent","ترانسبرنت"]],
["shock",["مضاد للصدمات","ضد الصدمات","ضد الكسر","مقاوم للصدمات","shockproof","shock proof","armor","ضد الوقعه"]],
["silicone",["سيليكون","سيلكون","سيليكن","silicone","جل","gel","tpu"]],
["typec",["type c","typec","تايب سي","تايبسي","تايب c","usb c","يو اس بي سي"]],
["lightning",["لايتنج","لايتننج","لايتنينج","lightning","لاتنج"]],
["microusb",["micro usb","microusb","ميكرو usb","ميكرو يو اس بي","ميكرو"]],
["braided",["مجدول","مجدوله","braided","نايلون","nylon"]],
["sport",["رياضي","رياضيه","sport","sports","سبورت"]]
];
/* مفهوم القسم (بيتحسب للمنتجات اللي في القسم ده) */
var CATC={charge:["charger"],audio:["headphones"],buds:["headphones"],headph:["headphones"],neck:["headphones"],power:["powerbank"],cable:["cable"],smart:["smart"]};
var NUMFIRST={"ساع":1};

var FORMS={},MAXN=1;
function addForm(g,form,qo){var t=tok(form);if(!t.length)return;var k=t.map(function(x){return x.s}).join(" ");(FORMS[k]=FORMS[k]||[]).push({g:g,qo:!!qo});if(t.length>MAXN)MAXN=t.length}
GROUPS.forEach(function(G){G[1].forEach(function(f){var qo=f.charAt(0)==">";addForm(G[0],qo?f.slice(1):f,qo)})});
var BRN={};
try{if(typeof BRD!=="undefined")Object.keys(BRD).forEach(function(k){BRN[nrm(k)]=1;addForm("b:"+BRD[k],k);addForm("b:"+BRD[k],BRD[k])})}catch(e){}

function scan(ts,fq){
 var segs=[],i=0;
 while(i<ts.length){
  var hit=null,n,mx=Math.min(MAXN,ts.length-i);
  for(n=mx;n>=1;n--){
   var k=ts.slice(i,i+n).map(function(x){return x.s}).join(" "),L=FORMS[k];
   if(L){
    if(NUMFIRST[ts[i].s]&&i>0&&/^\d+$/.test(ts[i-1].r))continue;
    var gs=[];L.forEach(function(f){if(fq||!f.qo)gs.push(f.g)});
    if(gs.length){hit={n:n,g:gs};break}}}
  if(!hit){
   /* حرف جر ملزوق في الكلمة: بإضاءة، بميكروفون، للعربية */
   var w=ts[i].s;
   if(w.length>=4&&"بولفك".indexOf(w.charAt(0))>-1){
    var L2=FORMS[w.slice(1)];
    if(L2){var g2=[];L2.forEach(function(f){if(fq||!f.qo)g2.push(f.g)});if(g2.length)hit={n:1,g:g2}}}}
  if(hit){segs.push({i:i,n:hit.n,g:hit.g});i+=hit.n}else i++}
 return segs}
function gset(segs){var o={};segs.forEach(function(s){s.g.forEach(function(g){o[g]=1})});return o}

/* مسافة التعديل (Damerau) مع قطع مبكر */
function dl(a,b,mx){
 var la=a.length,lb=b.length;if(Math.abs(la-lb)>mx)return mx+1;
 var p2=null,p1=[],i,j;for(j=0;j<=lb;j++)p1[j]=j;
 for(i=1;i<=la;i++){
  var c=[i],mn=i;
  for(j=1;j<=lb;j++){
   var cost=a.charAt(i-1)===b.charAt(j-1)?0:1,v=Math.min(p1[j]+1,c[j-1]+1,p1[j-1]+cost);
   if(p2&&i>1&&j>1&&a.charAt(i-1)===b.charAt(j-2)&&a.charAt(i-2)===b.charAt(j-1))v=Math.min(v,p2[j-2]+1);
   c[j]=v;if(v<mn)mn=v}
  if(mn>mx)return mx+1;p2=p1;p1=c}
 return p1[lb]}

var NUM=/^(\d+)([a-z]*)$/;
function thr(L){return L<4?0:(L<6?1:2)}
/* تقييم تطابق كلمة البحث q مع كلمة المنتج t */
function tokScore(q,t,fz){
 var a=q.s,b=t.s;
 if(a===b)return[100,"x"];
 var nq=NUM.exec(q.r),nt=NUM.exec(t.r);
 if(nq&&nt){
  if(nq[1]===nt[1]){if(nq[2]===nt[2])return[100,"x"];if(!nq[2]||!nt[2])return[80,"x"]}
  return null}
 var la=a.length,lb=b.length,lat=!/[\u0621-\u064A]/.test(a);
 if(la>=2&&la<lb&&b.indexOf(a)===0)return[Math.max(70,86-(lb-la)*2),"p"];
 if(lb>=3&&lb<la&&a.indexOf(b)===0&&la-lb<=3)return[68,"p"];
 if(lb>=3&&la-lb===1&&"بولفك".indexOf(a.charAt(0))>-1&&a.slice(1)===b)return[66,"p"];
 if(la>=(lat?3:4)&&lb>la&&b.indexOf(a)>0)return[58,"s"];
 if(fz){var th=thr(Math.min(la,lb));if(th&&Math.abs(la-lb)<=th){var d=dl(a,b,th);if(d<=th)return[72-14*d,"f"]}}
 return null}

function bestTok(u,list,fz){
 var tot=null;
 for(var i=0;i<u.toks.length;i++){
  var q=u.toks[i],best=null;
  for(var j=0;j<list.length;j++){var r=tokScore(q,list[j],fz);if(r&&(!best||r[0]>best.sc))best={sc:r[0],k:r[1],via:list[j].r}}
  if(!best)return null;
  if(!tot||best.sc<tot.sc)tot=best}
 return tot}

/* فهرسة المنتج (بتتخزن وبتتجدد لوحدها لو الاسم/الوصف/القسم اتغير) */
var CACHE=typeof WeakMap!=="undefined"?new WeakMap():null;
function catLabel(id){var CATS=env.getCats();try{if(typeof CATS!=="undefined")for(var i=0;i<CATS.length;i++)if(CATS[i][0]==id)return CATS[i][1]}catch(e){}return""}
function build(p){
 var sig=[p.n,p.d,p.c,p.cm,p.id].join("\u0001"),c=CACHE&&CACHE.get(p);
 if(c&&c.sig===sig)return c;
 var d={sig:sig},nt=tok(p.n);
 d.n=nt;d.nc=gset(scan(nt,false));
 d.comp=nt.map(function(x){return x.r}).join("");
 var ct=tok(catLabel(p.c)),cc={};(CATC[p.c]||[]).forEach(function(g){cc[g]=1});
 d.cat={t:ct,c:cc};
 d.d=tok(p.d).slice(0,60);
 var cm=String(p.cm||"").replace(/(^|[,،\n;|])\s*(\*|الكل)\s*(?=$|[,،\n;|])/g,"$1");
 d.cm=tok(cm);
 d.id=String(p.id==null?"":p.id);
 if(CACHE)CACHE.set(p,d);
 return d}

/* تقسيم جملة البحث لوحدات (كلمة أو عبارة مفهومة) */
function units(q){
 var ts=tok(q),m=[],i;
 for(i=0;i<ts.length;i++){var t=ts[i],nx=ts[i+1];
  if(nx&&/^[a-z]$/.test(t.r)&&/^\d+$/.test(nx.r)){m.push({r:t.r+nx.r,s:t.r+nx.r});i++}else m.push(t)}
 ts=m;
 var segs=scan(ts,true),at={};segs.forEach(function(sg){at[sg.i]=sg});
 var U=[];i=0;
 while(i<ts.length){
  var sg=at[i];
  if(sg){U.push({toks:ts.slice(i,i+sg.n),g:sg.g});i+=sg.n}
  else{var t2=ts[i];if(!STOP[t2.r]&&!(t2.r.length==1&&!/\d/.test(t2.r)))U.push({toks:[t2],g:[]});i++}}
 return U}

/* مفهوم قريب بالإملاء (لكلمة مكتوبة غلط زي: شاجر، سماعا) */
function fuzzyG(u){
 if(u.toks.length!==1)return null;
 var q=u.toks[0].s,th=thr(q.length);if(!th)return null;
 var best=null,gs={};
 for(var k in FORMS){
  if(k.indexOf(" ")>-1||Math.abs(k.length-q.length)>th)continue;
  var d=dl(q,k,th);
  if(d<=th){if(!best||d<best.d){best={d:d,k:k};gs={}}if(d===best.d)FORMS[k].forEach(function(f){gs[f.g]=1})}}
 return best?{g:Object.keys(gs),via:best.k}:null}

function mdoc(u,d,fz,o){
 var best=null,i,r;
 function put(l,sc,k,via){if(!best||l>best.l||(l===best.l&&sc>best.sc))best={l:l,sc:sc,k:k,via:via}}
 for(i=0;i<u.g.length;i++)if(d.nc[u.g[i]]){put(3,u.fzv?80:92,"c",u.fzv);break}
 r=bestTok(u,d.n,fz);if(r)put(3,r.sc,r.k,r.via);
 if(d.cm.length){r=bestTok(u,d.cm,fz);if(r)put(3,r.sc*.92,r.k,r.via)}
 if(o.id&&u.toks.length==1&&u.toks[0].r===d.id&&/^\d+$/.test(d.id))put(3,100,"x");
 if(best)return best;
 for(i=0;i<u.g.length;i++)if(d.cat.c[u.g[i]]){put(2,80,"c",u.fzv);break}
 r=bestTok(u,d.cat.t,fz);if(r)put(2,r.sc*.85,r.k,r.via);
 if(best)return best;
 r=bestTok(u,d.d,fz);if(r)put(1,r.sc*.5,r.k,r.via);
 return best}

var ACCTOK=/^(حافظه|شنطه|منظم|واقي|سكرين|جراب|كفر|غطا|ستاند|حامل|ترايبود|كليب|ادابتر|راس|شنط)$/;
function run(list,q,o){
 var BSIDS=env.getBsIds(),BSC=env.getBsc();
 o=o||{};
 var meta={mode:"exact",fix:[]},res={list:[],meta:meta};
 if(o.id&&list){var qq=nrm(q);if(/^\d+$/.test(qq)){var ex=list.filter(function(p){return String(p.id)===qq});if(ex.length){res.list=ex;return res}}}
 var U=units(q);
 if(!U.length||!list||!list.length)return res;
 var docs=list.map(build),n=list.length,i,k;
 var qcomp=U.map(function(u){return u.toks.map(function(t){return t.r}).join("")}).join("");
 var M=U.map(function(u){
  var arr=docs.map(function(d){return mdoc(u,d,false,o)});
  if(!arr.some(Boolean)){
   var u2={toks:u.toks,g:u.g,fzv:null},fg=u.g.length?null:fuzzyG(u);
   if(fg){u2.g=fg.g;u2.fzv=fg.via}
   arr=docs.map(function(d){return mdoc(u2,d,true,o)});
   var bb=null;arr.forEach(function(m){if(m&&(!bb||m.sc>bb.sc))bb=m});
   if(bb&&bb.via)meta.fix.push({from:u.toks.map(function(t){return t.r}).join(" "),to:bb.via})}
  var mx=0;arr.forEach(function(m){if(m&&m.l>mx)mx=m.l});
  return{full:arr,top:arr.map(function(m){return m&&m.l===mx?m:null})}});
 var by=function(a,b){return b.sc-a.sc||a.i-b.i};
 function collect(pick){
  var strict=[],loose=[];
  for(i=0;i<n;i++){
   var d=docs[i],cnt=0,sc=0,all=true;
   var nmc=0;
   for(k=0;k<U.length;k++){var m=pick(M[k])[i];if(m){cnt++;sc+=m.sc*(m.l===3?1:m.l===2?.85:.6);if(m.l===3)nmc++}else all=false}
   var ph=qcomp.length>=4?d.comp.indexOf(qcomp):-1;
   if(ph>-1){all=true;sc+=(ph===0?50:16);if(cnt<U.length)cnt=U.length}
   if(!cnt)continue;
   if(!nmc&&ph<0)continue;
   if(d.n.length&&U[0].toks.length&&tokScore(U[0].toks[0],d.n[0],false))sc+=8;
   if(d.n.length){var _q0=U[0].toks[0],_f0=d.n[0];
    var _sm=function(a,b){if(!a||!b)return false;if(a===b)return true;if(a.length>=4&&b.indexOf(a)===0)return true;if(b.length>=4&&a.indexOf(b)===0)return true;return false};
    if(_q0&&_f0){var _ex=_f0.r===_q0.r?1:(_sm(_f0.s,_q0.s)?.6:0);if(_ex)sc+=10*_ex}
    if(_f0&&ACCTOK.test(_f0.r)&&!(_q0&&_sm(_f0.s,_q0.s)))sc-=8;
    sc+=Math.max(0,6-d.n.length)*.8}
   var p=list[i];
   if(p.bs)sc+=3;
   if(typeof BSIDS!=="undefined"&&BSIDS&&BSIDS.length){var _bi=-1;for(var _j=0;_j<BSIDS.length;_j++)if(String(BSIDS[_j])===String(p.id)){_bi=_j;break}
    if(_bi>-1)sc+=7-Math.min(6,_bi*.7);
    var _bc=(typeof BSC!=="undefined"&&BSC&&BSC[p.id])||0;if(_bc>1)sc+=Math.min(4,Math.log(_bc)*1.6)}
   if(o.stock&&typeof sold==="function"&&sold(p))sc-=25;
   (all?strict:loose).push({p:p,sc:sc,cnt:cnt,nm:nmc,i:i})}
  strict.sort(by);return{strict:strict,loose:loose}}
 var c1=collect(function(x){return x.top});
 if(!c1.strict.length&&U.length>1){var c2=collect(function(x){return x.full});if(c2.strict.length)c1=c2}
 if(c1.strict.length){res.list=c1.strict.map(function(x){return x.p});meta.mode=meta.fix.length?"typo":"exact"}
 else if(U.length>1){
  /* غلطة إملائية في عبارة من أكتر من كلمة (بور بنك = باور بانك) */
  var wf=fuzzyWhole(U);
  if(wf){
   var cw=collectWhole(wf,docs,list,o);
   if(cw.length){res.list=cw;meta.mode="typo";meta.fix=[{from:U.map(function(u){return u.toks.map(function(t){return t.r}).join(" ")}).join(" "),to:wf.via}];return res}}
  if(U.length<2)return res;
  var need=Math.ceil(U.length*.6),loose=c1.loose.filter(function(x){return x.cnt>=need&&x.nm>0});
  loose.sort(function(a,b){return b.cnt-a.cnt||b.sc-a.sc||a.i-b.i});
  res.list=loose.map(function(x){return x.p});meta.mode="close"}
 return res}

function fuzzyWhole(U){
 var c=U.map(function(u){return u.toks.map(function(t){return t.s}).join("")}).join(""),th=thr(c.length);
 if(!th||c.length<5)return null;
 var best=null,gs={};
 for(var k in FORMS){
  if(k.indexOf(" ")<0)continue;
  var kc=k.replace(/ /g,"");if(Math.abs(kc.length-c.length)>th)continue;
  var d=dl(c,kc,th);
  if(d<=th){if(!best||d<best.d){best={d:d,k:k};gs={}}if(d===best.d)FORMS[k].forEach(function(f){if(!f.qo)gs[f.g]=1})}}
 return best?{g:Object.keys(gs),via:best.k}:null}
function collectWhole(wf,docs,list,o){
 var out=[];
 docs.forEach(function(d,i){
  for(var j=0;j<wf.g.length;j++)if(d.nc[wf.g[j]]||d.cat.c[wf.g[j]]){out.push({p:list[i],i:i,sc:d.nc[wf.g[j]]?2:1});break}});
 out.sort(function(a,b){return b.sc-a.sc||a.i-b.i});
 return out.map(function(x){return x.p})}

/* هل جملة البحث اسم موديل موبايل؟ (حرف + رقم، زي: Samsung A15 / iphone 13) */
function isModelQ(q){
 var a=nrm(q).split(" ").filter(Boolean),L=false,D=false;
 if(!a.length)return false;
 for(var i=0;i<a.length;i++){var t=a[i];
  if(BRN[t]){L=true;continue}
  if(!/^[a-z0-9]+$/.test(t))return false;
  if(/^\d+$/.test(t)){D=true;continue}
  if(/^\d+(h|w|m|mah|cm)$/.test(t))continue;
  L=true;if(/\d/.test(t))D=true}
 return L&&D}

return{run:run,isModelQ:isModelQ,nrm:nrm}
}
