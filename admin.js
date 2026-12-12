/* ============================================================
   العمدة — لوحة الإدارة الشاملة (v2)
   ============================================================ */
(function(){
"use strict";
var SEED=[
{id:1,n:"سماعة بلوتوث عازلة للضوضاء",p:1250,o:1600,e:"🎧",h:230,c:"audio",d:"بطارية ٣٠ ساعة وعزل ضوضاء فعّال، مناسبة للمكالمات والمشوار."},
{id:2,n:"شاحن سريع ٦٥ وات GaN",p:480,e:"🔌",h:45,c:"charge",d:"يشحن الموبايل واللابتوب بمخرجين Type-C وUSB."},
{id:3,n:"باور بانك ٢٠٠٠٠ مللي",p:690,o:850,e:"🔋",h:150,c:"power",d:"شحن سريع ٢٢ وات، شاشة تعرض نسبة البطارية."},
{id:4,n:"جراب سيليكون شفاف",p:120,e:"📱",h:200,c:"cases",d:"شفاف ضد الاصفرار، حواف مرتفعة تحمي الكاميرا."},
{id:5,n:"كابل Type-C مجدول ٢ متر",p:95,e:"🔗",h:280,c:"cable",d:"نايلون مجدول يتحمل الثني، شحن سريع ونقل بيانات."},
{id:6,n:"حامل موبايل مغناطيسي للعربية",p:210,e:"🚗",h:10,c:"car",d:"يتثبت على فتحة التكييف، مغناطيس قوي وثبات على المطبات."},
{id:7,n:"سماعة سلك بميكروفون",p:150,e:"🎵",h:330,c:"audio",d:"صوت واضح وزر للرد على المكالمات، العمدة Type-C."},
{id:8,n:"شاحن لاسلكي ١٥ وات",p:380,e:"✨",h:60,c:"charge",d:"يشحن الموبايل والسماعات من غير كابل."},
{id:9,n:"جراب مضاد للصدمات",p:220,e:"🛡️",h:120,c:"cases",d:"طبقتين تتحمل الوقعة من ارتفاع ٢ متر."},
{id:10,n:"ساعة ذكية رياضية",p:1450,o:1800,e:"⌚",h:260,c:"smart",d:"تتبع النبض والخطوات وإشعارات الموبايل على إيدك."},
{id:11,n:"ترايبود سيلفي بإضاءة",p:260,e:"🤳",h:30,c:"smart",d:"ثلاث درجات إضاءة وريموت بلوتوث للتصوير."},
{id:12,n:"واقي شاشة زجاج 9H",p:70,e:"🪟",h:180,c:"cases",d:"يمنع الخدوش ويحافظ على حساسية اللمس."}
];
var MOQ={1:6,2:10,3:6,4:20,5:20,6:12,7:12,8:10,9:20,10:5,11:10,12:50};
const $=i=>document.getElementById(i);
const E=x=>String(x==null?"":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const N=n=>Number(n||0).toLocaleString("ar-EG");
const r2=x=>Math.round((+x||0)*100)/100;
const F=n=>{n=r2(n);return N(Math.abs(n)>=1000?Math.round(n):n)+" ج.م"};
const num=v=>{const s=String(v==null?"":v).replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/٫/g,".").replace(/[,٬،\s]/g,"");const n=parseFloat(s);return isFinite(n)?n:NaN};
const TS=()=>firebase.firestore.FieldValue.serverTimestamp();
const INC=n=>firebase.firestore.FieldValue.increment(n);
const AUN=x=>firebase.firestore.FieldValue.arrayUnion(x);

/* ---------- الحالة العامة ---------- */
let ME=null,TAB="dash",DP=30,RP=30,RNG=null,PN=null,CM={},PMAP={},PQ=[];
/* الوضع المبسّط هو الافتراضي عند الكل، والاختيار بيتحفظ على الجهاز */
const SIMPLE=true,MORE=false;
const MAINT=["dash","orders","products","gedia","fawry"];
const C={},LT={},ERR={};let BDG={};
const V={};
const DC={spk:"#7C93FF",buds:"#4CC9F0",mobiles:"#12A36B",screens:"#FFB547",headph:"#9B5CFF",memory:"#FF6B81",stands:"#4CC9F0",neck:"#FF7BB5",misc:"#7C93FF",cases:"#7C93FF",charge:"#FFB547",audio:"#FF7BB5",power:"#3DDC9A",cable:"#9B5CFF",car:"#4CC9F0",smart:"#FF6B81"};
const ST=[["new","جديد"],["processing","قيد التجهيز"],["shipped","اتشحن"],["done","تم التسليم"],["cancelled","ملغي"]];
const SC={new:"#7C93FF",processing:"#FFB547",shipped:"#9B5CFF",done:"#3DDC9A",cancelled:"#FF6B81"};
const SS={approved:"مفعّل",blocked:"موقوف",walkin:"غير مسجّل"};
const GS=[["new","جديد"],["contacted","تم التواصل"],["done","تم التسليم"],["cancelled","ملغي"]];
const RS=[["pending","معلّق"],["done","تم الاستلام"],["rejected","مرفوض"]];
const RSN=["عيب في المنتج","منتج غلط","تالف في الشحن","زيادة عن الحاجة","أخرى"];
const PMS=["كاش","فودافون كاش","تحويل بنكي","إنستا باي","شيك"];
const EXC=["إيجار","مرتبات","شحن وتوصيل","مشتريات بضاعة","تسويق وإعلانات","كهرباء ومياه وإنترنت","صيانة","أخرى"];
const WD=["الأحد","الإثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"],BL=["صباحًا","ظهرًا","مساءً","ليلًا"];
const LK={order:["🧾","طلبات"],payment:["💵","دفعات"],return:["↩️","مرتجعات"],stock:["📦","مخزون"],product:["🛍️","منتجات"],expense:["💸","مصروفات"],customer:["👥","عملاء"],settings:["⚙️","إعدادات"],admin:["🛡️","مديرين"]};
const SVG=p=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const TABS=[["dash","نظرة عامة",SVG("<path d='M4 20V10M10 20V4M16 20v-8M22 20H2'/>"),"الرئيسية"],["orders","الطلبات",SVG("<rect x='4' y='3' width='16' height='18' rx='2'/><path d='M8 8h8M8 12h8M8 16h5'/>"),"المبيعات"],["coupons","الكوبونات",SVG("<path d='M3 12l9-9h8v8l-9 9-8-8z'/><circle cx='16' cy='8' r='1.4'/>"),"المبيعات"],["products","المنتجات",SVG("<path d='M5 8h14l-1 12H6L5 8z'/><path d='M9 8V6a3 3 0 016 0v2'/>"),"المنتجات"],["cust","العملاء",SVG("<circle cx='12' cy='8' r='4'/><path d='M4 21c0-4 4-6 8-6s8 2 8 6'/>"),"المبيعات"],["gedia","جيديا","<img class='tb' src='logos/geidea-logo.svg' alt='جيديا'>","الخدمات"],["fawry","فوري","<img class='tb' src='logos/fawry-logo.png' alt='فوري'>","الخدمات"],["settings","الإعدادات",SVG("<circle cx='12' cy='12' r='3'/><path d='M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2'/>"),"النظام"],["nt","إشعارات",SVG("<path d='M6 9a6 6 0 0112 0c0 6 2 7 2 7H4s2-1 2-7z'/><path d='M10 20a2 2 0 004 0'/>"),"النظام"],["assistant","المساعد الذكي",SVG("<path d='M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z'/>"),"الرئيسية"]];
const PERMS=TABS.filter(t=>t[0]!="admins"&&t[0]!="me");
const ALIAS={invoices:"orders",top:"cust",pts:"cust",cats:"settings",returns:"orders",collect:"orders"};
const GRP={invoices:"orders",returns:"orders",collect:"orders",reports:"orders",cats:"settings",top:"cust",msgs:"cust",pts:"cust",shops:"cust",logs:"settings",admins:"settings",me:"settings"};
const SUBS={orders:[["orders","الطلبات"],["collect","التحصيل"]],products:[["products","المنتجات"]],cust:[["cust","العملاء"],["top","كبار العملاء"],["msgs","الرسائل"],["pts","النقاط"]],settings:[["settings","عام"],["cats","الأقسام"],["logs","السجل"],["admins","المديرين"],["me","حسابي"]]};
const scrollOn=()=>{try{setTimeout(()=>{const c=$("dnav")||$("snav");if(!c)return;const a=c.querySelector(".on");if(a&&a.scrollIntoView)try{a.scrollIntoView({inline:"center",block:"nearest",behavior:"smooth"})}catch(e){}},60)}catch(e){}};
const subnav=()=>{let g=GRP[TAB]||TAB;if(!SUBS[g]){const k=Object.keys(SUBS).find(x=>(SUBS[x]||[]).some(y=>y[0]==TAB));if(k)g=k}const L=(SUBS[g]||[]).filter(x=>x[0]!="collect"||hasCollect()),v=$("v");if(!L||!v||L.length<2||v.querySelector(".dx-sb"))return;v.insertAdjacentHTML("afterbegin",`<div class="dx-sb">${L.map(([k,l])=>`<button class="${k==TAB?"on":""}" onclick="ADM.go('${k}')">${l}</button>`).join("")}</div>`)};
const hasCollect=()=>!!((C.settings||{}).collect);
const can=k=>!!ME&&(k=="me"||ME.role=="owner"||(k!="admins"&&!!(ME.perms&&(ME.perms[k]||(ALIAS[k]&&ME.perms[ALIAS[k]])||(k=="nt"&&ME.perms.settings)))));

/* ---------- أدوات ---------- */
const dstr=t=>{const d=new Date(t);return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)};
const dms=s=>{const p=String(s||"").split("-");if(p.length<3||!+p[0])return Date.now();return new Date(+p[0],+p[1]-1,+p[2],12,0,0).getTime()};
const fd=t=>new Date(t).toLocaleDateString("ar-EG",{day:"numeric",month:"short",year:"numeric"});
const fdt=t=>t?new Date(t).toLocaleString("ar-EG",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):"—";
const ago=t=>{const m=Math.floor((Date.now()-t)/6e4);if(m<1)return"دلوقتي";if(m<60)return"منذ "+N(m)+" دقيقة";const h=Math.floor(m/60);return h<24?"منذ "+N(h)+" ساعة":"منذ "+N(Math.floor(h/24))+" يوم"};
const tsd=o=>{const c=o&&o.createdAt;return c&&c.toDate?c.toDate():(typeof c=="number"?new Date(c):new Date(0))};
const sid=id=>"#"+String(id).slice(-5).toUpperCase();
const wa=(p,m)=>nz(p).length<10?"#":"https://wa.me/20"+nz(p).slice(1)+(m?"?text="+encodeURIComponent(m):"");
const tel=p=>nz(p).length<10?"#":"tel:+20"+nz(p).slice(1);
const oById=id=>(C.orders||[]).find(o=>o._id==id);
const rById=id=>(C.returns||[]).find(r=>r._id==id);
const pById=id=>PMAP[id];
const costOf=id=>CM[id];
const shopDoc=id=>(C.shops||[]).find(s=>s._id==id);
const ok=o=>o.status!="cancelled";
const drat=o=>o&&o.sub?(o.disc||0)/o.sub:0;
const retsOf=oid=>(C.returns||[]).filter(r=>r.oid==oid&&r.status=="done");
const retVal=oid=>retsOf(oid).reduce((s,r)=>s+(r.total||0),0);
const due=o=>r2((o.total||0)-retVal(o._id)-(o.paid||0));
const isRec=o=>ok(o)&&(o.status=="shipped"||o.status=="done");
const ckey=o=>{const s=o.shop||{};return o.uid||nz(s.p)||s.n||"?"};
const stn=k=>(ST.find(x=>x[0]==k)||[0,k])[1];
const sst=p=>{if(typeof p.s!="number")return"un";const m=p.m||1;return p.s<m?"out":p.s<=(p.lw||m*2)?"low":"ok"};
const SSN={ok:"متوفر",low:"قليل",out:"نفد",un:"غير متتبع"};
const SSC={ok:"ok",low:"warn",out:"err",un:""};
const beep=()=>{try{const a=new(window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=880;g.gain.value=.08;o.start();setTimeout(()=>{o.stop();a.close()},220)}catch(e){}};
const csv=(name,rows)=>{const c="﻿"+rows.map(r=>r.map(x=>'"'+String(x==null?"":x).replace(/"/g,'""')+'"').join(",")).join("\r\n"),a=document.createElement("a");a.href=URL.createObjectURL(new Blob([c],{type:"text/csv;charset=utf-8"}));a.download=name+"-"+dstr(Date.now())+".csv";document.body.appendChild(a);a.click();a.remove();toast("اتصدّر "+N(rows.length-1)+" صف")};
const copyTxt=t=>{try{navigator.clipboard.writeText(t).then(()=>toast("اتنسخ"),()=>toast("النسخ مش مدعوم"))}catch(e){toast("النسخ مش مدعوم")}};
const printDoc=(title,body)=>{const html='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+E(title)+'</title><style>'+PCSS+'</style><style>html,body{max-width:100%;overflow-x:hidden}table{width:100%!important;table-layout:fixed}th,td{padding:6px 4px!important;font-size:12.5px!important;white-space:normal!important;word-break:break-word;overflow-wrap:anywhere}th:nth-child(1),td:nth-child(1){width:42%}th:nth-child(2),td:nth-child(2){width:14%}th:nth-child(3),td:nth-child(3){width:22%}th:nth-child(4),td:nth-child(4){width:22%}.r{max-width:100%}.sh{max-width:100%;overflow-x:hidden}</style></head><body>'+body+'</body></html>';
 /* الطباعة بتفتح جوه التطبيق (شيت كامل) بدل تاب جديد، عشان ما نخرجش العميل من الـPWA */
 const old=document.getElementById("prnov");if(old)old.remove();
 const d=document.createElement("div");d.id="prnov";
 d.innerHTML='<div class="prnbar"><button id="prnpdf" type="button">🖨️ حفظ PDF</button><button id="prnback" type="button">✕ رجوع</button></div><iframe id="prnfr" title="'+E(title)+'"></iframe>';
 document.body.appendChild(d);document.body.classList.add("invopen");
 const fr=d.querySelector("#prnfr");fr.srcdoc=html;
 const shut=()=>{try{d.remove()}catch(e){}document.body.classList.remove("invopen")};
 d.querySelector("#prnback").onclick=shut;
 d.querySelector("#prnpdf").onclick=()=>{try{fr.contentWindow.focus();fr.contentWindow.print()}catch(e){toast("الطباعة مش متاحة هنا، جرّب من متصفح تاني")}};
};
const PCSS="*{box-sizing:border-box}body{font:14px/1.7 Tahoma,Arial,sans-serif;color:#14182B;margin:0;padding:24px;max-width:780px;margin:0 auto}h1{margin:0;font-size:26px}h2{font-size:18px;margin:16px 0 6px}table{width:100%;border-collapse:collapse;margin:12px 0}th,td{border:1px solid #cfd4e6;padding:7px 10px;text-align:right}th{background:#eef1fa}.top{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #1B2A5C;padding-bottom:12px;margin-bottom:12px}.mut{color:#666D88}.tot td{font-weight:700;background:#f6f8fd}.sg{display:flex;justify-content:space-between;margin-top:50px}.sg div{border-top:1px solid #999;padding-top:6px;width:40%;text-align:center}@media print{body{padding:0}}";

/* ---------- تحميل البيانات ---------- */
const ORDERED={orders:1,returns:1,expenses:1,logs:1,stockLog:1,gedia:1,fawry:1,msgs:1};
const LIM={orders:1000,returns:500,expenses:600,logs:100,stockLog:400,gedia:300,fawry:300,msgs:400};
const PCK="adm-pc3",PCTTL=10*60*1000;
const pcSave=()=>{try{localStorage.setItem(PCK,JSON.stringify({at:Date.now(),l:C.products||[]}))}catch(e){}};
const pcLoad=()=>{try{const o=JSON.parse(localStorage.getItem(PCK)||"null");if(o&&o.l&&o.l.length&&Date.now()-(o.at||0)<PCTTL){const l=o.l;l.forEach(catFix);l.sort((a,b)=>a.id-b.id);C.products=l;PMAP={};l.forEach(p=>PMAP[p.id]=p);LT.products=Date.now();return true}}catch(e){}return false};
const useSnap=()=>fetch("./catalog.json",{cache:"no-store"}).then(r=>r.json()).then(o=>{const l=(o&&o.products)||[];if(!l.length)throw 0;l.forEach(catFix);l.sort((a,b)=>a.id-b.id);C.products=l;PMAP={};l.forEach(p=>PMAP[p.id]=p);delete ERR.products;try{SNAPB=(o&&o.at)||1}catch(e){}try{warnUpd();authGate()}catch(e){}});
const DS={};let SNAPB=null;let ADMW=0;
/* الأدمن شايف الكتالوج الثابت (catalog.json) والـFirestore فاضي: أول تعديل بيكتب الكتالوج كله في Firestore
   وبعدها التعديل نفسه، فالمتجر بيفضل شايف كل المنتجات وأي تعديل بيظهر فورًا */
const snapSeedBatch=b=>{if(!SNAPB)return; (C.products||[]).forEach(p=>{const x=Object.assign({},p);delete x._id;if(!(+x.id>0))return;b.set(DB.doc("products/"+x.id),x,{merge:true})})};
const snapSeed=()=>{if(!SNAPB)return Promise.resolve();const b=DB.batch();snapSeedBatch(b);return b.commit().then(()=>{SNAPB=null;try{warnUpd()}catch(e){}})};
/* تجهيز تلقائي: أول ما كولكشن المنتجات يبان فاضي، بنكتب الكتالوج في قاعدة البيانات مرة واحدة،
   وبعدها الشغل كله من قاعدة البيانات عادي — من غير أي تنبيه تقني للمستخدم */
let SEEDED=0;
const autoSeedProd=()=>{if(SEEDED||!SNAPB)return Promise.resolve(false);SEEDED=1;return snapSeed().then(()=>{try{bumpPV()}catch(e){};try{alog("product","تجهيز المنتجات في قاعدة البيانات ("+N((C.products||[]).length)+" منتج)")}catch(e){};try{flush()}catch(e){};try{inv("products")}catch(e){};setTimeout(()=>{try{refresh()}catch(e){}},80);return true}).catch(()=>false)};
const more=n=>{if(!DB)return;let q=DB.collection(n);if(ORDERED[n])q=q.orderBy("createdAt","desc");if(DS[n])q=q.startAfter(DS[n]);q=q.limit(LIM[n]||100);
 q.get().then(s=>{if(!s.size){toast("مفيش المزيد");return}const l=[];s.forEach(d=>{const x=d.data();x._id=d.id;l.push(x)});DS[n]=s.docs[s.docs.length-1]||null;C[n]=(C[n]||[]).concat(l);
  if(n=="products"){l.forEach(catFix);C[n].sort((a,b)=>a.id-b.id);l.forEach(p=>PMAP[p.id]=p);pcSave()}
  LT[n]=Date.now();refresh()}).catch(()=>toast("تعذّر تحميل المزيد"))};
const ld=n=>{
 if(n=="settings")return DB.doc("settings/main").get().then(d=>{C.settings=d.exists?d.data():{};if(C.settings.cats){useCats(C.settings.cats);(C.products||[]).forEach(catFix)}delete ERR[n]}).catch(e=>{C.settings=C.settings||{};ERR[n]=e.code||"err"}).then(()=>{LT[n]=Date.now()});
 let q=DB.collection(n);if(ORDERED[n])q=q.orderBy("createdAt","desc");if(LIM[n])q=q.limit(LIM[n]);
 return q.get().then(s=>{DS[n]=s.docs[s.docs.length-1]||null;const l=[];s.forEach(d=>{const x=d.data();x._id=d.id;l.push(x)});C[n]=l;delete ERR[n];
  if(n=="products"&&!l.length){return useSnap().then(()=>autoSeedProd()).catch(()=>{})}
  if(n=="products"){l.forEach(catFix);l.sort((a,b)=>a.id-b.id);PMAP={};l.forEach(p=>PMAP[p.id]=p);pcSave();SNAPB=null}
  if(n=="costs"){CM={};l.forEach(x=>{if(typeof x.c=="number")CM[x._id]=x.c})}
 }).catch(e=>{if(n=="products"){return useSnap().catch(()=>{C[n]=C[n]||[];ERR[n]=e.code||e.message||"err"})}C[n]=C[n]||[];ERR[n]=e.code||e.message||"err"}).then(()=>{LT[n]=Date.now();try{warnUpd()}catch(e){}})};
const need=(names,cb,force)=>{if(names.indexOf("products")>-1&&!LT.products)pcLoad();if(names.indexOf("products")>-1&&!LT.settings){ld("settings").then(()=>need(names,cb,force));return}const t=Date.now(),todo=names.filter(n=>force||!LT[n]||t-LT[n]>6e5);if(!todo.length){cb();return}Promise.all(todo.map(ld)).then(cb)};
const inv=(...n)=>n.forEach(x=>{delete LT[x];if(x=="products"){try{localStorage.removeItem(PCK)}catch(e){}}});
const vw=(names,fn,force)=>{const tab=TAB,v=$("v");if(!v)return;const t=Date.now();
 const stale=force||names.some(n=>!LT[n]||t-LT[n]>6e5);
 const have=names.every(n=>C[n]!==undefined);
 if(stale&&!have)v.innerHTML=skAdm();
 let done=false;
 const run=()=>{if(done)return;done=true;if(tab!=TAB||!$("v"))return;try{fn();subnav()}catch(e){console.error(e);$("v").innerHTML='<p class="e">حصل خطأ في العرض: '+E(e.message)+'</p>'}};
 if(stale&&have){run();done=false;need(names,()=>{if(tab==TAB&&$("v"))run()},force);return}
 const to=setTimeout(run,6000);
 need(names,()=>{clearTimeout(to);run()},force)};
const pb=names=>{const bad=names.filter(n=>ERR[n]);return bad.length?`<div class="bn">تعذّر تحميل: <b dir="ltr">${bad.map(n=>E(n+" ("+ERR[n]+")")).join(", ")}</b>. لو الرسالة permission-denied افتح الإعدادات ← قواعد الأمان وضيف القواعد الجديدة في Firebase.</div>`:""};
const refresh=()=>{if(V[TAB])V[TAB]()};
const skAdm=()=>`<div role="status" aria-label="بيحمّل"><i class="sk sk-h"></i><div class="dx-k8" style="margin-bottom:14px">${'<i class="sk sk-k"></i>'.repeat(4)}</div>${'<i class="sk sk-row"></i>'.repeat(6)}</div>`;

/* ---------- سجل النشاط والمخزون (بيتكتب بعد نجاح العملية الأساسية) ---------- */
const plog=(coll,doc)=>{doc.by=ME?ME.name:"";doc.createdAt=TS();PQ.push([coll,doc])};
/* نسخة الكتالوج: أي تعديل من لوحة الإدارة بيزوّد الرقم ده، فالتطبيقات بتعرف تقرا المنتجات من الكاش */
const ptsSave=()=>{const ppk=num(gv("ppk")),val=num(gv("pv1")),mx=num(gv("pmx"));
 if(!(ppk>0)){toast("اكتب رقم أكبر من صفر للنقاط لكل ١٠٠٠ ج.م");return}
 if(!(val>0)){toast("اكتب قيمة النقطة أكبر من صفر");return}
 if(!(mx>=0&&mx<=100)){toast("سقف الخصم لازم يكون بين ٠ و١٠٠");return}
 const per=Math.max(1,Math.round((1000/ppk)*100)/100),d={pts:{ppk:ppk,per:per,val:val,max:mx}};
 DB.doc("settings/main").set(d,{merge:true}).then(()=>{C.settings=Object.assign(C.settings||{},d);alog("settings","إعدادات النقاط: "+ppk+" نقطة/١٠٠٠ ج.م · النقطة "+val+" ج.م · سقف "+mx+"٪");flush();bumpPV();toast("اتحفظت إعدادات النقاط");refresh()}).catch(fail)};
const bumpPV=()=>{try{DB.doc("settings/main").set({pv:Date.now()},{merge:true}).catch(()=>{})}catch(e){}};
/* ===== النقاط: تتضاف مرة واحدة لما الطلب يوصل «تم التسليم»، وتتخصم مرة واحدة لو الطلب اتلغى أو اترجع ===== */
const ptsMove=(uid,delta)=>{if(!uid||!delta)return Promise.resolve(0);const r=DB.doc("shops/"+uid);
 return DB.runTransaction(tr=>tr.get(r).then(d=>{const cur=d.exists?(+d.data().pts||0):0;const to=Math.max(0,Math.round(cur+delta));tr.set(r,{pts:to},{merge:true});return to})).catch(()=>0)};
/* بيزامن نقاط الطلب مع حالته الجديدة — العلامة ptsA بتمنع التكرار لو الحالة اتغيرت ورجعت */
const ptsSync=(id,v)=>{const ref=DB.doc("orders/"+id);
 return ref.get().then(d=>{const o=d.data()||{},uid=o.uid||"",earn=Math.round(+o.ptsE||0),aw=Math.round(+o.ptsA||0),rv=Math.round(+o.ptsR||0);
  if(!uid)return 0;
  if(v=="done"&&!aw&&earn>0)return ref.update({ptsA:earn,ptsAt:Date.now()}).then(()=>ptsMove(uid,earn)).then(bal=>{ref.update({ptsBal:bal}).catch(()=>{});return 1});
  if(v=="cancelled"&&aw>0&&!rv)return ref.update({ptsR:aw,ptsRt:Date.now()}).then(()=>ptsMove(uid,-aw)).then(bal=>{ref.update({ptsBal:bal}).catch(()=>{});return 1});
  return 0}).catch(()=>0)};
/* نفس الحكاية بس لما الطلب يترجع (مرتجع مسجل) */
const ptsBack=id=>{if(!id)return Promise.resolve(0);const ref=DB.doc("orders/"+id);
 return ref.get().then(d=>{const o=d.data()||{},uid=o.uid||"",aw=Math.round(+o.ptsA||0),rv=Math.round(+o.ptsR||0);
  if(!uid||aw<=0||rv>0)return 0;
  return ref.update({ptsR:aw,ptsRt:Date.now()}).then(()=>ptsMove(uid,-aw)).then(bal=>{ref.update({ptsBal:bal}).catch(()=>{});return 1})}).catch(()=>0)};
const alog=(k,t)=>plog("logs",{k,t});
let FLUSHWARN=0;
const flush=()=>{const q=PQ;PQ=[];q.forEach(x=>DB.collection(x[0]).add(x[1]).catch(e=>{if(!FLUSHWARN){FLUSHWARN=1;toast("سجل النشاط مش بيتكتب ("+(e&&e.code||"خطأ")+") — راجع قواعد Firebase")}}));if(q.length){inv("logs","stockLog");bumpPV()}};
const fail=e=>{PQ=[];console.error(e);toast((e&&(e.code||e.message))||"حصل خطأ")};
/* map: {productId: delta} — بيضيف تعديلات المخزون للباتش، ويتجاهل الأصناف غير المتتبعة */
const stockOps=(b,map,why)=>{const ids=Object.keys(map);if(!ids.length)return Promise.resolve(0);const CH=[];for(let i=0;i<ids.length;i+=10)CH.push(ids.slice(i,i+10));const FP=(window.firebase&&firebase.firestore&&firebase.firestore.FieldPath)?firebase.firestore.FieldPath.documentId():"__name__";return CH.reduce((pr,ch)=>pr.then(n=>DB.collection("products").where(FP,"in",ch).get().then(q=>{let m=0;q.forEach(pd=>{const p=pd.data();if(typeof p.s!="number")return;if(!(pd.id in map))return;const to=Math.max(0,p.s+map[pd.id]);m++;b.update(pd.ref,{s:to});plog("stockLog",{pid:p.id,n:p.n,from:p.s,to,why})});return n+m}).catch(()=>n)),Promise.resolve(0))};

/* ---------- نوافذ ونماذج ---------- */
const ED={lines:[],ctx:{},pe:0,rm:0,onSum:null};
const mdl=(title,body,foot,wide)=>{const m=$("mdl");if(!m)return;m.innerHTML=`<div class="mb${wide?" wide":""}" role="dialog" aria-modal="true"><div class="mh"><b>${title}</b><button class="b2" onclick="ADM.cm()" aria-label="إغلاق">✕</button></div><div class="mc">${body}</div>${foot?`<div class="mf">${foot}</div>`:""}</div>`;m.classList.add("show");m.onclick=e=>{if(e.target===m)closeM()}};
const closeM=()=>{const m=$("mdl");if(m){m.classList.remove("show");m.innerHTML=""}ED.lines=[];ED.onSum=null};
const fi=(id,l,v,im,ph,t)=>`<div><label for="f_${id}">${l}</label><input id="f_${id}"${t?` type="${t}"`:""}${im?` inputmode="${im}"`:""}${ph?` placeholder="${E(ph)}"`:""} value="${E(v)}" autocomplete="off"></div>`;
const fs=(id,l,o,sel,ch)=>`<div><label for="f_${id}">${l}</label><select id="f_${id}"${ch?` onchange="${ch}"`:""}>${o.map(x=>{const a=Array.isArray(x)?x:[x,x];return`<option value="${E(a[0])}"${String(a[0])==String(sel)?" selected":""}>${E(a[1])}</option>`}).join("")}</select></div>`;
const fx=(id,l,v)=>`<div style="grid-column:1/-1"><label for="f_${id}">${l}</label><textarea id="f_${id}" rows="2">${E(v)}</textarea></div>`;
const gv=id=>{const e=$("f_"+id);return e?e.value.trim():""};
const chipsH=(list,cur,fn)=>`<div class="dx-chips">${list.map(x=>`<button class="b2${cur==x[0]?" on":""}" onclick="ADM.${fn}('${x[0]}')">${x[1]}${x[2]!=null?`<i class="n">${N(x[2])}</i>`:""}</button>`).join("")}</div>`;
const segH=(list,cur,fn)=>`<div class="dx-seg">${list.map(x=>`<button class="${cur==x[0]?"on":""}" onclick="ADM.${fn}('${x[0]}')">${x[1]}</button>`).join("")}</div>`;
const ICOMAP={"🧾": "<path d='M6 3h12v18l-3-2-3 2-3-2-3 2z'/><path d='M9 8h6M9 12h6'/>", "↩️": "<path d='M9 14L4 9l5-5'/><path d='M4 9h10a6 6 0 016 6v3'/>", "↩": "<path d='M9 14L4 9l5-5'/><path d='M4 9h10a6 6 0 016 6v3'/>", "📦": "<path d='M3 8l9-5 9 5v8l-9 5-9-5z'/><path d='M3 8l9 5 9-5M12 13v8'/>", "💳": "<rect x='3' y='6' width='18' height='12' rx='2'/><path d='M3 10h18'/>", "💸": "<path d='M3 12h18M14 7l5 5-5 5'/>", "🛍️": "<path d='M5 8h14l-1 12H6L5 8z'/><path d='M9 8V6a3 3 0 016 0v2'/>", "👥": "<circle cx='9' cy='8' r='3.2'/><path d='M3 20c0-3.3 3-5 6-5s6 1.7 6 5'/><path d='M16 6.5a3 3 0 010 6'/>", "📈": "<path d='M4 18l5-5 4 3 6-7'/><path d='M4 20h16'/>", "📉": "<path d='M4 7l5 5 4-3 6 7'/><path d='M4 20h16'/>", "⏱️": "<circle cx='12' cy='12' r='8'/><path d='M12 8v4l3 2'/>", "⏱": "<circle cx='12' cy='12' r='8'/><path d='M12 8v4l3 2'/>", "⏳": "<path d='M7 3h10M7 21h10'/><path d='M8 3c0 5 8 5 8 9s-8 4-8 9'/>", "💰": "<rect x='3' y='7' width='18' height='10' rx='2'/><circle cx='12' cy='12' r='2.4'/>", "💵": "<rect x='3' y='7' width='18' height='10' rx='2'/><circle cx='12' cy='12' r='2.2'/>", "✅": "<circle cx='12' cy='12' r='8'/><path d='M8.5 12.2l2.4 2.4 4.6-4.8'/>", "📊": "<path d='M5 20V10M12 20V4M19 20v-7'/>", "📄": "<path d='M7 3h7l4 4v14H7z'/><path d='M14 3v4h4'/>", "🔔": "<path d='M6 16V11a6 6 0 0112 0v5l2 2H4z'/><path d='M10 21h4'/>", "👤": "<circle cx='12' cy='8' r='3.4'/><path d='M5 20c0-3.6 3.1-5.6 7-5.6s7 2 7 5.6'/>", "⚠️": "<path d='M12 4l9 16H3z'/><path d='M12 10v4M12 17h.01'/>", "⚠": "<path d='M12 4l9 16H3z'/><path d='M12 10v4M12 17h.01'/>", "📝": "<path d='M5 4h11l3 3v13H5z'/><path d='M8 9h8M8 13h8M8 17h5'/>", "🖨": "<path d='M7 8V3h10v5'/><rect x='4' y='8' width='16' height='8' rx='2'/><path d='M7 14h10v7H7z'/>", "🧮": "<rect x='4' y='3' width='16' height='18' rx='2'/><path d='M8 8h8M8 12h2M12 12h2M16 12h.01M8 16h2M12 16h2'/>", "🏆": "<path d='M8 4h8v5a4 4 0 01-8 0z'/><path d='M8 5H5v2a3 3 0 003 3M16 5h3v2a3 3 0 01-3 3'/><path d='M12 13v4M9 21h6'/>", "📞": "<path d='M6 3h4l2 5-2.5 1.5a12 12 0 006 6L17 13l5 2v4a2 2 0 01-2 2A17 17 0 014 5a2 2 0 012-2z'/>", "🚚": "<path d='M3 7h11v8H3z'/><path d='M14 11h4l3 3v1h-7z'/><circle cx='7' cy='18' r='2'/><circle cx='17' cy='18' r='2'/>", "🆕": "<circle cx='12' cy='12' r='8'/><path d='M12 8v8M8 12h8'/>", "💾": "<path d='M5 3h11l3 3v15H5z'/><path d='M8 3v6h7V3M8 21v-6h8v6'/>", "📤": "<path d='M12 16V4M8 8l4-4 4 4'/><path d='M4 16v3a2 2 0 002 2h12a2 2 0 002-2v-3'/>", "🗑️": "<path d='M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14'/>", "🗑": "<path d='M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14'/>", "🖼": "<rect x='3' y='5' width='18' height='14' rx='2'/><circle cx='8.5' cy='10' r='1.6'/><path d='M21 16l-5-5-6 6'/>", "🏪": "<path d='M4 9l2-5h12l2 5'/><path d='M4 9h16v11H4z'/><path d='M9 20v-6h6v6'/>", "📢": "<path d='M4 10v4l12 5V5L4 10z'/><path d='M16 8a4 4 0 010 8'/>", "🔓": "<rect x='5' y='11' width='14' height='9' rx='2'/><path d='M8 11V8a4 4 0 017-2.6'/>", "🔒": "<rect x='5' y='11' width='14' height='9' rx='2'/><path d='M8 11V8a4 4 0 018 0v3'/>", "📅": "<rect x='4' y='5' width='16' height='16' rx='2'/><path d='M4 10h16M8 3v4M16 3v4'/>", "✏️": "<path d='M4 20l4-1 11-11-3-3L5 16z'/><path d='M14 5l3 3'/>", "✏": "<path d='M4 20l4-1 11-11-3-3L5 16z'/><path d='M14 5l3 3'/>", "🛡": "<path d='M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'/>", "🎟": "<path d='M4 8h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4z'/><path d='M12 8v10'/>", "📱": "<rect x='7' y='3' width='10' height='18' rx='2'/><path d='M11 18h2'/>", "⚡": "<path d='M13 3L6 13h5l-1 8 7-10h-5z'/>", "💬": "<path d='M4 5h16v11H9l-5 4z'/>", "🎁": "<rect x='4' y='9' width='16' height='11' rx='1'/><path d='M4 13h16M12 9v11'/>", "📋": "<rect x='6' y='4' width='12' height='17' rx='2'/><path d='M9 4V3h6v1M9 9h6M9 13h6'/>", "🔗": "<path d='M9 15l6-6'/><path d='M10 6l1.5-1.5a4 4 0 016 6L16 12'/><path d='M14 18l-1.5 1.5a4 4 0 01-6-6L8 12'/>", "🤝": "<path d='M3 12l4-4 5 5 5-5 4 4-6 6-3-3-3 3z'/>", "⚙️": "<circle cx='12' cy='12' r='3'/><path d='M12 3v3M12 18v3M4.2 7.5l2.6 1.5M17.2 15l2.6 1.5M4.2 16.5l2.6-1.5M17.2 9l2.6-1.5'/>", "🔴": "<circle cx='12' cy='12' r='6'/>", "✕": "<path d='M6 6l12 12M18 6L6 18'/>", "➕": "<path d='M12 5v14M5 12h14'/>", "⇥": "<path d='M14 4h6v16h-6'/><path d='M3 12h11M10 8l4 4-4 4'/>", "📷": "<rect x='3' y='7' width='18' height='13' rx='2'/><circle cx='12' cy='13' r='3.4'/><path d='M8 7l1.5-3h5L16 7'/>", "🥇": "<circle cx='12' cy='14' r='6'/><path d='M8 3l2 5M16 3l-2 5'/>", "🥈": "<circle cx='12' cy='14' r='6'/><path d='M8 3l2 5M16 3l-2 5'/>", "🥉": "<circle cx='12' cy='14' r='6'/><path d='M8 3l2 5M16 3l-2 5'/>"};
const ICO=e=>ICOMAP[e]?`<svg class="ico" viewBox="0 0 24 24">${ICOMAP[e]}</svg>`:e;
const sec=(c,t,r,b)=>`<section class="dx-g ${c}"><div class="dx-h"><b>${t}</b>${r||""}</div>${b}</section>`;
const brow=(l,v,p,c)=>`<div class="dx-r"><div class="dx-i"><h3>${l}</h3><div class="dx-bar"><i style="width:${Math.max(2,Math.round(p||0))}%;${c?"background:"+c:""}"></i></div></div><b>${v}</b></div>`;
const dl=(c,p,iv)=>{if(!p)return"";const d=Math.round((c-p)/p*100),g=iv?d<=0:d>=0;return`<span class="${g?"dx-up":"dx-dn"}">${d>=0?"▲ ":"▼ "}${N(Math.abs(d))}٪ عن الفترة السابقة</span>`};
const kp=(ic,l,v,d)=>`<div class="dx-g dx-kp"><span class="dx-lb">${l}</span><b>${v}</b>${d?`<small>${d}</small>`:""}</div>`;
const bdc=(t,c)=>`<span class="bd ${c||""}">${t}</span>`;

/* ---------- تحليلات: بنحسب كل الأرقام من نفس المصدر ---------- */
const prange=(p,rng)=>{const n=new Date(),D=864e5,d0=new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime();let st,en=d0+D-1;
 if(p=="m")st=new Date(n.getFullYear(),n.getMonth(),1).getTime();
 else if(p=="lm"){st=new Date(n.getFullYear(),n.getMonth()-1,1).getTime();en=new Date(n.getFullYear(),n.getMonth(),1).getTime()-1}
 else if(p=="y")st=new Date(n.getFullYear(),0,1).getTime();
 else if(p=="c"&&rng){st=rng[0];en=rng[1]}
 else st=d0-((+p||1)-1)*D;
 const len=en-st+1;return{st,en,len,ps:st-len,pe:st-1}};
const calc=(st,en)=>{
 const R={O:[],ok:[],rt:[],ex:[],rev:0,cnt:0,canc:0,dis:0,ship:0,retV:0,retN:0,cogs:0,ik:0,it:0,expV:0,coll:0,prod:{},cat:{},cust:{},city:{},pay:{},rsn:{},exc:{}};
 const mk=(id,n,pr)=>({id,n,e:pr?pr.e:"📦",h:pr?pr.h:200,c:pr?pr.c:"",q:0,v:0,rq:0,rv:0,cg:0});
 (C.orders||[]).forEach(o=>{
  (o.pays||[]).forEach(p=>{if(p.d>=st&&p.d<=en){R.coll+=p.a||0;const k=p.m||"أخرى";R.pay[k]=(R.pay[k]||0)+(p.a||0)}});
  const t=+tsd(o);if(t<st||t>en)return;R.O.push(o);if(!ok(o)){R.canc++;return}
  R.ok.push(o);R.cnt++;R.rev+=o.total||0;R.dis+=o.disc||0;R.ship+=o.ship||0;
  const rr=drat(o),s=o.shop||{},k=ckey(o),u=R.cust[k]||(R.cust[k]={k:0,v:0,r:0,n:s.n||"—",c:s.c||"",p:s.p||""});u.k++;u.v+=o.total||0;
  const cy=(s.c||"").trim()||"غير محدد";R.city[cy]=(R.city[cy]||0)+(o.total||0);
  (o.items||[]).forEach(it=>{const pr=pById(it.id),v=it.q*it.price*(1-rr),c=costOf(it.id),z=R.prod[it.id]||(R.prod[it.id]=mk(it.id,it.n,pr));
   z.q+=it.q;z.v+=v;R.it+=v;if(c!=null){z.cg+=it.q*c;R.cogs+=it.q*c;R.ik+=v}
   if(pr&&CN[pr.c])R.cat[pr.c]=(R.cat[pr.c]||0)+v})});
 (C.returns||[]).forEach(r=>{const t=+tsd(r);if(t<st||t>en||r.status!="done")return;
  R.rt.push(r);R.retV+=r.total||0;R.retN++;const rk=r.reason||"أخرى";R.rsn[rk]=(R.rsn[rk]||0)+(r.total||0);
  const o=r.oid?oById(r.oid):null,rr=o?drat(o):0;
  (r.items||[]).forEach(it=>{const pr=pById(it.id),z=R.prod[it.id]||(R.prod[it.id]=mk(it.id,it.n,pr)),c=costOf(it.id);
   z.rq+=it.q;z.rv+=it.q*it.price*(1-rr);if(r.restock&&c!=null){R.cogs-=it.q*c;z.cg-=it.q*c}});
  const s=r.shop||{},u=R.cust[r.uid||nz(s.p)||s.n];if(u)u.r+=r.total||0});
 (C.expenses||[]).forEach(x=>{if(x.d>=st&&x.d<=en){R.ex.push(x);R.expV+=x.amt||0;const k=x.cat||"أخرى";R.exc[k]=(R.exc[k]||0)+(x.amt||0)}});
 R.net=R.rev-R.retV;R.gp=R.net-R.cogs;R.buy=R.exc["مشتريات بضاعة"]||0;R.opx=R.expV-R.buy;R.np=R.gp-R.opx;R.cov=R.it?Math.round(R.ik/R.it*100):0;R.aov=R.cnt?R.rev/R.cnt:0;R.rr=R.rev?R.retV/R.rev*100:0;R.cr=R.O.length?R.canc/R.O.length*100:0;
 return R};
const hasCost=()=>Object.keys(CM).length>0;
/* قائمة العملاء المجمّعة: رصيد، تقادم، آخر طلب */
const custList=()=>{const by={},now=Date.now();
 (C.orders||[]).forEach(o=>{if(!ok(o))return;const k=ckey(o),u=by[k]||(by[k]={n:0,v:0,l:0,due:0,old:0,rt:0,b:[0,0,0],dn:0}),t=+tsd(o);u.n++;u.v+=o.total||0;if(t>u.l)u.l=t;
  if(isRec(o)){const d=due(o);u.due+=d;if(d>0){u.dn++;const ag=(now-t)/864e5;if(ag>u.old)u.old=ag;u.b[ag<=7?0:ag<=30?1:2]+=d}}});
 (C.returns||[]).forEach(r=>{if(r.status!="done")return;const s=r.shop||{},k=r.uid||nz(s.p)||s.n;if(by[k])by[k].rt+=r.total||0});
 const blank=()=>({n:0,v:0,l:0,due:0,old:0,rt:0,b:[0,0,0],dn:0});
 const L=(C.shops||[]).map(x=>{const u=by[x._id]||blank();delete by[x._id];return Object.assign({x,id:x._id,reg:1,c:+tsd(x)},u)});
 Object.keys(by).forEach(k=>{const o=(C.orders||[]).find(o=>ckey(o)==k)||{},s=o.shop||{};L.push(Object.assign({x:{name:s.n||k,phone:s.p||"",city:s.c||"",status:"walkin"},id:k,reg:0,c:0},by[k]))});
 return L};

/* ---------- الهيكل العام والتنقل ---------- */
const bdg=k=>BDG[k]?`<b class="bdg">${BDG[k]>=99?"٩٩+":N(BDG[k])}</b>`:"";
const navUpd=()=>{const al=TABS.filter(t=>can(t[0]));const gr=[];al.forEach(t=>{if(gr.indexOf(t[3])<0)gr.push(t[3])});
 const s=$("snav"),d=$("dnav"),t=$("ax-t");
 if(SIMPLE){const mo_=x=>GRP[x]||x,mn=al.filter(x=>MAINT.includes(x[0])),rs=al.filter(x=>!MAINT.includes(x[0])&&x[0]!="cats"&&x[0]!="inventory"),op=MORE||rs.some(x=>x[0]==TAB),on_=x=>mo_(TAB)==x[0]?"on":"";
  const sb=x=>`<button class="${on_(x)}" onclick="ADM.go('${x[0]}')"><span>${x[2]}</span><em>${x[1]}</em>${bdg(x[0])}</button>`,cb=x=>`<button class="${on_(x)}" data-brand="${x[0]=='fawry'?'fawry':x[0]=='gedia'?'gedia':''}" onclick="ADM.go('${x[0]}')">${ICO(x[2])}<span>${x[1]}</span>${bdg(x[0])}</button>`;
  /* الوضع المبسّط: ٥ تبويبات + زر "المزيد" بيفتح الباقي */
  if(s)s.innerHTML="";
  if(d)d.innerHTML=al.map(cb).join("");
  if(t){const x=TABS.find(y=>y[0]==TAB);let lb=x?x[1]:"";if(!lb){for(const g in SUBS){const f=(SUBS[g]||[]).find(z=>z[0]==TAB);if(f){lb=f[1];break}}}t.textContent=lb||"لوحة التحكم"}return}
 if(s)s.innerHTML=gr.map(g=>`<div class="ax-g">${g}</div>`+al.filter(t=>t[3]==g).map(t=>`<button class="${t[0]==TAB?"on":""}" onclick="ADM.go('${t[0]}')"><span>${t[2]}</span><em>${t[1]}</em>${bdg(t[0])}</button>`).join("")).join("");
 if(d)d.innerHTML=al.map(t=>`<button class="${t[0]==TAB?"on":""}" data-brand="${t[0]=='fawry'?'fawry':t[0]=='gedia'?'gedia':''}" onclick="ADM.go('${t[0]}')">${ICO(t[2])}<span>${t[1]}</span>${bdg(t[0])}</button>`).join("");
 if(t){const x=TABS.find(y=>y[0]==TAB);let lb=x?x[1]:"";if(!lb){for(const g in SUBS){const f=(SUBS[g]||[]).find(z=>z[0]==TAB);if(f){lb=f[1];break}}}t.textContent=lb||"لوحة التحكم"}};
const shell=()=>`<div class="ax"><aside class="ax-side"><div class="ax-brand">العمدة<small>لوحة الإدارة</small></div><div id="snav"></div></aside><div class="ax-main"><div class="top"><button class="ib" onclick="ADM.close()" aria-label="المتجر"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><div class="ttl" id="ax-t">لوحة التحكم</div><button class="ib" onclick="ADM.close()" aria-label="خروج"><svg viewBox="0 0 24 24"><path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/></svg></button></div><div class="adt" id="dnav"></div><div id="ax-warn" class="ax-warn" hidden></div><div id="v"></div></div></div><div id="mdl"></div><div class="sbar" id="sbar"></div>`;
const authOK=()=>{try{return !!(window.firebase&&firebase.auth&&firebase.auth().currentUser)}catch(e){return false}};
/* شريط بيقول صريح إن اللي معروض مش من قاعدة البيانات، وقفل بيمنع أي تعديل من غير جلسة */
const warnUpd=()=>{const w=$("ax-warn");if(!w)return;
 if(!authOK()){w.innerHTML='<b>الجلسة انتهت.</b> التعديلات مش هتتحفظ. سجّل الدخول تاني.';w.hidden=false;return}
 w.hidden=true;w.innerHTML=''};
const authGate=()=>{const a=$("adm");if(!a||a.hidden)return;const old=$("ax-lock");if(authOK()){if(old)old.remove();return}
 if(old)return;const d=document.createElement("div");d.id="ax-lock";d.className="ax-lock";
 d.innerHTML='<div><p>الجلسة انتهت، واللوحة مش هتحفظ أي تعديل من غير تسجيل دخول.</p><button class="b" onclick="ADM.close()">رجوع لتسجيل الدخول</button></div>';
 a.appendChild(d)};
const draw=()=>{$("adm").innerHTML=shell();navUpd();V[TAB]();loadBadges();warnUpd();authGate()};
const moreNav=()=>{MORE=!MORE;navUpd()};

const go=t=>{if(!can(t)){toast("مفيش صلاحية للقسم ده");return}
 if(TAB=="inventory"&&t!="inventory"&&Object.keys(IF.ed).length&&!confirm("فيه تعديلات مخزون لسه ما اتحفظتش. تسيبها؟"))return;
 if(TAB=="dash")dashUnlive();TAB=t;navUpd();scrollOn();gClose();const sb=$("sbar");if(sb)sb.innerHTML="";closeM();V[t]();setTimeout(subnav,0);$("adm").scrollTop=0};


/* ---------- بحث شامل ---------- */
const gs=v=>{const r=$("gsr");if(!r)return;v=String(v||"").trim().toLowerCase();if(!v){r.innerHTML="";r.classList.remove("show");return}
 need(["orders","shops","products"],()=>{const cur=$("gs"),r2_=$("gsr");if(!cur||!r2_||cur.value.trim().toLowerCase()!=v)return;
  const has=(a)=>a.join(" ").toLowerCase().indexOf(v)>-1;
  const oo=can("orders")?(C.orders||[]).filter(o=>has([(o.shop||{}).n,(o.shop||{}).p,o._id])).slice(0,5):[],
   cc=can("cust")?(C.shops||[]).filter(x=>has([x.name,x.owner,x.phone,x.city])).slice(0,5):[],
   pp=can("products")?SE.run(C.products||[],v,{id:true}).list.slice(0,5):[];
  const row=(ic,t,s,fn)=>`<button onclick="${fn}"><span>${ic}</span><div><b>${E(t)}</b><small>${E(s)}</small></div></button>`;
  const h=oo.map(o=>row("🧾",(o.shop||{}).n+" "+sid(o._id),F(o.total)+" · "+stn(o.status),`ADM.gOrd('${o._id}')`)).join("")+cc.map(x=>row("👥",x.name,(x.phone||"")+" · "+(x.city||""),`ADM.gCust('${x._id}')`)).join("")+pp.map(p=>row("📦",p.n,F(p.p)+(typeof p.s=="number"?" · مخزون "+N(p.s):""),`ADM.gProd(${p.id})`)).join("");
  r2_.innerHTML=h||'<p class="e">مفيش نتايج</p>';r2_.classList.add("show")})};
const gClose=()=>{const r=$("gsr"),i=$("gs");if(r){r.classList.remove("show")}if(i)i.value=""};
const gOrd=id=>{gClose();OF.q=String(id).slice(-5);OF.st="all";OF.pay="all";OF.per="all";go("orders")};
const gCust=k=>{gClose();custM(k)};
const gProd=id=>{gClose();prodM(pById(id))};

/* ---------- إشعارات ---------- */
let PMN=null;
const loadBadges=()=>{if(!DB||!ME)return;const q=(c,x)=>{const col=DB.collection(c).where("status","==",x);return(typeof col.count=="function"?col.count().get().then(r=>r.data().count):col.limit(99).get().then(r=>r.size)).catch(()=>0)};
 Promise.all([q("orders","new"),q("gedia","new"),q("fawry","new"),q("returns","pending"),q("msgs","new")]).then(r=>{
  if(PN!=null&&r[0]>PN){toast("🎉 طلب جديد وصل");beep();try{navigator.vibrate&&navigator.vibrate([80,40,80])}catch(e){}inv("orders");if(TAB=="dash"||TAB=="orders")refresh()}
  if(PMN!=null&&r[4]>PMN){toast("رسالة جديدة وصلت");beep()}
  PN=r[0];PMN=r[4];BDG={orders:r[0],gedia:r[1],fawry:r[2],returns:r[3],msgs:r[4]};navUpd()})};
setInterval(()=>{const a=$("adm");if(a&&!a.hidden&&!document.hidden&&ME)loadBadges()},60000);
document.addEventListener("click",e=>{if(!e.target.closest||e.target.closest(".gsw"))return;const r=$("gsr");if(r)r.classList.remove("show")});
document.addEventListener("keydown",e=>{if(e.key=="Escape"){const m=$("mdl");if(m&&m.classList.contains("show"))closeM()}});


/* =====================  لوحة التحكم  ===================== */
const ch2=(a,b)=>{const w=300,h=110,n=a.length,ln=(v,m)=>v.map((x,i)=>(n>1?Math.round(i*w/(n-1)):0)+","+Math.round(h-x/m*h+4)).join(" "),ma=Math.max(...a,1)*1.1,mb=Math.max(...b,1)*1.1,l=ln(a,ma);
 return `<svg class="dx-ch" viewBox="0 0 ${w} ${h+8}" preserveAspectRatio="none" role="img" aria-label="الإيراد وعدد الطلبات"><defs><linearGradient id="dxg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--ac)" stop-opacity=".5"/><stop offset="1" stop-color="var(--ac)" stop-opacity="0"/></linearGradient></defs><polygon points="0,${h+8} ${l} ${w},${h+8}" fill="url(#dxg)"/><polyline points="${l}" fill="none" stroke="var(--ac)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><polyline points="${ln(b,mb)}" fill="none" stroke="#FF7BB5" stroke-width="2" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/></svg>`};
const pipe=L=>{const c={new:0,contacted:0,done:0,cancelled:0},k={new:"#7C93FF",contacted:"#FFB547",done:"#12A36B",cancelled:"#E5354B"};L.forEach(x=>{c[x.status||"new"]++});return`<div class="dx-pipe">${Object.keys(c).map(a=>c[a]?`<i style="flex:${c[a]};background:${k[a]}"></i>`:"").join("")}</div><div class="dx-sm"><span>جديد ${N(c.new)}</span><span>تواصل ${N(c.contacted)}</span><span>تسليم ${N(c.done)}</span><span>ملغي ${N(c.cancelled)}</span></div>`};
const tk=(ic,t,sb,tab,late)=>`<div class="dx-r"><span class="tki">${ICO(ic)}</span><div class="dx-i"><h3>${t}</h3><small>${sb}</small></div>${late?'<span class="dx-t stk-out">متأخر</span>':""}<button class="b2" onclick="ADM.go('${tab}')">افتح</button></div>`;
const dper=[[1,"اليوم"],[7,"٧ أيام"],[30,"٣٠ يوم"],[90,"٩٠ يوم"],["m","الشهر"]];

V.dash=force=>{if(force)inv("orders","shops","products","returns","expenses","costs","gedia","fawry","settings");vw(["orders","shops","products","returns","expenses","costs","gedia","fawry","settings"],()=>{paintDash();dashLive()},force)};
let DLIVE=null, DLIVEAT=0;
/* تحديث حيّ: onSnapshot على اللي بيتغير خلال اليوم. مش مؤقت ومش استعلام متكرر،
   والقراءات بتيجي بس لما حاجة تتغير فعلاً. المنتجات والإعدادات والمحلات بتتحدث من اللوحة نفسها. */
const dashLive=()=>{
 if(DLIVE||!DB)return;
 const cols=["orders","returns","expenses","gedia","fawry"];
 DLIVE=cols.map(c=>{try{return DB.collection(c).onSnapshot(s=>{
   const l=[];s.forEach(d=>{const x=d.data();x._id=d.id;l.push(x)});
   C[c]=l;LT[c]=Date.now();DLIVEAT=Date.now();
   if(TAB=="dash"){try{paintDash()}catch(e){}}
 },()=>{})}catch(e){return null}}).filter(Boolean);
};
const dashUnlive=()=>{if(DLIVE){DLIVE.forEach(f=>{try{f()}catch(e){}});DLIVE=null}};
const dPer=v=>{DP=v=="m"?"m":+v;paintDash()};
const paintDash=()=>{
 const SE=C.settings||{},now=new Date(),p=prange(DP),A=calc(p.st,p.en),B=calc(p.ps,p.pe),O=C.orders||[],SH=C.shops||[],PR=C.products||[];
 const fp=SE.fawryPrice||4900,gb=SE.gediaBuy||4500,gd=SE.gediaDep||350,hourly=DP==1,D1=864e5;
 const nb=hourly?24:Math.max(1,Math.round((p.en-p.st+1)/D1)),rv=Array(nb).fill(0),cn=Array(nb).fill(0),hm=[0,1,2,3,4,5,6].map(()=>[0,0,0,0]);
 A.ok.forEach(o=>{const t=tsd(o),x=hourly?t.getHours():Math.min(nb-1,Math.max(0,Math.floor((+t-p.st)/D1))),h=t.getHours();rv[x]+=o.total||0;cn[x]++;hm[t.getDay()][h>=6&&h<12?0:h>=12&&h<17?1:h>=17&&h<22?2:3]++});
 const life={};O.forEach(o=>{if(ok(o)){const k=ckey(o);life[k]=(life[k]||0)+1}});
 const cl=Object.keys(A.cust),act=cl.length,rp=act?Math.round(cl.filter(k=>life[k]>1).length/act*100):0;
 const ns=SH.filter(x=>+tsd(x)>=p.st&&+tsd(x)<=p.en).length,ns0=SH.filter(x=>+tsd(x)>=p.ps&&+tsd(x)<=p.pe).length;
 const M=prange("m"),MC=calc(M.st,M.en),dm=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(),goal=SE.goal||0,pj=MC.net/now.getDate()*dm,gp=goal?Math.min(100,Math.round(MC.net/goal*100)):0;
 const tr=PR.filter(x=>typeof x.s=="number"),al=tr.filter(x=>sst(x)!="ok").sort((a,b)=>a.s/(a.lw||a.m*2)-b.s/(b.lw||b.m*2)),no=al.filter(x=>sst(x)=="out").length;
 const invS=tr.reduce((x,y)=>x+y.s*y.p,0),invC=tr.reduce((x,y)=>x+(costOf(y.id)!=null?y.s*costOf(y.id):0),0);
 const CL=custList(),totDue=CL.reduce((s,u)=>s+Math.max(0,u.due),0),late=CL.filter(u=>u.b[2]>0),lateV=CL.reduce((s,u)=>s+u.b[2],0);
 const nw=O.filter(o=>o.status=="new"),pr0=O.filter(o=>o.status=="processing"&&Date.now()-tsd(o)>3*D1).length,prt=(C.returns||[]).filter(r=>r.status=="pending").length;
 const rq=(C.gedia||[]).concat(C.fawry||[]).filter(x=>!x.status||x.status=="new");
 const tp=Object.keys(A.prod).map(k=>A.prod[k]).sort((x,y)=>y.v-x.v).slice(0,5),cs=cl.map(k=>A.cust[k]).sort((x,y)=>y.v-x.v).slice(0,5),cy=Object.keys(A.city).map(k=>[k,A.city[k]]).sort((x,y)=>y[1]-x[1]).slice(0,6);
 const tc=Object.keys(A.cat).reduce((s,k)=>s+A.cat[k],0);let g=[],lg="",a=0;
 Object.keys(A.cat).forEach((k,ix)=>{const pc=A.cat[k]/(tc||1)*100,col=DC[k]||"hsl("+(ix*67%360)+" 70% 62%)";if(!(pc>0))return;g.push(`${col} ${a}% ${a+pc}%`);a+=pc;lg+=`<div><i style="background:${col}"></i>${E(CN[k]||k)}<b>${N(Math.round(pc))}٪</b></div>`});
 let hx=0,hb=null;hm.forEach((r,d)=>r.forEach((v,b)=>{if(v>hx){hx=v;hb=[d,b]}}));
 const ev=[];O.slice(0,40).forEach(o=>ev.push([+tsd(o),"🧾","طلب من "+((o.shop||{}).n||"—")+" بقيمة "+F(o.total)]));SH.forEach(x=>ev.push([+tsd(x),"🏪","محل جديد: "+(x.name||"")]));(C.returns||[]).slice(0,20).forEach(r=>ev.push([+tsd(r),"↩️","مرتجع من "+((r.shop||{}).n||"—")+" بقيمة "+F(r.total)]));(C.gedia||[]).forEach(x=>ev.push([+tsd(x),"🤝","طلب ماكينة جيديا من "+(x.name||"")]));(C.fawry||[]).forEach(x=>ev.push([+tsd(x),"🤝","طلب ماكينة فوري من "+(x.name||"")]));
 const evs=ev.filter(e=>e[0]>0).sort((x,y)=>y[0]-x[0]).slice(0,8);
 const dn=l=>l.filter(x=>x.status=="done"),sm=l=>l.reduce((x,o)=>x+(o.price||0),0);
 const FW=C.fawry||[],GD=C.gedia||[],fd_=dn(FW),gdn=dn(GD),fo=FW.filter(x=>!x.status||x.status=="new"||x.status=="contacted"),go_=GD.filter(x=>!x.status||x.status=="new"||x.status=="contacted");
 const qa=(k,ic,t,c)=>!k||can(k)?`<button onclick="${c}"><span>${ICO(ic)}</span>${t}</button>`:"";
 const lb=hourly?["٠٠:٠٠","١٢:٠٠","٢٣:٠٠"]:[0,Math.floor((nb-1)/2),nb-1].map(x=>new Date(p.st+x*D1).toLocaleDateString("ar-EG",{day:"numeric",month:"short"}));
 const tasks=[nw.length?tk("🧾",N(nw.length)+" طلب جديد مستني","أقدمهم "+ago(Math.min(...nw.map(o=>+tsd(o)))),"orders",nw.some(o=>Date.now()-tsd(o)>D1)):"",
  pr0?tk("⏱️",N(pr0)+" طلب قيد التجهيز من أكتر من ٣ أيام","راجع هل اتشحنوا","orders",1):"",
  prt?tk("↩️",N(prt)+" مرتجع معلّق","محتاج مراجعة واستلام","returns"):"",
  late.length?tk("💳",N(late.length)+" عميل متأخر في السداد +٣٠ يوم","إجمالي "+F(lateV),"collect",1):"",
  al.length?tk("📦",N(al.length)+" صنف محتاج مخزون"+(no?" ("+N(no)+" نفد)":""),"قليل أو نفد","inventory",no>0):"",
  rq.length?tk("🤝",N(rq.length)+" طلب ماكينة جديد","فوري وجيديا","fawry",rq.some(x=>Date.now()-tsd(x)>2*D1)):""].filter(Boolean);
 const pf=(v)=>hasCost()?F(v):"—";
 let H=pb(["orders","returns","expenses"])+`<div class="dx-row1" style="margin:10px 0 12px"><small class="mut" style="flex:1;font-size:12px;line-height:1.8">${now.toLocaleDateString("ar-EG",{weekday:"long",day:"numeric",month:"long"})} · آخر تحديث ${new Date(DLIVEAT||Date.now()).toLocaleTimeString("ar-EG",{hour:"2-digit",minute:"2-digit"})}</small></div>`
 +segH(dper,DP,"dPer")
 +`<div class="dx-qa">${qa("orders","🧾","طلب جديد","ADM.newOrder()")}${qa("returns","↩️","مرتجع جديد","ADM.newRet()")}${qa("inventory","📦","جرد مخزون","ADM.go('inventory')")}${qa("collect","💳","تحصيل","ADM.go('collect')")}${qa("expenses","💸","مصروف","ADM.go('expenses')")}${qa("products","🛍️","المنتجات","ADM.go('products')")}${qa("cust","👥","العملاء","ADM.go('cust')")}${qa("reports","📈","التقارير","ADM.go('reports')")}${qa("","📤","تصدير","ADM.expOrders()")}${qa("","🛍️","المتجر","ADM.close()")}</div><div class="dx-cols">`;
 H+=sec("dx-7","الإيراد وعدد الطلبات",'<span class="dx-lb">— الإيراد  - - الطلبات</span>',`<div class="dx-big">${F(A.rev)}</div><div>${dl(A.rev,B.rev)}</div>${ch2(rv,cn)}<div class="dx-dy"><span>${lb[0]}</span><span>${lb[1]}</span><span>${lb[2]}</span></div>`);
 H+=sec("dx-5","مركز المهام",`<span class="dx-t">${N(tasks.length)}</span>`,tasks.join("")||'<p class="e">كل حاجة تمام ✅</p>');
 H+=`<div class="dx-k8 dx-12">${kp("💰","إيراد الفترة",F(A.rev),dl(A.rev,B.rev))}${kp("✅","صافي المبيعات بعد المرتجع",F(A.net),dl(A.net,B.net))}${kp("🧾","عدد الطلبات",N(A.cnt),dl(A.cnt,B.cnt))}${kp("🧮","متوسط الطلب",F(Math.round(A.aov)),dl(A.aov,B.aov))}${kp("↩️","المرتجعات",F(A.retV),N(A.retN)+" مرتجع")}${kp("📉","نسبة المرتجع",N(Math.round(A.rr*10)/10)+"٪",dl(A.rr,B.rr,1))}${kp("📈","مجمل الربح",pf(A.gp),hasCost()?"تغطية التكلفة "+N(A.cov)+"٪":"ضيف سعر التكلفة للمنتجات")}${kp("💸","المصروفات",F(A.expV),dl(A.expV,B.expV,1))}${kp("🏆","صافي الربح",pf(A.np),"")}${kp("💳","مديونيات العملاء",F(totDue),"متأخر +٣٠ يوم: "+F(lateV))}${kp("📦","قيمة المخزون",F(invS),invC?"بالتكلفة: "+F(invC):"")}${kp("👥","عملاء نشطين",N(act),"تكرار الشراء "+N(rp)+"٪ · محلات جديدة "+N(ns))}</div>`;
 H+=sec("dx-5","هدف الشهر",`<span class="dx-lb">${N(now.getDate())} من ${N(dm)} يوم</span>`,goal?`<div class="dx-dn2"><div class="dx-ring" style="background:conic-gradient(var(--ac) 0 ${gp}%,rgba(127,140,190,.25) ${gp}% 100%)"><span>${N(gp)}٪</span></div><div class="dx-lg"><div>المحقق (صافي)<b>${F(MC.net)}</b></div><div>الهدف<b>${F(goal)}</b></div><div>المتبقي<b>${F(Math.max(0,goal-MC.net))}</b></div><div>المتوقع<b>${F(Math.round(pj))}</b></div></div></div>`:'<p class="e">حدّد هدف شهري من الإعدادات علشان تتابع تقدّمك.</p>');
 const sc={};A.O.forEach(o=>{sc[o.status]=(sc[o.status]||0)+1});const mxs=Math.max(...Object.keys(sc).map(k=>sc[k]),1);
 H+=sec("dx-7","حالة الطلبات",`<span class="dx-lb">${N(A.O.length)} طلب</span>`,ST.map(x=>brow(x[1],N(sc[x[0]]||0),(sc[x[0]]||0)/mxs*100,SC[x[0]])).join(""));
 H+=sec("dx-5","المبيعات حسب القسم","",g.length?`<div class="dx-dn2"><div class="dx-ring" style="background:conic-gradient(${g.join(",")})"><span>مبيعات<br>الأقسام</span></div><div class="dx-lg">${lg}</div></div>`:'<p class="e">لسه مفيش مبيعات تتحلل.</p>');
 H+=sec("dx-7","الأكثر مبيعًا",`<button class="b2" onclick="ADM.recalcBest()">تحديث صف «الأكثر مبيعًا» في التطبيق</button>`,tp.length?tp.map(x=>`<div class="dx-r"><div class="dx-th" style="--h:${x.h}">${E(x.e)}</div><div class="dx-i"><h3>${E(x.n)}</h3><div class="dx-bar"><i style="width:${Math.round(x.v/tp[0].v*100)}%"></i></div></div><b>${F(x.v)}</b></div>`).join(""):'<p class="e">أول طلب هيظهر هنا.</p>');
 H+=sec("dx-6","أفضل العملاء","",cs.length?cs.map((u,k)=>`<div class="dx-r"><span style="font-size:22px;width:30px;text-align:center">${["🥇","🥈","🥉","٤","٥"][k]}</span><div class="dx-i"><h3>${E(u.n)}</h3><small>${E(u.c||"—")} · ${N(u.k)} طلب</small></div><b>${F(u.v)}</b></div>`).join(""):'<p class="e">مفيش عملاء في الفترة دي.</p>');
 H+=sec("dx-6","المبيعات حسب المدينة","",cy.length?cy.map(x=>brow(E(x[0]),F(x[1]),x[1]/cy[0][1]*100)).join(""):'<p class="e">مفيش بيانات.</p>');
 H+=sec("dx-6","أعمار الديون",`${hasCollect()?`<button class="b2" onclick="ADM.go('collect')">التحصيل ‹</button>`:""}`,(()=>{const b=CL.reduce((s,u)=>[s[0]+u.b[0],s[1]+u.b[1],s[2]+u.b[2]],[0,0,0]),m=Math.max(...b,1);return totDue>0||b[0]+b[1]+b[2]>0?brow("حتى ٧ أيام",F(b[0]),b[0]/m*100,"#3DDC9A")+brow("٨ – ٣٠ يوم",F(b[1]),b[1]/m*100,"#FFB547")+brow("أكتر من ٣٠ يوم",F(b[2]),b[2]/m*100,"#FF6B81"):'<p class="e">مفيش مديونيات ✅</p>'})());
 H+=sec("dx-6","أوقات الذروة",hb?`<span class="dx-lb">الأنشط: ${WD[hb[0]]} ${BL[hb[1]]}</span>`:"",`<div class="dx-hm"><span></span>${BL.map(b=>`<small>${b}</small>`).join("")}${[6,0,1,2,3,4,5].map(d=>`<small>${WD[d]}</small>`+hm[d].map(v=>`<i style="background:rgba(124,147,255,${v?(.15+.85*v/(hx||1)).toFixed(2):.07})">${v?N(v):""}</i>`).join("")).join("")}</div>`);
 H+=notifBox();
H+=sec("dx-6","المرتجعات",`<button class="b2" onclick="ADM.go('returns')">عرض الكل ‹</button>`,(()=>{const k=Object.keys(A.rsn).map(x=>[x,A.rsn[x]]).sort((x,y)=>y[1]-x[1]);return A.retN?`<div class="dx-pr" style="margin-bottom:8px"><div><small>عدد</small>${N(A.retN)}</div><div><small>القيمة</small>${F(A.retV)}</div><div><small>نسبة من الإيراد</small>${N(Math.round(A.rr*10)/10)}٪</div></div>`+k.map(x=>brow(E(x[0]),F(x[1]),x[1]/k[0][1]*100,"#FF7BB5")).join(""):'<p class="e">مفيش مرتجعات في الفترة دي ✅</p>'})());
 H+=sec("dx-6","آخر النشاطات","",evs.length?evs.map(e=>`<div class="dx-r"><span style="font-size:20px">${e[1]}</span><div class="dx-i"><h3>${E(e[2])}</h3></div><small>${ago(e[0])}</small></div>`).join(""):'<p class="e">مفيش نشاط لسه.</p>');
 H+=sec("dx-12","المخزون",`<button class="b2" onclick="ADM.go('inventory')">جرد المخزون ‹</button>`,tr.length?`<div class="dx-pr" style="margin-bottom:8px"><div><small>قيمة المخزون</small>${F(invS)}</div><div><small>أصناف متتبعة</small>${N(tr.length)}</div><div><small>قليلة</small>${N(al.length-no)}</div><div><small>نفدت</small>${N(no)}</div></div>`+(al.length?al.slice(0,6).map(x=>{const k=sst(x),lw=x.lw||x.m*2;return`<div class="dx-r"><div class="dx-th" style="--h:${x.h||200}">${E(x.e||"📦")}</div><div class="dx-i"><h3>${E(x.n)}</h3><div class="dx-bar"><i style="width:${Math.min(100,Math.round(x.s/lw*100))}%"></i></div></div><small>${N(x.s)} قطعة</small><span class="dx-t stk-${k}">${k=="out"?"نفد":"قليل"}</span></div>`}).join(""):'<p class="e">كل الأصناف المتتبعة مخزونها كويس ✅</p>'):'<p class="e">لسه مفيش صنف متتبع. اكتب المخزون من تاب المخزون.</p>');
 H+=`<section class="dx-g dx-fw dx-6"><div class="dx-ag"><div><span class="dx-lb">وكيل معتمد بمحافظة مطروح</span><h2>ماكينة فوري</h2><div class="dx-pr"><div><small>السعر</small>${F(fp)}</div><div><small>طلبات</small>${N(FW.length)}</div><div><small>إيراد محقق</small>${F(fd_.length*fp)}</div><div><small>إيراد متوقع</small>${F(fo.length*fp)}</div></div></div><div class="dx-pos" aria-hidden="true"></div></div>${pipe(FW)}</section>`;
 H+=`<section class="dx-g dx-go dx-6"><div class="dx-ag"><div><span class="dx-lb">وكيل جيديا</span><h2>مكن جيديا</h2><div class="dx-pr"><div><small>تمليك / تأمين</small>${F(gb)} / ${F(gd)}</div><div><small>طلبات</small>${N(GD.length)}</div><div><small>إيراد محقق</small>${F(sm(gdn))}</div><div><small>إيراد متوقع</small>${F(sm(go_))}</div></div></div><div class="dx-pos" aria-hidden="true"></div></div>${pipe(GD)}</section>`;
 H+=sec("dx-12","أحدث الطلبات",`<button class="b2" onclick="ADM.go('orders')">عرض الكل ‹</button>`,O.length?O.slice(0,6).map(o=>{const s=o.shop||{};return`<div class="dx-r"><div class="dx-i"><h3>${E(s.n)}</h3><small>${E(s.c||"")} · ${ago(+tsd(o))}</small></div><b>${F(o.total)}</b><span class="dx-t dx-t-${E(o.status)}">${stn(o.status)}</span></div>`}).join(""):'<p class="e">مفيش طلبات لسه.</p>');
 if(!SIMPLE){$("v").innerHTML=H+"</div>";return}
 /* الوضع المبسّط: أزرار سريعة + ٤ أرقام + المهام + الرسم + الأكثر مبيعًا + أحدث الطلبات. الباقي تحت "تفاصيل أكتر" */
 const COLS='<div class="dx-cols">',ix=H.indexOf(COLS),qi=H.indexOf('<div class="dx-qa">'),head=H.slice(0,qi<0?ix:qi),parts=H.slice(ix+COLS.length).split(/(?=<section class="dx-g|<div class="dx-k8)/);
 const hd=t=>'<div class="dx-h"><b>'+t+'</b>',pick=t=>parts.find(x=>x.indexOf(hd(t))>-1&&x.indexOf(hd(t))<40)||"";
 const tS=[nw.length?tk("🧾",N(nw.length)+" طلب جديد مستني","أقدمهم "+ago(Math.min(...nw.map(o=>+tsd(o)))),"orders",nw.some(o=>Date.now()-tsd(o)>D1)):"",
  al.length?tk("📦",N(al.length)+" صنف محتاج مخزون"+(no?" ("+N(no)+" نفد)":""),"قليل أو نفد","inventory",no>0):"",
  rq.length?tk("🤝",N(rq.length)+" طلب ماكينة جديد","فوري وجيديا","fawry",rq.some(x=>Date.now()-tsd(x)>2*D1)):""].filter(Boolean);
 const T4=["الإيراد وعدد الطلبات","الأكثر مبيعًا","أحدث الطلبات"],keep=T4.map(pick),used=keep.filter(Boolean).concat(pick("مركز المهام"));
 const more=parts.filter(x=>x&&used.indexOf(x)<0);
 const qs='';
 const k4='<div class="dx-k8 dx-12 dx-hero">'+kp("💰",DP==1?"إيراد اليوم":"إيراد الفترة",F(A.rev),dl(A.rev,B.rev))+kp("⏳","في انتظار التأكيد",N(nw.length),"طلبات جديدة محتاجة تصرف")+kp("🧮","متوسط الطلب",F(Math.round(A.aov)),dl(A.aov,B.aov))+kp("✅","إجمالي الإيرادات",F(A.net),"بعد المرتجع")+kp("📦","المنتجات",N(PR.length),al.length?N(al.length)+" قربت تخلص":"المخزون تمام")+kp("👥","العملاء",N(act),"تكرار الشراء "+N(rp)+"٪")+'</div>';
 const tsec=sec("dx-5","مركز المهام",`<span class="dx-t">${N(tS.length)}</span>`,tS.join("")||'<p class="e">كل حاجة تمام ✅</p>');
 $("v").innerHTML=head+qs+COLS+k4+tsec+keep.join("")+'</div><details class="dx-det" ontoggle="ADM.dashRep()"><summary>📊 تفاصيل أكتر (رسوم وتحليلات)</summary><div id="dashRep"></div><div class="dx-row1" style="margin:0 0 10px"><button class="b2" onclick="ADM.go(\'reports\')">التقارير الكاملة ‹</button></div>'+COLS+more.join("")+'</div></details>'};

/* =====================  الطلبات  ===================== */
const OF={q:"",st:"all",pay:"all",per:"all",lim:30,iv:"all",ret:"all"};
const opay=o=>{if(!ok(o))return"x";const d=due(o);return d<0?"cr":d<=0?"paid":(o.paid||0)>0?"part":"unpaid"};
const PAYN={unpaid:["غير مدفوع","err"],part:["مدفوع جزئيًا","warn"],paid:["مدفوع","ok"],cr:["رصيد للعميل","info"],x:["",""]};
const perStart=k=>{const n=new Date(),d0=new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime();return k=="today"?d0:k=="7"?d0-6*864e5:k=="30"?d0-29*864e5:k=="m"?new Date(n.getFullYear(),n.getMonth(),1).getTime():0};
const PERSEL=[["all","كل الوقت"],["today","النهاردة"],["7","آخر ٧ أيام"],["30","آخر ٣٠ يوم"],["m","الشهر ده"]];
V.orders=()=>vw(["orders","returns","shops","products"],()=>{
 $("v").innerHTML=pb(["orders","returns"])+`<div class="dx-row1"><input id="q_o" type="search" placeholder="ابحث برقم الطلب أو الفاتورة أو الاسم أو الموبايل" value="${E(OF.q)}" oninput="ADM.oq(this.value)"><button class="b" onclick="ADM.newOrder()">+ طلب يدوي</button><button class="b2" onclick="ADM.go('returns')">المرتجعات ‹</button></div><div id="chp"></div><div class="dx-row1" style="margin:0 0 8px"><select onchange="ADM.of_('pay',this.value)" aria-label="الدفع">${[["all","كل حالات الدفع"],["unpaid","غير مدفوع"],["part","مدفوع جزئيًا"],["paid","مدفوع"]].map(x=>`<option value="${x[0]}"${OF.pay==x[0]?" selected":""}>${x[1]}</option>`).join("")}</select><select onchange="ADM.of_('per',this.value)" aria-label="الفترة">${PERSEL.map(x=>`<option value="${x[0]}"${OF.per==x[0]?" selected":""}>${x[1]}</option>`).join("")}</select><select onchange="ADM.of_('iv',this.value)" aria-label="الفواتير">${[["all","كل الطلبات"],["has","عليها فاتورة"],["none","من غير فاتورة"]].map(x=>`<option value="${x[0]}"${OF.iv==x[0]?" selected":""}>${x[1]}</option>`).join("")}</select><select onchange="ADM.of_('ret',this.value)" aria-label="المرتجعات">${[["all","كل الحالات"],["has","عليها مرتجع"],["none","من غير مرتجع"]].map(x=>`<option value="${x[0]}"${OF.ret==x[0]?" selected":""}>${x[1]}</option>`).join("")}</select>${SIMPLE?"":''}</div><div id="lst"></div>`;olst();invSweep()});
const oq=v=>{OF.q=v;OF.lim=30;olst()};
const of_=(k,v)=>{OF[k]=v;OF.lim=30;olst()};
const olst=()=>{const q=OF.q.trim().toLowerCase(),all=C.orders||[],cnt={all:all.length},ps=perStart(OF.per);all.forEach(o=>{cnt[o.status]=(cnt[o.status]||0)+1});
 const L=all.filter(o=>{if(OF.st!="all"&&o.status!=OF.st)return false;if(OF.pay!="all"&&opay(o)!=OF.pay)return false;if(OF.iv=="has"&&!o.inv)return false;if(OF.iv=="none"&&o.inv)return false;if(OF.ret=="has"&&!(retVal(o._id)>0))return false;if(OF.ret=="none"&&retVal(o._id)>0)return false;if(ps&&+tsd(o)<ps)return false;
  if(q){const s=o.shop||{};if([s.n,s.p,s.c,sid(o._id),o._id,o.inv?invNo(o.inv.no):"",(o.items||[]).map(i=>i.n).join(" "),o.note,o.anote].join(" ").toLowerCase().indexOf(q)<0)return false}return true});
 $("chp").innerHTML=chipsH([["all","الكل",cnt.all]].concat(ST.map(x=>[x[0],x[1],cnt[x[0]]||0])),OF.st,"ost");
 const sum=L.filter(ok).reduce((s,o)=>s+(o.total||0),0),dueT=L.filter(isRec).reduce((s,o)=>s+Math.max(0,due(o)),0);
 const invL=L.filter(o=>o.inv);
 const invBar=OF.iv=="has"?`<div class="dx-k8" style="margin:0 0 12px">${kp("📄","عدد الفواتير",N(invL.length),"")}${kp("💰","قيمة الفواتير",F(invL.reduce((t,o)=>t+(o.total||0)-retVal(o._id),0)),"بعد المرتجع")}${kp("💵","المدفوع",F(invL.reduce((t,o)=>t+(o.paid||0),0)),"")}${kp("💳","المتبقي",F(invL.reduce((t,o)=>t+Math.max(0,due(o)),0)),"")}</div><div class="dx-row1" style="margin:0 0 10px"><button class="b2" onclick="ADM.newInv()">+ فاتورة بيع</button><button class="b2" onclick="ADM.invAll()">إصدار فواتير المستحق</button><span style="flex:1"></span></div><p class="mut" style="margin:0 0 10px">الفاتورة بتتعمل تلقائي لما الطلب يتشحن أو يتسلم.</p>`:"";
 $("lst").innerHTML=invBar+`<p class="mut" style="margin:0 2px 8px">${N(L.length)} طلب · إجمالي ${F(sum)}${dueT?" · متبقي على العملاء "+F(dueT):""}</p>`+(L.length?L.slice(0,OF.lim).map(ocard).join("")+(L.length>OF.lim?`<button class="b2" style="width:100%" onclick="ADM.omore()">عرض المزيد (${N(L.length-OF.lim)})</button>`:""):'<div class="c cemp" style="text-align:center;padding:34px 0;color:#8A8A8A;font-weight:600">لا توجد طلبات</div>')};
const ost=k=>{OF.st=k;OF.lim=30;olst()};
const omore=()=>{OF.lim+=30;olst()};
/* الوضع المبسّط: زر واحد ينقل الطلب للخطوة اللي بعدها */
const NXT={new:["processing","▶️ ابدأ التجهيز"],processing:["shipped","🚚 تم الشحن"],shipped:["done","✔️ تم التسليم"]};
/* ===== شاشة الطلب: بياناته + فاتورته + مرتجعه في مكان واحد ===== */
let OD=null;
const ordClose=()=>{const e=$("ordv");if(e)e.remove();OD=null};
const ordOpen=id=>{OD=id;ordDraw()};
const ordDraw=()=>{const o=oById(OD);if(!o)return ordClose();
 const s=o.shop||{},rv=retVal(o._id),paid=r2(o.paid||0),net=r2((o.total||0)-rv),dv=due(o),R=(C.returns||[]).filter(r=>r.oid==o._id),ps=opay(o),pn=PAYN[ps];
 let e=$("ordv");if(!e){e=document.createElement("div");e.id="ordv";$("adm").appendChild(e)}
 const invChip=o.inv?(String(o.inv.no)===sid(o._id)?`<span class="odc ${ok(o)?"":"odc-off"}">فاتورة = طلب ${sid(o._id)}</span>`:`<span class="odc ${ok(o)?"":"odc-off"}">فاتورة ${invNo(o.inv.no)} · طلب ${sid(o._id)}</span>`):`<span class="odc odc-off">مفيش فاتورة</span>`;
 const retChip=R.length?`<span class="odc ${R.some(r=>r.status=="done")?"odc-ok":"odc-warn"}">مرتجع ${F(rv)}</span>`:`<span class="odc odc-off">مفيش مرتجع</span>`;
 const kv=(k,v)=>`<div class="od-kv"><span>${k}</span><b>${v}</b></div>`;
 const items=(o.items||[]).map(i=>{const u=oliImg(i);const p=(C.products||[]).filter(x=>x.id==i.id)[0]||{};
  return `<li class="oli"><span class="oli-th">${u?`<img src="${u}" alt="" loading="lazy">`:`<i>${p.e||"📦"}</i>`}</span><span class="oli-n">${E(i.n)}<small>${N(i.q)} × ${F(i.price)}</small></span><b>${F(i.q*i.price)}</b></li>`}).join("");
 const cnt=(o.items||[]).reduce((a,i)=>a+(+i.q||0),0);
 e.innerHTML=`<div class="odh"><button class="ib" onclick="ADM.ordClose()" aria-label="رجوع"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div class="ttl">طلب ${sid(o._id)}</div><span style="width:38px"></span></div>
 <div class="odb">
  <div class="c od-hd"><div class="r"><div><b>${E(s.n||"طلب")}</b><small>${fdt(+tsd(o))}${o.manual?" · يدوي":""}</small></div><span class="dx-t dx-t-${E(o.status)}">${stn(o.status)}</span></div></div>
  <div class="c"><h4 class="od-h">العميل والمحل</h4>
   ${kv("المحل",E(s.n||"—"))}${kv("صاحب المحل",E(s.o||"—"))}
   ${kv("الموبايل",s.p?`<span dir="ltr"><a href="${tel(s.p)}">${E(s.p)}</a> · <a href="${wa(s.p)}" target="_blank" rel="noopener">واتساب</a></span>`:"—")}
   ${kv("العنوان",E(s.c||"—"))}
   ${o.note?`<p class="an">📝 ملاحظة العميل: ${E(o.note)}</p>`:""}</div>
  <div class="c"><h4 class="od-h">المنتجات · ${N((o.items||[]).length)} صنف · ${N(cnt)} قطعة</h4><ul class="odl">${items}</ul></div>
  <div class="c"><h4 class="od-h">الملخص</h4>
   ${kv("المجموع",F(o.sub))}${o.disc?kv("الخصم","−"+F(o.disc)):""}${kv("الشحن",o.ship?F(o.ship):"مجاني")}${rv?kv("مرتجع","−"+F(rv)):""}
   <div class="od-kv od-kv-t"><span>الإجمالي</span><b>${F(net)}</b></div>
   ${kv("المدفوع",F(paid))}<div class="od-kv"><span>المتبقي</span><b class="${dv>0?"dx-dn":"dx-up"}">${dv>0?F(dv):dv<0?"رصيد "+F(-dv):"خالص"}</b></div>
   ${kv("طريقة الدفع",pn&&pn[0]?pn[0]:"—")}</div>
  <div class="c"><h4 class="od-h">تحديث الحالة</h4>
   <div class="oa od-actions">${NXT[o.status]?`<button class="b stx" onclick="ADM.setO('${o._id}','${NXT[o.status][0]}',this)">${NXT[o.status][1]}</button>`:`<span class="mut" style="font-size:13px">مفيش خطوة جاية${o.status=="cancelled"?" (الطلب ملغي)":""}</span>`}${dv>0?`<button class="b2" onclick="ADM.payM('${o._id}')">💵 دفعة</button>`:""}<button class="b2" onclick="ADM.invoice('${o._id}')">📄 ${o.inv?"الفاتورة":"إصدار فاتورة"}</button><button class="b2" onclick="ADM.newRet('${o._id}')">↩️ مرتجع</button><button class="b2" onclick="ADM.onote('${o._id}')">📝 ملاحظة</button><a class="b2" href="${wa(s.p)}" target="_blank" rel="noopener">واتساب</a><a class="b2" href="${tel(s.p)}">📞</a>
    <details class="adv2"><summary class="b2">⋯ المزيد</summary>${ok(o)?`<button class="b2 d" onclick="ADM.ordCancel('${o._id}')">✖️ إلغاء الطلب</button>`:""}</details></div></div>
  <button class="od-row" onclick="ADM.invoice('${o._id}')"><span>الفاتورة</span>${invChip}<span class="od-ar">›</span></button>
  <button class="od-row" onclick="ADM.ordRet('${o._id}')"><span>المرتجع</span>${retChip}<span class="od-ar">›</span></button>
 </div>`;
};
const oliImg=i=>{try{return (window.omdaImgUrl&&window.omdaImgUrl(i.id,140))||""}catch(e){return ""}};
const ordCancel=id=>{mdl("إلغاء الطلب "+sid(id),`<p style="margin:0 0 4px">الطلب هيتلغى والمخزون هيرجع. متأكد؟</p><div class="oa" style="margin-top:12px"><button class="b d" onclick="ADM.cm();ADM.setO('${id}','cancelled')">إلغاء الطلب</button><button class="b2" onclick="ADM.cm()">رجوع</button></div>`)};
const ordRet=id=>{const o=oById(id);if(!o)return;const R=(C.returns||[]).filter(r=>r.oid==id);
 if(!R.length)return newRet(id);
 const rows=R.map(r=>`<div class="r" style="padding:6px 0;border-bottom:1px solid #EFEFEF"><div><b>${F(r.total||0)}</b><small style="display:block;color:#667">${fd(r.at||r.createdAt||Date.now())}${r.reason?" · "+E(r.reason):""}</small></div>${r.status=="done"?bdc("اتستلم","ok"):bdc("معلّق","warn")}</div>`).join("");
 mdl("مرتجعات الطلب "+sid(id),rows+`<div class="oa" style="margin-top:12px"><button class="b" onclick="ADM.cm();ADM.newRet('${id}')">+ مرتجع جديد</button></div>`);
};
const ocard=o=>{const s=o.shop||{},rv=retVal(o._id),paid=r2(o.paid||0),net=r2((o.total||0)-rv),dv=due(o),ps=opay(o),pn=PAYN[ps];
 return `<div class="c oc" onclick="ADM.ordOpen('${o._id}')"><div class="r"><div><b>${E(s.n)}</b> <small>${sid(o._id)}${o.manual?" · يدوي":""}</small></div><span class="dx-t dx-t-${E(o.status)}">${stn(o.status)}</span>${rv>0?`<span class="dx-t" style="background:#FDECEC;color:#B3261E">مرتجع ${F(rv)}</span>`:""}</div>${OF.iv=="has"&&o.inv?`<div class="r" style="margin:4px 0 0"><small><span dir="ltr">${invNo(o.inv.no)}</span> · ${fd(o.inv.at)}</small>${!ok(o)?bdc("ملغاة","err"):dv>0.5?bdc("متبقي "+F(dv),"warn"):bdc("خالصة","ok")}</div>`:""}
 <p>${E(s.p)}${s.c?" · "+E(s.c):""} · ${fdt(+tsd(o))}${pn[0]&&!SIMPLE?" · "+bdc(pn[0],pn[1]):""}</p>
 <ul>${(o.items||[]).map(i=>`<li>${E(i.n)} × ${N(i.q)} <small>= ${F(i.q*i.price)}</small></li>`).join("")}</ul>
 ${o.note?`<p>ملاحظة العميل: ${E(o.note)}</p>`:""}${o.anote?`<p class="an">📝 ${E(o.anote)}</p>`:""}
 <div class="ot"><span>المجموع ${F(o.sub)}</span>${o.disc?`<span>خصم −${F(o.disc)}</span>`:""}<span>شحن ${o.ship?F(o.ship):"مجاني"}</span>${rv?`<span class="dx-dn">مرتجع −${F(rv)}</span>`:""}<b>الإجمالي ${F(net)}</b></div>
 ${ok(o)&&!SIMPLE?`<div class="dx-bar" style="margin:8px 0 4px"><i style="width:${net>0?Math.min(100,Math.round(paid/net*100)):100}%;background:linear-gradient(90deg,#12A36B,#3DDC9A)"></i></div><div class="r"><small>مدفوع ${F(paid)}</small><small class="${dv>0?"dx-dn":"dx-up"}">${dv>0?"متبقي "+F(dv):dv<0?"رصيد للعميل "+F(-dv):"خالص ✔"}</small></div>`:""}
 ${(o.pays||[]).length?`<details><summary>سجل الدفعات (${N(o.pays.length)})</summary>${o.pays.map((p,i)=>`<div class="r pyr"><span>${F(p.a)} · ${E(p.m||"")} · ${fd(p.d)}${p.n?" · "+E(p.n):""}</span><button class="b2 d" onclick="ADM.delPay('${o._id}',${i})" aria-label="حذف الدفعة">✕</button></div>`).join("")}</details>`:""}
 <div class="oa" onclick="event.stopPropagation()">${NXT[o.status]?`<button class="b stx" onclick="ADM.setO('${o._id}','${NXT[o.status][0]}',this)">${NXT[o.status][1]}</button>`:""}
 ${SIMPLE?'<details class="adv2"><summary class="b2">⋯ المزيد</summary>':""}${ok(o)?`<button class="b2" onclick="ADM.payM('${o._id}')">💵 دفعة</button>`:""}${ok(o)||o.inv?`<button class="b2" onclick="ADM.invoice('${o._id}')">📄 ${o.inv?invNo(o.inv.no):"فاتورة"}</button>`:""}${ok(o)?`<button class="b2" onclick="ADM.newRet('${o._id}')">↩️ مرتجع</button>`:""}<button class="b2" onclick="ADM.onote('${o._id}')">📝 ملاحظة</button>${ok(o)?`<button class="b2 d" onclick="ADM.ordCancel('${o._id}')">✖️ إلغاء الطلب</button>`:""}${SIMPLE?"</details>":""}<a class="b2" href="${wa(s.p)}" target="_blank" rel="noopener">واتساب</a><a class="b2" href="${tel(s.p)}">📞</a></div></div>`};

/* تغيير حالة الطلب مع خصم/إرجاع المخزون */
const chgStatus=(id,v)=>{const ref=DB.doc("orders/"+id);return ref.get().then(d=>{const o=d.data()||{},dc=["processing","shipped","done"].indexOf(v)>-1,sg=(dc&&!o.stk)?-1:((v=="new"||v=="cancelled")&&o.stk)?1:0,b=DB.batch();let ch=Promise.resolve(0);
 if(!sg){b.update(ref,{status:v})}else{const m={};(o.items||[]).forEach(i=>{m[i.id]=(m[i.id]||0)+i.q*sg});ch=stockOps(b,m,(sg<0?"خصم طلب ":"إرجاع طلب ")+sid(id));b.update(ref,{status:v,stk:sg<0})}
 return ch.then(n=>b.commit().then(()=>{try{ptsSync(id,v)}catch(e){}alog("order","طلب "+sid(id)+" ("+((o.shop||{}).n||"")+") ← "+stn(v));try{if(o.uid&&v!==o.status){const tx=PUSH_TXT[v];if(tx)pushNotify(o.uid,tx.t,tx.b(sid(id)),{order:id,status:v});else pushNotify(o.uid,"تحديث على طلبك","في تحديث على طلب رقم "+sid(id),{order:id,status:v})}}catch(e){}const r={n,sg};if((v=="shipped"||v=="done")&&!o.inv)return issueInv(id).then(()=>r,e=>{console.error(e);toast("الحالة اتغيّرت بس الفاتورة ما اتعملتش");return r});return r}))})};

/* إشعار ويب للعميل لما حالة طلبه تتغير — بيمر على /api/push (OneSignal) بالتوكن بتاع الأدمن */
const pushNotify=(uid,title,body,data)=>{try{
  if(!uid||!window.fetch)return;
  const tk=(window.omdaIdToken?window.omdaIdToken():(window.AU&&AU.currentUser?AU.currentUser.getIdToken():Promise.resolve("")));
  Promise.resolve(tk).then(t=>fetch("/api/push",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},
    body:JSON.stringify({uid:uid,headings:{ar:String(title||"العمدة"),en:"Alomda"},contents:{ar:String(body||title||"في تحديث على طلبك"),en:String(body||"Order update")},data:data||{},url:"/"})})).catch(()=>{});
}catch(e){}};
const PUSH_ST={new:"تم استلام طلبك",processing:"طلبك بيتجهز",shipped:"طلبك في الطريق",done:"طلبك وصل",cancelled:"طلبك اتلغى"};
/* نصوص الإشعارات الرسمية — العنوان لحد 30 حرف والنص لحد 90، {رقم_الطلب} = رقم الطلب الحقيقي */
const PUSH_TXT={
 new:{t:"استلمنا طلبك ✅",b:n=>"استلمنا طلبك رقم "+n+" وهنكلمك نأكده معاك قبل الشحن. شكرًا لثقتك في العمدة."},
 processing:{t:"طلبك بيتجهز 📦",b:n=>"بنحضر طلبك رقم "+n+" دلوقتي، وهنبلغك أول ما يطلع مع المندوب."},
 shipped:{t:"طلبك في الطريق 🛵",b:n=>"المندوب في السكة ليك بطلب رقم "+n+". خليك مستعد واستلمه."},
 done:{t:"طلبك وصل ✅",b:n=>"طلبك رقم "+n+" اتسلم. لو فيه أي حاجة مش عاجبانك كلمنا وإحنا معاك."},
 cancelled:{t:"الطلب اتلغى",b:n=>"طلبك رقم "+n+" اتلغى. لو مش انت اللي لغيت الطلب كلمنا فورًا."},
 returned:{t:"المرتجع اتسجل",b:n=>"سجلنا مرتجع الطلب رقم "+n+". الفلوس هترجعلك خلال ٣ أيام عمل."}
};

/* ===== الإشعارات: إرسال لكل المستخدمين + تشغيلها على الجهاز ده ===== */
const notifBox = () => sec("dx-12","الإشعارات",`<span class="dx-lb">OneSignal</span>`,
  `<p class="mut">اكتب عنوان ونص الإشعار وابعته لكل اللي مفعّلين الإشعارات في التطبيق.</p>
   <div class="g">${fi("nt_t","العنوان","تحديث من العمدة")}${fi("nt_b","النص","")}</div>
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
     <button class="b" onclick="ADM.sendPushAll()">📢 ابعت للكل</button>
     <button class="b2" onclick="ADM.enablePush()">🔔 فعّل الإشعارات على الجهاز ده</button>
   </div>`);
V.nt=()=>vw(["settings"],()=>{$("v").innerHTML=notifBox()});
const OST_BUSY={};
const setO=(id,v,el)=>{if(OST_BUSY[id])return;OST_BUSY[id]=1;
 if(el){el.disabled=true;el.textContent="بيتحدّث…"}
 const done=()=>{delete OST_BUSY[id]};
 const tm=setTimeout(()=>{done();if(el)el.disabled=false;toast("السيرفر اتأخر في تحديث الحالة — جرّب تاني")},25000);
 chgStatus(id,v).then(r=>{clearTimeout(tm);done();flush();inv("orders","products");toast(r.n?(r.sg<0?"تم التحديث وخصم المخزون":"تم التحديث وإرجاع المخزون"):"تم التحديث");refresh()}).catch(e=>{clearTimeout(tm);done();fail(e);refresh()})};
const onote=id=>{const o=oById(id);if(!o)return;const t=prompt("ملاحظة داخلية على الطلب (العميل مبيشوفهاش):",o.anote||"");if(t===null)return;DB.doc("orders/"+id).update({anote:t.trim()}).then(()=>{o.anote=t.trim();toast("اتحفظت");olst()}).catch(fail)};

/* دفعات */
const payM=id=>{const o=oById(id);if(!o)return;const dv=Math.max(0,due(o));
 mdl("تسجيل دفعة — "+E((o.shop||{}).n),`<p class="mut">${sid(id)} · المتبقي <b>${F(dv)}</b></p><div class="g">${fi("pa","المبلغ",dv||"","decimal")}${fs("pm","طريقة الدفع",PMS)}${fi("pd","التاريخ",dstr(Date.now()),"","","date")}${fi("pn","ملاحظة (اختياري)","")}</div>`,`<button class="b" onclick="ADM.savePay('${id}')">حفظ الدفعة</button>`)};
const savePay=id=>{const a=num(gv("pa")),o=oById(id);if(!(a>0)){toast("اكتب مبلغ صحيح");return}const dv=due(o);if(a>dv+.001&&!confirm("المبلغ أكبر من المتبقي ("+F(dv)+"). تسجّله برضه؟"))return;
 DB.doc("orders/"+id).update({paid:INC(r2(a)),pays:AUN({a:r2(a),m:gv("pm"),d:dms(gv("pd")),n:gv("pn"),by:ME.name})}).then(()=>{alog("payment","دفعة "+F(a)+" على طلب "+sid(id)+" — "+(o.shop||{}).n);flush();inv("orders");closeM();toast("اتسجّلت الدفعة");refresh()}).catch(fail)};
const delPay=(id,i)=>{if(!confirm("حذف الدفعة دي؟ هيتعدّل المتبقي على العميل."))return;const ref=DB.doc("orders/"+id);ref.get().then(d=>{const o=d.data()||{},p=(o.pays||[]).slice(),x=p[i];if(!x)return;p.splice(i,1);return ref.update({pays:p,paid:INC(-(x.a||0))}).then(()=>{alog("payment","حذف دفعة "+F(x.a)+" من طلب "+sid(id));flush();inv("orders");toast("اتحذفت الدفعة");refresh()})}).catch(fail)};

/* محرر الأصناف (للطلبات اليدوية والمرتجعات) */
const prodOpts=()=>(C.products||[]).map(p=>`<option value="${p.id}">${E(p.e||"")} ${E(p.n)} — ${F(p.p)}</option>`).join("");
const edTable=add=>`<div class="tw"><table class="tb"><thead><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th><th></th></tr></thead><tbody id="ed_b"></tbody></table></div>${add?`<div class="tbar" style="margin-top:8px"><select id="ed_p" style="flex:1;margin:0" onchange="ADM.edAdd()">${prodOpts()}</select><button class="b2" onclick="ADM.edAdd()">+ إضافة صنف</button></div>`:""}`;
const edDraw=()=>{const b=$("ed_b");if(!b)return;b.innerHTML=ED.lines.length?ED.lines.map((l,i)=>`<tr><td>${E(l.n)}${l.max!=null?`<br><small>المتاح للإرجاع: ${N(l.max)}</small>`:""}</td><td><input class="sk" inputmode="numeric" value="${l.q}" oninput="ADM.edQ(${i},this.value)" aria-label="الكمية"></td><td>${ED.pe?`<input class="sk" inputmode="decimal" value="${l.price}" oninput="ADM.edP(${i},this.value)" aria-label="السعر">`:F(l.price)}</td><td id="ed_t${i}">${F(l.q*l.price)}</td><td>${ED.rm?`<button class="b2 d" onclick="ADM.edDel(${i})" aria-label="حذف">✕</button>`:""}</td></tr>`).join(""):'<tr><td colspan="5" class="e">لسه مفيش أصناف</td></tr>';edSum()};
const edSum=()=>{ED.lines.forEach((l,i)=>{const t=$("ed_t"+i);if(t)t.textContent=F(l.q*l.price)});if(ED.onSum)ED.onSum()};
const edQ=(i,v)=>{const n=num(v);ED.lines[i].q=n>=0?Math.floor(n):0;try{retSum()}catch(e){}edSum()};
const edP=(i,v)=>{const n=num(v);ED.lines[i].price=n>=0?n:0;edSum()};
const edDel=i=>{ED.lines.splice(i,1);edDraw()};
const edAdd=()=>{const s=$("ed_p");if(!s)return;const p=pById(s.value);if(!p)return;const l=ED.lines.find(x=>x.id==p.id);if(l)l.q+=p.m||1;else ED.lines.push({id:p.id,n:p.n,q:p.m||1,price:p.p});try{s.value=""}catch(e){}edDraw()};

/* طلب يدوي */
const cfgDisc=()=>{const d=(C.settings||{}).disc;return(d&&d.length?d.map(t=>[t.min,t.pct]):[[3000,3],[7000,5],[15000,8]])};
const dtier=sub=>{let pc=0;cfgDisc().forEach(t=>{if(sub>=t[0])pc=t[1]});return pc};
const ordSum=()=>{const sub=r2(ED.lines.reduce((s,l)=>s+l.q*l.price,0));
 if(!ED.ctx.dd&&$("f_dis"))$("f_dis").value=Math.round(sub*dtier(sub)/100);
 const dis=Math.min(sub,Math.max(0,num(gv("dis"))||0)),net=sub-dis;
 if(!ED.ctx.ds&&$("f_shp"))$("f_shp").value=(!net||net>=((C.settings||{}).freeShip||5000))?0:((C.settings||{}).ship==null?40:(C.settings||{}).ship);
 const t=$("o_tot");if(t)t.textContent=F(net+Math.max(0,num(gv("shp"))||0))};
const cuCh=()=>{const w=$("f_walk"),c=$("f_cu");if(w&&c)w.style.display=c.value?"none":""};
const newOrder=k=>need(["shops","products","returns","settings"],()=>{
 ED.lines=[];ED.pe=1;ED.rm=1;ED.ctx={dd:0,ds:0};ED.onSum=ordSum;
 const sh=(C.shops||[]).filter(x=>x.status!="blocked");
 mdl("طلب جديد (يدوي)",`${fs("cu","العميل",[["","— عميل غير مسجّل —"]].concat(sh.map(x=>[x._id,x.name+" · "+(x.phone||"")])),k&&shopDoc(k)?k:"","ADM.cuCh()")}<div class="g" id="f_walk">${fi("wn","اسم المحل / العميل","")}${fi("wp","الموبايل","","tel")}${fi("wc","المدينة / العنوان","")}</div><h3 class="sh2">الأصناف</h3>${edTable(1)}<div class="g" style="margin-top:10px">${fi("dis","الخصم (ج.م)","0","decimal")}${fi("shp","الشحن (ج.م)","0","decimal")}</div><div class="sum" style="margin:6px 0 10px"><div class="t" style="border:0;margin:0;padding:0"><span>الإجمالي</span><span id="o_tot">—</span></div></div><div class="g">${fs("ost","الحالة",[["new","جديد"],["processing","قيد التجهيز"],["shipped","اتشحن"],["done","تم التسليم"]],"new")}${fs("opm","طريقة الدفع",PMS)}${fi("opa","المدفوع مقدمًا (ج.م)","0","decimal")}${fi("onote","ملاحظة","")}</div>`,`<button class="b" onclick="ADM.saveOrder()">حفظ الطلب</button>`,1);
 $("f_dis").addEventListener("input",()=>{ED.ctx.dd=1;ordSum()});$("f_shp").addEventListener("input",()=>{ED.ctx.ds=1;ordSum()});edDraw();cuCh()});
let ORD_SAVING=0;
const saveOrder=()=>{const ls=ED.lines.filter(l=>l.q>0);if(!ls.length){toast("أضف صنف واحد على الأقل");return}
 const cu=gv("cu");let sh,uid=null;if(cu){const c=shopDoc(cu);sh={n:c.name||"",p:c.phone||"",c:c.city||""};uid=cu}else{const n=gv("wn");if(!n){toast("اكتب اسم العميل");return}sh={n,p:gv("wp"),c:gv("wc")}}
 const sub=r2(ls.reduce((s,l)=>s+l.q*l.price,0)),disc=Math.min(sub,Math.max(0,num(gv("dis"))||0)),ship=Math.max(0,num(gv("shp"))||0),total=r2(sub-disc+ship),paid=Math.min(total,Math.max(0,num(gv("opa"))||0)),st=gv("ost");
 const warn=ls.filter(l=>{const p=pById(l.id);return p&&typeof p.s=="number"&&l.q>p.s});
 if(st!="new"&&warn.length&&!confirm("الكمية أكبر من المخزون المتاح في: "+warn.map(l=>l.n).join("، ")+". تكمّل؟"))return;
 if(ORD_SAVING){toast("الطلب بيتحفظ، استنى ثانية");return}
 const ref=DB.collection("orders").doc(),o={uid,shop:sh,inv:{no:sid(ref.id),at:Date.now(),by:ME.name},items:ls.map(l=>({id:l.id,n:l.n,q:l.q,price:l.price})),sub,disc,ship,total,note:gv("onote"),status:"new",stk:false,manual:true,paid:0,pays:[],createdAt:TS(),by:ME.name};
 if(paid>0){o.paid=paid;o.pays=[{a:paid,m:gv("opm"),d:Date.now(),n:"دفعة مقدمة",by:ME.name}]}
 const sb=document.querySelector("#mdl .mf button");if(sb){sb.disabled=true;sb.textContent="بيحفظ…"}
 ORD_SAVING=1;
 ref.set(o).then(()=>{ORD_SAVING=0;alog("order","طلب يدوي "+sid(ref.id)+" — "+sh.n+" — "+F(total));flush();closeM();toast("اتسجّل الطلب");inv("orders");try{refresh()}catch(e){}
  if(st!="new")chgStatus(ref.id,st).then(()=>{inv("orders","products");try{refresh()}catch(e){}}).catch(()=>{})}).catch(e=>{ORD_SAVING=0;if(sb){sb.disabled=false;sb.textContent="حفظ الطلب"}fail(e)})};

/* فاتورة */
/* فاتورة: رقم متسلسل بيتحجز بترانزاكشن عشان ما يتكررش */
const issueInv=id=>{const ref=DB.doc("orders/"+id),sref=DB.doc("settings/main");let fresh=0;
 return DB.runTransaction(t=>Promise.all([t.get(ref),t.get(sref)]).then(([od,sd])=>{const o=od.data();if(!o)throw new Error("الطلب مش موجود");if(o.inv){fresh=0;return o.inv}
  const no=(+((sd.exists?sd.data():{}).invNo)||0)+1,iv={no:sid(id),at:Date.now(),by:ME.name};fresh=1;t.set(sref,{invNo:no},{merge:true});t.update(ref,{inv:iv});return iv}))
 .then(iv=>{const o=oById(id);if(o)o.inv=iv;if(fresh){alog("order","إصدار فاتورة "+invNo(iv.no)+" لطلب "+sid(id));flush()}return iv})};
const AUTOI={};
const autoInv=id=>{const o=oById(id);if(!o||!ok(o)||o.inv||AUTOI[id])return Promise.resolve();AUTOI[id]=1;return issueInv(id).then(()=>{delete AUTOI[id];try{refresh();if(TAB=="orders")olst();if(OD==id)ordDraw()}catch(e){}}).catch(()=>{delete AUTOI[id]})};
const invSweep=()=>{const L=(C.orders||[]).filter(o=>!o.inv&&ok(o)).slice(0,30);L.reduce((p,o)=>p.then(()=>autoInv(o._id)),Promise.resolve()).catch(()=>{})};
const invData=o=>{const k=ckey(o),prev=(C.orders||[]).filter(x=>x._id!=o._id&&ckey(x)==k&&isRec(x)&&+tsd(x)<+tsd(o)).reduce((s,x)=>s+due(x),0);
 return[Object.assign({},o,{id:o._id}),{ret:retVal(o._id),prev:Math.max(0,r2(prev))}]};
const invWa=o=>{const rv=retVal(o._id);return wa((o.shop||{}).p,"فاتورة "+invNo(o.inv.no)+" من العمدة\nالمحل: "+((o.shop||{}).n||"")+"\n\n"+(o.items||[]).map(i=>i.n+" × "+i.q+" = "+F(i.q*i.price)).join("\n")+"\n\n"+(o.disc?"الخصم: "+F(o.disc)+"\n":"")+(o.ship?"الشحن: "+F(o.ship)+"\n":"")+(rv?"المرتجعات: "+F(rv)+"\n":"")+"الإجمالي: "+F((o.total||0)-rv)+"\nالمدفوع: "+F(o.paid||0)+"\nالمتبقي: "+F(Math.max(0,due(o))))};
/* ---------- فاتورة فل سكرين ---------- */
const invFsCss=()=>{if($("invfsCss"))return;const st=document.createElement("style");st.id="invfsCss";
 st.textContent="#invfs{position:fixed;inset:0;z-index:2147482000;background:#fff;display:none;flex-direction:column}"
 +"#invfs.on{display:flex}"
 +"#invfs .ifb{flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top,0px)) 12px 8px;border-bottom:1px solid var(--ln,#E6E8EC);background:#fff}"
 +"#invfs .ifb b{flex:1 1 auto;min-width:0;font-size:14px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
 +"#invfs .ifb button,#invfs .ifb a{font:inherit;font-size:13px;font-weight:700;line-height:1;border:1px solid #E6E8EC;border-radius:12px;padding:9px 12px;background:#fff;color:#14182B;text-decoration:none;display:inline-flex;align-items:center;gap:5px;cursor:pointer}"
 +"#invfs .ifb button.b{background:#14182B;color:#fff;border-color:transparent}"
 +"#invfs iframe{flex:1 1 auto;width:100%;height:100%;border:0;background:#fff;display:block}"
 +"body.invfs-open{overflow:hidden}";
 document.head.appendChild(st)};
const invClose=()=>{const e=$("invfs");if(e)e.classList.remove("on");document.body.classList.remove("invfs-open")};
const invFs=id=>{const o=oById(id);if(!o)return;invFsCss();let e=$("invfs");
 if(!e){e=document.createElement("div");e.id="invfs";document.body.appendChild(e)}
 e.innerHTML=`<div class="ifb"><button class="b2" onclick="ADM.invClose()" aria-label="إغلاق">✕</button><b>فاتورة ${E(invNo(o.inv.no))}</b><a class="b2" href="${E(invWa(o))}" target="_blank" rel="noopener">واتساب</a><button class="b" onclick="ADM.invP('${id}')">🖨️ طباعة</button></div><iframe id="invf" title="الفاتورة"></iframe>`;
 e.classList.add("on");document.body.classList.add("invfs-open");
 const d=invData(o);
 $("invf").srcdoc='<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+INVCSS+'</style><body>'+invBody(d[0],d[1])};
const invoice=id=>need(["orders","returns"],()=>{const o=oById(id);if(!o)return;
 const show=()=>invFs(id);
 if(o.inv){show();return}
 if(!ok(o)){toast("الطلب ملغي، مينفعش تتعمل له فاتورة");return}
 issueInv(id).then(()=>{show();if(TAB=="orders")olst();else if(TAB=="invoices")invlst()}).catch(fail)});
const invP=id=>{const o=oById(id);if(o&&o.inv){const d=invData(o);invPrint(d[0],d[1])}};

/* =====================  الفواتير  ===================== */
const IVF={q:"",lim:50};
const noInv=()=>(C.orders||[]).filter(o=>!o.inv&&isRec(o));
V.invoices=()=>vw(["orders","returns"],()=>{
 $("v").innerHTML=pb(["orders"])+`<div class="dx-top"><div><h1>الفواتير</h1><small class="mut">الفاتورة بتتعمل تلقائي لما الطلب يتشحن أو يتسلم</small></div><div class="tbar" style="margin:0"><button class="b" onclick="ADM.newInv()">+ فاتورة بيع</button></div></div><div id="ivk"></div><div class="tbar"><input type="search" placeholder="دوّر برقم الفاتورة أو اسم المحل أو الموبايل…" value="${E(IVF.q)}" oninput="ADM.ivq(this.value)"></div><div id="lst"></div>`;invlst()});
const invList=()=>(C.orders||[]).filter(o=>o.inv).sort((a,b)=>((b.inv.at||0)-(a.inv.at||0))||((+b.inv.no||0)-(+a.inv.no||0)));
const invlst=()=>{const el=$("lst");if(!el||!$("ivk"))return;const all=invList(),live=all.filter(ok),q=IVF.q.trim().toLowerCase(),L=q?all.filter(o=>[invNo(o.inv.no),(o.shop||{}).n,(o.shop||{}).p].join(" ").toLowerCase().indexOf(q)>-1):all,miss=noInv();
 $("ivk").innerHTML=`<div class="dx-k8" style="margin-bottom:14px">${kp("📄","عدد الفواتير",N(live.length),"")}${kp("💰","قيمة الفواتير",F(live.reduce((s,o)=>s+(o.total||0)-retVal(o._id),0)),"بعد المرتجع")}${kp("💵","المدفوع",F(live.reduce((s,o)=>s+(o.paid||0),0)),"")}${kp("💳","المتبقي",F(live.reduce((s,o)=>s+Math.max(0,due(o)),0)),"")}</div>${miss.length?`<div class="bn">${N(miss.length)} طلب اتشحن أو اتسلم من غير فاتورة. <button class="b2" onclick="ADM.invAll()">إصدارهم كلهم</button></div>`:""}`;
 el.innerHTML=L.length?L.slice(0,IVF.lim).map(o=>{const s=o.shop||{},dv=due(o);return`<div class="c"><div class="r"><div><b dir="ltr">${invNo(o.inv.no)}</b> <small>${fd(o.inv.at)}</small></div>${!ok(o)?bdc("ملغاة","err"):dv>0.5?bdc("متبقي "+F(dv),"warn"):bdc("خالصة","ok")}</div><p><b>${E(s.n)}</b> · ${E(s.p||"")} · ${N((o.items||[]).length)} صنف · ${F((o.total||0)-retVal(o._id))}</p><div class="oa"><button class="b2" onclick="ADM.invoice('${o._id}')">📄 عرض وطباعة</button>${ok(o)&&dv>0.5?`<button class="b2" onclick="ADM.payM('${o._id}')">💵 دفعة</button>`:""}<a class="b2" href="${E(invWa(o))}" target="_blank" rel="noopener">واتساب</a></div></div>`}).join("")+(L.length>IVF.lim?`<button class="b2" style="width:100%" onclick="ADM.ivmore()">عرض المزيد (${N(L.length-IVF.lim)})</button>`:""):'<p class="e">لسه مفيش فواتير.</p>'};
const ivq=v=>{IVF.q=v;IVF.lim=50;invlst()};
const ivmore=()=>{IVF.lim+=50;invlst()};
/* الأقدم الأول عشان الترقيم يمشي مع التاريخ */
const invAll=()=>{const L=noInv().sort((a,b)=>+tsd(a)-+tsd(b));if(!L.length||!confirm("إصدار "+N(L.length)+" فاتورة؟"))return;toast("بيصدر الفواتير…");L.reduce((q,o)=>q.then(()=>issueInv(o._id)),Promise.resolve()).then(()=>{toast("اتعملت الفواتير");try{olst()}catch(e){}}).catch(e=>{fail(e);try{olst()}catch(e){}})};
const newInv=()=>{newOrder();const t=setInterval(()=>{const e=$("f_ost");if(e){clearInterval(t);e.value="done"}},60);setTimeout(()=>clearInterval(t),8000)};
const expInvs=()=>{const R=[["رقم الفاتورة","التاريخ","المحل","الموبايل","الإجمالي","المرتجع","المدفوع","المتبقي","الحالة"]];invList().forEach(o=>R.push([invNo(o.inv.no),new Date(o.inv.at).toLocaleDateString("ar-EG"),(o.shop||{}).n,(o.shop||{}).p,o.total,retVal(o._id),o.paid||0,ok(o)?due(o):0,ok(o)?"سارية":"ملغاة"]));csv("invoices",R)};

/* =====================  كبار العملاء  ===================== */
let TPR="all";
const TPP=[["all","كل الوقت"],["y","هذه السنة"],["m","هذا الشهر"],["90","٩٠ يوم"]];
const topList=()=>{const now=Date.now(),p=TPR=="all"?{st:0,en:now+864e5}:prange(TPR=="90"?90:TPR),A=calc(p.st,p.en),by={};custList().forEach(u=>by[u.id]=u);
 const L=Object.keys(A.cust).map(k=>{const c=A.cust[k],u=by[k]||{x:{},due:0,l:0};return{id:k,name:u.x.name||c.n,phone:u.x.phone||c.p,city:u.x.city||c.c,k:c.k,v:c.v-c.r,due:u.due,l:u.l}}).sort((a,b)=>b.v-a.v);
 return{L,total:L.reduce((s,x)=>s+Math.max(0,x.v),0)}};
V.top=()=>vw(["orders","shops","returns"],paintTop);
const topP=v=>{TPR=v;paintTop()};
const paintTop=()=>{const{L,total}=topList(),T=L.slice(0,20),t10=L.slice(0,10).reduce((s,x)=>s+Math.max(0,x.v),0),mx=T.length?Math.max(1,T[0].v):1;
 $("v").innerHTML=pb(["orders","shops"])+`<div class="dx-top"><div><h1>🏆 كبار العملاء</h1><small class="mut">أعلى ٢٠ محل شراءً، بعد خصم المرتجعات</small></div><div class="tbar" style="margin:0"></div></div>${segH(TPP,TPR,"topP")}
 <div class="dx-k8" style="margin-bottom:14px">${kp("👥","محلات اشترت",N(L.length),"")}${kp("💰","إجمالي مشترياتهم",F(total),"")}${kp("🏆","نصيب أكبر ١٠",total?N(Math.round(t10/total*100))+"٪":"—","من المبيعات")}${kp("🧮","متوسط المحل",L.length?F(Math.round(total/L.length)):"—","")}</div>`
 +(T.length?T.map((x,i)=>`<div class="c"><div class="dx-r" style="padding:0"><span style="font-size:24px;min-width:34px;text-align:center">${["🥇","🥈","🥉"][i]||N(i+1)}</span><div class="dx-i"><h3 style="white-space:normal"><b>${E(x.name)}</b></h3><small>${E(x.phone||"")}${x.city?" · "+E(x.city):""}</small><div class="dx-bar"><i style="width:${Math.max(2,Math.round(x.v/mx*100))}%"></i></div></div><b>${F(x.v)}</b></div><p>${N(x.k)} طلب · ${total?N(Math.round(Math.max(0,x.v)/total*100)):"0"}٪ من المبيعات${x.l?" · آخر طلب "+ago(x.l):""}${x.due>0.5?` · <b class="dx-dn">عليه ${F(x.due)}</b>`:""}</p><div class="oa"><button class="b2" onclick="ADM.custM('${E(x.id)}')">👤 فتح الحساب</button><a class="b2" href="${wa(x.phone)}" target="_blank" rel="noopener">واتساب</a></div></div>`).join(""):'<p class="e">لسه مفيش مشتريات في الفترة دي.</p>')};
const expTop=()=>{const R=[["الترتيب","المحل","الموبايل","المدينة","عدد الطلبات","صافي المشتريات","المتبقي"]];topList().L.forEach((x,i)=>R.push([i+1,x.name,x.phone,x.city,x.k,r2(x.v),r2(x.due)]));csv("top-customers",R)};

const expOrders=()=>need(["orders"],()=>{const R=[["رقم","التاريخ","المحل","الموبايل","المدينة","الحالة","الأصناف","المجموع","الخصم","الشحن","الإجمالي","المدفوع","المتبقي","ملاحظة"]];(C.orders||[]).forEach(o=>{const s=o.shop||{};R.push([sid(o._id),new Date(tsd(o)).toLocaleString("ar-EG"),s.n,s.p,s.c,stn(o.status),(o.items||[]).map(i=>i.n+"×"+i.q).join(" | "),o.sub,o.disc,o.ship,o.total,o.paid||0,ok(o)?due(o):0,o.note])});csv("orders",R)});

/* =====================  المرتجعات  ===================== */
const RF={q:"",st:"all",per:"all",lim:30};
V.returns=()=>vw(["returns","orders","shops","products"],()=>{
 const L=C.returns||[],dn=L.filter(r=>r.status=="done"),tv=dn.reduce((s,r)=>s+(r.total||0),0),mo=calc(prange("m").st,prange("m").en);
 $("v").innerHTML=pb(["returns"])+`<div class="dx-row1"><input id="q_r" type="search" placeholder="ابحث باسم العميل أو الصنف أو السبب" value="${E(RF.q)}" oninput="ADM.rq(this.value)"><button class="b" onclick="ADM.newRet()">+ مرتجع جديد</button></div><div class="dx-k8" style="margin-bottom:14px">${kp("↩️","إجمالي المرتجعات (مستلم)",F(tv),N(dn.length)+" مرتجع")}${kp("⏳","معلّقة",N(L.filter(r=>r.status=="pending").length),"محتاجة استلام")}${kp("📅","مرتجعات الشهر",F(mo.retV),N(mo.retN)+" مرتجع")}${kp("📉","نسبة المرتجع (الشهر)",N(Math.round(mo.rr*10)/10)+"٪","من إيراد الشهر")}</div><div class="dx-row1" style="margin:0 0 8px"><select onchange="ADM.rf('per',this.value)" aria-label="الفترة">${PERSEL.map(x=>`<option value="${x[0]}"${RF.per==x[0]?" selected":""}>${x[1]}</option>`).join("")}</select></div><div id="chp"></div><div id="lst"></div>`;rlst()});
const rq=v=>{RF.q=v;RF.lim=30;rlst()};
const rf=(k,v)=>{RF[k]=v;RF.lim=30;rlst()};
const rst=k=>{RF.st=k;RF.lim=30;rlst()};
const rmore=()=>{RF.lim+=30;rlst()};
const rlst=()=>{const q=RF.q.trim().toLowerCase(),all=C.returns||[],cnt={all:all.length},ps=perStart(RF.per);all.forEach(r=>{cnt[r.status]=(cnt[r.status]||0)+1});
 const L=all.filter(r=>{if(RF.st!="all"&&r.status!=RF.st)return false;if(ps&&+tsd(r)<ps)return false;if(q){const s=r.shop||{};if([s.n,s.p,r.reason,r.note,(r.items||[]).map(i=>i.n).join(" "),sid(r._id)].join(" ").toLowerCase().indexOf(q)<0)return false}return true});
 $("chp").innerHTML=chipsH([["all","الكل",cnt.all]].concat(RS.map(x=>[x[0],x[1],cnt[x[0]]||0])),RF.st,"rst");
 $("lst").innerHTML=L.length?L.slice(0,RF.lim).map(rcard).join("")+(L.length>RF.lim?`<button class="b2" style="width:100%" onclick="ADM.rmore()">عرض المزيد (${N(L.length-RF.lim)})</button>`:""):'<p class="e">مفيش مرتجعات بالشكل ده</p>'};
const rcard=r=>{const s=r.shop||{},cls=r.status=="done"?"ok":r.status=="rejected"?"err":"warn",stt=(RS.find(x=>x[0]==r.status)||[0,r.status])[1];
 return `<div class="c"><div class="r"><div><b>${E(s.n)}</b> <small>مرتجع ${sid(r._id)}${r.oid?" · من طلب "+sid(r.oid):" · بدون طلب"}</small></div>${bdc(stt,cls)}</div><p>${E(s.p||"")} · ${fdt(+tsd(r))}${r.by?" · بواسطة "+E(r.by):""}</p><ul>${(r.items||[]).map(i=>`<li>${E(i.n)} × ${N(i.q)} <small>= ${F(i.q*i.price)}</small></li>`).join("")}</ul><div class="ot"><span>السبب: ${E(r.reason||"—")}</span><span>${r.method=="cash"?"رد نقدي":"خصم من الحساب"}</span><span>${r.restock?"رجع للمخزون":"مرتجع تالف (بدون مخزون)"}</span><b>القيمة ${F(r.total)}</b></div>${r.note?`<p class="an">📝 ${E(r.note)}</p>`:""}<div class="oa"><select onchange="ADM.setR('${r._id}',this.value)" aria-label="حالة المرتجع">${RS.map(x=>`<option value="${x[0]}"${x[0]==r.status?" selected":""}>${x[1]}</option>`).join("")}</select><button class="b2" onclick="ADM.printRet('${r._id}')">🖨️ إيصال</button><a class="b2" href="${wa(s.p)}" target="_blank" rel="noopener">واتساب</a></div></div>`};
const rAlready=(oid,itemId)=>(C.returns||[]).filter(r=>r.oid==oid&&r.status!="rejected").reduce((s,r)=>s+(r.items||[]).filter(i=>i.id==itemId).reduce((a,i)=>a+i.q,0),0);
const retAmt=()=>{const o=ED.ctx.oid?oById(ED.ctx.oid):null,rr=o?drat(o):0,sub=ED.lines.reduce((s,l)=>s+l.q*l.price,0);return r2(sub*(1-rr))};
const retSum=()=>{const f=$("f_amt");if(!f)return;
 if(ED.ctx.oid){f.value=retAmt();f.readOnly=true;f.setAttribute("aria-readonly","true");ED.ctx.da=0}
 else{f.readOnly=false;if(!ED.ctx.da)f.value=retAmt()}};
const retOrd=id=>{ED.ctx.oid=id||"";ED.ctx.da=0;const free=!id,o=id?oById(id):null;
 ED.pe=free?1:0;ED.rm=free?1:0;
 ED.lines=o?(o.items||[]).map(i=>({id:i.id,n:i.n,q:0,price:i.price,max:Math.max(0,i.q-rAlready(id,i.id))})):[];
 const fr=$("f_free"),or=$("f_ordbox");if(fr)fr.style.display=free?"":"none";if(or)or.style.display=free?"none":"";
 const eb=$("ed_add");if(eb)eb.style.display=free?"":"none";edDraw()};
const retAll=()=>{ED.lines.forEach(l=>{if(l.max!=null)l.q=l.max});edDraw()};
const rsnCh=()=>{const i=RSN.indexOf(gv("rn")),c=$("f_rs");if(c&&!ED.ctx.rt)c.checked=!(i==0||i==2)};
const newRet=(oid,cust)=>need(["orders","shops","products","returns"],()=>{
 ED.lines=[];ED.ctx={oid:oid||"",da:0,rt:0};ED.onSum=retSum;
 const os=(C.orders||[]).filter(o=>ok(o)).slice(0,250),sh=(C.shops||[]).filter(x=>x.status!="blocked");
 mdl("مرتجع جديد",`${fs("ro","مرتجع من طلب",[["","— مرتجع بدون طلب (عميل + أصناف) —"]].concat(os.map(o=>[o._id,sid(o._id)+" · "+((o.shop||{}).n||"")+" · "+fd(+tsd(o))+" · "+F(o.total)])),oid||"","ADM.retOrd(this.value)")}<div id="f_free" style="display:none">${fs("cust","العميل",[["","— اختار —"]].concat(sh.map(x=>[x._id,x.name+" · "+(x.phone||"")])),cust||"")}</div><h3 class="sh2">الأصناف المرتجعة</h3><div id="f_ordbox"><button class="b2" onclick="ADM.retAll()" style="margin-bottom:8px">إرجاع كل الأصناف</button></div>${edTable(1)}<div class="g" style="margin-top:10px">${fs("rn","سبب المرتجع",RSN,RSN[0],"ADM.rsnCh()")}${fs("mt","طريقة التسوية",[["deduct","خصم من حساب العميل"],["cash","رد نقدي"]])}${fi("amt","قيمة المرتجع (ج.م)","0","decimal")}${fs("st","الحالة",[["done","تم الاستلام"],["pending","معلّق (لسه ماوصلش)"]],"done")}</div><label class="ck"><input type="checkbox" id="f_rs"> يرجع للمخزون (للأصناف المتتبعة)</label>${fi("nt","ملاحظة","")}<p class="mut" style="font-size:12px;margin:6px 0 0">القيمة بتتحسب بعد خصم الكمية بتاع الطلب، وتقدر تعدّلها. لو الحالة "تم الاستلام" هيتطبق المخزون والتسوية فورًا.</p>`,`<button class="b" onclick="ADM.saveRet()">حفظ المرتجع</button>`,1);
 $("f_amt").addEventListener("input",()=>{if(!ED.ctx.oid)ED.ctx.da=1});$("f_rs").addEventListener("change",()=>{ED.ctx.rt=1});
 retOrd(oid||"");const eb=$("ed_p");if(eb&&eb.parentNode)eb.parentNode.id="ed_add";const ad=$("ed_add");if(ad)ad.style.display=oid?"none":"";rsnCh()});
const applyRet=(b,r,sg,key)=>{let p=Promise.resolve(0);
 if(r.restock){const m={};(r.items||[]).forEach(i=>{m[i.id]=(m[i.id]||0)+sg*i.q});p=stockOps(b,m,(sg>0?"مرتجع ":"إلغاء مرتجع ")+key)}
 if(r.method=="cash"&&r.oid){const a=sg>0?-r.total:r.total;b.update(DB.doc("orders/"+r.oid),{paid:INC(a),pays:AUN({a,m:sg>0?"رد نقدي (مرتجع)":"إلغاء رد نقدي",d:Date.now(),n:"",by:ME.name,rt:1})})}
 return p};
const saveRet=()=>{const ls=ED.lines.filter(l=>l.q>0);if(!ls.length){toast("اكتب كمية مرتجعة لصنف واحد على الأقل");return}
 const bad=ls.find(l=>l.max!=null&&l.q>l.max);if(bad){toast("الكمية أكبر من المتاح للإرجاع: "+bad.n);return}
 const oid=ED.ctx.oid||"",o=oid?oById(oid):null;let sh,uid=null;
 if(o){sh=o.shop||{};uid=o.uid||null}else{const c=shopDoc(gv("cust"));if(!c){toast("اختار العميل");return}sh={n:c.name||"",p:c.phone||"",c:c.city||""};uid=c._id}
 const amt=num(gv("amt"));if(!(amt>=0)){toast("اكتب مبلغ صحيح");return}
 const status=gv("st"),method=gv("mt");
 if(method=="cash"&&o&&status=="done"&&amt>(o.paid||0)+.001){toast("الرد النقدي أكبر من المدفوع على الطلب. اختار خصم من الحساب.");return}
 const ref=DB.collection("returns").doc(),r={oid:oid||null,uid,shop:sh,items:ls.map(l=>({id:l.id,n:l.n,q:l.q,price:l.price})),total:r2(amt),reason:gv("rn"),method,restock:$("f_rs").checked,status,ap:false,note:gv("nt"),createdAt:TS(),by:ME.name},b=DB.batch();
 let ch=Promise.resolve(0);if(status=="done"){r.ap=true;ch=applyRet(b,r,1,sid(ref.id))}
 /* كل صنف رجع بالكامل؟ يبقى الطلب اتقفل. رجع جزء؟ الطلب بيفضل مفتوح بالباقي */
 const full=o&&status=="done"&&(o.items||[]).every(i=>{const back=rAlready(oid,i.id)+(ls.filter(l=>l.id===i.id).reduce((t,l)=>t+l.q,0));return back>=(i.q||0)});
 if(full)b.update(DB.doc("orders/"+oid),{status:"cancelled",fullRet:true});
 ch.then(()=>{b.set(ref,r);return b.commit()}).then(()=>{if(status=="done"&&oid)try{ptsBack(oid)}catch(e){}alog("return","مرتجع "+sid(ref.id)+" — "+sh.n+" — "+F(amt)+(status=="done"?"":" (معلّق)"));flush();inv("returns","orders","products");closeM();toast("اتسجّل المرتجع");refresh()}).catch(fail)};
const setR=(id,v)=>{DB.doc("returns/"+id).get().then(d=>{const r=d.data()||{},want=v=="done",sg=(want&&!r.ap)?1:((!want&&r.ap)?-1:0),b=DB.batch();
 if(sg>0&&r.method=="cash"&&r.oid){const o=oById(r.oid);if(o&&r.total>(o.paid||0)+.001){toast("الرد النقدي أكبر من المدفوع على الطلب");refresh();return}}
 let ch=Promise.resolve(0);if(sg)ch=applyRet(b,r,sg,sid(id));
 b.update(d.ref,{status:v,ap:sg>0?true:sg<0?false:!!r.ap});
 return ch.then(()=>b.commit()).then(()=>{if(sg>0&&r.oid)try{ptsBack(r.oid)}catch(e){}alog("return","مرتجع "+sid(id)+" ← "+((RS.find(x=>x[0]==v)||[0,v])[1]));flush();inv("returns","orders","products");toast("تم التحديث");refresh()})}).catch(e=>{fail(e);refresh()})};
const printRet=id=>{const r=rById(id);if(!r)return;const s=r.shop||{};
 printDoc("إيصال مرتجع "+sid(id),`<div class="top"><div><h1>العمدة</h1><div class="mut">إيصال مرتجع</div></div><div style="text-align:left"><b>${sid(id)}</b><div class="mut">${fd(+tsd(r))}</div></div></div><p><b>العميل:</b> ${E(s.n)}<br><b>الموبايل:</b> ${E(s.p||"")}${r.oid?"<br><b>على طلب:</b> "+sid(r.oid):""}<br><b>السبب:</b> ${E(r.reason||"")}</p><table><thead><tr><th>#</th><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr></thead><tbody>${(r.items||[]).map((i,k)=>`<tr><td>${N(k+1)}</td><td>${E(i.n)}</td><td>${N(i.q)}</td><td>${F(i.price)}</td><td>${F(i.q*i.price)}</td></tr>`).join("")}</tbody><tfoot><tr class="tot"><td colspan="4">قيمة المرتجع (${r.method=="cash"?"رد نقدي":"خصم من الحساب"})</td><td>${F(r.total)}</td></tr></tfoot></table><div class="sg"><div>توقيع المستلم</div><div>توقيع العمدة</div></div>`)};
const expRet=()=>need(["returns"],()=>{const R=[["رقم","التاريخ","العميل","الموبايل","الطلب","الأصناف","السبب","التسوية","يرجع للمخزون","الحالة","القيمة","ملاحظة"]];(C.returns||[]).forEach(r=>{const s=r.shop||{};R.push([sid(r._id),new Date(tsd(r)).toLocaleString("ar-EG"),s.n,s.p,r.oid?sid(r.oid):"",(r.items||[]).map(i=>i.n+"×"+i.q).join(" | "),r.reason,r.method=="cash"?"رد نقدي":"خصم",r.restock?"نعم":"لا",(RS.find(x=>x[0]==r.status)||[0,r.status])[1],r.total,r.note])});csv("returns",R)});


/* =====================  المخزون (جرد بالكتابة)  ===================== */
const IF={q:"",st:"all",cat:"all",sort:"id",ed:{},why:"",log:0};
const skParse=v=>{v=String(v==null?"":v).trim();if(v==="")return null;const n=num(v);return(isFinite(n)&&n>=0)?Math.floor(n):undefined};
const skOrig=p=>typeof p.s=="number"?p.s:null;
const skVal=p=>IF.ed[p.id]!=null?IF.ed[p.id]:(typeof p.s=="number"?String(p.s):"");
const skChg=()=>{const r=[];(C.products||[]).forEach(p=>{if(IF.ed[p.id]==null)return;const v=skParse(IF.ed[p.id]);if(v===undefined)r.push({p,bad:1});else if(v!==skOrig(p))r.push({p,to:v,from:skOrig(p)})});return r};
const skRow=p=>{const k=sst(p),v=skVal(p),c=costOf(p.id),lw=p.lw||(p.m||1)*2;
 return `<tr id="ir_${p.id}"><td><div class="dx-r" style="padding:0"><div class="dx-th" style="--h:${p.h||200}">${E(p.e||"📦")}</div><div class="dx-i"><h3>${E(p.n)}</h3><small>#${N(p.id)} · ${E(CN[p.c]||"")}${p.active===false?" · مخفي":""}</small></div></div></td>
 <td><input class="sk" id="sk_${p.id}" inputmode="numeric" value="${E(v)}" placeholder="غير متتبع" onfocus="this.select()" oninput="ADM.skIn(${p.id},this)" onkeydown="ADM.skKey(event,${p.id})" aria-label="المخزون الفعلي لـ ${E(p.n)}"></td>
 <td id="sd_${p.id}"></td><td><small>أقل كمية ${N(p.m||1)}<br>تنبيه ${N(lw)}</small></td><td>${bdc(SSN[k],SSC[k])}</td><td>${typeof p.s=="number"?F(p.s*p.p)+(c!=null?`<br><small>تكلفة ${F(p.s*c)}</small>`:""):"—"}</td></tr>`};
const skFill=id=>{const p=pById(id),tr=$("ir_"+id),d=$("sd_"+id);if(!p||!tr||!d)return;const e=IF.ed[id];tr.className="";if(e==null){d.innerHTML="";return}
 const v=skParse(e);if(v===undefined){tr.className="bad";d.innerHTML='<span class="dx-dn">رقم غلط</span>';return}
 const o=skOrig(p);if(v===o){d.innerHTML="";return}tr.className="chg";
 d.innerHTML=v===null?'<span class="dx-dn">إيقاف التتبع</span>':o===null?'<span class="dx-up">بداية تتبع</span>':`<b class="${v-o>=0?"dx-up":"dx-dn"}" dir="ltr">${v-o>0?"+":""}${N(v-o)}</b><br><small>كان ${N(o)}</small>`};
const skBar=()=>{const sb=$("sbar");if(!sb)return;const L=skChg();if(!L.length){sb.innerHTML="";sb.classList.remove("show");return}
 const net=L.reduce((s,x)=>s+(x.bad||x.to==null?0:x.to-(x.from||0)),0),bad=L.filter(x=>x.bad).length;
 sb.classList.add("show");sb.innerHTML=`<div class="sbi"><b>${N(L.length)} تعديل</b><span class="mut">${bad?`<span class="dx-dn">${N(bad)} رقم غلط</span>`:`صافي ${net>=0?"+":""}${N(net)} قطعة`}</span><input id="sk_why" placeholder="سبب الجرد (اختياري)" value="${E(IF.why)}" oninput="ADM.skWhy(this.value)"><button class="b" onclick="ADM.skSave()">حفظ الجرد</button><button class="b2" onclick="ADM.skUndo()">تراجع</button></div>`};
const skIn=(id,el)=>{const p=pById(id);if(!p)return;const v=skParse(el.value),o=skOrig(p);if(v!==undefined&&v===o)delete IF.ed[id];else IF.ed[id]=el.value;skFill(id);skBar()};
const skWhy=v=>{IF.why=v};
const skKey=(e,id)=>{if(e.key=="Escape"){const el=$("sk_"+id),p=pById(id);if(el&&p){el.value=typeof p.s=="number"?p.s:"";delete IF.ed[id];skFill(id);skBar()}return}
 if(e.key=="Enter"||e.key=="ArrowDown"||e.key=="ArrowUp"){e.preventDefault();const els=[].slice.call(document.querySelectorAll("#ib input.sk")),i=els.indexOf(e.target),n=els[e.key=="ArrowUp"?i-1:i+1];if(n){n.focus();n.select()}else if(e.key=="Enter"&&skChg().length){const b=$("sk_why");if(b)b.focus()}}};
const skUndo=()=>{if(skChg().length&&!confirm("تلغي كل التعديلات اللي ما اتحفظتش؟"))return;IF.ed={};IF.why="";invDraw()};
const skSave=()=>{const L=skChg();if(!L.length)return;if(L.some(x=>x.bad)){toast("فيه أرقام غلط، راجع الصفوف الحمراء");return}
 if(L.some(x=>x.to==null)&&!confirm("فيه أصناف هتوقّف تتبع مخزونها (حقل فاضي). تكمّل؟"))return;
 const why="جرد"+(IF.why.trim()?" — "+IF.why.trim():"");let ch=[];
 for(let i=0;i<L.length;i+=200)ch.push(L.slice(i,i+200));
 Promise.all(ch.map(g=>{const b=DB.batch();g.forEach(x=>{b.update(DB.doc("products/"+x.p.id),{s:x.to});plog("stockLog",{pid:x.p.id,n:x.p.n,from:x.from==null?null:x.from,to:x.to==null?null:x.to,why})});return b.commit()})).then(()=>{
  alog("stock","جرد مخزون: "+N(L.length)+" صنف"+(IF.why.trim()?" — "+IF.why.trim():""));flush();L.forEach(x=>{x.p.s=x.to});inv("products","stockLog");IF.ed={};IF.why="";toast("اتحفظ الجرد ("+N(L.length)+" صنف)");invDraw()}).catch(fail)};
const invFiltered=()=>{const q=IF.q.trim().toLowerCase();let L=(C.products||[]).filter(p=>(IF.cat=="all"||p.c==IF.cat)&&(IF.st=="all"||sst(p)==IF.st));if(q)L=SE.run(L,q,{id:true}).list;
 const rk={out:0,low:1,ok:2,un:3};
 if(IF.sort=="stat")L.sort((a,b)=>rk[sst(a)]-rk[sst(b)]||a.id-b.id);else if(IF.sort=="low")L.sort((a,b)=>(typeof a.s=="number"?a.s:1e9)-(typeof b.s=="number"?b.s:1e9));else if(IF.sort=="val")L.sort((a,b)=>(b.s||0)*b.p-(a.s||0)*a.p);else if(IF.sort=="name")L.sort((a,b)=>a.n.localeCompare(b.n,"ar"));
 return L};
const invDraw=()=>{const P=C.products||[],tr=P.filter(p=>typeof p.s=="number"),cnt={all:P.length};P.forEach(p=>{const k=sst(p);cnt[k]=(cnt[k]||0)+1});
 const vs=tr.reduce((s,p)=>s+p.s*p.p,0),vc=tr.reduce((s,p)=>s+(costOf(p.id)!=null?p.s*costOf(p.id):0),0),units=tr.reduce((s,p)=>s+p.s,0);
 $("ik").innerHTML=kp("📦","قيمة المخزون (بيع)",F(vs),N(units)+" قطعة")+kp("🏷️","قيمة المخزون (تكلفة)",hasCost()?F(vc):"—",hasCost()&&vs?"ربح كامن "+F(vs-vc):"ضيف التكلفة من المنتجات")+kp("⚠️","أصناف قليلة",N(cnt.low||0),"محتاجة توريد")+kp("⛔","نفدت",N(cnt.out||0),"مش بتتباع دلوقتي");
 $("ic").innerHTML=chipsH([["all","الكل",cnt.all],["out","نفد",cnt.out||0],["low","قليل",cnt.low||0],["ok","متوفر",cnt.ok||0],["un","غير متتبع",cnt.un||0]],IF.st,"skSt");
 const L=invFiltered();$("ib").innerHTML=L.length?L.map(skRow).join(""):'<tr><td colspan="6" class="e">مفيش أصناف بالشكل ده</td></tr>';L.forEach(p=>skFill(p.id));skBar();
 $("il").innerHTML=IF.log?stkLogH():""};
const skSt=k=>{IF.st=k;invDraw()};
const skFor=id=>{IF.q=String(id);IF.st="all";IF.cat="all";go("inventory")};
const skFilt=(k,v)=>{IF[k]=v;invDraw()};
const stkLogH=()=>{const L=C.stockLog;if(!L)return'<i class="sk sk-row"></i>'.repeat(5);return sec("","سجل حركة المخزون",``,L.length?`<div class="tw"><table class="tb"><thead><tr><th>الوقت</th><th>الصنف</th><th>من</th><th>إلى</th><th>الفرق</th><th>السبب</th><th>بواسطة</th></tr></thead><tbody>${L.slice(0,150).map(x=>{const d=(x.to==null||x.from==null)?null:x.to-x.from;return`<tr><td>${fdt(+tsd(x))}</td><td>${E(x.n)}</td><td>${x.from==null?"—":N(x.from)}</td><td>${x.to==null?"—":N(x.to)}</td><td dir="ltr" class="${d>0?"dx-up":d<0?"dx-dn":""}">${d==null?"—":(d>0?"+":"")+N(d)}</td><td>${E(x.why||"")}</td><td>${E(x.by||"")}</td></tr>`}).join("")}</tbody></table></div>`:'<p class="e">لسه مفيش حركة مخزون متسجّلة.</p>')};
const skLog=()=>{IF.log=!IF.log;if(IF.log)need(["stockLog"],invDraw);else invDraw()};
const csvLog=()=>{const R=[["الوقت","الصنف","من","إلى","السبب","بواسطة"]];(C.stockLog||[]).forEach(x=>R.push([new Date(tsd(x)).toLocaleString("ar-EG"),x.n,x.from,x.to,x.why,x.by]));csv("stock-log",R)};
V.inventory=()=>vw(["products","costs"],()=>{
 $("v").innerHTML=pb(["products"])+`<div class="dx-top"><div><h1>جرد المخزون</h1><small class="mut">اكتب الرقم الفعلي في خانة كل صنف (مش زيادة ونقصان) وبعدها اضغط «حفظ الجرد». Enter للانتقال للصنف اللي بعده، Esc للتراجع عن الصف.</small></div><div class="tbar" style="margin:0"><button class="b2" onclick="ADM.skLog()">🕘 سجل الحركة</button><button class="b2" onclick="ADM.skPrint()">🖨️ ورقة جرد</button><button class="b2" onclick="ADM.skReorder()">🛒 قائمة التوريد</button></div></div>
 <div class="dx-k8" id="ik" style="margin-bottom:14px"></div>
 <div class="tbar"><input id="q_i" type="search" placeholder="دوّر باسم الصنف أو رقمه…" value="${E(IF.q)}" oninput="ADM.skFilt('q',this.value)"><select onchange="ADM.skFilt('cat',this.value)" aria-label="القسم">${[["all","كل الأقسام"]].concat(CATS).map(c=>`<option value="${c[0]}"${IF.cat==c[0]?" selected":""}>${c[1]}</option>`).join("")}</select><select onchange="ADM.skFilt('sort',this.value)" aria-label="الترتيب">${[["id","ترتيب الأصناف"],["name","الاسم"],["stat","الأحوج للتوريد"],["low","الأقل مخزونًا"],["val","الأعلى قيمة"]].map(c=>`<option value="${c[0]}"${IF.sort==c[0]?" selected":""}>${c[1]}</option>`).join("")}</select></div><div id="ic"></div>
 <div class="tw"><table class="tb inv"><thead><tr><th>الصنف</th><th>المخزون الفعلي</th><th>الفرق</th><th>الحدود</th><th>الحالة</th><th>القيمة</th></tr></thead><tbody id="ib"></tbody></table></div><div id="il" style="margin-top:14px"></div>`;invDraw()});
const reorderList=()=>(C.products||[]).filter(p=>typeof p.s=="number"&&sst(p)!="ok").map(p=>{const lw=p.lw||(p.m||1)*2,q=Math.max(p.m||1,lw*2-p.s);return{p,q}});
const skReorder=()=>{const L=reorderList();if(!L.length){toast("مفيش أصناف محتاجة توريد ✅");return}
 const t="قائمة التوريد — "+fd(Date.now())+"\n"+L.map(x=>"• "+x.p.n+" — المتاح "+N(x.p.s)+" — المقترح "+N(x.q)+(costOf(x.p.id)!=null?" ("+F(x.q*costOf(x.p.id))+")":"")).join("\n");
 mdl("قائمة التوريد المقترحة",`<p class="mut">الكمية المقترحة = ضعف حد التنبيه ناقص المتاح (وبحد أدنى أقل كمية للصنف).</p><div class="tw"><table class="tb"><thead><tr><th>الصنف</th><th>المتاح</th><th>المقترح</th>${hasCost()?"<th>التكلفة المتوقعة</th>":""}</tr></thead><tbody>${L.map(x=>`<tr><td>${E(x.p.n)}</td><td>${N(x.p.s)}</td><td><b>${N(x.q)}</b></td>${hasCost()?`<td>${costOf(x.p.id)!=null?F(x.q*costOf(x.p.id)):"—"}</td>`:""}</tr>`).join("")}</tbody></table></div>`,`<button class="b" id="cpb">📋 نسخ القائمة</button>`);
 $("cpb").onclick=()=>copyTxt(t)};
const skPrint=()=>{const L=invFiltered();printDoc("ورقة جرد المخزون",`<div class="top"><div><h1>ورقة جرد المخزون</h1><div class="mut">${fd(Date.now())}</div></div></div><table><thead><tr><th>#</th><th>الصنف</th><th>المسجّل</th><th>العدّ الفعلي</th><th>ملاحظات</th></tr></thead><tbody>${L.map(p=>`<tr><td>${N(p.id)}</td><td>${E(p.n)}</td><td>${typeof p.s=="number"?N(p.s):"—"}</td><td style="width:90px"></td><td style="width:140px"></td></tr>`).join("")}</tbody></table><div class="sg"><div>القائم بالجرد</div><div>المراجع</div></div>`)};
const expInv=()=>{const R=[["رقم","الصنف","القسم","المخزون","أقل كمية","حد التنبيه","الحالة","سعر البيع","التكلفة","قيمة البيع","قيمة التكلفة"]];(C.products||[]).forEach(p=>{const c=costOf(p.id),t=typeof p.s=="number";R.push([p.id,p.n,CN[p.c]||"",t?p.s:"غير متتبع",p.m,p.lw||"",SSN[sst(p)],p.p,c==null?"":c,t?p.s*p.p:"",t&&c!=null?p.s*c:""])});csv("inventory",R)};

/* =====================  المنتجات  ===================== */
const PF={q:"",st:"all",cat:"all",lim:50};
const marg=p=>{const c=costOf(p.id);return c!=null&&p.p?Math.round((p.p-c)/p.p*100):null};
V.products=()=>vw(["products","costs"],()=>{
 const P=C.products||[];
 $("v").innerHTML=pb(["products"])+`<div class="dx-row1"><input id="q_p" type="search" placeholder="ابحث عن منتج" value="${E(PF.q)}" oninput="ADM.pf('q',this.value)"><button class="b" onclick="ADM.prodM()">+ منتج جديد</button></div><div id="chpc"></div><div id="lst"></div>`;plst()});
const pf=(k,v)=>{PF[k]=v;PF.lim=50;plst()};
const pst=k=>{PF.st=k;PF.lim=50;plst()};
const pmore=()=>{PF.lim+=50;plst()};
const plst=()=>{const q=PF.q.trim().toLowerCase(),P=C.products||[],cnt={all:P.length,hid:P.filter(p=>p.active===false).length};
 P.forEach(p=>{const k=sst(p);cnt[k]=(cnt[k]||0)+1});
 const sold={};(C.orders||[]).forEach(o=>{if(o.status=="cancelled")return;(o.items||[]).forEach(i=>{sold[i.id]=(sold[i.id]||0)+(i.q||0)})});
 $("chpc").innerHTML=chipsH([["all","الكل",P.length]].concat(CATS.map(c=>[c[0],c[1],P.filter(p=>p.c==c[0]).length])),PF.cat,"pfcat");
 const L0=P.filter(p=>(PF.cat=="all"||p.c==PF.cat)&&(PF.st=="all"?1:PF.st=="hid"?p.active===false:sst(p)==PF.st)),L=q?SE.run(L0,q,{id:true}).list:L0;
 $("lst").innerHTML=L.length?L.map(p=>{const n=sold[p.id]||0;
  return `<div class="pcard"><div class="ptop"><div class="pimg" style="--h:${p.h||200}">${p.img?`<img src="${E(p.img)}" alt="">`:`<span class="pini">${E((p.n||"?").trim().charAt(0))}</span>`}</div><div class="pinf"><b>العمدة — ${E(p.n)}</b><small>${E(CN[p.c]||"")} · ${F(p.p)}</small><small>${n?("اتباع "+N(n)+" مرة"):"لسه ما اتباعش"}</small></div></div><div class="pacts"><button onclick="ADM.prodM(${p.id})">تعديل</button><button onclick="ADM.togP(${p.id})">${p.active===false?"إظهار":"إخفاء"}</button><button onclick="ADM.cpLink(${p.id})">رابط</button><button onclick="ADM.dupP(${p.id})">تكرار</button><button class="d" onclick="ADM.delP(${p.id})">حذف</button></div></div>`}).join(""):'<div class="c cemp" style="text-align:center;padding:34px 0;color:#8A8A8A;font-weight:600">لا توجد منتجات</div>'};
const pfcat=c=>{PF.cat=c;PF.lim=50;plst()};
const cpLink=id=>{const u=(typeof shareURL=="function")?shareURL(id):(location.origin+"/?p="+id);try{navigator.clipboard.writeText(u);toast("اتنسخ الرابط")}catch(e){prompt("الرابط:",u)}};
const dupP=id=>{const p=pById(id);if(!p)return;const nid=(C.products||[]).reduce((m,x)=>Math.max(m,+x.id||0),0)+1;const d=Object.assign({},p,{id:nid,n:p.n+" (نسخة)",active:false,at:Date.now()});delete d._id;
 snapSeed().then(()=>DB.doc("products/"+nid).set(d)).then(()=>{inv("products");bumpPV();alog("product","نسخ منتج: "+p.n);flush();toast("اتعمل تكرار مخفي");refresh()}).catch(fail)};
const pTools=()=>{const P=C.products||[];mdl("أدوات المنتجات",`<div class="oa" style="flex-direction:column;align-items:stretch;gap:8px"><button class="b2" onclick="ADM.applyDescs()">📝 تطبيق الأوصاف الجاهزة</button>${P.length?"":'<button class="b2" onclick="ADM.seed()">استيراد المنتجات الأولية</button>'}<button class="b2" onclick="ADM.go('cats')">🗂 الأقسام</button><button class="b2" onclick="ADM.go('inventory')">📦 المخزون</button><button class="b2" onclick="ADM.autoBest()">⭐ تحديث الأكثر مبيعًا تلقائيًا</button><button class="b2" onclick="ADM.addDemo()">🧪 إضافة ٢٠٠ منتج تجريبي</button>${P.some(p=>p.demo)?`<button class="b2 d" onclick="ADM.delDemo()">🗑️ حذف التجريبي (${N(P.filter(p=>p.demo).length)})</button>`:""}</div>`,`<button class="b2" onclick="ADM.cm()">إغلاق</button>`)};
/* ===== رفع الصور على Cloudinary ===== */
async function uploadImage(file){
  if (file.size > 10 * 1024 * 1024) throw new Error('الصورة أكبر من ١٠ ميجا');
  const fd = new FormData();
  fd.append('file', file);
  fd.append('upload_preset', 'accessories_unsigned');
  const res = await fetch('https://api.cloudinary.com/v1_1/hmwyhki7/image/upload', { method: 'POST', body: fd });
  if (!res.ok) throw new Error('فشل الرفع');
  const data = await res.json();
  return data.secure_url;
}
let UPING=0;
const upImg=inp=>{const f=inp.files&&inp.files[0];if(!f)return;const st=$("upst"),pv=$("uprev");if(!/^image\/(jpeg|png|webp)$/.test(f.type)){toast("الصيغ المسموحة: jpg أو png أو webp");inp.value="";return}UPING=1;if(st)st.textContent="⏳ جاري رفع الصورة…";uploadImage(f).then(u=>{const fe=$("f_img");if(fe)fe.value=u;const pv2=$("uprev");if(pv2){pv2.src=u;pv2.style.display="block"}const st2=$("upst");if(st2)st2.textContent="✅ تم الرفع — اضغط حفظ المنتج"}).catch(e=>{const st2=$("upst");if(st2)st2.textContent="❌ "+((e&&e.message)||"فشل الرفع");toast((e&&e.message)||"فشل الرفع")}).finally(()=>{UPING=0;inp.value=""})};

/* صور إضافية للمنتج — بتظهر في معرض الصور جوه شيت المنتج */
const imgExtraBlock=p=>{let L=[];try{L=Array.isArray(p.imgs)?p.imgs:[]}catch(e){}return `<div style="grid-column:1/-1"><label class="b2" style="display:inline-block;cursor:pointer;margin:2px 0">🖼 صور إضافية للمعرض<input type="file" accept="image/jpeg,image/png,image/webp" hidden onchange="ADM.upImg2(this)"></label> <span id="upst2" class="mut"></span><div id="imgx" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${L.map((u,i)=>`<span style="position:relative;display:inline-block"><img src="${E(u)}" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:10px"><button type="button" onclick="ADM.imgXDel(${i})" aria-label="امسح" style="position:absolute;top:-6px;inset-inline-end:-6px;width:20px;height:20px;border-radius:50%;border:0;background:#B3261E;color:#fff;font-size:12px;line-height:1">×</button></span>`).join("")}</div><input type="hidden" id="f_imgs" value="${E(JSON.stringify(L))}"></div>`};
const upImg2=inp=>{const f=inp.files&&inp.files[0];if(!f)return;const st=$("upst2");if(!/^image\/(jpeg|png|webp)$/.test(f.type)){toast("الصيغ المسموحة: jpg أو png أو webp");inp.value="";return}if(st)st.textContent="⏳ جاري الرفع…";uploadImage(f).then(u=>{const h=$("f_imgs");let L=[];try{L=JSON.parse(h.value||"[]")}catch(e){}L.push(u);h.value=JSON.stringify(L);imgXR();const st2=$("upst2");if(st2)st2.textContent="✅ اتضافت — اضغط حفظ المنتج"}).catch(e=>{const st2=$("upst2");if(st2)st2.textContent="❌ فشل الرفع";toast((e&&e.message)||"فشل الرفع")}).finally(()=>{inp.value=""})};
const imgXR=()=>{const h=$("f_imgs"),box=$("imgx");if(!h||!box)return;let L=[];try{L=JSON.parse(h.value||"[]")}catch(e){}box.innerHTML=L.map((u,i)=>`<span style="position:relative;display:inline-block"><img src="${E(u)}" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:10px"><button type="button" onclick="ADM.imgXDel(${i})" aria-label="امسح" style="position:absolute;top:-6px;inset-inline-end:-6px;width:20px;height:20px;border-radius:50%;border:0;background:#B3261E;color:#fff;font-size:12px;line-height:1">×</button></span>`).join("")};
const imgXDel=i=>{const h=$("f_imgs");if(!h)return;let L=[];try{L=JSON.parse(h.value||"[]")}catch(e){}L.splice(i,1);h.value=JSON.stringify(L);imgXR()};/* نموذج المنتج المبسّط: الأساسيات ظاهرة، والباقي جوه "خيارات متقدمة" (الحقول كلها موجودة فـ saveProd شغّال زي ما هو) */
const DESC_SEED=[{"n": "شاحن 25 وات", "d": "شاحن حيط سريع بقوة 25 وات، بيرجّع بطارية موبايلك بسرعة بدل ما تستنى ساعات على شاحن عادي.\nأهم 3 مميزات: ✔ شحن سريع يوصل الآيفون لأكتر من نص البطارية في نص ساعة تقريبًا (الوقت بيختلف حسب الموبايل) ✔ حجم صغير وخفيف، يدخل في الجيب أو شنطة اللاب توب ✔ بيفصل لوحده لما البطارية تكمل، فمش بيضر الموبايل لو سيبته في الشاحن.\nمتوافق مع: آيفون 8 وأحدث، سامسونج، شاومي، وأي موبايل بيدعم الشحن السريع. الكابل بيتباع لوحده (Type-C أو Lightning حسب موبايلك).\nفي العلبة: الشاحن + دليل استخدام صغير."}, {"n": "كابل Type-C 60 وات", "d": "كابل شحن سريع ونقل بيانات بوصلة Type-C، بيوصل موبايلك بالشاحن أو بالكمبيوتر.\nأهم 3 مميزات: ✔ شحن سريع لحد 60 وات مع الشواحن اللي بتدعم PD ✔ خامة نايلون مجدولة متينة ومقاومة للثني، بتعيش أطول من الكابلات العادية ✔ بينقل الصور والملفات بين الموبايل والكمبيوتر.\nمتوافق مع: آيفون 15 وأحدث، سامسونج، شاومي، أوبو، ريلمي، وأي جهاز بمنفذ Type-C.\nفي العلبة: الكابل + علبة كرتون."}, {"n": "كابل لايتنينج 1 متر", "d": "كابل شحن ونقل بيانات بوصلة Lightning بطول 1 متر، مخصوص لأجهزة آيفون والآيباد.\nأهم 3 مميزات: ✔ شحن سريع مع شواحن 20 وات وأكتر ✔ خامة نايلون متينة تتحمل الشد والثني اليومي ✔ بينقل الصور والملفات من الآيفون للكمبيوتر.\nمتوافق مع: آيفون 14 وأقدم، آيباد بمنفذ Lightning، وأغلب إصدارات AirPods.\nفي العلبة: الكابل + علبة كرتون."}, {"n": "باور بانك 10000", "d": "بطارية متنقلة بسعة 10,000 مللي أمبير، تشحن موبايلك وانت برّه البيت من غير ما تدور على فيش.\nأهم 3 مميزات: ✔ سعة تكفي شحن الآيفون حوالي مرتين ✔ منفذين شحن، تقدر تشحن موبايلين في نفس الوقت ✔ بيتشحن هو نفسه بكابل Type-C وحجمه يدخل في الشنطة بسهولة.\nمتوافق مع: كل الموبايلات والأجهزة اللي بتتشحن بكابل USB (Type-C أو Lightning أو Micro USB حسب الكابل).\nفي العلبة: الباور بانك + كابل شحن قصير + دليل استخدام."}, {"n": "سماعة بلوتوث عازلة للضوضاء", "d": "سماعة بلوتوث لاسلكية للمكالمات والسمع، من غير سلك يتلخبط في جيبك.\nأهم 3 مميزات: ✔ بطارية 30 ساعة بتكفي يوم شغل كامل ✔ عزل ضوضاء فعّال وصوت واضح في المكالمات ✔ بتوصل مع أي موبايل أو لاب توب فيه بلوتوث في ثواني.\nمتوافق مع: أي موبايل أندرويد أو آيفون، وأي لاب توب أو تابلت فيه بلوتوث.\nفي العلبة: السماعة + كابل شحن + دليل استخدام."}, {"n": "سكرين حماية زجاج 9H", "d": "سكرينة زجاج مقسّى بتحمي شاشة موبايلك من الخدش والكسر، من غير ما تأثر على وضوح الشاشة أو حساسية اللمس.\nأهم 3 مميزات: ✔ حماية من الخدش والصدمات الخفيفة بصلابة 9H ✔ شفافة تمامًا، الألوان واللمس زي الشاشة الأصلية ✔ بتلزق بسهولة من غير هوا تحتها.\nمتوافق مع: اختار موديل موبايلك من صفحة المنتج — متوفرة لموديلات آيفون وسامسونج وشاومي وغيرها.\nفي العلبة: السكرينة + مناديل تنظيف (مبلل وجاف) + استيكر إزالة التراب."}, {"n": "جراب سيليكون شفاف", "d": "جراب سيليكون شفاف بيحمي ضهر موبايلك وحوافه، وبيدي شكل نضيف في إيدك.\nأهم 3 مميزات: ✔ شفاف ضد الاصفرار، بيفضل نضيف مع الوقت ✔ حواف مرتفعة تحمي الكاميرا والشاشة من الخبط ✔ خامة سيليكون مريحة في الإيد ومش بتزحلق.\nمتوافق مع: اختار موديل موبايلك من صفحة المنتج — متوفر لموديلات آيفون وسامسونج وشاومي وغيرها.\nفي العلبة: الجراب."}, {"n": "هيدست للمكالمات", "d": "هيدست سلكي للمكالمات، بيخليك تتكلم براحتك من غير ما تمسك الموبايل في إيدك.\nأهم 3 مميزات: ✔ مايك واضح بيقلل صوت الشارع في المكالمات ✔ بيتحكم في المكالمة والصوت من الزرار اللي على السلك ✔ خفيف على الودن ومريح لساعات شغل طويلة.\nمتوافق مع: أي موبايل أو لاب توب فيه منفذ سماعة 3.5 أو منفذ الشحن حسب نوع الوصلة.\nفي العلبة: الهيدست + دليل استخدام."}, {"n": "شاحن سيارة 30 وات", "d": "شاحن بيتحط في ولاعة العربية وبيدي شحن سريع لموبايلك وانت في الطريق.\nأهم 3 مميزات: ✔ منفذين USB، تشحن موبايلين مع بعض ✔ شحن سريع بيدعم الشواحن السريعة ✔ حجم صغير وبيشتغل على 12 و24 فولت، يعني ملاكي ونقل.\nمتوافق مع: كل الموبايلات بكابل USB، وكل العربيات اللي فيها منفذ ولاعة 12 فولت.\nفي العلبة: الشاحن."}, {"n": "حامل موبايل للسيارة", "d": "حامل موبايل بيتثبت على التابلوه، يخليك تستخدم الخريطة وانت سايق من غير ما تمسك الموبايل في إيدك.\nأهم 3 مميزات: ✔ تثبيت قوي على التابلوه، مش بيرمي الموبايل في المطبات ✔ الزاوية بتتحرك 360° عشان تشوف الشاشة من أي ناحية ✔ بيدخل فيه الموبايل بالجراب، وعمره طويل.\nمتوافق مع: موبايلات لحد عرض 8.5 سم، مع الجراب أو من غيره.\nفي العلبة: الحامل."}];
const applyDescs=()=>{
 need(["products"],()=>{
  const nm=x=>String(x||"").replace(/\s+/g," ").trim();
  const jobs=[];const miss=[];
  DESC_SEED.forEach(rule=>{
   const t=(C.products||[]).filter(p=>nm(p.n)===nm(rule.n));
   if(!t.length){miss.push(rule.n);return}
   t.forEach(p=>jobs.push({p:p,d:rule.d}));
  });
  if(!jobs.length){toast("مفيش منتجات مطابقة");return}
  if(!confirm("هيتحدّث وصف "+N(jobs.length)+" منتج. نكمّل؟"))return;
  let hit=0;
  Promise.all(jobs.map(j=>DB.doc("products/"+j.p.id).update({d:j.d}).then(()=>{hit++}).catch(()=>{})))
   .then(()=>{try{flush()}catch(e){};bumpPV();try{inv("products")}catch(e){};toast("اتحدّث وصف "+N(hit)+" منتج"+(miss.length?" · مش موجود: "+miss.join("، "):""));try{V.products()}catch(e){}});
 });
};
const prodS=(p,c)=>`<div class="g">${fi("n","اسم المنتج",p.n)}${fi("p","سعر القطعة (ج.م)",p.p,"decimal")}${fs("cat","القسم",CATS,p.c,"ADM.scRef()")}<div id="scbox">${scSel(p.c,p.sc||"",p.n)}</div>${fi("s","المخزون الحالي (فاضي = غير متتبع)",typeof p.s=="number"?p.s:"","numeric")}${fi("m","أقل كمية للطلب",p.m||1,"numeric")}<input type="hidden" id="f_img" value="${E(p.img||"")}"><div style="grid-column:1/-1"><label class="b2" style="display:inline-block;cursor:pointer;margin:2px 0">رفع صورة المنتج<input type="file" accept="image/jpeg,image/png,image/webp" hidden onchange="ADM.upImg(this)"></label> <span id="upst" class="mut"></span><br><img id="uprev" alt=""${p.img?` src="${E(p.img)}"`:""} style="display:${p.img?"block":"none"};width:96px;height:96px;object-fit:cover;border-radius:12px;margin-top:6px"></div>${imgExtraBlock(p)}</div><label class="ck"><input type="checkbox" id="f_a"${p.active!==false?" checked":""}> ظاهر في المتجر</label><details class="adv"><summary>خيارات متقدمة (سعر التكلفة، السعر قبل الخصم، الوصف…)</summary><div class="g">${fi("id","رقم المنتج",p.id,"numeric")}${fi("o","السعر قبل الخصم (اختياري)",p.o||"","decimal")}${fi("c0","سعر التكلفة (سري — الأدمن بس)",c==null?"":c,"decimal")}${fi("lw","حد التنبيه (فاضي = ضعف أقل كمية)",p.lw||"","numeric")}${fi("e","إيموجي",p.e||"📦")}${fi("h","درجة اللون (٠–٣٦٠)",p.h||200,"numeric")}</div>${fx("cm","موديلات إضافية متوافقة (اختياري — اكتب * لو بيناسب كل الأجهزة، وافصل بفاصلة)",p.cm||"")}${fx("d","الوصف",p.d||"")}<label class="ck"><input type="checkbox" id="f_bs"${p.bs?" checked":""}> من الأكثر مبيعًا (يظهر في الرئيسية)</label></details>`;
const prodM=id=>need(["products","costs"],()=>{const n=id==null||!pById(id),p=n?{id:(C.products||[]).reduce((m,x)=>Math.max(m,x.id),0)+1,n:"",p:"",m:1,e:"📦",h:200,c:CATS[0][0],active:true}:pById(id),c=n?null:costOf(p.id);
 mdl(n?"منتج جديد":"تعديل — "+E(p.n),SIMPLE?prodS(p,c):`<div class="pf">
  <section class="pf-s"><h4>① بيانات المنتج</h4>
   <div class="g2">${fi("n","اسم المنتج",p.n)}${fi("p","السعر (ج.م)",p.p,"decimal")}</div>
   <div class="g2">${fs("cat","القسم",CATS,p.c,"ADM.scRef()")}<div id="scbox">${scSel(p.c,p.sc||"",p.n)}</div></div>
   <div class="g2">${fi("s","المخزون الحالي (فاضي = غير متتبع)",typeof p.s=="number"?p.s:"","numeric")}${fi("m","أقل كمية للطلب",p.m||1,"numeric")}</div>
   <details class="adv"><summary>خيارات متقدمة (رقم المنتج، التكلفة، السعر قبل الخصم، إيموجي…)</summary>
    <div class="g2">${fi("id","رقم المنتج",p.id,"numeric")}${fi("o","السعر قبل الخصم (اختياري)",p.o||"","decimal")}${fi("c0","سعر التكلفة (سري — الأدمن بس)",c==null?"":c,"decimal")}${fi("lw","حد التنبيه (فاضي = ضعف أقل كمية)",p.lw||"","numeric")}${fi("e","إيموجي",p.e||"📦")}${fi("h","درجة اللون (٠–٣٦٠)",p.h||200,"numeric")}</div>
   </details>
  </section>
  <section class="pf-s"><h4>② الصور</h4>
   <input type="hidden" id="f_img" value="${E(p.img||"")}">
   <label class="pf-up"><span>＋ أضف صورة</span><input type="file" accept="image/jpeg,image/png,image/webp" hidden onchange="ADM.upImg(this)"></label>
   <span id="upst" class="mut"></span>
   <img id="uprev" alt=""${p.img?` src="${E(p.img)}"`:""} style="display:${p.img?"block":"none"};width:104px;height:104px;object-fit:cover;border-radius:16px;margin-top:8px">
   ${imgExtraBlock(p)}
  </section>
  <section class="pf-s"><h4>③ الوصف</h4>${fx("d","الوصف",p.d||"")}${fx("cm","موديلات إضافية متوافقة (اختياري — اكتب * لو بيناسب كل الأجهزة، وافصل بفاصلة)",p.cm||"")}</section>
  <section class="pf-s"><h4>④ الظهور</h4>
   <label class="ck"><input type="checkbox" id="f_a"${p.active!==false?" checked":""}> إظهار المنتج في المتجر</label>
   <label class="ck"><input type="checkbox" id="f_bs"${p.bs?" checked":""}> من الأكثر مبيعًا (يظهر في الرئيسية)</label>
  </section>
 </div>`,`<button class="b" onclick="ADM.saveProd(${n?1:0})">حفظ المنتج</button><button class="b2" onclick="ADM.cm()">إلغاء</button>`)});
const saveProd=isNew=>{if(UPING){toast("استنى الصورة تخلّص رفع");return}const id=Math.floor(num(gv("id"))),pr=num(gv("p"));if(!(id>0)||!gv("n")||!(pr>0)){toast("اكتب رقم واسم وسعر صحيح");return}
 if(isNew&&pById(id)){toast("رقم المنتج موجود قبل كده");return}
 const o0=pById(id),sv=skParse(gv("s"));if(sv===undefined){toast("المخزون لازم يكون رقم صحيح");return}
 let sc=gv("sc");if(sc=="__new"){sc=subClean(gv("scn"));if(!sc){toast("اكتب اسم القسم الفرعي الجديد أو اختار من القايمة");return}if(sc==SUBOTHER){toast("الاسم ده محجوز");return}}
 const d={id,n:gv("n"),p:pr,o:num(gv("o"))>0?num(gv("o")):null,m:Math.max(1,Math.floor(num(gv("m")))||1),s:sv,lw:Math.floor(num(gv("lw")))||null,e:gv("e")||"📦",h:Math.floor(num(gv("h")))||200,c:gv("cat"),sc:sc||null,cm:gv("cm")||null,d:gv("d"),img:gv("img")||null,imgs:(()=>{try{const L=JSON.parse(gv("imgs")||"[]");return Array.isArray(L)&&L.length?L:null}catch(e){return null}})(),active:$("f_a").checked,bs:$("f_bs").checked},cs=gv("c0"),b=DB.batch();
 snapSeedBatch(b);
 b.set(DB.doc("products/"+id),d,{merge:true});
 const newSub=!!sc&&!subSet(d.c).includes(sc)&&!(SUBDEF[d.c]||[]).some(r=>r[0]==sc);if(newSub)b.set(DB.doc("settings/main"),{subs:{[d.c]:AUN(sc)}},{merge:true});
 if(cs!==""){const cv=num(cs);if(!(cv>=0)){toast("سعر التكلفة غلط");return}b.set(DB.doc("costs/"+id),{c:cv})}else if(CM[id]!=null)b.delete(DB.doc("costs/"+id));
 const so=o0?skOrig(o0):undefined;if(so!==sv&&!(isNew&&sv==null))plog("stockLog",{pid:id,n:d.n,from:so===undefined?null:so,to:sv,why:isNew?"منتج جديد":"تعديل المنتج"});
 b.commit().then(()=>{SNAPB=null;bumpPV();if(newSub)subLocal(d.c,sc);alog("product",(isNew?"إضافة منتج: ":"تعديل منتج: ")+d.n);flush();inv("products","costs");closeM();toast("اتحفظ المنتج");refresh()}).catch(fail)};
const togP=id=>{const p=pById(id);if(!p)return;snapSeed().then(()=>DB.doc("products/"+id).update({active:p.active===false})).then(()=>{bumpPV();alog("product",(p.active===false?"إظهار: ":"إخفاء: ")+p.n);flush();inv("products");toast("تم");refresh()}).catch(fail)};
const delP=id=>{const p=pById(id);if(!p||!confirm("حذف «"+p.n+"» نهائيًا؟ الطلبات القديمة مش هتتأثر."))return;const b=DB.batch();snapSeedBatch(b);b.delete(DB.doc("products/"+id));b.delete(DB.doc("costs/"+id));b.commit().then(()=>{SNAPB=null;bumpPV();alog("product","حذف منتج: "+p.n);flush();inv("products","costs");toast("اتحذف");refresh()}).catch(fail)};
const writeSeed=()=>{const b=DB.batch();SEED.forEach(p=>{p.m=MOQ[p.id]||1;p.active=true;p.o=p.o||null;const x=catFix(Object.assign({},p));delete x.c0;b.set(DB.doc("products/"+p.id),x)});return b.commit()};
const seed=()=>writeSeed().then(()=>{inv("products");toast("اتستورد");refresh()}).catch(fail);
const seedIfEmpty=()=>DB.collection("products").limit(1).get().then(q=>{if(q.empty)return writeSeed()});
const expProd=()=>{const R=[["رقم","الاسم","القسم","السعر","السعر قبل الخصم","التكلفة","الهامش٪","أقل كمية","المخزون","ظاهر"]];(C.products||[]).forEach(p=>{const c=costOf(p.id);R.push([p.id,p.n,CN[p.c]||"",p.p,p.o||"",c==null?"":c,marg(p)==null?"":marg(p),p.m,typeof p.s=="number"?p.s:"غير متتبع",p.active===false?"لا":"نعم"])});csv("products",R)};

/* =====================  الأقسام الفرعية  ===================== */
const ARM=x=>firebase.firestore.FieldValue.arrayRemove(x);
const subClean=s=>String(s||"").replace(/[<>"'&`\\]/g,"").trim();
const subSet=cid=>{const s=C.settings&&C.settings.subs&&C.settings.subs[cid];return Array.isArray(s)?s:[]};
const subLocal=(cid,n)=>{C.settings=C.settings||{};const s=C.settings.subs=C.settings.subs||{};const a=s[cid]=Array.isArray(s[cid])?s[cid]:[];if(!a.includes(n))a.push(n)};
const subAuto=cid=>(SUBDEF[cid]||[]).slice().sort((a,b)=>a[2]-b[2]).map(r=>r[0]);
/* كل الأقسام الفرعية المتاحة لقسم: التلقائية + اللي الأدمن ضافها + أي قسم فرعي مكتوب على منتجات القسم */
const subsOf=cid=>{const r=[],add=x=>{x=String(x||"").trim();if(x&&x!=SUBOTHER&&!r.includes(x))r.push(x)};subAuto(cid).forEach(add);subSet(cid).forEach(add);(C.products||[]).forEach(p=>{if(p.c==cid)add(p.sc)});return r};
const scSel=(cid,sel,nm)=>{const o=subsOf(cid);if(sel&&!o.includes(sel))o.push(sel);const au=nm&&SUBDEF[cid]?subOf({c:cid,n:nm}):"";return `<div><label for="f_sc">القسم الفرعي</label><select id="f_sc" onchange="ADM.scCh()"><option value="">تلقائي من اسم المنتج${au?" (حاليًا: "+E(au)+")":""}</option>${o.map(x=>`<option value="${E(x)}"${x==sel?" selected":""}>${E(x)}</option>`).join("")}<option value="__new">＋ قسم فرعي جديد…</option></select></div><div id="scnw" style="display:none">${fi("scn","اسم القسم الفرعي الجديد","")}</div>`};
const scRef=()=>{const b=$("scbox");if(b)b.innerHTML=scSel(gv("cat"),"",gv("n"))};
const scCh=()=>{const w=$("scnw");if(!w)return;const n=gv("sc")=="__new";w.style.display=n?"":"none";if(n){const i=$("f_scn");if(i)i.focus()}};
const subM=cid=>{const c=CATS.find(x=>x[0]==cid);if(!c)return;const au=subAuto(cid),cnt={};(C.products||[]).forEach(p=>{if(p.c==cid){const s=subOf(p);if(s)cnt[s]=(cnt[s]||0)+1}});const mine=subsOf(cid).filter(x=>!au.includes(x));
 mdl("الأقسام الفرعية — "+E(c[1]),`<div class="g">${fi("sn","اسم قسم فرعي جديد","")}<div style="display:flex;align-items:flex-end"><button class="b" onclick="ADM.subAdd('${cid}')">+ إضافة</button></div></div>`
 +(au.length?`<p class="mut" style="margin-top:14px">تلقائية (بتتحدد من اسم المنتج):</p><div style="display:flex;flex-wrap:wrap;gap:6px">${au.map(x=>bdc(E(x)+" · "+N(cnt[x]||0),"info")).join("")}</div>`:"")
 +`<p class="mut" style="margin-top:14px">${mine.length?"أقسام فرعية مضافة:":"مفيش أقسام فرعية مضافة لسه. اكتب اسم فوق واضغط إضافة، وبعدها اختاره من صفحة المنتج."}</p>`
 +mine.map(x=>`<div class="dx-r" style="padding:6px 0"><div class="dx-i"><b>${E(x)}</b><small>${N(cnt[x]||0)} منتج</small></div><button class="b2 d" data-n="${E(x)}" onclick="ADM.subDel('${cid}',this.dataset.n)">حذف</button></div>`).join(""),"")};
const subAdd=cid=>{const n=subClean(gv("sn"));if(!n){toast("اكتب اسم القسم الفرعي");return}if(n==SUBOTHER){toast("الاسم ده محجوز");return}if(subsOf(cid).some(x=>x.toLowerCase()==n.toLowerCase())){toast("القسم الفرعي ده موجود");return}
 DB.doc("settings/main").set({subs:{[cid]:AUN(n)}},{merge:true}).then(()=>{subLocal(cid,n);alog("product","إضافة قسم فرعي: "+(CN[cid]||cid)+" ← "+n);flush();toast("تمت الإضافة");subM(cid)}).catch(fail)};
const subDel=(cid,n)=>{if(ERR.products){toast("المنتجات ما اتحملتش، حدّث الصفحة");return}const mv=(C.products||[]).filter(p=>p.c==cid&&p.sc==n);if(!confirm("حذف القسم الفرعي «"+n+"»؟"+(mv.length?" "+mv.length+" منتج هيرجعوا للتصنيف التلقائي.":"")))return;
 const bl=[];let b=DB.batch(),k=1;b.set(DB.doc("settings/main"),{subs:{[cid]:ARM(n)}},{merge:true});
 mv.forEach(p=>{if(k>=450){bl.push(b);b=DB.batch();k=0}b.update(DB.doc("products/"+p.id),{sc:null});k++});bl.push(b);
 Promise.all(bl.map(x=>x.commit())).then(()=>{mv.forEach(p=>{p.sc=null});const s=subSet(cid),i=s.indexOf(n);if(i>-1)s.splice(i,1);alog("product","حذف قسم فرعي: "+(CN[cid]||cid)+" ← "+n);flush();toast("اتحذف");subM(cid)}).catch(fail)};

/* =====================  الأقسام  ===================== */
V.cats=()=>vw(["settings","products"],()=>{const n={};(C.products||[]).forEach(p=>{n[p.c]=(n[p.c]||0)+1});
 $("v").innerHTML=pb(["settings"])+`<div class="dx-top"><div><h1>الأقسام</h1><small class="mut">${N(CATS.length)} قسم · القسم «الكبير» بيظهر فوق تحت عنوان «الأكثر طلبًا»</small></div><div class="tbar" style="margin:0"><button class="b" onclick="ADM.catM()">+ قسم جديد</button></div></div>`+CATS.map((c,i)=>`<div class="c"><div class="dx-r" style="padding:0"><div class="cth">${cimg(c)}</div><div class="dx-i"><h3 style="white-space:normal"><b>${E(c[1])}</b></h3><small>${N(n[c[0]]||0)} منتج</small></div>${c[4]?bdc("كبير","info"):""}</div><div class="oa"><button class="b2" onclick="ADM.catMove('${c[0]}',-1)"${i?"":" disabled"} aria-label="تقديم">▲</button><button class="b2" onclick="ADM.catMove('${c[0]}',1)"${i<CATS.length-1?"":" disabled"} aria-label="تأخير">▼</button><button class="b2" onclick="ADM.subM('${c[0]}')">🗂 الأقسام الفرعية</button><button class="b2" onclick="ADM.catM('${c[0]}')">✏️ تعديل</button><button class="b2 d" onclick="ADM.catDel('${c[0]}')">حذف</button></div></div>`).join("")});
const catList=()=>CATS.map(c=>({id:c[0],n:c[1],e:c[2],img:c[3]||"",big:c[4]?1:0}));
/* لو تحميل الإعدادات فشل ما نكتبش، عشان ما نمسحش قائمة محفوظة */
const catGuard=()=>{if(ERR.settings){toast("الأقسام ما اتحملتش من السيرفر، حدّث الصفحة الأول");return false}return true};
const catSave=(list,msg,b)=>{b=b||DB.batch();b.set(DB.doc("settings/main"),{cats:list},{merge:true});return b.commit().then(()=>{useCats(list);C.settings=Object.assign(C.settings||{},{cats:list});alog("product",msg);flush();closeM();toast("تم");refresh();render()}).catch(fail)};
const catM=id=>{const c=CATS.find(x=>x[0]==id)||["","","📦","",0];
 mdl(id?"تعديل قسم":"قسم جديد",`<div class="g">${fi("cn","اسم القسم",c[1])}${fi("ce","إيموجي (يظهر لو مفيش صورة)",c[2])}<input type="hidden" id="f_img" value="${E(c[3]||"")}"><div style="grid-column:1/-1"><label class="b2" style="display:inline-block;cursor:pointer">📷 رفع صورة القسم<input type="file" accept="image/jpeg,image/png,image/webp" hidden onchange="ADM.upImg(this)"></label> <span id="upst" class="mut"></span><br><img id="uprev" alt=""${c[3]||CIMG[c[0]]?` src="${E(c[3]||CIMG[c[0]])}"`:""} style="display:${c[3]||CIMG[c[0]]?"block":"none"};width:96px;height:96px;object-fit:cover;border-radius:18px;margin-top:6px"></div><label class="ck"><input type="checkbox" id="f_big"${c[4]?" checked":""}> قسم كبير تحت «الأكثر طلبًا»</label></div>`,`<button class="b" onclick="ADM.catPut('${id||""}')">حفظ القسم</button>`)};
const catPut=id=>{if(!catGuard())return;if(UPING){toast("استنى الصورة تخلّص رفع");return}const n=gv("cn").replace(/[<>"'&`\\]/g,"").trim();if(!n){toast("اكتب اسم القسم");return}
 const L=catList();if(L.some(x=>x.n==n&&x.id!=id)){toast("فيه قسم بنفس الاسم");return}
 const d={id:id||"c"+Date.now().toString(36),n,e:gv("ce")||"📦",img:gv("img"),big:$("f_big").checked?1:0},i=L.findIndex(x=>x.id==id);if(i>-1)L[i]=d;else L.push(d);
 catSave(L,(id?"تعديل قسم: ":"إضافة قسم: ")+n)};
const catMove=(id,d)=>{if(!catGuard())return;const L=catList(),i=L.findIndex(x=>x.id==id),j=i+d;if(i<0||j<0||j>=L.length)return;const t=L[i];L[i]=L[j];L[j]=t;catSave(L,"ترتيب الأقسام")};
const catDel=id=>{if(CATS.length<2){toast("لازم يفضل قسم واحد على الأقل");return}const c=CATS.find(x=>x[0]==id);if(!c)return;const n=(C.products||[]).filter(p=>p.c==id).length,o=CATS.filter(x=>x[0]!=id).map(x=>[x[0],x[1]]);
 mdl("حذف قسم «"+E(c[1])+"»",n?`<p>القسم فيه ${N(n)} منتج. المنتجات مش هتتمسح، اختار هتتنقل فين:</p>${fs("to","نقل المنتجات إلى",o,CN.misc&&id!="misc"?"misc":o[0][0])}`:`<p>القسم فاضي، هيتحذف على طول.</p>`,`<button class="b2 d" onclick="ADM.catDelOk('${id}')">تأكيد الحذف</button>`)};
const catDelOk=id=>{if(!catGuard()||ERR.products){if(ERR.products)toast("المنتجات ما اتحملتش، حدّث الصفحة");return}const to=gv("to"),mv=(C.products||[]).filter(p=>p.c==id),name=CN[id],L=catList().filter(x=>x.id!=id);
 /* Firestore: أقصى ٥٠٠ عملية في الباتش */
 const chunks=[];for(let i=0;i<mv.length;i+=400)chunks.push(mv.slice(i,i+400));
 chunks.reduce((q,ch)=>q.then(()=>{const b=DB.batch();ch.forEach(p=>b.set(DB.doc("products/"+p.id),{c:to},{merge:true}));return b.commit()}),Promise.resolve()).then(()=>{mv.forEach(p=>{p.c=to;delete p.c0});inv("products");return catSave(L,"حذف قسم: "+name)}).catch(fail)};

/* =====================  التحصيل والمديونيات  ===================== */
const CF={q:"",f:"all"};
const AGEF=[["all","كل المدينين"],["late","متأخر +٣٠ يوم"],["mid","٨ – ٣٠ يوم"],["new","حتى ٧ أيام"]];
const remindMsg=(u,name)=>"السلام عليكم "+name+"، بنفكّر حضرتك إن المتبقي على الحساب "+F(u.due)+"."+(u.old>30?" وأقدم مبلغ عدّى عليه أكتر من "+N(Math.floor(u.old))+" يوم.":"")+" يا ريت نرتّب موعد السداد. شكرًا لتعاملك مع العمدة 🙏";
V.collect=()=>vw(["orders","shops","returns"],()=>{
 const M=prange("m"),now=Date.now();let mc=0,mpay={};(C.orders||[]).forEach(o=>(o.pays||[]).forEach(p=>{if(p.d>=M.st&&p.d<=M.en){mc+=p.a||0;if(p.a>0){const k=p.m||"أخرى";mpay[k]=(mpay[k]||0)+p.a}}}));
 const CL=custList().filter(u=>u.due>0.5).sort((a,b)=>b.due-a.due),tot=CL.reduce((s,u)=>s+u.due,0),late=CL.reduce((s,u)=>s+u.b[2],0),bk=CL.reduce((s,u)=>[s[0]+u.b[0],s[1]+u.b[1],s[2]+u.b[2]],[0,0,0]);
 const sold=(C.orders||[]).filter(o=>isRec(o)&&+tsd(o)>=M.st).reduce((s,o)=>s+(o.total||0)-retVal(o._id),0);
 const rec=[];(C.orders||[]).forEach(o=>(o.pays||[]).forEach((p,i)=>rec.push({o,p,t:p.d||0})));rec.sort((a,b)=>b.t-a.t);
 $("v").innerHTML=pb(["orders"])+`<div class="dx-row1"><span style="flex:1"></span><button class="b2" onclick="ADM.printDebt()">🖨️ طباعة</button></div>
 <div class="dx-k8" style="margin-bottom:14px">${kp("💳","إجمالي المديونيات",F(tot),N(CL.length)+" عميل")}${kp("🔴","متأخر +٣٠ يوم",F(late),tot?N(Math.round(late/tot*100))+"٪ من الإجمالي":"")}${kp("✅","تحصيل الشهر",F(mc),sold?"نسبة التحصيل "+N(Math.round(mc/sold*100))+"٪ من مبيعات الشهر":"")}${kp("📅","متوسط عمر الدين",CL.length?N(Math.round(CL.reduce((s,u)=>s+u.old,0)/CL.length))+" يوم":"—","")}</div>
 <div class="dx-cols">${sec("dx-6","أعمار الديون","",(()=>{const m=Math.max(...bk,1);return tot>0?brow("حتى ٧ أيام",F(bk[0]),bk[0]/m*100,"#3DDC9A")+brow("٨ – ٣٠ يوم",F(bk[1]),bk[1]/m*100,"#FFB547")+brow("أكتر من ٣٠ يوم",F(bk[2]),bk[2]/m*100,"#FF6B81"):'<p class="e">مفيش مديونيات ✅</p>'})())}${sec("dx-6","تحصيل الشهر حسب الطريقة","",Object.keys(mpay).length?Object.keys(mpay).sort((a,b)=>mpay[b]-mpay[a]).map(k=>brow(E(k),F(mpay[k]),mpay[k]/Math.max(...Object.keys(mpay).map(z=>mpay[z]))*100)).join(""):'<p class="e">مفيش تحصيلات الشهر ده.</p>')}</div>
 <div class="tbar" style="margin-top:14px"><input type="search" placeholder="دوّر باسم العميل أو الموبايل…" value="${E(CF.q)}" oninput="ADM.cf('q',this.value)"><select onchange="ADM.cf('f',this.value)" aria-label="الفلتر">${AGEF.map(x=>`<option value="${x[0]}"${CF.f==x[0]?" selected":""}>${x[1]}</option>`).join("")}</select></div><div id="lst"></div>
 ${sec("","آخر الدفعات","",rec.length?rec.slice(0,12).map(x=>`<div class="dx-r"><div class="dx-i"><h3>${E((x.o.shop||{}).n)}</h3><small>${sid(x.o._id)} · ${E(x.p.m||"")} · ${fd(x.p.d)}${x.p.by?" · "+E(x.p.by):""}</small></div><b class="${x.p.a<0?"dx-dn":"dx-up"}">${F(x.p.a)}</b></div>`).join(""):'<p class="e">مفيش دفعات متسجّلة لسه.</p>')}`;collst()});
const cf=(k,v)=>{CF[k]=v;collst()};
const collst=()=>{const q=CF.q.trim().toLowerCase();const L=custList().filter(u=>u.due>0.5&&(CF.f=="all"||(CF.f=="late"?u.b[2]>0:CF.f=="mid"?u.b[1]>0:u.b[0]>0))&&(!q||[u.x.name,u.x.phone,u.x.city].join(" ").toLowerCase().indexOf(q)>-1)).sort((a,b)=>b.due-a.due);
 $("lst").innerHTML=L.length?L.map(u=>{const x=u.x,tag=u.b[2]>0?bdc("متأخر +٣٠ يوم","err"):u.b[1]>0?bdc("٨–٣٠ يوم","warn"):bdc("حديث","ok");
  return`<div class="c"><div class="r"><div><b>${E(x.name)}</b> <small>${E(x.phone||"")}${x.city?" · "+E(x.city):""}</small></div>${tag}</div><div class="r" style="margin:6px 0"><b class="dx-dn" style="font-size:20px">${F(u.due)}</b><small>${N(u.dn)} طلب · أقدم دين ${N(Math.floor(u.old))} يوم</small></div><div class="dx-bar"><i style="width:${Math.round(u.b[2]/u.due*100)}%;background:#FF6B81"></i></div>
  <div class="oa"><button class="b" onclick="ADM.collectM('${E(u.id)}')">💵 تسجيل تحصيل</button><a class="b2" target="_blank" rel="noopener" href="${wa(x.phone,remindMsg(u,x.name))}">📲 تذكير واتساب</a><button class="b2" onclick="ADM.custM('${E(u.id)}')">👤 الحساب</button><button class="b2" onclick="ADM.stmt('${E(u.id)}')">🧾 كشف حساب</button></div></div>`}).join(""):'<p class="e">مفيش عملاء بالشكل ده ✅</p>'};
const debtOrders=k=>(C.orders||[]).filter(o=>ckey(o)==k&&isRec(o)&&due(o)>.005).sort((a,b)=>+tsd(a)-+tsd(b));
const collectM=k=>need(["orders","shops","returns"],()=>{const u=custList().find(x=>x.id==k);if(!u){toast("العميل مش موجود");return}const os=debtOrders(k),tot=os.reduce((s,o)=>s+due(o),0);
 if(!os.length){toast("مفيش مديونية على العميل ده");return}
 mdl("تسجيل تحصيل — "+E(u.x.name),`<p class="mut">إجمالي المتبقي <b>${F(tot)}</b> على ${N(os.length)} طلب. الدفعة بتتوزّع على الأقدم فالأحدث.</p><div class="g">${fi("ca","المبلغ المحصّل",r2(tot),"decimal")}${fs("cm","طريقة الدفع",PMS)}${fi("cd","التاريخ",dstr(Date.now()),"","","date")}${fi("cn","ملاحظة (اختياري)","")}</div><div id="calc" class="mut"></div>`,`<button class="b" onclick="ADM.saveCollect('${E(k)}')">تسجيل</button>`);
 const up=()=>{let a=num(gv("ca")),h="";if(!(a>0)){$("calc").innerHTML="";return}os.forEach(o=>{if(a<=0)return;const x=Math.min(a,due(o));a-=x;h+=`<div class="r"><span>${sid(o._id)} · ${fd(+tsd(o))}</span><b>${F(x)}</b></div>`});$("calc").innerHTML="<b>التوزيع:</b>"+h+(a>.005?`<p class="dx-dn">المبلغ أكبر من المديونية بـ ${F(a)}</p>`:"")};$("f_ca").addEventListener("input",up);up()});
const saveCollect=k=>{let a=num(gv("ca"));if(!(a>0)){toast("اكتب مبلغ صحيح");return}const os=debtOrders(k),tot=os.reduce((s,o)=>s+due(o),0);if(a>tot+.005){toast("المبلغ أكبر من المديونية ("+F(tot)+")");return}
 const b=DB.batch(),d=dms(gv("cd")),m=gv("cm"),n=gv("cn"),t=Date.now(),a0=a;let c=0;
 os.forEach(o=>{if(a<=.004)return;const x=r2(Math.min(a,due(o)));a=r2(a-x);c++;b.update(DB.doc("orders/"+o._id),{paid:INC(x),pays:AUN({a:x,m,d,n,t,by:ME.name})})});
 const nm=(custList().find(x=>x.id==k)||{x:{}}).x.name;
 b.commit().then(()=>{alog("payment","تحصيل "+F(a0)+" من "+nm+" ("+N(c)+" طلب)");flush();inv("orders");closeM();toast("اتسجّل التحصيل");refresh()}).catch(fail)};
const expDebt=()=>{const R=[["العميل","الموبايل","المدينة","عدد الطلبات","المتبقي","حتى ٧ أيام","٨–٣٠ يوم","+٣٠ يوم","أقدم دين (يوم)"]];custList().filter(u=>u.due>0.5).sort((a,b)=>b.due-a.due).forEach(u=>R.push([u.x.name,u.x.phone,u.x.city,u.dn,r2(u.due),r2(u.b[0]),r2(u.b[1]),r2(u.b[2]),Math.floor(u.old)]));csv("debts",R)};
const printDebt=()=>{const L=custList().filter(u=>u.due>0.5).sort((a,b)=>b.due-a.due);printDoc("كشف المديونيات",`<div class="top"><div><h1>كشف المديونيات</h1><div class="mut">${fd(Date.now())}</div></div></div><table><thead><tr><th>العميل</th><th>الموبايل</th><th>المتبقي</th><th>+٣٠ يوم</th><th>أقدم دين</th></tr></thead><tbody>${L.map(u=>`<tr><td>${E(u.x.name)}</td><td>${E(u.x.phone||"")}</td><td>${F(u.due)}</td><td>${F(u.b[2])}</td><td>${N(Math.floor(u.old))} يوم</td></tr>`).join("")}<tr class="tot"><td colspan="2">الإجمالي</td><td>${F(L.reduce((s,u)=>s+u.due,0))}</td><td>${F(L.reduce((s,u)=>s+u.b[2],0))}</td><td></td></tr></tbody></table>`)};

/* =====================  العملاء  ===================== */
const CuF={q:"",st:"all",so:"spend",lim:40};
/* ---------- النقاط ---------- */
const PTSR=()=>{const p=(C.settings||{}).pts||{};return {per:+p.per||10,val:+p.val||1,max:+p.max||50}};
V.pts=()=>vw(["shops","orders"],()=>{
 const R=PTSR(),PPK=Math.round(1000/Math.max(1,R.per)),OS=(C.orders||[]).filter(o=>o.status!="cancelled"),by={};
 OS.forEach(o=>{const k=ckey(o);by[k]=by[k]||{e:0,u:0,n:0,pend:0};by[k].e+=(+o.ptsA||0)-(+o.ptsR||0);by[k].u+=+o.ptsU||0;by[k].n++;if(o.status!="done"&&o.status!="cancelled")by[k].pend+=+o.ptsE||0});
 const rows=(C.shops||[]).map(sh=>{const k=sh._id,b=by[k]||{e:0,u:0,n:0};
   return {sh,stored:Math.max(0,+sh.pts||0),earned:b.e,used:b.u,orders:b.n,pend:b.pend||0,fromOrders:Math.max(0,b.e-b.u)};
 }).filter(r=>r.stored||r.fromOrders);
 rows.sort((a,b)=>b.stored-a.stored);
 const tot=rows.reduce((x,r)=>x+r.stored,0),earned=rows.reduce((x,r)=>x+r.earned,0),used=rows.reduce((x,r)=>x+r.used,0);
 $("v").innerHTML=pb(["shops","orders"])
  +`<div class="dx-top"><div><h1>⭐ النقاط</h1><small class="mut">${N(PPK)} نقطة لكل ١٠٠٠ ج.م · النقطة = ${N(R.val)} ج.م خصم · بحد أقصى ${N(R.max)}٪ من الطلب</small></div></div>`
  +`<div class="dx-k8" style="margin-bottom:14px">${kp("⭐","رصيد العملاء",N(tot),"متاح للاستخدام")}${kp("➕","نقاط مكتسبة",N(earned),"من الطلبات")}${kp("➖","نقاط مستخدمة",N(used),"خصم اتحسب")}</div>`
  +(rows.length?rows.map(r=>`<div class="c"><div class="r"><div><b>${E(r.sh.name||r.sh.phone||"عميل بدون اسم")}</b> <small>${E(r.sh.name?(r.sh.phone||""):("كود "+String(r.sh._id||"").slice(-6)))}</small></div>${bdc(N(r.stored)+" نقطة","ok")}</div><p>${N(r.orders)} طلب · اكتسب ${N(r.earned)} · استخدم ${N(r.used)}${r.pend?` · معلّق ${N(r.pend)}`:''}${r.stored!==r.fromOrders?` · سجل الطلبات يقول ${N(r.fromOrders)}`:""}</p></div>`).join(""):'<div class="c"><p>مفيش عملاء عندهم نقاط لسه — النقاط بتتسجل لما الطلب يوصل «تم التسليم».</p></div>');
});
V.cust=()=>vw(["shops","orders","returns"],()=>{
 $("v").innerHTML=pb(["shops","orders"])+`<div class="dx-row1"><input id="q_c" type="search" placeholder="ابحث بالاسم أو الموبايل" value="${E(CuF.q)}" oninput="ADM.cuf('q',this.value)"></div><div id="chp"></div><div id="lst"></div>`;culst()});
const cuf=(k,v)=>{CuF[k]=v;CuF.lim=40;culst()};
const cust_st=k=>{CuF.st=k;CuF.lim=40;culst()};
const cumore=()=>{CuF.lim+=40;culst()};
const culst=()=>{const now=Date.now(),L=custList(),q=CuF.q.trim().toLowerCase();
 const SG=[["all","الكل",()=>1],["act","نشط ٣٠ يوم",r=>r.l&&now-r.l<30*864e5],["idle","خامل ٦٠+ يوم",r=>r.l&&now-r.l>=60*864e5],["none","لم يطلب بعد",r=>!r.n],["vip","VIP",r=>r.v>=15000],["debt","عليه مديونية",r=>r.due>0.5],["shOn","محلات مفعّلة",r=>r.x.status=="approved"],["shOff","محلات موقوفة",r=>r.x.status=="blocked"]];
 $("chp").innerHTML=chipsH(SG.map(g=>[g[0],g[1],L.filter(g[2]).length]),CuF.st,"cuSt");
 const f=SG.find(g=>g[0]==CuF.st)[2],R=L.filter(f).filter(r=>!q||[r.x.name,r.x.owner,r.x.phone,r.x.city].join(" ").toLowerCase().indexOf(q)>-1).sort((a,b)=>CuF.so=="spend"?b.v-a.v:CuF.so=="recent"?b.l-a.l:CuF.so=="orders"?b.n-a.n:CuF.so=="due"?b.due-a.due:b.c-a.c);
 $("lst").innerHTML=`<p style="margin:0 2px 10px;font-weight:700;font-size:15px">${N(R.length)} حساب</p>`+(R.length?R.slice(0,CuF.lim).map(r=>{const x=r.x,nm=String(x.name||"?").trim(),ini=nm.charAt(0);
  return `<div class="ccard"><div class="ctop" onclick="ADM.custM('${E(r.id)}')"><div class="cav">${E(ini)}</div><div class="cinf"><b>${E(nm)}${r.v>=15000?" ★":""}${x.status?` ${bdc(SS[x.status]||x.status,x.status=="approved"?"ok":"err")}`:""}</b><small dir="ltr">${E(x.phone||"")}</small><small>${N(r.n)} طلب · ${F(r.v)} · انضم ${new Date(+tsd(x)||Date.now()).toLocaleDateString("ar-EG")}${r.due>0.5?" · عليه "+F(r.due):""}</small></div></div><div class="cacts"><a href="${tel(x.phone)}">اتصال</a>${x.status?`<a href="${wa(x.phone,"أهلاً "+(x.owner||x.name)+"، حسابك في العمدة جاهز.")}" target="_blank" rel="noopener">واتساب</a>`:""}<button class="d" onclick="ADM.setS('${E(r.id)}','${x.status=="blocked"?"approved":"blocked"}')">${x.status=="blocked"?"تفعيل":"إيقاف"}</button>${x.status?`<button class="d" aria-label="حذف المحل" onclick="ADM.delShop('${E(r.id)}')">حذف</button>`:""}</div></div>`}).join("")+(R.length>CuF.lim?`<button class="b2" style="width:100%" onclick="ADM.cumore()">عرض المزيد (${N(R.length-CuF.lim)})</button>`:""):'<div class="c cemp" style="text-align:center;padding:34px 0;color:#8A8A8A;font-weight:600">لا توجد نتائج</div>')};
const expCust=()=>{const R=[["الاسم","صاحب المحل","الموبايل","المدينة","الحالة","عدد الطلبات","إجمالي المشتريات","المرتجعات","المتبقي","آخر طلب"]];custList().forEach(u=>R.push([u.x.name,u.x.owner||"",u.x.phone,u.x.city,SS[u.x.status]||"",u.n,r2(u.v),r2(u.rt),r2(u.due),u.l?new Date(u.l).toLocaleDateString("ar-EG"):""]));csv("customers",R)};
const setS=(id,v)=>{const s=shopDoc(id);DB.doc("shops/"+id).update({status:v}).then(()=>{if(s)s.status=v;alog("customer",(SS[v]||v)+": "+(s?s.name:id));flush();inv("shops");toast("تم");loadBadges();refresh()}).catch(fail)};
const custM=k=>need(["orders","shops","returns"],()=>{const u=custList().find(x=>x.id==k);if(!u){toast("العميل مش موجود");return}const x=u.x,os=(C.orders||[]).filter(o=>ckey(o)==k),rs=(C.returns||[]).filter(r=>(r.uid||nz((r.shop||{}).p)||(r.shop||{}).n)==k),eid=E(k);
 const pays=[];os.forEach(o=>(o.pays||[]).forEach(p=>pays.push({o,p})));pays.sort((a,b)=>(b.p.d||0)-(a.p.d||0));
 mdl(E(x.name),`<div class="dx-pr" style="margin-bottom:10px"><div><small>الموبايل</small>${E(x.phone||"—")}</div><div><small>المدينة</small>${E(x.city||"—")}</div>${x.owner?`<div><small>صاحب المحل</small>${E(x.owner)}</div>`:""}<div><small>الحالة</small>${E(SS[x.status]||"—")}</div></div>
 <div class="dx-k8" style="grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px">${kp("🧾","الطلبات",N(u.n),"")}${kp("💰","إجمالي الشراء",F(u.v),u.n?"متوسط "+F(Math.round(u.v/u.n)):"")}${kp("💳","المتبقي",F(Math.max(0,u.due)),u.due<-0.5?"له رصيد "+F(-u.due):"")}${kp("↩️","المرتجعات",F(u.rt),"")}${kp("📅","آخر طلب",u.l?ago(u.l):"—","")}${kp("🔴","متأخر +٣٠",F(u.b[2]),"")}</div>
 <div class="oa" style="margin-bottom:10px"><button class="b" onclick="ADM.newOrder('${eid}')">+ طلب</button><button class="b2" onclick="ADM.newRet('','${eid}')">↩️ مرتجع</button>${u.due>0.5?`<button class="b2" onclick="ADM.collectM('${eid}')">💵 تحصيل</button>`:""}<button class="b2" onclick="ADM.stmt('${eid}')">🧾 كشف حساب</button><a class="b2" href="${wa(x.phone)}" target="_blank" rel="noopener">واتساب</a><a class="b2" href="${tel(x.phone)}">📞</a>${u.reg&&x.status=="blocked"?`<button class="b2" onclick="ADM.setS('${eid}','approved');ADM.cm()">تفعيل</button>`:""}${u.reg&&x.status!="blocked"?`<button class="b2 d" onclick="ADM.setS('${eid}','blocked');ADM.cm()">إيقاف</button>`:""}</div>
 ${u.reg?`<label for="f_cn">ملاحظة داخلية على العميل</label><textarea id="f_cn" rows="2">${E(x.anote||"")}</textarea><button class="b2" onclick="ADM.saveCN('${eid}')">حفظ الملاحظة</button>`:""}
 <h3 class="sh2">آخر الطلبات</h3>${os.length?os.slice(0,8).map(o=>`<div class="dx-r"><div class="dx-i"><h3>${sid(o._id)} · ${fd(+tsd(o))}</h3><small>${stn(o.status)} · ${(PAYN[opay(o)]||[""])[0]}</small></div><b>${F(o.total)}</b><button class="b2" onclick="ADM.gOrd('${o._id}');ADM.cm()">فتح</button></div>`).join(""):'<p class="e">مفيش طلبات.</p>'}
 ${rs.length?`<h3 class="sh2">المرتجعات</h3>`+rs.slice(0,5).map(r=>`<div class="dx-r"><div class="dx-i"><h3>${sid(r._id)} · ${fd(+tsd(r))}</h3><small>${E(r.reason||"")} · ${(RS.find(y=>y[0]==r.status)||[0,r.status])[1]}</small></div><b>${F(r.total)}</b></div>`).join(""):""}
 ${pays.length?`<h3 class="sh2">آخر الدفعات</h3>`+pays.slice(0,6).map(y=>`<div class="dx-r"><div class="dx-i"><h3>${fd(y.p.d)} · ${E(y.p.m||"")}</h3><small>${sid(y.o._id)}</small></div><b class="${y.p.a<0?"dx-dn":"dx-up"}">${F(y.p.a)}</b></div>`).join(""):""}`,"",1)});
const saveCN=k=>{DB.doc("shops/"+k).update({anote:gv("cn")}).then(()=>{const s=shopDoc(k);if(s)s.anote=gv("cn");toast("اتحفظت الملاحظة")}).catch(fail)};
const stmt=k=>need(["orders","shops","returns"],()=>{const u=custList().find(x=>x.id==k);if(!u)return;const T=[];
 (C.orders||[]).filter(o=>ckey(o)==k&&ok(o)).forEach(o=>{T.push({t:+tsd(o),d:"طلب "+sid(o._id),db:o.total||0,cr:0});(o.pays||[]).forEach(p=>T.push({t:p.d||+tsd(o),d:(p.a<0?"رد نقدي ":"دفعة ")+(p.m||"")+" — "+sid(o._id),db:p.a<0?-p.a:0,cr:p.a>0?p.a:0}))});
 (C.returns||[]).filter(r=>r.status=="done"&&(r.uid||nz((r.shop||{}).p)||(r.shop||{}).n)==k).forEach(r=>T.push({t:+tsd(r),d:"مرتجع "+sid(r._id),db:0,cr:r.total||0}));
 T.sort((a,b)=>a.t-b.t);let bal=0;const x=u.x;
 printDoc("كشف حساب "+x.name,`<div class="top"><div><h1>العمدة</h1><div class="mut">كشف حساب عميل</div></div><div style="text-align:left"><b>${fd(Date.now())}</b></div></div><p><b>العميل:</b> ${E(x.name)}<br><b>الموبايل:</b> ${E(x.phone||"")}${x.city?"<br><b>العنوان:</b> "+E(x.city):""}</p><table><thead><tr><th>التاريخ</th><th>البيان</th><th>مدين</th><th>دائن</th><th>الرصيد</th></tr></thead><tbody>${T.map(r=>{bal+=r.db-r.cr;return`<tr><td>${fd(r.t)}</td><td>${E(r.d)}</td><td>${r.db?F(r.db):""}</td><td>${r.cr?F(r.cr):""}</td><td>${F(bal)}</td></tr>`}).join("")}<tr class="tot"><td colspan="4">الرصيد المستحق</td><td>${F(bal)}</td></tr></tbody></table>`)});

/* =====================  منتجات تجريبية (٢٠٠)  ===================== */
const DEMO_PH={cases:["1535157412991-2ef801c1748b","1678930427302-381e63fbe826","1691256676376-357c3aa66c89"],charge:["1579675397338-7a83f91a51e7","1575543419095-0b090628213f"],audio:["1638803782506-d975a6809f43","1788002075886-be9f1ec4855a"],power:["1706275399494-fb26bbc5da63"],cable:["1521372557841-004496c23b26"],car:["1753567193665-d8d20a67aba5"],smart:["1575311373937-040b8e1fd5b6","1694173966355-6a8048f91769"]};
const DEMO_HUE={cases:220,charge:45,audio:330,power:150,cable:270,car:195,smart:355};
const DEMO_MODELS=[["Samsung A15","Samsung A15, Samsung A15 5G, Galaxy A15"],["Samsung A25","Samsung A25, Samsung A25 5G, Galaxy A25"],["Samsung A55","Samsung A55, Samsung A55 5G, Galaxy A55"],["Samsung S24","Samsung S24, Galaxy S24"],["iPhone 13","iPhone 13"],["iPhone 14","iPhone 14"],["iPhone 15","iPhone 15"],["iPhone 15 Pro","iPhone 15 Pro"],["Redmi Note 12","Redmi Note 12, Redmi Note 12 4G"],["Redmi Note 13","Redmi Note 13, Redmi Note 13 4G"],["Oppo A58","Oppo A58, Oppo A58 4G"],["Realme C55","Realme C55"]];
const DEMO_CASE=[["جراب سيليكون","🛡️",80,150,20,"سيليكون ناعم بحواف مرتفعة تحمي الشاشة والكاميرا."],["جراب شفاف مضاد للصدمات","📱",110,220,20,"شفاف ضد الاصفرار بزوايا معززة تتحمل الوقعة."],["واقي شاشة زجاج 9H","🪟",50,90,50,"زجاج مقوّى يمنع الخدوش ويحافظ على حساسية اللمس."],["واقي كاميرا زجاجي","📷",40,70,30,"يحمي عدسات الكاميرا من الخدوش من غير ما يأثر على جودة الصورة."]];
const DEMO_GEN=[
 ["charge",[["شاحن حائط سريع","⚡",150,330,10],["شاحن حائط مزدوج USB-C","🔌",210,450,10],["شاحن سيارة سريع","🚘",120,260,12],["شاحن لاسلكي","✨",190,420,10],["قاعدة شحن ٣ في ١","🔋",380,760,6]],["٢٠ وات","٣٠ وات","٤٥ وات","٦٥ وات","٨٠ وات","١٠٠ وات"],"يشحن بسرعة وبأمان مع حماية من الحرارة وزيادة الجهد."],
 ["audio",[["سماعة بلوتوث لاسلكية","🎧",420,1250,6],["إيربودز TWS","🎵",260,780,10],["سماعة رأس للألعاب","🎮",350,900,6],["سماعة سلك بميكروفون","🎤",70,170,24],["سبيكر بلوتوث محمول","🔊",300,950,6]],["أسود","أبيض","أزرق","وردي","رمادي","أخضر"],"صوت واضح وبطارية تكمّل اليوم وتوصيل ثابت."],
 ["power",[["باور بانك ١٠٠٠٠ مللي","🔋",260,420,10],["باور بانك ٢٠٠٠٠ مللي","🔋",430,720,6],["باور بانك ٣٠٠٠٠ مللي","🔋",650,1050,6],["باور بانك مغناطيسي لاسلكي","🧲",480,880,6]],["أسود","أبيض","أزرق","رمادي","أخضر"],"شحن سريع ومنفذين على الأقل وشاشة تعرض نسبة الشحن."],
 ["cable",[["كابل Type-C مجدول","🔗",50,130,20],["كابل Lightning","🔗",70,180,20],["كابل Micro USB","🔗",35,90,30],["كابل Type-C إلى Type-C شحن سريع","⚡",80,190,20],["كابل ٣ في ١","🔌",90,200,20],["كابل HDMI","📺",90,230,12]],["نصف متر","١ متر","١٫٥ متر","٢ متر","٣ متر"],"نايلون مجدول يتحمل الثني وينقل الشحن والبيانات بثبات."],
 ["car",[["حامل موبايل مغناطيسي للعربية","🚗",120,260,12],["حامل موبايل تثبيت بفتحة التكييف","🚗",90,200,12],["شاحن سيارة مزدوج","🔌",110,240,12],["FM ترانسميتر بلوتوث","📻",150,320,10]],["أسود","فضي","بريميوم","بلس","اقتصادي"],"تثبيت قوي ومناسب لكل أحجام الموبايلات."],
 ["smart",[["ساعة ذكية رياضية","⌚",650,1900,5],["سوار صحي","⌚",280,720,10],["ترايبود سيلفي بإضاءة","🤳",190,420,10],["رينج لايت ١٢ بوصة","💡",260,560,8]],["أسود","أبيض","فضي","ذهبي","أزرق"],"تتبع النبض والخطوات أو إضاءة ممتازة للتصوير حسب الصنف."]];
const demoProducts=start=>{let sd=2026;const rnd=()=>{sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const r5=x=>Math.max(5,Math.round(x/5)*5),out=[];let id=start;
 const mk=(c,n,e,pmin,pmax,m,d,cm,k)=>{const p=r5(pmin+rnd()*(pmax-pmin)),o=rnd()<.4?r5(p*(1.15+rnd()*.15)):null,r=rnd(),s=r<.05?0:r<.12?Math.max(1,Math.floor(rnd()*m)):r<.25?m+Math.floor(rnd()*m):r<.9?m*3+Math.floor(rnd()*m*7):null,ph=DEMO_PH[c],pid=ph[k%ph.length],fx=(.2+rnd()*.6).toFixed(2),fy=(.2+rnd()*.6).toFixed(2),fz=(1+rnd()*.7).toFixed(2);
  out.push({p:{id:id++,n,p,o,m,s,lw:m*2,e,h:Math.round((DEMO_HUE[c]+rnd()*40-20+360)%360),c,d,img:"https://images.unsplash.com/photo-"+pid+"?auto=format&fit=crop&w=500&h=500&q=75&crop=focalpoint&fp-x="+fx+"&fp-y="+fy+"&fp-z="+fz,active:true,cm:cm||null,bs:rnd()<.16,demo:true},cost:Math.round(p*(.55+rnd()*.2))})};
 let k=0;DEMO_MODELS.forEach(mo=>DEMO_CASE.forEach(t=>mk("cases",t[0]+" "+mo[0],t[1],t[2],t[3],t[4],t[5]+" متوافق مع "+mo[0]+" بس.",mo[1],k++)));
 mk("cases","جراب جيب جلد عالمي بمقاسات متعددة","👝",90,160,20,"جيب جلد بيناسب أغلب الموبايلات.","*",k++);mk("cases","حلقة ثبات وحامل خلفي للموبايل","💍",30,70,40,"حلقة لاصقة بتثبّت الموبايل في اليد وبتتحول لستاند.","*",k++);
 DEMO_GEN.forEach(g=>{k=0;g[1].forEach((b,bi)=>g[2].forEach((v,vi)=>mk(g[0],b[0]+" "+v,b[1],b[2]*(1+vi*.04),b[3]*(1+vi*.04),b[4],g[3],null,k++)))});
 return out};
const addDemo=()=>need(["products"],()=>{const had=(C.products||[]).filter(p=>p.demo).length;
 if(!confirm((had?"فيه "+N(had)+" منتج تجريبي موجود بالفعل. ":"")+"تضيف ٢٠٠ منتج تجريبي (بصور وتكلفة ومخزون وموديلات متوافقة) في كل الأقسام؟ تقدر تحذفهم بعدين بضغطة واحدة."))return;
 const L=demoProducts(Math.max(100,(C.products||[]).reduce((m,x)=>Math.max(m,x.id),0))+1),ch=[];for(let i=0;i<L.length;i+=100)ch.push(L.slice(i,i+100));toast("بيضيف المنتجات…");
 Promise.all(ch.map(g=>{const b=DB.batch();g.forEach(x=>{b.set(DB.doc("products/"+x.p.id),x.p);b.set(DB.doc("costs/"+x.p.id),{c:x.cost});if(typeof x.p.s=="number")plog("stockLog",{pid:x.p.id,n:x.p.n,from:null,to:x.p.s,why:"منتج تجريبي"})});return b.commit()})).then(()=>{alog("product","إضافة ٢٠٠ منتج تجريبي");flush();inv("products","costs");toast("اتضافوا ٢٠٠ منتج تجريبي");refresh()}).catch(fail)});
const delDemo=()=>{const L=(C.products||[]).filter(p=>p.demo);if(!L.length){toast("مفيش منتجات تجريبية");return}if(!confirm("تحذف "+N(L.length)+" منتج تجريبي؟ المنتجات الحقيقية مش هتتأثر."))return;
 const ch=[];for(let i=0;i<L.length;i+=100)ch.push(L.slice(i,i+100));
 Promise.all(ch.map(g=>{const b=DB.batch();g.forEach(p=>{b.delete(DB.doc("products/"+p.id));b.delete(DB.doc("costs/"+p.id))});return b.commit()})).then(()=>{alog("product","حذف "+N(L.length)+" منتج تجريبي");flush();inv("products","costs");toast("اتحذفت المنتجات التجريبية");refresh()}).catch(fail)};

/* الأكثر مبيعًا تلقائيًا: أعلى ١٢ صنف كمية في آخر ٩٠ يوم */
const autoBest=()=>need(["orders","products","returns"],()=>{const p=prange(90),A=calc(p.st,p.en),T=Object.keys(A.prod).map(k=>A.prod[k]).filter(z=>z.q-z.rq>0&&pById(z.id)).sort((a,b)=>(b.q-b.rq)-(a.q-a.rq)).slice(0,12);
 if(!T.length){toast("مفيش مبيعات في آخر ٩٠ يوم تتحسب منها");return}
 const top={};T.forEach(z=>top[z.id]=1);const ch=(C.products||[]).filter(x=>!!x.bs!=!!top[x.id]);
 if(!confirm("هيتحدد الأكثر مبيعًا: "+T.map(z=>z.n).slice(0,5).join("، ")+(T.length>5?" وغيرهم":"")+" ("+N(T.length)+" صنف). تكمّل؟"))return;
 const b=DB.batch();ch.forEach(x=>b.update(DB.doc("products/"+x.id),{bs:!!top[x.id]}));b.commit().then(()=>{alog("product","تحديث الأكثر مبيعًا تلقائيًا ("+N(T.length)+" صنف)");flush();inv("products");toast("اتحدّث الأكثر مبيعًا");refresh()}).catch(fail)});


/* =====================  المصروفات  ===================== */
const XF={q:"",cat:"all",per:"m",lim:40};
const xRange=()=>{const st=perStart(XF.per);return[st,Date.now()+864e5]};
const xf=(k,v)=>{XF[k]=v;XF.lim=40;xlst()};
const xmore=()=>{XF.lim+=40;xlst()};
const xlst=()=>{const q=XF.q.trim().toLowerCase(),[st,en]=xRange(),L=(C.expenses||[]).filter(x=>x.d>=st&&x.d<=en&&(XF.cat=="all"||x.cat==XF.cat)&&(!q||[x.note,x.cat,x.pm].join(" ").toLowerCase().indexOf(q)>-1)).sort((a,b)=>b.d-a.d);
 $("lst").innerHTML=L.length?`<p class="mut" style="margin:0 2px 8px">${N(L.length)} بند · ${F(L.reduce((s,x)=>s+x.amt,0))}</p>`+L.slice(0,XF.lim).map(x=>`<div class="c"><div class="r"><div><b>${E(x.cat||"أخرى")}</b> <small>${fd(x.d)}${x.pm?" · "+E(x.pm):""}${x.by?" · "+E(x.by):""}</small></div><b class="dx-dn">${F(x.amt)}</b></div>${x.note?`<p>${E(x.note)}</p>`:""}<div class="oa"><button class="b2" onclick="ADM.expM('${x._id}')">✏️ تعديل</button><button class="b2 d" onclick="ADM.delExp('${x._id}')">حذف</button></div></div>`).join("")+(L.length>XF.lim?`<button class="b2" style="width:100%" onclick="ADM.xmore()">عرض المزيد (${N(L.length-XF.lim)})</button>`:""):'<p class="e">مفيش مصروفات بالشكل ده</p>'};
const expM=id=>need(["expenses"],()=>{const x=id?(C.expenses||[]).find(y=>y._id==id):null;
 mdl(x?"تعديل مصروف":"مصروف جديد",`<div class="g">${fi("xd","التاريخ",dstr(x?x.d:Date.now()),"","","date")}${fs("xc","الفئة",EXC,x?x.cat:EXC[0])}${fi("xa","المبلغ (ج.م)",x?x.amt:"","decimal")}${fs("xp","طريقة الدفع",PMS,x?x.pm:PMS[0])}</div>${fi("xn","ملاحظة / المورّد",x?x.note||"":"")}`,`<button class="b" onclick="ADM.saveExp('${x?x._id:""}')">حفظ</button>`)});
const saveExp=id=>{const a=num(gv("xa"));if(!(a>0)){toast("اكتب مبلغ صحيح");return}const d={d:dms(gv("xd")),cat:gv("xc"),amt:r2(a),pm:gv("xp"),note:gv("xn")};
 const p=id?DB.doc("expenses/"+id).update(d):DB.collection("expenses").add(Object.assign(d,{createdAt:TS(),by:ME.name}));
 p.then(()=>{alog("expense",(id?"تعديل مصروف ":"مصروف ")+d.cat+" — "+F(a));flush();inv("expenses");closeM();toast("اتحفظ");refresh()}).catch(fail)};
const delExp=id=>{const x=(C.expenses||[]).find(y=>y._id==id);if(!x||!confirm("حذف المصروف ده؟"))return;DB.doc("expenses/"+id).delete().then(()=>{alog("expense","حذف مصروف "+x.cat+" — "+F(x.amt));flush();inv("expenses");toast("اتحذف");refresh()}).catch(fail)};
const expCsv=()=>{const R=[["التاريخ","الفئة","المبلغ","طريقة الدفع","ملاحظة","بواسطة"]];(C.expenses||[]).slice().sort((a,b)=>b.d-a.d).forEach(x=>R.push([new Date(x.d).toLocaleDateString("ar-EG"),x.cat,x.amt,x.pm||"",x.note||"",x.by||""]));csv("expenses",R)};

/* =====================  التقارير  ===================== */
const RPF=[[7,"٧ أيام"],[30,"٣٠ يوم"],[90,"٩٠ يوم"],["m","هذا الشهر"],["lm","الشهر الماضي"],["y","هذه السنة"],["c","مخصص"]];
V.reports=()=>vw(["orders","returns","expenses","products","costs","shops","stockLog"],paintRep);
const dashRep=()=>{const b=$("dashRep");if(!b||b.getAttribute("data-done"))return;try{paintRep("dashRep");b.setAttribute("data-done","1")}catch(e){b.innerHTML='<p class="e">تعذّر عرض التقارير</p>'}};
const rPer=v=>{RP=(v=="m"||v=="lm"||v=="y"||v=="c")?v:+v;if(v=="c"&&!RNG){const e=Date.now();RNG=[e-29*864e5,e]}paintRep()};
const rRng=()=>{const a=$("rf_a"),b=$("rf_b");if(!a||!b||!a.value||!b.value)return;const s=dms(a.value),e=dms(b.value)+864e5-1-12*36e5;if(e<s){toast("التاريخ غلط");return}RNG=[s-12*36e5,e];paintRep()};
const barCh=(vals,labs)=>{const mx=Math.max(...vals,1);return`<div class="dx-cb tall">${vals.map((v,i)=>`<div><i style="height:${Math.max(v?3:0,Math.round(v/mx*100))}%" title="${E(labs[i])}: ${F(v)}"></i></div>`).join("")}</div><div class="dx-dy"><span>${E(labs[0])}</span><span>${E(labs[Math.floor((labs.length-1)/2)])}</span><span>${E(labs[labs.length-1])}</span></div>`};
/* أقسام إضافية في التقارير: قيمة المخزون، الطلبات اليومية/الشهرية، المستحقات، الأكثر مبيعًا، حركة المخزون */
const tbl=(h,rows,empty)=>rows.length?`<div class="tw"><table class="tb"><thead><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`:`<p class="e">${empty}</p>`;
const ordBy=(n,month)=>{const now=new Date(),L=[],M={};for(let i=0;i<n;i++){const d=month?new Date(now.getFullYear(),now.getMonth()-i,1):new Date(now.getFullYear(),now.getMonth(),now.getDate()-i),k=month?dstr(d).slice(0,7):dstr(d);L.push(M[k]={d,k:0,v:0})}
 (C.orders||[]).forEach(o=>{if(!ok(o))return;const t=+tsd(o),x=M[month?dstr(t).slice(0,7):dstr(t)];if(x){x.k++;x.v+=o.total||0}});return L};
const repExtra=(A,p)=>{const tr=(C.products||[]).filter(x=>typeof x.s=="number"),vs=tr.reduce((s,x)=>s+x.s*x.p,0),vc=tr.reduce((s,x)=>s+(costOf(x.id)!=null?x.s*costOf(x.id):0),0),noc=tr.filter(x=>x.s>0&&costOf(x.id)==null).length,units=tr.reduce((s,x)=>s+x.s,0),un=(C.products||[]).length-tr.length;
 const deb=custList().filter(u=>u.due>0.5).sort((a,b)=>b.due-a.due),td=deb.reduce((s,u)=>s+u.due,0),old=deb.reduce((s,u)=>s+u.b[2],0);
 const top=Object.keys(A.prod).map(k=>A.prod[k]).filter(z=>z.q-z.rq>0).sort((a,b)=>(b.q-b.rq)-(a.q-a.rq)).slice(0,10);
 const mv=(C.stockLog||[]).filter(x=>{const t=+tsd(x);return t>=p.st&&t<=p.en});let inq=0,outq=0;mv.forEach(x=>{if(x.from!=null&&x.to!=null){const d=x.to-x.from;if(d>0)inq+=d;else outq-=d}});
 return `<div class="dx-k8" style="margin-bottom:14px">${kp("📦","قيمة المخزون (بيع)",F(vs),N(units)+" قطعة"+(un?" · "+N(un)+" صنف غير متتبع":""))}${kp("🏷️","قيمة المخزون (تكلفة)",hasCost()?F(vc):"—",noc?N(noc)+" صنف من غير تكلفة":"")}${kp("💳","المبالغ المستحقة",F(td),N(deb.length)+" عميل"+(old?" · متأخر +٣٠ يوم "+F(old):""))}${kp("↩️","المرتجعات",F(A.retV),N(A.retN)+" مرتجع في الفترة")}</div>
 <div class="dx-cols" style="margin-bottom:14px">${sec("dx-6","الطلبات اليومية",'<small class="mut">آخر ١٤ يوم</small>',tbl(["اليوم","الطلبات","القيمة"],ordBy(14).map(x=>[x.d.toLocaleDateString("ar-EG",{weekday:"short",day:"numeric",month:"short"}),N(x.k),F(x.v)]),"لا يوجد."))}${sec("dx-6","الطلبات الشهرية",'<small class="mut">آخر ١٢ شهر</small>',tbl(["الشهر","الطلبات","القيمة"],ordBy(12,1).map(x=>[x.d.toLocaleDateString("ar-EG",{month:"long",year:"numeric"}),N(x.k),F(x.v)]),"لا يوجد."))}
 ${sec("dx-6","أكثر المنتجات مبيعًا",'<small class="mut">بالكمية بعد المرتجع</small>',tbl(["المنتج","القطع","الصافي"],top.map(z=>[E(z.n),N(z.q-z.rq),F(z.v-z.rv)]),"مفيش مبيعات في الفترة دي."))}${sec("dx-6","المبالغ المستحقة",`<button class="b2" onclick="ADM.go('collect')">التحصيل</button>`,tbl(["العميل","المستحق","أقدم دين"],deb.slice(0,10).map(u=>[E(u.x.name||"—"),F(u.due),N(Math.floor(u.old))+" يوم"]),"مفيش مستحقات ✅"))}
 ${sec("dx-12","حركة المخزون",`<small class="mut">وارد ${N(inq)} · منصرف ${N(outq)} قطعة</small> `,tbl(["الوقت","الصنف","من","إلى","السبب"],mv.slice(0,25).map(x=>[fdt(+tsd(x)),E(x.n),x.from==null?"—":N(x.from),x.to==null?"—":N(x.to),E(x.why||"")]),"مفيش حركة مخزون في الفترة دي."))}</div>`};
const paintRep=(host)=>{const p=prange(RP,RNG),A=calc(p.st,p.en),B=calc(p.ps,p.pe),D1=864e5,days=Math.max(1,Math.round((p.en-p.st+1)/D1)),bs=Math.max(1,Math.ceil(days/45)),nb=Math.ceil(days/bs),rv=Array(nb).fill(0),lab=[];
 A.ok.forEach(o=>{const i=Math.min(nb-1,Math.max(0,Math.floor((+tsd(o)-p.st)/D1/bs)));rv[i]+=o.total||0});for(let i=0;i<nb;i++)lab.push(new Date(p.st+i*bs*D1).toLocaleDateString("ar-EG",{day:"numeric",month:"short"}));
 const PL=Object.keys(A.prod).map(k=>A.prod[k]).map(z=>Object.assign(z,{net:z.v-z.rv,gp:z.v-z.rv-z.cg,hc:costOf(z.id)!=null})).sort((a,b)=>b.net-a.net),tn=PL.reduce((s,z)=>s+Math.max(0,z.net),0);let cu=0;PL.forEach(z=>{cu+=Math.max(0,z.net);z.abc=cu-Math.max(0,z.net)<tn*.8?"A":cu-Math.max(0,z.net)<tn*.95?"B":"C"});
 const sold={};PL.forEach(z=>{sold[z.id]=1});const dead=(C.products||[]).filter(x=>typeof x.s=="number"&&x.s>0&&!sold[x.id]);
 const cs=Object.keys(A.cust).map(k=>A.cust[k]).sort((a,b)=>b.v-a.v).slice(0,10),cy=Object.keys(A.city).map(k=>[k,A.city[k]]).sort((a,b)=>b[1]-a[1]).slice(0,8),ex=Object.keys(A.exc).map(k=>[k,A.exc[k]]).sort((a,b)=>b[1]-a[1]),py=Object.keys(A.pay).map(k=>[k,A.pay[k]]).sort((a,b)=>b[1]-a[1]),rs=Object.keys(A.rsn).map(k=>[k,A.rsn[k]]).sort((a,b)=>b[1]-a[1]);
 const mg=A.net?Math.round(A.gp/A.net*100):0,nm=A.net?Math.round(A.np/A.net*100):0,pl=(l,v,c,b)=>`<tr class="${b?"tot":""}"><td>${l}</td><td class="${c||""}">${v}</td></tr>`,pf=v=>hasCost()?F(v):"—";
 const RR=PL.filter(z=>z.rq>0).sort((a,b)=>b.rv-a.rv).slice(0,6);
 $(host||"v").innerHTML=pb(["orders","returns","expenses","stockLog"])+`<div class="dx-top"><div><h1>التقارير المالية</h1><small class="mut">${fd(p.st)} ← ${fd(p.en)} · مقارنة بالفترة اللي قبلها</small></div><div class="tbar" style="margin:0"><button class="b2" onclick="ADM.repPrint()">🖨️ طباعة</button><button class="b2" onclick="ADM.repCsv()">📤 المنتجات CSV</button></div></div>${segH(RPF,RP,"rPer")}
 ${RP=="c"&&RNG?`<div class="tbar"><label>من <input id="rf_a" type="date" value="${dstr(RNG[0])}" onchange="ADM.rRng()"></label><label>إلى <input id="rf_b" type="date" value="${dstr(RNG[1])}" onchange="ADM.rRng()"></label></div>`:""}
 <div class="dx-k8" style="margin-bottom:14px">${kp("💰","إجمالي المبيعات",F(A.rev),dl(A.rev,B.rev))}${kp("✅","صافي المبيعات",F(A.net),dl(A.net,B.net))}${kp("📈","مجمل الربح",pf(A.gp),hasCost()?"هامش "+N(mg)+"٪":"ضيف التكلفة")}${kp("🏆","صافي الربح",pf(A.np),hasCost()?"هامش "+N(nm)+"٪":"")}${kp("🧾","الطلبات",N(A.cnt),dl(A.cnt,B.cnt))}${kp("🧮","متوسط الطلب",F(Math.round(A.aov)),dl(A.aov,B.aov))}${kp("💵","المحصّل فعليًا",F(A.coll),"")}${kp("↩️","نسبة المرتجع",N(Math.round(A.rr*10)/10)+"٪",dl(A.rr,B.rr,1))}</div>
 ${repExtra(A,p)}
 <div class="dx-cols">${sec("dx-7","المبيعات"+(bs>1?" (كل "+N(bs)+" أيام)":" اليومية"),"",barCh(rv,lab))}${sec("dx-5","قائمة الدخل","",`<table class="tb pl"><tbody>${pl("إجمالي المبيعات",F(A.rev))}${A.dis?pl("<small>(بعد خصم الكمية "+F(A.dis)+")</small>","",""):""}${pl("− المرتجعات",F(A.retV),"dx-dn")}${pl("صافي المبيعات",F(A.net),"",1)}${pl("− تكلفة البضاعة",hasCost()?F(A.cogs):"—","dx-dn")}${pl("مجمل الربح",pf(A.gp),"",1)}${pl("− المصروفات التشغيلية",F(A.opx),"dx-dn")}${pl("صافي الربح",pf(A.np),A.np>=0?"dx-up":"dx-dn",1)}</tbody></table>${A.buy?`<p class="mut" style="font-size:12px">مشتريات البضاعة (${F(A.buy)}) مش مخصومة هنا، لأن تكلفة القطع المباعة محسوبة فوق.</p>`:""}${hasCost()&&A.cov<100?`<p class="mut" style="font-size:12px">⚠️ التكلفة متسجّلة لـ ${N(A.cov)}٪ من المبيعات بس، فالربح تقديري.</p>`:""}`)}</div>
 ${sec("","أداء المنتجات",`<small class="mut">${N(PL.length)} صنف · A = ٨٠٪ من الإيراد</small>`,PL.length?`<div class="tw"><table class="tb"><thead><tr><th>المنتج</th><th>الكمية</th><th>المبيعات</th><th>مرتجع</th><th>الصافي</th><th>الربح</th><th>الهامش</th><th>ABC</th></tr></thead><tbody>${PL.slice(0,40).map(z=>`<tr><td>${E(z.e)} ${E(z.n)}</td><td>${N(z.q)}</td><td>${F(z.v)}</td><td class="${z.rv?"dx-dn":""}">${z.rv?F(z.rv):"—"}</td><td>${F(z.net)}</td><td>${z.hc?F(z.gp):"—"}</td><td>${z.hc&&z.net>0?N(Math.round(z.gp/z.net*100))+"٪":"—"}</td><td>${bdc(z.abc,z.abc=="A"?"ok":z.abc=="B"?"warn":"")}</td></tr>`).join("")}</tbody></table></div>`:'<p class="e">مفيش مبيعات في الفترة دي.</p>')}
 <div class="dx-cols" style="margin-top:14px">${sec("dx-6","أفضل ١٠ عملاء","",cs.length?`<div class="tw"><table class="tb"><thead><tr><th>العميل</th><th>طلبات</th><th>المشتريات</th></tr></thead><tbody>${cs.map(u=>`<tr><td>${E(u.n)}<br><small>${E(u.c||"")}</small></td><td>${N(u.k)}</td><td>${F(u.v)}</td></tr>`).join("")}</tbody></table></div>`:'<p class="e">لا يوجد.</p>')}${sec("dx-6","المبيعات حسب المدينة","",cy.length?cy.map(x=>brow(E(x[0]),F(x[1]),x[1]/cy[0][1]*100)).join(""):'<p class="e">لا يوجد.</p>')}
 ${sec("dx-6","المصروفات حسب الفئة",`<b>${F(A.expV)}</b>`,ex.length?ex.map(x=>brow(E(x[0]),F(x[1]),x[1]/ex[0][1]*100,"#FFB547")).join(""):'<p class="e">مفيش مصروفات.</p>')}${sec("dx-6","التحصيل حسب طريقة الدفع",`<b>${F(A.coll)}</b>`,py.length?py.map(x=>brow(E(x[0]),F(x[1]),x[1]/Math.max(1,py[0][1])*100,"#3DDC9A")).join(""):'<p class="e">مفيش تحصيلات.</p>')}
 ${sec("dx-6","المرتجعات حسب السبب",`<b>${F(A.retV)}</b>`,rs.length?rs.map(x=>brow(E(x[0]),F(x[1]),x[1]/rs[0][1]*100,"#FF7BB5")).join(""):'<p class="e">مفيش مرتجعات ✅</p>')}${sec("dx-6","أكتر أصناف مرتجعة","",RR.length?RR.map(z=>brow(E(z.n)+" ("+N(z.rq)+")",F(z.rv),z.rv/RR[0].rv*100,"#FF7BB5")).join(""):'<p class="e">مفيش.</p>')}
 ${sec("dx-12","مخزون راكد",`<small class="mut">متاح ولم يُبع في الفترة</small>`,dead.length?dead.map(x=>`<div class="dx-r"><div class="dx-th" style="--h:${x.h||200}">${E(x.e||"📦")}</div><div class="dx-i"><h3>${E(x.n)}</h3></div><small>${N(x.s)} قطعة</small><b>${F(x.s*x.p)}</b></div>`).join(""):'<p class="e">كل المخزون بيتحرّك ✅</p>')}</div>`;
 window._rep={A,PL,p}};
const repCsv=()=>{if(!window._rep)return;const R=[["المنتج","الكمية","المبيعات","المرتجع","الصافي","التكلفة","الربح","الهامش٪","ABC"]];window._rep.PL.forEach(z=>R.push([z.n,z.q,r2(z.v),r2(z.rv),r2(z.net),z.hc?r2(z.cg):"",z.hc?r2(z.gp):"",z.hc&&z.net>0?Math.round(z.gp/z.net*100):"",z.abc]));csv("product-report",R)};
const repPrint=()=>{if(!window._rep)return;const{A,p}=window._rep,r=(l,v,b)=>`<tr class="${b?"tot":""}"><td>${l}</td><td>${v}</td></tr>`;
 printDoc("تقرير مالي",`<div class="top"><div><h1>العمدة — تقرير مالي</h1><div class="mut">${fd(p.st)} ← ${fd(p.en)}</div></div></div><h2>قائمة الدخل</h2><table><tbody>${r("إجمالي المبيعات",F(A.rev))}${r("المرتجعات",F(A.retV))}${r("صافي المبيعات",F(A.net),1)}${r("تكلفة البضاعة",hasCost()?F(A.cogs):"—")}${r("مجمل الربح",hasCost()?F(A.gp):"—",1)}${r("المصروفات التشغيلية",F(A.opx))}${r("صافي الربح",hasCost()?F(A.np):"—",1)}</tbody></table><h2>مؤشرات</h2><table><tbody>${r("عدد الطلبات",N(A.cnt))}${r("متوسط الطلب",F(Math.round(A.aov)))}${r("المحصّل فعليًا",F(A.coll))}${r("نسبة المرتجع",N(Math.round(A.rr*10)/10)+"٪")}</tbody></table><h2>أفضل المنتجات</h2><table><thead><tr><th>المنتج</th><th>الكمية</th><th>الصافي</th></tr></thead><tbody>${window._rep.PL.slice(0,15).map(z=>`<tr><td>${E(z.n)}</td><td>${N(z.q)}</td><td>${F(z.net)}</td></tr>`).join("")}</tbody></table>`)};

/* =====================  طلبات التسجيل  ===================== */

/* =====================  جيديا وفوري  ===================== */
const RQF={gedia:{q:"",st:"all"},fawry:{q:"",st:"all"}};
const RQT={gedia:"طلبات جيديا",fawry:"طلبات فوري"};
const reqView=c=>vw([c,"settings"],()=>{const SE=C.settings||{},A=C[c]||[],price=c=="fawry"?(SE.fawryPrice||4900):0,done=A.filter(x=>x.status=="done"),open=A.filter(x=>!x.status||x.status=="new"||x.status=="contacted"),sm=l=>l.reduce((s,x)=>s+(x.price||price),0);
 $("v").innerHTML=pb([c])+`<div class="rbrand"><img src="logos/${c=="fawry"?"fawry-logo.png":"geidea-logo.svg"}" alt=""><span>${c=="fawry"?"تقديم فوري":"تقديم جيديا"}</span></div><div class="dx-row1"><input id="q_${c}" type="search" placeholder="ابحث بالاسم أو الموبايل أو المدينة" value="${E(RQF[c].q)}" oninput="ADM.rqf('${c}','q',this.value)"></div><div class="dx-k8" style="margin-bottom:14px">${kp("🤝","إجمالي الطلبات",N(A.length),"")}${kp("🆕","جديد",N(A.filter(x=>!x.status||x.status=="new").length),"")}${kp("✅","إيراد محقق",F(sm(done)),N(done.length)+" تسليم")}${kp("⏳","إيراد متوقع",F(sm(open)),N(open.length)+" مفتوح")}</div><div id="chp"></div><div id="lst"></div>`;reqLst(c)});
const reqLst=c=>{const A=C[c]||[],f=RQF[c],q=f.q.trim().toLowerCase(),cnt={all:A.length};A.forEach(x=>{const s=x.status||"new";cnt[s]=(cnt[s]||0)+1});
 $("chp").innerHTML=chipsH([["all","الكل",cnt.all]].concat(GS.map(x=>[x[0],x[1],cnt[x[0]]||0])),f.st,c=="gedia"?"gdSt":"fwSt");
 const L=A.filter(x=>(f.st=="all"||(x.status||"new")==f.st)&&(!q||[x.name,x.phone,x.city].join(" ").toLowerCase().indexOf(q)>-1));
 $("lst").innerHTML=L.length?L.map(o=>`<div class="c"><div class="r"><b>${E(o.name)}</b><small>${fdt(+tsd(o))}</small></div><p>${E(o.phone)} · ${E(o.city)}</p><p>${c=="gedia"?(o.plan=="buy"?"تمليك":"تأمين"):"ماكينة فوري"} · ${F(o.price)}</p>${o.note?`<p>ملاحظة العميل: ${E(o.note)}</p>`:""}${o.anote?`<p class="an">📝 ${E(o.anote)}</p>`:""}<div class="oa"><select onchange="ADM.setReq('${c}','${o._id}',this.value)" aria-label="الحالة">${GS.map(x=>`<option value="${x[0]}"${x[0]==(o.status||"new")?" selected":""}>${x[1]}</option>`).join("")}</select><button class="b2" onclick="ADM.reqNote('${c}','${o._id}')">📝 ملاحظة</button><a class="b2" href="${wa(o.phone)}" target="_blank" rel="noopener">واتساب</a><a class="b2" href="${tel(o.phone)}">📞</a></div></div>`).join(""):'<div class="c cemp" style="text-align:center;padding:34px 0;color:#8A8A8A;font-weight:600">لا توجد طلبات</div>'};
V.gedia=()=>reqView("gedia");V.fawry=()=>reqView("fawry");
const rqf=(c,k,v)=>{RQF[c][k]=v;reqLst(c)};
const gdSt=k=>{RQF.gedia.st=k;reqLst("gedia")};const fwSt=k=>{RQF.fawry.st=k;reqLst("fawry")};
/* =====================  رسائل العملاء (بتحول من التطبيق على مجموعة msgs)  ===================== */
const MSG={q:"",st:"all"};
const msgView=()=>vw(["msgs"],()=>{const A=C.msgs||[];$("v").innerHTML=pb(["msgs"])+`<div class="dx-row1"><input id="q_m" type="search" placeholder="ابحث بالاسم أو الموبايل أو نص الرسالة" value="${E(MSG.q)}" oninput="ADM.msf('q',this.value)"></div><div class="dx-k8" style="margin-bottom:14px">${kp("✉️","إجمالي الرسائل",N(A.length),"")}${kp("🆕","جديد",N(A.filter(x=>!x.status||x.status=="new").length),"")}${kp("💬","تم الرد",N(A.filter(x=>x.status=="contacted").length),"")}${kp("✅","اتقفلت",N(A.filter(x=>x.status=="done").length),"")}</div><div id="chp"></div><div id="lst"></div>`;msgLst()});
const msgLst=()=>{const A=C.msgs||[],f=MSG,q=f.q.trim().toLowerCase(),cnt={all:A.length};A.forEach(x=>{const s=x.status||"new";cnt[s]=(cnt[s]||0)+1});
 $("chp").innerHTML=chipsH([["all","الكل",cnt.all]].concat(GS.map(x=>[x[0],x[1],cnt[x[0]]||0])),f.st,"msSt");
 const L=A.filter(x=>(f.st=="all"||(x.status||"new")==f.st)&&(!q||[x.name,x.phone,x.msg].join(" ").toLowerCase().indexOf(q)>-1));
 $("lst").innerHTML=L.length?L.map(o=>`<div class="c"><div class="r"><b>${E(o.name)}</b><small>${fdt(+tsd(o))}</small></div><p>${E(o.phone)}</p><p>${E(o.msg)}</p>${o.anote?`<p class="an">📝 ${E(o.anote)}</p>`:""}<div class="oa"><select onchange="ADM.msgSet('${o._id}',this.value)" aria-label="الحالة">${GS.map(x=>`<option value="${x[0]}"${x[0]==(o.status||"new")?" selected":""}>${x[1]}</option>`).join("")}</select><button class="b2" onclick="ADM.msgNote('${o._id}')">📝 ملاحظة</button><a class="b2" href="${tel(o.phone)}">📞</a></div></div>`).join(""):'<p class="e">مفيش رسائل بالشكل ده</p>'};
V.msgs=()=>msgView();
const msf=(k,v)=>{MSG[k]=v;msgLst()};
const msSt=k=>{MSG.st=k;msgLst()};
const msgSet=(id,v)=>{DB.doc("msgs/"+id).update({status:v}).then(()=>{const o=(C.msgs||[]).find(x=>x._id==id);if(o)o.status=v;alog("customer","الرسائل: "+(o?o.name:"")+" ← "+(GS.find(x=>x[0]==v)||[0,v])[1]);flush();toast("تم التحديث");loadBadges();msgView()}).catch(e=>{fail(e);msgView()})};
const msgNote=(id)=>{const o=(C.msgs||[]).find(x=>x._id==id);if(!o)return;const t=prompt("ملاحظة داخلية:",o.anote||"");if(t===null)return;DB.doc("msgs/"+id).update({anote:t.trim()}).then(()=>{o.anote=t.trim();toast("اتحفظت");msgLst()}).catch(fail)};
const msgCsv=()=>{const R=[["التاريخ","الاسم","الموبايل","الرسالة","الحالة","ملاحظة داخلية"]];(C.msgs||[]).forEach(o=>R.push([new Date(tsd(o)).toLocaleString("ar-EG"),o.name,o.phone,o.msg,(GS.find(x=>x[0]==(o.status||"new"))||[0,""])[1],o.anote||""]));csv("msgs",R)};
const setReq=(c,id,v)=>{DB.doc(c+"/"+id).update({status:v}).then(()=>{const o=(C[c]||[]).find(x=>x._id==id);if(o)o.status=v;alog("customer",RQT[c]+": "+(o?o.name:"")+" ← "+(GS.find(x=>x[0]==v)||[0,v])[1]);flush();toast("تم التحديث");loadBadges();reqView(c)}).catch(e=>{fail(e);reqView(c)})};
const reqNote=(c,id)=>{const o=(C[c]||[]).find(x=>x._id==id);if(!o)return;const t=prompt("ملاحظة داخلية:",o.anote||"");if(t===null)return;DB.doc(c+"/"+id).update({anote:t.trim()}).then(()=>{o.anote=t.trim();toast("اتحفظت");reqLst(c)}).catch(fail)};
const reqCsv=c=>{const R=[["التاريخ","الاسم","الموبايل","المدينة",c=="gedia"?"النوع":"","السعر","الحالة","ملاحظة","ملاحظة داخلية"]];(C[c]||[]).forEach(o=>R.push([new Date(tsd(o)).toLocaleString("ar-EG"),o.name,o.phone,o.city,c=="gedia"?(o.plan=="buy"?"تمليك":"تأمين"):"",o.price,(GS.find(x=>x[0]==(o.status||"new"))||[0,""])[1],o.note||"",o.anote||""]));csv(c,R)};

/* =====================  سجل النشاط  ===================== */
const LG={q:"",k:"all",u:"all",lim:60};
V.logs=()=>vw(["logs"],()=>{const A=C.logs||[],us=[];A.forEach(x=>{if(x.by&&us.indexOf(x.by)<0)us.push(x.by)});
 $("v").innerHTML=pb(["logs"])+`<div class="dx-top"><div><h1>سجل النشاط</h1><small class="mut">كل عملية بتتعمل من لوحة التحكم (آخر ${N(A.length)} عملية)</small></div></div><div class="tbar"><input type="search" placeholder="دوّر في السجل…" value="${E(LG.q)}" oninput="ADM.lgf('q',this.value)"><select onchange="ADM.lgf('u',this.value)" aria-label="المستخدم"><option value="all">كل المستخدمين</option>${us.map(u=>`<option value="${E(u)}"${LG.u==u?" selected":""}>${E(u)}</option>`).join("")}</select></div>${chipsH([["all","الكل"]].concat(Object.keys(LK).map(k=>[k,LK[k][0]+" "+LK[k][1]])),LG.k,"lgK")}<div id="lst"></div>`;lglst()});
const lgf=(k,v)=>{LG[k]=v;LG.lim=60;lglst()};
const lgK=k=>{LG.k=k;LG.lim=60;V.logs()};
const lgmore=()=>{if(LG.lim>=(C.logs||[]).length&&(C.logs||[]).length>=(LIM.logs||100)){more("logs");return}LG.lim+=60;lglst()};
const lglst=()=>{const q=LG.q.trim().toLowerCase(),L=(C.logs||[]).filter(x=>(LG.k=="all"||x.k==LG.k)&&(LG.u=="all"||x.by==LG.u)&&(!q||(x.t||"").toLowerCase().indexOf(q)>-1));
 $("lst").innerHTML=L.length?L.slice(0,LG.lim).map(x=>`<div class="c dx-r" style="padding:10px 14px"><span class="tki">${ICO((LK[x.k]||["•"])[0])}</span><div class="dx-i"><h3 style="white-space:normal">${E(x.t)}</h3><small>${E(x.by||"")} · ${fdt(+tsd(x))}</small></div></div>`).join("")+(L.length>LG.lim?`<button class="b2" style="width:100%" onclick="ADM.lgmore()">عرض المزيد (${N(L.length-LG.lim)})</button>`:""):'<p class="e">مفيش نشاط متسجّل لسه. بيتسجّل تلقائيًا من دلوقتي.</p>'};
const logCsv=()=>{const R=[["الوقت","النوع","العملية","بواسطة"]];(C.logs||[]).forEach(x=>R.push([new Date(tsd(x)).toLocaleString("ar-EG"),(LK[x.k]||["",x.k])[1],x.t,x.by]));csv("activity-log",R)};

/* =====================  الإعدادات  ===================== */
const RULES=`// أضف الأجزاء دي جوه match /databases/{database}/documents في قواعد Firestore (من غير ما تمسح قواعدك الحالية)
match /returns/{id}  { allow read, write: if request.auth != null && exists(/databases/$(database)/documents/admins/$(request.auth.uid)); }
match /expenses/{id} { allow read, write: if request.auth != null && exists(/databases/$(database)/documents/admins/$(request.auth.uid)); }
match /costs/{id}    { allow read, write: if request.auth != null && exists(/databases/$(database)/documents/admins/$(request.auth.uid)); }
match /logs/{id}     { allow read, create: if request.auth != null && exists(/databases/$(database)/documents/admins/$(request.auth.uid)); }
match /stockLog/{id} { allow read, create: if request.auth != null && exists(/databases/$(database)/documents/admins/$(request.auth.uid)); }
// إلغاء وتعديل الطلب من العميل (لازم الطلب يبقى «جديد»)
match /orders/{id} {
  allow read: if request.auth != null && (resource.data.uid == request.auth.uid || exists(/databases/$(database)/documents/admins/$(request.auth.uid)));
  allow create: if request.auth != null;
  allow update: if request.auth != null && resource.data.uid == request.auth.uid && resource.data.status == 'new'
    && request.resource.data.status in ['new','cancelled']
    && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status','items','sub','disc','cds','ship','total','editedAt','editedBy','canceledAt','canceledBy']);
  allow delete: if request.auth != null && exists(/databases/$(database)/documents/admins/$(request.auth.uid));
}`;
V.settings=()=>vw(["settings"],()=>{const x=C.settings||{};
 $("v").innerHTML=pb(["settings"])+``+
`<div class="c" style="padding:12px 14px;margin-bottom:10px"><b style="display:block;font-size:15px;margin-bottom:4px">توليد 200 منتج</b>`+
`<div class="mut" style="font-size:12px;margin-bottom:8px">بضغطة واحدة: 200 منتج بصور حقيقية موزّعين على أقسام المتجر، معلّمين بـ seed200 (يتحذفوا من تاب الذكاء الاصطناعي).</div>`+
`<button class="b" type="button" onclick="ADM.seedOne()">ولّد 200 منتج دلوقتي</button><div id="seed-box"></div></div>`+
`<div class="c" style="padding:12px 14px;margin-bottom:10px"><b style="display:block;font-size:15px;margin-bottom:4px">⭐ إعدادات النقاط</b>`+
`<div class="g">${fi("ppk","كام نقطة على كل ١٠٠٠ ج.م",(x.pts&&x.pts.ppk)?x.pts.ppk:Math.round(1000/((x.pts&&+x.pts.per)||10)),"numeric")}${fi("pv1","النقطة الواحدة بكام جنيه خصم",(x.pts&&x.pts.val)?x.pts.val:1,"decimal")}${fi("pmx","أقصى خصم بالنقاط (٪ من الطلب)",(x.pts&&x.pts.max)?x.pts.max:50,"numeric")}</div>`+
`<div class="mut" style="font-size:12px;margin:6px 0 10px">١) النقاط اللي العميل يكسبها = قيمة الطلب ÷ ١٠٠٠ × الرقم ده.<br>٢) كل نقطة بتتخصم من إجمالي الطلب بالقيمة دي.<br>٣) الخصم بالنقاط ما يعديش النسبة دي من قيمة الطلب (٠ – ١٠٠).</div>`+
`<button class="b" type="button" onclick="ADM.ptsSave()">حفظ إعدادات النقاط</button></div>`+
`<div class="dx-cols">
 ${sec("dx-6","إعدادات الجملة","",`<div class="g">${fi("mo","الحد الأدنى للطلب (ج.م)",x.minOrder||1000,"numeric")}${fi("fs","شحن مجاني من (ج.م)",x.freeShip||5000,"numeric")}${fi("sh","سعر الشحن (ج.م)",x.ship==null?40:x.ship,"numeric")}${fi("wa","رقم التواصل (بكود الدولة 20…)",x.wa||"","tel")}${fi("gl","الهدف الشهري للمبيعات (ج.م)",x.goal||"","numeric")}</div><label for="f_ds">شرائح الخصم (قيمة الطلب:النسبة)</label><input id="f_ds" value="${E((x.disc||[{min:3000,pct:3},{min:7000,pct:5},{min:15000,pct:8}]).map(t=>t.min+":"+t.pct).join(", "))}">`)}
 ${sec("dx-6","جيديا وفوري","",`<div class="g">${fi("gb","جيديا: سعر التمليك (ج.م)",x.gediaBuy||4500,"numeric")}${fi("gd","جيديا: التأمين (ج.م)",x.gediaDep||350,"numeric")}${fi("fp","فوري: سعر الماكينة (ج.م)",x.fawryPrice||4900,"numeric")}</div>`)}
 ${sec("dx-12","إعلان المتجر وإيقاف الطلبات","",`${fi("an","نص الإعلان (يظهر أعلى المتجر، فاضي = بدون إعلان)",x.announce||"")}${fi("ae","تاريخ انتهاء العرض (اختياري — يظهر عد تنازلي مع الإعلان)",x.announceEnd||"","","","date")}<label class="ck" style="margin-top:8px"><input type="checkbox" id="f_pz"${x.paused?" checked":""}> إيقاف استقبال الطلبات مؤقتًا (إجازة / جرد)</label>${fi("pm","رسالة الإيقاف للعملاء",x.pauseMsg||"الطلبات متوقفة مؤقتًا، هنرجع قريب.")}`)}
 </div><button class="b" style="margin:14px 0" onclick="ADM.saveSet()">حفظ الإعدادات</button>
 ${sec("dx-12","تاب التحصيل","",`<label class="ck"><input type="checkbox" id="f_col"${x.collect?" checked":""}> إظهار تاب التحصيل في لوحة التحكم</label><div class="mut" style="font-size:12px;margin-top:6px">مقفول افتراضيًا. لما تشغّله بيظهر تاب التحصيل تحت الطلبات فورًا، ولما تقفله بيختفي فورًا.</div>`)}
 ${sec("","النسخ الاحتياطي والبيانات","",`<p class="mut">نزّل نسخة كاملة من بياناتك (طلبات، عملاء، منتجات، مرتجعات، مصروفات…) بصيغة JSON.</p><button class="b2" onclick="ADM.backup()">💾 نسخة احتياطية JSON</button> <button class="b2" onclick="ADM.expOrders()">📤 كل الطلبات CSV</button>`)}
 ${ME&&ME.role=="owner"?sec("","منطقة الخطر","",`<p class="mut">العمليات دي نهائية ومفيهاش رجوع. نزّل نسخة احتياطية قبل ما تكمّل.</p><div style="padding:12px;margin-bottom:10px;border:1px solid rgba(255,107,129,.45);border-radius:14px"><b>حذف كل الطلبات</b><p class="mut">بيحذف كل الطلبات والمرتجعات (والمديونيات المرتبطة بيها). المنتجات والمخزون والتكاليف والعملاء بيفضلوا زي ما هم.</p><button class="b2 d" onclick="ADM.wipeOrders()">🗑️ حذف كل الطلبات</button></div><div style="padding:12px;border:1px solid rgba(255,107,129,.45);border-radius:14px"><b>حذف كل البيانات بما فيها المنتجات</b><p class="mut">بيحذف المنتجات والتكاليف والطلبات والمرتجعات والمصروفات وطلبات جيديا وفوري. العملاء والإعدادات والمديرين بيفضلوا.</p><button class="b2 d" onclick="ADM.wipeAll()">⚠️ حذف كل البيانات</button></div><div style="padding:12px;margin-top:10px;border:2px solid #E5354B;border-radius:14px;background:#FFF1F3"><b style="color:#B0142E">تصفير التطبيق — حذف كل حاجة</b><p class="mut">بيحذف كل المحلات وكل الطلبات والمرتجعات والمصروفات والمنتجات والتكاليف وطلبات جيديا وفوري والرسايل. اللي بيفضل: حسابك كأدمن وإعدادات المتجر.</p><button class="b2 d" onclick="ADM.wipeApp()">🧨 حذف كل حاجة (تصفير)</button></div>`):""}
 ${sec("","قواعد الأمان للأقسام الجديدة",`<button class="b2" onclick="ADM.copyRules()">📋 نسخ</button>`,`<p class="mut">المرتجعات والمصروفات وسجل النشاط والتكلفة بتحتاج قواعد في Firebase (Firestore ← Rules). لو ظهر لك «permission-denied» أضف الأسطر دي:</p><pre class="rl" dir="ltr">${E(RULES)}</pre>`)}`});
const saveSet=()=>{const ds=gv("ds").split(",").map(t=>{const a=t.split(":");return{min:num(a[0]),pct:num(a[1])}}).filter(t=>t.min>0&&t.pct>0).sort((a,b)=>a.min-b.min);
 const d={minOrder:num(gv("mo"))||1000,freeShip:num(gv("fs"))||5000,ship:num(gv("sh"))>=0?num(gv("sh")):40,wa:gv("wa"),gediaBuy:num(gv("gb"))||4500,gediaDep:num(gv("gd"))||350,fawryPrice:num(gv("fp"))||4900,goal:num(gv("gl"))||0,disc:ds,announce:gv("an"),announceEnd:gv("ae"),paused:$("f_pz").checked,pauseMsg:gv("pm"),collect:!!($("f_col")&&$("f_col").checked)};
 DB.doc("settings/main").set(d,{merge:true}).then(()=>{C.settings=Object.assign(C.settings||{},d);alog("settings","تعديل الإعدادات"+(d.paused?" (إيقاف الطلبات)":""));flush();toast("اتحفظت الإعدادات");navUpd();subnav();draw()}).catch(fail)};
const copyRules=()=>copyTxt(RULES);
const backup=()=>{toast("بيجهّز النسخة…");const cols=["orders","shops","products","costs","returns","expenses","gedia","fawry","settings","admins"];Promise.all(cols.map(ld)).then(()=>{const o={at:new Date().toISOString()};cols.forEach(c=>{o[c]=C[c]});const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(o,(k,v)=>v&&v.toDate?v.toDate().toISOString():v)],{type:"application/json"}));a.download="omda-backup-"+dstr(Date.now())+".json";document.body.appendChild(a);a.click();a.remove();alog("settings","نسخة احتياطية");flush();toast("اتنزّلت النسخة")})};

/* =====================  حذف البيانات (للمالك فقط)  ===================== */
const wipeCol=(n,done)=>{done=done||0;return DB.collection(n).limit(400).get().then(s=>{if(s.empty)return done;const b=DB.batch();s.forEach(d=>b.delete(d.ref));return b.commit().then(()=>s.size<400?done+s.size:wipeCol(n,done+s.size))})};
const wipeRun=(must,soft,what,after)=>{toast("بيتحذف… متقفلش الصفحة");const res={},bad=[];
 const one=(n,m)=>wipeCol(n).then(c=>{res[n]=c}).catch(e=>{res[n]=0;if(m)bad.push(n+" ("+((e&&e.code)||"err")+")")});
 return Promise.all(must.map(n=>one(n,1)).concat(soft.map(n=>one(n,0)))).then(()=>{
  must.concat(soft).forEach(n=>{C[n]=[];delete LT[n]});PMAP={};try{localStorage.removeItem("omda-pc")}catch(e){}
  const tot=must.reduce((s,n)=>s+(res[n]||0),0);
  if(bad.length){toast("بعض الحذف فشل: "+bad.join("، "));return}
  alog("settings",what+" ("+N(tot)+" سجل)");flush();toast("تم: "+what);after&&after()})};
const wipeOk=msg=>{if(!ME||ME.role!="owner"){toast("الحذف للمالك فقط");return false}if(!confirm(msg))return false;if((prompt("اكتب كلمة «حذف» للتأكيد النهائي")||"").trim()!="حذف"){toast("اتلغت العملية");return false}return true};
const wipeOrders=()=>{if(!wipeOk("هتحذف كل الطلبات والمرتجعات نهائيًا (والمديونيات المرتبطة بيها).\n\nالمنتجات والمخزون والتكاليف والعملاء والمصروفات مش هتتأثر.\nالعملية مفيهاش رجوع، فنزّل نسخة احتياطية الأول لو محتاج."))return;
 wipeRun(["orders","returns"],[],"حذف كل الطلبات",()=>{inv("orders","returns","logs");refresh()}).catch(fail)};
const wipeAll=()=>{if(!wipeOk("هتحذف كل البيانات نهائيًا بما فيها المنتجات:\nالمنتجات والتكاليف والطلبات والمرتجعات والمصروفات وطلبات جيديا وفوري (وسجل النشاط وحركة المخزون لو القواعد بتسمح).\n\nالعملاء المسجلين والإعدادات والمديرين هيفضلوا.\nالعملية مفيهاش رجوع، فنزّل نسخة احتياطية الأول."))return;
 wipeRun(["orders","returns","expenses","products","costs","gedia","fawry"],["stockLog","logs"],"حذف كل البيانات بما فيها المنتجات",()=>{setTimeout(()=>location.reload(),1200)}).catch(fail)};
/* نداء سيرفر الحذف النهائي (بيمسح Firestore + حسابات Firebase Auth) */
const apiDelete=body=>{let ps=[];try{ps=[firebase.auth().currentUser.getIdToken()]}catch(e){ps=[Promise.resolve("")]}
 return Promise.all(ps).then(a=>{const t=a[0]||"";if(!t)return{ok:false,status:401,error:"مفيش جلسة"};
  return fetch("/api/admin-delete",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify(body)}).then(r=>r.json().then(d=>Object.assign({ok:r.ok,status:r.status},d)).catch(()=>({ok:false,status:r.status})))})};
const apiMsg=d=>!d? "مفيش رد من السيرفر" : d.status==501 ? "سيرفر الحذف مش متظبط (مفتاح Firebase في إعدادات Vercel)" : d.status==403 ? "الحساب اللي داخل مش أدمن — الحذف للأدمن بس" : d.status==401 ? "جلسة الدخول مش صالحة، اعمل دخول تاني" : (d.error||("فشل "+d.status));
/* حذف محل واحد: بياناته وطلباته ورسايله وطلبات جيديا وفوري والمرتجعات بتاعته */
const shopWipeCol=(n,uid)=>{const step=d=>{d=d||0;return DB.collection(n).where("uid","==",uid).limit(400).get().then(s=>{if(s.empty)return d;const b=DB.batch();s.forEach(x=>b.delete(x.ref));return b.commit().then(()=>s.size<400?d+s.size:step(d+s.size))})};return step(0)};
const delShop=uid=>{const sh=(C.shops||[]).find(x=>x._id==uid)||{};const nm=sh.name||uid;
 if(!wipeOk("هتحذف المحل «"+nm+"» نهائيًا:\n• بيانات المحل وطلباته ورسايله وطلبات جيديا وفوري والمرتجعات\n• حساب الدخول بتاعه من Firebase Auth\n\nمفيش رجوع."))return;
 toast("بيتحذف المحل… متقفلش الصفحة");
 apiDelete({mode:"shop",uid:uid}).then(d=>{
  if(d.ok){C.shops=(C.shops||[]).filter(x=>x._id!=uid);["orders","gedia","fawry","msgs","returns"].forEach(n=>{if(C[n])C[n]=C[n].filter(x=>x.uid!=uid)});alog("settings","حذف محل (سيرفر): "+nm);flush();refresh();toast("اتحذف المحل وحساباته — "+N(d.auth&&d.auth.deleted||0)+" حساب Auth");return}
  if(d.status==403||d.status==401){toast(apiMsg(d));return}
  if(d.status!=501){toast(apiMsg(d)+" — هحاول أمسح بيانات المتجر بس");}
  shopWipeLocal(uid,nm)}).catch(()=>shopWipeLocal(uid,nm))};
const shopWipeLocal=(uid,nm)=>{
 toast("بيتحذف المحل… متقفلش الصفحة");
 Promise.all(["orders","gedia","fawry","msgs","returns"].map(n=>shopWipeCol(n,uid).catch(()=>0)))
  .then(rs=>{const b=DB.batch();b.delete(DB.doc("shops/"+uid));b.delete(DB.doc("admins/"+uid));return b.commit().then(()=>rs)})
  .then(rs=>{const tot=rs.reduce((a,x)=>a+x,0);
   C.shops=(C.shops||[]).filter(x=>x._id!=uid);
   ["orders","gedia","fawry","msgs","returns"].forEach(n=>{if(C[n])C[n]=C[n].filter(x=>x.uid!=uid)});
   alog("settings","حذف محل: "+nm+" ("+N(tot)+" سجل)");flush();refresh();
   toast("اتحذف المحل ("+N(tot)+" سجل) — فاضل تمسح حساب الدخول من Firebase Console")})
  .catch(fail)};
/* تصفير التطبيق: كل المحلات وكل البيانات، ويفضل الأدمن والإعدادات */
const wipeApp=()=>{if(!wipeOk("تصفير التطبيق — هيتحذف كل حاجة نهائيًا:\n• كل المحلات وحسابات الدخول بتاعتها\n• كل الطلبات والمرتجعات والمصروفات\n• المنتجات والتكاليف\n• طلبات جيديا وفوري والرسايل\n\nاللي هيفضل: حسابك كأدمن وإعدادات المتجر. مفيش رجوع."))return;
 toast("بيتصفّر… متقفلش الصفحة");
 apiDelete({mode:"all",confirm:"حذف"}).then(d=>{
  if(d.ok){alog("settings","تصفير التطبيق (سيرفر)");flush();toast("اتصفّر — "+N(d.auth&&d.auth.deleted||0)+" حساب Auth اتمسح");setTimeout(()=>location.reload(),1200);return}
  if(d.status==403||d.status==401){toast(apiMsg(d));return}
  if(d.status!=501){toast(apiMsg(d)+" — هكمل من المتصفح");}
  wipeLocal()}).catch(()=>wipeLocal())};
const wipeLocal=()=>{
 wipeRun(["orders","returns","expenses","products","costs","gedia","fawry","msgs","shops"],["stockLog","logs"],"تصفير التطبيق",()=>{setTimeout(()=>location.reload(),1200)}).catch(fail)};

/* =====================  المديرين وحسابي  ===================== */
V.admins=()=>vw(["admins"],()=>{const l=C.admins||[];
 $("v").innerHTML=pb(["admins"])+`<div class="c"><b>إضافة مدير فرعي</b><div class="g">${fi("an","الاسم","")}${fi("ap","رقم الموبايل","","tel")}</div>${fi("aw","كلمة السر (٤ أحرف على الأقل)","","","","password")}<p class="mut" style="margin:8px 0 4px">الصلاحيات:</p>${PERMS.map(t=>`<label class="ck"><input type="checkbox" id="pm_${t[0]}">${t[2]} ${t[1]}</label>`).join("")}<br><button class="b" onclick="ADM.addA()" style="margin-top:8px">إضافة</button></div>
 ${l.map(a=>`<div class="c"><div class="r"><b>${E(a.name)}</b><small>${E(a.phone)} · ${a.role=="owner"?"المالك":"فرعي"}</small></div>${a.role=="owner"?"":PERMS.map(t=>`<label class="ck"><input type="checkbox" ${(a.perms||{})[t[0]]?"checked":""} onchange="ADM.setP('${a._id}','${t[0]}',this.checked)">${t[2]} ${t[1]}</label>`).join("")+`<br><button class="b2 d" onclick="ADM.delA('${a._id}')">إزالة الصلاحية</button>`}</div>`).join("")}`});
const setP=(id,k,v)=>DB.doc("admins/"+id).update("perms."+k,v).then(()=>{alog("admin","صلاحية "+k+" → "+(v?"مفعّلة":"موقوفة"));flush();toast("تم")}).catch(fail);
const delA=id=>{if(confirm("إزالة المدير؟ (حسابه هيفضل موجود كمحل عادي في Authentication)"))DB.doc("admins/"+id).delete().then(()=>{alog("admin","إزالة مدير");flush();inv("admins");refresh()}).catch(fail)};
const addA=()=>{const n=gv("an"),p=$("f_ap").value,w=$("f_aw").value;if(!n||!/^01[0125]\d{8}$/.test(nz(p))||w.length<4){toast("راجع البيانات: الموبايل ١١ رقم وكلمة السر ٤ أحرف على الأقل");return}const pm={};PERMS.forEach(t=>{pm[t[0]]=$("pm_"+t[0]).checked});
 const s=firebase.apps.filter(a=>a.name=="sec")[0]||firebase.initializeApp(FB,"sec");
 s.auth().createUserWithEmailAndPassword(em(p),pwf(w)).then(r=>{const uid=r.user.uid;return s.auth().signOut().then(()=>DB.doc("admins/"+uid).set({name:n,phone:nz(p),role:"sub",perms:pm}))}).then(()=>{alog("admin","إضافة مدير: "+n);flush();toast("اتضاف المدير");inv("admins");refresh()}).catch(e=>toast(e.code=="auth/email-already-in-use"?"الرقم مسجّل قبل كده":e.code))};
V.me=()=>{$("v").innerHTML=`<div class="c"><b>تغيير كلمة السر</b>${fi("cw","كلمة السر الحالية","","","","password")}${fi("nw","كلمة السر الجديدة","","","","password")}<button class="b" onclick="ADM.chPw()">تغيير</button></div><div class="c"><b>تغيير رقم الدخول</b>${fi("cw2","كلمة السر الحالية","","","","password")}${fi("np","الرقم الجديد","","","","tel")}<button class="b" onclick="ADM.chPh()">تغيير</button></div>`};
const reauth=w=>{const u=AU.currentUser;return u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email,pwf(w))).then(()=>u)};
const chPw=()=>{if($("f_nw").value.length<4){toast("كلمة السر لازم ٤ أحرف على الأقل");return}reauth($("f_cw").value).then(u=>u.updatePassword(pwf($("f_nw").value))).then(()=>{toast("اتغيّرت كلمة السر");V.me()}).catch(()=>toast("كلمة السر الحالية غلط"))};
const chPh=()=>{const np=$("f_np").value;if(!/^01[0125]\d{8}$/.test(nz(np))){toast("الرقم لازم يكون ١١ رقم");return}reauth($("f_cw2").value).then(u=>u.updateEmail(em(np)).then(()=>DB.doc("admins/"+u.uid).update({phone:nz(np)}))).then(()=>toast("اتغيّر الرقم")).catch(e=>toast(e.code=="auth/operation-not-allowed"?"غيّر الرقم من Firebase Console":"كلمة السر الحالية غلط"))};

/* =====================  الربط مع المتجر  ===================== */
/* =====================  الكوبونات  ===================== */
const cpnArr=()=>((C.settings&&C.settings.coupons)||[]);
let CPQ="";
const cpF=v=>{CPQ=String(v||"").trim().toLowerCase();V.coupons()};
const cpnTxt=c=>c.type=="pct"?(N(c.val)+"٪ خصم"):(c.type=="fixed"?(F(c.val)+" خصم"):"شحن مجاني");
const cpnSt=c=>c.active===false?'<b style="color:#9A9A9A">موقوف</b>':(c.exp&&Date.now()>new Date(String(c.exp).length==10?c.exp+"T23:59:59":c.exp).getTime()?'<b style="color:#E5354B">منتهي</b>':'<b style="color:#12A36B">شغال</b>');
const cpnUsed=c=>((C.orders||[]).filter(o=>String(o.cpn||"").toUpperCase()==String(c||"").toUpperCase()&&o.status!="cancelled").length);
V.coupons=()=>vw(["settings","orders"],()=>{const L=cpnArr();
 const live=L.filter(x=>x.active!==false&&!(x.exp&&Date.now()>new Date(String(x.exp).length==10?x.exp+"T23:59:59":x.exp).getTime())).length;
 $("v").innerHTML=pb(["settings"])+`<div class="dx-row1"><input id="q_cp" type="search" placeholder="ابحث عن كوبون" oninput="ADM.cpF(this.value)"><button class="b" onclick="ADM.cpnNew()">+ كوبون جديد</button></div>
 <div class="dx-k8" style="margin-bottom:14px">${kp("🎟️","إجمالي الكوبونات",N(L.length),"")}${kp("✅","شغالة",N(live),"")}${kp("⏳","منتهية",N(L.length-live),"")}${kp("🚚","شحن مجاني",N(L.filter(x=>x.type=="ship").length),"")}</div>
 <div id="lst">${L.length?L.filter(c=>!CPQ||String(c.code||"").toLowerCase().indexOf(CPQ)>-1).map(c=>`<div class="c"><div class="r"><div><b dir="ltr">${E(c.code)}</b> <small>${cpnTxt(c)}</small></div><div>${cpnSt(c)}</div></div><p>${c.exp?"ينتهي "+fd(new Date(String(c.exp).length==10?c.exp+"T23:59:59":c.exp).getTime()):"من غير تاريخ انتهاء"}${c.min?" · أقل طلب "+F(c.min):""}${c.max?" · أقصى خصم "+F(c.max):""}${c.first?" · أول طلب بس":""}${c.once?" · مرة لكل عميل":""}${cpnUsed(c.code)?" · استُخدم "+N(cpnUsed(c.code))+" مرة":" · لسه ما اتستخدمش"}</p><div class="oa"><button class="b2" onclick="ADM.cpnEdit('${E(c.code)}')">تعديل</button><button class="b2" onclick="ADM.cpnTog('${E(c.code)}')">${c.active===false?"تشغيل":"إيقاف"}</button><button class="b2 d" onclick="ADM.cpnDel('${E(c.code)}')">حذف</button></div></div>`).join(""):'<p class="e">مفيش كوبونات لسه — اعمل أول كوبون 🎟️</p>'}</div>`});
const cpnM=c=>{c=c||{type:"pct",active:true};
 const chip=(k,l)=>`<button type="button" class="b2${(c.type||"pct")==k?" on":""}" data-cpt="${k}" onclick="ADM.cpnT('${k}')">${l}</button>`;
 mdl(c.code?"تعديل كوبون":"كوبون جديد",`<div><label for="f_cp">كود الكوبون</label><div style="display:flex;gap:8px"><input id="f_cp" style="flex:1;min-width:0" autocomplete="off" placeholder="WELCOME10" value="${E(c.code||"")}"><button type="button" class="b2" style="flex:none" onclick="ADM.cpnGen()">🎲 توليد</button></div></div>
 <div style="margin:14px 0 8px"><label>نوع الخصم</label><div class="dx-chips" style="margin:8px 0 0">${chip("pct","نسبة مئوية")}${chip("fixed","مبلغ ثابت")}${chip("ship","شحن مجاني")}</div><input type="hidden" id="f_cpt" value="${c.type||"pct"}"></div>
 <div class="g">${fi("cpv","نسبة الخصم (٪) أو المبلغ (ج.م)",c.val,"decimal")}${fi("cpm","أقصى خصم (ج.م)",c.max,"decimal")}${fi("cpmn","أقل قيمة للطلب (ج.م)",c.min,"decimal")}${fi("cpe","تاريخ الانتهاء",c.exp,"","","date")}</div>
 <label class="ck"><input type="checkbox" id="f_cp1"${c.first?" checked":""}> لأول طلب بس</label>
 <label class="ck"><input type="checkbox" id="f_cp2"${c.once?" checked":""}> مرة واحدة لكل عميل</label>
 <label class="ck"><input type="checkbox" id="f_cp3"${c.active!==false?" checked":""}> الكوبون شغال</label>`,
 `<button class="b2" onclick="ADM.cm()">إلغاء</button><button class="b" onclick="ADM.cpnSave('${E(c.code||"")}')">حفظ الكوبون</button>`,1)};
const cpnT=k=>{const h=$("f_cpt");if(h)h.value=k;const box=$("mdl");if(!box)return;[].forEach.call(box.querySelectorAll("[data-cpt]"),b=>{b.classList.toggle("on",b.getAttribute("data-cpt")==k)})};
const cpnGen=()=>{const A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";let s="OMDA";for(let i=0;i<4;i++)s+=A[Math.floor(Math.random()*A.length)];const e=$("f_cp");if(e)e.value=s};
const cpnSave=orig=>{const g=id=>{const e=$(id);return e?String(e.value||"").trim():""};
 const code=g("f_cp").toUpperCase();if(!code){toast("اكتب كود الكوبون");return}
 const type=g("f_cpt")||"pct",num=id=>{const v=g(id).replace(/[^\d.]/g,"");return v?+v:0},val=num("f_cpv");
 if(type!="ship"&&!(val>0)){toast("حدد قيمة الخصم");return}
 const rec={code:code,type:type,val:val,max:num("f_cpm"),min:num("f_cpmn"),exp:g("f_cpe"),first:!!($("f_cp1")&&$("f_cp1").checked),once:!!($("f_cp2")&&$("f_cp2").checked),active:!!($("f_cp3")&&$("f_cp3").checked),at:Date.now()};
 const o=String(orig||"").toUpperCase();
 let L=cpnArr().filter(x=>String(x.code||"").toUpperCase()!=o&&String(x.code||"").toUpperCase()!=code);
 L=[rec].concat(L);
 DB.doc("settings/main").set({coupons:L},{merge:true}).then(()=>{C.settings=Object.assign(C.settings||{},{coupons:L});alog("coupon","كوبون: "+code);flush();bumpPV();closeM();toast("تم حفظ الكوبون 🎟️");refresh()}).catch(fail)};
const cpnTog=code=>{const L=cpnArr().map(x=>String(x.code).toUpperCase()==String(code).toUpperCase()?Object.assign({},x,{active:x.active===false}):x);
 DB.doc("settings/main").set({coupons:L},{merge:true}).then(()=>{C.settings=Object.assign(C.settings||{},{coupons:L});bumpPV();toast("تم");refresh()}).catch(fail)};
const cpnDel=code=>{if(!confirm("حذف الكوبون "+code+"؟"))return;const L=cpnArr().filter(x=>String(x.code).toUpperCase()!=String(code).toUpperCase());
 DB.doc("settings/main").set({coupons:L},{merge:true}).then(()=>{C.settings=Object.assign(C.settings||{},{coupons:L});alog("coupon","حذف كوبون: "+code);flush();bumpPV();toast("اتحذف");refresh()}).catch(fail)};

window.ADM={ptsSave,dashRep,ordCancel,tab:()=>TAB,more,open:m=>{ME=m;try{if(window.firebase&&firebase.auth&&!ADMW){ADMW=1;firebase.auth().onAuthStateChanged(function(){try{warnUpd();authGate()}catch(e){}})} }catch(e){}const f=TABS.filter(t=>can(t[0]))[0];TAB=f?f[0]:"me";PQ=[];try{localStorage.removeItem("omda-adm-simple")}catch(e){}window.__admM=document.documentElement.getAttribute("data-m")||"light";document.documentElement.setAttribute("data-m","light");$("adm").hidden=false;draw()},close:()=>{dashUnlive();$("adm").hidden=true;document.documentElement.setAttribute("data-m",window.__admM||"light");closeM()},seedIfEmpty,cm:closeM,cpnNew:()=>cpnM(),pfcat,cpLink,dupP,pTools,cpnEdit:c=>cpnM(cpnArr().filter(x=>String(x.code).toUpperCase()==String(c).toUpperCase())[0]),cpnT,cpnGen,cpnSave,cpnTog,cpnDel,
 go,gs,gOrd,gCust,gProd,dPer,ordOpen,ordClose,ordRet,newOrder,newRet,expOrders,
 oq,of:of_,ost,omore,setO,payM,savePay,delPay,invoice,onote,edAdd,edQ,edP,edDel,saveOrder,cuCh,
 rq,rf,rst,rmore,setR,printRet,expRet,retOrd,retAll,rsnCh,saveRet,
 skFor,skIn,skKey,skWhy,skSave,skUndo,skSt,skFilt,skLog,skPrint,skReorder,expInv,csvLog,
 invP,invClose,ivq,ivmore,invAll,newInv,expInvs,topP,expTop,catM,catPut,catMove,catDel,catDelOk,subM,subAdd,subDel,scRef,scCh,moreNav,prodM,saveProd,upImg,upImg2,imgXR,imgXDel,togP,delP,seed,applyDescs,addDemo,delDemo,wipeOrders,wipeAll,autoBest,pf,pst,pmore,expProd,
 cf,collectM,saveCollect,expDebt,printDebt,
 cuf,cuSt:cust_st,cumore,custM,saveCN,stmt,expCust,setS,
 expM,saveExp,delExp,xf,xmore,expCsv,
 rPer,rRng,repCsv,repPrint,
 rqf,gdSt,fwSt,setReq,reqNote,reqCsv,msf,msSt,msgSet,msgNote,msgCsv,
 lgf,lgK,lgmore,logCsv,
 saveSet,copyRules,backup,delShop,wipeApp,setP,delA,addA,chPw,chPh};
/* ============================================================
   مساعد الأدمن — بيتحقن جوه نفس الـ IIFE بتاع لوحة الإدارة
   بيستخدم: DB, C, ME, TS, need, inv, refresh, toast, fail, tsd, stn, sid, vw, $
   ============================================================ */
(function(){
const ASST_ENDPOINT = "/api/admin-assistant";
const asstTok = () => Promise.resolve(window.omdaIdToken ? window.omdaIdToken() : (window.AU && AU.currentUser ? AU.currentUser.getIdToken() : "")).catch(() => "");
const AS = { msgs: [], busy: false, pending: null };
/* معرّف المحادثة: التأكيد لازم يجي من نفس المحادثة اللي اتعمل فيها الاقتراح */
const asstNewCid = () => "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
let AS_CID = asstNewCid();
const asstPost = payload => asstTok().then(t => fetch(ASST_ENDPOINT, {
  method: "POST",
  headers: t ? { "Content-Type": "application/json", Authorization: "Bearer " + t } : { "Content-Type": "application/json" },
  body: JSON.stringify(payload)
}).then(r => r.json().then(j => ({ ok: r.ok, status: r.status, j: j }))));
let AS_CAT = null, AS_CAT_LOADING = false;
const asstCatLoad = () => {
  if (AS_CAT || AS_CAT_LOADING) return;
  AS_CAT_LOADING = true;
  fetch("/catalog.json").then(r => r.json()).then(d => {
    const L = (d && d.products) || [];
    AS_CAT = { source: "catalog.json", note: "قايمة المتجر الثابتة، مش سجلات قاعدة بيانات ومفيش مخزون حي", at: (d && d.at) || null, count: L.length,
      items: L.map(p => ({ id: p.id, n: p.n, p: p.p, o: p.o || 0, c: p.c, a: p.active !== false })) };
    try { asstPaint() } catch (e) {}
  }).catch(() => {});
};

/* التبويب بيتضاف لقايمة التبويبات (للمالك بس — can() بترجّع false للفرعي) */
/* في الوضع المبسّط القايمة الرئيسية بتظهر من MAINT — بنحط الذكاء الاصطناعي أولها */
try { if (typeof MAINT !== "undefined" && MAINT.indexOf("assistant") < 0) MAINT.unshift("assistant"); } catch (e) {}

const QS = [
  ["today","طلبات النهاردة"],
  ["money","مبيعات النهاردة"],
  ["top","أكتر منتج مبيع"],
  ["low","مخزون قليل"],
  ["msgs","رسائل جديدة"],
  ["addp","أضيف منتج"],
  ["newp","أراجع منتج"]
];

const asstEsc = s => E(String(s == null ? "" : s));
const asstToast = m => { try { if (typeof toast === "function") toast(m); } catch (e) {} };

/* ---------- سياق البيانات اللي بيتبعت للمساعد ---------- */
const asstCtx = () => {
  const P = C.products || [], O = C.orders || [], R = C.returns || [], EX = C.expenses || [], SE = C.settings || {};
  const now = Date.now(), d30 = now - 30 * 864e5, d60 = now - 60 * 864e5;
  const when = o => +tsd(o) || 0;
  const sum = (a, f) => a.reduce((t, x) => t + (f ? f(x) : 0), 0);
  const live = O.filter(o => o.status !== "cancelled");
  const o30 = live.filter(o => when(o) >= d30), oPrev = live.filter(o => when(o) >= d60 && when(o) < d30);
  const rev30 = sum(o30, o => o.total || 0), revPrev = sum(oPrev, o => o.total || 0);
  const byStatus = {}; O.forEach(o => { const k = stn(o.status); byStatus[k] = (byStatus[k] || 0) + 1; });
  const sold = {}; live.forEach(o => (o.items || []).forEach(i => { sold[i.id] = (sold[i.id] || 0) + (i.q || 0); }));
  const soldTop = Object.keys(sold).map(id => ({ id: +id, q: sold[id] })).sort((a, b) => b.q - a.q).slice(0, 8)
    .map(x => ({ name: (pById(x.id) || {}).n || ("#" + x.id), qty: x.q, price: (pById(x.id) || {}).p || null }));
  const never = P.filter(p => !sold[p.id]);
  const tracked = P.filter(p => typeof p.s === "number");
  const prices = P.map(p => p.p).filter(x => typeof x === "number");
  const costs = P.filter(p => costOf(p.id) != null);
  const margin = costs.length ? Math.round(costs.reduce((t, p) => t + (p.p - costOf(p.id)) / (p.p || 1), 0) / costs.length * 1000) / 10 : null;
  const CL = (typeof custList === "function") ? custList() : [];
  const topC = CL.slice().sort((a, b) => b.v - a.v).slice(0, 5).map(u => ({ name: u.x.name || "", orders: u.n, spend: Math.round(u.v), due: Math.round(u.due) }));
  const debt = CL.filter(u => u.due > 0.5);
  const debtors = debt.slice().sort((a, b) => b.due - a.due).slice(0, 10).map(u => ({ name: u.x.name || "", due: Math.round(u.due), phone: u.x.phone || "" }));
  const retV = sum(R, r => r.total || 0);
  const ex30 = EX.filter(x => (x.d || 0) >= d30), exCat = {};
  ex30.forEach(x => { const k = x.cat || "أخرى"; exCat[k] = (exCat[k] || 0) + (x.amt || 0); });
  const st = k => { const w = prange(k), a = calc(w.st, w.en); return { rev: Math.round(a.rev), exp: Math.round(a.exp), net: Math.round(a.net), orders: (C.orders || []).filter(o => when(o) >= w.st && when(o) <= w.en && o.status !== "cancelled").length }; };
  const req = c => { const A = C[c] || [], price = c === "fawry" ? (SE.fawryPrice || 4900) : 0, done = A.filter(x => x.status === "done"); return { total: A.length, done: done.length, open: A.filter(x => !x.status || x.status === "new" || x.status === "contacted").length, revenue: sum(done, x => x.price || price) }; };
  return {
    snapshot: true,
    catalog: AS_CAT || { source: "catalog.json", count: 0, note: "القايمة لسه مش محمّلة" },
    meta: { store: "العمدة — إكسسوارات موبايل بالجملة، مرسى مطروح", today: dstr(now), last30: dstr(d30) },
    money: { ship: SE.ship == null ? 40 : SE.ship, freeShip: SE.freeShip || 5000, minOrder: SE.minOrder || 1000, gediaDep: SE.gediaDep || 350, gediaBuy: SE.gediaBuy || 4500, fawryPrice: SE.fawryPrice || 4900, monthlyGoal: SE.goal || 0, paused: !!SE.paused },
    orders: { total: O.length, byStatus: byStatus, last30: { count: o30.length, revenue: Math.round(rev30), avg: o30.length ? Math.round(rev30 / o30.length) : 0 }, prev30: { count: oPrev.length, revenue: Math.round(revPrev) }, growthPct: revPrev ? Math.round((rev30 - revPrev) / revPrev * 1000) / 10 : null },
    products: { count: P.length, active: P.filter(p => p.active !== false).length, hidden: P.filter(p => p.active === false).length, stockTracked: tracked.length, outOfStock: tracked.filter(p => p.s <= 0).length, lowStock: tracked.filter(p => p.s > 0 && p.s <= (p.lw || (p.m || 1) * 2)).length, priceMin: prices.length ? Math.min(...prices) : null, priceMax: prices.length ? Math.max(...prices) : null, avgMarginPct: margin, neverSold: never.length, neverSoldNames: never.slice(0, 8).map(p => p.n), topSold: soldTop },
    customers: { count: CL.length, withDebt: debt.length, debtTotal: Math.round(sum(debt, u => u.due)), top: topC, debtors: debtors },
    returns: { count: R.length, value: Math.round(retV), ratePct: rev30 ? Math.round(retV / rev30 * 1000) / 10 : null },
    expenses: { count: EX.length, last30: Math.round(sum(ex30, x => x.amt || 0)), topCats: Object.keys(exCat).map(k => ({ cat: k, amt: Math.round(exCat[k]) })).sort((a, b) => b.amt - a.amt).slice(0, 5) },
    costs: { withCost: costs.length, missingCost: P.length - costs.length, coveragePct: P.length ? Math.round(costs.length / P.length * 1000) / 10 : null },
    gedia: req("gedia"), fawry: req("fawry"),
    reports: { today: st("d"), thisMonth: st("m"), lastMonth: st("pm"), last7: st("w") },
    ids: P.slice(0, 120).map(p => ({ id: p.id, name: p.n })),
    custIds: CL.slice(0, 60).map(u => ({ id: u.id, name: u.x.name || "", phone: u.x.phone || "" }))
  };
};

const asstHist = () => AS.msgs.filter(m => !m.typing).slice(-10).map(m => ({ role: m.role === "user" ? "user" : "assistant", content: m.text }));

/* ---------- تحويل الحقول الطبيعية لحقول التطبيق ---------- */
const PMAPF = { name: "n", price: "p", oldPrice: "o", category: "c", description: "d", desc: "d", stock: "s", moq: "m", emoji: "e" };
const asstDoc = (coll, data) => {
  const out = {};
  Object.keys(data || {}).forEach(k => { out[coll === "products" ? (PMAPF[k] || k) : k] = data[k]; });
  if (coll === "products") {
    if (out.p != null) out.p = num(out.p);
    if (out.o != null) out.o = num(out.o);
    if (out.s != null) out.s = num(out.s);
    if (out.m != null) out.m = num(out.m) || 1;
    if (out.c && !((window.CN || {})[out.c])) out.c = "misc";
  }
  return out;
};

const asstNextId = () => { let n = 1; (C.products || []).forEach(p => { const v = +p.id; if (v >= n) n = v + 1; }); return n; };

/* ---------- تنفيذ عملية ---------- */
const asstRun = a => {
  if (a.op === "add") {
    const d = asstDoc(a.collection, a.data);
    if (a.collection === "products") {
      d.id = asstNextId(); d.active = true; d.e = d.e || "📦"; d.h = d.h || 200;
      return DB.collection("products").add(d);
    }
    d.createdAt = TS(); d.by = ME ? ME.name : "";
    return DB.collection(a.collection).add(d);
  }
  if (a.op === "update") return DB.doc(a.collection + "/" + a.id).update(asstDoc(a.collection, a.data));
  if (a.op === "delete") return DB.doc(a.collection + "/" + a.id).delete();
  if (a.op === "deleteMany") { const b = DB.batch(); (a.ids || []).forEach(id => b.delete(DB.doc(a.collection + "/" + id))); return b.commit(); }
  if (a.op === "deleteAll") {
    if (!ME || ME.role != "owner") return Promise.reject(new Error("الحذف الجماعي للمالك فقط"));
    const w = (prompt("اكتب «حذف كل المنتجات» للتأكيد النهائي") || "").trim();
    if (w != "حذف كل المنتجات") return Promise.reject(new Error("اتلغى"));
    return wipeCol(a.collection);
  }
  return Promise.reject(new Error("عملية غير معروفة"));
};

const asstApply = (mi, ai) => {
  const m = AS.msgs[mi]; if (!m || !m.actions || !m.actions[ai]) return;
  const a = m.actions[ai];
  if (a.done) return;
  if (a.op === "delete" || a.op === "deleteMany" || a.op === "deleteAll") {
    if (!confirm("هتنفذ حذف على " + a.collection + ". متأكد؟")) return;
  }
  a.busy = true; asstPaint();
  asstRun(a).then(() => {
    a.done = true; a.busy = false;
    inv(a.collection, "logs"); alog("admin", "مساعد: " + a.op + " على " + a.collection); flush();
    asstToast("اتنفذت"); asstPaint();
  }).catch(e => {
    a.busy = false; asstToast(e && e.message == "اتلغى" ? "اتلغى" : ((e && (e.code || e.message)) || "فشلت العملية")); asstPaint();
  });
};

const asstSkip = (mi, ai) => { const m = AS.msgs[mi]; if (m && m.actions && m.actions[ai]) { m.actions[ai].skipped = true; asstPaint(); } };

/* ---------- الرسم ---------- */
const FLBL = { name: "الاسم", price: "السعر", oldPrice: "السعر القديم", category: "القسم", description: "الوصف", desc: "الوصف", stock: "المخزون", moq: "أقل كمية", emoji: "الأيقونة", n: "الاسم", p: "السعر", o: "السعر القديم", c: "القسم", s: "المخزون", m: "أقل كمية", d: "الوصف", e: "الأيقونة", total: "الإجمالي", status: "الحالة" };
const asstActCard = (a, mi, ai) => {
  const coll = { products: "منتج", orders: "طلب", msgs: "رسالة", fawry: "فوري", gedia: "جيديا", returns: "مرتجع", expenses: "مصروف" }[a.collection] || a.collection;
  const lbl = { add: "إضافة", update: "تعديل", delete: "حذف", deleteMany: "حذف مجموعة", deleteAll: "حذف الكل" }[a.op] || a.op;
  const rec = a.id ? (C[a.collection] || []).find(x => x._id == a.id) : null;
  const recName = rec ? (rec.n || rec.name || (rec.shop && rec.shop.n) || (rec.total != null ? F(rec.total) : a.id)) : "";
  const kv = o => Object.keys(o || {}).map(k => (FLBL[k] || k) + ": " + o[k]).join(" · ");
  let body = "";
  if (a.op === "add") body = asstEsc(kv(a.data));
  else if (a.op === "update") body = asstEsc((recName ? recName + " — " : "") + kv(a.data));
  else if (a.op === "deleteMany") body = asstEsc((a.ids || []).length + " عنصر");
  else if (a.op === "deleteAll") body = "كل اللي في " + coll;
  else body = asstEsc(recName || a.id);
  const state = a.done ? '<b class="bd ok">اتنفذت</b>' : a.skipped ? '<b class="bd">اتلغت</b>' : a.busy ? '<b class="bd warn">بتنفذ…</b>' :
    '<span style="display:flex;gap:6px"><button class="b" onclick="ADM.asstApply(' + mi + ',' + ai + ')">تنفيذ</button><button class="b2" onclick="ADM.asstSkip(' + mi + ',' + ai + ')">إلغاء</button></span>';
  return '<div class="c" style="margin:8px 0;border-color:var(--ac)"><div class="r"><b>' + lbl + " " + coll + "</b>" + state + '</div><small class="mut">' + body + "</small></div>";
};

const asstTable = (json) => {
  let t = null; try { t = JSON.parse(json); } catch (e) { return ""; }
  const cols = Array.isArray(t && t.cols) ? t.cols : [], rows = Array.isArray(t && t.rows) ? t.rows : [];
  if (!cols.length || !rows.length) return "";
  const cell = v => asstEsc(v == null ? "" : (typeof v === "number" ? N(v) : String(v)));
  return '<div class="ast-tw"><table class="ast-t"><thead><tr>' + cols.map(c => '<th>' + asstEsc(c) + '</th>').join("") +
    '</tr></thead><tbody>' + rows.map(r => '<tr>' + (Array.isArray(r) ? r : [r]).map(v => '<td>' + cell(v) + '</td>').join("") + '</tr>').join("") +
    '</tbody>' + (Array.isArray(t.total) ? '<tfoot><tr>' + t.total.map(v => '<td>' + cell(v) + '</td>').join("") + '</tr></tfoot>' : '') + '</table></div>';
};
const asstBody = (text) => {
  const src = String(text || "");
  const parts = src.split(/```table\s*([\s\S]*?)```/);
  let out = "";
  for (let k = 0; k < parts.length; k++) {
    if (k % 2) { out += asstTable(parts[k]); }
    else { const t = parts[k]; if (t) out += '<div style="white-space:pre-wrap">' + asstEsc(t) + "</div>"; }
  }
  return out;
};
const asstPaint = () => {
  const box = $("asst-msgs"); if (!box) return;
  box.innerHTML = AS.msgs.map((m, mi) => {
    if (m.typing) return '<div class="c" style="margin:8px 0"><span class="mut">بيفكر…</span></div>';
    const who = m.role === "user" ? "إنت" : "المساعد";
    const align = m.role === "user" ? "margin-inline-start:auto" : "";
    let h = '<div class="asmsg' + (m.role === "user" ? " me" : "") + '" style="margin:8px 0;max-width:88%;width:fit-content;word-break:break-word;overflow-wrap:anywhere;' + align + '"><div class="r"><b>' + who + '</b></div>';
    if (m.img) h += '<img src="' + asstEsc(m.img) + '" alt="" style="display:block;max-width:180px;border-radius:10px;margin:6px 0">';
    h += asstBody(m.text);
    (m.rejected || []).forEach(r => { h += '<p class="dx-dn" style="margin:6px 0 0">⚠️ ' + asstEsc(r) + "</p>"; });
    (m.actions || []).forEach((a, ai) => { h += asstActCard(a, mi, ai); });
    if (m.proposal) h += asstPropCard(m.proposal, mi);
    return h + "</div>";
  }).join("") || asstWelcome();
  box.scrollTop = box.scrollHeight;
  box.scrollTop = box.scrollHeight;
};

/* ---------- عرض الاقتراح وتأكيده ---------- */
const asstPropCard = (p, mi) => {
  const st = p.state || "pending";
  const badge = st === "done" ? '<b class="bd ok">اتنفذ</b>' : st === "canceled" ? '<b class="bd">اتلغى</b>' :
    st === "failed" ? '<b class="bd warn">ما اتنفذش</b>' :
    (p.busy ? '<b class="bd warn">بيتنفذ…</b>' : '<b class="bd warn">مستني تأكيدك</b>');
  const lines = (p.summary || []).map(s => '<div style="font-size:13px;line-height:1.7">• ' + asstEsc(s) + '</div>').join("");
  const btns = st === "pending" && !p.busy
    ? '<span style="display:flex;gap:6px;margin-top:9px"><button class="b" onclick="ADM.asstConfirm(' + mi + ')">تأكيد التنفيذ</button><button class="b2" onclick="ADM.asstCancelProp(' + mi + ')">إلغاء</button></span>'
    : "";
  const note = st === "pending" && !p.busy
    ? '<small class="mut" style="display:block;margin-top:7px;line-height:1.6">لسه محصلش أي تغيير. الكتابة بعد تأكيدك بس، والطلب بيموت بعد ١٥ دقيقة.</small>'
    : "";
  return '<div class="c" style="margin:8px 0;border-color:var(--ac)"><div class="r"><b>تعديل مقترح</b>' + badge + '</div>' + lines + note + btns + '</div>';
};

/* بعد أي تنفيذ أو إلغاء: نقفل الاقتراح ونحدّث البيانات المعروضة */
const asstAfterWrite = j => {
  const pid = j && j.proposalId;
  AS.pending = null;
  AS.msgs.forEach(m => {
    if (m.proposal && m.proposal.id === pid) m.proposal.state = j.executed ? "done" : (j.canceled ? "canceled" : "failed");
  });
  if (j && j.executed) { try { inv("products", "shops", "settings", "logs"); refresh(); } catch (e) {} }
};

const asstConfirm = mi => {
  const m = AS.msgs[mi], p = m && m.proposal;
  if (!p || p.state !== "pending" || p.busy) return;
  p.busy = true; asstPaint();
  asstPost({ action: "confirm", proposalId: p.id, conversationId: AS_CID }).then(res => {
    p.busy = false;
    const j = (res && res.j) || {};
    if (res.ok && j.ok) p.state = "done"; else p.state = "failed";
    asstAfterWrite(j);
    AS.msgs.push({ role: "bot", text: j.reply || "التنفيذ ما تمّش." });
    asstPaint();
  }).catch(() => {
    p.busy = false;
    AS.msgs.push({ role: "bot", text: "مفيش اتصال بالسيرفر. مفيش أي تغيير اتعمل." });
    asstPaint();
  });
};

const asstCancelProp = mi => {
  const m = AS.msgs[mi], p = m && m.proposal;
  if (!p || p.state !== "pending" || p.busy) return;
  p.busy = true; asstPaint();
  asstPost({ action: "cancel", proposalId: p.id, conversationId: AS_CID }).then(res => {
    p.busy = false;
    const j = (res && res.j) || {};
    p.state = (res.ok && j.ok) ? "canceled" : "failed";
    asstAfterWrite(j);
    AS.msgs.push({ role: "bot", text: j.reply || "اتلغى." });
    asstPaint();
  }).catch(() => {
    p.busy = false;
    AS.msgs.push({ role: "bot", text: "مفيش اتصال بالسيرفر. مفيش أي تغيير اتعمل." });
    asstPaint();
  });
};

/* ---------- الصور ---------- */
const AS_IMG_MAX = 7000000; // ~5MB
let AS_IMG = null;

const asstReadImg = file => new Promise((resolve, reject) => {
  const fr = new FileReader();
  fr.onload = () => {
    const im = new Image();
    im.onload = () => {
      const max = 1024;
      let w = im.width || max, h = im.height || max;
      const sc = Math.min(1, max / Math.max(w, h));
      w = Math.max(1, Math.round(w * sc)); h = Math.max(1, Math.round(h * sc));
      try {
        const cv = document.createElement("canvas");
        cv.width = w; cv.height = h;
        cv.getContext("2d").drawImage(im, 0, 0, w, h);
        const url = cv.toDataURL("image/jpeg", 0.82);
        resolve({ mimeType: "image/jpeg", data: url.split(",")[1] || "", url: url });
      } catch (e) { reject(e); }
    };
    im.onerror = () => reject(new Error("bad image"));
    im.src = String(fr.result || "");
  };
  fr.onerror = () => reject(new Error("read error"));
  fr.readAsDataURL(file);
});

const asstImgBar = () => {
  const bar = $("asst-imgbar"); if (!bar) return;
  if (!AS_IMG) { bar.innerHTML = ""; bar.style.display = "none"; return; }
  bar.style.display = "flex";
  bar.innerHTML = '<img src="' + AS_IMG.url + '" alt="" style="width:54px;height:54px;object-fit:cover;border-radius:12px;border:1px solid var(--ln)">' +
    '<div style="flex:1;min-width:0"><b style="font-size:13px">صورة جاهزة</b><div class="mut" style="font-size:12px">المساعد هيقراها ويجهّز كارت منتج</div></div>' +
    '<button class="b2" type="button" onclick="ADM.asstImgClear()">شيل</button>';
};

const asstImgClear = () => { AS_IMG = null; const f = $("asst-file"); if (f) f.value = ""; asstImgBar(); };
const asstPickImg = () => { const f = $("asst-file"); if (f) f.click(); };
const asstOnFile = e => {
  const file = e && e.target && e.target.files && e.target.files[0]; if (!file) return;
  if (!/^image\//.test(file.type || "")) { asstToast("الملف مش صورة"); return; }
  asstReadImg(file).then(img => {
    if (!img.data || img.data.length > AS_IMG_MAX) { asstToast("الصورة كبيرة، جرب صورة أصغر"); return; }
    AS_IMG = img; asstImgBar();
  }).catch(() => asstToast("مش قادر أقرا الصورة"));
};

/* ---------- الإرسال ---------- */
const asstSend = () => {
  if (AS.busy) return;
  const inp = $("asst-in"); if (!inp) return;
  const t = String(inp.value || "").trim();
  if (!t && !AS_IMG) return;
  const img = AS_IMG;
  const text = t || "اعمل منتج من الصورة دي";
  inp.value = "";
  AS.msgs.push({ role: "user", text: text, img: img ? img.url : "" });
  AS.msgs.push({ role: "bot", text: "", typing: true });
  AS.busy = true; AS_IMG = null; asstImgBar(); asstPaint();
  const confirmAll = /^\s*احذف كل (المنتجات|البيانات)\s*$/.test(text);
  const payload = { message: text, history: asstHist(), context: asstCtx(), confirmDeleteAll: confirmAll, conversationId: AS_CID };
  if (AS.pending) payload.pendingProposalId = AS.pending.id;
  if (img) payload.image = { mimeType: img.mimeType, data: img.data };
  asstPost(payload).then(res => {
    AS.msgs.pop();
    const j = (res && res.j) || {};
    if (res.ok && j.reply) {
      if (j.proposalId) asstAfterWrite(j);
      if (j.proposal && j.proposal.id) AS.pending = { id: j.proposal.id };
      AS.msgs.push({ role: "bot", text: j.reply, actions: j.actions || [], rejected: j.rejected || [], proposal: j.proposal || null });
    }
    else if (res.j && res.j.error === "IMAGE_TOO_LARGE") AS.msgs.push({ role: "bot", text: "الصورة كبيرة على السيرفر. جرب صورة أصغر." });
    else if (res.status === 401 || res.status === 403) AS.msgs.push({ role: "bot", text: res.j && res.j.reply ? res.j.reply : "لازم تسجّل الدخول بحساب الإدارة الأول." });
    else AS.msgs.push({ role: "bot", text: "معلش، المساعد مش رادّ دلوقتي. جرب تاني بعد شوية." });
  }).catch(() => {
    AS.msgs.pop();
    AS.msgs.push({ role: "bot", text: "مفيش اتصال بالسيرفر. اتأكد من النت وجرب تاني." });
  }).then(() => { AS.busy = false; asstPaint(); });
};

const asstQuick = k => {
  const m = { today: "في طلبات النهاردة؟", money: "مبيعات النهاردة كام؟", top: "إيه أكتر منتج مبيع؟", low: "إيه المنتجات اللي مخزونها قليل؟", msgs: "في رسائل جديدة؟", addp: "عايز أضيف منتج جديد", disc: "أعمل خصم على منتجات", setg: "أعدّل إعدادات الشحن", img: "عايز أضيف صورة لمنتج", nums: "ملخص مبيعات ومخزون وعملاء", newp: "وريني المنتجات اللي وقفت" };
  const inp = $("asst-in"); if (inp && m[k]) { inp.value = m[k]; asstSend(); }
};

const asstWelcome = () =>
  '<div style="text-align:center;padding:16px 4px 6px">' +
    '<span style="display:inline-grid;place-items:center;width:74px;height:74px;border-radius:50%;background:#111;color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.12)"><svg viewBox="0 0 24 24" style="width:34px;height:34px;stroke:#fff;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M18 16l.9 2.1L21 19l-2.1.9L18 22l-.9-2.1L15 19l2.1-.9z"/></svg></span>' +
    '<h2 style="margin:12px 0 6px;font-size:21px;color:#111">أهلاً بيك</h2>' +
    '<p style="margin:0 auto;max-width:330px;color:#5b6b7a;font-size:13px;line-height:1.8">أنا مساعدك الذكي، بغيّر المتجر بالكلام، وبطلب تأكيدك قبل التنفيذ.</p>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:18px 0 12px;text-align:right">' +
      asstCard("addp", "➕", "منتجات وأقسام", "أضيف وأعدّل وأحذف") +
      asstCard("disc", "🎁", "خصومات", "على قسم أو منتجات") +
      asstCard("today", "📦", "الطلبات", "أغيّر الحالة وأتابع") +
      asstCard("setg", "⚙️", "الإعدادات", "الإعلان والغلاف والشحن") +
      asstCard("img", "🖼️", "الصور", "الحق رابط الصورة") +
      asstCard("nums", "📊", "أرقام المتجر", "مبيعات ومخزون وعملاء") +
    '</div>' +
    '<p style="margin:0;color:#8a97a3;font-size:12px;line-height:1.7">الحذف والخصم الجماعي بيطلبوا تأكيد منك قبل التنفيذ.</p>' +
  '</div>';
const asstCard = (k, ic, t, d) =>
  '<button type="button" onclick="ADM.asstQuick(\'' + k + '\')" style="display:flex;align-items:flex-start;gap:8px;text-align:right;background:#fff;border:1px solid #e6e9ec;border-radius:14px;padding:11px 12px;cursor:pointer;font-family:inherit;min-height:64px">' +
    '<span style="font-size:17px;line-height:1.2;flex:0 0 auto">' + ic + '</span>' +
    '<span style="min-width:0"><b style="display:block;font-size:13.5px;color:#111;line-height:1.4">' + t + '</b>' +
    '<small style="display:block;font-size:11.5px;color:#7a8794;line-height:1.5">' + d + '</small></span>' +
  '</button>';
let AS_LOCK = false;
const asstClear = () => { if (!confirm("أمسح المحادثة كلها؟")) return; AS.msgs = []; AS.pending = null; AS_CID = asstNewCid(); asstPaint(); asstToast("اتمسحت"); };
const ASI=n=>{const P={trash:"<path d='M4 7h16'/><path d='M9 7V4h6v3'/><path d='M6 7l1 13h10l1-13'/><path d='M10 11v6M14 11v6'/>",lock:"<rect x='4' y='10' width='16' height='10' rx='2'/><path d='M8 10V7a4 4 0 018 0v3'/>",unlock:"<rect x='4' y='10' width='16' height='10' rx='2'/><path d='M8 10V7a4 4 0 017-2.6'/>",spark:"<path d='M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z'/><path d='M18 16l.9 2.1L21 19l-2.1.9L18 22l-.9-2.1L15 19l2.1-.9z'/>",cam:"<path d='M4 8h3l1.5-2h7L17 8h3v11H4z'/><circle cx='12' cy='13' r='3.2'/>",send:"<path d='M4 12l16-8-6 8 6 8z'/>"};return `<svg viewBox='0 0 24 24' width='18' height='18' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>${P[n]||''}</svg>`};
const asstLock = () => { AS_LOCK = !AS_LOCK; const i = $("asst-in"), g = $("asst-go"), b = $("asst-lock"); if (i) i.disabled = AS_LOCK; if (g) g.disabled = AS_LOCK; if (b) b.innerHTML = ASI(AS_LOCK ? "unlock" : "lock"); asstToast(AS_LOCK ? "اتقفلت خانة الكتابة" : "اتفتحت"); };
V.assistant = () => {
  vw(["products", "orders", "msgs"], () => {
    $("v").innerHTML =
      '<div style="max-width:600px;margin:0 auto">' +
      '<div style="background:#f0f2f5;border:1px solid #e6e8eb;border-radius:18px;overflow:hidden;display:flex;flex-direction:column;height:calc(100dvh - 190px);min-height:460px">' +
        '<div style="flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:10px 12px;background:#fff;border-bottom:1px solid #eceff1">' +
          '<button type="button" onclick="ADM.asstClear()" title="حذف المحادثة" style="flex:0 0 auto;width:38px;height:38px;border-radius:50%;border:0;background:#f4f5f7;color:#33414d;font-size:16px;cursor:pointer">' + ASI('trash') + '</button>' +
          '<button type="button" id="asst-lock" onclick="ADM.asstLock()" title="قفل خانة الكتابة" style="flex:0 0 auto;width:38px;height:38px;border-radius:50%;border:0;background:#f4f5f7;color:#33414d;font-size:16px;cursor:pointer">' + ASI('lock') + '</button>' +
          '<div style="flex:1 1 auto;min-width:0;text-align:right">' +
            '<b style="display:block;font-size:15px;color:#111;line-height:1.4">المساعد الذكي</b>' +
            '<small style="display:flex;align-items:center;gap:5px;font-size:12px;color:#5b6b7a;justify-content:flex-start"><i style="width:7px;height:7px;border-radius:50%;background:#22c55e;display:inline-block"></i>جاهز للوامر</small>' +
          '</div>' +
          '<span style="flex:0 0 auto;width:40px;height:40px;border-radius:50%;background:#111;color:#fff;display:grid;place-items:center;font-size:19px">' + ASI('spark') + '</span>' +
        '</div>' +
        '<div id="asst-msgs" style="flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:14px 12px;background:#f0f2f5;scroll-behavior:smooth"></div>' +
        '<div style="flex:0 0 auto;background:#fff;border-top:1px solid #eceff1">' +
          '<div class="dx-chips" style="padding:8px 10px 0;margin:0">' + QS.map(q => '<button class="b2" onclick="ADM.asstQuick(\'' + q[0] + '\')">' + q[1] + "</button>").join("") + '</div>' +
          '<div id="asst-imgbar" style="display:none;align-items:center;gap:10px;padding:8px 12px"></div>' +
          '<div style="display:flex;gap:8px;align-items:center;padding:8px 10px calc(10px + env(safe-area-inset-bottom,0px))">' +
            '<input type="file" id="asst-file" accept="image/*" style="display:none">' +
            '<button type="button" onclick="ADM.asstPickImg()" title="ارفع صورة منتج" style="flex:0 0 auto;width:40px;height:40px;border-radius:50%;border:0;background:#f0f2f5;font-size:17px;cursor:pointer">' + ASI('cam') + '</button>' +
            '<input id="asst-in" placeholder="اكتب أمرك… مثال: ضيف منتج جديد" style="flex:1 1 auto;min-width:0;font-size:15px;padding:12px 15px;border-radius:22px;border:1px solid #e3e7ea;background:#f0f2f5;color:#111;outline:none;font-family:inherit" autocomplete="off">' +
            '<button type="button" id="asst-go" title="إرسال" style="flex:0 0 auto;width:44px;height:44px;border-radius:50%;border:0;background:#111;color:#fff;font-size:17px;cursor:pointer">' + ASI('send') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      
      '</div>';
    $("asst-go").onclick = asstSend;
    $("asst-in").onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); asstSend(); } };
    $("asst-file").onchange = asstOnFile;
    if (AS_LOCK) { $("asst-in").disabled = true; $("asst-go").disabled = true; $("asst-lock").innerHTML = ASI("unlock"); }
    asstImgBar();
    asstCatLoad();
    asstPaint();
  });
};

/* ===================== مولّد 200 منتج ===================== */
const SEED_N = 200;
const SEED_BATCH = "seed200";
/* صور حقيقية متأكد إنها بتحمّل (Unsplash مباشر بمقاس 400) */
const SEED_IMG = {
  cable: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Bad_USB-C_cable.agr.jpg/500px-Bad_USB-C_cable.agr.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Cable_Mini_USB.jpg/500px-Cable_Mini_USB.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Cable_USB_r%C3%A9seau_lien_local.png/500px-Cable_USB_r%C3%A9seau_lien_local.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Cavo_USB-C_%3D_USB-C_della_Samsung.jpg/500px-Cavo_USB-C_%3D_USB-C_della_Samsung.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Five_USB_cables_with_braided_jackets%2C_patterned_and_in_different_colours.jpg/500px-Five_USB_cables_with_braided_jackets%2C_patterned_and_in_different_colours.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Five_USB_cables_with_braided_jackets_in_different_colours.jpg/500px-Five_USB_cables_with_braided_jackets_in_different_colours.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Huawei_EC226_with_USB_cable_%283384718751%29.jpg/500px-Huawei_EC226_with_USB_cable_%283384718751%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1e/IKEA_SITTBRUNN_USB_A_TO_C_CABLE.jpg/500px-IKEA_SITTBRUNN_USB_A_TO_C_CABLE.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/Two_USB-C_connectors_being_held.jpg/500px-Two_USB-C_connectors_being_held.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/USB-C.png/500px-USB-C.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/USB-C_cable_connected_to_a_powerbank.jpg/500px-USB-C_cable_connected_to_a_powerbank.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/USB_A_%26_B_cable.agr.jpg/500px-USB_A_%26_B_cable.agr.jpg"],
  charge: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Baseus_CCCP20UE_20W_USB_charger-1.jpg/500px-Baseus_CCCP20UE_20W_USB_charger-1.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Baseus_CCCP20UE_20W_USB_charger-2.jpg/500px-Baseus_CCCP20UE_20W_USB_charger-2.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/Burnt_out_Sansai_USB_charger_20190728-001.jpg/500px-Burnt_out_Sansai_USB_charger_20190728-001.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/Orico_YC-PE0508000H_multiport_USB_charger-0.jpg/500px-Orico_YC-PE0508000H_multiport_USB_charger-0.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Orico_YC-PE0508000H_multiport_USB_charger-1.jpg/500px-Orico_YC-PE0508000H_multiport_USB_charger-1.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9e/Pisen_MF-08EU_12W_USB_charger-0.jpg/500px-Pisen_MF-08EU_12W_USB_charger-0.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Pisen_MF-08EU_12W_USB_charger-1.jpg/500px-Pisen_MF-08EU_12W_USB_charger-1.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c2/Pisen_MF-08EU_12W_USB_charger-2.jpg/500px-Pisen_MF-08EU_12W_USB_charger-2.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1e/Pisen_MF-08EU_12W_USB_charger-3.jpg/500px-Pisen_MF-08EU_12W_USB_charger-3.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Pisen_MF-08EU_12W_USB_charger-4.jpg/500px-Pisen_MF-08EU_12W_USB_charger-4.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Silicon_vs_GaN_30W_USB-C_chargers.jpg/500px-Silicon_vs_GaN_30W_USB-C_chargers.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/USB_power_adapter_for_Apple_iPod%2C_Model_A1205%2C_by_Foxlink_Technology_Ltd-1048.jpg/500px-USB_power_adapter_for_Apple_iPod%2C_Model_A1205%2C_by_Foxlink_Technology_Ltd-1048.jpg"],
  spk: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/Bluetooth_speaker_JBL_Xtreme_from_side_showing_one_of_the_bass_speakers.jpg/500px-Bluetooth_speaker_JBL_Xtreme_from_side_showing_one_of_the_bass_speakers.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Bluetooth_speaker_NBY-18_P8041745.jpg/500px-Bluetooth_speaker_NBY-18_P8041745.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Elite_Wireless_Speaker_%282%29.jpg/500px-Elite_Wireless_Speaker_%282%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/JBL_CHARGE3_%E3%81%A8%E3%81%84%E3%81%86_Portable_Bluetooth_Speaker_%E3%80%81%E7%96%B2%E3%82%8C%E3%81%AA%E3%81%84%E9%9F%B3%E3%81%A7%E3%81%99%E3%81%AD%E3%80%82%E8%BB%8A%E8%BC%89%E3%81%99%E3%82%8B%E3%82%88%EF%BC%81_%2828494681635%29.jpg/500px-JBL_CHARGE3_%E3%81%A8%E3%81%84%E3%81%86_Portable_Bluetooth_Speaker_%E3%80%81%E7%96%B2%E3%82%8C%E3%81%AA%E3%81%84%E9%9F%B3%E3%81%A7%E3%81%99%E3%81%AD%E3%80%82%E8%BB%8A%E8%BC%89%E3%81%99%E3%82%8B%E3%82%88%EF%BC%81_%2828494681635%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/JBL_Flip_3_bluetooth_speaker_%28DSCF2653%29.jpg/500px-JBL_Flip_3_bluetooth_speaker_%28DSCF2653%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/JBL_GO2_Bluetooth_speaker%2C_waterproof%2C_side_with_operating_knobs.jpg/500px-JBL_GO2_Bluetooth_speaker%2C_waterproof%2C_side_with_operating_knobs.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/JBL_GO2_Bluetooth_speaker_00_10_27_681000_%28turned_upright%29.jpeg/500px-JBL_GO2_Bluetooth_speaker_00_10_27_681000_%28turned_upright%29.jpeg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bf/JBL_GO2_Bluetooth_speaker_in_size_comparison_to_glasses.jpg/500px-JBL_GO2_Bluetooth_speaker_in_size_comparison_to_glasses.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/JBL_GO2_Bluetooth_speaker_with_ports_covered_under_hatch.jpg/500px-JBL_GO2_Bluetooth_speaker_with_ports_covered_under_hatch.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Size_comparison_of_JBL_Xtreme_Bluetooth_speaker_%2828_cm_long%29_with_TV_remote_control.jpg/500px-Size_comparison_of_JBL_Xtreme_Bluetooth_speaker_%2828_cm_long%29_with_TV_remote_control.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Size_comparison_of_JBL_Xtreme_Bluetooth_speaker_%2828_cm_long%29_with_cigarette_box.jpg/500px-Size_comparison_of_JBL_Xtreme_Bluetooth_speaker_%2828_cm_long%29_with_cigarette_box.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/25/Sonos_PLAY5_Wireless_speaker_with_remote_control_as_size_comparison.jpeg/500px-Sonos_PLAY5_Wireless_speaker_with_remote_control_as_size_comparison.jpeg"],
  buds: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/ActiveSound_wireless_earbuds_by_Hykker_%28POJM200483%29.jpg/500px-ActiveSound_wireless_earbuds_by_Hykker_%28POJM200483%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/AudioQuest_NightHawk_Carbon_headphones_%2833582571334%29.jpg/500px-AudioQuest_NightHawk_Carbon_headphones_%2833582571334%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/Bose_QuietComfort_25_Acoustic_Noise_Cancelling_Headphones_with_Carry_Case.jpg/500px-Bose_QuietComfort_25_Acoustic_Noise_Cancelling_Headphones_with_Carry_Case.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Cycling_Amsterdam_03.jpg/500px-Cycling_Amsterdam_03.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/Earfun_wireless_black_headphones%2C_September_2024_06.jpg/500px-Earfun_wireless_black_headphones%2C_September_2024_06.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Earfun_wireless_black_headphones%2C_September_2024_08.jpg/500px-Earfun_wireless_black_headphones%2C_September_2024_08.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e9/Earfun_wireless_black_headphones%2C_September_2024_15.jpg/500px-Earfun_wireless_black_headphones%2C_September_2024_15.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/Earfun_wireless_black_headphones%2C_September_2024_17.jpg/500px-Earfun_wireless_black_headphones%2C_September_2024_17.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Earfun_wireless_black_headphones%2C_September_2024_24.jpg/500px-Earfun_wireless_black_headphones%2C_September_2024_24.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Headphones_1.jpg/500px-Headphones_1.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Headphones_3.jpg/500px-Headphones_3.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Headphones_on_desk.jpg/500px-Headphones_on_desk.jpg"],
  audio: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/2023_S%C5%82uchawki_JBL_TL0846_%281%29.jpg/500px-2023_S%C5%82uchawki_JBL_TL0846_%281%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/A_Headphone.jpg/120px-A_Headphone.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/AudioQuest_NightHawk_Carbon_headphones_%2833582571334%29.jpg/500px-AudioQuest_NightHawk_Carbon_headphones_%2833582571334%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/20/AudioQuest_NightHawk_Carbon_headphones_%2834424584065%29.jpg/500px-AudioQuest_NightHawk_Carbon_headphones_%2834424584065%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/Bose_QuietComfort_25_Acoustic_Noise_Cancelling_Headphones_with_Carry_Case.jpg/500px-Bose_QuietComfort_25_Acoustic_Noise_Cancelling_Headphones_with_Carry_Case.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Cycling_Amsterdam_03.jpg/500px-Cycling_Amsterdam_03.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Headphones_1.jpg/500px-Headphones_1.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Headphones_3.jpg/500px-Headphones_3.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Headphones_on_desk.jpg/500px-Headphones_on_desk.jpg", "https://upload.wikimedia.org/wikipedia/commons/6/63/Headphones_on_white_background.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Headphones_on_wood_in_black_and_white_%28Unsplash%29.jpg/500px-Headphones_on_wood_in_black_and_white_%28Unsplash%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/JLab_Studio_Black_Headphones.jpg/500px-JLab_Studio_Black_Headphones.jpg"],
  cases: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/A_man_that_sells_phone_accessories.jpg/500px-A_man_that_sells_phone_accessories.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/A_phone_accessories_seller.jpg/500px-A_phone_accessories_seller.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/25/A_phone_holder.jpg/500px-A_phone_holder.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Advertisements_in_Austria_A1_Telekom_Austria_Group_Handytasche_Mobile_phone_accessories_01.JPG/500px-Advertisements_in_Austria_A1_Telekom_Austria_Group_Handytasche_Mobile_phone_accessories_01.JPG", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/Buying_and_selling_of_phone_accessories.jpg/500px-Buying_and_selling_of_phone_accessories.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Carts_with_phone_accessories.jpg/500px-Carts_with_phone_accessories.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/Mobile_phone_accessories_on_a_cart.jpg/500px-Mobile_phone_accessories_on_a_cart.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Mobile_phone_cage_in_high_school.jpg/500px-Mobile_phone_cage_in_high_school.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Mobile_phone_case.jpg/500px-Mobile_phone_case.jpg", "https://upload.wikimedia.org/wikipedia/commons/1/17/Phone-case.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/PhoneSpinner_3D_Model_Topview.png/500px-PhoneSpinner_3D_Model_Topview.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/PhoneSpinner_GridMesh.png/500px-PhoneSpinner_GridMesh.png"],
  screens: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/Cleaning_a_camera_LCD_before_applying_a_screen_protector.jpg/500px-Cleaning_a_camera_LCD_before_applying_a_screen_protector.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/Fischerkirche_%28window%29%2C_Born_a._Dar%C3%9F.jpg/500px-Fischerkirche_%28window%29%2C_Born_a._Dar%C3%9F.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Flipper_Zero_screen_protector_clear_display_films.jpg/500px-Flipper_Zero_screen_protector_clear_display_films.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bf/Galaxy_s4_screen_protector.jpeg/500px-Galaxy_s4_screen_protector.jpeg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/71/I7500_with_screen_protector.jpg/500px-I7500_with_screen_protector.jpg", "https://upload.wikimedia.org/wikipedia/commons/c/cd/IPhone_X.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/IPhone_with_Matte_Screen_Protector_vs._Plain_iPod.jpg/500px-IPhone_with_Matte_Screen_Protector_vs._Plain_iPod.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Librem5_Azdle_01_screen-protector_bottom.jpg/500px-Librem5_Azdle_01_screen-protector_bottom.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/Samsung_Galaxy_A04e_front_with_screen_protector.jpg/500px-Samsung_Galaxy_A04e_front_with_screen_protector.jpg", "https://upload.wikimedia.org/wikipedia/commons/9/94/Screen_protector.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Smartphone-with-a-scratched-protective-film.jpg/500px-Smartphone-with-a-scratched-protective-film.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/White_iPhone_4S_with_screen_protector_vs_iPhone_5S.jpg/500px-White_iPhone_4S_with_screen_protector_vs_iPhone_5S.jpg"],
  headph: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b8/%3DHeadphone.JPG/500px-%3DHeadphone.JPG", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/Bose_QuietComfort_25_Acoustic_Noise_Cancelling_Headphones_with_Carry_Case.jpg/500px-Bose_QuietComfort_25_Acoustic_Noise_Cancelling_Headphones_with_Carry_Case.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Cycling_Amsterdam_03.jpg/500px-Cycling_Amsterdam_03.jpg", "https://upload.wikimedia.org/wikipedia/commons/6/67/Ea_rp_21_headphones.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/52/Headphone-dynamic-clay.png/500px-Headphone-dynamic-clay.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/Headphone-dynamic-color.png/500px-Headphone-dynamic-color.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Headphone-dynamic-gradient.png/500px-Headphone-dynamic-gradient.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/Headphone-dynamic-premium.png/500px-Headphone-dynamic-premium.png", "https://upload.wikimedia.org/wikipedia/commons/3/34/Headphones-2852336_640.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Headphones_1.jpg/500px-Headphones_1.jpg", "https://upload.wikimedia.org/wikipedia/commons/6/63/Headphones_on_white_background.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Headphones_with_glasses.JPG/500px-Headphones_with_glasses.JPG"],
  memory: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/16_MB_SD_Card%2C_Toshiba-2724.jpg/500px-16_MB_SD_Card%2C_Toshiba-2724.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/1_GB_SD_card%2C_board-1024.jpg/500px-1_GB_SD_card%2C_board-1024.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/1_GB_SD_card%2C_labelled_by_Agfa-1023.jpg/500px-1_GB_SD_card%2C_labelled_by_Agfa-1023.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/SAMSUNG_SD_CARD_PRO_PLUS.jpg/500px-SAMSUNG_SD_CARD_PRO_PLUS.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/SAMSUNG_SD_CARD_PRO_PLUS_%283%29.jpg/500px-SAMSUNG_SD_CARD_PRO_PLUS_%283%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/SAMSUNG_SD_CARD_PRO_PLUS_%284%29.jpg/500px-SAMSUNG_SD_CARD_PRO_PLUS_%284%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/SAMSUNG_SD_CARD_PRO_PLUS_256_GB_%282021_EDITION%29_FRONT.jpg/500px-SAMSUNG_SD_CARD_PRO_PLUS_256_GB_%282021_EDITION%29_FRONT.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/SAMSUNG_SD_CARD_PRO_PLUS_256_GB_%282021_EDITION%29_REAR.jpg/500px-SAMSUNG_SD_CARD_PRO_PLUS_256_GB_%282021_EDITION%29_REAR.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/SAMSUNG_SD_CARD_PRO_PLUS_512_GB_%282021_EDITION%29_FRONT.jpg/500px-SAMSUNG_SD_CARD_PRO_PLUS_512_GB_%282021_EDITION%29_FRONT.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/SAMSUNG_SD_CARD_PRO_PLUS_512_GB_%282021_EDITION%29_REAR.jpg/500px-SAMSUNG_SD_CARD_PRO_PLUS_512_GB_%282021_EDITION%29_REAR.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/SanDisk_128MB_SD_card.jpg/500px-SanDisk_128MB_SD_card.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Secure_digital_card_usb-adapter_1.jpg/500px-Secure_digital_card_usb-adapter_1.jpg"],
  stands: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/2/25/A_phone_holder.jpg/500px-A_phone_holder.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Blood_Type_Phone_hand_holder_%28B%29.jpg/500px-Blood_Type_Phone_hand_holder_%28B%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/CMF_Phone_2_Pro_%28white%29_2025-05-08.jpg/500px-CMF_Phone_2_Pro_%28white%29_2025-05-08.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Cell_phone_tower%2C_Tilbury%2C_Ontario%2C_2026-09-07.jpg/500px-Cell_phone_tower%2C_Tilbury%2C_Ontario%2C_2026-09-07.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Corridor_power_socket_and_phone_holder_on_RW19K_553901_%2820231102220341%29.jpg/500px-Corridor_power_socket_and_phone_holder_on_RW19K_553901_%2820231102220341%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/DSC03185_Mobile_Phone_Base_Station%2C_Niederung_Leoben%2C_2026-02.jpg/500px-DSC03185_Mobile_Phone_Base_Station%2C_Niederung_Leoben%2C_2026-02.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9e/Holder_C440.JPG/500px-Holder_C440.JPG", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Holder_Hall.jpg/500px-Holder_Hall.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/IPhone_in_a_wooden_phone_holder_%2843636842001%29.jpg/500px-IPhone_in_a_wooden_phone_holder_%2843636842001%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9c/Man_talking_on_the_phone_in_Montr%C3%A9al-Pierre_Elliott_Trudeau_International_Airport_006.jpg/500px-Man_talking_on_the_phone_in_Montr%C3%A9al-Pierre_Elliott_Trudeau_International_Airport_006.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/Meerschaum_cigarette_holder_-_Stierch.jpg/500px-Meerschaum_cigarette_holder_-_Stierch.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/Mini_tripod_and_phone_holder.jpg/500px-Mini_tripod_and_phone_holder.jpg"],
  neck: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/8_%C5%9Al%C4%85ski_Festiwal_Nauki%2C_MCK%2C_Katowice%2C%2C_09.12.2024%2C_1236.jpg/500px-8_%C5%9Al%C4%85ski_Festiwal_Nauki%2C_MCK%2C_Katowice%2C%2C_09.12.2024%2C_1236.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/ABOK-582_and_Zeppelin_Bend.jpg/500px-ABOK-582_and_Zeppelin_Bend.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/At_GLAM_Wiki_2025_145.jpg/500px-At_GLAM_Wiki_2025_145.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/At_GLAM_Wiki_2025_183.jpg/500px-At_GLAM_Wiki_2025_183.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cd/CiftIpteDugne3Cesit.JPG/500px-CiftIpteDugne3Cesit.JPG", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/FirstAidItems.jpg/500px-FirstAidItems.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/79/Lanyard.JPG/500px-Lanyard.JPG", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Lanyard_%283379981636%29_%284%29.jpg/500px-Lanyard_%283379981636%29_%284%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c8/Lanyards_%283379980604%29_%282%29.jpg/500px-Lanyards_%283379980604%29_%282%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/MD_Day_at_DNC_0422_%2827993610634%29.jpg/500px-MD_Day_at_DNC_0422_%2827993610634%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/b/bc/Nokia_Xpressmusic_5220.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Phone_%26_Lanyard_03.png/500px-Phone_%26_Lanyard_03.png"],
  wireless: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Gigaset_Wireless_Fast_Charger%2C_Winschoten_%282020%29_01.jpg/500px-Gigaset_Wireless_Fast_Charger%2C_Winschoten_%282020%29_01.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/Gigaset_Wireless_Fast_Charger%2C_Winschoten_%282020%29_02.jpg/500px-Gigaset_Wireless_Fast_Charger%2C_Winschoten_%282020%29_02.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/Inductive_charging_efficiency.jpg/500px-Inductive_charging_efficiency.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/Inductive_charging_of_LG_smartphone_%282%29.jpg/500px-Inductive_charging_of_LG_smartphone_%282%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/MagSafe_%28iPhone%29.png/500px-MagSafe_%28iPhone%29.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/01/MagSafe_and_USB-C_Cable_Charger_for_iPhone.jpg/500px-MagSafe_and_USB-C_Cable_Charger_for_iPhone.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Primove_Charging_Pad1_Markuskirche_Mannheim_Germany.jpg/500px-Primove_Charging_Pad1_Markuskirche_Mannheim_Germany.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Samsung_EP-P1300_wireless_charger_internals.jpg/500px-Samsung_EP-P1300_wireless_charger_internals.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Smartphone_induction_charger.jpg/500px-Smartphone_induction_charger.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e6/Wireless_Charger_charge_on_iPhone_14_Plus.jpg/500px-Wireless_Charger_charge_on_iPhone_14_Plus.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Wireless_Charger_white_front.jpg/500px-Wireless_Charger_white_front.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Wireless_Charger_white_rear.jpg/500px-Wireless_Charger_white_rear.jpg"],
  smart: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/Android_Wear_Smartwatch-_LG_G_Watch_%2815048721571%29.jpg/500px-Android_Wear_Smartwatch-_LG_G_Watch_%2815048721571%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Android_Wear_Smartwatch-_LG_G_Watch_%2815051419582%29.jpg/500px-Android_Wear_Smartwatch-_LG_G_Watch_%2815051419582%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Android_Wear_Smartwatch-_LG_G_Watch_%2815051421752%29.jpg/500px-Android_Wear_Smartwatch-_LG_G_Watch_%2815051421752%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a0/Android_Wear_Smartwatch-_LG_G_Watch_%2815051774155%29.jpg/500px-Android_Wear_Smartwatch-_LG_G_Watch_%2815051774155%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Black_Olio_Brown_Leather_Strap_Front.jpg/500px-Black_Olio_Brown_Leather_Strap_Front.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Huawei_Smartwatch_%28Band_4%29.jpg/500px-Huawei_Smartwatch_%28Band_4%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Huawei_Smartwatch_Fit_2.jpg/500px-Huawei_Smartwatch_Fit_2.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Huawei_Smartwatch_Fit_2_%281%29.jpg/500px-Huawei_Smartwatch_Fit_2_%281%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/3/31/LG_G_Watch_Smartwatch.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/LG%EC%A0%84%EC%9E%90%2C_%EC%84%B8%EA%B3%84_%EC%8A%A4%EB%A7%88%ED%8A%B8%EC%9B%8C%EC%B9%98_%EC%8B%9C%EC%9E%A5_%EB%B3%B8%EA%B2%A9_%EA%B3%B5%EB%9E%B5_-_14507399524.jpg/500px-LG%EC%A0%84%EC%9E%90%2C_%EC%84%B8%EA%B3%84_%EC%8A%A4%EB%A7%88%ED%8A%B8%EC%9B%8C%EC%B9%98_%EC%8B%9C%EC%9E%A5_%EB%B3%B8%EA%B2%A9_%EA%B3%B5%EB%9E%B5_-_14507399524.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/PineTime_smartwatch.jpg/500px-PineTime_smartwatch.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5f/Samsung_Galaxy_Gear_in_cradle.jpg/500px-Samsung_Galaxy_Gear_in_cradle.jpg"],
  power: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Canon_LP-E17_%26_LP-E8_BATTERY_PACKS.jpg/500px-Canon_LP-E17_%26_LP-E8_BATTERY_PACKS.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Canon_LP-E17_BATTERY_PACK.jpg/500px-Canon_LP-E17_BATTERY_PACK.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/Canon_LP-E17_BATTERY_PACK_%282%29.jpg/500px-Canon_LP-E17_BATTERY_PACK_%282%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Canon_LP-E17_BATTERY_PACK_%283%29.jpg/500px-Canon_LP-E17_BATTERY_PACK_%283%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Canon_LP-E6NH_BATTERY_PACK%283%29.jpg/500px-Canon_LP-E6NH_BATTERY_PACK%283%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/Canon_LP-E8_BATTERY_PACK.jpg/500px-Canon_LP-E8_BATTERY_PACK.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/Canon_LP-EL_%26_LP-E6NH_BATTERY_PACK.jpg/500px-Canon_LP-EL_%26_LP-E6NH_BATTERY_PACK.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/Canon_LP-EL_%26_LP-E6NH_BATTERY_PACK_%282%29.jpg/500px-Canon_LP-EL_%26_LP-E6NH_BATTERY_PACK_%282%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Canon_LP-EL_BATTERY_PACK.jpg/500px-Canon_LP-EL_BATTERY_PACK.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Canon_LP-EL_BATTERY_PACK_%282%29.jpg/500px-Canon_LP-EL_BATTERY_PACK_%282%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/Lucid_battery_pack_-_detail.jpg/500px-Lucid_battery_pack_-_detail.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Lucid_battery_pack_01.jpg/500px-Lucid_battery_pack_01.jpg"],
  mobiles: [],
  misc: [],
};
const SEED_IMG_POOL = ["https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Bad_USB-C_cable.agr.jpg/500px-Bad_USB-C_cable.agr.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Cable_Mini_USB.jpg/500px-Cable_Mini_USB.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Cable_USB_r%C3%A9seau_lien_local.png/500px-Cable_USB_r%C3%A9seau_lien_local.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Cavo_USB-C_%3D_USB-C_della_Samsung.jpg/500px-Cavo_USB-C_%3D_USB-C_della_Samsung.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Five_USB_cables_with_braided_jackets%2C_patterned_and_in_different_colours.jpg/500px-Five_USB_cables_with_braided_jackets%2C_patterned_and_in_different_colours.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Five_USB_cables_with_braided_jackets_in_different_colours.jpg/500px-Five_USB_cables_with_braided_jackets_in_different_colours.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Huawei_EC226_with_USB_cable_%283384718751%29.jpg/500px-Huawei_EC226_with_USB_cable_%283384718751%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1e/IKEA_SITTBRUNN_USB_A_TO_C_CABLE.jpg/500px-IKEA_SITTBRUNN_USB_A_TO_C_CABLE.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/Two_USB-C_connectors_being_held.jpg/500px-Two_USB-C_connectors_being_held.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/USB-C.png/500px-USB-C.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/USB-C_cable_connected_to_a_powerbank.jpg/500px-USB-C_cable_connected_to_a_powerbank.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/USB_A_%26_B_cable.agr.jpg/500px-USB_A_%26_B_cable.agr.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Baseus_CCCP20UE_20W_USB_charger-1.jpg/500px-Baseus_CCCP20UE_20W_USB_charger-1.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Baseus_CCCP20UE_20W_USB_charger-2.jpg/500px-Baseus_CCCP20UE_20W_USB_charger-2.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/Burnt_out_Sansai_USB_charger_20190728-001.jpg/500px-Burnt_out_Sansai_USB_charger_20190728-001.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/Orico_YC-PE0508000H_multiport_USB_charger-0.jpg/500px-Orico_YC-PE0508000H_multiport_USB_charger-0.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Orico_YC-PE0508000H_multiport_USB_charger-1.jpg/500px-Orico_YC-PE0508000H_multiport_USB_charger-1.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9e/Pisen_MF-08EU_12W_USB_charger-0.jpg/500px-Pisen_MF-08EU_12W_USB_charger-0.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Pisen_MF-08EU_12W_USB_charger-1.jpg/500px-Pisen_MF-08EU_12W_USB_charger-1.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c2/Pisen_MF-08EU_12W_USB_charger-2.jpg/500px-Pisen_MF-08EU_12W_USB_charger-2.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1e/Pisen_MF-08EU_12W_USB_charger-3.jpg/500px-Pisen_MF-08EU_12W_USB_charger-3.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Pisen_MF-08EU_12W_USB_charger-4.jpg/500px-Pisen_MF-08EU_12W_USB_charger-4.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Silicon_vs_GaN_30W_USB-C_chargers.jpg/500px-Silicon_vs_GaN_30W_USB-C_chargers.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/USB_power_adapter_for_Apple_iPod%2C_Model_A1205%2C_by_Foxlink_Technology_Ltd-1048.jpg/500px-USB_power_adapter_for_Apple_iPod%2C_Model_A1205%2C_by_Foxlink_Technology_Ltd-1048.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/Bluetooth_speaker_JBL_Xtreme_from_side_showing_one_of_the_bass_speakers.jpg/500px-Bluetooth_speaker_JBL_Xtreme_from_side_showing_one_of_the_bass_speakers.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Bluetooth_speaker_NBY-18_P8041745.jpg/500px-Bluetooth_speaker_NBY-18_P8041745.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Elite_Wireless_Speaker_%282%29.jpg/500px-Elite_Wireless_Speaker_%282%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/JBL_CHARGE3_%E3%81%A8%E3%81%84%E3%81%86_Portable_Bluetooth_Speaker_%E3%80%81%E7%96%B2%E3%82%8C%E3%81%AA%E3%81%84%E9%9F%B3%E3%81%A7%E3%81%99%E3%81%AD%E3%80%82%E8%BB%8A%E8%BC%89%E3%81%99%E3%82%8B%E3%82%88%EF%BC%81_%2828494681635%29.jpg/500px-JBL_CHARGE3_%E3%81%A8%E3%81%84%E3%81%86_Portable_Bluetooth_Speaker_%E3%80%81%E7%96%B2%E3%82%8C%E3%81%AA%E3%81%84%E9%9F%B3%E3%81%A7%E3%81%99%E3%81%AD%E3%80%82%E8%BB%8A%E8%BC%89%E3%81%99%E3%82%8B%E3%82%88%EF%BC%81_%2828494681635%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/JBL_Flip_3_bluetooth_speaker_%28DSCF2653%29.jpg/500px-JBL_Flip_3_bluetooth_speaker_%28DSCF2653%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/JBL_GO2_Bluetooth_speaker%2C_waterproof%2C_side_with_operating_knobs.jpg/500px-JBL_GO2_Bluetooth_speaker%2C_waterproof%2C_side_with_operating_knobs.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/JBL_GO2_Bluetooth_speaker_00_10_27_681000_%28turned_upright%29.jpeg/500px-JBL_GO2_Bluetooth_speaker_00_10_27_681000_%28turned_upright%29.jpeg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bf/JBL_GO2_Bluetooth_speaker_in_size_comparison_to_glasses.jpg/500px-JBL_GO2_Bluetooth_speaker_in_size_comparison_to_glasses.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/JBL_GO2_Bluetooth_speaker_with_ports_covered_under_hatch.jpg/500px-JBL_GO2_Bluetooth_speaker_with_ports_covered_under_hatch.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Size_comparison_of_JBL_Xtreme_Bluetooth_speaker_%2828_cm_long%29_with_TV_remote_control.jpg/500px-Size_comparison_of_JBL_Xtreme_Bluetooth_speaker_%2828_cm_long%29_with_TV_remote_control.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Size_comparison_of_JBL_Xtreme_Bluetooth_speaker_%2828_cm_long%29_with_cigarette_box.jpg/500px-Size_comparison_of_JBL_Xtreme_Bluetooth_speaker_%2828_cm_long%29_with_cigarette_box.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/25/Sonos_PLAY5_Wireless_speaker_with_remote_control_as_size_comparison.jpeg/500px-Sonos_PLAY5_Wireless_speaker_with_remote_control_as_size_comparison.jpeg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/ActiveSound_wireless_earbuds_by_Hykker_%28POJM200483%29.jpg/500px-ActiveSound_wireless_earbuds_by_Hykker_%28POJM200483%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/AudioQuest_NightHawk_Carbon_headphones_%2833582571334%29.jpg/500px-AudioQuest_NightHawk_Carbon_headphones_%2833582571334%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/Bose_QuietComfort_25_Acoustic_Noise_Cancelling_Headphones_with_Carry_Case.jpg/500px-Bose_QuietComfort_25_Acoustic_Noise_Cancelling_Headphones_with_Carry_Case.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Cycling_Amsterdam_03.jpg/500px-Cycling_Amsterdam_03.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/Earfun_wireless_black_headphones%2C_September_2024_06.jpg/500px-Earfun_wireless_black_headphones%2C_September_2024_06.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Earfun_wireless_black_headphones%2C_September_2024_08.jpg/500px-Earfun_wireless_black_headphones%2C_September_2024_08.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e9/Earfun_wireless_black_headphones%2C_September_2024_15.jpg/500px-Earfun_wireless_black_headphones%2C_September_2024_15.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/Earfun_wireless_black_headphones%2C_September_2024_17.jpg/500px-Earfun_wireless_black_headphones%2C_September_2024_17.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Earfun_wireless_black_headphones%2C_September_2024_24.jpg/500px-Earfun_wireless_black_headphones%2C_September_2024_24.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Headphones_1.jpg/500px-Headphones_1.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Headphones_3.jpg/500px-Headphones_3.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Headphones_on_desk.jpg/500px-Headphones_on_desk.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/2023_S%C5%82uchawki_JBL_TL0846_%281%29.jpg/500px-2023_S%C5%82uchawki_JBL_TL0846_%281%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/A_Headphone.jpg/120px-A_Headphone.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/20/AudioQuest_NightHawk_Carbon_headphones_%2834424584065%29.jpg/500px-AudioQuest_NightHawk_Carbon_headphones_%2834424584065%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/6/63/Headphones_on_white_background.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Headphones_on_wood_in_black_and_white_%28Unsplash%29.jpg/500px-Headphones_on_wood_in_black_and_white_%28Unsplash%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/JLab_Studio_Black_Headphones.jpg/500px-JLab_Studio_Black_Headphones.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/A_man_that_sells_phone_accessories.jpg/500px-A_man_that_sells_phone_accessories.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/A_phone_accessories_seller.jpg/500px-A_phone_accessories_seller.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/25/A_phone_holder.jpg/500px-A_phone_holder.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Advertisements_in_Austria_A1_Telekom_Austria_Group_Handytasche_Mobile_phone_accessories_01.JPG/500px-Advertisements_in_Austria_A1_Telekom_Austria_Group_Handytasche_Mobile_phone_accessories_01.JPG", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/Buying_and_selling_of_phone_accessories.jpg/500px-Buying_and_selling_of_phone_accessories.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Carts_with_phone_accessories.jpg/500px-Carts_with_phone_accessories.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/Mobile_phone_accessories_on_a_cart.jpg/500px-Mobile_phone_accessories_on_a_cart.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Mobile_phone_cage_in_high_school.jpg/500px-Mobile_phone_cage_in_high_school.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Mobile_phone_case.jpg/500px-Mobile_phone_case.jpg", "https://upload.wikimedia.org/wikipedia/commons/1/17/Phone-case.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/PhoneSpinner_3D_Model_Topview.png/500px-PhoneSpinner_3D_Model_Topview.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/PhoneSpinner_GridMesh.png/500px-PhoneSpinner_GridMesh.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/Cleaning_a_camera_LCD_before_applying_a_screen_protector.jpg/500px-Cleaning_a_camera_LCD_before_applying_a_screen_protector.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/Fischerkirche_%28window%29%2C_Born_a._Dar%C3%9F.jpg/500px-Fischerkirche_%28window%29%2C_Born_a._Dar%C3%9F.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Flipper_Zero_screen_protector_clear_display_films.jpg/500px-Flipper_Zero_screen_protector_clear_display_films.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bf/Galaxy_s4_screen_protector.jpeg/500px-Galaxy_s4_screen_protector.jpeg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/71/I7500_with_screen_protector.jpg/500px-I7500_with_screen_protector.jpg", "https://upload.wikimedia.org/wikipedia/commons/c/cd/IPhone_X.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/IPhone_with_Matte_Screen_Protector_vs._Plain_iPod.jpg/500px-IPhone_with_Matte_Screen_Protector_vs._Plain_iPod.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Librem5_Azdle_01_screen-protector_bottom.jpg/500px-Librem5_Azdle_01_screen-protector_bottom.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/Samsung_Galaxy_A04e_front_with_screen_protector.jpg/500px-Samsung_Galaxy_A04e_front_with_screen_protector.jpg", "https://upload.wikimedia.org/wikipedia/commons/9/94/Screen_protector.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Smartphone-with-a-scratched-protective-film.jpg/500px-Smartphone-with-a-scratched-protective-film.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/White_iPhone_4S_with_screen_protector_vs_iPhone_5S.jpg/500px-White_iPhone_4S_with_screen_protector_vs_iPhone_5S.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b8/%3DHeadphone.JPG/500px-%3DHeadphone.JPG", "https://upload.wikimedia.org/wikipedia/commons/6/67/Ea_rp_21_headphones.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/52/Headphone-dynamic-clay.png/500px-Headphone-dynamic-clay.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/Headphone-dynamic-color.png/500px-Headphone-dynamic-color.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Headphone-dynamic-gradient.png/500px-Headphone-dynamic-gradient.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/Headphone-dynamic-premium.png/500px-Headphone-dynamic-premium.png", "https://upload.wikimedia.org/wikipedia/commons/3/34/Headphones-2852336_640.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Headphones_with_glasses.JPG/500px-Headphones_with_glasses.JPG", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/16_MB_SD_Card%2C_Toshiba-2724.jpg/500px-16_MB_SD_Card%2C_Toshiba-2724.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/1_GB_SD_card%2C_board-1024.jpg/500px-1_GB_SD_card%2C_board-1024.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/1_GB_SD_card%2C_labelled_by_Agfa-1023.jpg/500px-1_GB_SD_card%2C_labelled_by_Agfa-1023.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/SAMSUNG_SD_CARD_PRO_PLUS.jpg/500px-SAMSUNG_SD_CARD_PRO_PLUS.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/SAMSUNG_SD_CARD_PRO_PLUS_%283%29.jpg/500px-SAMSUNG_SD_CARD_PRO_PLUS_%283%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/SAMSUNG_SD_CARD_PRO_PLUS_%284%29.jpg/500px-SAMSUNG_SD_CARD_PRO_PLUS_%284%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/SAMSUNG_SD_CARD_PRO_PLUS_256_GB_%282021_EDITION%29_FRONT.jpg/500px-SAMSUNG_SD_CARD_PRO_PLUS_256_GB_%282021_EDITION%29_FRONT.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/SAMSUNG_SD_CARD_PRO_PLUS_256_GB_%282021_EDITION%29_REAR.jpg/500px-SAMSUNG_SD_CARD_PRO_PLUS_256_GB_%282021_EDITION%29_REAR.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/SAMSUNG_SD_CARD_PRO_PLUS_512_GB_%282021_EDITION%29_FRONT.jpg/500px-SAMSUNG_SD_CARD_PRO_PLUS_512_GB_%282021_EDITION%29_FRONT.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/SAMSUNG_SD_CARD_PRO_PLUS_512_GB_%282021_EDITION%29_REAR.jpg/500px-SAMSUNG_SD_CARD_PRO_PLUS_512_GB_%282021_EDITION%29_REAR.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/SanDisk_128MB_SD_card.jpg/500px-SanDisk_128MB_SD_card.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Secure_digital_card_usb-adapter_1.jpg/500px-Secure_digital_card_usb-adapter_1.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Blood_Type_Phone_hand_holder_%28B%29.jpg/500px-Blood_Type_Phone_hand_holder_%28B%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/CMF_Phone_2_Pro_%28white%29_2025-05-08.jpg/500px-CMF_Phone_2_Pro_%28white%29_2025-05-08.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Cell_phone_tower%2C_Tilbury%2C_Ontario%2C_2026-09-07.jpg/500px-Cell_phone_tower%2C_Tilbury%2C_Ontario%2C_2026-09-07.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Corridor_power_socket_and_phone_holder_on_RW19K_553901_%2820231102220341%29.jpg/500px-Corridor_power_socket_and_phone_holder_on_RW19K_553901_%2820231102220341%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/DSC03185_Mobile_Phone_Base_Station%2C_Niederung_Leoben%2C_2026-02.jpg/500px-DSC03185_Mobile_Phone_Base_Station%2C_Niederung_Leoben%2C_2026-02.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9e/Holder_C440.JPG/500px-Holder_C440.JPG", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Holder_Hall.jpg/500px-Holder_Hall.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/IPhone_in_a_wooden_phone_holder_%2843636842001%29.jpg/500px-IPhone_in_a_wooden_phone_holder_%2843636842001%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9c/Man_talking_on_the_phone_in_Montr%C3%A9al-Pierre_Elliott_Trudeau_International_Airport_006.jpg/500px-Man_talking_on_the_phone_in_Montr%C3%A9al-Pierre_Elliott_Trudeau_International_Airport_006.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/Meerschaum_cigarette_holder_-_Stierch.jpg/500px-Meerschaum_cigarette_holder_-_Stierch.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/Mini_tripod_and_phone_holder.jpg/500px-Mini_tripod_and_phone_holder.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/8_%C5%9Al%C4%85ski_Festiwal_Nauki%2C_MCK%2C_Katowice%2C%2C_09.12.2024%2C_1236.jpg/500px-8_%C5%9Al%C4%85ski_Festiwal_Nauki%2C_MCK%2C_Katowice%2C%2C_09.12.2024%2C_1236.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/ABOK-582_and_Zeppelin_Bend.jpg/500px-ABOK-582_and_Zeppelin_Bend.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/At_GLAM_Wiki_2025_145.jpg/500px-At_GLAM_Wiki_2025_145.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/At_GLAM_Wiki_2025_183.jpg/500px-At_GLAM_Wiki_2025_183.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cd/CiftIpteDugne3Cesit.JPG/500px-CiftIpteDugne3Cesit.JPG", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/FirstAidItems.jpg/500px-FirstAidItems.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/79/Lanyard.JPG/500px-Lanyard.JPG", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Lanyard_%283379981636%29_%284%29.jpg/500px-Lanyard_%283379981636%29_%284%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c8/Lanyards_%283379980604%29_%282%29.jpg/500px-Lanyards_%283379980604%29_%282%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/MD_Day_at_DNC_0422_%2827993610634%29.jpg/500px-MD_Day_at_DNC_0422_%2827993610634%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/b/bc/Nokia_Xpressmusic_5220.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Phone_%26_Lanyard_03.png/500px-Phone_%26_Lanyard_03.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Gigaset_Wireless_Fast_Charger%2C_Winschoten_%282020%29_01.jpg/500px-Gigaset_Wireless_Fast_Charger%2C_Winschoten_%282020%29_01.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/Gigaset_Wireless_Fast_Charger%2C_Winschoten_%282020%29_02.jpg/500px-Gigaset_Wireless_Fast_Charger%2C_Winschoten_%282020%29_02.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/Inductive_charging_efficiency.jpg/500px-Inductive_charging_efficiency.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/Inductive_charging_of_LG_smartphone_%282%29.jpg/500px-Inductive_charging_of_LG_smartphone_%282%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/MagSafe_%28iPhone%29.png/500px-MagSafe_%28iPhone%29.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/01/MagSafe_and_USB-C_Cable_Charger_for_iPhone.jpg/500px-MagSafe_and_USB-C_Cable_Charger_for_iPhone.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Primove_Charging_Pad1_Markuskirche_Mannheim_Germany.jpg/500px-Primove_Charging_Pad1_Markuskirche_Mannheim_Germany.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Samsung_EP-P1300_wireless_charger_internals.jpg/500px-Samsung_EP-P1300_wireless_charger_internals.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Smartphone_induction_charger.jpg/500px-Smartphone_induction_charger.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e6/Wireless_Charger_charge_on_iPhone_14_Plus.jpg/500px-Wireless_Charger_charge_on_iPhone_14_Plus.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Wireless_Charger_white_front.jpg/500px-Wireless_Charger_white_front.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Wireless_Charger_white_rear.jpg/500px-Wireless_Charger_white_rear.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/Android_Wear_Smartwatch-_LG_G_Watch_%2815048721571%29.jpg/500px-Android_Wear_Smartwatch-_LG_G_Watch_%2815048721571%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Android_Wear_Smartwatch-_LG_G_Watch_%2815051419582%29.jpg/500px-Android_Wear_Smartwatch-_LG_G_Watch_%2815051419582%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Android_Wear_Smartwatch-_LG_G_Watch_%2815051421752%29.jpg/500px-Android_Wear_Smartwatch-_LG_G_Watch_%2815051421752%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a0/Android_Wear_Smartwatch-_LG_G_Watch_%2815051774155%29.jpg/500px-Android_Wear_Smartwatch-_LG_G_Watch_%2815051774155%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Black_Olio_Brown_Leather_Strap_Front.jpg/500px-Black_Olio_Brown_Leather_Strap_Front.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Huawei_Smartwatch_%28Band_4%29.jpg/500px-Huawei_Smartwatch_%28Band_4%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Huawei_Smartwatch_Fit_2.jpg/500px-Huawei_Smartwatch_Fit_2.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Huawei_Smartwatch_Fit_2_%281%29.jpg/500px-Huawei_Smartwatch_Fit_2_%281%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/3/31/LG_G_Watch_Smartwatch.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/LG%EC%A0%84%EC%9E%90%2C_%EC%84%B8%EA%B3%84_%EC%8A%A4%EB%A7%88%ED%8A%B8%EC%9B%8C%EC%B9%98_%EC%8B%9C%EC%9E%A5_%EB%B3%B8%EA%B2%A9_%EA%B3%B5%EB%9E%B5_-_14507399524.jpg/500px-LG%EC%A0%84%EC%9E%90%2C_%EC%84%B8%EA%B3%84_%EC%8A%A4%EB%A7%88%ED%8A%B8%EC%9B%8C%EC%B9%98_%EC%8B%9C%EC%9E%A5_%EB%B3%B8%EA%B2%A9_%EA%B3%B5%EB%9E%B5_-_14507399524.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/PineTime_smartwatch.jpg/500px-PineTime_smartwatch.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5f/Samsung_Galaxy_Gear_in_cradle.jpg/500px-Samsung_Galaxy_Gear_in_cradle.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Canon_LP-E17_%26_LP-E8_BATTERY_PACKS.jpg/500px-Canon_LP-E17_%26_LP-E8_BATTERY_PACKS.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Canon_LP-E17_BATTERY_PACK.jpg/500px-Canon_LP-E17_BATTERY_PACK.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/Canon_LP-E17_BATTERY_PACK_%282%29.jpg/500px-Canon_LP-E17_BATTERY_PACK_%282%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Canon_LP-E17_BATTERY_PACK_%283%29.jpg/500px-Canon_LP-E17_BATTERY_PACK_%283%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Canon_LP-E6NH_BATTERY_PACK%283%29.jpg/500px-Canon_LP-E6NH_BATTERY_PACK%283%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/Canon_LP-E8_BATTERY_PACK.jpg/500px-Canon_LP-E8_BATTERY_PACK.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/Canon_LP-EL_%26_LP-E6NH_BATTERY_PACK.jpg/500px-Canon_LP-EL_%26_LP-E6NH_BATTERY_PACK.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/Canon_LP-EL_%26_LP-E6NH_BATTERY_PACK_%282%29.jpg/500px-Canon_LP-EL_%26_LP-E6NH_BATTERY_PACK_%282%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Canon_LP-EL_BATTERY_PACK.jpg/500px-Canon_LP-EL_BATTERY_PACK.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Canon_LP-EL_BATTERY_PACK_%282%29.jpg/500px-Canon_LP-EL_BATTERY_PACK_%282%29.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/Lucid_battery_pack_-_detail.jpg/500px-Lucid_battery_pack_-_detail.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Lucid_battery_pack_01.jpg/500px-Lucid_battery_pack_01.jpg"];
const SEED_NAMES = {
  cable: ["كابل لايتنينج 1 متر", "كابل Type-C 60 وات", "كابل مايكرو 2 متر", "كابل شحن سريع 3 متر", "وصلة أوكس 1.5 متر", "كابل تايب سي مجدول"],
  charge: ["شاحن 20 وات", "شاحن 25 وات", "شاحن GaN 65 وات", "شاحن سيارة 30 وات", "رأس شاحن 33 وات", "شاحن متعدد المنافذ 40 وات"],
  spk: ["سبيكر بلوتوث صغير", "سبيكر محمول 10 وات", "ميكروفون لاسلكي", "سبيكر مقاوم للماء 5 وات"],
  buds: ["سماعة بلوتوث TWS", "سماعة رياضية مقاومة للماء", "سماعة بلوتوث للمكالمات"],
  audio: ["سماعة سلكية بصوت نقي", "سماعة أذن عازلة للضوضاء", "هيدست للمكالمات"],
  cases: ["جراب سيليكون شفاف", "جراب مقاوم للصدمات", "جراب جلد طبيعي", "كفر ماج سيف"],
  screens: ["سكرين حماية زجاج 9H", "سكرين برايفسي", "واقي شاشة مطفي"],
  headph: ["هيدفون بلوتوث", "هيدفون جيمنج", "هيدفون عازل للضوضاء"],
  memory: ["ميموري كارد 32 جيجا", "فلاشة 64 جيجا", "فلاشة 128 جيجا"],
  stands: ["حامل موبايل للسيارة", "ترايبود موبايل", "رينج لايت للتصوير", "حامل مكتبي"],
  neck: ["حبل موبايل معدني", "حبل موبايل جلد"],
  wireless: ["شاحن لاسلكي 15 وات", "ستاند شحن لاسلكي"],
  smart: ["ساعة سمارت", "سوار رياضي", "ساعة ذكية للأطفال"],
  power: ["باور بانك 10000", "باور بانك 20000", "باور بانك 30000 سريع"],
  mobiles: ["موبايل اقتصادي", "تابلت صغير"],
  misc: ["منظم كابلات", "حافظة سماعات", "عدسة موبايل"]
};
const SEED_PRICE = { cable: 85, charge: 210, spk: 350, buds: 480, audio: 160, cases: 90, screens: 60, headph: 520, memory: 240, stands: 130, neck: 45, wireless: 320, smart: 750, power: 420, mobiles: 3200, misc: 70 };
const SEED_EMOJI = { cable: "🔗", charge: "⚡", spk: "🔊", buds: "🎧", audio: "🎵", cases: "📱", screens: "🛡️", headph: "🎧", memory: "💾", stands: "🗜️", neck: "🧵", wireless: "🔌", smart: "⌚", power: "🔋", mobiles: "📲", misc: "📦" };

const seedCats = () => {
  const seen = {}, out = [];
  (C.products || []).forEach(p => { if (p.c && !seen[p.c]) { seen[p.c] = 1; out.push(p.c); } });
  if (!out.length) Object.keys(SEED_NAMES).forEach(k => { if (!seen[k]) { seen[k] = 1; out.push(k); } });
  return out;
};
const seedMaxId = () => {
  let m = 0;
  (C.products || []).forEach(p => { const v = +p.id; if (v > m) m = v; });
  return m;
};
const seedPlan = () => {
  const cats = seedCats();
  const per = Math.floor(SEED_N / cats.length);
  let rem = SEED_N - per * cats.length;
  return cats.map(c => { const n = per + (rem-- > 0 ? 1 : 0); return [c, n]; });
};
const seedBuild = () => {
  const plan = seedPlan(), docs = [];
  let id = seedMaxId() + 1;
  plan.forEach(pair => {
    const c = pair[0], n = pair[1];
    const names = SEED_NAMES[c] || [((window.CN || {})[c] || c) + " — موديل"];
    const base = SEED_PRICE[c] || 120;
    for (let i = 0; i < n; i++) {
      const nm = names[i % names.length];
      const tag = i < names.length ? "" : " " + (i < names.length * 2 ? "برو" : i < names.length * 3 ? "بلس" : "إصدار " + (Math.floor(i / names.length) + 1));
      const price = Math.round((base + (i % 7) * Math.round(base * 0.12)) / 5) * 5;
      docs.push({
        id: id++, n: nm + tag, p: price, o: i % 3 === 0 ? Math.round(price * 1.35 / 5) * 5 : null,
        c: c, e: SEED_EMOJI[c] || "📦", h: (i * 37) % 360,
        d: "منتج تجريبي من دفعة الـ200 — يتعدل أو يتمسح من تاب المنتجات.",
        s: 6 + (i * 5) % 60, m: 1 + (i % 4) * 2, active: true,
        img: (function (pool) { return pool.length ? pool[i % pool.length] : ""; })(SEED_IMG[c] && SEED_IMG[c].length ? SEED_IMG[c] : SEED_IMG_POOL),
        batch: SEED_BATCH
      });
    }
  });
  return docs;
};
const seedBox = () => $("seed-box");

window.ADM.seedAsk = () => {
  const plan = seedPlan(), box = seedBox();
  if (!box) return;
  const total = plan.reduce((a, b) => a + b[1], 0);
  box.innerHTML = '<div style="border:1px solid var(--ln);border-radius:14px;padding:12px;margin-top:10px">' +
    '<b style="display:block;margin-bottom:6px">تأكيد التوليد</b>' +
    '<div style="font-size:13px;margin-bottom:8px">هيتضاف <b>' + total + '</b> منتج جديد على ' + plan.length + ' قسم، وأول id جديد هيبدأ من <b>' + (seedMaxId() + 1) + '</b>.</div>' +
    '<div style="max-height:170px;overflow:auto;font-size:12px;margin-bottom:10px">' +
    plan.map(function (pair) { return '<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px dashed var(--ln)"><span>' + E(((window.CN || {})[pair[0]] || pair[0])) + '</span><b>' + pair[1] + '</b></div>'; }).join("") +
    '</div><div style="display:flex;gap:8px;flex-wrap:wrap">' +
    '<button class="b" type="button" onclick="ADM.seedGo()">أيوه، ولّد ' + total + ' منتج</button>' +
    '<button class="b2" type="button" onclick="ADM.seedCancel()">إلغاء</button></div></div>';
};
window.ADM.seedOne = () => { window.ADM.seedGo(); };
window.ADM.seedCancel = () => { const b = seedBox(); if (b) b.innerHTML = ""; };
window.ADM.seedGo = () => {
  const box = seedBox(); if (!box) return;
  const docs = seedBuild();
  box.innerHTML = '<div style="padding:10px;font-size:13px">جاري إضافة ' + docs.length + ' منتج…</div>';
  const b = DB.batch();
  docs.forEach(d => { b.set(DB.doc("products/" + d.id), d); });
  b.commit().then(() => {
    try { inv("products"); } catch (e) {}
    try { alog("product", "توليد دفعة " + SEED_BATCH + ": " + docs.length + " منتج"); flush(); } catch (e) {}
    box.innerHTML = '<div style="padding:10px;font-size:13px;color:#0C6B3D"><b>تم:</b> اتضاف ' + docs.length + ' منتج بعلامة ' + SEED_BATCH + '.</div>';
    asstToast("اتضاف " + docs.length + " منتج");
    try { refresh(); } catch (e) {}
  }).catch(e => {
    box.innerHTML = '<div style="padding:10px;font-size:13px;color:#B3261E">التوليد ماحصلش: ' + E((e && (e.code || e.message)) || "") + '</div>';
  });
};
window.ADM.seedDel = () => {
  const box = seedBox(); if (!box) return;
  box.innerHTML = '<div style="padding:10px;font-size:13px">بدور على دفعة ' + SEED_BATCH + '…</div>';
  DB.collection("products").where("batch", "==", SEED_BATCH).get().then(q => {
    if (q.empty) { box.innerHTML = '<div style="padding:10px;font-size:13px">مفيش دفعة ' + SEED_BATCH + ' موجودة.</div>'; return; }
    const refs = []; q.forEach(d => refs.push(d.ref));
    box.innerHTML = '<div style="padding:10px;font-size:13px">جاري حذف ' + refs.length + ' منتج…</div>';
    const chunks = [];
    for (let i = 0; i < refs.length; i += 400) chunks.push(refs.slice(i, i + 400));
    let done = 0;
    const step = k => {
      if (k >= chunks.length) {
        try { inv("products"); } catch (e) {}
        try { alog("product", "حذف دفعة " + SEED_BATCH + ": " + done + " منتج"); flush(); } catch (e) {}
        box.innerHTML = '<div style="padding:10px;font-size:13px;color:#0C6B3D"><b>تم:</b> اتحذف ' + done + ' منتج من دفعة ' + SEED_BATCH + '.</div>';
        asstToast("اتحذفت الدفعة");
        try { refresh(); } catch (e) {}
        return;
      }
      const b = DB.batch();
      chunks[k].forEach(ref => b.delete(ref));
      b.commit().then(() => { done += chunks[k].length; step(k + 1); })
        .catch(e => { box.innerHTML = '<div style="padding:10px;font-size:13px;color:#B3261E">الحذف ماحصلش: ' + E((e && e.code) || "") + '</div>'; });
    };
    step(0);
  }).catch(e => { box.innerHTML = '<div style="padding:10px;font-size:13px;color:#B3261E">مقدرتش أقرا الدفعة: ' + E((e && e.code) || "") + '</div>'; });
};

Object.assign(window.ADM, { seedAsk: window.ADM.seedAsk, seedGo: window.ADM.seedGo, seedDel: window.ADM.seedDel, seedCancel: window.ADM.seedCancel, seedOne: window.ADM.seedOne });

Object.assign(window.ADM, { asstClear: asstClear, asstLock: asstLock, asstSend: asstSend, asstQuick: asstQuick, asstApply: asstApply, asstSkip: asstSkip, asstConfirm: asstConfirm, asstCancelProp: asstCancelProp, asstCtx: asstCtx, asstPickImg: asstPickImg, asstImgClear: asstImgClear, asstOnFile: asstOnFile });
})();

})();


/* يحسب «الأكثر مبيعًا» من الطلبات الحقيقية (مش رقم ثابت) ويكتبه في stats/bestsellers
   عشان صف الأكثر مبيعًا في التطبيق يترتب بالمبيعات الفعلية. */
window.ADM.recalcBest = () => {
  if (!DB || !ME) return;
  toast("بحسب الأكثر مبيعًا من الطلبات…");
  DB.collection("orders").get().then(s => {
    const c = {}; let n = 0;
    s.forEach(d => {
      const o = d.data() || {};
      if (o.status === "canceled" || o.status === "cancelled") return;
      n++;
      (o.items || []).forEach(it => {
        if (!it || it.id == null) return;
        const k = String(it.id);
        c[k] = (c[k] || 0) + (Number(it.q) || 0);
      });
    });
    const ids = Object.keys(c).sort((x, y) => c[y] - c[x]).slice(0, 20);
    if (!ids.length) { toast("مفيش طلبات لسه، مفيش حاجة تتحدث"); return; }
    return DB.doc("stats/bestsellers").set({ ids, counts: c, orders: n, at: TS(), by: ME.name || "" })
      .then(() => toast("اتحدث صف الأكثر مبيعًا من " + N(n) + " طلب"));
  }).catch(e => toast("مقدرتش أحدّث: " + String((e && e.message) || e).slice(0, 60)));
};

window.ADM.sendPushAll = () => {
  const title = (gv("nt_t") || "").trim();
  const bodyTxt = (gv("nt_b") || "").trim();
  if (!title || !bodyTxt) { toast("اكتب العنوان والنص"); return; }
  if (!confirm("هيبعت إشعار لكل المستخدمين:\n" + title + "\n" + bodyTxt)) return;
  const tk = (window.omdaIdToken ? window.omdaIdToken() : (window.AU && AU.currentUser ? AU.currentUser.getIdToken() : Promise.resolve("")));
  Promise.resolve(tk).then(t => fetch("/api/push", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + t },
    body: JSON.stringify({ all: true, headings: { ar: title, en: title }, contents: { ar: bodyTxt, en: bodyTxt }, data: { kind: "broadcast" }, url: "/" })
  })).then(r => r.json().then(j => ({ ok: r.ok, status: r.status, j })))
    .then(x => {
      if (x.ok) toast("اتبعت — وصلت لـ " + N(x.j.recipients || 0) + " جهاز");
      else if (x.status === 501) toast("الإشعارات مش متظبطة على السيرفر لسه");
      else toast("مقدرتش أبعت (" + x.status + ")");
    }).catch(() => toast("مشكلة في الاتصال"));
};

window.ADM.enablePush = () => {
  try {
    if (!window.OneSignalDeferred) { toast("الإشعارات لسه بتتحمل، جرب تاني بعد شوية"); return; }
    OneSignalDeferred.push(async (OneSignal) => {
      try {
        await OneSignal.Notifications.requestPermission();
        if (window.ME && ME.uid) await OneSignal.login(String(ME.uid));
        toast("تمام — الإشعارات اتفعّلت على الجهاز ده");
      } catch (e) { toast("مقدرتش أفعّل الإشعارات"); }
    });
  } catch (e) { toast("مش متاح"); }
};
