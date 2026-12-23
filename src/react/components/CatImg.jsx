import { CIMG, CLU } from "../../lib/constants.js";
import { lq, thumbUrl } from "../../lib/images.js";

/* صورة القسم (إيموجي + صورة غامقة/فاتحة حسب الثيم) — منقولة من cimg في index.html الأصلي
   c = [id, الاسم, إيموجي, صورة مخصصة, big] */
export default function CatImg({ c }) {
  const u = thumbUrl(c[3] || CIMG[c[0]] || "");
  const k = c[3] ? "" : window.catLight(c);
  const lu = thumbUrl(k ? CLU[k] || "" : "");
  const blur = lq(u);
  return (
    <span className="cimg" style={blur ? { "--lq": "url(" + blur + ")" } : undefined}>
      {c[2]}
      {k ? <img className={"cl" + (k === "cases" || k === "wireless" ? "" : " nw")} data-k="0" src={lu} alt="" width="400" height="400" decoding="async" /> : null}
      {u ? <img className={k ? "cd" : undefined} src={u} alt="" width="400" height="400" decoding="async" /> : null}
    </span>
  );
}
