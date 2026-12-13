# العمدة ستور — ملفات الموقع

موقع متجر العمدة: واجهة ستاتيك (HTML + JS + CSS) + Firebase (تسجيل الدخول وقاعدة البيانات) + شوية دوال سيرفرلس في مجلد `api/` + Service Worker للكاش.

مفيش هنا أي أسرار: لا ملفات `.env`، ولا توكنات، ولا مفاتيح خدمة، ولا `.git`. كل المفاتيح الحقيقية بتتقرا من متغيرات البيئة على الاستضافة (Vercel).

## الملفات

| الملف | إيه ده |
|---|---|
| `index.html` | الموقع كله: المتجر، صفحة المنتج، السلة، الطلبات، الحساب، الستايل، وكل منطق الواجهة. |
| `admin.js` | لوحة الأدمن (إضافة/تعديل المنتجات، الطلبات، الإعدادات). |
| `assistant.js` | مساعد المتجر اللي بيرد على العملاء. |
| `sw.js` | الـ Service Worker: كاش الصفحة والصور والكتالوج، وتحديث النسخة في الخلفية. |
| `manifest.webmanifest` | بيانات تثبيت التطبيق (الاسم، الأيقونات، الألوان). |
| `icon-192.png` / `icon-512.png` / `icon-maskable-512.png` / `apple-touch-icon.png` / `favicon-32.png` | أيقونات التطبيق. |
| `logos/` | لوجوهات الدفع (فوري، جيديا). |
| `store/play/` | صور جاهزة لصفحة المتجر على المتاجر (سكرين شوتس). |
| `OneSignalSDKWorker.js` | Service Worker منفصل لإشعارات الويب (OneSignal). |
| `api/assistant.js` | دالة المساعد (سيرفرلس). |
| `api/admin-assistant.js` | دالة مساعد لوحة الأدمن. |
| `api/admin-delete.js` | دالة حذف حساب/بيانات من الأدمن. |
| `api/push.js` | دالة إرسال الإشعارات. |
| `api/_lib/` | كود مشترك بين الدوال (استدعاء موديلات الذكاء الاصطناعي، الكتابة في قاعدة البيانات، البرومبتات). |

## تشغيل محلي

الموقع ملفات ستاتيك، بس لازم يفتح من سيرفر (مش `file://`) عشان الـ Service Worker والمسارات:

```bash
# من جوه المجلد
python3 -m http.server 8080
# أو
npx serve .
```

بعدين افتح `http://localhost:8080`.

## إعدادات فايربستور

في أول `index.html` فيه متغير اسمه `FB` فيه إعدادات الويب:

```js
var FB={apiKey:"...",authDomain:"...",projectId:"...",appId:"..."};
```

دي إعدادات الويب العامة (بتظهر في سورس أي موقع شغّال بـFirebase)، ومش سر. اللي بيمنع أي حد من الكتابة هو قواعد الأمان في Firestore وصلاحيات الحساب.

## الصور

صور المنتجات روابط Cloudinary متخزنة في الداتابيز في الحقل `img` لكل منتج. مفيش أي مفتاح لـCloudinary في الواجهة، والرفع بيتم من برّه.

## متغيرات البيئة اللي الدوال السيرفرلس بتقراها

أسماء المتغيرات بس (القيم بتتحدد في إعدادات الاستضافة):

- فايربستور: `FIREBASE_PROJECT_ID`, `FIREBASE_SERVICE_ACCOUNT`
- الإشعارات: `ONESIGNAL_APP_ID`, `ONESIGNAL_REST_KEY`
- الذكاء الاصطناعي: `GEMINI_API_KEY` (+ `_2`, `_3`), `GEMINI_MODEL`, `GROQ_API_KEY`, `GROQ_MODEL`, `CEREBRAS_API_KEY`, `CEREBRAS_MODEL`, `MISTRAL_API_KEY`, `MISTRAL_MODEL`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, `GITHUB_MODELS_TOKEN`, `GITHUB_MODELS_MODEL`, `CLOUDFLARE_AI_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_AI_MODEL`
- واتساب: `WA_NUMBER`

## ملاحظات

- لوحة الأدمن بتفتح بحساب مالك مسجّل في Firebase Auth، مش بباسورد في الكود.
- تغيير رقم النسخة في `sw.js` (`VER`) بيخلي المتصفح ينزّل نسخة جديدة وينضّف الكاش القديم.
- الأسعار في الداتابيز حقل `p`، والمنتج بيظهر في المتجر لو `active` بقيمة `true`.
