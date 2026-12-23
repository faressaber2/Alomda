import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// الترتيب مهم: Tailwind الأول، وبعده ستايل الموقع الأصلي بنفس ترتيبه في index.html القديم
import "./styles/tailwind.css";
import "./styles/01-base.css";
import "./styles/02-app.css";
import "./styles/03-fx.css";
import "./styles/04-misc.css";

import App from "./App.jsx";

// توصيل منطق الموقع الأصلي (كان src/legacy/boot.js) — كله موديولات، مفيش سكربتات كلاسيك
import { LGF, LGG } from "./lib/logo.js";
import { createSearchEngine } from "./lib/searchEngine.js";
import { computeTotals, dg, qfix, cpnLeft } from "./lib/pricing.js";
import { createPackages } from "./lib/packages.js";
import { createPromos, ptsRate } from "./lib/promos.js";
import * as assistantLogic from "./lib/assistantLogic.js";
import * as categories from "./lib/categories.js";
import * as models from "./lib/models.js";
import * as orders from "./lib/orders.js";
import { createLocalState } from "./lib/localState.js";
import { createPending } from "./lib/pending.js";
import * as shop from "./lib/shop.js";
import { react } from "./react/index.js";
import { actions } from "./react/actions.js";
import { fx } from "./react/fx-page.js";
import * as suggest from "./react/suggest.js";
import { createFirebase } from "./lib/firebase.js";
import { createOrdersFlow } from "./lib/orders-flow.js";
import { startRouter } from "./react/router.js";
import { startSheetX } from "./react/sheet-x.js";
import { initStore } from "./react/store.js";
import { toast } from "./react/toast.js";
import * as themesPart from "./legacy/parts/themes.js";
import * as pendingPart from "./legacy/parts/pending.js";
import * as fbAuthPart from "./legacy/parts/fbauth.js";
import * as hooksPart from "./legacy/parts/hooks.js";
import * as sheetsPart from "./legacy/parts/sheets.js";
import * as mainPart from "./legacy/parts/main.js";
import * as batch6 from "./legacy/parts/batch6.js";
import * as batch5 from "./legacy/parts/batch5.js";
import * as batch4 from "./legacy/parts/batch4.js";
import * as batch3 from "./legacy/parts/batch3.js";
import * as batch2 from "./legacy/parts/batch2.js";
import { bootAssistant } from "./react/assistant/index.jsx";
import { initSelect } from "./legacy/select.js";

let booted = false;

function bootLegacy() {
  if (booted) return;
  booted = true;
  // كانوا متغيرين عامّين (var LGF, LGG) في أول script في الصفحة
  window.LGF = LGF;
  window.LGG = LGG;
  // الموديولات المتحوّلة: app.js بيناديها من هنا (جسور) بدل الكود القديم — كل واحدة مختبرة ضد الأصل في tests/
  // أفعال السلة والمفضلة والتنقل (اتنقلت من app.js): الكود القديم بيناديها من هنا
  window.__omdaActions = actions;
  // حركات الصفحة (اتنقلت من app.js): الـ runtime بينادى fx.afterRender بعد كل رسم
  window.__omdaFx = fx;
  window.__omdaSuggest = suggest;
  window.__omdaToast = toast;
  window.__omdaThemes = { init: themesPart.initThemes, mix: themesPart.mix, curT: themesPart.curT, themeOf: themesPart.themeOf, setT: themesPart.setT, cuDef: themesPart.cuDef, cuApply: themesPart.cuApply, cuAcc: themesPart.cuAcc, meta: themesPart.meta, setM: themesPart.setM, openThemes: themesPart.openThemes, cuView: themesPart.cuView };
  window.__omda = { createFirebase, createOrdersFlow, createSearchEngine, computeTotals, dg, qfix, cpnLeft, createPackages, createPromos, ptsRate, assistant: assistantLogic, categories, models, orders, createLocalState, createPending, shop, react };
  // الترتيب الأصلي: السكربت الرئيسي ← زرار ✕ للشيت ← راوتر زرار الرجوع ← القوايم المخصصة ← المساعد (React)
  // جزء من الحالة العامة بقى في src/react/store.js وبيتحط قبل كود app.js
  initStore();
  window.__omdaPending = { init: pendingPart.init, pendList: pendingPart.pendList, pendSave: pendingPart.pendSave, pendAdd: pendingPart.pendAdd, pendDel: pendingPart.pendDel, pendSend: pendingPart.pendSend, flushPend: pendingPart.flushPend, saveOrder: pendingPart.saveOrder, tgNotify: pendingPart.tgNotify, tgOrder: pendingPart.tgOrder };
  window.__omdaFbAuth = fbAuthPart;
  window.__omdaHooks = { init: hooksPart.init };
  window.__omdaSheets = sheetsPart;
  window.__omdaBatch6 = batch6;
  window.__omdaBatch5 = batch5;
  window.__omdaBatch4 = batch4;
  window.__omdaBatch3 = batch3;
  window.__omdaBatch2 = batch2;
  window.__omdaMain = mainPart;
  mainPart.init();
  // زرار ✕ للشيت (كان sheetx.js) والراوتر (كان router.js) بقوا modules — بنفس الترتيب الأصلي
  startSheetX();
  startRouter();
  initSelect();
  // المساعد (كان assistant.js وبيتشغّل آخر حاجة): دلوقتي مكوّن React بنفس الـ Shadow DOM
  bootAssistant();
}

// 1) منطق الموقع الأصلي يشتغل على الهيكل الثابت في index.html (زي الأول بالظبط)
bootLegacy();
// 2) وReact بيمسك الأجزاء اللي اتحوّلت له (شوف App.jsx)
createRoot(document.getElementById("react-root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
