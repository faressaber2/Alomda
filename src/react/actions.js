/* أفعال السلة والمفضلة والتنقل — اتنقلت من src/legacy/app.js لـ ES module.
   الحالة لسه في الكود الأصلي (S / save / render) لحد ما الستور الموحّد يجي في المرحلة ٦،
   فكل دالة بتقرا القيمة الحالية من window وقت النداء (مش نسخة قديمة) — نفس سلوك الدوال الأصلية بالحرف.
   الضغطات بقت من React (onClick في المكوّنات) بدل فرعها في معالج document الكبير.
   الكود القديم اللي لسه بينادي الدوال دي بيوصله عن طريق جسور في app.js → window.__omdaActions. */

const w = () => window;

/* الحركة: الطيران من الزرار للسلة (fxAdd الأصلية) */
export function fxAdd(id) {
  const rm = (() => {
    try {
      return matchMedia("(prefers-reduced-motion:reduce)").matches;
    } catch (e) {
      return false;
    }
  })();
  if (rm) return;
  const b = document.querySelector("#sheet.show [data-sadd]") || document.querySelector('[data-add="' + id + '"]'),
    c = document.querySelector('#nav button[data-tab="cart"]');
  if (b && b.classList.contains("add")) {
    b.classList.remove("adp");
    void b.offsetWidth;
    b.classList.add("adp");
  }
  if (!b || !c || !c.animate) return;
  const r = b.getBoundingClientRect(), q = c.getBoundingClientRect(), d = document.createElement("i");
  d.className = "fly";
  document.body.appendChild(d);
  const x0 = r.left + r.width / 2 - 8, y0 = r.top + r.height / 2 - 8, x1 = q.left + q.width / 2 - 8, y1 = q.top + q.height / 2 - 8;
  const a = d.animate(
    [
      { transform: "translate(" + x0 + "px," + y0 + "px) scale(1)", opacity: 1 },
      { transform: "translate(" + (x0 + x1) / 2 + "px," + (Math.min(y0, y1) - 60) + "px) scale(1.15)", opacity: 1, offset: 0.5 },
      { transform: "translate(" + x1 + "px," + y1 + "px) scale(.35)", opacity: 0.6 },
    ],
    { duration: 560, easing: "cubic-bezier(.45,0,.7,.45)" }
  );
  a.onfinish = function () {
    d.remove();
    c.animate([{ transform: "scale(1)" }, { transform: "scale(1.2)" }, { transform: "scale(1)" }], { duration: 320, easing: "cubic-bezier(.34,1.56,.64,1)" });
  };
  a.oncancel = function () {
    d.remove();
  };
}

/* تنبيهات الكمية (qtoast) */
export function qtoast(p, r) {
  const m = p.m.toLocaleString("ar-EG");
  if (r.why == "min") w().toast("أقل كمية " + m + " قطعة");
  else if (r.why == "max") w().only(p);
}

/* تحديث السلة بعد تغيير كمية أو إضافة */
export function cartRefresh() {
  if (!Object.keys(w().S.cart).length) {
    w().render();
    return;
  }
  w().__omda.react.rerender();
  w().nav();
}

/* زيادة/تقليل كمية بخطوة الحد الأدنى (cartStep) */
export function cartStep(id, d) {
  const p = w().byId(id);
  if (!p) return;
  let q = (w().S.cart[id] || p.m) + d * p.m;
  const mx = w().avl(p);
  if (q < p.m) q = p.m;
  if (mx >= p.m && q > mx) {
    q = Math.max(p.m, mx);
    w().toast("المتاح " + mx.toLocaleString("ar-EG") + " قطعة بس");
  }
  w().S.cart[id] = q;
  w().save();
  const el = document.querySelector('[data-qc="' + id + '"]');
  if (el) el.value = q;
  cartRefresh();
  const cp = document.querySelector("#cp" + id);
  if (cp) cp.textContent = w().fmt(p.p * q);
}

/* الكمية بالكتابة (cartQty) — بترجع للحد الأدنى/المتاح */
export function cartQty(id, el) {
  const p = w().byId(id);
  if (!p) return;
  const r = w().qfix(p, el.value);
  w().S.cart[id] = r.q;
  el.value = r.q;
  el.classList.remove("bad");
  const mn = document.querySelector("#cm" + id);
  if (mn) mn.classList.remove("err");
  w().save();
  if (r.why) qtoast(p, r);
  cartRefresh();
}

/* إضافة للسلة (add) */
export function add(id, q) {
  const p0 = w().byId(id);
  const n0 = (w().S.cart[id] || 0) + (q || p0.m);
  if (n0 > w().avl(p0)) {
    if (w().sold(p0)) w().toast("الصنف ده نفد");
    else w().only(p0);
    return false;
  }
  w().S.cart[id] = n0;
  w().save();
  w().nav();
  fxAdd(id);
  try {
    navigator.vibrate && navigator.vibrate(12);
  } catch (e) {}
  w().toast("تمت الإضافة للسلة");
  return true;
}

/* مفضلة (fav) */
export function fav(id) {
  const i = w().S.favs.indexOf(id);
  let on;
  if (i > -1) {
    w().S.favs.splice(i, 1);
    on = false;
  } else {
    w().S.favs.push(id);
    on = true;
  }
  w().save();
  const bs = document.querySelectorAll('[data-fav="' + id + '"]');
  for (let j = 0; j < bs.length; j++) {
    bs[j].classList.toggle("on", on);
    bs[j].textContent = on ? "♥" : "♡";
    if (on && !w().fxRM) bs[j].classList.add("fpop");
  }
  if (w().S.tab == "favs") w().render();
}

/* التنقل بين التبويبات (go) */
export function go(t) {
  w().exitPV();
  w().S.tab = t;
  if (t == "cart") w().S.ctab = 0;
  if (t == "orders") w().S.ctab = 1;
  if (t == "cats") {
    w().S.cat = "all";
    w().S.sub = "";
  }
  try {
    if (location.hash.slice(1) !== t) history.replaceState(history.state, "", "#" + t);
  } catch (e) {}
  w().closeSheet();
  w().render();
  scrollTo(0, 0);
}

/* ضغطة أي زرار [data-tab] (الدوك، أقسام الخدمات، أزرار الرجوع) — نفس فرع المعالج القديم */
export function tabClick(t) {
  if ((t == "gedia" || t == "fawry") && w().MKBN[w().S.tab]) w().MKB = w().S.tab;
  go(t);
}

/* شيل صنف من السلة (data-rm) */
export function removeItem(id) {
  delete w().S.cart[id];
  w().save();
  w().render();
}

/* تفريغ السلة (data-clear) */
export function clearCart() {
  w().S.cart = {};
  w().save();
  w().render();
}

export const actions = { fxAdd, qtoast, cartRefresh, cartStep, cartQty, add, fav, go, tabClick, removeItem, clearCart };
