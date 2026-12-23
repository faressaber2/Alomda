// ثوابت المتجر — منقولة حرفياً من index.html الأصلي (نفس القيم بالظبط)

/* رقم واتساب الطلبات */
export const WA = "201040986955";

/* إعدادات الجملة — عدّل الأرقام دي */
export const MIN_ORDER = 1000;
export const FREE_SHIP = 5000;
export const SHIP = 40;
/* شرائح الخصم: [حد الإجمالي, نسبة الخصم %] */
export const DISC = [[3000, 3], [7000, 5], [15000, 8]];
/* أقل كمية للطلب لكل قسم (MOQ) */
export const MOQ = {"1": 6, "2": 10, "3": 6, "4": 20, "5": 20, "6": 12, "7": 12, "8": 10, "9": 20, "10": 5, "11": 10, "12": 50};

/* ===== الأقسام الافتراضية: بتتعدّل من لوحة الإدارة وبتتحفظ في settings/main.cats ===== */
/* صور الأقسام (وضع غامق/عام) على Cloudinary */
export const CIMG = {
  "cable": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770865/omda/cimg/cable.webp",
  "charge": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770865/omda/cimg/charge.webp",
  "spk": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770865/omda/cimg/spk.webp",
  "buds": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770865/omda/cimg/buds.webp",
  "audio": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770865/omda/cimg/audio.webp",
  "mobiles": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770865/omda/cimg/mobiles.webp",
  "screens": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770866/omda/cimg/screens.webp",
  "headph": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770866/omda/cimg/headph.webp",
  "memory": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770866/omda/cimg/memory.webp",
  "stands": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770866/omda/cimg/stands.webp",
  "neck": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770867/omda/cimg/neck.webp",
  "misc": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770867/omda/cimg/misc.webp",
  "smart": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770867/omda/cimg/smart.webp",
  "power": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770867/omda/cimg/power.webp"
};
/* [id, الاسم, الإيموجي, صورة مخصصة, big(1/0)] */
export const CDEF = [
  ["cable", "كابلات ووصلات", "🔗", "", 1],
  ["charge", "شواحن", "⚡", "", 1],
  ["spk", "صبات وميكروفونات", "🔊"],
  ["buds", "إيربودز", "🎵"],
  ["audio", "سماعات", "🎧"],
  ["mobiles", "موبايلات وبطاريات", "📱"],
  ["screens", "اسكرينات", "🪟"],
  ["headph", "هيدفون", "🎧"],
  ["memory", "كروت ذاكرة وفلاشات", "💾"],
  ["stands", "حوامل وتصوير", "🤳"],
  ["neck", "سماعة طوق", "🎶"],
  ["misc", "إكسسوارات متنوعة", "🧩"],
  ["smart", "ساعات ذكية", "⌚"],
  ["power", "باور بانك", "🔋"]
];
/* صور الوضع الفاتح للأقسام. القسم اللي الأدمن رفع له صورة بيفضل بصورته. الربط بالـ id أو باسم القسم */
export const CLU = {
  "cable": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897962/wfubti8qp3wsuaprjhe5.webp",
  "charge": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897964/kd1i6p2otrtdm3djo06z.webp",
  "spk": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897967/iqy1abcm2im5f045cin3.webp",
  "buds": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897970/thfrvzlkhkegndtxt1vg.webp",
  "audio": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897972/drrhtluv5dk4lr2f84vq.webp",
  "cases": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770868/omda/cats/cases.webp",
  "screens": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897977/hfkznlpoqnn4x9jlynai.webp",
  "headph": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897979/zpnwdybhy8kkypfybkni.webp",
  "memory": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897985/t2dqymyqixhvgncykqds.webp",
  "stands": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897987/tyrngntvpvgq8xbnttbs.webp",
  "neck": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897988/n3q1tyxaxixuvfp62vax.webp",
  "wireless": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796770871/omda/cats/wireless.webp",
  "smart": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897994/kmvdeykdxcoqlan69zly.webp",
  "power": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796898000/u1v3d8olufeeeapaoba8.webp",
  "mobiles": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897974/q8irapfotu5zgohdgbkk.webp",
  "misc": "https://res.cloudinary.com/hmwyhki7/image/upload/v1796897992/qocj3ddsrc7i5rdy2wow.webp"
};
export const CL = {"cable": 1, "charge": 1, "spk": 1, "buds": 1, "audio": 1, "cases": 1, "screens": 1, "headph": 1, "memory": 1, "stands": 1, "neck": 1, "wireless": 1, "smart": 1, "power": 1, "mobiles": 1, "misc": 1};
