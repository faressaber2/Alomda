import { PH } from "../../lib/images.js";

/* أيقونات الدخول (AIC): محتوى الـ svg من جدول AI الأصلي */
function Aic({ n, c }) {
  return <svg className={"ic " + (c || "")} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: window.AI[n] }} />;
}

/* حقل الدخول بالأيقونة والـ label العايم (AF) */
function Af({ id, label, icon, props, tail }) {
  return (
    <div className={"au-f" + (["ap", "aw", "an", "ao", "ac"].indexOf(id) > -1 ? " g" : "")}>
      <Aic n={icon} />
      <input id={id} placeholder=" " {...props} />
      <label htmlFor={id}>{label}</label>
      {tail || null}
    </div>
  );
}

/* كارت المنتج الطايرة في الهيرو (AP) */
function Ap({ cls, c }) {
  c = c || {};
  const src = c.img || (c.id != null && PH[c.id] ? "https://images.unsplash.com/photo-" + PH[c.id] + "?auto=format&fit=crop&w=240&h=240&q=70" : "");
  return (
    <div className={"au-p " + cls}>
      <i>
        {c.emo || ""}
        {src ? <img src={src} alt="" width="240" height="240" decoding="async" /> : null}
      </i>
      <b>{c.label || ""}</b>
    </div>
  );
}

/* شاشة الدخول وتسجيل المحل — منقولة من authPage في index.html الأصلي */
export default function Auth() {
  const NEW = window.NEW;
  const intro = window.INTRO && !NEW;
  if (intro) window.INTRO = 0;
  const LC = window.loginCards();
  const top = (
    <button className="au-mode" data-mode="1" aria-label="تغيير المظهر">
      <Aic n="sun" c="sun" />
      <Aic n="moon" c="moon" />
    </button>
  );
  if (NEW) {
    return (
      <div className="au two">
        {top}
        <div className="au-brand">
          <h1>العمدة</h1>
        </div>
        <div className="au-wrap">
          <div className="au-card">
            <div className="au-steps" role="img" aria-label="الخطوة ٢ من ٢">
              <i />
              <i />
            </div>
            <h2>عرّفنا على محلك</h2>
            <p className="au-sub">
              {NEW.fresh ? "عملنا حساب جديد برقم " : "فاضل بيانات المحل لرقم "}
              <b dir="ltr">{NEW.ph}</b>
            </p>
            <Af id="an" label="اسم المحل" icon="store" props={{ autoComplete: "organization", maxLength: 60 }} />
            <Af id="ao" label="اسم صاحب المحل" icon="user" props={{ autoComplete: "name", maxLength: 60 }} />
            <Af id="ac" label="العنوان: المنطقة والشارع" icon="pin" props={{ autoComplete: "street-address", maxLength: 120 }} />
            <p className="ae" id="ae" role="alert" />
            <button className="au-go" id="ab" data-auth="1">
              سجّل المحل
            </button>
            <button className="au-link" data-leave="1">
              {NEW.fresh ? "الرقم غلط؟ ارجع" : "تسجيل الخروج"}
            </button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className={"au" + (intro ? " intro" : "")}>
      {top}
      <div className="au-hero" aria-hidden="true">
        <svg className="au-cable" viewBox="0 0 330 172">
          <path className="wire" d="M-40 14C40-14 66 150 152 166S238 22 298 16" />
          <g className="plug">
            <rect x="294" y="7" width="26" height="18" rx="6" fill="#FFC93C" />
            <rect x="319" y="11" width="11" height="10" rx="3" fill="#B9C0D4" />
          </g>
        </svg>
        <Ap cls="a" c={LC[0]} />
        <Ap cls="b" c={LC[1]} />
        <Ap cls="c" c={LC[2]} />
      </div>
      <div className="au-brand">
        <h1>العمدة ستور</h1>
        <p>لأكسسوارات المحمول جملة الجملة</p>
      </div>
      <div className="au-wrap">
        <div className="au-card">
          <h2>ادخل أو سجّل محلك</h2>
          <p className="au-sub">لو رقمك جديد هنعملك حساب على طول.</p>
          <Af
            id="ap"
            label="رقم الموبايل"
            icon="phone"
            props={{ type: "tel", inputMode: "numeric", pattern: "[0-9]*", autoComplete: "username", dir: "ltr", maxLength: 11 }}
            tail={
              <span className="tick">
                <Aic n="ok" />
              </span>
            }
          />
          <Af
            id="aw"
            label="كلمة السر"
            icon="lock"
            props={{ type: "password", autoComplete: "current-password", dir: "ltr" }}
            tail={
              <button type="button" data-eye="1" aria-label="إظهار كلمة السر" aria-pressed="false">
                <Aic n="eye" />
              </button>
            }
          />
          <p className="ae" id="ae" role="alert" />
          <button className="au-go" id="ab" data-auth="1">
            متابعة
          </button>
          <button className="au-link" data-msg="1">
            مش عارف تدخل؟ كلّمنا
          </button>
        </div>
      </div>
      <button className="au-guest" data-guest="1">
        تصفّح المنتجات من غير تسجيل
      </button>
    </div>
  );
}
