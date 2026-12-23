import { useEffect, useRef } from "react";
import Card from "./Card.jsx";

/* ظهور ناعم للشبكة لما البيانات توصل (بعد السكيلتون) — بالـ Web Animations API
   عشان الـ DOM يفضل مطابق للأصل بالحرف، وبيتحترم prefers-reduced-motion. */
function useFadeIn() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !el.animate) return;
    try {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    } catch (e) {}
    el.animate([{ opacity: 0, transform: "scale(.985)" }, { opacity: 1, transform: "none" }], {
      duration: 180,
      easing: "cubic-bezier(.2,.8,.25,1)",
    });
  }, []);
  return ref;
}

/* شبكة المنتجات (أو رسالة "مفيش نتايج") — منقولة من grid في index.html الأصلي */
export default function Grid({ list }) {
  const ref = useFadeIn();
  return list.length ? (
    <div className="grid" ref={ref}>
      {list.map((p) => (
        <Card key={p.id} p={p} />
      ))}
    </div>
  ) : (
    <div className="empty">
      <b>مفيش نتايج</b>جرّب كلمة تانية زي شاحن أو جراب.
    </div>
  );
}
