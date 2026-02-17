/* eslint-disable @typescript-eslint/no-var-requires */
/**
 * Tailwind Theme 연결
 *
 * 원칙:
 * - hex 값을 tailwind config에 직접 쓰지 않습니다.
 * - theme.css의 CSS 변수(var(--...))에만 연결합니다.
 */

const { buildTailwindColors, buildTailwindTypography } = require("./theme.js");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./**/*.{html,js,jsx,ts,tsx,md,mdx}"],
  theme: {
    extend: {
      colors: {
        ...buildTailwindColors(),
      },
      ...buildTailwindTypography(),
    },
  },
  plugins: [],
};

