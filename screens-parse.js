/* تحليل اسم الاسكرين → شركة + موديل. ملف مستقل عشان admin.js يفضل تحت حد الحجم. */
(function(){
if(window.__spInit)return; window.__spInit=1;
function boot(){
if(!window.ADM){return setTimeout(boot,300)}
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
     .replace(/جالاكسي/g,"galaxy");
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
const scrDetectBrand=t=>{let bd="",len=0,bk="";
  SCR_BRANDS.forEach(e=>e.k.forEach(k=>{const n=scrNorm(k);if(!n)return;
    const re=new RegExp("(^| )"+n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"( |$)");
    if(re.test(t)&&n.length>len){bd=e.id;len=n.length;bk=n}
    const kns=n.replace(/ /g,"");
    if(kns!==n&&kns.length>len&&t.split(" ").indexOf(kns)>=0){bd=e.id;len=kns.length;bk=kns}}));
  if(!bd){ /* اسم ملزوق بالماركة: OPPOA5 */
    SCR_BRANDS.forEach(e=>e.k.forEach(k=>{const n=scrNorm(k);
      if(n.length>2&&t.indexOf(n)===0&&n.length>len){bd=e.id;len=n.length;bk=n}}));
  }
  if(!bd){ /* أول كلمة قريبة من اسم ماركة (OPP / opo) */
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
  return {bd,consumed:len,key:bk};};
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
const scrScoreBase=(cand,restToks)=>{const ct=scrToks(cand);if(!ct.length)return 0;
  /* بوابة بنيوية: لو الموديل فيه حرف ورقم، لازم الجزء اللي في الاسم فيه الاتنين كمان */
  const cA=scrAlnum(ct), qA=scrCore(restToks);
  if(!qA)return 0;
  if(scrHasL(cA)&&scrHasD(cA)&&!(scrHasL(qA)&&scrHasD(qA)))return 0;
  /* مطابقة مضغوطة: «A 5» = «A5» = «a5» حتى لو المسافة اتشالت أو الحروف اتلغبطت */
  if(cA===qA)return 1;
  if(scrSortToks(ct)===scrSortToks(restToks.filter(t=>!SCR_NOISE.has(t))))return 0.96;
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
        else if(need.length>=3&&/[a-z]/.test(need)&&/[a-z]/.test(win)&&scrSortCh(win)===scrSortCh(need))sc=0.95;
        else if(need.indexOf(win+" ")===0&&w>=2)sc=0.62+0.3*(win.length/need.length);  /* اسم مختصر لاسم أطول (كلمتين على الأقل) */
        else{const L=Math.max(need.length,win.length);const d=scrLev(win,need);sc=1-d/L;}
        if(sc>0)sc-=stripped?0.002:0;
        if(sc>best)best=sc;
      }
    }
  });
  return best;};
/* الوزن النهائي: المطابقة الأساسية + وزن ثانوي للواحق والأرقام (بيكسر التعادل) */
const scrScoreModel=(cand,restToks)=>{
  const ct=scrToks(cand);if(!ct.length)return 0;
  let sc=scrScoreBase(cand,restToks);
  if(sc<=0)return 0;
  const qA=scrCore(restToks), cA=scrAlnum(ct);
  const sufQ=scrSufOf(restToks), sufC=scrSufOf(ct);
  if(sufQ.size){
    let hit=0;sufQ.forEach(sf=>{if(sufC.has(sf))hit++});
    sc+=0.12*(hit/sufQ.size)-0.06;              /* اللاحقة محفوظة +0.06 · ضايعة -0.06 */
    sufC.forEach(sf=>{if(!sufQ.has(sf))sc-=0.02});
  }
  if(cA===qA)sc+=0.06;                          /* الاسم كله مطابق بالحرف */
  else if(scrAlnum(ct).replace(/[0-9]/g,"")===qA.replace(/[0-9]/g,"")
       &&(qA.match(/[0-9]+/g)||[]).join("")&&scrSortCh((qA.match(/[0-9]+/g)||[]).join(""))===scrSortCh((cA.match(/[0-9]+/g)||[]).join(""))){
    sc=Math.max(sc,1.0);                        /* نفس الحروف وأرقام ملخبطة: A5 2200 = A5 2020 */
  }
  /* نفس الكلمات بحروف ملخبطة: Nazro = Narzo · Noe6 = Neo6 */
  if(!(cA===qA)){
    const qc=restToks.filter(t=>!SCR_NOISE.has(t)&&/[a-z0-9]/.test(t)), cc=ct.filter(t=>/[a-z0-9]/.test(t));
    if(qc.length===cc.length&&qc.length>1){
      const pool2=cc.slice();let all=true;
      qc.forEach(t=>{const i=pool2.findIndex(x=>scrSortCh(x)===scrSortCh(t)||scrLev(x,t)<=1);
        if(i<0)all=false;else pool2.splice(i,1)});
      if(all)sc=Math.max(sc,0.97);
    }
  }
  /* كلمة مهمة في الاسم مش موجودة في الموديل: لازم تنقص (مش أي جزء منه ياخد الدرجة الكاملة) */
  const qCore=restToks.filter(t=>!SCR_NOISE.has(t)&&/[a-z0-9]/.test(t));
  let miss=0;qCore.forEach(t=>{if(cA.indexOf(t)<0&&ct.indexOf(t)<0)miss++});
  if(miss)sc-=Math.min(miss*0.07,0.14);
  const dq=(qA.match(/[0-9]+/g)||[]).join(""), dc=(cA.match(/[0-9]+/g)||[]).join("");
  if(dq&&dc&&dq!==dc&&scrSortCh(dq)===scrSortCh(dc))sc+=0.03;   /* 2200 = 2020 */
  if(sc>1.12)sc=1.12; if(sc<0)sc=0;
  return sc;};
const scrParseName=name=>{const t=scrNorm(name);
  if(!t)return{bd:"",md:"",best:[],conf:0};
  const det=scrDetectBrand(t);
  const bd=det.bd;
  const rest=det.key?t.replace(det.key," ").replace(/\s+/g," ").trim():t;
  const restToks=rest.split(" ").filter(Boolean);
  const pool=bd?scrModelsOf(bd).map(m=>({bd,m})):scrAllModels();
  const scored=pool.map(o=>({...o,sc:scrScoreModel(o.m,restToks)})).filter(x=>x.sc>=0.78)
    .sort((a,b)=>b.sc-a.sc||scrToks(b.m).length-scrToks(a.m).length||a.m.length-b.m.length).slice(0,3);
  return {bd:bd||(scored[0]?scored[0].bd:""),md:scored[0]?scored[0].m:"",best:scored,conf:scored[0]?scored[0].sc:0};};
const scrDatalist=()=>{const dl=$("s_mdl");if(!dl)return;const bd=gv("s_bd")||"";
  dl.innerHTML=scrModelsOf(bd).sort().map(m=>`<option value="${E(m)}"></option>`).join("")};
const scrSuggest=r=>{const box=$("s_sug");if(box)box.innerHTML="";};
const scrHint=()=>{const md=(gv("s_md")||"").trim(),h=$("s_hint");if(!h)return;
  if(!md){h.textContent="مش متأكد من الموديل — اكتبه بنفسك";h.style.color="#b54708";return}
  const bd=gv("s_bd")||"",L=scrModelsOf(bd);
  const ok=L.some(m=>scrNorm(m)===scrNorm(md));
  h.textContent=ok?"✅ الموديل موجود في الداتا":"مش لاقي الموديل ده في الداتا — تقدر تسيبه زي ما هو";
  h.style.color=ok?"#067647":"#b54708";};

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
  scrModelsOf(bd).forEach(function(m){var sc=scrScoreModel(m,toks);if(sc>bs){bs=sc;best=m}});
  return bs>=0.9?best:"";
}
function doParse(v){
  var r=scrParseName(v);
  if($("s_bd")&&r.bd)$("s_bd").value=r.bd;
  if($("s_md"))$("s_md").value=(r.conf>=0.9&&r.md)?r.md:"";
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
      var p=P.filter(function(x){return x&&String(x.n||"")===nm}).sort(function(a,b){return (b.id||0)-(a.id||0)})[0];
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
