import { useEffect, useRef } from "react";
import { picUrl } from "../../lib/images.js";
import { Bn } from "../components/Header.jsx";
import { css, fmt, num } from "../format.js";
import { L } from "../legacy.js";
import { cartQty, cartStep, clearCart, removeItem, tabClick } from "../actions.js";

const E = {
  cart: "\uD83D\uDED2", // 🛒
  trash: "\uD83D\uDDD1", // 🗑
  ticket: "\uD83C\uDF9F\uFE0F", // 🎟️
  star: "\u2B50", // ⭐
  yellow: "\uD83D\uDFE1", // 🟡
  check: "\u2705", // ✅
  receipt: "\uD83E\uDDFE", // 🧾
  edit: "\u270F\uFE0F", // ✏️
  cross: "\u2716", // ✖
  minus: "\u2212", // −
};

/* شريط التقدّم (PG) + رسالة الحد الأدنى/الخصم الجاي (prog) */
function Pg({ m, r }) {
  return (
    <div className="prog">
      <p>{m}</p>
      <div className="bar">
        <i style={{ width: Math.min(100, Math.round(r * 100)) + "%" }} />
      </div>
    </div>
  );
}
function Prog({ t }) {
  const MIN = window.MIN_ORDER;
  if (t.sub < MIN) return <Pg m={"فاضل " + fmt(MIN - t.sub) + " للوصول للحد الأدنى للطلب"} r={t.sub / MIN} />;
  const nx = window.DISC.filter((x) => t.sub < x[0])[0];
  return nx ? <Pg m={"ضيف " + fmt(nx[0] - t.sub) + " واحصل على خصم " + num(nx[1]) + "٪"} r={t.sub / nx[0]} /> : <Pg m={"وصلت لأعلى خصم: " + num(t.dr) + "٪ على طلبك"} r={1} />;
}

/* رأس السلة: عدد القطع + شريط التقدّم (cartHead) */
export function CartHead({ t }) {
  return (
    <>
      <header className="top ctop">
        <span className="pill">{num(t.n) + " قطعة"}</span>
      </header>
      <Bn />
      <Prog t={t} />
    </>
  );
}

/* ملخص الأسعار + الكوبون + النقاط (cartSum) */
export function CartSum({ t }) {
  const S = L.S;
  const box = "display:flex;align-items:center;gap:8px;background:var(--glass);color:var(--ink);border-radius:14px;padding:10px 12px;margin:10px 0 4px";
  const sub = "display:block;font-weight:400;color:var(--mut);font-size:12px";
  const cp = t.cpn ? (
    <div style={css(box)}>
      <span style={css("flex:1;font-weight:700;font-size:14px")}>
        {E.ticket + " " + t.cpn.code}
        <small style={css(sub)} id="cpncd">
          {window.cpnLeft(t.cpn)}
        </small>
      </span>
      <button data-cpnrm="1" style={css("border:1px solid var(--ln);background:var(--surf);color:var(--ink);border-radius:12px;padding:8px 12px;font:inherit;cursor:pointer")}>
        إزالة
      </button>
    </div>
  ) : (
    <div style={css("display:flex;gap:8px;margin:10px 0 4px")}>
      <input id="cpnin" type="text" placeholder="كود الخصم" autoComplete="off" style={css("flex:1;min-width:0;background:var(--glass);color:var(--ink);border:0;border-radius:14px;padding:12px;font:inherit")} />
      <button data-cpnap="1" style={css("border:0;background:#111;color:#fff;border-radius:14px;padding:0 18px;font:inherit;cursor:pointer")}>
        تطبيق
      </button>
    </div>
  );
  let pr = null;
  if (L.ME && window.ptsBal() > 0) {
    const on = !!S.usePts;
    pr = (
      <div style={css(box)}>
        <span style={css("flex:1;font-weight:700;font-size:14px")}>
          {E.star + " نقاطك: " + num(window.ptsBal())}
          {on && t.pts ? <small style={css(sub)}>{"بتخصم " + fmt(t.pts) + " من الطلب"}</small> : <small style={css(sub)}>{"النقطة = " + fmt(window.PTS.val) + " خصم · بتتضاف بعد ما الطلب يتسلم"}</small>}
        </span>
        <button data-usepts="1" style={css("border:0;border-radius:12px;padding:8px 12px;font:inherit;cursor:pointer;" + (on ? "background:var(--ac);color:var(--acink);border:1px solid var(--ac)" : "background:var(--surf);color:var(--ink);border:1px solid var(--ln)"))}>
          {on ? "إلغاء" : "استخدام"}
        </button>
      </div>
    );
  }
  return (
    <>
      <div className="sum">
        <div>
          <span>المجموع</span>
          <span>{fmt(t.sub)}</span>
        </div>
        {t.ds ? (
          <div className="sv">
            <span>{"خصم الكمية (" + num(t.dr) + "٪)"}</span>
            <span>{E.minus + " " + fmt(t.ds)}</span>
          </div>
        ) : null}
        {t.cds ? (
          <div className="sv">
            <span>{"خصم الكوبون" + (t.cpn && t.cpn.max && t.cds >= t.cpn.max ? " (أقصى " + fmt(t.cpn.max) + ")" : "")}</span>
            <span>{E.minus + " " + fmt(t.cds)}</span>
          </div>
        ) : null}
        {t.pkgDs ? (
          <div className="sv">
            <span>{"خصم الباكدج (" + Math.round(t.pkgPct * 100) + "٪)"}</span>
            <span>{E.minus + " " + fmt(t.pkgDs)}</span>
          </div>
        ) : null}
        {t.pts ? (
          <div className="sv">
            <span>خصم النقاط</span>
            <span>{E.minus + " " + fmt(t.pts)}</span>
          </div>
        ) : null}
        <div>
          <span>الشحن</span>
          <span>{t.ship ? fmt(t.ship) : "مجاني"}</span>
        </div>
        <div className="t">
          <span>الإجمالي</span>
          <span>{fmt(t.all)}</span>
        </div>
      </div>
      {S.cpn && !t.cpn ? (
        <div className="sv" style={css("background:rgba(217,59,48,.1);color:#B3261E;border-radius:12px;padding:8px 10px;margin-top:8px;font-size:12.5px;font-weight:700")}>
          {E.ticket + " " + S.cpn + " مش متطبق: " + window.cpnWhy(t.sub)}
        </div>
      ) : null}
      {cp}
      {pr}
    </>
  );
}

/* خانة الكمية: uncontrolled، وسمة value بتفضل زي ما اتبنت (مستمعات الكتابة القديمة هي اللي بتقرا القيمة وبتعدّلها) */
function QtyInput({ id, q }) {
  const init = useRef(null);
  const ref = useRef(null);
  if (init.current === null) init.current = q;
  // حدث change الأصلي (بعد الخروج من الخانة أو Enter) — نفس سلوك المستمع القديم، بس ملك المكوّن
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const h = () => cartQty(id, el);
    el.addEventListener("change", h);
    return () => el.removeEventListener("change", h);
  }, [id]);
  return <input ref={ref} className="qin" data-qc={id} type="text" inputMode="numeric" pattern="[0-9]*" enterKeyHint="done" autoComplete="off" defaultValue={init.current} aria-label="الكمية" />;
}

/* السلة: الأصناف + الملخص + زرار الطلب (cart0) */
function Cart0() {
  const S = L.S;
  const ids = Object.keys(S.cart);
  if (!ids.length) {
    return (
      <>
        <header className="top ctop">
          <span className="pill">٠ قطعة</span>
        </header>
        <div className="empty">
          <div style={{ fontSize: 56 }}>{E.cart}</div>
          <b>السلة فاضية</b>ضيف منتجات وكمّل طلبك.
          <br />
          <button data-tab="home" onClick={() => tabClick("home")}>تصفّح المنتجات</button>
        </div>
      </>
    );
  }
  const t = window.tot();
  const ok = t.sub >= window.MIN_ORDER;
  return (
    <>
      <div id="cth">
        <CartHead t={t} />
      </div>
      {ids.map((id) => {
        const p = window.byId(id);
        const q = S.cart[id];
        const img = picUrl(p, 160, L.CATS);
        return (
          <div className="row" key={id}>
            <div className="th" style={{ "--h": String(p.h) }}>
              {img ? <img src={img} alt={p.n} loading="eager" decoding="async" /> : null}
            </div>
            <div className="inf">
              <h3>{p.n}</h3>
              <small>{fmt(p.p) + " للقطعة"}</small>
              <small className="mn" id={"cm" + id}>
                {"أقل كمية " + num(p.m) + " قطعة"}
              </small>
              <b id={"cp" + id}>{fmt(p.p * q)}</b>
            </div>
            <div className="rowq">
              <div className="qrow">
                <button className="qs" data-qm={id} aria-label="تقليل الكمية" onClick={() => cartStep(id, -1)}>
                  {E.minus}
                </button>
                <QtyInput id={id} q={q} />
                <button className="qp" data-qa={id} aria-label="زيادة الكمية" onClick={() => cartStep(id, 1)}>
                  +
                </button>
              </div>
              <button className="rm" data-rm={id} aria-label="شيل من السلة" onClick={() => removeItem(id)}>
                {E.trash}
              </button>
            </div>
          </div>
        );
      })}
      <div id="csum">
        <CartSum t={t} />
      </div>
      <button className="wa" id="cbtn" data-order="1" disabled={!ok}>
        {ok ? "أكمل الطلب" : "الحد الأدنى للطلب " + fmt(window.MIN_ORDER)}
      </button>
      <button className="clr" data-clear="1" onClick={() => clearCart()}>
        تفريغ السلة
      </button>
    </>
  );
}

/* تبويبات السلة / طلباتي (cTabs) */
function CTabs({ snap }) {
  const h = snap.h;
  const sub = snap.ctab ? 1 : 0;
  const base = "flex:1;border-radius:22px;padding:11px 6px;font:inherit;font-weight:800;font-size:15px;cursor:pointer;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);";
  const off = base + "border:1px solid rgba(255,255,255,.55);background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,.10));box-shadow:0 6px 14px rgba(10,14,40,.12),inset 0 1px 0 rgba(255,255,255,.75);color:var(--ink);";
  const on = base + "border:1px solid color-mix(in srgb,var(--ac) 55%,#fff);background:linear-gradient(180deg,rgba(255,255,255,.28),rgba(255,255,255,.02)),var(--ac);box-shadow:0 6px 16px color-mix(in srgb,var(--ac) 40%,transparent),inset 0 1px 0 rgba(255,255,255,.45);color:var(--acink);";
  const tb = (v, txt, n) => (
    <button data-ctab={v} style={css(sub === v ? on : off)}>
      {txt}
      {n ? (
        <>
          {" "}
          <span style={css("opacity:.8;font-size:13px")}>{"(" + num(n) + ")"}</span>
        </>
      ) : null}
    </button>
  );
  return (
    <div style={css("display:flex;justify-content:space-between;gap:8px;background:var(--glass);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border:1px solid var(--ln);border-radius:28px;padding:8px;box-shadow:0 8px 24px rgba(10,14,40,.12);margin:4px 0 16px")}>
      {tb(0, "السلة", snap.cartN)}
      {tb(1, "طلباتي", h.length)}
    </div>
  );
}

/* تتبّع حالة الطلب (trkHtml) */
function Trk({ o }) {
  if (o.status === "cancelled") return <div className="otrk cx">الطلب ملغي</div>;
  const st = ["new", "processing", "shipped", "done"];
  const labels = ["اتعمل", "قيد التجهيز", "اتشحن", "اتسلم"];
  let i = st.indexOf(o.status || "new");
  if (i < 0) i = 0;
  return (
    <div className="otrk">
      {labels.map((t, k) => (
        <i className={k <= i ? "on" : ""} key={k}>
          <b />
          <span>{t}</span>
        </i>
      ))}
    </div>
  );
}

/* ملاحظة النقاط على الطلب (ptsNote) */
function PtsNote({ o }) {
  const e = +o.ptsE || 0;
  const r = +o.ptsR || 0;
  if (e <= 0 || o.status === "cancelled" || r > 0) return null;
  const t = o.status === "done" ? E.star + " اتضافت " + num(e) + " نقطة لرصيدك بعد التسليم" : E.star + " هتاخد " + num(e) + " نقطة في رصيدك بعد ما الطلب يتسلم";
  return <div style={css("margin-top:8px;font-size:12px;font-weight:700;color:var(--mut)")}>{t}</div>;
}

/* كروت الطلبات (ohHtml) */
function Oh({ list }) {
  return list.map((o, i) => {
    const c = o.items.length;
    return (
      <div className="ohc" key={i}>
        <div className="r">
          <b>{new Date(o.t).toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" })}</b>
          <span className="st">{window.OST[o.status] || ""}</span>
        </div>
        <ul className="ol">
          {o.items.slice(0, 4).map((x, k) => (
            <li key={k}>
              <span>{x.n}</span>
              <b>{"× " + num(+x.q || 0)}</b>
            </li>
          ))}
          {c > 4 ? (
            <li>
              <span>{"و " + num(c - 4) + " أصناف تانية"}</span>
            </li>
          ) : null}
        </ul>
        <Trk o={o} />
        <PtsNote o={o} />
        <div className="r">
          <b>{fmt(o.total || 0)}</b>
          <span style={css("display:flex;gap:6px")}>
            {o.inv ? (
              <button className="ag" data-inv={i}>
                {E.receipt + " الفاتورة"}
              </button>
            ) : null}
            <button className="ag" data-oagain={i}>
              اطلب تاني
            </button>
          </span>
        </div>
        {o.status === "new" ? (
          <div className="r" style={css("margin-top:8px;gap:6px")}>
            <button className="ag" data-oedit={i} style={css("background:var(--surf);color:var(--ink);border:1px solid var(--ln)")}>
              {E.edit + " تعديل الطلب"}
            </button>
            <button className="ag" data-ocancel={i} style={css("background:transparent;color:#B3261E;border:1px solid #B3261E")}>
              {E.cross + " إلغاء"}
            </button>
          </div>
        ) : null}
      </div>
    );
  });
}

/* تبويب طلباتي (ordBody) */
function OrdBody({ snap }) {
  const h = snap.h;
  const LIVE = ["new", "processing", "shipped"];
  const act = h.filter((o) => LIVE.indexOf(o.status) > -1);
  const past = h.filter((o) => LIVE.indexOf(o.status) < 0);
  if (!h.length) {
    return (
      <div className="empty">
        <b>مفيش طلبات لسه</b>أول ما تعمل طلب هيظهر هنا مع حالته.
        <br />
        <button data-ctab="0">روح للسلة</button>
      </div>
    );
  }
  return (
    <>
      {!act.length ? (
        <div className="empty" style={css("padding:14px 8px")}>
          <b>مفيش طلبات شغالة</b>كل طلباتك اتسلمت أو اتلغت — تحت تلاقي السابقة.
        </div>
      ) : null}
      {act.length ? (
        <>
          <div className="sec">
            <h2>{E.yellow + " طلبات شغالة"}</h2>
            <span>{num(act.length) + " طلب"}</span>
          </div>
          <Oh list={act} />
        </>
      ) : null}
      {past.length ? (
        <>
          <div className="sec">
            <h2>{E.check + " طلبات سابقة"}</h2>
            <span>{num(past.length) + " طلب"}</span>
          </div>
          <Oh list={past} />
        </>
      ) : null}
    </>
  );
}

/* شاشة السلة — منقولة من cart في index.html الأصلي */
export default function Cart() {
  // لقطة بيانات التبويبات وقت الرسم الكامل: الأصل ما كانش بيحدّثها في تحديث السلة الجزئي (cartRefresh)، فنحافظ على نفس السلوك
  const ref = useRef(null);
  if (ref.current === null) ref.current = { h: (L.S.hist || []).slice(), ctab: L.S.ctab, cartN: Object.keys(L.S.cart || {}).length };
  const snap = ref.current;
  const has = snap.h.length > 0;
  return (
    <>
      <header className="top">
        <h1>السلة</h1>
      </header>
      {has ? <CTabs snap={snap} /> : null}
      {has && snap.ctab ? <OrdBody snap={snap} /> : <Cart0 />}
    </>
  );
}

/* شاشة طلباتي — منقولة من orders في index.html الأصلي */
export function Orders() {
  L.S.ctab = 1;
  if (!L.ME) {
    return (
      <>
        <header className="top">
          <h1>طلباتي</h1>
        </header>
        <div className="empty">
          <b>سجّل دخولك الأول</b>الطلبات بتظهر على حسابك.
          <br />
          <button data-authopen="1">تسجيل الدخول</button>
          <br />
          <button data-tab="home" onClick={() => tabClick("home")}>رجوع للمتجر</button>
        </div>
      </>
    );
  }
  window.loadHist();
  return <Cart />;
}
