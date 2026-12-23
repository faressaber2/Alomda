import { useEffect } from "react";
import { CIMG, CLU } from "../lib/constants.js";
import { thumbOrEmpty } from "../lib/images.js";

/* ---- تسخين صور الأقسام: تتحمّل في الخلفية بعد أول رسم وتتحفظ على الجهاز ---- (منقول من الأصل)
   getCats: دالة بترجّع قايمة الأقسام الحالية (CATS في الأصل) — [id, الاسم, إيموجي, صورة, big] */
export default function useWarmCategoryImages(getCats) {
  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    let nextTimer = 0;
    try {
      if (!("caches" in window)) return undefined;

      const list = () => {
        const m = {};
        const add = (u) => {
          if (!u || !/^https?:\/\//.test(u)) return;
          m[u] = 1;
          const t = thumbOrEmpty(u);
          if (t) m[t] = 1;
        };
        try { Object.keys(CLU).forEach((k) => add(CLU[k])); } catch (e) {}
        try { Object.keys(CIMG).forEach((k) => add(CIMG[k])); } catch (e) {}
        try { ((getCats && getCats()) || []).forEach((c) => { if (c && c[3]) add(c[3]); }); } catch (e) {}
        try {
          [].slice.call(document.querySelectorAll(".card .art img,.grid img,.cimg img")).forEach((i) => {
            if (i && i.src) add(i.src);
          });
        } catch (e) {}
        return Object.keys(m);
      };

      const warm = () => {
        const urls = list();
        if (!urls.length) return;
        let i = 0;
        const next = () => {
          if (cancelled || i >= urls.length) return;
          const batch = urls.slice(i, i + 3);
          i += 3;
          Promise.all(
            batch.map((u) =>
              caches.match(u).then((hit) => {
                if (hit) return undefined;
                return fetch(u, { cache: "force-cache" }).catch(() => {});
              })
            )
          ).then(
            () => { nextTimer = setTimeout(next, 120); },
            () => { nextTimer = setTimeout(next, 120); }
          );
        };
        next();
      };

      const go = () => {
        timer = setTimeout(() => {
          if (window.requestIdleCallback) window.requestIdleCallback(warm, { timeout: 4000 });
          else warm();
        }, 2500);
      };
      if (document.readyState === "complete") go();
      else window.addEventListener("load", go, { once: true });

      return () => {
        cancelled = true;
        clearTimeout(timer);
        clearTimeout(nextTimer);
        window.removeEventListener("load", go);
      };
    } catch (e) {
      return undefined;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
