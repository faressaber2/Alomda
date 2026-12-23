import { useCallback, useEffect, useRef, useState } from "react";

/* ---- بانر "مفيش اتصال" ---- (منقول من الـ IIFE الأخير في السكربت الرئيسي)
   البانر ما يظهرش غير لما الاتصال يبقى قاطع فعلاً: بنتأكد بطلب حقيقي قبل ما نعرضه،
   وبنخفيه أول ما أي حاجة تنجح.
   onOnline : بتتنادى لما الاتصال يرجع (في الأصل: لو PFAIL → loadProducts() ، ولو المستخدم من غير اسم → loadShop(uid))
   onRetry  : بتتنادى لما يتضغط زر [data-retry] والنت شغال (في الأصل: PFAIL=true; loadProducts())
   toast    : دالة التوست (للرسالة "مفيش نت دلوقتي") */
export default function useOfflineBanner({ onOnline, onRetry, toast } = {}) {
  const [offline, setOffline] = useState(false);
  const offRef = useRef(false);
  const cb = useRef({ onOnline, onRetry, toast });
  cb.current = { onOnline, onRetry, toast };

  const set = useCallback((v) => {
    offRef.current = v;
    setOffline(v);
  }, []);

  useEffect(() => {
    const hide = () => set(false);
    const show = () => set(true);
    const u = () => {
      if (navigator.onLine !== false) {
        hide();
        return;
      }
      fetch("./manifest.webmanifest?t=" + Date.now(), { cache: "no-store" }).then(hide, show);
    };

    const onOn = () => {
      hide();
      if (cb.current.onOnline) cb.current.onOnline();
    };
    const onVis = () => { if (!document.hidden) u(); };
    const iv = setInterval(() => { if (offRef.current) u(); }, 20000);

    // زر إعادة المحاولة: بنفس تفويض الحدث (delegation) على document زي الأصل
    const onClick = (e) => {
      const b = e.target.closest && e.target.closest("[data-retry]");
      if (!b) return;
      b.disabled = true;
      if (navigator.onLine === false) {
        b.disabled = false;
        if (cb.current.toast) cb.current.toast("مفيش نت دلوقتي");
        return;
      }
      if (cb.current.onRetry) cb.current.onRetry();
    };

    window.addEventListener("online", onOn);
    window.addEventListener("offline", u);
    document.addEventListener("visibilitychange", onVis);
    document.addEventListener("click", onClick);
    u();
    return () => {
      clearInterval(iv);
      window.removeEventListener("online", onOn);
      window.removeEventListener("offline", u);
      document.removeEventListener("visibilitychange", onVis);
      document.removeEventListener("click", onClick);
    };
  }, [set]);

  return offline;
}
