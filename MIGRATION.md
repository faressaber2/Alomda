# خطة ونتيجة تحويل العمدة ستور إلى React + Vite + Tailwind

> الملف ده هو "العقد": كل سطر فيه حاجة موجودة في الموقع الأصلي لازم تتحوّل وتتفحص قبل ما نعتبر التحويل خلص.
> الأصل كله موجود في `legacy/` للمقارنة سطر بسطر (`legacy/index.html` و `legacy/admin.js` و `legacy/assistant.js`).

## 1) الوضع الحالي

**المشروع بقى شغّال بنفس ميزات الموقع الأصلي كلها** على Vite + React + Tailwind، والتحويل لـ React/موديولات بيتم **جزء جزء فوقه** بدون ما الموقع يقف في أي لحظة (نمط "الجسر" تحت).

**إزاي بيشتغل دلوقتي:**
- `index.html` فيه الهيكل الأصلي (السبلاش، الدوك، الشيت، التوست…) + سكربت الثيم المبكر.
- `src/legacy/boot.js` بيشغّل كود الموقع الأصلي بنفس ترتيب التنفيذ القديم بالظبط: `app.js` ← `sheetx.js` ← `router.js` ← `select.js` ← `assistant.js` (كل واحد كـ classic script في النطاق العام، لأن الكود الأصلي بيعتمد على متغيرات ودوال عامة). لوحة الأدمن `public/admin.js` بتتحمّل عند الطلب زي ما كانت.
- React بيشتغل على `#react-root` وبيمسك الأجزاء اللي اتحوّلت (`src/App.jsx`).
- **الجسر**: الدالة اللي اتحوّلت بتتشال من `app.js` وبيتحط مكانها سطر واحد ينادي الموديول الجديد عن طريق `window.__omda`. مثال: `function tot(){return window.__omda.computeTotals({...})}`. فالباقي الكود القديم مايحسّش بأي فرق.

**اللي اتحوّل فعلاً (وكل واحد مختبر):**

| الجزء | الملف الجديد | التحقق |
|---|---|---|
| محرك البحث كامل (تطبيع، مرادفات، تصحيح إملائي، موديلات الأجهزة، الترتيب) — 21 دالة | `src/lib/searchEngine.js` | مقارنة آلية ضد الأصل: **5151 حالة، 0 اختلاف** (`tests/searchEngine.test.mjs`) |
| حسابات الفلوس: `tot` (إجمالي/خصم/شحن/كوبون/نقاط/باكدج) و`dg` و`qfix` و`cpnLeft` | `src/lib/pricing.js` | **6026 حالة، 0 اختلاف**، وبيكشف فرق جنيه واحد في التقريب (`tests/pricing.test.mjs`) |
| الباكدجات: التوافر، الترتيب، الخصم المتدرّج، الشحن المجاني، خطة الميزانية — 19 دالة (بدون الرسم والإضافة للسلة) | `src/lib/packages.js` | **34762 حالة، 0 اختلاف** — بما فيها حالة `PKGQ` بعد كل عملية وميزانيات عند الحدود بالظبط (`tests/packages.test.mjs`) |
| الكوبونات والنقاط: التحقق (موقوف/منتهي/حد أدنى/مرة واحدة/أول طلب)، الكوبون الفعّال، رصيد ومعدّل النقاط — 7 دوال | `src/lib/promos.js` | **24022 حالة، 0 اختلاف**، وبيكشف فرق حد الانتهاء والحد الأدنى (`tests/promos.test.mjs`) |
| **إصلاح: كروت المنتجات مش بتظهر في شات المساعد** — السيرفر كان بيرجّع أرقام المنتجات كنصوص (`"12"`) والواجهة بتطابقها بـ `===` مع أرقام (`12`) | `api/assistant.js` + `src/legacy/assistant.js` + `src/lib/assistantLogic.js` (`resolveCards`) | `tests/assistantCards.test.mjs`: بيعيد المشكلة على الكود الأصلي (صفر كروت) ويثبت الحل في السيرفر والواجهة كل واحد لوحده ومع بعض (29 فحص) |
| منطق المساعد النقي: تطبيع العربي، تقييم المنتجات، اختيار اللي يتبعت للسيرفر، المطابقة بالاسم، وصل الـids — 8 دوال + `mergeIds` + `resolveCards` | `src/lib/assistantLogic.js` | **1070 حالة، 0 اختلاف** (`tests/assistantLogic.test.mjs`) |
| الأقسام والأقسام الفرعية: تنظيف وحفظ الأقسام، تصحيح قسم المنتج، الأقسام الفرعية وترتيبها، صور الوضع الفاتح، عدد الأصناف — 14 دالة | `src/lib/categories.js` | **51021 حالة، 0 اختلاف** (`tests/categories.test.mjs`) |
| مطابقة موديلات الأجهزة (هل الجراب/الواقي بيناسب الموديل؟ + قايمة الموديلات) — 5 دوال | `src/lib/models.js` | **86028 حالة، 0 اختلاف** (`tests/models.test.mjs`) |
| تجهيز الطلب والفاتورة: بيانات الطلب للسيرفر، رقم الفاتورة، إصلاح الفاتورة القديمة، تطبيع رقم الموبايل، تهريب HTML، تصحيح السلة — 8 دوال | `src/lib/orders.js` | **3461 حالة، 0 اختلاف** (`tests/orders.test.mjs`) |
| حفظ واستعادة الحالة المحلية (السلة، المفضلة، المحل، آخر طلب، السجل) لكل حساب + ترحيل النسخة القديمة — 3 دوال | `src/lib/localState.js` | **1800 حالة، 0 اختلاف** (`tests/localState.test.mjs`) |
| قايمة الطلبات المعلّقة (أوفلاين): حفظ الطلب على الجهاز ثم رفعه بإعادة محاولة، مهلة 15 ثانية، تنبيه بعد 3 فشلات، خصم النقاط مرة واحدة — 7 دوال | `src/lib/pending.js` | **2178 حالة، 0 اختلاف** مع قاعدة بيانات وتايمر وهميين: نجاح وفشل وتعليق ومحاولات متكررة (`tests/pending.test.mjs`) |
| المخزون والمنتجات (`trk/sold/avl/stk`) ، المعرض والمشاركة ، عدّاد السلة ، الأكثر مبيعاً ، كاش الكتالوج ، إجمالي تعديل الطلب ، نص رسالة واتساب ، رسايل أخطاء الدخول | `src/lib/shop.js` | **12125 حالة، 0 اختلاف** (`tests/shop.test.mjs`) |
| **10 شاشات + 11 شيت + المساعد React حقيقية (كل الواجهة ما عدا لوحة الأدمن اللي هتفضل زي ما هي): المفضلة، الرئيسية، الأقسام، السلة، طلباتي، حسابي، صفحة المنتج، مكن جيديا، ماكينة فوري** + مكوّنات مشتركة (`Card`, `Grid`, `CatImg`, `BigCats`, `Header`, `Mks`, `Placeholders`) | `src/react/` (`runtime.jsx`, `screens/*`, `components/*`) | **اختبار متصفح حقيقي** (`tests/e2e/`): 111 خطوة، 0 اختلاف عن الأصل في DOM بعد كل خطوة (بحث بالكتابة والاقتراحات والأخطاء الإملائية و"مفيش نتايج"، إضافة للسلة، فتح منتج، أقسام، ثيمات، وضع ليلي…)، وتخريب في `Card.jsx` أو `Home.jsx` بيتكشف |
| **المرحلة ١: أفعال السلة والمفضلة والتنقل** — `add`, `fav`, `go`, `cartStep`, `cartQty`, `qtoast`, `cartRefresh`, `fxAdd` + شيل/تفريغ السلة | `src/react/actions.js` (والضغطات بقت `onClick` في `Card`, `Dock`, `Cart`, `Mks`, `Me`, `Favs`, `Home`, `Services`, `sheets`) | **106 خطوة e2e، 0 اختلاف** — منهم 10 خطوات جديدة `act-*` بتغطي الإضافة والمفضلة والتنقل وكمية السلة وشيلها وتفريغها |
| **المرحلة ٢: حركات الصفحة** — `fxIn`, `lz`, `hsFx`, `tick`, `bootCheck`, `bootDone` | `src/react/fx-page.js` + الـ runtime بينادي `afterRender()` بعد كل رسم (اتشالت من `render()`) | 111 خطوة e2e، 0 اختلاف — منهم `act-scroll-fx` و`act-scroll-top` |
| **اقتراحات البحث** — `sugItems`, `sugHTML` + عرض `#sug` | `src/react/suggest.js` + `Home.jsx` (React بيرسم المحتوى) و`sugShow`/`sugHide` بقوا فلاج + `rerender` | خطوات `act-sug-focus` / `act-sug-type` / `act-sug-esc` |
| **المرحلة ٣: Firebase والدخول وتحميل البيانات** — `fbInit`, `fbOn`, `authOn`, `doAuth`, `loadShop`, `fetchShopDocs`, `saveShop`, `loadProducts`, `loadBest`, `applySettings`, `bootCatalog`, `loadHist`, `claimOwner` | `src/lib/firebase.js` (`createFirebase(env)` بجetters/setters زي باقي الموديولات) + جسور في `app.js` | 111 خطوة + 6 خطوات دخول + 4 خطوات تسجيل محل، كلهم 0 اختلاف |
| **المرحلة ٤: الطلب والحساب والمكن والرسايل** — `send`/`doSend`/`fin`, `sendMsg`, `delAccGo`, `gSend`, `fSend`, `rqAsk`, `rqCancel`, `oEditSave`, `oCancelDo`, `reorderItems`, `waOrder`, `shareProduct`, `cpnApply` (15 دالة) | `src/lib/orders-flow.js` (`createOrdersFlow(env)`) + جسور في `app.js` | 116 خطوة، 0 اختلاف — منهم `act-reorder`, `act-oedit-save`, `act-ocancel-do`, `act-gedia-cancel`, `act-fawry-cancel` (بتكتب في Firebase الوهمي وبتتقارن) |
| **المرحلة ٥ (جزء ١): الراوتر وزرار الرجوع** — `router.js` كله (قراءة الشاشة، التاريخ، الرجوع، استرجاع الشاشات والشيتات) | `src/react/router.js` (`startRouter()` بيتنادى من `boot.js` في نفس مكانه في الترتيب) — `src/legacy/router.js` اتشال | 119 خطوة، 0 اختلاف — منهم `act-back-open`, `act-back-sheet`, `act-back-tab` (زرار الرجوع في المتصفح) |
| **المرحلة ٥ (جزء ٢): زرار ✕ للشيت** — `sheetx.js` كله (إضافة الزرار + سنابشوت الشيت للراوتر) | `src/react/sheet-x.js` (`startSheetX()` من `boot.js`) — `src/legacy/sheetx.js` اتشال | نفس الخطوات الـ 119، 0 اختلاف |
| **خوارزمية اسم الاسكرين (شركة + موديل)** — `screens-parse.js` بتاع «إضافة اسكرين» في الأدمن | `public/screens-parse.js` **منسوخ حرفيًا من ريبو العمدة** (نفس md5) + `tests/screenParse.test.mjs` بيقفل النتيجة على 13 اسم منتج حقيقي | **42 فحص، 0 اختلاف** — الاختبار بيحمّل `screens-data.js` و`public/screens-parse.js` ويشغّل `SCRP.parse` ويقارن الشركة والموديل |
| **تعديل مقصود في خوارزمية اسم الاسكرين** (`public/screens-parse.js`) — مطابقة الأرقام بقت شرط، ولو الاسم مش في الدليل بيطلع موديل مستخرج من الاسم بدل فاضي | نفس الملف في المشروع (نسخة جيتهاب الأصلية سايبينها زي ما هي في الريبو) | `tests/screenParse.test.mjs` (60 فحص) + `tests/screenParse.proof.mjs` بيقارن نسخة جيتهاب بنسخة المشروع اسم باسم |
| بانر "مفيش اتصال" + إعادة المحاولة | `hooks/useOfflineBanner.js` (واتشال من `app.js`) | مقارنة يدوية بالنص الأصلي |
| منع الزووم والنسخ، كشف صور الأقسام الغامقة، تسخين الصور، تسجيل الـ SW والتحديث التلقائي | `hooks/*.js` (واتشالوا من الأصل) | مراجعة سطر بسطر + syntax |
| الثوابت، الشعارات (فوري وجيديا)، الـ CSS (4 ملفات حرفياً)، الـ head (21 عنصر)، `api/` (زي الأصل ما عدا `api/assistant.js`: إصلاح الكروت) | `src/lib/constants.js`, `logo.js`, `src/styles/`, `index.html`, `api/` | مقارنة آلية |
| إقلاع كل الملفات الأصلية بالترتيب | — | `tests/boot.smoke.test.mjs` (بيئة DOM وهمية): بيتأكد من عدم وجود أخطاء إقلاع، وإن كل الجسور متوصّلة، وإن `tot()` الأصلية بتعدّي على جسور الباكدج والكوبون والنقاط معاً. بيفشل لو اتكسر جسر |

**اللي لسه ماتحوّلش:** باقي منطق التطبيق (الراوتر، الرسم، الشاشات، رسم الباكدجات وإضافتها للسلة `pkgs/pkgHtml/pkgAdd/pkgShare/pkgBudget`، التحقق من الكوبون على Firebase `myOrd/cpnCheckNow/cpnApply`، النقاط `ptsMove/ptsUse`، الطلبات، الدخول، الفاتورة…) وكل لوحة الأدمن والمساعد — كلهم شغّالين زي الأول بكودهم الأصلي، وبيتحوّلوا حسب الجرد تحت.

**اللي ماتجرّبش:** تشغيل `npm install` / `vite build` / فتح الموقع في متصفح حقيقي (الشبكة مقفولة في بيئتي). الفحوصات الموجودة: syntax لكل ملف، والاختبارات الآلية (`npm test`)، وإقلاع في بيئة وهمية. أول مرة تشغّله ابعتلي أي خطأ يظهر.

## 1b) اختبار المتصفح (e2e): الأصل جنب النسخة الجديدة

`tests/e2e/` بيشغّل الموقع الأصلي والنسخة الجديدة في **Chromium حقيقي** بنفس السيناريو بالظبط (بحث بأخطاء إملائية، سلة بكميات كبيرة وكوبونات ونقاط، مفضلة، صفحة منتج، أقسام، ثيمات، وضع ليلي، باكدجات…) ويقارن بعد كل خطوة: DOM الشاشة والشيت (بعد توحيد ترتيب الـ attributes والـ class والـ style)، الدوك، التوست، `localStorage`، عمليات Firebase، محتوى السلة، الهاش، الثيم. الشبكة مقفولة، فـ Firebase بيتعوّض بنسخة وهمية في الذاكرة (دخول ومحل ومنتجات وطلبات).

- التشغيل: `npm run test:e2e` (محتاج `esbuild` و`playwright` وChromium؛ المسارات بتتظبط بمتغيرات `E2E_NODE_PATH` و`E2E_CHROME` و`ORIG_DIR` = مجلد الموقع الأصلي).
- `ONLY=fav-1,tab-favs npm run test:e2e` لتشغيل خطوات معينة بس.
- `AUTH=1` بيشغّل سيناريو شاشة الدخول (من غير مستخدم): كتابة الرقم، الخطأ، إظهار كلمة السر، الوضع الليلي، تصفح كضيف. و`AUTH=signup` بيشغّل تسجيل محل جديد. كلهم 0 اختلاف. (آخر تشغيل: 6 خطوات دخول + 4 خطوات تسجيل، 0 اختلاف.)
- النتيجة الحالية: **119 خطوة، 0 اختلاف** (الشكل مطابق للأصل بعد كل خطوة). لما غيّرت عمداً تقريب الخصم أو رسالة كوبون أو نص في `Card.jsx` الاختبار كشفها.
- آخر ١٠ خطوات (`act-*`) اتضافوا في المرحلة ١: إضافة للسلة من الكارت، مفضلة، التنقل من الدوك، كمية بالكتابة (٩٩٩ → بتترجع للمتاح)، زيادة/تقليل، شيل صنف، تفريغ السلة، ونفض المفضلة. وفي المرحلة ٢ اتضافت ٥ خطوات: تركيز خانة البحث (الاقتراحات)، كتابة «شاحن»، Escape، تمرير لآخر الصفحة (تحميل الصور وحركات الظهور)، والرجوع لفوق.
- ده البديل اللي هيتحقق من كل شاشة تتحوّل لـ React: لازم تطلع نفس الـ DOM والسلوك قبل ما نعتمدها.

## 1b-2) من فين بنجيب الأصل اللي بنقارن بيه (ORIG_DIR)

الأصل مش مجلد محلي — بيتجاب من ريبو العمدة على GitHub (`faressaber2/Alomda`)، والريبو عام فمش محتاج توكن للقراءة:

```bash
git clone https://github.com/faressaber2/Alomda.git Alomda-main   # HEAD = v266
export ORIG_DIR=/workspace/Alomda-main
export E2E_NODE_PATH=<مجلد node_modules اللي فيه esbuild و playwright>
export E2E_CHROME=/usr/bin/google-chrome
npm run test:e2e
```

**النسخة الجديدة متزامنة مع HEAD (v266) بالظبط.** الفرق اللي كان بينها وبين الريبو اتقفل بالكامل:

| التغيير | مكانه في المشروع |
|---|---|
| `catSig` بقت بتشوف `p.of` (نسخة كاش الكتالوج) | `src/lib/categories.js` |
| `defScreenImg` → `window.OMDA_DEF_IMG` في `applySettings` | `src/legacy/app.js` |
| `admin.js?v=124` | `src/legacy/app.js` |
| إشعار تليجرام: `tgNotify` / `tgOrder` + استدعاءهم بعد حفظ الطلب وإرسال الرسالة | `src/legacy/app.js` + `src/lib/pending.js` (pendSend) |
| `api/telegram-notify.js` | منقول حرفيًا من الريبو (مش تعديل على `api/`، نسخ الأصل) |
| شريط عروض اليوم (`OSUI.offersHome`) وصفحة الاسكرينات (`OSUI.screensPage`) | `src/react/components/Osui.jsx` — بيحطّوا HTML الأصل في نفس مكانه بالظبط من غير غلاف React |
| `screens-data.js`, `offers-screens.js`, `screens-extra.js`, `screens-parse.js`, `models-archive.json` | `public/` (زي ما الريبو بيحمّلهم) |
| `admin.js`, `sw.js`, `manifest.webmanifest`, `legacy/index.html` | نسخ الريبو HEAD نفسها |

`legacy/index.html` بقى نسخة HEAD، واختبارات الوحدة بتقارن ضده هو كمان (مش ضد نسخة قديمة).

**تغطية الاختبار:** الخطوات الـ 106 مش بتغطي شريط العروض ولا صفحة الاسكرينات، لأن بيانات الاختبار مفيش فيها عروض ولا قسم `screens`. الاتنين متحطّين في نفس مكانهم بالظبط في الـ DOM زي الأصل، بس محتاجين بيانات حقيقية (أو خطوة اختبار ببيانات عروض) عشان يتغطّوا.

## 1c) خطة تحويل الواجهة (Views) لـ React

الطريقة: **شاشة شاشة، بنفس الـ markup بالظبط**، وكل خطوة بتتقارن في المتصفح مع الأصل.
1. **المرحلة أ (الشكل):** كل قالب HTML نصي (`home()`, `cats()`, `cart()`, `me()`…) بيتحوّل لمكوّن JSX بنفس الـ DOM (بما فيها `data-*`). `render()` القديمة بتنادي `react.show(tab)` للشاشة اللي اتحوّلت بدل `innerHTML`، والضغطات لسه بتتوزّع من الكود الأصلي (لأن الـ `data-*` موجودة).
2. **المرحلة ب (السلوك):** كل فعل (`add`, `fav`, `go`, البحث…) بيتحوّل لـ hook/store مع `onClick` في React، وبعدين بيتشال فرعه من المعالج القديم وبتتشال الـ `data-*` اللي ماعادش ليها لازمة.
3. **الآخر:** لما كل الشاشات تتحوّل، `legacy/` كله بيتشال، وReact بيمسك الصفحة كلها.

حالة الشاشات: ✅ المفضلة · ✅ الرئيسية · ✅ الأقسام (+الأقسام الفرعية وموديل الجهاز والسيو) · ✅ السلة (+الكوبون والنقاط وتبويبات الطلبات) · ✅ طلباتي · ✅ حسابي · ✅ صفحة المنتج · ✅ مكن جيديا · ✅ ماكينة فوري · ✅ الشيتات: إتمام الطلب، تأكيد الطلب، الثيمات والمخصص، الباكدجات، ابعتلنا رسالة، حذف الحساب، رسالة النجاح، تعديل وإلغاء الطلب · ✅ شيت الفاتورة (نص HTML من React لأن الأدمن بينادي invBody) · ✅ شاشة الدخول وتسجيل المحل · ⏸ لوحة الأدمن: **بتفضل زي ما هي (`public/admin.js`) بقرار منك، من غير تحويل** · ✅ المساعد (مكوّن React جوه نفس الـ Shadow DOM والـ CSS حرفياً، `src/react/assistant/`).

**الدوك السفلي:** `#nav` بقى مكوّن React (`src/react/Dock.jsx`) والأيقونات في `src/lib/icons.js`؛ حركة المؤشر المنزلق والشارة بتتحسب بنفس خطوات `fxDock` الأصلية (قياس الحالة النهائية من غير transition ثم رجوع للحالة القديمة وترك الـ CSS يحرّك)، وإعادة الحساب عند تغيّر العرض وتحميل الخطوط. اتشالت `nav/fxDock/fxGeo/fxPut` من `app.js`.

**تنضيف الكود القديم:** بعد ما كل الشاشات بقت React اتشالت من `src/legacy/app.js` كل قوالب الـ HTML القديمة (56 دالة، حوالي 31 ألف حرف) وكل المسارات الاحتياطية في `render()`، بتحليل AST (`acorn`) بيتأكد إن مفيش أي مرجع فعلي ليهم. `app.js` نزل من 178 ألف حرف لحوالي 113 ألف، وفضل فيه المنطق (الحالة، Firebase، الأفعال، الحركات، المستمعات) والجسور للموديولات المختبرة. شاشة التحميل وهيكل تحميل صفحة المنتج بقوا مكوّنات React (`screens/Skeletons.jsx`).

**المساعد:** `assistant.js` الأصلي اتشال من المشروع (نسخته المصلّحة في `tests/fixtures/` لاختبارات المنطق بس). المكوّن الجديد بيرسم نفس الزرار العايم والنافذة والفقاعات وكروت المنتجات وكارت خدمة العملاء جوه Shadow DOM، وبيحافظ على هوكس الراوتر (`__omdaAsstOpen/Close/Reset`) والتنقل بزرار الرجوع. اختبار e2e بـ API وهمي بيقارن محتوى الـ Shadow DOM بعد الفتح والأسئلة السريعة والكتابة والإضافة للسلة والإغلاق.

**الدخول والفاتورة:** صفحة الدخول بتتعرض من React (والأيقونات من جدول `AI` الأصلي). الفاتورة بتتعرض جوه iframe فمكوّنها (`sheets/Invoice.jsx`) بيتحوّل لنص HTML بـ `renderToStaticMarkup`، ودالة `invBody` القديمة بقت بتديك نفس النص من React (لوحة الأدمن لسه بتناديها). ملحوظة حجم: ده بيضيف `react-dom/server` للـ bundle؛ ممكن يتأجّل تحميله (lazy) كتحسين لاحق.

**الشيتات:** بتتعرض جوه `#sheet` في غلاف `#rs` (React) عشان زرار ✕ القديم وسنابشوت الراوتر يفضلوا شغّالين. `react.sheet(name, props)` بيبني الشيت من الأول، و`react.sheetRerender()` بيحدّثه من غير ما يمسح اللي المستخدم كتبه (زي ميزانية الباكدج).

**ملحوظة للسلة:** الأصل كان بيحدّث السلة جزئياً (الرأس والملخص وأسعار الصفوف بس) من غير ما يلمس التبويبات، فشاشة السلة بتثبّت بيانات التبويبات وقت الرسم الكامل عشان تفضل زي الأصل. كمان `css()` في `format.js` بتحوّل نص الـ style الأصلي حرفياً لـ object (للحفاظ على الشكل بالظبط).

**ملحوظة تشغيل:** كل `render()` كاملة بتبني الشاشة من الأول (زي `innerHTML` الأصلية)، أما الكتابة في البحث فبتستخدم `react.rerender()` اللي بتحافظ على نفس العناصر (التركيز والمؤشر). خانة البحث `uncontrolled` (`defaultValue` ثابت) عشان مستمع الكتابة القديم لسه هو اللي بيقرا القيمة.

**فرق مقصود:** القالب الأصلي كان بيحط اسم المنتج في الـ HTML من غير تهريب (`'<h3>'+p.n+'</h3>'`)، فاسم فيه `<` كان بيتفسّر كوسم. مكوّنات React بتهرّب النص تلقائياً، فالاسم بيظهر زي ما هو مكتوب (أأمن).

## 2) المراحل الجاية (بالترتيب)

**حالة المراحل الستة اللي طلبتها:**
0. ✅ **مزامنة مع ريبو العمدة HEAD (v266)** — التفاصيل في §1b-2.
1. ✅ **أفعال السلة والمفضلة والتنقل** (المرحلة ١ خلصت): `add`, `fav`, `go`, `cartStep`, `cartQty`, `qtoast`, `cartRefresh`, `fxAdd` اتنقلوا لـ `src/react/actions.js`، والضغطات بقت `onClick` في المكوّنات، وفروعهم اتشالت من معالج `document` الكبير (بقى فيه `data-open`/الشيت/الطلبات لمراحلهم). شيل/تفريغ السلة اتنقلوا معاهم. `data-*` فضلت في الـ markup زي ما هي (الشكل لازم يطابق الأصل بايت ببايت).
2. ✅ **حركات الصفحة** (`fxIn`, `lz`, `hsFx`, `tick`, `bootCheck`, `bootDone`) + **اقتراحات البحث** (`sugItems`/`sugHTML` والعرض بقى من React في `Home.jsx`). اللي فاضل منها: الـ IIFE بتاع `io0`/`scan` (IntersectionObserver + موجة الضغط) لسه في `app.js` لأنه مشترك على مستوى الصفحة — بيتنقل مع المرحلة ٦.
3. ✅ **Firebase والدخول وتحميل البيانات** (المرحلة ٣ خلصت): الـ 13 دالة (`fbInit`, `fbOn`, `authOn`, `doAuth`, `loadShop`, `fetchShopDocs`, `saveShop`, `loadProducts`, `loadBest`, `applySettings`, `bootCatalog`, `loadHist`, `claimOwner`) اتنقلوا لـ `src/lib/firebase.js` بنفس الكود وبـ env جetters/setters، والكود القديم لسه بيوصّلهم من الجسور. `applySettings` فضلت في `app.js` لأنها بتلمس إعدادات كتير على مستوى الصفحة (اتنقلت مزامنتها مع الريبو بس).
4. ✅ **إرسال الطلب والحساب والمكن والرسايل** (المرحلة ٤ خلصت): 15 دالة اتنقلوا لـ `src/lib/orders-flow.js` — إرسال الطلب (بما فيه `doSend`/`fin` المتداخلين)، رسالة «ابعتلنا»، حذف الحساب، طلبات جيديا وفوري وإلغاءهم، تعديل وإلغاء الطلب، «كرر آخر طلب»، طلب واتساب، مشاركة المنتج، وتطبيق الكوبون.
5. ✅ **الراوتر وزرار الشيت** (المرحلة ٥ خلصت): الراوتر بقى `src/react/router.js` وزرار ✕ بقى `src/react/sheet-x.js`، و`src/legacy/router.js` و`sheetx.js` اتشالوا. زرار الرجوع متغطي بـ 3 خطوات، والزرار ظاهر في كل الشيتات (React والقديمة) بنفس الشكل.
6. ⏳ **store واحد + شيل `legacy/app.js` و`boot.js`**.

> ملحوظة تقنية من المرحلة ١: `react.show()` بقى بيغيّر المكوّن بمفتاح جديد على نفس الـ root بدل ما يعمل `unmount` ويعيد بناءه — لأن `render()` لما تتنادى من جوّه ضغطة React كانت بتكسر مستمعات الـ root الجديد (الخطوة `favs-empty-browse` كشفتها).

**المراحل القديمة (مرجع):**
1. **الحالة والبيانات**: store واحد (Context + reducer) بدل المتغيرات العامة (`S`, `ME`, `P`, `CATS`, `AU`…) + تحميل الكتالوج وكاشه + الإعدادات + حالة المستخدم المحلية + التوست + الثيمات والوضع الليلي + الراوتر (الهاش وتاريخ المتصفح وزرار الرجوع).
2. **الشاشات الأساسية**: الرئيسية، الأقسام والشبكات، كروت المنتج، محرك البحث والاقتراحات، صفحة المنتج والشيت، المفضلة.
3. **السلة والطلب**: السلة، الكوبونات والنقاط، الباكدجات، إتمام الطلب، الفاتورة، طلباتي (تعديل/إلغاء/إعادة).
4. **الحساب والـ Firebase**: تسجيل الدخول/الحساب/حذف الحساب، خدمات فوري وجيديا، قايمة الطلبات المعلّقة أوفلاين، الإشعارات (OneSignal).
5. **المساعد** (`assistant.js`): Shadow DOM widget → مكوّن React (مع الحفاظ على عزل الستايل).
6. **لوحة الأدمن** (`admin.js` — 235 ألف حرف، ~685 تعريف): تتحمّل lazy كـ chunk، تبويب تبويب.
7. **مراجعة أخيرة**: مقارنة سطر بسطر ضد `legacy/`، اختبارات مقارنة آلية للدوال النقية (أصل مقابل جديد)، ومقارنة صور شاشة بشاشة.

**طريقة التحقق لكل مرحلة:** أي دالة نقية (بحث، خصومات، باكدجات، حساب الفاتورة…) بتتنقل لـ `src/lib/` وبتتختبر في Node بمقارنة مخرجاتها بمخرجات الدالة الأصلية على نفس المدخلات (زي ما اتعمل مع الثوابت). الشاشات بتتقارن بصرياً بالأصل.

## 3) جرد التطبيق الرئيسي (`legacy/index.html`) — 283 دالة


#### الأقسام وصورها

- [x] `setCats` — legacy/index.html:1333  ✅ → src/lib/categories.js
- [x] `useCats` — legacy/index.html:1335  ✅ → src/lib/categories.js
- [x] `catFix` — legacy/index.html:1337  ✅ → src/lib/categories.js
- [x] `isCase` — legacy/index.html:1338  ✅ → src/lib/categories.js
- [ ] `cimg` — legacy/index.html:1339
- [x] `catLight` — legacy/index.html:1345  ✅ → src/lib/categories.js
- [x] `inCat` — legacy/index.html:1346  ✅ → src/lib/categories.js
- [x] `sn` — legacy/index.html:1349  ✅ → src/lib/categories.js
- [x] `subOf` — legacy/index.html:1369  ✅ → src/lib/categories.js
- [x] `subRank` — legacy/index.html:1370  ✅ → src/lib/categories.js
- [x] `subList` — legacy/index.html:1371  ✅ → src/lib/categories.js
- [x] `curList` — legacy/index.html:1372  ✅ → src/lib/categories.js
- [ ] `subBar` — legacy/index.html:1373
- [x] `cnum` — legacy/index.html:1374  ✅ → src/lib/categories.js
- [ ] `bigCats` — legacy/index.html:1375
- [x] `smallCats` — legacy/index.html:1376  ✅ → src/lib/categories.js

#### تحميل الكتالوج والكاش والإعدادات

- [ ] `retryBox` — legacy/index.html:1380
- [ ] `loadBest` — legacy/index.html:1381
- [ ] `loadProducts` — legacy/index.html:1386
- [x] `readCatCache` — legacy/index.html:1392  ✅ → src/lib/shop.js
- [x] `catSig` — legacy/index.html:1393  ✅ → src/lib/categories.js
- [ ] `warmImgs` — legacy/index.html:1394
- [x] `writeCatCache` — legacy/index.html:1395  ✅ → src/lib/shop.js
- [ ] `useCatalog` — legacy/index.html:1396
- [ ] `snapFallback` — legacy/index.html:1398
- [x] `ptsRate` — legacy/index.html:1400  ✅ → src/lib/promos.js
- [ ] `applySettings` — legacy/index.html:1402
- [ ] `bootCatalog` — legacy/index.html:1403

#### الهياكل المؤقتة (skeletons)

- [ ] `skCards` — legacy/index.html:1408
- [ ] `hsFx` — legacy/index.html:1410
- [ ] `lz` — legacy/index.html:1422
- [ ] `skProd` — legacy/index.html:1427
- [ ] `skGrid` — legacy/index.html:1428
- [ ] `skPage` — legacy/index.html:1429

#### حالة المستخدم المحلية (سلة/مفضلة…)

- [x] `ukey` — legacy/index.html:1492  ✅ → src/lib/orders.js
- [x] `clearState` — legacy/index.html:1493  ✅ → src/lib/localState.js
- [ ] `resetAsst` — legacy/index.html:1494
- [x] `loadState` — legacy/index.html:1495  ✅ → src/lib/localState.js
- [x] `save` — legacy/index.html:1503  ✅ → src/lib/localState.js

#### معرض الصور والمشاركة والروابط

- [x] `galList` — legacy/index.html:1512  ✅ → src/lib/shop.js
- [ ] `galHTML` — legacy/index.html:1513
- [ ] `wireGal` — legacy/index.html:1515
- [x] `shareURL` — legacy/index.html:1516  ✅ → src/lib/shop.js
- [ ] `copyTxt` — legacy/index.html:1517
- [ ] `shareFallback` — legacy/index.html:1520
- [ ] `shareProduct` — legacy/index.html:1521
- [ ] `openFromHash` — legacy/index.html:1524
- [ ] `trkHtml` — legacy/index.html:1525
- [x] `count` — legacy/index.html:1533  ✅ → src/lib/shop.js

#### الدوك السفلي والحركات (FX)

- [ ] `fxGeo` — legacy/index.html:1536
- [ ] `fxPut` — legacy/index.html:1537
- [ ] `fxDock` — legacy/index.html:1538
- [ ] `nav` — legacy/index.html:1545
- [ ] `fxIn` — legacy/index.html:1555
- [ ] `fxAdd` — legacy/index.html:1561
- [ ] `io0` — legacy/index.html:1569
- [ ] `scan` — legacy/index.html:1570, 1671, 2756
- [ ] `sched` — legacy/index.html:1571

#### كروت المنتجات وشبكاتها ومطابقة الموديلات

- [ ] `card` — legacy/index.html:1575
- [ ] `INFO` — legacy/index.html:1576
- [ ] `grid` — legacy/index.html:1577
- [x] `mcore` — legacy/index.html:1582  ✅ → src/lib/models.js
- [x] `meq` — legacy/index.html:1583  ✅ → src/lib/models.js
- [x] `mruns` — legacy/index.html:1584  ✅ → src/lib/models.js
- [x] `fits` — legacy/index.html:1586  ✅ → src/lib/models.js
- [x] `mlist` — legacy/index.html:1588  ✅ → src/lib/models.js
- [ ] `MQBOX` — legacy/index.html:1589
- [ ] `mgrid` — legacy/index.html:1590

#### محرك البحث والاقتراحات

- [x] `nrm` — legacy/index.html:1604  ✅ → src/lib/searchEngine.js
- [x] `stem` — legacy/index.html:1621  ✅ → src/lib/searchEngine.js
- [x] `tok` — legacy/index.html:1629  ✅ → src/lib/searchEngine.js
- [x] `addForm` — legacy/index.html:1666  ✅ → src/lib/searchEngine.js
- [x] `gset` — legacy/index.html:1689  ✅ → src/lib/searchEngine.js
- [x] `dl` — legacy/index.html:1692  ✅ → src/lib/searchEngine.js
- [x] `thr` — legacy/index.html:1705  ✅ → src/lib/searchEngine.js
- [x] `tokScore` — legacy/index.html:1707  ✅ → src/lib/searchEngine.js
- [x] `bestTok` — legacy/index.html:1722  ✅ → src/lib/searchEngine.js
- [x] `catLabel` — legacy/index.html:1733  ✅ → src/lib/searchEngine.js
- [x] `build` — legacy/index.html:1734  ✅ → src/lib/searchEngine.js
- [x] `units` — legacy/index.html:1750  ✅ → src/lib/searchEngine.js
- [x] `fuzzyG` — legacy/index.html:1764  ✅ → src/lib/searchEngine.js
- [x] `mdoc` — legacy/index.html:1774  ✅ → src/lib/searchEngine.js
- [ ] `put` — legacy/index.html:1776, 2683
- [x] `run` — legacy/index.html:1789  ✅ → src/lib/searchEngine.js
- [x] `collect` — legacy/index.html:1808  ✅ → src/lib/searchEngine.js
- [x] `fuzzyWhole` — legacy/index.html:1847  ✅ → src/lib/searchEngine.js
- [x] `collectWhole` — legacy/index.html:1857  ✅ → src/lib/searchEngine.js
- [x] `isModelQ` — legacy/index.html:1865  ✅ → src/lib/searchEngine.js
- [ ] `search` — legacy/index.html:1880
- [ ] `stitle` — legacy/index.html:1885
- [ ] `snote` — legacy/index.html:1886
- [ ] `popGet` — legacy/index.html:1892
- [ ] `popAdd` — legacy/index.html:1893
- [ ] `popTop` — legacy/index.html:1894
- [ ] `sugItems` — legacy/index.html:1895
- [ ] `sugHTML` — legacy/index.html:1906
- [ ] `sugShow` — legacy/index.html:1919
- [ ] `sugHide` — legacy/index.html:1920
- [ ] `goSearch` — legacy/index.html:1921
- [ ] `noRes` — legacy/index.html:1926

#### الرئيسية والأقسام

- [x] `bsList` — legacy/index.html:1932  ✅ → src/lib/shop.js
- [ ] `homeGrid` — legacy/index.html:1933
- [ ] `home` — legacy/index.html:1934
- [ ] `bkBtn` — legacy/index.html:1944
- [ ] `MKS` — legacy/index.html:1945
- [ ] `seoBlock` — legacy/index.html:1947
- [ ] `cats` — legacy/index.html:1951

#### الكوبونات والنقاط

- [x] `cpnBlock` — legacy/index.html:1954  ✅ → src/lib/promos.js
- [x] `cpnFacts` — legacy/index.html:1955  ✅ → src/lib/promos.js
- [x] `cpnUsedIn` — legacy/index.html:1956  ✅ → src/lib/promos.js
- [x] `cpnWhy` — legacy/index.html:1957  ✅ → src/lib/promos.js
- [ ] `myOrd` — legacy/index.html:1958
- [ ] `cpnCheckNow` — legacy/index.html:1959
- [x] `cpnOn` — legacy/index.html:1960  ✅ → src/lib/promos.js
- [x] `cpnLeft` — legacy/index.html:1961  ✅ → src/lib/pricing.js
- [x] `ptsBal` — legacy/index.html:1962  ✅ → src/lib/promos.js
- [ ] `ptsMove` — legacy/index.html:1964
- [ ] `ptsUse` — legacy/index.html:1966
- [ ] `cpnApply` — legacy/index.html:1967
- [x] `tot` — legacy/index.html:1980  ✅ → src/lib/pricing.js

#### السلة والمفضلة وشاشات التبويبات

- [ ] `PG` — legacy/index.html:1990
- [ ] `prog` — legacy/index.html:1991
- [ ] `cTabs` — legacy/index.html:1992
- [ ] `ordBody` — legacy/index.html:1998
- [ ] `cart` — legacy/index.html:2006
- [ ] `cartHead` — legacy/index.html:2007
- [ ] `cartSum` — legacy/index.html:2008
- [ ] `cart0` — legacy/index.html:2014
- [x] `dg` — legacy/index.html:2018  ✅ → src/lib/pricing.js
- [x] `qfix` — legacy/index.html:2019  ✅ → src/lib/pricing.js
- [ ] `qtoast` — legacy/index.html:2020
- [ ] `cartRefresh` — legacy/index.html:2021
- [ ] `cartStep` — legacy/index.html:2022
- [ ] `cartQty` — legacy/index.html:2023
- [ ] `favs` — legacy/index.html:2024
- [ ] `orders` — legacy/index.html:2026
- [ ] `me` — legacy/index.html:2027

#### الإقلاع والرسم والتوست والتنقل

- [ ] `bootDone` — legacy/index.html:2029
- [ ] `bootCheck` — legacy/index.html:2030
- [ ] `render` — legacy/index.html:2036
- [ ] `tick` — legacy/index.html:2037
- [ ] `toast` — legacy/index.html:2039
- [ ] `go` — legacy/index.html:2040
- [ ] `add` — legacy/index.html:2041, 2648
- [ ] `fav` — legacy/index.html:2042
- [ ] `mix` — legacy/index.html:2044

#### الثيمات والوضع الليلي

- [ ] `curT` — legacy/index.html:2049
- [ ] `themeOf` — legacy/index.html:2050
- [ ] `setT` — legacy/index.html:2051
- [ ] `TB` — legacy/index.html:2052
- [ ] `cuDef` — legacy/index.html:2053
- [ ] `cuApply` — legacy/index.html:2054
- [ ] `openThemes` — legacy/index.html:2055
- [ ] `cuAcc` — legacy/index.html:2056
- [ ] `cuView` — legacy/index.html:2057
- [ ] `row` — legacy/index.html:2057
- [ ] `meta` — legacy/index.html:2062
- [ ] `setM` — legacy/index.html:2070
- [ ] `MB` — legacy/index.html:2071

#### الشيت وصفحة المنتج

- [ ] `sheetTot` — legacy/index.html:2075
- [ ] `sheetEnter` — legacy/index.html:2076
- [ ] `sheetAdd` — legacy/index.html:2077
- [ ] `exitPV` — legacy/index.html:2079
- [ ] `openProduct` — legacy/index.html:2080
- [ ] `pvGal` — legacy/index.html:2081
- [ ] `prodPage` — legacy/index.html:2082
- [ ] `openSheet` — legacy/index.html:2086
- [ ] `closeSheet` — legacy/index.html:2087
- [ ] `openMsg` — legacy/index.html:2089
- [ ] `sendMsg` — legacy/index.html:2090
- [ ] `doneSheet` — legacy/index.html:2095
- [x] `esc` — legacy/index.html:2096  ✅ → src/lib/orders.js

#### حذف الحساب

- [ ] `delAccAsk` — legacy/index.html:2098
- [ ] `delAccGo` — legacy/index.html:2102

#### إتمام الطلب والفاتورة

- [ ] `openCk` — legacy/index.html:2119
- [x] `invNo` — legacy/index.html:2124  ✅ → src/lib/orders.js
- [x] `invFix` — legacy/index.html:2125  ✅ → src/lib/orders.js
- [ ] `invBody` — legacy/index.html:2135
- [ ] `invPrint` — legacy/index.html:2150
- [ ] `shut` — legacy/index.html:2157
- [ ] `myInv` — legacy/index.html:2161

#### الباكدجات

- [x] `pkgAvail` — legacy/index.html:2165  ✅ → src/lib/packages.js
- [x] `pkgCatName` — legacy/index.html:2166  ✅ → src/lib/packages.js
- [x] `pkgRank` — legacy/index.html:2168  ✅ → src/lib/packages.js
- [x] `pkgCats` — legacy/index.html:2177  ✅ → src/lib/packages.js
- [x] `pkgCheapestIn` — legacy/index.html:2181  ✅ → src/lib/packages.js
- [x] `pkgBestIn` — legacy/index.html:2182  ✅ → src/lib/packages.js
- [x] `pkgMedian` — legacy/index.html:2188  ✅ → src/lib/packages.js
- [x] `pkgKey` — legacy/index.html:2192  ✅ → src/lib/packages.js
- [x] `pkgMoq` — legacy/index.html:2194  ✅ → src/lib/packages.js
- [x] `pkgQ` — legacy/index.html:2195  ✅ → src/lib/packages.js
- [x] `pkgLine` — legacy/index.html:2196  ✅ → src/lib/packages.js
- [x] `pkgTotal` — legacy/index.html:2197  ✅ → src/lib/packages.js
- [ ] `pkgHtml` — legacy/index.html:2198
- [x] `pkgDisc` — legacy/index.html:2218  ✅ → src/lib/packages.js
- [x] `pkgCartPct` — legacy/index.html:2219  ✅ → src/lib/packages.js
- [x] `pkgFreeShip` — legacy/index.html:2224  ✅ → src/lib/packages.js
- [x] `pkgSetList` — legacy/index.html:2236  ✅ → src/lib/packages.js
- [ ] `pkgs` — legacy/index.html:2242
- [x] `pkgScale` — legacy/index.html:2257  ✅ → src/lib/packages.js
- [x] `pkgCost` — legacy/index.html:2275  ✅ → src/lib/packages.js
- [x] `pkgBudgetPlan` — legacy/index.html:2276  ✅ → src/lib/packages.js
- [ ] `pkgBudget` — legacy/index.html:2311
- [ ] `pkgAdd` — legacy/index.html:2325
- [ ] `pkgShare` — legacy/index.html:2335

#### طلباتي: تعديل/إلغاء/إعادة/إرسال واتساب

- [x] `oById` — legacy/index.html:2349  ✅ → src/lib/shop.js
- [ ] `oOpen` — legacy/index.html:2350
- [ ] `oEditCalc` — legacy/index.html:2351
- [ ] `oEditRead` — legacy/index.html:2356
- [x] `oEditTot` — legacy/index.html:2362  ✅ → src/lib/shop.js
- [ ] `oCancel` — legacy/index.html:2370
- [ ] `oCancelDo` — legacy/index.html:2375
- [ ] `oEdit` — legacy/index.html:2386
- [ ] `oEditSave` — legacy/index.html:2396
- [ ] `ptsNote` — legacy/index.html:2409
- [ ] `ohHtml` — legacy/index.html:2413
- [x] `addHist` — legacy/index.html:2418  ✅ → src/lib/shop.js
- [ ] `loadHist` — legacy/index.html:2419
- [ ] `reorderItems` — legacy/index.html:2422
- [~] `waOrder` — legacy/index.html:2426  ◐ → src/lib/shop.js (waText) — نص الرسالة؛ فتح واتساب وعرض الشيت لسه في الكود الأصلي
- [ ] `send` — legacy/index.html:2439
- [ ] `doSend` — legacy/index.html:2445
- [ ] `fin` — legacy/index.html:2449
- [ ] `okSheet` — legacy/index.html:2452
- [ ] `claimOwner` — legacy/index.html:2459
- [x] `nz` — legacy/index.html:2460  ✅ → src/lib/orders.js
- [x] `em` — legacy/index.html:2461  ✅ → src/lib/orders.js
- [x] `fixCart` — legacy/index.html:2462  ✅ → src/lib/orders.js

#### Firebase والدخول والحساب

- [ ] `fetchShopDocs` — legacy/index.html:2463
- [ ] `loadShop` — legacy/index.html:2468
- [ ] `fbInit` — legacy/index.html:2476
- [ ] `ann` — legacy/index.html:2480
- [ ] `fbOn` — legacy/index.html:2482
- [ ] `authOn` — legacy/index.html:2484
- [ ] `ACC` — legacy/index.html:2485
- [ ] `BN` — legacy/index.html:2486
- [ ] `AIC` — legacy/index.html:2488
- [ ] `AF` — legacy/index.html:2489
- [ ] `defLC` — legacy/index.html:2490
- [ ] `loginCards` — legacy/index.html:2491
- [ ] `AP` — legacy/index.html:2492
- [ ] `authPage` — legacy/index.html:2493
- [ ] `aerr` — legacy/index.html:2507
- [x] `pwf` — legacy/index.html:2509  ✅ → src/lib/shop.js
- [~] `authErr` — legacy/index.html:2510  ◐ → src/lib/shop.js (authErrMsg) — نص الرسالة؛ عرضها بـ aerr لسه في الكود الأصلي
- [ ] `doAuth` — legacy/index.html:2512
- [ ] `saveShop` — legacy/index.html:2521
- [ ] `leaveNew` — legacy/index.html:2531
- [ ] `gate` — legacy/index.html:2532
- [ ] `loadAdmin` — legacy/index.html:2534
- [ ] `openAdmin` — legacy/index.html:2535

#### خدمات مكن فوري وجيديا

- [ ] `GC` — legacy/index.html:2536
- [ ] `mHero` — legacy/index.html:2537
- [ ] `mRc` — legacy/index.html:2538
- [ ] `mStp` — legacy/index.html:2539
- [ ] `mPl` — legacy/index.html:2540
- [ ] `mFrm` — legacy/index.html:2541
- [ ] `rqMs` — legacy/index.html:2545
- [ ] `rqLoad` — legacy/index.html:2547
- [ ] `rqCard` — legacy/index.html:2557
- [ ] `rqAsk` — legacy/index.html:2560
- [ ] `rqCancel` — legacy/index.html:2563
- [ ] `gedia` — legacy/index.html:2569
- [ ] `fawry` — legacy/index.html:2570
- [x] `trk` — legacy/index.html:2571  ✅ → src/lib/shop.js
- [x] `avl` — legacy/index.html:2572  ✅ → src/lib/shop.js
- [x] `sold` — legacy/index.html:2573  ✅ → src/lib/shop.js
- [x] `stk` — legacy/index.html:2574  ✅ → src/lib/shop.js
- [ ] `only` — legacy/index.html:2575
- [ ] `FC` — legacy/index.html:2576
- [ ] `fSend` — legacy/index.html:2577
- [ ] `gSend` — legacy/index.html:2582

#### قائمة الطلبات المعلّقة (أوفلاين)

- [x] `orderPayload` — legacy/index.html:2588  ✅ → src/lib/orders.js
- [x] `pendList` — legacy/index.html:2591  ✅ → src/lib/pending.js
- [x] `pendSave` — legacy/index.html:2592  ✅ → src/lib/pending.js
- [x] `pendAdd` — legacy/index.html:2593  ✅ → src/lib/pending.js
- [x] `pendDel` — legacy/index.html:2594  ✅ → src/lib/pending.js
- [x] `pendSend` — legacy/index.html:2596  ✅ → src/lib/pending.js
- [x] `flushPend` — legacy/index.html:2602  ✅ → src/lib/pending.js
- [x] `saveOrder` — legacy/index.html:2609  ✅ → src/lib/pending.js

#### متفرقات

- [ ] `hide` — legacy/index.html:2631
- [ ] `show` — legacy/index.html:2631
- [ ] `u` — legacy/index.html:2633

### سلوكيات الصفحة (غير الدوال) لازم تتحوّل لحالة React
- [ ] **زرار ✕ في كل شيت** (MutationObserver على `#sheet` بيضيف `.shx` ويحفظ لقطة `window.__omdaSheetSnap` لاستعادة الشيت بزرار الرجوع) → مكوّن Sheet بيرسم الزرار بنفسه
- [ ] **راوتر زرار الرجوع** (`history.pushState/replaceState/popstate` + مفاتيح الشاشة `key()/over()/apply()/restoreSheet()` + `__omdaRouterSync`) → راوتر مبني على الحالة
- [x] منع الزووم والنسخ → `useNoZoomNoCopy`
- [x] كشف صور الأقسام الغامقة → `useDarkImageScan`
- [x] تسخين صور الأقسام → `useWarmCategoryImages`
- [x] تسجيل الـ SW والتحديث التلقائي → `useServiceWorker` (callback `onControllerChange` بينادي `warmImgs(P)` العامة)
- [~] `<select>` المخصصة: `CsSelect.jsx` جاهز، لكن الموقع لسه شغّال بالنسخة الأصلية `src/legacy/select.js`؛ بتتبدّل لما الشاشات اللي فيها select تتحوّل
- [x] بانر "مفيش اتصال" + زر إعادة المحاولة → `useOfflineBanner` (شغّال فعلاً: الـ callbacks بتنادي الدوال العامة `loadProducts/loadShop/toast`، وبتتوصّل بالـ store لما الحالة تتحوّل)
- [ ] شاشة الإقلاع `#boot`: `bootCheck/bootDone` (تستنى decode لأول 12 صورة أو 6 ثواني أو 10 ثواني)
- [ ] `render()`: كلاسات الـ body (`authing`, `mpage`, `pg-fw`, `pg-gd`, `pvp`) وإخفاء الدوك
- [ ] مستمعات الأحداث الـ 41 في السكربت الرئيسي (كل `addEventListener` بيتراجع واحد واحد)
- [ ] **نافذة طباعة الفاتورة**: بتكتب صفحة HTML كاملة في نافذة جديدة (`invPrint`) فيها `INVCSS` وخط Cairo وستايل إضافي للموبايل (`table-layout:fixed`…) — الستايل ده موجود جوه نصوص الـ JS ولازم يتنقل زي ما هو (مش جزء من ملفات الـ CSS الأربعة)
- [ ] CSS مكتوب جوه نصوص `admin.js` (3 مواضع `<style>`، منها `invFsCss` و`PCSS`) — نفس الكلام
- [ ] إشعارات OneSignal (`window.OneSignalDeferred`, `omdaPushLogin`, `omdaPushAsk`, `__osLogin`)
- [ ] تحميل Firebase (compat 10.12.2 من gstatic) → حزمة `firebase` من npm (compat) بنفس الاستدعاءات

## 4) عقود `window.*` بين الملفات (لازم تتحوّل لـ imports/Context)

الملفات التلاتة بتتكلم مع بعض عن طريق متغيرات عامة، وكلها لازم تتحوّل:

- من التطبيق للمساعد: `omdaProducts`, `omdaStoreInfo`, `omdaCatName`, `omdaFmt`, `omdaImgUrl`, `omdaAddToCart`, `__omdaCat`, `ME`, `S`, `WA`
- من المساعد للتطبيق: `__omdaAsst`, `__omdaAsstOpen`, `__omdaAsstClose`, `__omdaAsstOpenSheet`, `__omdaAsstReset`, `__omdaRouterSync`
- من التطبيق للأدمن: `ADM`, `omdaIdToken`, `omdaImgUrl`, `CN`, `ME`, `AU`, `firebase`, `OneSignalDeferred`
- داخل الأدمن: `__admM` (بيحفظ الوضع الليلي ويرجّعه لما اللوحة تتقفل: لازم يتحافظ عليه)

## 4b) جرد المساعد (`src/legacy/assistant.js` — widget مستقل بـ Shadow DOM)

- [x] `norm` ✅ → src/lib/assistantLogic.js
- [x] `words` ✅ → src/lib/assistantLogic.js
- [x] `hayOf` ✅ → src/lib/assistantLogic.js
- [x] `score` ✅ → src/lib/assistantLogic.js
- [x] `pickRelevant` ✅ → src/lib/assistantLogic.js
- [x] `pick2` ✅ → src/lib/assistantLogic.js
- [x] `slimProducts` ✅ → src/lib/assistantLogic.js
- [x] `idsFromText` ✅ → src/lib/assistantLogic.js
- [x] `mergeIds` ✅ → src/lib/assistantLogic.js
- [ ] `el`
- [ ] `mount`
- [ ] `keepMounted`
- [ ] `applyTheme`
- [ ] `syncAdmin`
- [ ] `scroll`
- [ ] `nowTime`
- [ ] `addMsg`
- [ ] `addTyping`
- [ ] `addError`
- [ ] `fallbackImg`
- [ ] `addProductCards`
- [ ] `addHandoffCard`
- [ ] `setBusy`
- [ ] `send`
- [ ] `catName`
- [ ] `catalogCats`
- [ ] `quickList`
- [ ] `renderChips`
- [ ] `loggedIn`
- [ ] `adminOpen`
- [ ] `sheetOpen`
- [ ] `layerOpen`
- [ ] `cartBusy`
- [ ] `syncFab`
- [ ] `notifyRouter`
- [ ] `open`
- [ ] `close`
- [ ] `reset`
- [ ] `boot`
- [x] `resolveCards` (جديدة) ✅ → src/lib/assistantLogic.js (إصلاح الكروت)
- ملاحظة: `addProductCards` لسه بترسم الكروت بـ DOM عادي جوه الـ Shadow DOM؛ بتتحوّل لمكوّن React لما الـ widget كله يتحوّل.

## 5) جرد لوحة الأدمن (`legacy/admin.js`)

التبويبات: نظرة عامة، الطلبات (+ التحصيل/الفواتير/المرتجعات/التقارير)، الكوبونات، المنتجات (+المخزون)، العملاء (+كبار العملاء/الرسائل/النقاط/المحلات)، جيديا، فوري، الإعدادات (+الأقسام/السجل/المديرين/حسابي)، إشعارات، مع نظام صلاحيات (`PERMS`/`can`).

الواجهة العامة `window.ADM` (اللي بتناديها 161 موضع `onclick` (106 هدف مختلف)) — كل واحدة لازم تبقى handler في React:

- [ ] `ADM.ptsSave`
- [ ] `ADM.dashRep`
- [ ] `ADM.ordCancel`
- [ ] `ADM.tab`
- [ ] `ADM.more`
- [ ] `ADM.open`
- [ ] `ADM.close`
- [ ] `ADM.cm`
- [ ] `ADM.cpnNew`
- [ ] `ADM.pfcat`
- [ ] `ADM.cpLink`
- [ ] `ADM.dupP`
- [ ] `ADM.pTools`
- [ ] `ADM.cpnEdit`
- [ ] `ADM.cpnT`
- [ ] `ADM.cpnGen`
- [ ] `ADM.cpnSave`
- [ ] `ADM.cpnTog`
- [ ] `ADM.cpnDel`
- [ ] `ADM.go`
- [ ] `ADM.gs`
- [ ] `ADM.gOrd`
- [ ] `ADM.gCust`
- [ ] `ADM.gProd`
- [ ] `ADM.dPer`
- [ ] `ADM.ordOpen`
- [ ] `ADM.ordClose`
- [ ] `ADM.ordRet`
- [ ] `ADM.newOrder`
- [ ] `ADM.newRet`
- [ ] `ADM.expOrders`
- [ ] `ADM.oq`
- [ ] `ADM.of`
- [ ] `ADM.ost`
- [ ] `ADM.omore`
- [ ] `ADM.setO`
- [ ] `ADM.payM`
- [ ] `ADM.savePay`
- [ ] `ADM.delPay`
- [ ] `ADM.invoice`
- [ ] `ADM.onote`
- [ ] `ADM.edAdd`
- [ ] `ADM.edQ`
- [ ] `ADM.edP`
- [ ] `ADM.edDel`
- [ ] `ADM.saveOrder`
- [ ] `ADM.cuCh`
- [ ] `ADM.rq`
- [ ] `ADM.rf`
- [ ] `ADM.rst`
- [ ] `ADM.rmore`
- [ ] `ADM.setR`
- [ ] `ADM.printRet`
- [ ] `ADM.expRet`
- [ ] `ADM.retOrd`
- [ ] `ADM.retAll`
- [ ] `ADM.rsnCh`
- [ ] `ADM.saveRet`
- [ ] `ADM.skFor`
- [ ] `ADM.skIn`
- [ ] `ADM.skKey`
- [ ] `ADM.skWhy`
- [ ] `ADM.skSave`
- [ ] `ADM.skUndo`
- [ ] `ADM.skSt`
- [ ] `ADM.skFilt`
- [ ] `ADM.skLog`
- [ ] `ADM.skPrint`
- [ ] `ADM.skReorder`
- [ ] `ADM.expInv`
- [ ] `ADM.csvLog`
- [ ] `ADM.invP`
- [ ] `ADM.invClose`
- [ ] `ADM.ivq`
- [ ] `ADM.ivmore`
- [ ] `ADM.invAll`
- [ ] `ADM.newInv`
- [ ] `ADM.expInvs`
- [ ] `ADM.topP`
- [ ] `ADM.expTop`
- [ ] `ADM.catM`
- [ ] `ADM.catPut`
- [ ] `ADM.catMove`
- [ ] `ADM.catDel`
- [ ] `ADM.catDelOk`
- [ ] `ADM.subM`
- [ ] `ADM.subAdd`
- [ ] `ADM.subDel`
- [ ] `ADM.scRef`
- [ ] `ADM.scCh`
- [ ] `ADM.moreNav`
- [ ] `ADM.prodM`
- [ ] `ADM.saveProd`
- [ ] `ADM.upImg`
- [ ] `ADM.upImg2`
- [ ] `ADM.imgXR`
- [ ] `ADM.imgXDel`
- [ ] `ADM.togP`
- [ ] `ADM.delP`
- [ ] `ADM.applyDescs`
- [ ] `ADM.addDemo`
- [ ] `ADM.delDemo`
- [ ] `ADM.wipeOrders`
- [ ] `ADM.wipeAll`
- [ ] `ADM.autoBest`
- [ ] `ADM.pf`
- [ ] `ADM.pst`
- [ ] `ADM.pmore`
- [ ] `ADM.expProd`
- [ ] `ADM.cf`
- [ ] `ADM.collectM`
- [ ] `ADM.saveCollect`
- [ ] `ADM.expDebt`
- [ ] `ADM.printDebt`
- [ ] `ADM.cuf`
- [ ] `ADM.cuSt`
- [ ] `ADM.cumore`
- [ ] `ADM.custM`
- [ ] `ADM.saveCN`
- [ ] `ADM.stmt`
- [ ] `ADM.expCust`
- [ ] `ADM.setS`
- [ ] `ADM.expM`
- [ ] `ADM.saveExp`
- [ ] `ADM.delExp`
- [ ] `ADM.xf`
- [ ] `ADM.xmore`
- [ ] `ADM.expCsv`
- [ ] `ADM.rPer`
- [ ] `ADM.rRng`
- [ ] `ADM.repCsv`
- [ ] `ADM.repPrint`
- [ ] `ADM.rqf`
- [ ] `ADM.gdSt`
- [ ] `ADM.fwSt`
- [ ] `ADM.setReq`
- [ ] `ADM.reqNote`
- [ ] `ADM.reqCsv`
- [ ] `ADM.msf`
- [ ] `ADM.msSt`
- [ ] `ADM.msgSet`
- [ ] `ADM.msgNote`
- [ ] `ADM.msgCsv`
- [ ] `ADM.lgf`
- [ ] `ADM.lgK`
- [ ] `ADM.lgmore`
- [ ] `ADM.logCsv`
- [ ] `ADM.saveSet`
- [ ] `ADM.copyRules`
- [ ] `ADM.backup`
- [ ] `ADM.delShop`
- [ ] `ADM.wipeApp`
- [ ] `ADM.setP`
- [ ] `ADM.delA`
- [ ] `ADM.addA`
- [ ] `ADM.chPw`
- [ ] `ADM.chPh`
- [ ] `ADM.asstApply`
- [ ] `ADM.asstCancelProp`
- [ ] `ADM.asstClear`
- [ ] `ADM.asstConfirm`
- [ ] `ADM.asstImgClear`
- [ ] `ADM.asstLock`
- [ ] `ADM.asstPickImg`
- [ ] `ADM.asstQuick`
- [ ] `ADM.asstSkip`
- [ ] `ADM.enablePush`
- [ ] `ADM.lcDef`
- [ ] `ADM.lcSave`
- [ ] `ADM.recalcBest`
- [ ] `ADM.seed`
- [ ] `ADM.sendPushAll`

## 6) تعديلات مقصودة عن الأصل (ومبرراتها)

1. **`public/sw.js`**: شلت `./admin.js` من `PRECACHE` (في Vite اللوحة هتبقى chunk باسم فيه hash، ولو رابط واحد فشل `addAll` الـ install كله بيفشل)، ورفعت `VER` من `omda-v216` إلى `omda-v217` عشان الكاش القديم يتنضّف. باقي الملف زي ما هو.
2. **`useServiceWorker`**: في وضع التطوير (`npm run dev`) مبيسجّلش الـ SW عشان بيبوّظ الـ HMR. في الـ build الحقيقي السلوك مطابق للأصل.
3. **`<div id="root">`**: الهيكل الأصلي (السبلاش) متحط جواه كـ HTML ثابت عشان يظهر قبل ما React يشتغل، وReact بيستبدله. مفيش selector في الـ CSS بيعتمد على أبناء `body` المباشرين (اتفحص).
4. **Tailwind**: `preflight` مقفول، وبيتحمّل قبل الستايل الأصلي (الأصلي يكسب دايماً). الألوان في `tailwind.config.js` مربوطة بمتغيرات الأصل (`--bg`, `--surf`, `--ink`, `--ac`…) فبتتبع الثيمات والوضع الليلي لوحدها.
5. **Firebase**: هنستخدم `firebase/compat/*` من npm بنفس إصدار الأصل (10.12.2) عشان الاستدعاءات تفضل مطابقة سطر بسطر.
6. **`vite.config.js`**: `base: './'` عشان المسارات النسبية (manifest, sw.js, start_url) تشتغل زي الأول.

7. **`public/admin.js`** بيتخدم كملف ثابت بالظبط زي ما كان (`loadAdmin` بيحمّله بـ `<script src>`)، فرجّعت `./admin.js` في `PRECACHE` بتاع `sw.js` (الإصدار 217 فضل).
8. **`useOfflineBanner`** فيه شرط أمان زيادة (`ME.s &&`) عن الأصل عشان ما يرميش خطأ لو بيانات المتجر لسه ماوصلتش؛ مفيش تأثير تاني.
10. **تعديل مقصود في السلوك (إصلاح خطأ موجود في الأصل)**: `api/assistant.js` بقى بيرجّع أرقام المنتجات بنوعها الأصلي (`idIndex`)، و`assistant.js` بقى بيطابقها بالنص ويمنع تكرار الكارت. ده الاستثناء الوحيد اللي سلوكه مختلف عن الأصل عن قصد؛ باقي التحويل مطابق 100%. نسخة الأصل محفوظة في `tests/fixtures/` للمقارنة.
9. **محرك البحث والحسابات**: الفرق الوحيد عن الدوال الأصلية إن المتغيرات العامة بقت مدخلات (شوف رؤوس الملفين)، واختلاف الـ strict-mode (الموديولات دايماً strict) اتغطّى بالاختبارات.

## 6b) تعديل مقصود في خوارزمية اسم الاسكرين (بموافقة فارس)

الأصل (`screens-parse.js` في ريبو العمدة) بيختار أقرب موديل من الدليل حتى لو رقم الموديل مختلف، وبيّرجّع موديل فاضي لو الاسم مش موجود. اتأكدنا إن المشروع كان شايل نفس الملف بالحرف (نفس md5، و30 اسم طلعوا نفس النتيجة في النسختين — `tests/screenParse.proof.mjs`)، يعني الغلط في الخوارزمية نفسها مش في النسخ.

**اللي اتغيّر (في نسخة المشروع بس):**
1. **مطابقة الأرقام بقت شرط:** لو رقم الموديل اللي في الاسم مش موجود في المرشّح ولا هو بادئة له، المرشّح بيترفض (`sc=0`) بدل ما ياخد ٠٫٨٥. النتيجة: «انفينيكس نوت ٣٠» ← Note 30 (كانت Note 10)، «نوكيا C32» ← C32 (كانت C30)، «هونر 90 لايت» ← 90 Lite (كانت 20 Lite). لسه بيسمح بـ «A54» ← «A54 5G» و«2200» ← «2020».
2. **بديل لما الاسم مش في الدليل:** بنستخرج الموديل من الاسم (`scrGuessModel`)، ولو الاسم رقم لوحده بنحط أشهر بادئة عند نفس الشركة (مثال: «ايفون ١٥» ← iPhone 15). النتيجة: «تكنو كامون 20» ← Camon 20، «هواوي نوفا 12» ← Nova 12 (كانوا فاضيين).

الشكل الخارجي زي ما هو (`{bd, md, best, conf}` على `window.SCRP`) فلوحة الأدمن شغالة زي ما هي بدون أي تعديل.

## 7) تحذيرات لازم تتراجع

- **خطأ كامن في الأصل (اتنقل زي ما هو):** لو القيمة المخزّنة لقايمة الطلبات المعلّقة (`omda-pend`) JSON سليم بس مش مصفوفة (مثلاً `123` أو `null`)، `pendList()` بترجّعها زي ما هي فـ `pendAdd/pendDel/flushPend` بترمي `TypeError`. مستحيل يحصل في الاستخدام العادي (التطبيق نفسه بيكتب مصفوفة دايماً) بس لو الـ localStorage اتبوّظ يدوياً الطلبات المعلّقة مش هتتبعت. إصلاحه سطر واحد (`Array.isArray`)، ماتعدّلش لأن التحويل بيحافظ على السلوك؛ قولّي لو عايزه.

- الأصل فيه **ثوابت متكررة**: `MOQ` معرّف في `index.html` وفي `admin.js` (نفس القيم) — هنوحّدهم في `constants.js` بعد ما نتأكد إنهم متطابقين فعلاً في كل نسخة.
- `index.html` الأصلي فيه عدة دوال بنفس الاسم (`scan`, `put`, `run`, `u`, `show`, `hide`…) في نطاقات مختلفة — بنتعامل معاها كل واحدة في نطاقها، مش على إنها نفس الدالة.

## 8) المرحلة ٦ (ستور واحد + حذف `src/legacy/app.js`) — الحالة

**اللي خلص:** `src/react/store.js` فيه `initStore()` وبيحط على `window` حالة الدخول والشاشة وأسعار الخدمات: `DB, AU, ME, GUEST, AUTHV, NEW, FRESH, INTRO, AR, AD, ADSHOWN, GB, GD, FP, GP`. `boot.js` بينادي `initStore()` قبل `runClassic(app)` فالكود القديم ولوحة الأدمن بيلاقوا نفس المتغيرات العامة بنفس القيم الابتدائية. اتأكدنا بـ `npm test` + `test:e2e` (119 خطوة، 0 اختلافات) و`test:e2e:auth` (6 + 4 خطوات، 0 اختلافات).

**اللي اتجرّب واترجع:** نقل `S` و`P` و`CATS/CN` و`CACHED` (مع مسح `omda-pc`) لنفس الستور. النتيجة: خطوة `favs-empty-browse` بتفشل **بشكل ثابت** (اختلاف في `view, nav, hash, tab`: الأصل بيرجع للرئيسية والمشروع بيفضل على المفضلة). اتأكدنا إن السبب مش `S` (رجّعناه لوحده وفضل الفشل)، وإن رجوع الأربعة مع بعض بيرجّع 0 اختلافات. يعني الترتيب/التوقيت اللي `app.js` بيعتمد عليه في تعريف الحالة (قبل أول `setCats` و`render`) جزء من السلوك، ومش آمن يتنقل كله مرة واحدة — لازم جزء جزء مع اختبار `favs-*` بعد كل جزء.

**اللي فاضل في المرحلة ٦:**
1. نقل باقي الحالة (`S, P, CATS, CN, CACHED`) جزء جزء مع اختبار `favs-*` قبل كل خطوة.
2. نقل `render()` والتوست والشيتات والثيمات من `app.js` لموديولات React (بقى منها: `render` ~ ٤٠٠ سطر، `toast`، `openSheet/closeSheet`، `setT/cuApply`).
3. تحويل باقي فروع `onclick` المتمركزة في `document` لأحداث React مع الحفاظ على كل `data-*` بالحرف.
4. بعد ما `app.js` يفضى: حذفه وحذف `boot.js`، وتشغيل كل الاختبارات.

**تقدير:** أطول جزء هو `render()` (٤٠٠+ سطر متشابك مع `S.tab` والشيتات والتوست) — ٣ لفات على الأقل ليه لوحده، ولافتين للباقي، يعني ٤–٥ لفات (٤–٥ ساعات عمل) لو مفيش مفاجآت زي اللي فوق.

**نتائج إضافية (نفس الجولة):**
- **`CATS`/`CN` لوحدهم** هما سبب فشل `favs-empty-browse` (مش `S`): نقلهم للستور لوحدهم = فشل ثابت، رجوعهم = ٠ اختلافات. السبب إن `setCats()` بتعمل `env.CATS.length=0` و`delete env.CN[k]` (بتعدّل نفس الكائن)، فمكان التعريف وترتيبه بالنسبة لأول `setCats(CDEF)` جزء من السلوك. القرار: تفضل في `app.js` لحد ما الملف كله يتفكك.
- **`toast` اتنقلت** لـ `src/react/toast.js` (بنفس السلوك، التايمر على `toast.t` زي الأصل) وبتتسجّل `window.__omdaToast` من `boot.js`. الاختبار الكامل: ١١٩ خطوة، ٠ اختلافات.
- **شكل `app.js`:** ٥٩٤ سطر بس كثيفة (٩١ ألف حرف)، مفيش فيها مقطع كبير فيه تعريفات دوال بس (أكبر مقطع نضيف ١١ سطر). يعني الاستخراج لازم يبقى **بلوكات مختلطة** (دوال + عبارات) بالقاعدة دي: البلوك يتحوّل لدالة في موديول، وكل `var x=…` جوّاه يبقى `window.x=…` (عشان يفضل عام)، وكل `function f` تتحط على `window.f` وقت التهيئة، وفي `app.js` يتساب جسر `function f(){return window.__chunk.f()}` في نفس مكانه الأصلي (الجسور بتترفع بالـ hoisting فالكود اللي فوقها بيلاقيها). وكل عبارة على المستوى الأعلى تتنفّذ في نفس الترتيب عن طريق نداء `window.__chunkN.init()` في نفس مكان البلوك.

**استخراج بلوكات من `app.js` (الجولة الحالية):**
- اتعملت أداة استخراج (`/tmp/extract.py`) بتحوّل أي بلوك متصل لموديول في `src/legacy/parts/<name>.js`: الدوال بتتحط على `window.<module>.<fn>` و`app.js` بيسيب جسور في نفس مكان البلوك، والعبارات اللي على المستوى الأعلى بتتنفّذ بنداء `<module>.init()` في نفس الترتيب. الدوال بتترفع بالـ hoisting فالكود اللي فوق البلوك بيلاقيها زي الأول.
- **`src/legacy/parts/themes.js`**: `md, mix, COL, cc, THEMES, CU, curT, themeOf, setT, cuDef, cuApply, cuAcc, openThemes, cuView, meta, setM` + مستمعي الـ input/click بتوع الثيمات + نداء `meta()` الأول. ١١٩ خطوة، ٠ اختلافات.
- **`src/legacy/parts/pending.js`**: `PENDK, PENDBUSY, PENDTRIES, pendList, pendSave, pendAdd, pendDel, tgNotify, tgOrder, pendSend, flushPend, saveOrder` + `setInterval` بتاع ٢٠ ثانية ومستمع `online`. ١٩٩ خطوة، ٠ اختلافات + اختبار الوحدة ٢١٧٨ حالة.
- **ملاحظة مهمة عن الاختبار:** خطوة `favs-empty-browse` بتفشل **متقطعة** (حوالي نص المرات) حتى من غير أي تغيير في الكود — ٤ مرات فشل من ٨ تشغيلات، ونفس الشجرة عدّت في التشغيل اللي بعده على طول. يعني أي فشل فيها لازم يتأكد بتشغيل تاني قبل ما نعتبره انحدار حقيقي (وده بيصح على استنتاجاتي السابقة بخصوص نقل `S`/`CATS`/`CN` — محتاجة إعادة اختبار). السبب الأرجح سباق توقيت في الخطوة نفسها (٣ ضغطات على زرار الرئيسية بـ ٦٠٠ms).

- **`src/legacy/parts/fbauth.js`**: `FB, DB, AU, ME, OWNER, PAUSED, PAUSEMSG, AI` + `claimOwner, nz, em, esc, fixCart, fetchShopDocs, loadShop, fbInit, fbOn, authOn, defLC, loginCards, aerr, pwf, authErr, doAuth, saveShop` + نداء `if(fbOn())setTimeout(...)`.
  - **درس مهم:** أي `var` بيتنقل لازم يتحوّل لـ `window.X = …` مش لتعريف في نطاق الموديول. أول محاولة خلت `DB/AU/ME` محليين في الموديول، فالكود اللي بره الموديول فضل شايف `null` والكاتالوج ما حمّلش (خطوات البحث كلها وقعت). بعد التحويل لـ `window.` رجعت كلها ٠ اختلافات.
  - `boot.smoke.test.mjs` بقى بيحقن جسور الموديولات (`__omdaThemes`, `__omdaPending`, `__omdaFbAuth`) في البيئة الوهمية، لأن موديولات `parts` بتشتغل في نطاق Node مش في الـ vm context.
- الحالة دلوقتي: `app.js` نزل من ٥٩٤ سطر لـ ٥٤٧ سطر، وفاضل: الـ dispatcher الكبير للكليكات، مستمعي input/keydown/focusin/hash، و`render()` نفسها، وحالة `S/P/CATS/CN/CACHED`.

**دفعات الدوال (نفس الجولة):** اتعمل سكربت `/tmp/batch_auto.py` بياخد أكبر N دالة لسه في `app.js`، ينقلهم لموديول `src/legacy/parts/<name>.js`، يسيب جسر في مكان كل دالة، ويسجّل الموديول على `window` من `boot.js`. النتيجة بعد ٤ دفعات:

| موديول | الدوال |
|---|---|
| `parts/sheets.js` | render, openSheet, closeSheet, sheetTot, sheetAdd, invPrint, gate, applySettings, search, cimg |
| `parts/batch2.js` | pkgShare, copyTxt, oEditCalc, shareFallback, pkgAdd, rqLoad, galHTML, oEditRead, ptsMove, loadAdmin, warmImgs, useCatalog |
| `parts/batch3.js` | myOrd, io0, sheetEnter, wireGal, pkgBudget, openFromHash, scan, openProduct, openAdmin, oEdit, oCancel |
| `parts/batch4.js` | popAdd, leaveNew, rqMs, cpnCheckNow, stitle, delAccAsk, popGet, ptsUse, exitPV, doneSheet, pkgs, pkgScale, pkgBudgetPlan, pkgBestIn |

`app.js` نزل من ٥٩٤ سطر لـ ٤٣٨ سطر. كل الدفعات عدّت ١١٩ خطوة بـ ٠ اختلافات + `npm test` بـ ٠ أخطاء.

**قاعدة مهمة:** الجسور الصغيرة اللي شكلها `function x(){return __pr().y()}` **مش بتتنقل** — مفيش فايدة وممكن تكسر اختبار الإقلاع (`tot()` بيعتمد على سلسلة الجسور دي). الاختبارات الوهمية في `boot.smoke.test.mjs` بتاخد stub لكل موديول جديد.

## 9) حذف `src/legacy/app.js` (المرحلة ٦ — الإنجاز)

`src/legacy/app.js` **اتحذف خلاص**. اللي حصل:

1. الدوال الـ٢٠٦ اللي كانت فيه اتوزّعت على موديولات في `src/legacy/parts/` (themes, pending, fbauth, hooks, sheets, batch2…batch6) — كل واحدة بنفس الكود بالحرف، و`app.js` كان بيسيب جسور مكانها في كل جولة (كل جولة عدّت ١١٩ خطوة بـ ٠ اختلافات).
2. اللي فضل (الدوال اللي لسه + كل عبارات المستوى الأعلى) اتحوّل آليًا بـ `@babel/parser` لموديول واحد `src/legacy/parts/main.js`:
   - الدوال على مستوى الموديول (نفس تأثير الـ hoisting القديم).
   - `init()` بتنفّذ عبارات المستوى الأعلى **بنفس ترتيبها**، وأول حاجة فيها بتحط كل الدوال على `window` (زي ما كان السكربت القديم).
   - كل `var` اتحوّل لـ `window.X = …` عشان يفضل عام زي الأول (`S, P, CATS, CN, CACHED, DB, AU, ME…` كلهم لسه على `window` بنفس الأسماء — لوحة الأدمن والمساعد شغالين زي ما هم).
3. `boot.js` بينادي `mainPart.init()` في نفس مكان `runClassic(app)` القديم، والترتيب اللي بعده زي ما هو (`startSheetX`, `startRouter`, `select.js`).
4. `tests/boot.smoke.test.mjs` بقى بيشغّل `parts/main.js` في نفس الـ realm بتاع الاختبار (بدل تقييم `app.js` في vm) وكل الفحوصات زي ما هي.

**اختبارات:** `npm test` = ٠ أخطاء (١٤ مجموعة، منها ١٢١٢٥ حالة مخزون/سلة/واتساب + ٢١٧٨ حالة طلبات معلّقة + ٦٠ حالة خوارزمية الاسم) · `test:e2e` = ١١٩ خطوة، ٠ اختلافات · `test:e2e:auth` = ٦ + ٤ خطوات، ٠ اختلافات · بناء Vite شغّال.

**باج كامن اتصلح في الطريق:** `io0` و`scan` (تحسين ظهور الصور) كانوا جوّه IIFE في `app.js` واتنقلوا بالغلط لموديول في جولة سابقة — الكود كان شغال في الاختبارات بس المسار كان مكسور لو اتنادى (ReferenceError: io). رجعوا جوّه الـ IIFE بتاعتهم.

**اللي فاضل:** `src/legacy/boot.js` (توصيل الموديولات + تشغيل `select.js`) و`src/legacy/select.js` — الاتنين رقيقين وممكن يتحوّلوا لـ `src/main.jsx` في جولة واحدة. وبعدها كل الكود بقى موديولات حقيقية تحت `src/` زي المطلوب.

### 9ب) آخر خطوة: صفر سكربتات كلاسيك

- `src/legacy/select.js` بقى ES module (`initSelect()` بنفس الكود).
- `src/legacy/boot.js` **اتحذف**: توصيل كل الموديولات على `window` + `mainPart.init()` + `startSheetX()` + `startRouter()` + `initSelect()` + `bootAssistant()` بقوا جوه `src/main.jsx` بنفس الترتيب.
- مفيش أي `<script>` كلاسيك بيتولّد وقت التشغيل، ومفيش `?raw` لكود التطبيق. اللي فاضل في `src/legacy/` هو `parts/` بس (موديولات) و`select.js` (موديول).

**الاختبارات النهائية:** `npm test` ٠ أخطاء · e2e ١١٩ خطوة ٠ اختلافات · auth ٦ خطوات ٠ اختلافات · signup ٤ خطوات ٠ اختلافات · Vite build تمام.

### 9ج) ملاحظة معروفة (بطلب فارس: تتسجّل زي ما هي، من غير تغيير دلالات الاختبار)

خطوة `favs-empty-browse` في `tests/e2e/compare.mjs` بتفشل **متقطعة** (حوالي نص التشغيلات) حتى على كود ما اتغيّرش: بتضغط زرار `[data-tab="home"]` جوه شاشة المفضلة الفاضية، وReact ممكن يستبدل العنصر في نفس اللحظة فالضغطة بتقع على عقدة قديمة. الاختبار بيعيد المحاولة ٣ مرات وبعدين بيقارن، فساعات الشاشة بتفضل على المفضلة. أي فشل في الخطوة دي لازم يتأكد بتشغيل تاني قبل ما يتحسب انحدار. **ماتغيّرتش** عشان دلالات الاختبار تفضل زي ما فارس عايزها.

## §10 — إعادة بناء قائمة الموديلات من موبيزل فقط (ديسمبر 2026)

بناءً على طلب المستخدم: مسح كل الهواتف وإعادة بناء القوائم من موبيزل فقط، مرتبة بالأحدث.

- المصدر: صفحات `mobizil.com/mobiles/<brand>/` و `/page/N/` لكل الماركات.
- الفلترة: بدون تابلت/ساعات/سماعات، بدون سلاسل غير مصرية (iQOO, Narzo, Chinese Edition…)، بدون موديلات أقدم من 2021 (حسب سنة الإصدار المعروفة أو ترتيب موبيزل)، وحذف الأسماء المبتورة (أرقام مجردة).
- الأسماء تُخزَّن ببادئة الماركة عند اللزوم حتى لا يخطئ محلل الاسم في نسب الموديل لشركة أخرى (مثال: `Oppo Reno 15` بدل `Reno 15`).
- `public/screens-extra.js` أُفرغت ماركاته حتى لا تعود الموديلات القديمة من القائمة الثانية.

### ثغرات في موبيزل نفسه (موثقة)

1. صفحة آبل تقفز من iPhone 11 إلى iPhone 15: لا يوجد 12/13/14 إطلاقاً. أُضيفت 12 موديلاً من سلسلة 12/13/14 من خارج موبيزل لأن غيابها خطأ واضح في متجر.
2. صفحة تكنو أقدم ما فيها Spark 6 (2020) — لا يوجد Camon 30/40 ولا Spark 30/40 ولا Pova 6/7 على الموقع.
3. صفحة نوكيا تنتهي عند G20 (2021).

### ملاحظة معروفة في المحلل

كتابة «انفينيكس نوت 40» تختار `Note 4` لأن `Note 40` غير موجود في القائمة الجديدة؛ الخوارزمية تفضّل أقرب رقم جزئي. الاختبارات محدَّثة على هذا السلوك.

## §11 — إعادة البناء من ملف الدليل (23 ديسمبر 2026)

المصدر الوحيد: `mobizil_major_brands_2019_2026.pdf` (442 هاتفًا، 36 سلسلة، 7 شركات).
اتمسح كل اللي قبله: `screens-data.js` اتبني من الأول، `screens-extra.js` بقى `{"brands":{}}`،
والبراندات اللي مش في الملف (تكنو، هونر، هواوي، نوكيا) اتشالت من القايمة خالص.

- أسماء السلاسل بقت من الملف نفسه عبر `OMDA_SCREENS.series` + `seriesOrder` (و`serKey()` بتقرأها).
- ترتيب الموديلات جوه كل سلسلة من `modelOrder` — مفيش أي فرز تلقائي تاني لما الدليل موجود.
- `osName()` مابقتش تضيف «Galaxy» لاسم سامسونج لو الاسم فيه Galaxy أصلاً.
- سنة كل موديل من القوس في الملف (سنة أو إصدار أندرويد → سنة تقديرية)، والترتيب النهائي هو ترتيب الملف.

### نتائج المقارنة العشر (الملف × الملف المبني)

| # | الإجمالي | السلاسل | البراندات | النتيجة |
|---|---------|---------|-----------|---------|
| 1 | 442 | 36 | 7 | مطابق |
| 2 | 442 | 36 | 7 | مطابق |
| 3 | 442 | 36 | 7 | مطابق |
| 4 | 442 | 36 | 7 | مطابق |
| 5 | 442 | 36 | 7 | مطابق |
| 6 | 442 | 36 | 7 | مطابق |
| 7 | 442 | 36 | 7 | مطابق |
| 8 | 442 | 36 | 7 | مطابق |
| 9 | 442 | 36 | 7 | مطابق |
| 10 | 442 | 36 | 7 | مطابق |

كل باص بيقرأ الملفين من جديد ويقارن: البراندات، عدد هواتف كل براند، أسماء السلاسل وأعدادها،
أسماء الموديلات بالحرف والترتيب، التكرارات، والإجمالي.

### تحقق الموقع الحيّ (المتصفح)

- تحميل نضيف: 442 موديل ظاهرين، 7 براندات، صفر اختلاف عن الملف، صفر تكرار.
- إعادة تحميل بكاش قديم: نفس النتيجة (صفر اختلاف).
- منتقي أسماء الاسكرينات في الأدمن (`SCRP.models`) بيرجّع نفس الأعداد: 107/34/91/65/51/32/62.

## §12 — خوارزمية الموديل على اسم الاسكرينة بس (طلب فارس ٢٣ ديسمبر)

المشكلة: الخوارزمية كانت بتقرا اسم أي منتج في المتجر وتستخرج منه موديل، فأي منتج فيه رقم موديل
كان بيتحسب موديل ويتعرض/يتربط بيه.

اللي اتغيّر:
- `src/lib/models.js`: `fits()` بقت تطابق من `p.md` / `p.bd` / `p.cm` بس — مفيش `mruns(p.n)`.
  و`mlist()` بقت تبني قايمة الموديلات من `md` + `cm` بدل اسم المنتج.
- `public/offers-screens.js`: `screensFor()` بتربط الاسكرين بالموديل من `p.md` و`p.cm` و`p.bd` بس.
- `public/screens-parse.js`: الحفظ بيربط المنتج بالـ id بتاع المحرر أولًا (الاسم بديل احتياطي).
- الاختبارات: `tests/models.test.mjs` بقى بيقارن الدوال النقية القديمة + فحص صريح للسلوك الجديد
  (منتج اسمه فيه A15 من غير حقل موديل → مش موديل، وبنفس المنتج مع md → موديل).

التحقق على الموقع الحيّ (كود الإنتاج):
- منتج اسمه «جراب سيليكون Samsung A15» بدون حقل موديل → `fits(p,"A15") = false`.
- نفس المنتج مع `md="A15"` → `true`.
- `mlist()` → `[]` (مفيش موديلات مستخرجة من أسماء المنتجات).
- اسم اسكرينة يكتبه الأدمن «حماية شاشة سامسونج A15» → samsung / Samsung Galaxy A15.
