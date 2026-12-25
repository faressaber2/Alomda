/* صور المنتجات: الكروت لازم تطلب نسخة مصغّرة من Cloudinary، مش الأصل 1200×1500.
   الأصل الواحد ٣٠٠–٤٠٠ كيلو، والمصغّر (w_400) نفس النسبة وحجمه أقل بمرات — وده اللي بيمنع
   إن الكروت تبان "بتتبني من الأول" كل ما تعمل سكرول. */
import assert from "node:assert/strict";
import { sizedUrl, picUrl, thumbUrl, lq } from "../src/lib/images.js";

const RAW = "https://res.cloudinary.com/hmwyhki7/image/upload/v1797189530/a67mgd7henqfhwnrgycx.jpg";
const SIZED = "https://res.cloudinary.com/hmwyhki7/image/upload/f_auto,q_auto:good,w_400/v1797189530/a67mgd7henqfhwnrgycx.jpg";

/* 1) الأصل الخام بيتحوّل لنسخة مصغّرة بنفس النسبة (من غير قص) */
assert.equal(sizedUrl(RAW, 400), SIZED);
assert.equal(sizedUrl(RAW, 800), SIZED.replace("w_400", "w_800"));

/* 2) رابط متحوّل قبل كده مايتغيّرش تاني (مفيش تحويل مزدوج) */
assert.equal(sizedUrl(SIZED, 400), SIZED);
assert.equal(sizedUrl(SIZED, 800), SIZED);

/* 3) روابط مش Cloudinary بتفضل زي ما هي */
assert.equal(sizedUrl("https://images.unsplash.com/photo-1638803782506-d975a6809f43?w=400", 400), "https://images.unsplash.com/photo-1638803782506-d975a6809f43?w=400");
assert.equal(sizedUrl("", 400), "");
assert.equal(sizedUrl(null, 400), "");

/* 4) كارت المنتج بياخد المصغّر بنفس العرض اللي بيطلبه */
const p = { id: 1, n: "شاحن", c: "chargers", img: RAW };
assert.equal(picUrl(p, 400, []), SIZED);
assert.equal(picUrl(p, 160, []), SIZED.replace("w_400", "w_160"));

/* 5) منتج من غير صورة: صورة احتياطية بنفس مقاسها زي الأول (مش Cloudinary) */
const noImg = { id: 1, n: "شاحن", c: "chargers" };
assert.match(picUrl(noImg, 400, []), /^https:\/\/images\.unsplash\.com\/photo-.*w=400&h=400/);

/* 6) صورة القسم بتفضل زي ما كانت (c_fill مربّعة) */
assert.equal(thumbUrl(RAW), RAW.replace("/image/upload/", "/image/upload/f_auto,q_auto,c_fill,ar_1:1,w_400/"));
assert.equal(lq(RAW), RAW.replace("/image/upload/", "/image/upload/w_20,e_blur:600,q_1,f_auto/"));

console.log("images.test: OK (18 تأكيد)");
