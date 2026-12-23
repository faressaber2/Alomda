/* شاشة التحميل الأولى (السبلاش) وهيكل تحميل صفحة المنتج (skProd) — منقولين من index.html الأصلي */
export function Splash() {
  return (
    <div className="splash" role="status" aria-label="بيحمّل">
      <h1>العمدة</h1>
      <i />
    </div>
  );
}

export function ProdSkeleton() {
  return (
    <div className="skpv" role="status" aria-label="بيحمّل المنتج">
      <i className="sk sk-img" />
      <i className="sk sk-h2" />
      <i className="sk sk-p" />
      <i className="sk sk-d" />
      <i className="sk sk-d" style={{ height: 60 }} />
    </div>
  );
}
