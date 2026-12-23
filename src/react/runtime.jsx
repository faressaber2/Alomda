import { flushSync } from "react-dom";
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import Dock from "./Dock.jsx";
import { afterRender } from "./fx-page.js";

/* تشغيل شاشات React جوه #view.
   - الشاشة اللي اتحوّلت بتتسجّل بـ register(tab, Component) و render() القديمة بتنادي show(tab) بدل ما تكتب innerHTML.
   - الشاشات اللي لسه ماتحوّلتش بتفضل بتتكتب بـ innerHTML: ساعتها render() بتنادي hide() الأول عشان React يتفكّ نضيف.
   - الـ wrapper #rv بـ display:contents فمفيش أي تأثير على الشكل. */
const screens = {};
let root = null;
let host = null;
let current = null;
let seq = 0;
// الشيتات: root تاني جوه #sheet (غلاف #rs) عشان زرار ✕ القديم (sheetx.js) يفضل بره React
const sheets = {};
let sroot = null;
let shost = null;
let scur = null;
let sprops = null;
let sseq = 0;
let droot = null;   // كل render() كاملة = شاشة جديدة (زي innerHTML الأصلية)؛ rerender() بتحافظ على نفس العناصر (التركيز والكتابة)

function teardown() {
  if (root) {
    try {
      root.unmount();
    } catch (e) {}
  }
  root = null;
  host = null;
  current = null;
}

function sheetTeardown() {
  if (sroot) {
    try {
      sroot.unmount();
    } catch (e) {}
  }
  sroot = null;
  shost = null;
  scur = null;
}


export const react = {
  /* رسم/تحديث الدوك السفلي (#nav) */
  dock() {
    const nv = document.getElementById("nav");
    if (!nv) return;
    if (!droot) droot = createRoot(nv);
    flushSync(() => droot.render(createElement(Dock)));
  },
  /* نص HTML لمكوّن (للفاتورة اللي بتتعرض جوه iframe وبتتنادى من لوحة الأدمن كنص) */
  html(Component, props) {
    return renderToStaticMarkup(createElement(Component, props));
  },
  registerSheet(name, Component) {
    sheets[name] = Component;
  },
  hasSheet(name) {
    return !!sheets[name];
  },
  sheet(name, props) {
    const sh = document.getElementById("sheet");
    if (!shost || !shost.isConnected || shost.parentNode !== sh) {
      sheetTeardown();
      sh.textContent = "";
      shost = document.createElement("div");
      shost.id = "rs";
      shost.style.display = "contents";
      sh.appendChild(shost);
      sroot = createRoot(shost);
    }
    scur = sheets[name];
    sprops = props || {};
    sseq += 1;
    flushSync(() => sroot.render(createElement(scur, { ...sprops, key: sseq })));
  },
  /* إعادة رسم الشيت الحالي من غير ما يتبني من الأول (الخانات بتحافظ على اللي اتكتب فيها) */
  sheetRerender() {
    if (sroot && scur && shost && shost.isConnected) flushSync(() => sroot.render(createElement(scur, { ...sprops, key: sseq })));
  },
  register(tab, Component) {
    screens[tab] = Component;
  },
  has(tab) {
    return !!screens[tab];
  },
  active() {
    return !!(host && host.isConnected);
  },
  show(tab) {
    const view = document.getElementById("view");
    const Screen = screens[tab];
    // الـ root بيفضل واحد طول ما #rv في مكانه: بنغيّر المكوّن بمفتاح جديد (mount جديد زي innerHTML)
    // بدل ما نعمل unmount للـ root ونعيد بناءه — ده كان بيكسر مستمعات الضغط لما render() تتنادى من جوّه ضغطة React.
    if (!host || !host.isConnected || host.parentNode !== view) {
      teardown();
      view.textContent = "";
      host = document.createElement("div");
      host.id = "rv";
      host.style.display = "contents";
      view.appendChild(host);
      root = createRoot(host);
    }
    current = Screen;
    seq += 1;
    flushSync(() => root.render(createElement(Screen, { key: seq })));
    // حركات الصفحة وأعمال ما بعد الرسم (كانت render() القديمة بتناديها)
    afterRender();
  },
  /* إعادة رسم الشاشة الحالية (بعد تغيّر الحالة من غير render() كاملة، زي الكتابة في البحث) */
  rerender() {
    if (root && current && host && host.isConnected) {
      flushSync(() => root.render(createElement(current, { key: seq })));
      afterRender();
    }
  },
  hide() {
    teardown();
  },
};
