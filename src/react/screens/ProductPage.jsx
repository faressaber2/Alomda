import { PH, sizedUrl } from "../../lib/images.js";
import { ProdSkeleton } from "./Skeletons.jsx";
import { sold, trk } from "../../lib/shop.js";
import { fmt, num } from "../format.js";

const PvBack = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 5l7 7-7 7" />
  </svg>
);
const ShareIcon = () => (
  <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
  </svg>
);

/* صورة كبيرة (picFull) */
function PicFull({ p }) {
  const u = p.img || (PH[p.id] ? "https://images.unsplash.com/photo-" + PH[p.id] + "?auto=format&fit=max&w=1200&h=1200&q=88" : "");
  return u ? <img src={sizedUrl(u, 800)} alt={p.n} loading="eager" decoding="async" /> : null;
}

/* معرض الصور (pvGal) */
function PvGal({ p }) {
  const l = window.galList(p);
  return l.length > 1 ? (
    <>
      <div className="gal" id="gal">
        {l.map((u, i) => (
          <img key={i} src={sizedUrl(u, 800)} alt={p.n} decoding="async" />
        ))}
      </div>
      <div className="gald" id="gald">
        {l.map((_, i) => (
          <i key={i} className={i ? undefined : "on"} />
        ))}
      </div>
    </>
  ) : (
    <div className="big" style={{ "--h": String(p.h) }}>
      <PicFull p={p} />
    </div>
  );
}

/* صفحة المنتج — منقولة من prodPage في index.html الأصلي */
export default function ProductPage() {
  const p = window.byId(window.S.pv);
  // المنتج لسه ما وصلش والكتالوج بيتحمّل: هيكل تحميل بدل شاشة فاضية
  if (!p && L.PLOAD) return <ProdSkeleton />;
  if (!p) return null;
  const cat = window.CN[p.c] || "";
  const sub = p.sc ? String(p.sc).trim() : "";
  const dsc = String(p.d || "").trim();
  const out = sold(p);
  return (
    <div className="pv">
      <div className="pv-gal">
        <PvGal p={p} />
      </div>
      <div className="pv-top">
        <button type="button" data-pback="1" aria-label="رجوع للمتجر">
          <PvBack />
        </button>
        <button type="button" data-share={p.id} aria-label="شارك المنتج">
          <ShareIcon />
        </button>
      </div>
      <div className="pv-body">
        <div className="pv-chips">
          {cat ? <span className="pv-chip">{cat}</span> : null}
          {sub && sub !== cat ? <span className="pv-chip">{sub}</span> : null}
        </div>
        <h1 className="pv-name">{p.n}</h1>
        <div className="pv-price">
          <b>{fmt(p.p)}</b>
          <span className="moq">للقطعة</span>
          {p.o ? <s>{fmt(p.o)}</s> : null}
        </div>
        {trk(p) ? out ? <p className="pv-stock out">المخزون خلص</p> : <p className="pv-stock">{"المتاح حاليًا " + num(p.s) + " قطعة"}</p> : null}
        <p className="moq">{"أقل كمية للطلب " + num(p.m) + " قطعة."}</p>
        {dsc ? <div className="pv-desc">{dsc}</div> : null}
        <p className="qh" id="qh" />
      </div>
      <div className="pv-bar">
        <div className="qbox">
          <label htmlFor="sqi">الكمية</label>
          <input id="sqi" className="qin" type="text" inputMode="numeric" pattern="[0-9]*" enterKeyHint="done" autoComplete="off" defaultValue={p.m} disabled={out} />
        </div>
        {out ? (
          <button className="cta" disabled>
            نفد المخزون
          </button>
        ) : (
          <button className="cta" data-sadd={p.id}>
            {"أضف للسلة · "}
            <span id="st">{fmt(p.p * p.m)}</span>
          </button>
        )}
      </div>
    </div>
  );
}
