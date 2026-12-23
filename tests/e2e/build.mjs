/* بناء تجريبي بـ esbuild لاختبارات المتصفح فقط (الإنتاج بيتبني بـ Vite: npm run build).
   بيعمل نفس اللي Vite هيعمله: يجمّع src/main.jsx (JSX + استيراد ?raw للكود الأصلي + ملفات الـ CSS) ويحط ملفات public/ على الجذر.
   Tailwind مستبعد هنا عن قصد (preflight مقفول أصلاً فمفيش تأثير على الشكل). */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const NODE_PATH = process.env.E2E_NODE_PATH || "/opt/npm-tools/node_modules";
const require = createRequire(NODE_PATH + "/");
const esbuild = require("esbuild");
const root = path.resolve(new URL("../..", import.meta.url).pathname);
const out = path.join(root, "dist-e2e");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const rawPlugin = {
  name: "raw",
  setup(b) {
    b.onResolve({ filter: /\?raw$/ }, (a) => ({ path: path.resolve(a.resolveDir, a.path.replace(/\?raw$/, "")), namespace: "raw" }));
    b.onLoad({ filter: /.*/, namespace: "raw" }, (a) => ({ contents: fs.readFileSync(a.path, "utf8"), loader: "text" }));
    b.onResolve({ filter: /tailwind\.css$/ }, () => ({ path: "tailwind-stub", namespace: "stub" }));
    b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({ contents: "", loader: "css" }));
  },
};
await esbuild.build({
  entryPoints: [path.join(root, "src/main.jsx")], bundle: true, outdir: out, entryNames: "main", format: "iife", target: "es2019",
  jsx: "automatic", plugins: [rawPlugin], nodePaths: [NODE_PATH], define: { "import.meta.env.DEV": "false", "process.env.NODE_ENV": '"production"' },
  loader: { ".png": "dataurl", ".svg": "dataurl", ".woff2": "dataurl" }, logLevel: "warning",
});
// public/ على الجذر
const copy = (src, dst) => { for (const e of fs.readdirSync(src, { withFileTypes: true })) { const s = path.join(src, e.name), d = path.join(dst, e.name); if (e.isDirectory()) { fs.mkdirSync(d, { recursive: true }); copy(s, d); } else fs.copyFileSync(s, d); } };
copy(path.join(root, "public"), out);
// index.html: نفس الـ head والهيكل، مع ربط الـ bundle بدل /src/main.jsx
let html = fs.readFileSync(path.join(root, "index.html"), "utf8");
html = html.replace('<script type="module" src="/src/main.jsx"></script>', '<script src="main.js"></script>').replace("</head>", '<link rel="stylesheet" href="main.css">\n</head>');
fs.writeFileSync(path.join(out, "index.html"), html);
console.log("built →", out, fs.readdirSync(out).filter((f) => f.startsWith("main")).map((f) => f + " " + fs.statSync(path.join(out, f)).size).join(", "));
