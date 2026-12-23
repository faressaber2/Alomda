/* زرار ✕ بتاع الشيت (كان src/legacy/sheetx.js) — ES module بيتشغّل مرة واحدة من الـ runtime.
   الشيت بيتقفل من فوق بزرار واضح، بدل ما العميل يدوّر على مكان يخرج منه.
   الكود نفسه بالحرف: مستمع على #sheet بيضيف الزرار أول ما الشيت يفتح، وبيحفظ سنابشوت
   للمحتوى (من غير الزرار) عشان الراوتر يرجّعه لما المستخدم يرجع.
   سايبناه مستمع DOM مش عنصر React لأن الشيت بيتكتب من كذا مكان (React + كود قديم لسه)،
   والزرار لازم يظهر في الحالتين بنفس الشكل. */

export function startSheetX() {
  var sh = document.getElementById("sheet");
  if (!sh) return;
  function h2key() {
    var h = sh.querySelector("h2");
    return h ? String(h.textContent).replace(/\s+/g, " ").trim().slice(0, 28) : "";
  }
  function snap() {
    if (!sh.classList.contains("show")) return;
    try {
      var c = sh.cloneNode(true),
        x = c.querySelector("[data-shx]");
      if (x) x.remove();
      window.__omdaSheetSnap = { k: h2key(), h: c.innerHTML };
    } catch (e) {}
  }
  function add() {
    snap();
    if (!sh.classList.contains("show")) return;
    if (sh.querySelector(".shx")) return;
    var w = document.createElement("div");
    w.className = "shx";
    w.setAttribute("data-shx", "1");
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", "اقفل");
    b.textContent = "✕";
    b.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      try {
        window.closeSheet();
      } catch (err) {}
    });
    w.appendChild(b);
    sh.insertBefore(w, sh.firstChild);
  }
  new MutationObserver(add).observe(sh, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  add();
}
