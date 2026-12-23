import { L } from "../legacy.js";

/* زرار الثيمات 🎨 */
export function Tb() {
  return (
    <button className="pal" data-themes="1" aria-label="الثيمات">
      {"\uD83C\uDFA8"}
    </button>
  );
}

/* زرار الوضع الليلي/الفاتح */
export function Mb() {
  const dark = window.md === "dark";
  return (
    <button className="pal" data-mode="1" aria-label={dark ? "الوضع الفاتح" : "الوضع الغامق"}>
      {dark ? "\u2600\uFE0F" : "\uD83C\uDF19"}
    </button>
  );
}

/* شريط "الحساب موقوف" */
export function Bn() {
  const ME = L.ME;
  if (!ME || window.AD || ME.s.status !== "blocked") return null;
  return <div className="bn">الحساب موقوف، كلّمنا من «ابعتلنا رسالة».</div>;
}
