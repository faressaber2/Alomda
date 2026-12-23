/* الستور (المرحلة ٦): الحالة العامة للتطبيق بتتنقل هنا من src/legacy/app.js جزء جزء.
   كل جزء بيتحط على window قبل ما كود app.js يشتغل، بنفس الأسماء والقيم الابتدائية بالحرف،
   عشان الكود القديم (classic script) ولوحة الأدمن يلاقوا نفس المتغيرات العامة زي الأول.

   الجزء الأول (هنا): حالة الدخول والشاشة وأسعار الخدمات.
   لسه في app.js: S، P، CATS/CN، CACHED (لأن مسح omda-pc مرتبط بترتيب الإقلاع). */

export function initStore(w) {
  const W = w || window;
  /* Firebase والمستخدم */
  W.DB = null;
  W.AU = null;
  W.ME = null;
  /* حالة الدخول والشاشة */
  W.GUEST = false;
  W.AUTHV = false;
  W.NEW = null;
  W.FRESH = null;
  W.INTRO = 1;
  W.AR = 0;
  W.AD = null;
  W.ADSHOWN = 0;
  /* أسعار الخدمات الافتراضية */
  W.GB = 4500;
  W.GD = 350;
  W.FP = 4900;
  W.GP = "buy";
  return W;
}
