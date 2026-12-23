import CatImg from "./CatImg.jsx";
import { L } from "../legacy.js";

/* الأقسام الكبيرة (bigCats) — بتتستخدم في الرئيسية والأقسام */
export default function BigCats() {
  const b = L.CATS.filter((c) => c[4]);
  if (!b.length) return null;
  return (
    <>
      <div className="sec">
        <h2>{"\uD83D\uDD25 الأكثر طلبًا"}</h2>
      </div>
      <div className="cbig">
        {b.map((c) => (
          <button data-cat={c[0]} key={c[0]}>
            <CatImg c={c} />
            <b>{c[1]}</b>
            <small>{L.PLOAD ? <i className="sk sk-t" /> : L.PFAIL ? "" : window.cnum(window.inCat(c[0]).length)}</small>
          </button>
        ))}
      </div>
    </>
  );
}
