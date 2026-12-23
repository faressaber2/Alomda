import { lq, picUrl } from "../../lib/images.js";
import { sold, trk } from "../../lib/shop.js";
import { fmt, num } from "../format.js";
import { L } from "../legacy.js";
import { add, fav } from "../actions.js";

/* تنبيه المخزون (نفد / باقي كام) — نفس منطق stk الأصلي */
function Stock({ p }) {
  const out = sold(p);
  if (!trk(p) || out) return out ? <span className="stk out">نفد</span> : null;
  return p.s <= (p.lw || p.m * 2) ? <span className="stk lo">{"باقي " + num(p.s) + " قطعة"}</span> : null;
}

/* كارت المنتج — نفس الـ markup بالظبط (بما فيها data-*) عشان الشكل يفضل مطابق للأصل؛
   الضغطات بقت من React (onClick) والأفعال في src/react/actions.js */
export default function Card({ p }) {
  const on = L.S.favs.indexOf(p.id) > -1;
  const off = p.o ? Math.round(((p.o - p.p) / p.o) * 100) : 0;
  const m = num(p.m);
  const blur = lq(p.img);
  const img = picUrl(p, 400, L.CATS);
  const style = { "--h": String(p.h) };
  if (blur) style["--lq"] = "url(" + blur + ")";
  return (
    <article className="card">
      <button className={"fav " + (on ? "on" : "")} data-fav={p.id} aria-label="المفضلة" onClick={() => fav(p.id)}>
        {on ? "♥" : "♡"}
      </button>
      {off ? <span className="off">{"−" + num(off) + "٪"}</span> : null}
      <div className="art" style={style} data-open={p.id}>
        {img ? <img src={img} alt={p.n} loading="lazy" decoding="async" /> : null}
      </div>
      <h3 data-open={p.id}>{p.n}</h3>
      <div className="pr">
        <b>{fmt(p.p)}</b>
        {p.o ? <s>{fmt(p.o)}</s> : null}
      </div>
      <span className="moq">{"أقل كمية " + m + " قطعة"}</span>
      <Stock p={p} />
      {sold(p) ? (
        <button className="add" disabled>
          نفد المخزون
        </button>
      ) : (
        <button className="add" data-add={p.id} onClick={() => add(p.id)}>
          {"أضف " + m + " للسلة"}
        </button>
      )}
    </article>
  );
}
