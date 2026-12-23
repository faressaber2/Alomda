/* التوست (كان function toast في src/legacy/app.js) — ES module بنفس السلوك بالحرف:
   بيكتب النص في #toast ويضيف class="show" وبشيله بعد 1600ms، وبيحفظ التايمر على الدالة نفسها
   (toast.t) زي الأصل عشان أي نداء جديد يلغي اللي قبله. */

export function toast(m) {
  const t = document.querySelector("#toast");
  if (!t) return;
  t.textContent = m;
  t.classList.add("show");
  clearTimeout(toast.t);
  toast.t = setTimeout(function () {
    t.classList.remove("show");
  }, 1600);
}
