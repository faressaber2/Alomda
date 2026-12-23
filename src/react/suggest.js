/* اقتراحات البحث (sugItems / sugHTML) — اتنقلت من src/legacy/app.js لـ ES module.
   الدالتين نفس الكود بالحرف وبيقراوا الحالة العامة (P, CATS, SE, GENERICQ) وقت النداء.
   العرض بقى من React: #sug في src/react/screens/Home.jsx بيتكتب بـ dangerouslySetInnerHTML
   من sugHTML، وفتح/قفل الاقتراحات بقى فلاج (window.__sugOn) + rerender بدل الكتابة المباشرة في الـ DOM. */

const w = () => window;

function sugItems(q){
 var nq=w().SE.nrm(q),tks=nq.split(" ").filter(Boolean),out=[],seen={};
 if(!tks.length)return out;
 for(var i=0;i<w().P.length&&out.length<6;i++){
  var p=w().P[i],cn="";try{for(var ci=0;ci<w().CATS.length;ci++)if(w().CATS[ci][0]==p.c){cn=w().CATS[ci][1];break}}catch(e){}
  var nm=w().SE.nrm((p.n||"")+" "+(p.d||"").slice(0,60)+" "+(p.cm||"")+" "+cn);
  var ok=true;for(var j=0;j<tks.length;j++)if(nm.indexOf(tks[j])<0){ok=false;break}
  if(!ok)continue;
  var nk=w().SE.nrm(p.n||"");if(seen[nk])continue;seen[nk]=1;out.push(p)}
 out.sort(function(a,b){var an=w().SE.nrm(a.n||""),bn=w().SE.nrm(b.n||""),af=an.indexOf(tks[0])===0?0:1,bf=bn.indexOf(tks[0])===0?0:1;return af-bf||an.length-bn.length});
 return out.slice(0,6)}

function sugHTML(q){
 var s=String(q||"").trim(),nq=w().SE.nrm(s),out="";
 if(!nq){var pp=w().popTop(6);if(!pp.length)return "";
  return '<b class="h">الأكثر بحثاً</b><div class="pr">'+pp.map(function(x){return '<button class="pt" data-sg="'+w().esc(x)+'">'+w().esc(x)+'</button>'}).join("")+'</div>'}
 if(w().GENERICQ[nq.replace(/ /g,"")]){var cc=w().CATS.slice(0,8).map(function(c){return '<button class="pt" data-sg="'+w().esc(c[1])+'">'+w().esc(c[1])+'</button>'}).join("");return '<b class="h">تصفّح الأقسام</b><div class="pr">'+cc+'</div>'}
 var items=sugItems(s),fix="";
 try{var r=w().SE.run(w().P,s,{stock:1});
  if(r.meta&&r.meta.fix&&r.meta.fix.length)fix=r.meta.fix[0].to;
  if(!items.length&&r.list&&r.list.length){var _s={};items=r.list.filter(function(p){var k=w().SE.nrm(p.n||"");if(_s[k])return false;_s[k]=1;return true}).slice(0,6)}}catch(e){}
 if(fix&&w().SE.nrm(fix)!==nq)out+='<button data-sg="'+w().esc(fix)+'"><span class="fx">تقصد:</span> <b>'+w().esc(fix)+'</b></button>';
 if(items.length)out+='<b class="h">منتجات</b>'+items.map(function(p){return '<button data-sg="'+w().esc(p.n||"")+'"><span>'+w().esc(p.n||"")+'</span>'+(p.p?'<span class="ar">'+w().fmt(p.p)+'</span>':'')+'</button>'}).join("");
 out+='<button data-sg="'+w().esc(s)+'"><span>دوّر على «'+w().esc(s)+'»</span><span class="ar">↵</span></button>';
 return out}

export { sugItems, sugHTML };
