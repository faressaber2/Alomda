import { useRef } from "react";
import BigCats from "../components/BigCats.jsx";
import CatImg from "../components/CatImg.jsx";
import Card from "../components/Card.jsx";
import Grid from "../components/Grid.jsx";
import { Bn, Mb, Tb } from "../components/Header.jsx";
import Mks from "../components/Mks.jsx";
import { OsuiBefore } from "../components/Osui.jsx";
import { NoRes, RetryBox, SkCards, SkGrid, Snote } from "../components/Placeholders.jsx";
import { L } from "../legacy.js";
import { tabClick } from "../actions.js";

/* نتايج البحث (homeGrid) */
function HomeGrid() {
  const q = L.S.q.trim();
  if (L.PLOAD) return <SkGrid />;
  if (!q) return null;
  if (L.PFAIL) return <RetryBox />;
  const r = window.search();
  if (!r.length) return <NoRes q={q} />;
  return (
    <>
      <Snote r={r} q={q} />
      <Grid list={r} />
    </>
  );
}

/* الشاشة الرئيسية — منقولة من home في index.html الأصلي */
export default function Home() {
  const S = L.S;
  // قيمة خانة البحث الابتدائية بس (زي سمة value في الـ HTML الأصلي): الكتابة بعد كده ما بتغيّرش السمة
  const init = useRef(null);
  if (init.current === null) init.current = S.q;
  const P = L.P;
  const q = S.q.trim();
  // اقتراحات البحث: العرض من React، والفتح/القفل فلاج بيقلبه sugShow/sugHide في app.js.
  // أول رسم للشاشة (render كاملة) بيقفل الاقتراحات زي الأصل بالظبط
  const first = useRef(true);
  if (first.current) {
    first.current = false;
    window.__sugOn = false;
  }
  const sugHtml = window.__sugOn ? window.sugHTML(L.S.q) : "";
  const header = (
    <header className="top">
      <div>
        <small>لأكسسوارات المحمول جملة الجملة</small>
        <h1>العمدة ستور</h1>
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <span className="pill">توصيل سريع</span>
        <Tb />
        <Mb />
      </div>
    </header>
  );
  if (!L.PLOAD && !L.PFAIL && !P.length && !q) {
    return (
      <>
        {header}
        <Bn />
        <div className="empty" style={{ margin: "26px 0" }}>
          <div style={{ fontSize: 46 }}>{"\uD83D\uDCE6"}</div>
          <b>مفيش منتجات لسه</b>المتجر بيتجهز، وكل الأصناف هتنزل هنا أول ما تتضاف.
        </div>
      </>
    );
  }
  return (
    <>
      {header}
      <Bn />
      <label className="search">
        <input id="q" type="search" placeholder="دوّر على شاحن، جراب، أو اكتب موديل جهازك…" defaultValue={init.current} />
        <div className={"sug" + (sugHtml ? " on" : "")} id="sug" dangerouslySetInnerHTML={{ __html: sugHtml }} />
      </label>
      <button className="more" data-pkgs="1" style={{ margin: "2px 0 6px" }}>
        {"\uD83C\uDF81 باكدجات جاهزة أو على ميزانيتك"}
      </button>
      <div id="hs" style={{ display: q ? "none" : "" }}>
        <BigCats />
        <div className="cstrip">
          {window
            .smallCats()
            .filter((c) => !P.length || window.inCat(c[0]).length > 0)
            .map((c) => (
              <button data-cat={c[0]} key={c[0]}>
                <CatImg c={c} />
                <b>{c[1]}</b>
              </button>
            ))}
        </div>
        <button className="more" data-tab="cats" onClick={() => tabClick("cats")}>
          كل الأقسام
        </button>
        {L.PFAIL ? (
          <RetryBox />
        ) : (
          <>
            <div className="sec">
              <h2>{"\uD83D\uDD25 الأكثر مبيعًا"}</h2>
              <span>اسحب ←</span>
            </div>
            <div className="hs">
              {L.PLOAD
                ? <SkCards n={3} />
                : window
                    .bsList()
                    .slice(0, 12)
                    .map((p) => <Card key={p.id} p={p} />)}
            </div>
            <div className="hsbar" id="hsb">
              <i />
            </div>
          </>
        )}
        <Mks />
      </div>
      <OsuiBefore html={window.OSUI ? window.OSUI.offersHome() : ""} before={() => document.getElementById("gw")} />
      <div id="gw" style={{ display: q ? "" : "none" }}>
        <div className="sec">
          <h2 id="gt">{window.stitle()}</h2>
        </div>
        <div id="g">
          <HomeGrid />
        </div>
      </div>
    </>
  );
}
