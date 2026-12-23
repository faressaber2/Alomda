import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// ملاحظة: مجلد api/ بيتنشر لوحده على Vercel كدوال سيرفرلس جنب الـ build (زي الأول بالظبط).
// عشان تجرّب الدوال محلياً استخدم: npx vercel dev
export default defineConfig({
  plugins: [react()],
  // مسارات نسبية: نفس سلوك الموقع القديم (manifest و sw.js و start_url كلها "./")
  base: './',
  build: {
    target: 'es2019',
    sourcemap: false,
  },
});
