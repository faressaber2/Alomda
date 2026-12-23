import { useEffect } from "react";

/* ---- Service Worker + تحديث تلقائي ---- (منقول من index.html الأصلي)
   onControllerChange: بتتنادى لما الـ SW الجديد يستلم (في الأصل: warmImgs(P) لتسخين صور المنتجات) */
export default function useServiceWorker({ onControllerChange } = {}) {
  useEffect(() => {
    if (!("serviceWorker" in navigator) || !(location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
      return undefined;
    }
    // تعديل لازم لبيئة التطوير فقط: الـ SW بيكاشّي ملفات التطبيق، وده بيبوّظ الـ HMR بتاع Vite.
    // في الـ build الحقيقي (production) السلوك مطابق للأصل 100%.
    if (import.meta.env.DEV) return undefined;

    const sw = navigator.serviceWorker;
    const had = !!sw.controller;
    let going = false;
    let busyTimer = 0;
    let interval = 0;
    let cancelled = false;

    const busy = () => {
      const a = document.activeElement;
      return !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));
    };
    const apply = () => {
      if (going) return;
      if (busy()) {
        busyTimer = setTimeout(apply, 15000);
        return;
      }
      going = true;
      location.reload();
    };

    const onCtrl = () => {
      try { onControllerChange && onControllerChange(); } catch (e) {}
      if (had) apply();
    };
    const onMsg = (e) => {
      if (e.data && e.data.type === "UPDATED") apply();
    };
    sw.addEventListener("controllerchange", onCtrl);
    sw.addEventListener("message", onMsg);

    let check = () => {};
    const onVis = () => { if (!document.hidden) check(); };
    const onOnline = () => check();

    const register = () => {
      sw.register("sw.js", { updateViaCache: "none" })
        .then((reg) => {
          if (cancelled) return;
          check = () => {
            try { reg.update(); } catch (e) {}
            const c = sw.controller;
            if (c) c.postMessage({ type: "CHECK" });
          };
          document.addEventListener("visibilitychange", onVis);
          window.addEventListener("online", onOnline);
          interval = setInterval(check, 300000);
          check();
          /* نخزّن الموقع كله (assets + أيقونات + manifest + ملفات public) بعد أول رسم */
          const pre = () => { const c = sw.controller; if (c) c.postMessage({ type: "PRECACHE_ALL" }); };
          if (sw.controller) setTimeout(pre, 1200);
          else sw.addEventListener("controllerchange", () => setTimeout(pre, 1200), { once: true });
        })
        .catch(() => {});
    };
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });

    return () => {
      cancelled = true;
      clearTimeout(busyTimer);
      clearInterval(interval);
      sw.removeEventListener("controllerchange", onCtrl);
      sw.removeEventListener("message", onMsg);
      window.removeEventListener("load", register);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("online", onOnline);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
