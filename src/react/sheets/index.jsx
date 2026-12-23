import { css, fmt, num } from "../format.js";
import { L } from "../legacy.js";
import { tabClick } from "../actions.js";

const t = (id) => "#" + String(id).slice(-5).toUpperCase();

/* ===== إتمام الطلب: بيانات المحل (openCk) ===== */
export function CkSheet() {
  const T = window.tot();
  const h = L.S.shop;
  const v = (x) => (x == null ? "" : String(x));
  return (
    <>
      <h2>بيانات المحل</h2>
      <p>بتتبعت مع الطلب للإدارة، وبتتحفظ للمرة الجاية.</p>
      <input className="fld" id="sn" placeholder="اسم المحل" defaultValue={v(h.n)} autoComplete="organization" />
      <input className="fld" id="sp2" type="tel" inputMode="tel" placeholder="رقم الموبايل" defaultValue={v(h.p)} autoComplete="tel" />
      <input className="fld" id="sc" placeholder="المدينة / المنطقة" defaultValue={v(h.c)} />
      <input className="fld" id="sm" placeholder="ملاحظات (اختياري)" />
      <div className="ckfoot">
        <div className="sum">
          <div className="t" style={css("border:0;margin:0;padding:0")}>
            <span>الإجمالي</span>
            <span>{fmt(T.all)}</span>
          </div>
        </div>
        <button className="wa" data-send="1" style={css("background:var(--ac);color:var(--acink)")}>
          أرسل الطلب
        </button>
      </div>
    </>
  );
}

/* ===== اختيار الثيم (openThemes) ===== */
export function ThemesSheet() {
  const c = window.curT();
  return (
    <>
      <h2>اختار الثيم</h2>
      <p>اختار ثيم جاهز، أو ابني ثيمك بنفسك من لونين أو تلاتة. الثيمات للوضع الفاتح، واختيارك بيتحفظ.</p>
      <div className="thm">
        {window.THEMES.map((x) => {
          const cu = x[0] === "custom";
          return (
            <button key={x[0]} data-theme={x[0]} className={(x[0] === c ? "on" : "") + (cu ? " cu" : "")}>
              <i style={css("background:linear-gradient(135deg," + x[2] + " 0 56%," + x[3] + " 56%)")}>{cu && !window.CU ? "\uFF0B" : ""}</i>
              <span>{x[1]}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

/* ===== ثيم مخصص (cuView) ===== */
function CuRow({ k, t: title, d, v }) {
  return (
    <label>
      <input type="color" data-cc={k} defaultValue={v} />
      <span>
        {title}
        <small>{d}</small>
      </span>
      <b data-cv={k}>{v.toUpperCase()}</b>
    </label>
  );
}
export function CustomThemeSheet() {
  const c = window.CU || window.cuDef();
  const n3 = !!c.a;
  const ac = c.a || window.cuAcc();
  return (
    <>
      <h2>ثيم مخصص</h2>
      <p>اختار الألوان وهتشوف التغيير على التطبيق فورًا.</p>
      <div className="cst">
        <div className="seg">
          <button data-cn="2" className={n3 ? "" : "on"}>
            لونين
          </button>
          <button data-cn="3" className={n3 ? "on" : ""}>
            تلاتة ألوان
          </button>
        </div>
        <CuRow k="b" t="لون الخلفية" d="خلفية الصفحات" v={c.b} />
        <CuRow k="c" t="لون البطاقات والعناصر" d="المنتجات والقوائم والقائمة السفلية" v={c.c} />
        {n3 ? <CuRow k="a" t="اللون المميز" d="الأزرار والبانر والتأكيد" v={ac} /> : null}
        <div className="acts">
          <button data-cback="1">رجوع للثيمات</button>
          <button className="ok" data-cdone="1">
            تمام
          </button>
        </div>
      </div>
    </>
  );
}

/* ===== الباكدجات (pkgs / pkgHtml / pkgBudget) ===== */
function PkgCard({ list, title, note }) {
  const tot = window.pkgTotal(list);
  const pct = window.pkgDisc(list.length);
  const off = Math.round(tot * pct);
  const price = tot - off;
  const free = tot >= window.PKG_FREESHIP;
  const badge = (pct ? "خصم " + Math.round(pct * 100) + "٪" : "") + (free ? " · شحن مجاني" : "");
  const ids = list.map((p) => p.id).join(",");
  return (
    <div className="ohc" style={css("margin-bottom:12px")}>
      <div className="r">
        <b>{title}</b>
        <span className="st">{badge}</span>
      </div>
      <ul className="ol">
        {list.map((p) => {
          const q = window.pkgQ(p);
          return (
            <li key={p.id}>
              <span>
                {p.n}
                {q > 1 ? (
                  <>
                    {" "}
                    <b style={css("color:var(--c1)")}>{"× " + num(q)}</b>
                  </>
                ) : null}{" "}
                <small style={css("color:var(--mut)")}>{"· " + window.pkgCatName(p.c)}</small>
              </span>
              <b>{fmt(window.pkgLine(p))}</b>
            </li>
          );
        })}
      </ul>
      {note ? <p style={css("margin:6px 0 0;font-size:12.5px;color:var(--mut)")}>{note}</p> : null}
      <div style={css("margin-top:10px;display:flex;align-items:baseline;gap:8px;flex-wrap:wrap")}>
        <b style={css("font-size:18px;white-space:nowrap")}>{fmt(price)}</b>
        {off ? <small style={css("text-decoration:line-through;color:var(--mut);white-space:nowrap")}>{fmt(tot)}</small> : null}
        {off ? <small style={css("color:#15803d;font-weight:800;font-size:12.5px;white-space:nowrap")}>{"وفّرت " + fmt(off)}</small> : null}
      </div>
      <div style={css("display:flex;gap:6px;margin-top:8px")}>
        <button className="ag" data-pkgadd={ids} style={css("flex:1")}>
          ضيف الكل للسلة
        </button>
        <button className="ag" data-pkgshare={ids} data-pkgtitle={title} style={css("flex:0 0 auto;background:transparent;color:var(--ink);border:1px solid var(--ln)")}>
          شارك
        </button>
      </div>
    </div>
  );
}
export function PkgsSheet() {
  const out = window.__pkgOut;
  let body;
  if (out) {
    const { v, plan } = out;
    if (!plan.list.length) {
      body = (
        <div className="empty">
          <b>الميزانية صغيرة على منتجات المتجر</b>
          {"أرخص باكدج ممكن يبدأ من " + fmt(plan.coverCost) + "."}
        </div>
      );
    } else {
      const note = plan.short
        ? "غطّى " + num(plan.covered.length) + " قسم من " + num(window.pkgCats().length) + ". فات: " + plan.missed.map(window.pkgCatName).join("، ") + ". أقل ميزانية تغطي كل الأقسام " + fmt(plan.coverCost) + "."
        : "غطّى " + num(plan.covered.length) + " قسم كاملين، والكميات متظبطة على ميزانيتك — فاضل " + fmt(Math.max(0, v - window.pkgTotal(plan.list))) + ".";
      body = (
        <>
          <PkgCard list={plan.list} title={"باكدج بميزانية " + fmt(v)} note={note} />
          <button className="more" data-pkgs="1" style={css("margin-top:6px")}>
            رجوع للباكدجات الجاهزة
          </button>
        </>
      );
    }
  } else {
    const sets = window.PKGSETS.map((st, i) => {
      const l = window.pkgSetList(st);
      return l.length ? <PkgCard key={i} list={l} title={st.t} note={st.s ? "" : "بيغطي " + num(l.length) + " قسم"} /> : null;
    }).filter(Boolean);
    body = sets.length ? (
      sets
    ) : (
      <div className="empty">
        <b>مفيش منتجات كفاية دلوقتي</b>جرّب تاني بعد شوية.
      </div>
    );
  }
  return (
    <>
      <h2>{"\uD83C\uDF81 الباكدجات"}</h2>
      <p>{"باكدج جاهز من أقسام مختلفة، أو باكدج على ميزانيتك — بيغطي الأقسام كلها الأول. الخصم بيتدرج: ٣ أصناف ٥٪ · ٥ أصناف ٨٪ · ٨ أصناف أو أكتر ١٢٪، وشحن مجاني فوق " + fmt(window.PKG_FREESHIP) + "."}</p>
      <div style={css("display:flex;gap:8px;margin:12px 0")}>
        <input id="pkb" type="number" inputMode="numeric" placeholder="ميزانيتك بالجنيه" style={css("flex:1;min-width:0;background:var(--bg);border:1px solid var(--ln);border-radius:12px;padding:12px;font:inherit")} />
        <button className="ag" data-pkgbud="1" style={css("white-space:nowrap")}>
          اعمل باكدج
        </button>
      </div>
      <div id="pkout">{body}</div>
    </>
  );
}

/* ===== رسائل نجاح (doneSheet / okSheet) ===== */
export function DoneSheet({ t: title, x, sub }) {
  return (
    <div className="empty" style={css("padding:24px 8px")}>
      <div style={{ fontSize: 56 }}>{"\u2705"}</div>
      <b>{title}</b>
      {x}
      {sub ? (
        <>
          <br />
          <small>{sub}</small>
        </>
      ) : null}
      <br />
      <button data-close="1">تمام</button>
    </div>
  );
}
export function OkSheet({ id, pts }) {
  return (
    <div className="empty" style={css("padding:24px 8px")}>
      <div style={{ fontSize: 56 }}>{"\u2705"}</div>
      <b>تم إرسال طلبك</b>وصل للوحة الإدارة وهنتواصل معاك لتأكيده.
      <br />
      <small>{"رقم الطلب " + t(id)}</small>
      {+pts > 0 ? <div style={css("margin-top:10px;font-size:13px;font-weight:700;color:var(--mut)")}>{"\u2B50 هتاخد " + num(+pts) + " نقطة في رصيدك بعد ما الطلب يتسلم"}</div> : null}
      <br />
      <button data-tab="home" onClick={() => tabClick("home")}>تمام</button>
    </div>
  );
}

/* ===== ابعتلنا رسالة (openMsg) ===== */
export function MsgSheet() {
  const h = L.S.shop || {};
  const m = (L.ME && L.ME.s) || {};
  return (
    <>
      <h2>ابعتلنا رسالة</h2>
      <p>اكتب بياناتك ورسالتك وهنرد عليك من لوحة الإدارة.</p>
      <section className="mp-frm">
        <h2>بياناتك</h2>
        <label htmlFor="msn">الاسم</label>
        <input id="msn" defaultValue={m.name || h.n || ""} autoComplete="name" />
        <label htmlFor="msp">رقم الموبايل</label>
        <input id="msp" type="tel" inputMode="tel" defaultValue={m.phone || h.p || ""} autoComplete="tel" />
        <label htmlFor="mst">رسالتك</label>
        <textarea id="mst" rows={4} placeholder="اكتب رسالتك هنا" style={css("display:block;width:100%;box-sizing:border-box;min-height:104px;padding:12px 14px;border-radius:14px;border:2px solid #E4E6EE;background:#F7F8FB;color:#14182B;font:inherit;resize:vertical")} />
        <button data-msgsend="1" style={css("display:block;width:100%;box-sizing:border-box;height:56px;margin-top:16px;border:0;border-radius:16px;background:#1B2A5C;color:#fff;font:800 17px Alexandria,Tahoma,sans-serif;cursor:pointer")}>
          ابعت الرسالة
        </button>
      </section>
    </>
  );
}

/* ===== حذف الحساب (delAccAsk) ===== */
export function DelAccSheet() {
  return (
    <>
      <h2>حذف الحساب</h2>
      <p>ده حذف نهائي ومش بيرجع: بيانات المحل، طلباتك السابقة، طلبات المكن، ورسايل الدعم بتتمسح، وحسابك نفسه بيتقفل. لو رجعت تاني هتبدأ من الأول.</p>
      <button data-delaccdo="1" style={css("display:block;width:100%;box-sizing:border-box;height:56px;border:0;border-radius:16px;background:#B3261E;color:#fff;font:800 17px Alexandria,Tahoma,sans-serif;cursor:pointer")}>
        أيوه، احذف حسابي
      </button>
      <button data-close="1" style={css("display:block;width:100%;box-sizing:border-box;height:52px;margin-top:10px;border:2px solid #E4E6EE;border-radius:16px;background:#fff;color:#14182B;font:800 16px Alexandria,Tahoma,sans-serif;cursor:pointer")}>
        رجوع
      </button>
    </>
  );
}

/* ===== إلغاء وتعديل الطلب (oCancel / oEdit) ===== */
export function OCancelSheet({ i, o }) {
  return (
    <>
      <h2>إلغاء الطلب</h2>
      <p>{"طلب " + t(o.id) + " هيتلغي نهائي. تقدر تعمل طلب جديد في أي وقت."}</p>
      <div className="ckfoot">
        <button className="wa" data-ocanceldo={i} style={css("background:#B3261E;color:#fff")}>
          أيوه، الغيه
        </button>
        <button data-close="1">رجوع</button>
      </div>
    </>
  );
}
export function OEditSheet({ i, o }) {
  return (
    <>
      <h2>تعديل الطلب</h2>
      <p>غيّر الكميات، وحط صفر للصنف اللي مش عايزه.</p>
      {o.items.map((it, j) => (
        <div key={j} style={css("display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--ln)")}>
          <span style={css("flex:1;min-width:0")}>
            <b style={css("display:block;font-size:14px")}>{it.n}</b>
            <small style={css("color:var(--mut);font-size:12px")}>{fmt(it.price) + " للقطعة"}</small>
          </span>
          <input className="qin" type="number" inputMode="numeric" min="0" step="1" defaultValue={it.q} data-oeq={j} onInput={() => window.oEditCalc()} style={css("width:74px;text-align:center;background:var(--bg);border:1px solid var(--ln);border-radius:10px;padding:8px;font:inherit")} />
        </div>
      ))}
      <div className="sum" id="oetot" />
      <div className="ckfoot">
        <button className="wa" data-oesave={i}>
          حفظ التعديل
        </button>
        <button data-close="1">رجوع</button>
      </div>
    </>
  );
}
