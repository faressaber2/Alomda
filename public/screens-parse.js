/* تحليل اسم الاسكرين → شركة + موديل. ملف مستقل عشان admin.js يفضل تحت حد الحجم. */
(function(){
if(window.__spInit)return; window.__spInit=1;
function boot(){
var E=window.E||function(s){return String(s==null?"":s)};
/* ===== تحليل اسم الاسكرين: شركة + موديل (مطابقة قوية) ===== */
const SCR_AR_D="٠١٢٣٤٥٦٧٨٩", SCR_AR_D2="۰۱۲۳۴۵۶۷۸۹";
const scrNorm=s=>{let t=String(s||"");
  t=t.replace(/[٠-٩]/g,c=>String(SCR_AR_D.indexOf(c))).replace(/[۰-۹]/g,c=>String(SCR_AR_D2.indexOf(c)));
  t=t.replace(/[\u064B-\u0652\u0640]/g,"");
  t=t.replace(/[أإآٱ]/g,"ا").replace(/[ىئ]/g,"ي").replace(/ؤ/g,"و").replace(/ة/g,"ه").replace(/ء/g,"");
  t=t.replace(/\+/g," plus ").toLowerCase();
  t=t.replace(/نوفا/g,"nova").replace(/نوت/g,"note").replace(/رينو/g,"reno")
     .replace(/سبارك/g,"spark").replace(/كامون/g,"camon").replace(/بوفا/g,"pova")
     .replace(/هوت/g,"hot").replace(/سمارت/g,"smart").replace(/ريد\s*مي/g,"redmi")
     .replace(/بوكو/g,"poco").replace(/برو/g,"pro").replace(/بلاس/g,"plus")
     .replace(/ماكس/g,"max").replace(/الترا/g,"ultra").replace(/لايت/g,"lite")
     .replace(/جالاكس[يى]|جلاكس[يى]|جلكس[يى]/g,"galaxy")
   .replace(/(^| )(اكس|إكس|آكس)( |$)/g,"$1x$3")
   .replace(/(^| )(اس|إس|آس)( |$)/g,"$1s$3")
   .replace(/(^| )ا(?= |$)/g,"$1a").replace(/(^| )ا(?=[0-9])/g,"$1a");
  t=t.replace(/[^\w\u0600-\u06FF]+/g," ").replace(/\s+/g," ").trim();
  return t;};
const SCR_BRANDS=[
  {id:"samsung",k:["samsung","سامسونج","سامسونغ","سامسونك","سمسونج","samsng","samsong"]},
  {id:"oppo",k:["oppo","اوبو","opoo","opo"]},
  {id:"realme",k:["realme","ريلمي","ريلمى","ريل مي","رلي مي","ريل مى","رلي مى","ريال مي","realmi","realm"]},
  {id:"xiaomi",k:["xiaomi","شاومي","شياومي","شاومى","شوومي","mi","مى","xiaom"]},
  {id:"xiaomi",k:["poco","بوكو","بوكو","poko"]},
  {id:"xiaomi",k:["redmi","ريدمي","ريد مى","redmi","redmii"]},
  {id:"huawei",k:["huawei","هواوي","هواوى","هواوى","هواو"]},
  {id:"honor",k:["honor","هونر","هنر","honnor"]},
  {id:"vivo",k:["vivo","فيفو","فيڤو","vivoo"]},
  {id:"infinix",k:["infinix","انفينيكس","إنفينكس","انفنكس","infinx"]},
  {id:"tecno",k:["tecno","تكنو","تكنا","tekno"]},
  {id:"apple",k:["apple","iphone","ايفون","آيفون","ايفن","iphon","ابل"]},
  {id:"nokia",k:["nokia","نوكيا","نوكياء"]}
];
const SCR_SUF=new Set(["5g","4g","lte"]);
const SCR_BRAND_TOK=new Set(["samsung","galaxy","oppo","realme","xiaomi","redmi","poco","huawei","honor","vivo","infinix","tecno","apple","iphone","nokia","mi"]);
const scrToks=s=>scrNorm(s).split(" ").filter(Boolean);
const scrNoSuf=ts=>ts.filter(t=>!SCR_SUF.has(t));
const scrLev=(a,b)=>{const m=a.length,n=b.length;if(!m)return n;if(!n)return m;
  const d=[];for(let i=0;i<=m;i++){d[i]=[i];}for(let j=0;j<=n;j++){d[0][j]=j;}
  for(let i=1;i<=m;i++){for(let j=1;j<=n;j++){
    const c=a[i-1]===b[j-1]?0:1;
    d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+c);
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);
  }}
  return d[m][n];};
const scrSortCh=s=>s.replace(/[^a-z0-9]/g,"").split("").sort().join("");
const scrBrandsList=()=>((window.OMDA_SCREENS||{}).brands||[]);
const scrModelsOf=bid=>{const b=scrBrandsList().find(x=>x.id===bid);const out=new Set();
  if(b){(b.groups||[]).forEach(g=>(g.sets||[]).forEach(st=>st.forEach(m=>out.add(m))))}
  const raw=(((window.OMDA_EXTRA||{}).brands)||{})[bid]||"";
  raw.split(";").filter(Boolean).forEach(t=>out.add(t.split("|")[0]));
  return [...out];};
const scrAllModels=()=>{const out=[];scrBrandsList().forEach(b=>scrModelsOf(b.id).forEach(m=>out.push({bd:b.id,m})));return out;};
const scrDetectBrand=t=>{let bd="",len=0,bk="",alt="";
  SCR_BRANDS.forEach(e=>e.k.forEach(k=>{const n=scrNorm(k);if(!n)return;
    if(/[^\x00-\x7F]/.test(n)&&n.length<3)return;   /* مفتاح عربي قصير جدًا (مي) بيخطف ماركات تانية */
    const re=new RegExp("(^| )"+n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"( |$)");
    if(re.test(t)&&n.length>len){bd=e.id;len=n.length;bk=n}
    const kns=n.replace(/ /g,"");
    if(kns!==n&&kns.length>len&&t.split(" ").indexOf(kns)>=0){bd=e.id;len=kns.length;bk=kns}}));
  if(!bd){ /* مرادفات مولّدة (Samsng / Oppp / Xaimoi / Techno) */
    const toks=t.split(" ");
    for(let i=0;i<toks.length&&i<3;i++){
      const v=SCR_BVAR.get(toks[i]);
      if(v){bd=v;len=toks[i].length;bk=toks[i];break}
      if(i+1<toks.length){                       /* مفتاح عربي من كلمتين: ريل مي */
        const two=toks[i]+" "+toks[i+1], v2=SCR_BVAR.get(two);
        if(v2){bd=v2;len=two.length;bk=two;break}
      }
    }
  }
  if(bd&&len<=6){ /* الماركة مكتوبة بغلطة في أول كلمة (Xiaoim / شاوىم) — أول كلمة أصدق من مفتاح جوّه الاسم */
    const f1=t.split(" ")[0]||"";
    SCR_BRANDS.forEach(e=>e.k.forEach(k=>{const n=scrNorm(k);if(n.length<3)return;
      if(scrLev(f1,n)<=1&&n.length>len){bd=e.id;len=n.length;bk=f1;alt=""}}));
  }
  if(!bd){ /* اسم ملزوق بالماركة: OPPOA5 */
    SCR_BRANDS.forEach(e=>e.k.forEach(k=>{const n=scrNorm(k);
      if(n.length>2&&t.indexOf(n)===0&&n.length>len){
        const ft=t.split(" ")[0], tail=ft.slice(n.length);
        bd=e.id;len=n.length;bk=n;if(tail.length&&tail.length<=3)alt=ft}}));
  }
  if(!bd){ /* أول كلمات قريبة من اسم ماركة (OPP / opo / xoco) */
    const first=t.split(" ")[0]||"";
    SCR_BRANDS.forEach(e=>e.k.forEach(k=>{const n=scrNorm(k);if(n.length<3)return;
      const d=scrLev(first,n);if(d<=1&&n.length>len){bd=e.id;len=n.length;bk=first}}));
  }
  if(!bd){ /* أخطاء كتابة في أول كلمة بس (اسم الماركة بييجي في الأول) */
    const toks=(t.split(" ")[0]||"").length>2?[t.split(" ")[0]]:[];
    SCR_BRANDS.forEach(e=>e.k.forEach(k=>{const n=scrNorm(k);if(n.length<3)return;
      toks.forEach(tk=>{const d=scrLev(tk,n);
        if(d<=2&&(n.length-d)>len){bd=e.id;len=n.length-d;bk=tk}})}));
  }
  return {bd,consumed:len,key:bk,alt:alt};};
/* طيّ صوتي/بصري: الحروف اللي بتتشابه في السمع والكتابة بتتحول لحرف واحد */
const scrFold=s=>s.replace(/[bp]/g,"p").replace(/[fv]/g,"f").replace(/[iey]/g,"i").replace(/[ou]/g,"o")
  .replace(/0/g,"o").replace(/1/g,"l").replace(/[sz]/g,"s").replace(/[ck]/g,"k").replace(/[td]/g,"t")
  .replace(/[mn]/g,"n").replace(/[gj]/g,"k").replace(/q/g,"k").replace(/x/g,"ks").replace(/w/g,"v");
/* قاموس مرادفات ماركات مولّد: حذف حرف · تكرار حرف · قلب حرفين · حرف صوتي/بصري متشابه */
const SCR_SIM={a:"eiou",e:"aeiou",i:"ey",o:"ou",u:"o",b:"p",p:"b",c:"k",k:"c",s:"z",z:"s",f:"v",v:"f",
  m:"n",n:"m",t:"d",d:"t",l:"i",r:"l",y:"i",g:"j",j:"g",w:"v",q:"k",x:"s"};
const SCR_BVAR=(function(){var m=new Map();
  SCR_BRANDS.forEach(function(e){e.k.forEach(function(k){var n=scrNorm(k);
    if(n.length<4)return;
    var add=function(v){if(v&&v!==n&&!m.has(v))m.set(v,e.id)};
    if(/[\u0600-\u06FF]/.test(n)){        /* عربي: حذف/تكرار/قلب حرف */
      for(var q=0;q<n.length;q++){
        add(n.slice(0,q)+n.slice(q+1));
        add(n.slice(0,q)+n[q]+n[q]+n.slice(q+1));
        if(q<n.length-1)add(n.slice(0,q)+n[q+1]+n[q]+n.slice(q+2));
      }
      return;
    }
    if(/[^a-z]/.test(n))return;
    for(var i=0;i<n.length;i++){
      add(n.slice(0,i)+n.slice(i+1));                       /* حذف حرف */
      add(n.slice(0,i)+n[i]+n[i]+n.slice(i+1));             /* تكرار حرف */
      if(i<n.length-1)add(n.slice(0,i)+n[i+1]+n[i]+n.slice(i+2));  /* قلب حرفين */
      var subs=SCR_SIM[n[i]]||"";
      for(var j=0;j<subs.length;j++)add(n.slice(0,i)+subs[j]+n.slice(i+1)); /* حرف متشابه */
    }
  })});
  return m;})();
const SCR_NOISE=new Set(["9d","11d","9h","25d","5d","حمايه","زجاج","شاشه","فول","جلو","سكرين","اسكرين","screen","glass","protector","tempered","full","glue","hd","nanо"]);
const scrAlnum=a=>a.join("").replace(/[^a-z0-9]/g,"");
const scrCore=a=>scrAlnum(a.filter(t=>!SCR_NOISE.has(t)));
/* لواحق الموديل: وزن ثانوي — الموديل اللي بيحتفظ باللاحقة اللي في الاسم بيكسب */
const SCR_SUF2=new Set(["pro","plus","max","ultra","lite","mini","fe","prime","neo","power","play","note","se","gt"]);
const SCR_SUFALL=new Set([...SCR_SUF,...SCR_SUF2]);
const scrSufOf=toks=>{const out=new Set();
  toks.forEach(t=>{
    if(SCR_SUFALL.has(t)){out.add(t);return}
    if(t.length<2||/^[0-9]+$/.test(t))return;
    for(const sf of SCR_SUFALL){
      if(scrSortCh(t)===scrSortCh(sf)||scrLev(t,sf)<=1){out.add(sf);return}
    }
  });
  return out;};
const scrSortToks=a=>a.map(t=>t.split("").sort().join("")).join("");
const scrHasD=s=>/[0-9]/.test(s), scrHasL=s=>/[a-z]/.test(s);
const scrScoreBase=(cand,restToks,fullToks)=>{const ct=scrToks(cand);if(!ct.length)return 0;
  /* بوابة بنيوية: لو الموديل فيه حرف ورقم، لازم الجزء اللي في الاسم فيه الاتنين كمان */
  const cA=scrAlnum(ct);
  let qA=scrCore(restToks);
  const qA1=scrAlnum(restToks.filter(t=>/[a-z0-9]/.test(t)));
  if(!(scrHasL(qA)&&scrHasD(qA))&&scrHasL(qA1)&&scrHasD(qA1))qA=qA1;   /* X 5d = X5d */
  const qG=scrCore(fullToks||restToks);
  if(!qA&&!qG)return 0;
  if(scrHasL(cA)&&scrHasD(cA)&&!(scrHasL(qG)&&scrHasD(qG)))return 0;
  /* مطابقة مضغوطة: «A 5» = «A5» = «a5» حتى لو المسافة اتشالت أو الحروف اتلغبطت */
  if(cA===qA)return 1;
  /* نفس الكلمات بترتيب مختلف: بنحسبها بمسافة الحروف مش بالتساوي الأعمى */
  const dl=scrLev(cA,qA);
  if(cA.length>=4&&dl<=1)return 0.93;
  if(cA.length>=6&&dl<=2)return 0.82;
  if(qA.length===cA.length+1&&qA.slice(1)===cA)return 0.9;   /* حرف زايد من اسم الماركة الملزوق */
  const bTok=ct.filter(t=>SCR_BRAND_TOK.has(t));
  const qSet=new Set(restToks);
  const noBrand=ct.filter(t=>!SCR_BRAND_TOK.has(t));
  const variants=[[ct,0],[scrNoSuf(ct),1]];
  if(noBrand.length&&noBrand.length<ct.length){variants.push([noBrand,0]);variants.push([scrNoSuf(noBrand),1]);}
  let best=0;
  variants.forEach(([v,stripped])=>{
    const need=v.join(" ");
    for(let w=v.length-1;w<=v.length+1;w++){
      for(let i=0;i+w<=restToks.length;i++){
        const win=restToks.slice(i,i+w).join(" ");
        if(!win)continue;
        let sc=0;
        if(win===need)sc=1;
        else if(need.indexOf(win+" ")===0&&w>=2)sc=0.62+0.3*(win.length/need.length);  /* اسم مختصر لاسم أطول (كلمتين على الأقل) */
        else{const L=Math.max(need.length,win.length);const d=scrLev(win,need);sc=1-d/L;}
        if(sc>0)sc-=stripped?0.002:0;
        if(sc>best)best=sc;
      }
    }
  });
  return best;};
/* البوابة البنيوية: لو الموديل فيه حرف ورقم، لازم الاسم كله فيه الاتنين */
const scrGate=(cand,restToks,fullToks)=>{const ct=scrToks(cand);if(!ct.length)return false;
  const cA=scrAlnum(ct), qG=scrCore(fullToks||restToks);
  if(!qG)return false;
  if(scrHasL(cA)&&scrHasD(cA)&&!(scrHasL(qG)&&scrHasD(qG)))return false;
  return true;};
const scrNoSufS=x=>x.replace(/(?<=[0-9])(5g|4g|lte)$/,"");   /* بس لو اللاحقة جاية بعد رقم: A54 5G مش Lite */
/* الدرجة: قرب الحروف (Damerau) + وزن ثانوي للواحق والكلمات والأرقام */
const scrScoreModel=(cand,restToks,fullToks)=>{
  const ct=scrToks(cand);if(!ct.length)return 0;
  if(!scrGate(cand,restToks,fullToks))return 0;
  const qA0=scrCore(restToks);
  const qA1=scrAlnum(restToks.filter(t=>/[a-z0-9]/.test(t)));
  const qAs=[];if(qA0)qAs.push([qA0,0]);if(qA1&&qA1!==qA0)qAs.push([qA1,0]);
  const qNB=scrAlnum(restToks.filter(t=>/[a-z0-9]/.test(t)&&!SCR_BRAND_TOK.has(t)));
  if(qNB&&!qAs.some(x=>x[0]===qNB))qAs.push([qNB,0]);
  if(!qAs.length)return 0;
  /* سرعة: لو الاسم مطابق بالحرف خلاص، مفيش داعي نلف على كل الاحتمالات */
  if(qAs.some(x=>x[0]===scrAlnum(ct)))return 1.07;
  const qc=restToks.filter(t=>/[a-z0-9]/.test(t)&&!SCR_NOISE.has(t));
  const ccAll=ct.filter(t=>/[a-z0-9]/.test(t));
  const nb=ct.filter(t=>!SCR_BRAND_TOK.has(t));
  const variants=[ct];
  if(nb.length&&nb.length<ct.length)variants.push(nb);
  const sufQ=scrSufOf(restToks);
  let best=0;
  variants.forEach(v=>{
    const cA=scrAlnum(v), cB=scrNoSufS(cA), cc=v.filter(t=>/[a-z0-9]/.test(t));
    qAs.forEach(([qA,pen])=>{
      const qB=scrNoSufS(qA);
      if(Math.abs(cB.length-qB.length)>3)return;      /* فرق طول كبير: مش مرشح أصلًا */
      const L=(Math.max(cB.length,qB.length)||1)+2;
      let sc=1-scrLev(cB,qB)/L;
      if(cB===qB)sc+=0.02;
      if(cA.length===qA.length)sc+=0.01;          /* نفس عدد الحروف = أقرب للاسم المكتوب */
      if(cA===qA)sc+=0.05;
      /* كل كلمة في الاسم ليها كلمة في الموديل (بحروف ملخبطة) */
      if(qc.length===cc.length&&qc.length){
        const pool2=cc.slice();let all=true;
        qc.forEach(t=>{const k=pool2.findIndex(x=>x===t||scrSortCh(x)===scrSortCh(t)||scrLev(x,t)<=1);
          if(k<0)all=false;else pool2.splice(k,1)});
        if(all)sc+=0.02;
      }
      const sufC=scrSufOf(v);
      if(sufQ.size){
        let hit=0;sufQ.forEach(sf=>{if(sufC.has(sf))hit++});
        sc+=0.06*(hit/sufQ.size)-0.06;              /* اللاحقة محفوظة +0.06 · ضايعة -0.06 */
        sufC.forEach(sf=>{if(!sufQ.has(sf))sc-=0.02});
      }
      const dq=(qA.match(/[0-9]+/g)||[]).join(""), dc=(cA.match(/[0-9]+/g)||[]).join("");
      if(dq&&dc&&dq!==dc&&dq.length>=4&&scrSortCh(dq)===scrSortCh(dc))sc+=0.03;   /* 2200 = 2020 */
      let miss=0;qc.forEach(t=>{
        if(cA.indexOf(t)>=0)return;
        if(ccAll.some(x=>scrSortCh(x)===scrSortCh(t)||scrLev(x,t)<=1))return;
        miss++});
      if(miss)sc-=Math.min(miss*0.05,0.15);
      sc+=pen;
      const dd=scrLev(cB,qB);
      const dq1=(qA.match(/[0-9]+/g)||[]).join(""), dc1=(cA.match(/[0-9]+/g)||[]).join("");
      /* [تعديل مقصود عن الأصل] مطابقة الأرقام بقت شرط: لو رقم الموديل في الاسم مش موجود في المرشّح
         (ولا هو بادئة له) يبقى المرشّح غلط — بنرفضه خالص بدل ما نديله ٠٫٨٥.
         كده «نوت ٣٠» مش هتتحوّل لـ Note 10، مع السماح بـ «A54» ← «A54 5G» و«2200» ← «2020». */
      const numOk=!dq1||!dc1||dq1===dc1||dc1.indexOf(dq1)===0||dq1.indexOf(dc1)===0||scrSortCh(dq1)===scrSortCh(dc1);
      if(dd>2)sc=Math.min(sc,0.85);
      if(!numOk)sc=0;
      if(sc>best)best=sc;
    });
  });
  if(best>1.12)best=1.12; if(best<0)best=0;
  return best;};
const scrParseName=name=>{const t=scrNorm(name);
  if(!t)return{bd:"",md:"",best:[],conf:0};
  const det=scrDetectBrand(t);
  const bd=det.bd;
  const fullToks=t.split(" ").filter(Boolean);
  const rests=[];
  [det.key,det.alt].forEach(k=>{if(!k)return;
    const r=t.replace(k," ").replace(/\s+/g," ").trim();
    if(r&&rests.indexOf(r)<0)rests.push(r)});
  if(!rests.length)rests.push(t);
  const restToks=rests[0].split(" ").filter(Boolean);
  const pool=bd?scrModelsOf(bd).map(m=>({bd,m})):scrAllModels();
  const bestSc=o=>{let b=0;rests.forEach((r,i)=>{const v=scrScoreModel(o.m,r.split(" ").filter(Boolean),fullToks)-i*0.04;if(v>b)b=v});return b};
  const scored=pool.map(o=>({...o,sc:bestSc(o)})).filter(x=>x.sc>=0.78)
    .sort((a,b)=>Math.abs(a.sc-b.sc)>0.02?b.sc-a.sc:(scrToks(b.m).length-scrToks(a.m).length)||b.sc-a.sc||a.m.length-b.m.length).slice(0,3);
  /* [تعديل مقصود عن الأصل] لو الاسم مش في الدليل، بنستخرج الموديل من الاسم بقواعد بدل ما نرجّع فاضي */
  if(!scored.length){
    let g=scrGuessModel(name)||"";
    if(!g){
      /* الاسم رقم لوحده (مثال: «ايفون 15») — نستخدم أشهر بادئة عند نفس الشركة في الدليل */
      const nums=(t.replace(det.key||""," ").match(/[0-9]+/g)||[]).join(" ");
      if(nums&&bd){const cnt={};scrModelsOf(bd).forEach(m=>{const w=String(m).split(" ")[0];cnt[w]=(cnt[w]||0)+1});
        const top=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];g=top?top+" "+nums:nums}
      else if(nums)g=nums;
    }
    /* تنسيق الاسم زي الدليل: أول حرف كبير في كل كلمة */
    g=String(g).replace(/\S+/g,w=>w===w.toLowerCase()?w.charAt(0).toUpperCase()+w.slice(1):w);
    return {bd:bd,md:g,best:[],conf:0,guess:1};}
  return {bd:bd||scored[0].bd,md:scored[0].m,best:scored,conf:scored[0].sc};};
/* لو الاسم مش موجود في الداتا: نستخرج الموديل من النص بقواعد (حرف السيريز + رقم + لاحقة) */
const scrGuessModel=(name)=>{
  const t=scrNorm(name); if(!t)return "";
  const det=scrDetectBrand(t);
  const rest=(det.key?t.replace(det.key," "):t).split(" ").filter(x=>x&&!SCR_NOISE.has(x));
  const out=[];let got=false;
  for(let i=0;i<rest.length;i++){
    const w=rest[i];
    if(!/[a-z0-9]/.test(w))continue;
    const hasL=/[a-z]/.test(w), hasD=/[0-9]/.test(w);
    if(!got&&hasD){
      let base=w;
      if(!hasL&&out.length&&/^[a-z]$/.test(out[out.length-1]))base=out.pop()+w;   /* A 54 */
      out.push(base);got=true;continue;
    }
    if(got){ if(SCR_SUFALL.has(w)||SCR_SUF.has(w)){out.push(w);continue} break }
    if(!got&&hasL&&!hasD&&w.length===1&&i+1<rest.length&&/^[0-9]/.test(rest[i+1]))continue; /* حرف سيريز لوحده */
    if(!got&&hasL&&!hasD){out.push(w);continue}
  }
  let g=out.join(" ").trim();
  if(!g)return "";
  if(!/[a-z]/i.test(g)||!/[0-9]/.test(g))return "";     /* لازم حرف ورقم */
  g=g.replace(/\b([a-z])(?=[0-9])/g,function(m){return m.toUpperCase()});   /* A99 */
  g=g.replace(/\b([0-9]+)([a-z])\b/g,function(m,a,b){return a+b.toUpperCase()});
  return g;
};
const scrDatalist=()=>{const dl=$("s_mdl");if(!dl)return;const bd=gv("s_bd")||"";
  dl.innerHTML=scrModelsOf(bd).sort().map(m=>`<option value="${E(m)}"></option>`).join("")};
const scrSuggest=r=>{const box=$("s_sug");if(box)box.innerHTML="";};
const scrHint=()=>{const md=(gv("s_md")||"").trim(),h=$("s_hint");if(!h)return;
  if(gv("s_bd")==="apple"){h.textContent="موديل آيفون — مش متاح في قسم الاسكرينات";h.style.color="#b54708";return}
  if(!md){h.textContent="مش متأكد من الموديل — اكتبه بنفسك";h.style.color="#b54708";return}
  if(window.__scrNew){h.textContent="موديل جديد — مش في الداتا · هيتحفظ ويرتبط بالمنتج";h.style.color="#b54708";return}
  const bd=gv("s_bd")||"",L=scrModelsOf(bd);
  const ok=L.some(m=>scrNorm(m)===scrNorm(md));
  h.textContent=ok?"✅ الموديل موجود في الداتا":"مش لاقي الموديل ده في الداتا — تقدر تسيبه زي ما هو";
  h.style.color=ok?"#067647":"#b54708";};

/* تصدير منطق البارسر للبحث في صفحة الاسكرينات (بعد ما كل الدوال اتعرّفت، وقبل شرط لوحة الأدمن) */
try{window.SCRP={parse:scrParseName,score:scrScoreModel,norm:scrNorm,alnum:scrAlnum,
  models:scrModelsOf,detect:scrDetectBrand,brands:scrBrandsList,guess:scrGuessModel};}catch(e){}
if(!window.ADM){return setTimeout(boot,300)}
/* --- ربط بالواجهة: نضيف حقول الشركة/الموديل جوه مودال الاسكرين بعد ما يفتح --- */
function $(id){return document.getElementById(id)}
function gv(id){var el=$(id);return el?String(el.value||""):""}
var origM=window.ADM.scrM;
window.ADM.scrM=function(id){origM(id);setTimeout(bindFields,40)};
function bindFields(){
  var n=$("s_n"); if(!n||$("s_bd"))return;
  var wrap=document.createElement("div");
  wrap.innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px">'
   +'<div id="s_bd_ro" style="display:flex;align-items:center;justify-content:space-between;border:1px solid #d8dce5;border-radius:12px;padding:10px 12px;background:#f6f7fa;font:inherit;font-weight:700">—</div><input type="hidden" id="s_bd">'
   +'<label>الموديل<input id="s_md" list="s_mdl" placeholder="A56 5G"></label></div>'
   +'<div id="s_bd_txt" style="margin-top:6px;font-size:12.5px;font-weight:700"></div>'
   +'<datalist id="s_mdl"></datalist><small id="s_hint" class="mut" style="display:block;margin-top:6px"></small>'
   +'<div id="s_sug" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px"></div>';
  n.parentNode.parentNode.insertBefore(wrap,n.parentNode.nextSibling);
  n.addEventListener("input",function(){doParse(n.value)});

  $("s_bd").addEventListener("change",function(){
    var bd=$("s_bd").value, nm=$("s_n").value;
    if(bd&&nm){var r=scrParseName(nm);var best=scrBestFor(bd,nm);if($("s_md"))$("s_md").value=best||"";scrDatalist();scrHint()}
    else{scrDatalist();scrHint()}
    paintBrand();
  });
  $("s_md").addEventListener("change",scrHint);
  if(n.value)doParse(n.value);
}
/* سعر الاسكرينة الجماعي: خانة + زرار يطبّق على كل منتجات قسم screens */
function injectBulk(){
  if(document.getElementById("scr_bulk"))return;
  var btn=null,bs=document.querySelectorAll("button");
  for(var i=0;i<bs.length;i++){if((bs[i].textContent||"").indexOf("اسكرين جديد")>=0){btn=bs[i];break}}
  if(!btn||!btn.parentNode)return;
  var box=document.createElement("div");
  box.id="scr_bulk";
  box.style.cssText="display:flex;gap:8px;align-items:center;margin:8px 0;flex-wrap:wrap";
  box.innerHTML='<label style="font-weight:700;font-size:13px">سعر الاسكرينة'
    +'<input id="scr_bulk_p" type="number" min="0" step="1" value="" placeholder="مثال: 75" style="width:110px;margin-inline-start:6px;padding:8px;border:1px solid #d8dce5;border-radius:10px;font:inherit"></label>'
    +'<button id="scr_bulk_go" style="padding:9px 14px;border-radius:10px;border:0;background:#111;color:#fff;font-weight:800;font:inherit">طبّق على كل الاسكرينات</button>'
    +'<small id="scr_bulk_msg" style="color:#667085;font-weight:700"></small>';
  btn.parentNode.insertBefore(box,btn);
  document.getElementById("scr_bulk_go").onclick=function(){
    var raw=String(document.getElementById("scr_bulk_p").value||"").trim();
    var msg=document.getElementById("scr_bulk_msg");
    if(!raw||isNaN(Number(raw))||Number(raw)<=0){msg.textContent="اكتب سعر أول";return}
    var v=Number(raw);
    var P=(window.P||[]).filter(function(x){return x&&x.c==="screens"});
    if(!P.length){msg.textContent="مفيش اسكرينات";return}
    msg.textContent="جاري التطبيق على "+P.length+" اسكرين…";
    var ok=0,left=P.length;
    P.forEach(function(pr){
      window.DB.doc("products/"+pr.id).update({p:v}).then(function(){pr.p=v;ok++}).catch(function(){}).then(function(){
        left--; if(!left)msg.textContent="اتطبق على "+ok+" من "+P.length+" اسكرين";
      });
    });
  };
}
setInterval(injectBulk,1500);
function paintBrand(){
  var el=$("s_bd_ro"); if(!el)return;
  var bd=$("s_bd")?$("s_bd").value:"";
  var bb=scrBrandsList().find(function(x){return x.id===bd});
  if(bb){el.textContent=(bb.name||"")+" · "+(bb.en||"");el.style.color="#111";}
  else{el.textContent="الشركة مش معروفة";el.style.color="#b42318";}
}
function scrBestFor(bd,name){
  var t=scrNorm(name), det=scrDetectBrand(t);
  var rest=det.consumed?t.replace(new RegExp("(^| )"+scrNorm((SCR_BRANDS.find(function(e){return e.id===det.bd})||{k:[""]}).k.find(function(k){var n=scrNorm(k);return n&&t.includes(n)})||"")+"( |$)")," ").replace(/\s+/g," ").trim():t;
  var toks=rest.split(" ").filter(Boolean);
  var best="",bs=0;
  scrModelsOf(bd).forEach(function(m){var sc=scrScoreModel(m,toks,t.split(" ").filter(Boolean));if(sc>bs){bs=sc;best=m}});
  return bs>=0.9?best:"";
}
function doParse(v){
  var r=scrParseName(v);
  if($("s_bd")&&r.bd)$("s_bd").value=r.bd;
  var g="";
  if($("s_md")){
    if(r.conf>=0.9&&r.md){$("s_md").value=r.md;window.__scrNew=0}
    else{g=scrGuessModel(v);$("s_md").value=g;window.__scrNew=g?1:0}
  }
  scrDatalist();scrSuggest(r);scrHint();paintBrand();
}
window.ADM.scrPick=function(bd,md){if($("s_bd"))$("s_bd").value=bd;if($("s_md"))$("s_md").value=md;scrDatalist();scrHint()};
/* --- الحفظ: نضيف الشركة والموديل والربط cm على المنتج بعد الحفظ العادي --- */
var origS=window.ADM.scrSave;
window.ADM.scrSave=function(id){
  var bd=gv("s_bd"), md=gv("s_md"), nm=gv("s_n");
  origS(id);
  if(!md)return;
  setTimeout(function(){
    try{
      var P=(window.C&&window.C.products)||[];
      /* نربط بنفس المنتج اللي اتفتح في المحرر (id) — والاسم بديل احتياطي بس */
      var p=(id?P.filter(function(x){return x&&String(x.id)===String(id)})[0]:null)
        || P.filter(function(x){return x&&String(x.n||"")===nm}).sort(function(a,b){return (b.id||0)-(a.id||0)})[0];
      if(!p||!p.id)return;
      var patch={bd:bd,md:md,cm:md};
      window.DB.doc("products/"+p.id).update(patch).then(function(){
        p.bd=bd;p.md=md;p.cm=md;
        try{window.toast&&window.toast("اتحفظ واتربط بالموديل")}catch(e){}
      }).catch(function(){});
    }catch(e){}
  },900);
};
}
boot();
})();
