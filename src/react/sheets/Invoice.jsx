import { css } from "../format.js";

/* فاتورة البيع (invBody) — بتتعرض جوه iframe فبنحوّلها لنص HTML بـ renderToStaticMarkup (لوحة الأدمن بتنادي invBody كنص).
   منقولة حرفياً من index.html الأصلي. */
const m = (n) => (Math.round((n || 0) * 100) / 100).toLocaleString("en-US") + " ج.م";
const d = (t) => new Date(t).toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" });
const Row = ({ l, v, c }) => (
  <div className={"r" + (c || "")}>
    <span>{l}</span>
    <span dir="ltr">{v}</span>
  </div>
);

export default function InvBody({ o: order, x: extra }) {
  const x = extra || {};
  const o = window.invFix(order);
  const s = o.shop || {};
  const rv = x.ret || 0;
  const total = (o.total || 0) - rv;
  const paid = o.paid || 0;
  const rest = total - paid;
  const prev = x.prev || 0;
  const st = o.status === "cancelled" ? "ملغاة" : paid <= 0.5 ? "غير مدفوعة" : rest > 0.5 ? "مدفوعة جزئيًا" : "مدفوعة";
  const MINUS = "\u2212 ";
  return (
    <div className="sh">
      <div className="hd">
        <div>
          <div className="br">العمدة ستور</div>
          <div className="sub">
            لأكسسوارات المحمول جملة الجملة · مرسى مطروح
            <br />
            <span dir="ltr">{"+" + window.WA}</span>
          </div>
        </div>
        <div className="iv">
          <div className="k">فاتورة بيع</div>
          <b className="no" dir="ltr">
            {window.invNo(o.inv.no)}
          </b>
          <small>{d(o.inv.at) + " · طلب #" + String(o.id).slice(-5).toUpperCase()}</small>
          <div className={"st" + (paid <= 0.5 ? "" : " p")}>{st}</div>
        </div>
      </div>
      <div className="bx">
        <div className="lb">المحل</div>
        <div className="shop">{s.n || ""}</div>
        <div className="shopc">{(s.p || "") + (s.c ? " · " + s.c : "")}</div>
      </div>
      <table>
        <thead>
          <tr>
            <th>الصنف</th>
            <th style={css("width:64px")}>الكمية</th>
            <th>سعر الوحدة</th>
            <th className="n">الإجمالي</th>
          </tr>
        </thead>
        <tbody>
          {(o.items || []).map((i, k) => (
            <tr key={k}>
              <td>{i.n}</td>
              <td className="q">{(+i.q).toLocaleString("ar-EG")}</td>
              <td>{m(i.price)}</td>
              <td className="n">{m(i.q * i.price)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="tot">
        <Row l="المجموع" v={m(o.sub)} />
        {o.disc ? <Row l="خصم" v={MINUS + m(o.disc)} /> : null}
        <Row l="الشحن" v={o.ship ? m(o.ship) : "مجاني"} />
        {rv ? <Row l="مرتجعات" v={MINUS + m(rv)} /> : null}
        <Row l="إجمالي الفاتورة" v={m(total)} c=" big" />
        <Row l="المدفوع" v={m(paid)} />
        {rest < 0 ? <Row l="رصيد للمحل" v={m(Math.abs(rest))} c=" due" /> : <Row l="المتبقي" v={m(Math.max(0, rest))} c={" due" + (rest > 0.5 ? " hot" : "")} />}
        {prev > 0.5 ? <Row l="مديونية سابقة" v={m(prev)} /> : null}
        {prev > 0.5 ? <Row l="إجمالي المستحق على المحل" v={m(Math.max(0, rest) + prev)} c=" due hot" /> : null}
      </div>
      {o.note ? (
        <div className="bx">
          <div className="lb">ملاحظات</div>
          <div className="shopc">{o.note}</div>
        </div>
      ) : null}
      <div className="ft">
        <span>
          شكرًا لتعاملك مع <b>العمدة ستور</b> — بنجهز طلبك على طول.
        </span>
        <span dir="ltr">{"+" + window.WA}</span>
      </div>
    </div>
  );
}
