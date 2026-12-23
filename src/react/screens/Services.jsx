import { LGF, LGG } from "../../lib/logo.js";
import { fmt } from "../format.js";
import { L } from "../legacy.js";
import { tabClick } from "../actions.js";

/* زرار الرجوع (bkBtn) */
function BkBtn() {
  const t = window.MKBN[window.MKB] ? window.MKB : "home";
  return (
    <button className="back" data-tab={t} onClick={() => tabClick(t)}>
      {"‹ " + window.MKBN[t]}
    </button>
  );
}

/* رأس صفحة الخدمة (mHero) */
function Hero({ k, t, d }) {
  return (
    <>
      <header className="mp-hd">
        <img className="mp-logo" src={k === "fw" ? LGF : LGG} alt={k === "fw" ? "فوري" : "جيديا"} width="76" height="76" />
        <div>
          <h1>{t}</h1>
          <span className="mp-ag">وكيل معتمد بمحافظة مطروح</span>
        </div>
      </header>
      <p className="mp-d">{d}</p>
    </>
  );
}

/* صندوق المحتوى (mRc) */
function Rc({ children }) {
  return (
    <>
      <div className="mp-slot" aria-hidden="true" />
      <div className="mp-out">
        <div className="mp-rc">{children}</div>
      </div>
    </>
  );
}

/* الخطوات التلاتة (mStp) */
function Stp() {
  return (
    <ol className="mp-stp">
      <li>
        <b>١</b>املا بياناتك
      </li>
      <li>
        <b>٢</b>ابعت الطلب
      </li>
      <li>
        <b>٣</b>هنتواصل معاك
      </li>
    </ol>
  );
}

/* اختيار طريقة الاستلام (mPl) */
function Pl({ k, t, d, v }) {
  const on = window.GP === k;
  return (
    <button className={"pl" + (on ? " on" : "")} data-plan={k} aria-pressed={on}>
      <i>{"\u2713"}</i>
      <span>
        <b>{t}</b>
        <small>{d}</small>
      </span>
      <strong>{fmt(v)}</strong>
    </button>
  );
}

/* فورم التقديم (mFrm) */
function Frm({ ids, m, h, att }) {
  const f = (k, l, v, props) => (
    <>
      <label htmlFor={ids[k]}>{l}</label>
      <input id={ids[k]} defaultValue={v || ""} {...props} />
    </>
  );
  return (
    <section className="mp-frm">
      <h2>بيانات التقديم</h2>
      {f(0, "الاسم أو اسم النشاط", m.name || h.n, { autoComplete: "name" })}
      {f(1, "رقم الموبايل", m.phone || h.p, { type: "tel", inputMode: "tel", autoComplete: "tel" })}
      {f(2, "المدينة أو العنوان في مطروح", m.city || h.c, { autoComplete: "street-address" })}
      {f(3, "ملاحظات (اختياري)", "", {})}
      <button className="mp-go" {...{ [att]: "1" }}>
        ابعت الطلب
      </button>
    </section>
  );
}

/* كارت حالة الطلب اللي اتقدّم (rqCard) */
function RqCard({ k }) {
  const o = window.RQ[k];
  const st = o.status || "new";
  const t = window.rqMs(o);
  const d = t ? new Date(t).toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" }) : "";
  const kind = k === "gedia" ? (o.plan === "dep" ? "مكنة جيديا — تأمين" : "مكنة جيديا — تمليك") : "ماكينة فوري";
  return (
    <Rc>
      <div className="mp-stt">
        <span className={"mp-pill " + (st === "contacted" ? "ok" : "wait")}>{st === "contacted" ? "تم التواصل" : "قيد المراجعة"}</span>
        <h2>{st === "contacted" ? "تم التواصل معاك" : "طلبك قيد المراجعة"}</h2>
        <p className="mp-tx">{st === "contacted" ? "كلّمناك على الرقم اللي كتبته. لو محتاج حاجة تانية كلّمنا، أو الغي الطلب من تحت." : "طلبك وصل للإدارة وهنكلمك على الرقم اللي كتبته."}</p>
        <dl className="mp-dl">
          <div>
            <dt>الطلب</dt>
            <dd>{kind}</dd>
          </div>
          {o.price ? (
            <div>
              <dt>السعر</dt>
              <dd>{fmt(o.price)}</dd>
            </div>
          ) : null}
          {o.id ? (
            <div>
              <dt>رقم الطلب</dt>
              <dd dir="ltr">{"#" + String(o.id).slice(-5).toUpperCase()}</dd>
            </div>
          ) : null}
          {d ? (
            <div>
              <dt>تاريخ التقديم</dt>
              <dd>{d}</dd>
            </div>
          ) : null}
        </dl>
        <button className="mp-cn" data-rqcx={k}>
          إلغاء الطلب
        </button>
      </div>
    </Rc>
  );
}

/* شاشة مكن جيديا — منقولة من gedia في index.html الأصلي */
export function Gedia() {
  const h = L.S.shop || {};
  const m = L.ME ? L.ME.s : {};
  window.rqLoad("gedia");
  const pd = window.RQ.gedia && window.RQD.gedia === L.ME.uid;
  return (
    <>
      <BkBtn />
      <div className="mpg">
        <Hero k="gd" t="مكن جيديا" d="جيديا شركة دفع إلكتروني. قدّم على مكنة من هنا وهنتواصل معاك." />
        {pd ? (
          <RqCard k="gedia" />
        ) : (
          <>
            <Rc>
              <h2>اختار طريقة الاستلام</h2>
              <Pl k="buy" t="تمليك" d="شراء المكنة" v={window.GB} />
              <Pl k="dep" t="تأمين" d="استلام المكنة بتأمين" v={window.GD} />
            </Rc>
            <Stp />
            <Frm ids={["gn", "gp", "gc2", "gm"]} m={m} h={h} att="data-gsend" />
          </>
        )}
      </div>
    </>
  );
}

/* شاشة ماكينة فوري — منقولة من fawry في index.html الأصلي */
export function Fawry() {
  const h = L.S.shop || {};
  const m = L.ME ? L.ME.s : {};
  window.rqLoad("fawry");
  const pd = window.RQ.fawry && window.RQD.fawry === L.ME.uid;
  return (
    <>
      <BkBtn />
      <div className="mpg">
        <Hero k="fw" t="ماكينة فوري" d="فوري من أكبر شبكات الدفع الإلكتروني في مصر. ماكينة واحدة للشحن والفواتير والدفع بالكارت والتقسيط." />
        {pd ? (
          <RqCard k="fawry" />
        ) : (
          <>
            <Rc>
              <div className="mp-price">
                <small>سعر الماكينة</small>
                <b>{fmt(window.FP)}</b>
              </div>
            </Rc>
            <Stp />
            <Frm ids={["fn", "fp", "fc", "fm"]} m={m} h={h} att="data-fsend" />
          </>
        )}
      </div>
    </>
  );
}
