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
  {id:"realme",k:["realme","ريلمي","ريلمى","ريل مي","realmi","realm"]},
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
  let prev=Array.from({length:n+1},(_,j)=>j),cur=new Array(n+1);
  for(let i=1;i<=m;i++){cur[0]=i;for(let j=1;j<=n;j++){const c=a[i-1]===b[j-1]?0:1;
    cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+c);if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])cur[j]=Math.min(cur[j],prev[j-2]!==undefined?prev[j-2]+1:cur[j]);}
    [prev,cur]=[cur,prev];}
  return prev[n];};
const scrSortCh=s=>s.replace(/[^a-z0-9]/g,"").split("").sort().join("");
const scrBrandsList=()=>((window.OMDA_SCREENS||{}).brands||[]);
const scrModelsOf=bid=>{const b=scrBrandsList().find(x=>x.id===bid);const out=new Set();
  if(b){(b.groups||[]).forEach(g=>(g.sets||[]).forEach(st=>st.forEach(m=>out.add(m))))}
  const raw=(((window.OMDA_EXTRA||{}).brands)||{})[bid]||"";
  raw.split(";").filter(Boolean).forEach(t=>out.add(t.split("|")[0]));
  return [...out];};
const scrAllModels=()=>{const out=[];scrBrandsList().forEach(b=>scrModelsOf(b.id).forEach(m=>out.push({bd:b.id,m})));return out;};
const scrDetectBrand=t=>{let bd="",len=0;
  SCR_BRANDS.forEach(e=>e.k.forEach(k=>{const n=scrNorm(k);if(!n)return;
    const re=new RegExp("(^| )"+n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"( |$)");
    if(re.test(t)&&n.length>len){bd=e.id;len=n.length}}));
  if(!bd){ /* أخطاء كتابة: أقرب اسم ماركة بمسافة تحرير لحد ٢ */
    const toks=t.split(" ").filter(x=>x.length>2);
    SCR_BRANDS.forEach(e=>e.k.forEach(k=>{const n=scrNorm(k);if(n.length<3)return;
      toks.forEach(tk=>{const d=scrLev(tk,n);
        if(d<=2&&(n.length-d)>len){bd=e.id;len=n.length-d;}})}));
  }
  return {bd,consumed:len};};
const scrScoreModel=(cand,restToks)=>{const ct=scrToks(cand);if(!ct.length)return 0;
  const bTok=ct.filter(t=>SCR_BRAND_TOK.has(t));
  const qSet=new Set(restToks);
  const noBrand=ct.filter(t=>!SCR_BRAND_TOK.has(t));
  const variants=[[ct,0],[scrNoSuf(ct),1]];
  if(noBrand.length&&bTok.some(t=>qSet.has(t))){variants.push([noBrand,0]);variants.push([scrNoSuf(noBrand),1]);}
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
        else if(need.indexOf(win+" ")===0)sc=0.62+0.3*(win.length/need.length);  /* اسم مختصر لاسم أطول */
        else{const L=Math.max(need.length,win.length);const d=scrLev(win,need);sc=1-d/L;}
        if(sc>0)sc-=stripped?0.002:0;
        if(sc>best)best=sc;
      }
    }
  });
  return best;};
const scrParseName=name=>{const t=scrNorm(name);
  if(!t)return{bd:"",md:"",best:[],conf:0};
  const det=scrDetectBrand(t);
  const bd=det.bd;
  const rest=det.consumed?t.replace(new RegExp("(^| )"+scrNorm((SCR_BRANDS.find(e=>e.id===bd)||{k:[""]}).k.find(k=>{const n=scrNorm(k);return n&&t.includes(n)})||"")+"( |$)")," ").replace(/\s+/g," ").trim():t;
  const restToks=rest.split(" ").filter(Boolean);
  const pool=bd?scrModelsOf(bd).map(m=>({bd,m})):scrAllModels();
  const scored=pool.map(o=>({...o,sc:scrScoreModel(o.m,restToks)})).filter(x=>x.sc>0.55)
    .sort((a,b)=>b.sc-a.sc||scrToks(b.m).length-scrToks(a.m).length||a.m.length-b.m.length).slice(0,3);
  return {bd:bd||(scored[0]?scored[0].bd:""),md:scored[0]?scored[0].m:"",best:scored,conf:scored[0]?scored[0].sc:0};};
const scrDatalist=()=>{const dl=$("s_mdl");if(!dl)return;const bd=gv("s_bd")||"";
  dl.innerHTML=scrModelsOf(bd).sort().map(m=>`<option value="${E(m)}"></option>`).join("")};
const scrSuggest=r=>{const box=$("s_sug");if(!box)return;
  if(!r.best.length){box.innerHTML="";return}
  box.innerHTML=r.best.map(x=>`<button type="button" class="b2" style="margin:2px" onclick="ADM.scrPick('${E(x.bd)}','${E(x.m)}')">${E(x.m)} · ${Math.round(x.sc*100)}%</button>`).join("");};
const scrHint=()=>{const md=(gv("s_md")||"").trim(),h=$("s_hint");if(!h)return;
  if(!md){h.textContent="اكتب اسم الاسكرين كامل (مثال: Samsung A56 5G 9D) وأنا أطلّع الشركة والموديل";return}
  const bd=gv("s_bd")||"",L=scrModelsOf(bd);
  const ok=L.some(m=>scrNorm(m)===scrNorm(md));
  h.textContent=ok?"✅ الموديل موجود في الداتا":"⚠️ مش لاقي الموديل ده في الداتا، تحب تضيفه؟ سيب الاسم زي ما هو وهيتحفظ كربط يدوي";};

/* --- ربط بالواجهة: نضيف حقول الشركة/الموديل جوه مودال الاسكرين بعد ما يفتح --- */
function $(id){return document.getElementById(id)}
function gv(id){var el=$(id);return el?String(el.value||""):""}
var origM=window.ADM.scrM;
window.ADM.scrM=function(id){origM(id);setTimeout(bindFields,40)};
function bindFields(){
  var n=$("s_n"); if(!n||$("s_bd"))return;
  var wrap=document.createElement("div");
  wrap.innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px">'
   +'<label>الشركة<input id="s_bd_in" list="s_bdl" placeholder="OPPO" autocomplete="off"><input type="hidden" id="s_bd"></label>'
   +'<datalist id="s_bdl">'+scrBrandsList().map(function(b){return '<option value="'+E(b.en||b.name)+'">'+E(b.name)+'</option>'}).join("")+'</datalist>'
   +'<label>الموديل<input id="s_md" list="s_mdl" placeholder="A56 5G"></label></div>'
   +'<div id="s_bd_txt" style="margin-top:6px;font-size:12.5px;font-weight:700"></div>'
   +'<datalist id="s_mdl"></datalist><small id="s_hint" class="mut" style="display:block;margin-top:6px"></small>'
   +'<div id="s_sug" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px"></div>';
  n.parentNode.parentNode.insertBefore(wrap,n.parentNode.nextSibling);
  n.addEventListener("input",function(){doParse(n.value)});
  $("s_bd_in").addEventListener("input",function(){
    var v=String($("s_bd_in").value||"").trim(), hit="";
    scrBrandsList().forEach(function(b){
      if(scrNorm(b.en||"")===scrNorm(v)||scrNorm(b.name||"")===scrNorm(v)||String(b.en||"").toLowerCase()===v.toLowerCase()) hit=b.id;
    });
    if(hit)$("s_bd").value=hit;
    if(hit){var nm=$("s_n").value;if(nm){var best=scrBestFor(hit,nm);if($("s_md"))$("s_md").value=best||"";}scrDatalist();scrHint();paintBrand();}
  });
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
  var el=$("s_bd_txt"); if(!el)return;
  var bd=$("s_bd")?$("s_bd").value:"";
  if(bd&&$("s_bd_in")&&!$("s_bd_in").value){var b0=scrBrandsList().find(function(x){return x.id===bd});if(b0)$("s_bd_in").value=b0.en||b0.name||""}
  if(!bd){el.textContent="الشركة: — (اتحددت من الاسم)";return}
  var b=scrBrandsList().find(function(x){return x.id===bd})||{};
  el.textContent="الشركة: "+(b.name||"")+" · "+(b.en||bd);
}
function scrBestFor(bd,name){
  var t=scrNorm(name), det=scrDetectBrand(t);
  var rest=det.consumed?t.replace(new RegExp("(^| )"+scrNorm((SCR_BRANDS.find(function(e){return e.id===det.bd})||{k:[""]}).k.find(function(k){var n=scrNorm(k);return n&&t.includes(n)})||"")+"( |$)")," ").replace(/\s+/g," ").trim():t;
  var toks=rest.split(" ").filter(Boolean);
  var best="",bs=0;
  scrModelsOf(bd).forEach(function(m){var sc=scrScoreModel(m,toks);if(sc>bs){bs=sc;best=m}});
  return bs>=0.55?best:"";
}
function doParse(v){
  var r=scrParseName(v);
  if($("s_bd")&&r.bd){$("s_bd").value=r.bd;var b1=scrBrandsList().find(function(x){return x.id===r.bd});if($("s_bd_in"))$("s_bd_in").value=b1?(b1.en||b1.name):""}
  if($("s_md"))$("s_md").value=(r.conf>=0.8&&r.md)?r.md:"";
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
