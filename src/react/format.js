/* تنسيق الأرقام والأسعار (منقول من fmt وطريقة toLocaleString في index.html الأصلي) */
export const num = (n) => n.toLocaleString("ar-EG");
/* الأسعار بأرقام لاتينية: الصفر العربي-هندي (٠) بيتطلع نقطة صغيرة على الكارت ومش بيتقري */
export const money = (n) => (Number(n) || 0).toLocaleString("en-US") + " ج.م";
export const fmt = money;

/* بيحوّل نص style زي "display:flex;gap:8px" (نفس النص الأصلي حرفياً) لـ object يقبله React،
   عشان الشكل يتنقل من غير أخطاء نقل. بيدعم المتغيرات (--x) والـ vendor prefixes (-webkit-…). */
export const css = (s) =>
  Object.fromEntries(
    s
      .split(";")
      .map((d) => d.trim())
      .filter(Boolean)
      .map((d) => {
        const i = d.indexOf(":");
        const k = d.slice(0, i).trim();
        return [k.startsWith("--") ? k : k.replace(/-([a-z])/g, (_, c) => c.toUpperCase()), d.slice(i + 1).trim()];
      })
  );
