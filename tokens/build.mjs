/* Metropolis token build: tokens.json -> dist/{css,scss,js,json}.
   The CSS custom-property names here MUST match css/metropolis.css so the
   distributed tokens are drop-in. Run: node tokens/build.mjs */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const src = JSON.parse(readFileSync(join(here, "tokens.json"), "utf8"));
const dist = join(here, "dist");
mkdirSync(dist, { recursive: true });

const banner = (fmt) =>
  `Metropolis design tokens v${src.$version} — ${fmt}. ` +
  `Generated from tokens/tokens.json by tokens/build.mjs; do not edit by hand. (c) Rohan Pal, MIT.`;

/* ---- json -> system CSS custom-property names ---- */
const motionName = { fast: "--d-fast", normal: "--d-normal", page: "--d-page", "ease-out": "--ease-out", "ease-inout": "--ease-inout" };
const root = [["--accent", src.color.accent]];
for (const [n, v] of Object.entries(src.color.accents)) root.push([`--accent-${n}`, v]);
for (const [k, v] of Object.entries(src.color.dark)) root.push([`--${k}`, v]);
root.push(["--font", src.font.sans], ["--mono", src.font.mono]);
for (const [k, v] of Object.entries(src.type)) root.push([`--t-${k}`, v]);
root.push(["--unit", src.space.unit], ["--sub", src.space.sub], ["--margin", src.space.margin]);
for (const [k, v] of Object.entries(src.motion)) root.push([motionName[k], v]);
root.push(["--radius", src.radius.base]);
const light = [];
for (const [k, v] of Object.entries(src.color.light)) {
  if (k.endsWith("-fallback")) continue;                       // used as a fallback, not its own var
  const fb = src.color.light[`${k}-fallback`];
  if (fb) light.push([`--${k}`, fb]);                          // emit the fallback line first
  light.push([`--${k}`, v]);
}

/* ---- CSS ---- */
const css =
  `/*! ${banner("CSS custom properties")} */\n:root {\n` +
  root.map(([n, v]) => `  ${n}: ${v};`).join("\n") +
  `\n}\n\nhtml[data-theme="light"] {\n` +
  light.map(([n, v]) => `  ${n}: ${v};`).join("\n") +
  `\n}\n`;
writeFileSync(join(dist, "metropolis.tokens.css"), css);

/* ---- SCSS ---- scalar vars + maps. Runtime-only values (var(), color-mix)
   are left out of SCSS, which is compile-time; they live in the CSS/JS/JSON. */
const isRuntime = (v) => /var\(|color-mix\(/.test(String(v));
const scssMap = (obj) => "(\n" +
  Object.entries(obj).filter(([k, v]) => !isRuntime(v) && !k.endsWith("-fallback")).map(([k, v]) => `  "${k}": ${v}`).join(",\n") + "\n)";
const scss =
  `// ${banner("SCSS variables")}\n\n` +
  `$mp-accent: ${src.color.accent};\n` +
  `$mp-font-sans: ${src.font.sans};\n` +
  `$mp-font-mono: ${src.font.mono};\n` +
  `$mp-radius: ${src.radius.base};\n\n` +
  `$mp-accents: ${scssMap(src.color.accents)};\n\n` +
  `$mp-dark: ${scssMap(src.color.dark)};\n\n` +
  `$mp-light: ${scssMap(src.color.light)};\n\n` +
  `$mp-type: ${scssMap(src.type)};\n\n` +
  `$mp-space: ${scssMap(src.space)};\n\n` +
  `$mp-motion: ${scssMap(src.motion)};\n`;
// idiomatic Sass partial: import with `@use "metropolis.tokens"` (no underscore, no extension)
writeFileSync(join(dist, "_metropolis.tokens.scss"), scss);

/* ---- JS (ESM) ---- */
const strip = (o) => { const c = structuredClone(o); for (const k of Object.keys(c)) if (k.startsWith("$")) delete c[k]; return c; };
const js =
  `/* ${banner("JavaScript / ESM")} */\n` +
  `export const tokens = ${JSON.stringify(strip(src), null, 2)};\n` +
  `export const accents = tokens.color.accents;\n` +
  `export default tokens;\n`;
writeFileSync(join(dist, "metropolis.tokens.js"), js);

/* ---- JSON copy ---- */
writeFileSync(join(dist, "metropolis.tokens.json"), JSON.stringify(src, null, 2) + "\n");

/* ============================================================= *
 *  Native token exports (desktop + mobile).
 *  Compile-time values only — runtime CSS (var(), color-mix) is skipped;
 *  the light "accent-ink" uses its -fallback hex.                        *
 * ============================================================= */

/* parse a colour to {r,g,b,a} 0-255 / 0-1, or null if runtime-only */
function parseColor(v) {
  v = String(v).trim();
  if (/var\(|color-mix\(/.test(v)) return null;
  let m = v.match(/^#([0-9a-f]{6})$/i);
  if (m) return { r: parseInt(m[1].slice(0, 2), 16), g: parseInt(m[1].slice(2, 4), 16), b: parseInt(m[1].slice(4, 6), 16), a: 1 };
  m = v.match(/^#([0-9a-f]{3})$/i);
  if (m) return { r: parseInt(m[1][0] + m[1][0], 16), g: parseInt(m[1][1] + m[1][1], 16), b: parseInt(m[1][2] + m[1][2], 16), a: 1 };
  m = v.match(/^rgba?\(([^)]+)\)$/i);
  if (m) { const p = m[1].split(",").map((x) => x.trim()); return { r: +p[0], g: +p[1], b: +p[2], a: p[3] === undefined ? 1 : +p[3] }; }
  return null;
}
const h2 = (n) => Math.round(n).toString(16).padStart(2, "0");
const argb = (c) => `#${h2(c.a * 255)}${h2(c.r)}${h2(c.g)}${h2(c.b)}`.toUpperCase();      // XAML / Compose
const pascal = (s) => s.replace(/(^|[-_])([a-z])/g, (_, __, ch) => ch.toUpperCase());
const num = (v) => { const m = String(v).match(/^(-?\d+(?:\.\d+)?)(px|ms)?$/); return m ? +m[1] : null; };
const clampMax = (v) => { const m = String(v).match(/clamp\([^,]+,[^,]+,\s*([\d.]+)px\)/); return m ? +m[1] : num(v); };
const bezier = (v) => { const m = String(v).match(/cubic-bezier\(([^)]+)\)/); return m ? m[1].split(",").map((x) => +x.trim()) : null; };

/* flat colour list: accent, accents, both themes */
const colors = [["accent", src.color.accent]];
for (const [n, v] of Object.entries(src.color.accents)) colors.push([`accent-${n}`, v]);
for (const [k, v] of Object.entries(src.color.dark)) colors.push([`dark-${k}`, v]);
for (const [k, v] of Object.entries(src.color.light)) {
  if (k.endsWith("-fallback")) continue;
  const c = parseColor(v) ? v : src.color.light[`${k}-fallback`] ?? v;   // runtime -> use fallback hex
  colors.push([`light-${k}`, c]);
}
const okColors = colors.map(([n, v]) => [n, parseColor(v)]).filter(([, c]) => c);

/* ---- WinUI 3 / XAML ResourceDictionary (desktop) ---- */
const xaml =
  `<!-- ${banner("WinUI / XAML ResourceDictionary")} -->\n` +
  `<ResourceDictionary\n    xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n    xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml">\n\n` +
  `    <!-- Colors -->\n` +
  okColors.map(([n, c]) => `    <Color x:Key="Metro${pascal(n)}Color">${argb(c)}</Color>`).join("\n") +
  `\n\n    <!-- Brushes -->\n` +
  okColors.map(([n]) => `    <SolidColorBrush x:Key="Metro${pascal(n)}" Color="{StaticResource Metro${pascal(n)}Color}" />`).join("\n") +
  `\n\n    <!-- Shape: Metro is square -->\n    <CornerRadius x:Key="MetroRadius">${num(src.radius.base)}</CornerRadius>\n` +
  `    <x:Double x:Key="MetroUnit">${num(src.space.unit)}</x:Double>\n` +
  `    <x:Double x:Key="MetroSub">${num(src.space.sub)}</x:Double>\n\n` +
  `    <!-- Type (Segoe UI; sizes are the desktop ceiling, scale per surface) -->\n` +
  `    <FontFamily x:Key="MetroFont">Segoe UI</FontFamily>\n` +
  Object.entries(src.type).map(([k, v]) => `    <x:Double x:Key="MetroType${pascal(k)}">${clampMax(v)}</x:Double>`).join("\n") +
  `\n\n    <!-- Motion (ms) -->\n` +
  Object.entries(src.motion).filter(([, v]) => num(v) != null).map(([k, v]) => `    <x:Double x:Key="MetroMotion${pascal(k)}">${num(v)}</x:Double>`).join("\n") +
  `\n</ResourceDictionary>\n`;
writeFileSync(join(dist, "Metropolis.xaml"), xaml);

/* ---- SwiftUI (iOS) ---- */
const sf = (c) => `Color(.sRGB, red: ${(c.r / 255).toFixed(3)}, green: ${(c.g / 255).toFixed(3)}, blue: ${(c.b / 255).toFixed(3)}, opacity: ${c.a})`;
const swiftName = (n) => n.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
const eo = bezier(src.motion["ease-out"]), ei = bezier(src.motion["ease-inout"]);
const swift =
  `// ${banner("SwiftUI")}\nimport SwiftUI\n\npublic enum Metro {\n` +
  `    // Colors\n` +
  okColors.map(([n, c]) => `    public static let ${swiftName(n)} = ${sf(c)}`).join("\n") +
  `\n\n    // Shape: Metro is square\n    public static let radius: CGFloat = ${num(src.radius.base)}\n` +
  `    public static let unit: CGFloat = ${num(src.space.unit)}\n    public static let sub: CGFloat = ${num(src.space.sub)}\n\n` +
  `    // Type (points; scale with Dynamic Type)\n    public static let font = "Segoe UI"\n` +
  Object.entries(src.type).map(([k, v]) => `    public static let type${pascal(k)}: CGFloat = ${clampMax(v)}`).join("\n") +
  `\n\n    // Motion (seconds)\n` +
  Object.entries(src.motion).filter(([, v]) => num(v) != null).map(([k, v]) => `    public static let motion${pascal(k)}: Double = ${(num(v) / 1000).toFixed(3)}`).join("\n") +
  (eo ? `\n    public static let easeOut = (${eo.join(", ")})` : "") +
  (ei ? `\n    public static let easeInOut = (${ei.join(", ")})` : "") +
  `\n}\n`;
writeFileSync(join(dist, "Metropolis.swift"), swift);

/* ---- Jetpack Compose (Android / Kotlin) ---- */
const kt =
  `// ${banner("Jetpack Compose / Kotlin")}\npackage design.metropolis.tokens\n\n` +
  `import androidx.compose.ui.graphics.Color\nimport androidx.compose.ui.unit.dp\nimport androidx.compose.ui.unit.sp\n\n` +
  `object Metro {\n    // Colors (ARGB)\n` +
  okColors.map(([n, c]) => `    val ${pascal(n)} = Color(0x${argb(c).slice(1)})`).join("\n") +
  `\n\n    // Shape: Metro is square\n    val radius = ${num(src.radius.base)}.dp\n` +
  `    val unit = ${num(src.space.unit)}.dp\n    val sub = ${num(src.space.sub)}.dp\n\n` +
  `    // Type\n    const val font = "Segoe UI"\n` +
  Object.entries(src.type).map(([k, v]) => `    val type${pascal(k)} = ${clampMax(v)}.sp`).join("\n") +
  `\n\n    // Motion (ms)\n` +
  Object.entries(src.motion).filter(([, v]) => num(v) != null).map(([k, v]) => `    const val motion${pascal(k)} = ${num(v)}`).join("\n") +
  `\n}\n`;
writeFileSync(join(dist, "Metropolis.kt"), kt);

console.log("tokens: built dist/metropolis.tokens.{css,scss,js,json} + _metropolis.tokens.scss");
console.log("tokens: built native dist/Metropolis.{xaml,swift,kt}");
