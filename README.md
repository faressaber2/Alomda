# العمدة ستور — React + Vite + Tailwind

الموقع شغّال بنفس ميزاته الأصلية على الـ stack الجديد، والتحويل لـ React بيتم جزء جزء فوقه.
**الحالة التفصيلية والجرد الكامل لكل دالة وكل ميزة: `MIGRATION.md`.**

## التشغيل

```bash
npm install
npm run dev        # تطوير
npm test           # اختبارات المقارنة ضد الكود الأصلي + اختبار الإقلاع
npm run test:e2e   # اختبار متصفح حقيقي: الأصل جنب النسخة الجديدة، خطوة بخطوة (شوف MIGRATION.md §1b)
npm run build      # بناء للنشر → dist/
npm run preview    # تجربة النسخة المبنية
```

## الهيكل

```
index.html            الـ head الأصلي (21 عنصر) + سكربت الثيم المبكر + الهيكل الأصلي (سبلاش/دوك/شيت/توست) + #react-root
public/               الأيقونات واللوجوهات و manifest و sw.js و OneSignalSDKWorker.js و admin.js (لوحة الأدمن بتتحمّل عند الطلب)
api/                  دوال Vercel السيرفرلس (زي الأصل، ما عدا api/assistant.js: إصلاح كروت المساعد)
src/main.jsx          نقطة الدخول: يشغّل الكود الأصلي ثم يركّب React
src/App.jsx           الأجزاء اللي اتحوّلت لـ React (hooks)
src/legacy/           كود الموقع الأصلي اللي لسه ماتحوّلش (app, sheetx, router, select) + boot.js اللي بيشغّلهم بالترتيب
public/admin.js      لوحة الأدمن (بتفضل زي ما هي بدون تحويل، بتتحمّل عند الطلب)
src/lib/              موديولات اتحوّلت وتختبرت: searchEngine · pricing · packages · promos · assistantLogic · categories · models · orders · localState · pending · shop · constants · logo · images
src/hooks/            السلوكيات العامة (SW، الأوفلاين، منع الزووم والنسخ، صور الأقسام)
src/components/       CsSelect (القايمة المخصصة)
src/react/            شاشات وشيتات ومكوّنات React الحقيقية + المساعد (assistant/) وروت التشغيل داخل #view و #sheet
src/styles/           ستايل الموقع الأصلي حرفياً (01..04) + tailwind.css
tests/                مقارنة آلية (وe2e/: متصفح حقيقي) ضد الأصل (بحث، حسابات، باكدجات، كوبونات ونقاط، المساعد وكروته، الأقسام، موديلات الأجهزة، الطلب والفاتورة، الحالة المحلية، الطلبات الأوفلاين، المخزون والسلة) + smoke test للإقلاع
legacy/index.html     النسخة الأصلية الكاملة للمقارنة سطر بسطر
```

## النشر على Vercel
Framework: **Vite** · Build: `npm run build` · Output: `dist` — ومجلد `api/` بيتنشر لوحده. المتغيرات السرية (أسماؤها في `.env.example`) بتتحط في إعدادات Vercel.
