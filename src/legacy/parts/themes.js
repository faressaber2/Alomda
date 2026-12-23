/* ثيمات الصفحة والميتا (اتنقلوا من src/legacy/app.js — نفس الكود بالحرف).
   البلوك الأصلي كان فيه تعريفات متغيرات عامة (md, COL, cc, THEMES, CU) + دوال + مستمعين على document،
   فاتنقل هنا مع الحفاظ على نفس الترتيب: initThemes() بتتنادى من app.js في نفس مكان البلوك،
   والدوال بتتحط على window عشان الكود القديم ولوحة الأدمن يلاقوها زي الأول. */

function mix(h,f,t){var n=parseInt(h.slice(1),16);return "#"+[16,8,0].map(function(x){return ("0"+Math.round(((n>>x)&255)*f+t*(1-f)).toString(16)).slice(-2)}).join("")}
function curT(){var t=document.documentElement.getAttribute("data-t");return THEMES.some(function(x){return x[0]==t})?t:"orig"}
function themeOf(id){return THEMES.filter(function(x){return x[0]==id})[0]||THEMES[0]}
function setT(t,keep){if(t=="custom"){if(!CU)CU=cuDef();cuApply(CU,keep)}document.documentElement.setAttribute("data-t",t);if(keep)try{localStorage.setItem("omda-t",t)}catch(e){}meta()}
function cuDef(){var t=themeOf(curT());return {b:t[2],c:t[3],a:null}}
function cuApply(c,keep){CU=c;var T=THEMES[THEMES.length-1];T[2]=c.b;T[3]=c.c;omdaK(c);if(keep)try{localStorage.setItem("omda-c",JSON.stringify(c))}catch(e){}meta()}
/* → src/react/sheets (ThemesSheet) */ function openThemes(){$("#ov").classList.remove("clr");window.__omda.react.sheet("themes");$("#ov").classList.add("show");$("#sheet").classList.add("show")}
function cuAcc(){return document.documentElement.style.getPropertyValue("--ka").trim()||"#555555"}
/* → src/react/sheets (CustomThemeSheet) */ function cuView(){window.__omda.react.sheet("custom");$("#ov").classList.add("show","clr");$("#sheet").classList.add("show")}
function meta(){var o=COL.filter(function(x){return x[0]==cc})[0]||COL[0],m=document.querySelector('meta[name="theme-color"]');
 try{var mdsc=document.querySelector('meta[name="description"]'),code=S&&S.cat,cx=code&&CSEO[code],cn=(CATS.filter(function(x){return x[0]==code})[0]||[])[1];
  var ti="العمدة ستور | لأكسسوارات المحمول جملة الجملة",de="العمدة ستور — لأكسسوارات المحمول جملة الجملة";
  var q=(S&&S.q?String(S.q).trim():"");
  if(S&&S.tab=="cats"&&code&&code!="all"){if(cx){ti=cx.t;de=cx.d}else if(cn){ti=cn+" | العمدة ستور";de="قسم "+cn+" في متجر العمدة — إكسسوارات موبايل بالجملة، أسعار جملة وتوصيل داخل مطروح."}}
  else if(q){ti="بحث: "+q+" | العمدة ستور";de="العمدة ستور — لأكسسوارات المحمول جملة الجملة"}
  document.title=ti;if(mdsc)mdsc.setAttribute("content",de)}catch(e){}
var pg=document.body&&document.body.dataset.pg;if(m)m.setAttribute("content",pg?(pg=="fw"?"#FFD200":"#FA4D09"):md=="dark"?mix(o[2],.62,0):themeOf(curT())[2])}
function setM(m,keep){md=m;document.documentElement.setAttribute("data-m",m);meta();if(keep)try{localStorage.setItem("omda-m",m)}catch(e){}}

export function initThemes() {
  if (window.__omdaThemesInited) return;
  window.__omdaThemesInited = 1;
  window.md=document.documentElement.getAttribute("data-m")==="dark"?"dark":"light";
  window.COL=[["navy","كحلي وذهبي","#1B2A5C","#FFC93C"]];
  window.cc="navy";
  window.THEMES=[["navygold", "كحلي وذهبي", "#0F1B45", "#E1B445"], ["orig", "الأصلي", "#EBECF0", "#ffffff"], ["cream", "كريمي", "#FAF3E0", "#ffffff"], ["mint", "نعناعي", "#E6F5EC", "#ffffff"], ["blush", "وردي هادي", "#FCE9EC", "#ffffff"], ["sky", "سماوي", "#E5F1FB", "#ffffff"], ["lav", "لافندر", "#EEE9FA", "#ffffff"], ["peach", "خوخي", "#FDEBDD", "#ffffff"], ["custom", "مخصص", "#E5F1FB", "#ffffff"]];
  window.CU=omdaC();if(CU){THEMES[THEMES.length-1][2]=CU.b;THEMES[THEMES.length-1][3]=CU.c}
  document.addEventListener("input",function(e){var i=e.target;if(!i||!i.getAttribute||!i.getAttribute("data-cc"))return;var k=i.getAttribute("data-cc"),c=Object.assign({},CU||cuDef());c[k]=i.value;if(!HX.test(c.b)||!HX.test(c.c))return;cuApply(c,true);var v=document.querySelector('[data-cv="'+k+'"]');if(v)v.textContent=i.value.toUpperCase();var sm=document.querySelector(".li[data-themes] small");if(sm)sm.textContent=themeOf(curT())[1]});
  document.addEventListener("click",function(e){var t=e.target.closest&&e.target.closest("[data-cn],[data-cback],[data-cdone]");if(!t)return;e.preventDefault();if(t.hasAttribute("data-cback")){openThemes();return}if(t.hasAttribute("data-cdone")){var o=$("#ov");if(o)o.click();return}var c=Object.assign({},CU||cuDef());if(t.getAttribute("data-cn")=="3")c.a=c.a||cuAcc();else c.a=null;cuApply(c,true);cuView()});
  document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("[data-themes]");if(a){e.preventDefault();openThemes();return}var b=e.target.closest&&e.target.closest("[data-theme]");if(b){var tn=b.getAttribute("data-theme");setT(tn,true);if(tn=="custom"){cuView();var sm0=document.querySelector(".li[data-themes] small");if(sm0)sm0.textContent=themeOf(curT())[1];return}var ks=document.querySelectorAll(".thm button");for(var i=0;i<ks.length;i++)ks[i].classList.toggle("on",ks[i]===b);var sm=document.querySelector(".li[data-themes] small");if(sm)sm.textContent=themeOf(curT())[1]}});
  meta();
  try{matchMedia("(prefers-color-scheme:dark)").addEventListener("change",function(e){try{if(localStorage.getItem("omda-m"))return}catch(x){}setM(e.matches?"dark":"light");render()})}catch(e){}
  window.mix = mix; window.curT = curT; window.themeOf = themeOf; window.setT = setT; window.cuDef = cuDef; window.cuApply = cuApply; window.openThemes = openThemes; window.cuAcc = cuAcc; window.cuView = cuView; window.meta = meta; window.setM = setM;
}

export { mix, curT, themeOf, setT, cuDef, cuApply, openThemes, cuAcc, cuView, meta, setM };
