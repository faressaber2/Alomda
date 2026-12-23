import { useEffect } from "react";
import useDarkImageScan from "./hooks/useDarkImageScan.js";
import useNoZoomNoCopy from "./hooks/useNoZoomNoCopy.js";
import useOfflineBanner from "./hooks/useOfflineBanner.js";
import useServiceWorker from "./hooks/useServiceWorker.js";
import useWarmCategoryImages from "./hooks/useWarmCategoryImages.js";

/* الأجزاء اللي اتحوّلت لـ React (كانت سكربتات منفصلة في الأصل).
   الدوال والمتغيرات العامة اللي لسه في الكود الأصلي (window.P, window.loadProducts …) بتتنادى من هنا
   لحد ما كل جزء يتحوّل ويتشال الاعتماد ده. */
export default function App() {
  const offline = useOfflineBanner({
    // لما النت يرجع: لو تحميل المنتجات كان فاشل نعيده، ولو المستخدم داخل ومعندوش بيانات المتجر نحمّلها
    onOnline: () => {
      const w = window;
      if (w.PFAIL) w.loadProducts();
      if (w.ME && w.ME.s && !w.ME.s.name && w.AU && w.AU.currentUser) w.loadShop(w.ME.uid);
    },
    // زر "حاول تاني"
    onRetry: () => {
      window.PFAIL = true;
      window.loadProducts();
    },
    toast: (m) => window.toast(m),
  });

  // #off عنصر ثابت في index.html (الكود الأصلي بيعتمد عليه): React بيتحكم في ظهوره بس
  useEffect(() => {
    const o = document.getElementById("off");
    if (o) o.hidden = !offline;
  }, [offline]);

  useNoZoomNoCopy();
  useDarkImageScan();
  useWarmCategoryImages(() => window.CATS || []);
  useServiceWorker({
    onControllerChange: () => {
      if (window.warmImgs) window.warmImgs(window.P);
    },
  });

  return null;
}
