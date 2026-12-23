import { useLayoutEffect } from "react";

/* HTML جاهز من OSUI (offers-screens.js الأصلي: شريط عروض اليوم وصفحة الاسكرينات).
   الأصل بيرجّع نص HTML وبيحطه في نفس مكانه في الصفحة، فبنحطه في الـ DOM بالظبط في نفس المكان
   من غير غلاف React — أي غلاف كان هيغيّر الشكل عن الأصل. */

/* قبل عنصر معيّن (زيه زي '+OSUI.offersHome()+<div id="gw">' في الأصل) */
export function OsuiBefore({ html, before }) {
  useLayoutEffect(() => {
    if (!html) return;
    const el = before();
    if (!el || !el.parentNode) return;
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    const nodes = Array.prototype.slice.call(tmp.childNodes);
    nodes.forEach((n) => el.parentNode.insertBefore(n, el));
    return () => nodes.forEach((n) => n.remove());
  }, [html]);
  return null;
}

/* الصفحة كلها (زي 'if(S.cat=="screens")return OSUI.screensPage()' في الأصل) */
export function OsuiPage({ html }) {
  useLayoutEffect(() => {
    const view = document.getElementById("view");
    if (!view || !html) return;
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    const nodes = Array.prototype.slice.call(tmp.childNodes);
    nodes.forEach((n) => view.appendChild(n));
    return () => nodes.forEach((n) => n.remove());
  }, [html]);
  return null;
}
