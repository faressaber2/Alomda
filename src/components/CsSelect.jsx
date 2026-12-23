import { useEffect, useState } from "react";

/* قايمة منسدلة بتصميم التطبيق — بديل React للسكربت الأصلي اللي كان بيحوّل كل <select> لعنصر مخصص.
   نفس الـ markup والـ classes: .cs / .csb / .cst / .csa / .csm / .cso (.on) / .open
   السلوك المنقول من الأصل:
   - فتح قايمة بيقفل أي قايمة تانية مفتوحة (csCloseAll)
   - الضغط في أي مكان بره / زرار Escape / popstate (زرار الرجوع) بيقفل القايمة
   - اختيار نفس العنصر الحالي بيقفل بس من غير ما يستدعي onChange
   props: options=[{value,label}] ، value ، onChange(value) ، id ، name ، style ، className ، ariaLabel */
const CLOSE_ALL = "omda:cs-close-all";

export function csCloseAll() {
  window.dispatchEvent(new Event(CLOSE_ALL));
}

export default function CsSelect({ options, value, onChange, id, name, style, className, ariaLabel }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const close = () => setOpen(false);
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener(CLOSE_ALL, close);
    document.addEventListener("click", close);
    document.addEventListener("keydown", onKey);
    window.addEventListener("popstate", close);
    return () => {
      window.removeEventListener(CLOSE_ALL, close);
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", close);
    };
  }, []);

  const selected = options.findIndex((o) => String(o.value) === String(value));
  const label = selected > -1 ? options[selected].label : "";

  const toggle = (e) => {
    e.stopPropagation();
    const was = open;
    csCloseAll();
    if (was) return;
    setOpen(true);
  };

  const pick = (e, i) => {
    e.stopPropagation();
    setOpen(false);
    if (i !== selected && onChange) onChange(options[i].value);
  };

  return (
    <div
      className={"cs" + (open ? " open" : "") + (className ? " " + className : "")}
      style={style}
      aria-label={ariaLabel}
    >
      {/* الـ select الأصلي مخفي زي الأول: بيحافظ على id/name لأي كود أو فورم بيعتمد عليهم */}
      <select id={id} name={name} value={value} onChange={() => {}} style={{ display: "none" }}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <button type="button" className="csb" onClick={toggle}>
        <span className="cst">{label}</span>
        <i className="csa" />
      </button>
      <div className="csm">
        {open &&
          options.map((o, i) => (
            <button
              type="button"
              key={o.value}
              className={"cso" + (i === selected ? " on" : "")}
              data-i={i}
              onClick={(e) => pick(e, i)}
            >
              <span>{o.label}</span>
              <b>✓</b>
            </button>
          ))}
      </div>
    </div>
  );
}
