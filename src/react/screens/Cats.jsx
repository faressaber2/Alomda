import { useRef } from "react";
import BigCats from "../components/BigCats.jsx";
import CatImg from "../components/CatImg.jsx";
import Grid from "../components/Grid.jsx";
import Mks from "../components/Mks.jsx";
import { OsuiPage } from "../components/Osui.jsx";
import { RetryBox, SkGrid } from "../components/Placeholders.jsx";
import { num } from "../format.js";
import { L } from "../legacy.js";

/* شريط الأقسام الفرعية (subBar) */
function SubBar({ sl }) {
  const S = L.S;
  if (sl.length < 2) return null;
  return (
    <div className="subs" role="tablist">
      <button role="tab" data-sub="*" className={S.sub ? "" : "on"}>
        الكل
      </button>
      {sl.map((x) => (
        <button role="tab" key={x[0]} data-sub={x[0]} className={S.sub === x[0] ? "on" : ""}>
          {x[0] + " (" + num(x[1]) + ")"}
        </button>
      ))}
    </div>
  );
}

/* صندوق "اكتب موديل جهازك" (MQBOX) — خانة uncontrolled: مستمع الكتابة القديم هو اللي بيقرا القيمة */
function MqBox() {
  const init = useRef(null);
  if (init.current === null) init.current = window.MQ;
  return (
    <div className="mqb">
      <i aria-hidden="true">{"\uD83D\uDCF1"}</i>
      <input id="mq" type="search" list="mql" dir="auto" autoComplete="off" placeholder="اكتب موديل جهازك (مثال: Samsung A15)" defaultValue={init.current} aria-label="موديل جهازك" />
      <datalist id="mql">
        {window.mlist().map((m) => (
          <option value={m} key={m} />
        ))}
      </datalist>
      <p>هنعرضلك كل اللي يخص جهازك: جراب وسكرينة وحماية كاميرا.</p>
    </div>
  );
}

/* شبكة المنتجات المتوافقة مع الموديل (mgrid) */
function MGrid() {
  const l = window.curList();
  const q = window.MQ.trim();
  if (!q) return <Grid list={l} />;
  const r = l.filter((p) => window.fits(p, q));
  return r.length ? (
    <>
      <p className="mqn">
        {"\u2705 " + num(r.length) + " منتج متوافق مع "}
        <b>{q}</b>
      </p>
      <Grid list={r} />
    </>
  ) : (
    <div className="empty">
      <b>{"مفيش منتجات متوافقة مع «" + q + "» لسه"}</b>راجع كتابة الموديل، أو ابعتلنا رسالة وهنوفرهالك.
      <br />
      <button data-msg="1">ابعتلنا رسالة</button>
    </div>
  );
}

/* نص السيو أسفل القسم (seoBlock) */
function SeoBlock({ code }) {
  const x = window.CSEO[code];
  if (!x || !x.p || !x.p.length) return null;
  return (
    <section className="seo">
      <h2>{x.h1}</h2>
      <div className="seo-t">
        {x.p.map((q, i) => (
          <p key={i}>{q}</p>
        ))}
      </div>
      <button className="seo-m" data-seo="1">
        اقرأ المزيد
      </button>
    </section>
  );
}

/* شاشة الأقسام — منقولة من cats في index.html الأصلي */
export default function Cats() {
  const S = L.S;
  // صفحة الاسكرينات بتيجي HTML جاهز من OSUI زي الأصل بالظبط
  if (S.cat === "screens" && window.OSUI) return <OsuiPage html={window.OSUI.screensPage()} />;
  const c = L.CATS.filter((x) => x[0] === S.cat)[0];
  if (!c) {
    S.cat = "all";
    return (
      <>
        <header className="top">
          <h1>الأقسام</h1>
        </header>
        <BigCats />
        <div className="sec">
          <h2>كل الأقسام</h2>
          <span>{num(L.CATS.length) + " قسم"}</span>
        </div>
        <div className="cgrid">
          {window.smallCats().map((c) => (
            <button data-cat={c[0]} key={c[0]}>
              <CatImg c={c} />
              <b>{c[1]}</b>
              <small>{L.PLOAD ? <i className="sk sk-t" /> : L.PFAIL ? "" : window.cnum(window.inCat(c[0]).length)}</small>
            </button>
          ))}
        </div>
        <Mks top />
      </>
    );
  }
  const l = window.inCat(c[0]);
  const sl = L.PLOAD ? [] : window.subList(c[0], l);
  if (S.sub && !sl.some((x) => x[0] === S.sub)) S.sub = "";
  const v = S.sub ? window.curList() : l;
  let body;
  if (L.PLOAD) body = <SkGrid />;
  else if (L.PFAIL) body = <RetryBox />;
  else if (l.some((p) => window.isCase(p))) {
    body = (
      <>
        <MqBox />
        <div id="mg">
          <MGrid />
        </div>
      </>
    );
  } else if (v.length) body = <Grid list={v} />;
  else {
    body = (
      <div className="empty">
        <b>القسم لسه مفيهوش منتجات</b>تابعنا، هنضيف قريب.
      </div>
    );
  }
  return (
    <>
      <button className="back" data-cat="all">
        ‹ كل الأقسام
      </button>
      <header className="top">
        <h1>{c[1]}</h1>
      </header>
      <SubBar sl={sl} />
      {body}
      <SeoBlock code={c[0]} />
    </>
  );
}
