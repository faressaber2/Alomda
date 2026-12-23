/* بصمة النسخة — طلب صغير جدًا بيتحاسب عليه العميل عشان يعرف لو فيه نشر جديد.
   مفيش أي بيانات مستخدم هنا، ومفيش كاش. */
export default function handler(req, res) {
  const build = process.env.VERCEL_GIT_COMMIT_SHA || process.env.VERCEL_DEPLOYMENT_ID || "dev";
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.status(200).send(JSON.stringify({ build: String(build).slice(0, 40) }));
}
