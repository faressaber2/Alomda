import { useEffect } from "react";
import { CIMG } from "../lib/constants.js";

/* ---- صور الأقسام: اكتشاف الصور ذات الخلفية الغامقة ---- (منقول من index.html الأصلي) */
// الكاش على مستوى الموديول (زي المتغير C في الأصل): بيفضل طول عمر الصفحة
const C = {};
let cv = null;
let cx = null;
const N = 24;

function ctx() {
  if (!cv) {
    cv = document.createElement("canvas");
    cx = cv.getContext("2d", { willReadFrequently: true });
  }
  return cx;
}

function dark(u, cb) {
  if (!u) return cb(false);
  if (u in C) return cb(C[u]);
  const i = new Image();
  if (u.slice(0, 5) !== "data:") i.crossOrigin = "anonymous";
  i.onload = function () {
    try {
      const c2 = ctx();
      cv.width = cv.height = N;
      c2.drawImage(i, 0, 0, N, N);
      const d = c2.getImageData(0, 0, N, N).data;
      let s = 0;
      let n = 0;
      for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
          if (x > 3 && x < N - 4 && y > 3 && y < N - 4) continue;
          const k = (y * N + x) * 4;
          s += 0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2];
          n++;
        }
      }
      C[u] = s / n < 90;
    } catch (e) {
      C[u] = false;
    }
    cb(C[u]);
  };
  i.onerror = function () {
    C[u] = false;
    cb(false);
  };
  i.src = u;
}

function scan() {
  const l = document.querySelectorAll(".cimg img:not([data-k])");
  for (let j = 0; j < l.length; j++) {
    ((im) => {
      im.setAttribute("data-k", "0");
      dark(im.getAttribute("src"), (v) => {
        if (v) im.setAttribute("data-k", "1");
      });
    })(l[j]);
  }
}

export default function useDarkImageScan() {
  useEffect(() => {
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    scan();
    try {
      Object.keys(CIMG).forEach((k) => dark(CIMG[k], () => {}));
    } catch (e) {}
    return () => mo.disconnect();
  }, []);
}
