import { useEffect } from "react";

/* ---- منع الزووم والنسخ ---- (منقول من index.html الأصلي سطر بسطر) */
export default function useNoZoomNoCopy() {
  useEffect(() => {
    const D = document;
    const nope = (e) => e.preventDefault();
    function ed(t) {
      if (t && t.nodeType === 3) t = t.parentElement;
      return !!(t && t.closest && t.closest("input,textarea,[contenteditable=true]"));
    }
    const gestures = ["gesturestart", "gesturechange", "gestureend"];
    gestures.forEach((n) => D.addEventListener(n, nope, { passive: false }));

    const onTouchMove = (e) => {
      if ((e.touches && e.touches.length > 1) || (e.scale && e.scale !== 1)) e.preventDefault();
    };
    D.addEventListener("touchmove", onTouchMove, { passive: false });

    const onWheel = (e) => {
      if (e.ctrlKey) e.preventDefault();
    };
    window.addEventListener("wheel", onWheel, { passive: false });

    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && ["+", "-", "=", "_", "0"].indexOf(e.key) > -1) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);

    const blockers = ["copy", "cut", "contextmenu", "dragstart", "selectstart"];
    const onBlock = (e) => {
      if (!ed(e.target)) e.preventDefault();
    };
    blockers.forEach((n) => D.addEventListener(n, onBlock, true));

    return () => {
      gestures.forEach((n) => D.removeEventListener(n, nope, { passive: false }));
      D.removeEventListener("touchmove", onTouchMove, { passive: false });
      window.removeEventListener("wheel", onWheel, { passive: false });
      window.removeEventListener("keydown", onKey);
      blockers.forEach((n) => D.removeEventListener(n, onBlock, true));
    };
  }, []);
}
