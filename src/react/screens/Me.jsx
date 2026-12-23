import { css } from "../format.js";
import { num } from "../format.js";
import { L } from "../legacy.js";
import { tabClick } from "../actions.js";

/* حالة الحساب (ACC) */
function Acc() {
  const ME = L.ME;
  const AD = window.AD;
  if (!window.AU || !ME) {
    return (
      <button className="li" data-authopen="1">
        <span>تسجيل الدخول / تسجيل محل جديد</span>
        <small>دخول</small>
      </button>
    );
  }
  let s = { approved: "مفعّل", blocked: "موقوف" }[ME.s.status] || "";
  if (AD) s = AD.role === "owner" ? "المالك" : "مدير";
  return (
    <>
      <div className="li">
        <span>{AD ? AD.name : ME.s.name || "حسابي"}</span>
        <small>{s}</small>
      </div>
      {AD ? (
        <button className="li" data-admin="1">
          <span>لوحة الإدارة</span>
          <small>فتح</small>
        </button>
      ) : null}
      <button className="li" data-logout="1">
        <span>تسجيل الخروج</span>
        <small>خروج</small>
      </button>
    </>
  );
}

/* شاشة حسابي — منقولة من me في index.html الأصلي */
export default function Me() {
  const S = L.S;
  return (
    <>
      <header className="top">
        <h1>حسابي</h1>
      </header>
      <div className="list">
        <Acc />
        <button className="li" data-tab="orders" onClick={() => tabClick("orders")}>
          <span>طلباتي السابقة</span>
          <small>عرض</small>
        </button>
        <button className="li" data-tab="gedia" onClick={() => tabClick("gedia")}>
          <span>مكن جيديا للدفع الإلكتروني</span>
          <small>تقديم</small>
        </button>
        <button className="li" data-tab="fawry" onClick={() => tabClick("fawry")}>
          <span>ماكينة فوري للدفع الإلكتروني</span>
          <small>تقديم</small>
        </button>
        {S.last ? (
          <button className="li" data-reorder="1">
            <span>كرر آخر طلب</span>
            <small>{num(Object.keys(S.last).length) + " صنف"}</small>
          </button>
        ) : null}
        <button className="li" data-mode="1">
          <span>الوضع</span>
          <small>{window.md === "dark" ? "غامق" : "فاتح"}</small>
        </button>
        <button className="li" data-themes="1">
          <span>الثيم</span>
          <small>{window.themeOf(window.curT())[1]}</small>
        </button>
        {window.dp ? (
          <button className="li" data-install="1">
            <span>ثبّت التطبيق على موبايلك</span>
            <small>تثبيت</small>
          </button>
        ) : null}
        <div className="li">
          <span>مواعيد خدمة العملاء</span>
          <small>١٠ ص – ١١ م</small>
        </div>
        <button className="li" data-msg="1">
          <span>ابعتلنا رسالة</span>
          <small>فتح</small>
        </button>
        <button className="li" data-wa="1">
          <span>خدمة العملاء على واتساب</span>
          <small>فتح</small>
        </button>
        <button className="li" data-delacc="1" style={css("color:#B3261E")}>
          <span>حذف الحساب</span>
          <small>نهائي</small>
        </button>
      </div>
      <p className="empty" style={css("padding:16px;font-size:12px")}>
        الصور من Unsplash
      </p>
    </>
  );
}
