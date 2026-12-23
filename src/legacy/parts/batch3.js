/* batch3 — دوال متنقلة من src/legacy/app.js بنفس الكود بالحرف. */

function myOrd(cb){if(!DB||!ME){cb(null);return}DB.collection("orders").where("uid","==",ME.uid).get().then(function(q){var a=[];q.forEach(function(d){var o=d.data();a.push({id:d.id,cpn:o.cpn||"",status:o.status||"new"})});cb(a.filter(function(o){return o.status!="cancelled"}))}).catch(function(){cb(null)})}
function sheetEnter(){var inp=$("#sqi");if(!inp||!sp)return;var n=parseInt(dg(inp.value),10)||0;if(n<sp.m){inp.value=sp.m;sheetTot();toast("أقل كمية "+sp.m.toLocaleString("ar-EG")+" قطعة");return}inp.value=n;if(n>avl(sp)){only(sp);return}sheetTot();inp.blur()}
function wireGal(){var g=$("#gal"),d=$("#gald");if(!g||!d)return;g.addEventListener("scroll",function(){var i=Math.round(g.scrollLeft/Math.max(1,g.clientWidth));[].forEach.call(d.children,function(c,k){c.classList.toggle("on",k===i)})},{passive:true})}
/* → src/react/sheets (PkgsSheet) */ function pkgBudget(){var el=$("#pkb"),v=parseInt(dg(el?el.value:""),10)||0;if(v<100){toast("اكتب ميزانية ١٠٠ ج.م أو أكتر");return}window.__pkgOut={v:v,plan:pkgBudgetPlan(v)};window.__omda.react.sheetRerender()}
function openFromHash(){var m=/^p-(\d+)$/.exec(location.hash.slice(1));if(!m)return false;var id=+m[1];if(!byId(id)){if(PLOAD){S.pv=id;document.body.classList.add("pvp");render(1);return true}return false}openProduct(id);return true}
function openProduct(id){var p=byId(id);if(!p){toast("المنتج ده مش متاح دلوقتي");return}sp=p;sq=p.m;S.pv=id;document.body.classList.add("pvp");try{history.pushState(history.state,"","#p-"+id)}catch(e){}render(1);scrollTo(0,0)}
function openAdmin(){if(!AD){toast("غير مصرح: الحساب ده مش حساب إدارة");return}toast("بيحمّل لوحة الإدارة…");loadAdmin().then(function(){ADM.open(AD)}).catch(function(){toast("مقدرناش نحمّل لوحة الإدارة، جرّب تاني")})}
/* → src/react/sheets (OEditSheet) */ function oEdit(i){var o=oById(i);if(!o)return;if(o.status!="new"){toast("التعديل متاح والطلب لسه «جديد» بس");return}window.__oEdit=o;oOpenR("oedit",{i:i,o:o});oEditCalc()}
/* → src/react/sheets (OCancelSheet) */ function oCancel(i){var o=oById(i);if(!o)return;if(o.status!="new"){toast("الطلب بدأ التجهيز — كلّمنا على واتساب لو محتاج تغييره");return}oOpenR("ocancel",{i:i,o:o})}

export { myOrd, sheetEnter, wireGal, pkgBudget, openFromHash, openProduct, openAdmin, oEdit, oCancel };
