import { CIMG } from "./constants.js";

// تحويل روابط Cloudinary لنسخة مصغّرة مربّعة (نفس الـ regex والتحويل المستخدمين في الموقع الأصلي)
const CLOUD_RAW = /res\.cloudinary\.com\/[^\/]+\/image\/upload\/(?![a-z]{1,3}_[^\/]*\/)/;
const THUMB = "/image/upload/f_auto,q_auto,c_fill,ar_1:1,w_400/";

/** رابط Cloudinary خام (من غير تحويلات)؟ */
export function isCloudRaw(u) {
  return CLOUD_RAW.test(u);
}

/** لو الرابط Cloudinary خام يرجّع نسخة مصغّرة، وإلا يرجّع الرابط زي ما هو (سلوك cimg الأصلي) */
export function thumbUrl(u) {
  return CLOUD_RAW.test(u) ? u.replace("/image/upload/", THUMB) : u;
}

/** نسخة مصغّرة بنفس نسبة الصورة (عرض w) لروابط Cloudinary الخام.
    كروت المنتجات بتعرض الصورة في مربع ~155px، فبدل ما تحمّل الأصل 1200×1500 (٣٠٠–٤٠٠ كيلو)
    بنحمّل نفس الصورة بعرض 400 — نفس الشكل بالظبط، وحجم أصغر بمرات كتير. */
export function sizedUrl(u, w) {
  try {
    if (u && CLOUD_RAW.test(u)) return u.replace("/image/upload/", "/image/upload/f_auto,q_auto:good,w_" + (w || 400) + "/");
  } catch (e) {}
  return u || "";
}

/** نفس thumbUrl بس يرجّع "" لو مش Cloudinary خام (سلوك tx في تسخين الصور الأصلي) */
export function thumbOrEmpty(u) {
  try {
    if (CLOUD_RAW.test(u)) return u.replace("/image/upload/", THUMB);
  } catch (e) {}
  return "";
}


/* ===== صور المنتجات (منقول من pic / lq / PH في index.html الأصلي) ===== */
/* صور احتياطية لأول 12 منتج */
export const PH={1:"1638803782506-d975a6809f43",2:"1579675397338-7a83f91a51e7",3:"1706275399494-fb26bbc5da63",4:"1535157412991-2ef801c1748b",5:"1521372557841-004496c23b26",6:"1753567193665-d8d20a67aba5",7:"1788002075886-be9f1ec4855a",8:"1575543419095-0b090628213f",9:"1678930427302-381e63fbe826",10:"1575311373937-040b8e1fd5b6",11:"1694173966355-6a8048f91769",12:"1691256676376-357c3aa66c89"};

/* نسخة مصغّرة مموّهة (LQIP) لروابط Cloudinary الخام: بتظهر أثناء تحميل الصورة الأصلية */
export function lq(u){if(!u||!/^https:\/\/res\.cloudinary\.com\/[^\/]+\/image\/upload\/(?![a-z]{1,3}_[^\/]*\/)/.test(u))return"";return u.replace("/image/upload/","/image/upload/w_20,e_blur:600,q_1,f_auto/")}

/* رابط صورة المنتج: صورته، أو الاحتياطية، أو صورة قسمه. cats = قايمة الأقسام الحالية [[id, اسم, إيموجي, صورة, big]] */
export function picUrl(p, w, cats) {
  var u = p.img || (PH[p.id] ? "https://images.unsplash.com/photo-" + PH[p.id] + "?auto=format&fit=crop&w=" + w + "&h=" + w + "&q=80" : "");
  if (!u) {
    try {
      var _cc = (cats || []).filter(function (x) { return x[0] == p.c })[0];
      if (_cc) u = _cc[3] || CIMG[_cc[0]] || "";
    } catch (e) {}
  }
  return sizedUrl(u, w);
}
