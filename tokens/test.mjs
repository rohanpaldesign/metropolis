/* Tests the distributable tokens against their use cases. Run: node tokens/test.mjs */
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, "dist");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log("  ok  " + m); } else { fail++; console.error("FAIL  " + m); } };

/* 0. rebuild from source so the test always reflects tokens.json */
execFileSync("node", [join(here, "build.mjs")], { stdio: "inherit" });

/* 1. source validity */
const src = JSON.parse(readFileSync(join(here, "tokens.json"), "utf8"));
const hex = /^#[0-9a-fA-F]{6}$/;
ok(Object.keys(src.color.accents).length === 10, "source has 10 named accents");
ok(Object.values(src.color.accents).every(v => hex.test(v)), "all accents are valid 6-digit hex");
ok(["color", "font", "type", "space", "motion", "radius"].every(k => k in src), "source has all token groups");

/* 2. json copy equals source */
const genJson = JSON.parse(readFileSync(join(dist, "metropolis.tokens.json"), "utf8"));
ok(JSON.stringify(genJson) === JSON.stringify(src), "dist json matches source");

/* 3. css structure */
const css = readFileSync(join(dist, "metropolis.tokens.css"), "utf8");
ok((css.match(/{/g) || []).length === (css.match(/}/g) || []).length, "css braces balanced");
ok(css.includes(":root {") && css.includes('html[data-theme="light"] {'), "css has :root and light block");
for (const n of ["--accent", "--bg", "--fg", "--t-body", "--unit", "--d-fast", "--ease-out", "--radius", "--accent-brown"])
  ok(css.includes(n + ":"), `css declares ${n}`);

/* 4. consistency: generated tokens must match the live system CSS */
const sysCss = readFileSync(join(here, "..", "css", "metropolis.css"), "utf8");
const block = (s, start) => { const i = s.indexOf(start); return s.slice(i, s.indexOf("}", i)); };
const grab = (b, n) => { const m = b.match(new RegExp(n.replace(/-/g, "\\-") + ":\\s*([^;]+);")); return m ? m[1].trim() : null; };
const sysRoot = block(sysCss, ":root {"), genRoot = block(css, ":root {");
const rootNames = ["--accent", "--bg", "--fg", "--subtle", "--faint", "--chrome", "--line", "--font", "--mono",
  "--t-caption", "--t-body", "--t-sub", "--t-title", "--t-header", "--t-display", "--t-hero",
  "--unit", "--sub", "--margin", "--d-fast", "--d-normal", "--d-page", "--ease-out", "--ease-inout", "--radius"];
const drift = rootNames.filter(n => grab(sysRoot, n) !== grab(genRoot, n))
  .map(n => `${n}: system="${grab(sysRoot, n)}" token="${grab(genRoot, n)}"`);
ok(drift.length === 0, "tokens match css/metropolis.css :root" + (drift.length ? "\n      " + drift.join("\n      ") : ""));
const sysLight = block(sysCss, 'html[data-theme="light"] {'), genLight = block(css, 'html[data-theme="light"] {');
const ldrift = ["--bg", "--fg", "--subtle", "--faint", "--chrome", "--line"].filter(n => grab(sysLight, n) !== grab(genLight, n));
ok(ldrift.length === 0, "tokens match css/metropolis.css light block" + (ldrift.length ? " (" + ldrift.join(", ") + ")" : ""));

/* 5. js import (use case: import tokens into a build) */
const mod = await import(join(dist, "metropolis.tokens.js") + "?t=" + Date.now());
ok(mod.tokens && mod.tokens.color.accent === src.color.accent, "js: tokens.color.accent correct");
ok(mod.accents && Object.keys(mod.accents).length === 10, "js: 10 accents exported");
ok(mod.default === mod.tokens, "js: default export is tokens");

/* 6. scss compiles (use case: @use the tokens in a Sass project) */
try {
  const entry = join(dist, "__usetest.scss");
  writeFileSync(entry, '@use "sass:map";\n@use "metropolis.tokens" as mp;\n' +
    '.x { color: mp.$mp-accent; font-size: map.get(mp.$mp-type, "body"); border-radius: mp.$mp-radius; font-family: mp.$mp-font-sans; }\n');
  const out = execFileSync("npx", ["--yes", "sass", "--no-source-map", entry], { encoding: "utf8" });
  rmSync(entry);
  ok(out.includes("#1ba1e2") && out.includes("clamp(15px"), "scss compiles and resolves token values");
} catch (e) {
  rmSync(join(dist, "__usetest.scss"), { force: true });
  ok(false, "scss compile: " + String(e.stderr || e.message || e).split("\n")[0]);
}

console.log(`\n${fail === 0 ? "PASS" : "FAIL"} — ${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
