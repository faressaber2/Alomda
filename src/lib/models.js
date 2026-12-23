/* مطابقة موديلات الأجهزة: تطبيع اسم الموديل (أرقام هندية، ماركات عربي/إنجليزي)، تقطيع الاسم لأجزاء موديلات،
   هل المنتج بيناسب الموديل (من الاسم أو من حقل cm)، وقايمة موديلات الجرابات.
   منقولة حرفياً من mcore و meq و mruns و fits و mlist في index.html الأصلي.
   env: BRD (قاموس الماركات) ، BRX ، PRE ، P (المنتجات الحالية) ، isCase(p) — بيتقروا وقت الاستدعاء.
   مختبرة بمقارنة آلية ضد الأصل: tests/models.test.mjs */
export function createModels(env){

function mcore(s){s=String(s||"").toLowerCase().replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).replace(/[۰-۹]/g,function(c){return c.charCodeAt(0)-1776}).replace(/ون بلس/g,"oneplus");Object.keys(env.BRD).forEach(function(k){s=s.split(k).join(env.BRD[k])});s=s.replace(/[^a-z0-9]/g,"");env.BRX.forEach(function(b){s=s.split(b).join("")});return s}

function meq(ee,qq){return ee==qq||ee==qq+"5g"||ee==qq+"4g"||qq==ee+"5g"||qq==ee+"4g"||(ee.length>qq.length&&ee.slice(-qq.length)==qq&&env.PRE.indexOf(ee.slice(0,ee.length-qq.length))>-1)}

function mruns(n){var t=String(n||"").replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).split(/\s+/),runs=[],run=[];t.forEach(function(w){if(/[A-Za-z0-9]/.test(w)||env.BRD[w])run.push(w);else{if(run.length)runs.push(run);run=[]}});if(run.length)runs.push(run);return runs}

function fits(p,q,strict){var qq=mcore(q);if(!qq)return false;
 /* الموديل بيتحدد من اللي الأدمن كتبه في اسم الاسكرينة (md) أو من حقل cm — مش من اسم المنتج */
 var own=[p.md,p.bd].filter(Boolean).map(function(x){return mcore(x)}).filter(Boolean);
 for(var z=0;z<own.length;z++)if(meq(own[z],qq))return true;
 if(!p.cm)return false;var L=String(p.cm).split(/[,،\n;|]+/);for(var k=0;k<L.length;k++){var e=L[k].trim();if(e=="*"||e=="الكل"){if(!strict)return true;continue}var ee=mcore(e);if(ee&&meq(ee,qq))return true}return false}

function mlist(){var o={},a=[];env.P.forEach(function(p){if(!env.isCase(p))return;
 /* قايمة الموديلات من حقول الأدمن (md + cm) — مفيش قراءة من اسم المنتج */
 var src=[];if(p.md)src.push(String(p.md));if(p.cm)src=src.concat(String(p.cm).split(/[,،\n;|]+/));
 src.forEach(function(r){r=String(r||"").trim();if(r.length>2&&r!="*"&&r!="الكل"&&/[A-Za-z]/.test(r)&&!o[r.toLowerCase()]){o[r.toLowerCase()]=1;a.push(r)}})});return a.sort()}

return {mcore:mcore,meq:meq,mruns:mruns,fits:fits,mlist:mlist}
}
