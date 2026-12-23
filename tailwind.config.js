/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  // مهم جداً: الـ preflight (الـ reset بتاع Tailwind) مقفول،
  // لأن ستايل الموقع الأصلي (src/styles/01..04) فيه الـ reset بتاعه، ولو اتفعّل الشكل هيتغيّر.
  corePlugins: { preflight: false },
  theme: {
    extend: {
      // ألوان الموقع الأصلي كمتغيرات CSS: بتتغيّر لوحدها مع الوضع الليلي والثيمات (data-m / data-t)
      colors: {
        bg: 'var(--bg)',
        surf: 'var(--surf)',
        ink: 'var(--ink)',
        mut: 'var(--mut)',
        ln: 'var(--ln)',
        ac: 'var(--ac)',
        acink: 'var(--acink)',
        hot: 'var(--hot)',
        dock: 'var(--dock)',
      },
      fontFamily: {
        // نفس الخطوط الأصلية بالظبط (body و h1 في ستايل الموقع)
        sans: ['"IBM Plex Sans Arabic"', 'Tahoma', 'system-ui', 'sans-serif'],
        display: ['Alexandria', '"IBM Plex Sans Arabic"', 'Tahoma', 'sans-serif'],
        cairo: ['Cairo', '"IBM Plex Sans Arabic"', 'Tahoma', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
