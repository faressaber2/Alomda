import Grid from "./Grid.jsx";
import CatImg from "./CatImg.jsx";
import { L } from "../legacy.js";
import { num } from "../format.js";

/* "مقدرناش نحمّل المنتجات" + زرار إعادة المحاولة (retryBox) */
export function RetryBox() {
  return (
    <div className="empty">
      <b>مقدرناش نحمّل المنتجات</b>اتأكد إن النت شغال وجرّب تاني.
      <button className="more" data-retry="1">
        إعادة المحاولة
      </button>
    </div>
  );
}

/* هياكل التحميل (skCards / skGrid) */
export function SkCards({ n }) {
  return Array.from({ length: n }, (_, i) => (
    <div className="skc" aria-hidden="true" key={i}>
      <i className="sk sk-a" />
      <div className="sk-tx">
        <i className="sk sk-l" />
        <i className="sk sk-l s" />
      </div>
      <i className="sk sk-pr" />
      <i className="sk sk-mq" />
      <i className="sk sk-bt" />
    </div>
  ));
}
export function SkGrid() {
  return (
    <div className="grid" aria-busy="true" aria-label="بيحمّل المنتجات">
      <SkCards n={4} />
    </div>
  );
}

/* سطر ملاحظة نتايج البحث (snote) */
export function Snote({ r, q }) {
  const m = r.meta || {};
  const n = num(r.length);
  if (!r.length || m.mode === "device") return null;
  if (m.mode === "close") return <p className="mqn">{"مفيش تطابق كامل مع «" + q + "» — دي أقرب النتايج (" + n + ")"}</p>;
  if (m.mode === "typo" && m.fix && m.fix.length) {
    return <p className="mqn">{"اتعرضت نتايج «" + m.fix.map((f) => f.to).join("، ") + "» بدل «" + m.fix.map((f) => f.from).join("، ") + "» (" + n + ")"}</p>;
  }
  return <p className="mqn">{"✅ " + n + " نتيجة"}</p>;
}

/* "مفيش نتايج" + أقرب نتايج + الأكثر بحثاً + الأقسام (noRes) */
export function NoRes({ q }) {
  let alt = null;
  try {
    const r2 = window.SE.run(L.P, q, {}).list;
    if (r2 && r2.length) {
      alt = (
        <>
          <div className="sec">
            <h2>بس عندنا حاجات قريبة</h2>
          </div>
          <Grid list={r2.slice(0, 6)} />
        </>
      );
    }
  } catch (e) {}
  const pp = window.popTop(6);
  return (
    <>
      <div className="empty">
        <b>{"مفيش نتايج لـ «" + q + "»"}</b>جرّب كلمة أبسط أو اسم القسم، أو كلّمنا وهنوفرهالك.
        <br />
        <button data-msg="1">ابعتلنا رسالة</button>
      </div>
      {alt}
      {pp.length ? (
        <>
          <div className="sec">
            <h2>الأكثر بحثاً</h2>
          </div>
          <div className="chips">
            {pp.map((x) => (
              <button data-sg={x} key={x}>
                {x}
              </button>
            ))}
          </div>
        </>
      ) : null}
      <div className="sec">
        <h2>أو تصفّح الأقسام</h2>
      </div>
      <div className="cstrip">
        {L.CATS.map((c) => (
          <button data-cat={c[0]} key={c[0]}>
            <CatImg c={c} />
            <b>{c[1]}</b>
          </button>
        ))}
      </div>
    </>
  );
}
