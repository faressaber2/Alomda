import Grid from "../components/Grid.jsx";
import { L } from "../legacy.js";
import { tabClick } from "../actions.js";

/* شاشة المفضلة — منقولة من favs في index.html الأصلي */
export default function Favs() {
  const l = L.P.filter((p) => L.S.favs.indexOf(p.id) > -1);
  return (
    <>
      <header className="top">
        <h1>المفضلة</h1>
      </header>
      {l.length ? (
        <Grid list={l} />
      ) : (
        <div className="empty">
          <div style={{ fontSize: 56 }}>♡</div>
          <b>مفيش مفضلات لسه</b>اضغط على القلب في أي منتج علشان يتحفظ هنا.
          <br />
          <button data-tab="home" onClick={() => tabClick("home")}>تصفّح المنتجات</button>
        </div>
      )}
    </>
  );
}
