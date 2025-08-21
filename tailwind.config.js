/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  safelist: [
    'bg-[linear-gradient(135deg,#0b1220_0%,#0e152b_100%)]',
    'bg-[#0f172a]',
    'bg-[#0b1220]',
    'border-[#26314f]',
    'rounded-[10px]',
    'rounded-[12px]',
    'px-[10px]',
    'mx-[6px]',
    'my-[2px]',
    'text-[13px]',
    'h-[236px]',
    'shadow-[0_1px_0_rgba(255,255,255,0.05),0_8px_24px_rgba(0,0,0,0.35)]',
    'shadow-[0_20px_40px_rgba(0,0,0,0.55),0_0_0_1px_rgba(255,255,255,0.04)]',
    'hover:bg-[#111a32]',
    'data-[highlighted]:bg-[#0284c7]',
    'data-[highlighted]:text-white',
  ],
  theme: { extend: {} },
  plugins: [],
};
