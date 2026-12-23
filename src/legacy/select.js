/* ===== قوايم من تصميم التطبيق: بتحوّل كل select لعنصر شكله من التطبيق ===== */
export function initSelect() {
 function lab(s){var o=s.options[s.selectedIndex];return o?o.textContent:""}
 function closeAll(){document.querySelectorAll(".cs.open").forEach(function(x){x.classList.remove("open")})}
 window.csCloseAll=closeAll;
 function enhance(sel){
  if(!sel||sel.dataset.cs||sel.closest(".smp"))return;
  sel.dataset.cs="1";
  var wrap=document.createElement("div");wrap.className="cs";
  if(sel.getAttribute("style"))wrap.setAttribute("style",sel.getAttribute("style"));
  if(sel.getAttribute("aria-label"))wrap.setAttribute("aria-label",sel.getAttribute("aria-label"));
  var btn=document.createElement("button");btn.type="button";btn.className="csb";
  btn.innerHTML='<span class="cst"></span><i class="csa"></i>';
  btn.firstChild.textContent=lab(sel);
  var menu=document.createElement("div");menu.className="csm";
  sel.parentNode.insertBefore(wrap,sel);wrap.appendChild(sel);wrap.appendChild(btn);wrap.appendChild(menu);
  sel.style.display="none";
  btn.addEventListener("click",function(e){e.stopPropagation();var was=wrap.classList.contains("open");closeAll();if(was)return;
   menu.innerHTML=Array.prototype.map.call(sel.options,function(o,i){return '<button type="button" class="cso'+(i===sel.selectedIndex?" on":"")+'" data-i="'+i+'"><span>'+o.textContent.replace(/</g,"&lt;")+'</span><b>✓</b></button>'}).join("");
   wrap.classList.add("open")});
  menu.addEventListener("click",function(e){var b=e.target.closest(".cso");if(!b)return;e.stopPropagation();
   var i=+b.dataset.i;if(i!==sel.selectedIndex){sel.selectedIndex=i;btn.firstChild.textContent=lab(sel);wrap.classList.remove("open");sel.dispatchEvent(new Event("change",{bubbles:true}))}else wrap.classList.remove("open")});
 }
 window.csEnhance=function(root){try{(root||document).querySelectorAll("select").forEach(enhance)}catch(e){}};
 document.addEventListener("click",closeAll);
 document.addEventListener("keydown",function(e){if(e.key=="Escape")closeAll()});
 addEventListener("popstate",closeAll);
 var t=null;
 new MutationObserver(function(){if(t)return;t=setTimeout(function(){t=null;window.csEnhance(document)},60)}).observe(document.body,{childList:true,subtree:true});
}
