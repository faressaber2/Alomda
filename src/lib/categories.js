/* الأقسام والأقسام الفرعية: تنظيف قايمة الأقسام وحفظها، تصحيح قسم المنتج، الأقسام الفرعية وترتيبها، صور الوضع الفاتح، عدد الأصناف.
   منقولة حرفياً من index.html الأصلي (14 دالة). اللي بيرسم HTML (bigCats, cimg, subBar…) لسه في الكود الأصلي.
   الدوال النقية (sn, cnum, isCase, catSig) متصدّرة مباشرة؛ والباقي جوه createCategories(env) لأنها بتقرا/بتعدّل حالة عامة:
   env.CATS و env.CN (بيتعدّلوا في مكانهم زي الأصل) ، env.CL / CLA / CLN / SUBDEF / SUBOTHER (جداول ثابتة) ، env.P / env.S (الحالة الحالية).
   مختبرة بمقارنة آلية ضد الأصل: tests/categories.test.mjs */

export function sn(s){return String(s||"").toLowerCase().replace(/[ً-ْـ]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه")}

export function cnum(n){if(!(n>0))return "قريبًا";return n.toLocaleString("ar-EG")+(n>=3&&n<=10?" أصناف":" صنف")}

export function isCase(p){return /جراب|كفر|جرابات/.test(p.n||"")}

export function catSig(l){return (l||[]).map(function(p){return p.id+"|"+p.n+"|"+p.p+"|"+(p.img||"")+"|"+(p.d?String(p.d).length:0)+"|"+p.active+"|"+(p.of?1:0)}).join(",")}

export function createCategories(env){

function setCats(list){var a=[];(list||[]).forEach(function(c){if(!c)return;var x=Array.isArray(c)?{id:c[0],n:c[1],e:c[2],img:c[3],big:c[4]}:c,id=String(x.id||"").replace(/[^\w-]/g,""),n=String(x.n||"").replace(/[<>"'&`\\]/g,"").trim();if(id&&n&&id!="all")a.push([id,n,String(x.e||"📦").replace(/[<>"'&]/g,""),/^https:\/\/[^"'<>\s]+$/.test(x.img||"")?x.img:"",x.big?1:0])});if(!a.length)return false;env.CATS.length=0;Object.keys(env.CN).forEach(function(k){delete env.CN[k]});a.forEach(function(c){env.CATS.push(c);env.CN[c[0]]=c[1]});return true}

function useCats(l){if(!setCats(l))return;try{localStorage.setItem("omda-cats",JSON.stringify(env.CATS))}catch(e){}}

function catFix(p){if(!p)return p;var o=p.c0||p.c;if(env.CN[o]){p.c=o;delete p.c0;return p}p.c0=o;var n=String(p.n||""),g=/واقي|اسكرين|سكرين/.test(n)?"screens":/ساعة|سوار/.test(n)?"smart":(o=="car"||/حامل|ترايبود|رينج لايت/.test(n))?"stands":"misc";p.c=env.CN[g]?g:env.CN.misc?"misc":env.CATS[env.CATS.length-1][0];return p}

function catLight(c){var k=env.CLA[c[0]]||c[0];if(env.CL[k])return k;var n=sn(c[1]);for(var i=0;i<env.CLN.length;i++)if(env.CLN[i][1].test(n))return env.CLN[i][0];return""}

function inCat(id){return env.P.filter(function(p){return p.c==id})}

function subOf(p){if(p.sc)return String(p.sc).trim();var d=env.SUBDEF[p.c];if(!d)return"";var n=sn(p.n);for(var i=0;i<d.length;i++)if(d[i][1].test(n))return d[i][0];return env.SUBOTHER}

function subRank(c,s){if(s==env.SUBOTHER)return 99;var d=env.SUBDEF[c]||[];for(var i=0;i<d.length;i++)if(d[i][0]==s)return d[i][2];return 50}

function subList(c,l){var m={};l.forEach(function(p){var s=subOf(p);if(s)m[s]=(m[s]||0)+1});return Object.keys(m).map(function(k){return[k,m[k]]}).sort(function(a,b){return subRank(c,a[0])-subRank(c,b[0])||b[1]-a[1]})}

function curList(){var l=inCat(env.S.cat);return env.S.sub?l.filter(function(p){return subOf(p)==env.S.sub}):l}

function smallCats(){return env.CATS.filter(function(c){return !c[4]})}

return {setCats:setCats,useCats:useCats,catFix:catFix,catLight:catLight,inCat:inCat,subOf:subOf,subRank:subRank,subList:subList,curList:curList,smallCats:smallCats}
}
