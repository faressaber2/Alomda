/* وصول للحالة العامة بتاعة الكود الأصلي (S, P, CATS, ME …) لحد ما تتحوّل لـ store في React.
   كل خاصية getter: بتقرا القيمة الحالية وقت الاستدعاء (مش نسخة قديمة). */
export const L = {
  get S() { return window.S; },
  get P() { return window.P; },
  get CATS() { return window.CATS; },
  get ME() { return window.ME; },
  get PLOAD() { return window.PLOAD; },
  get PFAIL() { return window.PFAIL; },
};
