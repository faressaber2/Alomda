import { createRoot } from "react-dom/client";
import Assistant from "./Assistant.jsx";

/* تركيب مساعد العمدة: عنصر مستقل في body بـ Shadow DOM (مفيش تعارض مع CSS أو JS التطبيق) — منقول من boot/mount في assistant.js الأصلي */
export function bootAssistant() {
  const opts = {
    endpoint: "/api/assistant",
    getProducts: () =>
      (window.omdaProducts ? window.omdaProducts() : []).map((p) => ({
        id: p.id,
        name: p.n,
        price: p.p,
        oldPrice: p.o,
        category: window.omdaCatName ? window.omdaCatName(p.c) : p.c,
        stock: p.s,
        moq: p.m,
        description: p.d,
        sub: p.sc,
        active: p.active !== false,
      })),
    getStore: () => (window.omdaStoreInfo ? window.omdaStoreInfo() : {}),
    whatsapp: window.WA || "",
    title: "مساعد العمدة",
    subtitle: "اسألني عن أي حاجة في المتجر",
  };
  const host = document.createElement("div");
  host.setAttribute("data-omda-assistant", "");
  document.body.appendChild(host);
  // بعض شاشات التطبيق بتبدّل محتوى body وهي بترسم، فالودجت بيتشال معاها: بنتأكد إنه موجود أول ثواني وبعدها بنوقّف
  const put = () => {
    try {
      if (!host.isConnected && document.body) document.body.appendChild(host);
    } catch (e) {}
  };
  try {
    if (window.MutationObserver && document.body) new MutationObserver(put).observe(document.body, { childList: true });
  } catch (e) {}
  let tries = 0;
  const iv = setInterval(() => {
    tries++;
    put();
    if (tries >= 60) clearInterval(iv);
  }, 800);
  const root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
  createRoot(root).render(<Assistant host={host} opts={opts} />);
}
