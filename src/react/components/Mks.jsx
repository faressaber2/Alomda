import { LGF, LGG } from "../../lib/logo.js";
import { fmt } from "../format.js";
import { tabClick } from "../actions.js";

/* قسم "تقديم مكن" (فوري وجيديا) — منقول من MKS في index.html الأصلي */
export default function Mks({ top }) {
  return (
    <>
      <div className="sec" style={top ? { marginTop: 24 } : undefined}>
        <h2>{"\uD83C\uDFE7 تقديم مكن"}</h2>
        <span>وكيل معتمد بمطروح</span>
      </div>
      <div className="mk">
        <button className="mkc fw" data-tab="fawry" onClick={() => tabClick("fawry")}>
          <i>
            <img className="fwl" src={LGF} alt="فوري" width="40" height="40" />
          </i>
          <b>ماكينة فوري</b>
          <small>{fmt(window.FP)}</small>
          <span>قدّم دلوقتي</span>
        </button>
        <button className="mkc gd" data-tab="gedia" onClick={() => tabClick("gedia")}>
          <i>
            <img className="gdl" src={LGG} alt="جيديا" width="40" height="40" />
          </i>
          <b>مكن جيديا</b>
          <small>{"تمليك " + fmt(window.GB)}</small>
          <span>قدّم دلوقتي</span>
        </button>
      </div>
    </>
  );
}
