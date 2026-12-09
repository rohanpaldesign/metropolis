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

console.log("tokens: built dist/metropolis.tokens.{css,scss,js,json} + _metropolis.tokens.scss");
