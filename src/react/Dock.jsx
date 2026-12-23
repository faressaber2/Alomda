import { useEffect, useLayoutEffect, useRef } from "react";
import { ICON } from "../lib/icons.js";
import { tabClick } from "./actions.js";

/* الدوك السفلي (nav + fxDock في index.html الأصلي): الأزرار بتتبني من React، وحركة المؤشر المنزلق والشارة بتتحسب بنفس طريقة الأصل بالظبط */
const TABS = [
  ["home", "الرئيسية"],
  ["cats", "الأقسام"],
  ["cart", "السلة"],
  ["favs", "المفضلة"],
  ["me", "حسابي"],
];

const reduced = () => {
  try {
    return matchMedia("(prefers-reduced-motion:reduce)").matches;
  } catch (e) {
    return false;
  }
};
const geo = (b) => (b ? { x: b.offsetLeft, w: b.offsetWidth } : null);
const put = (ind, g) => {
  if (!g) {
    ind.style.opacity = 0;
    return;
  }
  ind.style.width = g.w + "px";
  ind.style.transform = "translateX(" + g.x + "px)";
  ind.style.opacity = 1;
};

/* بدون حركة: المؤشر على الزرار الحالي (fxDock(false)) */
function dockStatic(nv) {
  const ind = nv.querySelector(".dk-i");
  if (!ind) return;
  const ls = nv.querySelectorAll("span.l");
  nv.classList.add("nt");
  for (let i = 0; i < ls.length; i++) ls[i].style.setProperty("--w", ls[i].scrollWidth + "px");
  put(ind, geo(nv.querySelector("button.on")));
  void nv.offsetWidth;
  nv.classList.remove("nt");
}

/* بحركة: القياس بيتم على الحالة النهائية من غير transition، وبعدها بنرجّع الحالة القديمة ونسيب الـ CSS يحرّك (fxDock(true, cur, want)) */
function dockAnimate(nv, cur, want) {
  const ind = nv.querySelector(".dk-i");
  if (!ind) return;
  const ls = nv.querySelectorAll("span.l");
  nv.classList.add("nt");
  for (let i = 0; i < ls.length; i++) ls[i].style.setProperty("--w", ls[i].scrollWidth + "px");
  const rm = reduced();
  let g = null;
  if (!rm) {
    g = geo(want);
    if (want) want.classList.remove("on");
    if (cur) cur.classList.add("on");
    void nv.offsetWidth;
    nv.classList.remove("nt");
  }
  if (cur) cur.classList.remove("on");
  if (want) want.classList.add("on");
  if (rm) {
    put(ind, geo(want));
    void nv.offsetWidth;
    nv.classList.remove("nt");
  } else put(ind, g);
}

export default function Dock() {
  const S = window.S;
  const n = Object.keys(S.cart).length || "";
  const prev = useRef({ tab: null, n: null });

  useLayoutEffect(() => {
    const nv = document.getElementById("nav");
    const p = prev.current;
    if (p.tab === null) {
      nv.dataset.w = nv.offsetWidth;
      dockStatic(nv);
    } else {
      const bd = nv.querySelector(".badge");
      if (bd && p.n !== n && n !== "" && !reduced()) {
        bd.classList.remove("bump");
        void bd.offsetWidth;
        bd.classList.add("bump");
      }
      if (nv.dataset.w !== String(nv.offsetWidth)) {
        nv.dataset.w = nv.offsetWidth;
        dockStatic(nv);
      } else if (p.tab !== S.tab) {
        dockAnimate(nv, nv.querySelector('button[data-tab="' + p.tab + '"]'), nv.querySelector('button[data-tab="' + S.tab + '"]'));
      }
    }
    p.tab = S.tab;
    p.n = n;
  });

  // لو عرض الدوك اتغيّر (دوران الشاشة) أو الخطوط خلصت تحميل: نعيد حساب مكان المؤشر
  useEffect(() => {
    const re = () => {
      const nv = document.getElementById("nav");
      if (nv && nv.querySelector(".dk-i")) {
        nv.dataset.w = nv.offsetWidth;
        dockStatic(nv);
      }
    };
    window.addEventListener("resize", re);
    try {
      document.fonts && document.fonts.ready.then(() => {
        const nv = document.getElementById("nav");
        if (nv && nv.querySelector(".dk-i")) dockStatic(nv);
      });
    } catch (e) {}
    return () => window.removeEventListener("resize", re);
  }, []);

  return (
    <>
      <i className="dk-i" />
      {TABS.map((t) => (
        <button data-tab={t[0]} className={S.tab === t[0] ? "on" : ""} aria-label={t[1]} key={t[0]} onClick={() => tabClick(t[0])}>
          <svg viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: ICON[t[0]] }} />
          <span className="l">{t[1]}</span>
          {t[0] === "cart" ? <b className="badge">{n}</b> : null}
        </button>
      ))}
    </>
  );
}
