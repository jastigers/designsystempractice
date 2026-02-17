/**
 * Design tokens (from Figma variables).
 *
 * 원칙:
 * - 토큰의 "원본 값"은 여기서 관리합니다.
 * - Tailwind에서는 (컬러 포함) raw 값을 직접 쓰지 않고 CSS 변수(var(--...))로만 참조합니다.
 *
 * 참고:
 * - `tailwind.config.js`는 CommonJS를 기본으로 쓰는 경우가 많아서,
 *   이 파일도 CommonJS(module.exports) 형태로 제공합니다.
 */

function normalizeTokenKey(key) {
  return String(key)
    .trim()
    .toLowerCase()
    .replace(/\//g, "-")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-_]/g, "");
}

function colorCssVarName(figmaVarName) {
  return `--color-${normalizeTokenKey(figmaVarName)}`;
}

function typographyCssVarName(figmaVarName) {
  return `--typography-${normalizeTokenKey(figmaVarName)}`;
}

function toTailwindKey(figmaVarName) {
  return normalizeTokenKey(figmaVarName);
}

function isNumberLike(value) {
  return typeof value === "number" || (typeof value === "string" && value.trim() !== "" && !Number.isNaN(Number(value)));
}

function toPx(value) {
  const n = typeof value === "number" ? value : Number(String(value).trim());
  // Figma 숫자는 보통 px 단위
  return `${n}px`;
}

function parseFigmaFontValue(value) {
  // 예: Font(family: "Roboto", style: Bold, size: 32, weight: 700, lineHeight: Text height/T32 H, letterSpacing: 0)
  const str = String(value);
  if (!str.startsWith("Font(")) return null;

  const re =
    /^Font\(family:\s*"([^"]+)",\s*style:\s*([^,]+),\s*size:\s*([^,]+),\s*weight:\s*([^,]+),\s*lineHeight:\s*([^,]+),\s*letterSpacing:\s*([^)]+)\)$/;
  const m = str.match(re);
  if (!m) return null;

  const [, family, style, size, weight, lineHeight, letterSpacing] = m;
  return {
    family: family.trim(),
    style: style.trim(),
    size: size.trim(),
    weight: weight.trim(),
    lineHeight: lineHeight.trim(),
    letterSpacing: letterSpacing.trim(),
  };
}

function resolveTypographyScalar(value) {
  // 숫자면 px, 문자열 토큰 참조면 var(--typography-...)
  if (isNumberLike(value)) return toPx(value);

  const s = String(value).trim();
  if (s === "") return s;

  // 다른 토큰을 참조하는 경우(예: "Text height/T32 H", "Token/36")
  return `var(${typographyCssVarName(s)})`;
}

/**
 * Figma에서 추출한 토큰들
 * - colors: Color variables (hex)
 * - typography: Typography variables (Font(...) 또는 숫자 토큰)
 */
const tokens = {
  colors: {
    "Black/Black200": "#181717",
    "Black/Black 100": "#2E2E2E",
    "Purple/Purple100": "#270355",
    "Purple/Purple50": "#9747ff",
    "Purple/Purple10": "#f4ecff",
    "Red/Red50": "#ff2222",
    "Green/Green80": "#10864d",
    "Yellow/Yellow50": "#ffd647",
    "Orange/Orange70": "#e16c00",
    "Blue/Blue 100": "#002459",
    "Blue/Blue 90": "#002E73",
    "Blue/Blue 80": "#003D99",
    "Blue/Blue 70": "#004DBF",
    "Blue/Blue 60": "#0052CC",
    "Blue/Blue 50": "#005CE6",
    "Blue/Blue 40": "#0066FF",
    "Blue/Blue 30": "#B0D0FF",
    "Blue/Blue 20": "#D9E8FF",
    "Blue/Blue 10": "#E6F0FF",
  },
  typography: {
    "Body/Body3 14|18": 'Font(family: "Inter", style: Regular, size: 14, weight: 400, lineHeight: 18, letterSpacing: 0)',
    "Text height/T24 H": "40",
    "Head 2": 'Font(family: "Roboto", style: Bold, size: 24, weight: 700, lineHeight: Text height/T24 H, letterSpacing: 0)',
    "Text height/T32 H": "44",
    "Head 1": 'Font(family: "Roboto", style: Bold, size: 32, weight: 700, lineHeight: Text height/T32 H, letterSpacing: 0)',
    "Token/36": "36",
    "Sub1 B": 'Font(family: "Roboto", style: Medium, size: 20, weight: 500, lineHeight: Token/36, letterSpacing: 0)',
    "Text height/T20 H": "36",
    "Sub 1": 'Font(family: "Roboto", style: Regular, size: 20, weight: 400, lineHeight: Text height/T20 H, letterSpacing: 0)',
    "Text height/T16 H": "24",
    "Body 1": 'Font(family: "Roboto", style: Regular, size: 16, weight: 400, lineHeight: Text height/T16 H, letterSpacing: 0)',
    "Token/20": "20",
    "Body 2": 'Font(family: "Roboto", style: Regular, size: 14, weight: 400, lineHeight: Token/20, letterSpacing: 0)',
    "Body 2 B": 'Font(family: "Roboto", style: SemiBold, size: 14, weight: 600, lineHeight: Token/20, letterSpacing: 0)',
    "Body 1 B": 'Font(family: "Roboto", style: SemiBold, size: 16, weight: 600, lineHeight: Text height/T16 H, letterSpacing: 0)',
    "Text height/T12 H": "18",
    "Body 3": 'Font(family: "Roboto", style: Regular, size: 12, weight: 400, lineHeight: Text height/T12 H, letterSpacing: 0)',
    Button: 'Font(family: "Roboto", style: SemiBold, size: 16, weight: 600, lineHeight: Text height/T16 H, letterSpacing: 0)',
  },
};

/**
 * 토큰들을 CSS 변수 선언(:root) 문자열로 변환합니다.
 * - Color: --color-...
 * - Typography: --typography-...
 */
function buildThemeCss({ selector = ":root" } = {}) {
  const lines = [];

  // Colors
  for (const [figmaName, value] of Object.entries(tokens.colors)) {
    lines.push(`  ${colorCssVarName(figmaName)}: ${value};`);
  }

  // Typography scalars + expanded font styles
  for (const [figmaName, raw] of Object.entries(tokens.typography)) {
    const parsed = parseFigmaFontValue(raw);

    if (!parsed) {
      // scalar token
      lines.push(`  ${typographyCssVarName(figmaName)}: ${resolveTypographyScalar(raw)};`);
      continue;
    }

    const base = typographyCssVarName(figmaName); // ex) --typography-head-1
    lines.push(`  ${base}-font-family: ${parsed.family};`);
    lines.push(`  ${base}-font-size: ${toPx(parsed.size)};`);
    lines.push(`  ${base}-font-weight: ${String(parsed.weight).trim()};`);
    lines.push(`  ${base}-line-height: ${resolveTypographyScalar(parsed.lineHeight)};`);
    lines.push(`  ${base}-letter-spacing: ${isNumberLike(parsed.letterSpacing) ? toPx(parsed.letterSpacing) : String(parsed.letterSpacing).trim()};`);
  }

  return `${selector} {\n${lines.join("\n")}\n}\n`;
}

/**
 * Tailwind에서 사용할 colors theme object를 생성합니다.
 * Tailwind 쪽에서는 hex를 쓰지 않고 var(--...)로만 연결합니다.
 */
function buildTailwindColors() {
  const out = {};
  for (const figmaName of Object.keys(tokens.colors)) {
    out[toTailwindKey(figmaName)] = `var(${colorCssVarName(figmaName)})`;
  }
  return out;
}

/**
 * Tailwind에서 typography를 참조할 수 있게 매핑을 생성합니다.
 * - fontFamily: 각 텍스트 스타일별 family 변수 참조
 * - fontSize: [size, { lineHeight, letterSpacing, fontWeight }] 형태로 style 변수 참조
 */
function buildTailwindTypography() {
  const fontFamily = {};
  const fontSize = {};
  const lineHeight = {};
  const letterSpacing = {};

  for (const [figmaName, raw] of Object.entries(tokens.typography)) {
    const parsed = parseFigmaFontValue(raw);
    const key = toTailwindKey(figmaName);
    const base = typographyCssVarName(figmaName);

    if (!parsed) {
      // scalar token은 lineHeight/letterSpacing로도 노출해두면 유용
      if (String(figmaName).toLowerCase().includes("text height") || String(figmaName).toLowerCase().includes("token/")) {
        lineHeight[key] = `var(${typographyCssVarName(figmaName)})`;
      }
      continue;
    }

    fontFamily[key] = [`var(${base}-font-family)`, "sans-serif"];

    fontSize[key] = [
      `var(${base}-font-size)`,
      {
        lineHeight: `var(${base}-line-height)`,
        letterSpacing: `var(${base}-letter-spacing)`,
        fontWeight: `var(${base}-font-weight)`,
      },
    ];

    // 별도로도 노출(선택)
    letterSpacing[key] = `var(${base}-letter-spacing)`;
  }

  return { fontFamily, fontSize, lineHeight, letterSpacing };
}

module.exports = {
  tokens,
  buildThemeCss,
  buildTailwindColors,
  buildTailwindTypography,
  cssVarName: colorCssVarName,
  colorCssVarName,
  typographyCssVarName,
};

