/* Metropolis kit builder - generator (shared by Scripter and the dev plugin).
   Pages: Cover, Foundations, Icons, one page per component (rich, many states
   and in-context examples), then Patterns (explained). Idempotent: clears its
   managed pages and its own styles first, so re-running replaces, not stacks.
   Flat, square (radius 0), one accent, light display type. */

const T = MP_DATA.tokens;
const ICONS = MP_DATA.icons;
const ACC = T.color.accent;
const RED = (T.color.accents && T.color.accents.red) || "#e51400";
const INK = "#1a1a1a";
const SUB = "#6b6b6b";
const FAINT = "#9a9a9a";
const LINE = "#e6e6e6";
const SURF = "#ffffff";
const BOARD = "#f5f5f5";
/* dark (settings / device) surfaces */
const DBG = "#000000";
const DINK = "#ffffff";
const DSUB = "#9a9a9a";
const DLINE = "#2a2a2a";
const DFIELD = "#141414";
const DFSTROKE = "#3a3a3a";
const ANIM = []; // {a,b,dur,delay} pairs wired to smart-animate in Present mode
const VARS = {}; // bound Figma colour variables, by token name

/* ---------- colour ---------- */
function hexToRgb(hex) {
  hex = String(hex).replace("#", "");
  if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
  return { r: parseInt(hex.slice(0, 2), 16) / 255, g: parseInt(hex.slice(2, 4), 16) / 255, b: parseInt(hex.slice(4, 6), 16) / 255 };
}
function parseColor(str) {
  str = String(str).trim();
  if (str[0] === "#") return { color: hexToRgb(str), opacity: 1 };
  const m = str.match(/rgba?\(([^)]+)\)/);
  if (m) { const p = m[1].split(",").map((s) => parseFloat(s.trim())); return { color: { r: p[0] / 255, g: p[1] / 255, b: p[2] / 255 }, opacity: p[3] === undefined ? 1 : p[3] }; }
  return { color: hexToRgb("#888888"), opacity: 1 };
}
function solid(str) { const c = parseColor(str); return { type: "SOLID", color: c.color, opacity: c.opacity }; }
function isDark(hex) { const c = hexToRgb(hex); return (c.r * 0.299 + c.g * 0.587 + c.b * 0.114) < 0.5; }

/* ---------- fonts ---------- */
const FONTS = {};
async function loadFonts() {
  const families = ["Segoe UI", "Inter"];
  const want = { light: ["Light"], regular: ["Regular"], medium: ["Medium", "Regular"], semibold: ["Semi Bold", "Semibold", "Bold"] };
  for (const w of Object.keys(want)) {
    let picked = null;
    for (const fam of families) { for (const st of want[w]) { try { await figma.loadFontAsync({ family: fam, style: st }); picked = { family: fam, style: st }; break; } catch (e) {} } if (picked) break; }
    if (!picked) { await figma.loadFontAsync({ family: "Inter", style: "Regular" }); picked = { family: "Inter", style: "Regular" }; }
    FONTS[w] = picked;
  }
}

/* ---------- node helpers ---------- */
function frame(o) {
  o = o || {};
  const f = figma.createFrame();
  f.cornerRadius = 0;
  f.clipsContent = o.clip === true;
  f.fills = o.fill ? [solid(o.fill)] : [];
  if (o.stroke) { f.strokes = [solid(o.stroke)]; f.strokeWeight = o.sw || 1; f.strokeAlign = "INSIDE"; }
  if (o.mode) {
    f.layoutMode = o.mode;
    f.itemSpacing = o.gap == null ? 0 : o.gap;
    const p = o.pad == null ? 0 : o.pad;
    f.paddingTop = f.paddingBottom = Array.isArray(p) ? p[0] : p;
    f.paddingLeft = f.paddingRight = Array.isArray(p) ? p[1] : p;
    f.primaryAxisSizingMode = "AUTO"; f.counterAxisSizingMode = "AUTO";
    if (o.align) f.counterAxisAlignItems = o.align;
    if (o.justify) f.primaryAxisAlignItems = o.justify;
    if (o.wrap) f.layoutWrap = "WRAP";
  }
  if (o.name) f.name = o.name;
  return f;
}
function width(f, w) { if (f.layoutMode === "VERTICAL") f.counterAxisSizingMode = "FIXED"; else if (f.layoutMode === "HORIZONTAL") f.primaryAxisSizingMode = "FIXED"; f.resize(w, Math.max(1, f.height)); return f; }
function box(w, h, o) { const f = frame(Object.assign({ mode: "HORIZONTAL", justify: "CENTER", align: "CENTER" }, o || {})); f.primaryAxisSizingMode = "FIXED"; f.counterAxisSizingMode = "FIXED"; f.resize(w, h); return f; }
function text(chars, o) {
  o = o || {};
  const t = figma.createText();
  t.fontName = FONTS[o.weight || "regular"];
  t.characters = String(chars);
  t.fontSize = o.size || 15;
  t.fills = [solid(o.color || INK)];
  if (o.lh) t.lineHeight = { value: o.lh, unit: "PERCENT" };
  if (o.ls != null) t.letterSpacing = { value: o.ls, unit: "PERCENT" };
  if (o.w) { t.textAutoResize = "HEIGHT"; t.resize(o.w, t.height); }
  if (o.name) t.name = o.name;
  return t;
}
function grow(n) { n.layoutGrow = 1; return n; }
function stretch(n) { n.layoutAlign = "STRETCH"; if (n.layoutMode === "VERTICAL") n.counterAxisSizingMode = "FIXED"; else if (n.layoutMode === "HORIZONTAL") n.counterAxisSizingMode = "FIXED"; return n; }
function page(name) { let p = figma.root.children.find((c) => c.name === name); if (!p) { p = figma.createPage(); p.name = name; } return p; }
function clearPage(pg) { for (const ch of [...pg.children]) ch.remove(); }
function clearStyles() { try { for (const s of figma.getLocalPaintStyles()) if (/^(Accent|Neutral)\//.test(s.name)) s.remove(); } catch (e) {} try { for (const s of figma.getLocalTextStyles()) if (/^Type\//.test(s.name)) s.remove(); } catch (e) {} }

/* ---------- svg ---------- */
function svgRaw(inner, o) { o = o || {}; const size = o.size || 24; const cap = o.cap || "round", join = o.join || "round"; const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="' + (o.fill || "none") + '" stroke="' + (o.stroke || "none") + '" stroke-width="' + (o.sw || 1.6) + '" stroke-linecap="' + cap + '" stroke-linejoin="' + join + '">' + inner + "</svg>"; return figma.createNodeFromSvg(svg); }
function icoByName(n) { return ICONS.find((i) => i.n === n); }
function svgIcon(name, color, size) { const ic = icoByName(name); if (!ic) throw new Error("no icon " + name); return svgRaw(ic.s, { fill: ic.f ? color : "none", stroke: ic.f ? "none" : color, sw: 1.6, size: size || 24 }); }
function tryIcon(name, color, size) { try { return svgIcon(name, color, size); } catch (e) { return null; } }
function chevron(color) { return svgRaw('<path d="M9 6l6 6-6 6"/>', { stroke: color, sw: 1.8, size: 18 }); }
function xMark(color) { return svgRaw('<path d="M6 6l12 12M18 6L6 18"/>', { stroke: color, sw: 1.8, size: 18 }); }
/* colour mixing for interactive button states */
function toHex(n) { n = Math.max(0, Math.min(255, Math.round(n))); return ("0" + n.toString(16)).slice(-2); }
function mix(a, b, t) { const x = hexToRgb(a), y = hexToRgb(b); return "#" + toHex((x.r * (1 - t) + y.r * t) * 255) + toHex((x.g * (1 - t) + y.g * t) * 255) + toHex((x.b * (1 - t) + y.b * t) * 255); }
/* icon glyph composited into a 48 box (line) or inside a 42 ring (circle), both at native 24 scale */
function iconGlyphSvg(ic, color, circle) {
  const fill = ic.f ? color : "none", stroke = ic.f ? "none" : color;
  const ring = circle ? '<circle cx="24" cy="24" r="21" fill="none" stroke="' + color + '" stroke-width="1.6"/>' : "";
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">' + ring +
    '<g transform="translate(12 12)" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ic.s + "</g></svg>";
}

/* ---------- documentation blocks ---------- */
function eyebrow(s) { return text(s, { size: 13, weight: "semibold", color: FAINT, ls: 6 }); }
function card(title, desc, w) {
  const c = frame({ mode: "VERTICAL", gap: 20, pad: 30, fill: SURF, stroke: LINE, sw: 1, name: title });
  if (w) width(c, w);
  const head = frame({ mode: "VERTICAL", gap: 5 });
  head.appendChild(text(title, { size: 19, weight: "semibold" }));
  if (desc) head.appendChild(text(desc, { size: 13.5, color: SUB, lh: 150, w: (w ? w - 60 : 440) }));
  c.appendChild(head);
  return c;
}
function board(name, title, desc) {
  const root = frame({ name: name, mode: "VERTICAL", gap: 36, pad: 64, fill: BOARD });
  const head = frame({ mode: "VERTICAL", gap: 10 });
  head.appendChild(eyebrow("component"));
  head.appendChild(text(title, { size: 56, weight: "light" }));
  if (desc) head.appendChild(text(desc, { size: 15, color: SUB, lh: 150, w: 760 }));
  root.appendChild(head);
  return root;
}
function ex(root, title, desc, fn) { const c = card(title, desc, 1120); try { const content = fn(); if (content) c.appendChild(content); } catch (e) { c.appendChild(text("(demo failed: " + (e && e.message || e) + ")", { size: 12, color: RED })); } root.appendChild(c); }
function demo(node, caption) { const col = frame({ mode: "VERTICAL", gap: 10, align: "MIN" }); col.appendChild(node); if (caption) col.appendChild(text(caption, { size: 12, color: FAINT })); return col; }
function demoRow(items, gap, w) { const r = frame({ mode: "HORIZONTAL", gap: gap == null ? 44 : gap, align: "MIN", wrap: true }); width(r, w || 1060); items.forEach((n) => r.appendChild(n)); return r; }
function bulletList(lines, w) {
  const c = frame({ mode: "VERTICAL", gap: 10 });
  lines.forEach((l) => {
    const r = frame({ mode: "HORIZONTAL", gap: 10, align: "MIN" });
    const m = frame({ mode: "VERTICAL", pad: [7, 0] }); const sq = frame({ fill: ACC }); sq.resize(5, 5); m.appendChild(sq); r.appendChild(m);
    r.appendChild(text(l, { size: 13.5, color: SUB, lh: 150, w: w || 300 }));
    c.appendChild(r);
  });
  return c;
}
function stack(items, gap) { const c = frame({ mode: "VERTICAL", gap: gap == null ? 18 : gap }); items.forEach((n) => c.appendChild(n)); return c; }
function labelCol(label, sub, o) { o = o || {}; const c = frame({ mode: "VERTICAL", gap: 3 }); c.appendChild(text(label, { size: 16, color: o.ink || INK })); if (sub) c.appendChild(text(sub, { size: 13, color: o.sub || SUB, lh: 145, w: o.w || 460 })); return c; }
function optionRow(control, label, sub, o) { o = o || {}; const r = frame({ mode: "HORIZONTAL", gap: 14, align: sub ? "MIN" : "CENTER" }); r.appendChild(control); r.appendChild(labelCol(label, sub, o)); return r; }
function note(s) { return text(s, { size: 12.5, color: FAINT, lh: 150, w: 1040 }); }
function statesTable(colLabels, rowLabels, cellFn, colW) {
  colW = colW || 150;
  const table = frame({ mode: "VERTICAL", gap: 18 });
  const hr = frame({ mode: "HORIZONTAL", gap: 16, align: "CENTER" });
  hr.appendChild(cell(130, text("", { size: 12 })));
  colLabels.forEach((c) => hr.appendChild(cell(colW, text(c, { size: 12, weight: "semibold", color: FAINT, ls: 3 }))));
  table.appendChild(hr);
  rowLabels.forEach((rl) => {
    const r = frame({ mode: "HORIZONTAL", gap: 16, align: "CENTER" });
    r.appendChild(cell(130, text(rl, { size: 13, weight: "semibold", color: SUB })));
    colLabels.forEach((c, ci) => r.appendChild(cell(colW, cellFn(rl, c, ci))));
    table.appendChild(r);
  });
  return table;
}
function makeComponent(name, node) { const c = figma.createComponent(); c.name = name; c.layoutMode = "HORIZONTAL"; c.primaryAxisSizingMode = "AUTO"; c.counterAxisSizingMode = "AUTO"; c.fills = []; c.appendChild(node); return c; }
/* brand mark: a square accent tile with an app-bar style circle ring and a straight lowercase m */
function makeLogo(size, o) {
  o = o || {};
  const bg = o.bg || ACC; const fg = o.fg || "#ffffff";
  const t = box(size, size, { fill: bg }); t.layoutMode = "NONE"; t.clipsContent = true;
  const ringD = Math.round(size * 0.64);
  const ring = frame({}); ring.resize(ringD, ringD); ring.cornerRadius = ringD / 2; ring.fills = []; ring.strokes = [solid(fg)]; ring.strokeWeight = Math.max(2, Math.round(size * 0.028)); ring.strokeAlign = "INSIDE"; ring.x = (size - ringD) / 2; ring.y = (size - ringD) / 2; t.appendChild(ring);
  const m = text("m", { size: Math.round(ringD * 0.62), weight: "light", color: fg });
  t.appendChild(m);
  m.x = Math.round((size - m.width) / 2);
  m.y = Math.round((size - m.height) / 2 - size * 0.055);
  return t;
}
function onDarkTile(node, s) { const d = box(s || 150, s || 150, { fill: "#000000" }); d.layoutMode = "HORIZONTAL"; d.primaryAxisAlignItems = "CENTER"; d.counterAxisAlignItems = "CENTER"; d.appendChild(node); return d; }
function logoTile(size, build, bg) { const t = box(size, size, { fill: bg || ACC }); t.layoutMode = "NONE"; t.clipsContent = true; build(t, size); return t; }
function optGeoM(size) { return logoTile(size, (t) => { t.appendChild(svgRaw('<path d="M5 18.5V7l7 7 7-7v11.5"/>', { stroke: "#ffffff", sw: 2.4, size: size, cap: "square", join: "miter" })); }); }
function optTransit(size) { return logoTile(size, (t) => { t.appendChild(svgRaw('<line x1="5" y1="19" x2="19" y2="5" stroke="#ffffff" stroke-width="2.2"/><circle cx="5" cy="19" r="2.2" fill="#ffffff"/><circle cx="19" cy="5" r="2.2" fill="#ffffff"/><circle cx="12" cy="12" r="3" fill="' + ACC + '" stroke="#ffffff" stroke-width="2"/>', { size: size })); }); }
function optNested(size) { return logoTile(size, (t, s) => { const o1 = frame({ stroke: "#ffffff", sw: 2 }); o1.resize(Math.round(s * 0.56), Math.round(s * 0.56)); o1.x = Math.round(s * 0.22); o1.y = Math.round(s * 0.22); t.appendChild(o1); const o2 = frame({ stroke: "#ffffff", sw: 2 }); o2.resize(Math.round(s * 0.28), Math.round(s * 0.28)); o2.x = Math.round(s * 0.36); o2.y = Math.round(s * 0.36); t.appendChild(o2); }); }
function optOffset(size) { return logoTile(size, (t, s) => { const a = frame({ fill: "rgba(255,255,255,0.4)" }); a.resize(Math.round(s * 0.4), Math.round(s * 0.4)); a.x = Math.round(s * 0.2); a.y = Math.round(s * 0.26); t.appendChild(a); const b = frame({ fill: "#ffffff" }); b.resize(Math.round(s * 0.4), Math.round(s * 0.4)); b.x = Math.round(s * 0.4); b.y = Math.round(s * 0.42); t.appendChild(b); }); }
function optCorner(size) { return logoTile(size, (t, s) => { const notch = frame({ fill: "#000000" }); notch.resize(Math.round(s * 0.42), Math.round(s * 0.42)); notch.x = s - Math.round(s * 0.42); notch.y = 0; t.appendChild(notch); const dot = frame({ fill: "#ffffff" }); dot.resize(Math.round(s * 0.16), Math.round(s * 0.16)); dot.x = Math.round(s * 0.18); dot.y = s - Math.round(s * 0.34); t.appendChild(dot); }); }
/* fusion helpers: ring + m glyph for arbitrary placement */
function ringNode(d, color, sw) { const r = frame({ stroke: color || "#ffffff", sw: sw || 2 }); r.resize(d, d); r.cornerRadius = d / 2; r.fills = []; return r; }
function mGlyph(d, color) { const m = text("m", { size: Math.round(d * 0.62), weight: "light", color: color || "#ffffff" }); return m; }
function placeM(t, m, cx, cy, d) { m.x = Math.round(cx - m.width / 2); m.y = Math.round(cy - m.height / 2 - d * 0.055); t.appendChild(m); }
/* FUSIONS: current circle + offset-square depth */
function fuseRingTiles(size) { return logoTile(size, (t, s) => { const off = frame({ fill: "rgba(255,255,255,0.3)" }); off.resize(Math.round(s * 0.44), Math.round(s * 0.44)); off.x = Math.round(s * 0.13); off.y = Math.round(s * 0.15); t.appendChild(off); const d = Math.round(s * 0.52); const cx = Math.round(s * 0.56), cy = Math.round(s * 0.56); const r = ringNode(d, "#ffffff", 2); r.x = cx - Math.round(d / 2); r.y = cy - Math.round(d / 2); t.appendChild(r); placeM(t, mGlyph(d, "#ffffff"), cx, cy, d); }); }
function fuseTilesInRing(size) { return logoTile(size, (t, s) => { const d = Math.round(s * 0.66); const r = ringNode(d, "#ffffff", 2); r.x = Math.round((s - d) / 2); r.y = Math.round((s - d) / 2); t.appendChild(r); const cx = s / 2, cy = s / 2, sq = Math.round(d * 0.26); const a = frame({ fill: "rgba(255,255,255,0.45)" }); a.resize(sq, sq); a.x = Math.round(cx - sq * 0.85); a.y = Math.round(cy - sq * 0.85); t.appendChild(a); const b = frame({ fill: "#ffffff" }); b.resize(sq, sq); b.x = Math.round(cx - sq * 0.05); b.y = Math.round(cy - sq * 0.05); t.appendChild(b); }); }
function fuseRingBehind(size) { return logoTile(size, (t, s) => { const d = Math.round(s * 0.6); const r = ringNode(d, "rgba(255,255,255,0.5)", 2); r.x = Math.round((s - d) / 2); r.y = Math.round((s - d) / 2); t.appendChild(r); const a = frame({ fill: "rgba(255,255,255,0.4)" }); a.resize(Math.round(s * 0.32), Math.round(s * 0.32)); a.x = Math.round(s * 0.22); a.y = Math.round(s * 0.26); t.appendChild(a); const b = frame({ fill: "#ffffff" }); b.resize(Math.round(s * 0.32), Math.round(s * 0.32)); b.x = Math.round(s * 0.44); b.y = Math.round(s * 0.42); t.appendChild(b); }); }
function fuseMonoM(size) { return logoTile(size, (t, s) => { const off = frame({ fill: "rgba(255,255,255,0.3)" }); off.resize(Math.round(s * 0.42), Math.round(s * 0.42)); off.x = Math.round(s * 0.12); off.y = Math.round(s * 0.12); t.appendChild(off); const d = Math.round(s * 0.52); placeM(t, mGlyph(d, "#ffffff"), Math.round(s * 0.56), Math.round(s * 0.56), d); }); }
function fuseRingOffsetRing(size) { return logoTile(size, (t, s) => { const d = Math.round(s * 0.46); const r1 = ringNode(d, "rgba(255,255,255,0.45)", 2); r1.x = Math.round(s * 0.16); r1.y = Math.round(s * 0.18); t.appendChild(r1); const cx = Math.round(s * 0.58), cy = Math.round(s * 0.58); const r2 = ringNode(d, "#ffffff", 2); r2.x = cx - Math.round(d / 2); r2.y = cy - Math.round(d / 2); t.appendChild(r2); placeM(t, mGlyph(d, "#ffffff"), cx, cy, d); }); }

/* ---------- settings panel (dark) ---------- */
function panel(w) { const p = frame({ mode: "VERTICAL", gap: 0, fill: DBG }); width(p, w || 440); return p; }
function panelRow(p, left, right, divider) {
  const r = frame({ mode: "HORIZONTAL", gap: 14, align: "CENTER", justify: "SPACE_BETWEEN", pad: [16, 20] });
  r.layoutAlign = "STRETCH"; r.counterAxisSizingMode = "AUTO"; r.primaryAxisSizingMode = "FIXED";
  r.appendChild(left); if (right) r.appendChild(right); else r.appendChild(frame({}));
  p.appendChild(r);
  if (divider !== false) { const d = frame({ fill: DLINE }); d.resize(10, 1); d.layoutAlign = "STRETCH"; p.appendChild(d); }
}

/* ---------- widgets ---------- */
function wButton(label, o) {
  o = o || {};
  if (o.variant === "link") return text(label, { size: 16, color: o.disabled ? FAINT : ACC });
  const accent = o.variant === "accent";
  const f = frame({ mode: "HORIZONTAL", gap: 8, pad: [11, 20], align: "CENTER", justify: "CENTER", fill: accent ? (o.disabled ? "#c7c7c7" : ACC) : null, stroke: accent ? null : (o.disabled ? "#cfcfcf" : INK), sw: 2 });
  if (o.icon) { const g = tryIcon(o.icon, accent ? "#fff" : (o.disabled ? FAINT : INK), 18); if (g) f.appendChild(g); }
  f.appendChild(text(label, { size: 16, color: accent ? "#ffffff" : (o.disabled ? FAINT : INK) }));
  if (o.w) { width(f, o.w); f.primaryAxisAlignItems = "CENTER"; }
  return f;
}
function wToggle(on, o) {
  o = o || {}; const st = o.state || (o.disabled ? "disabled" : "default"); const dis = st === "disabled";
  let fill = null, border = null, thumbCol;
  if (on) { fill = dis ? "#c7c7c7" : st === "hover" ? mix(ACC, "#ffffff", 0.15) : st === "pressed" ? mix(ACC, "#000000", 0.18) : ACC; thumbCol = "#ffffff"; }
  else { border = dis ? "#cfcfcf" : st === "hover" ? ACC : (o.dark ? "#777777" : INK); thumbCol = dis ? "#cfcfcf" : (o.dark ? "#aaaaaa" : INK); }
  const w = box(54, 24, { fill: on ? fill : null }); w.layoutMode = "NONE";
  if (!on) { w.strokes = [solid(border)]; w.strokeWeight = 2; }
  const th = frame({ fill: thumbCol }); th.resize(14, 14); th.x = st === "pressed" ? (on ? 32 : 8) : (on ? 36 : 4); th.y = 5; w.appendChild(th);
  return w;
}
function wCheck(on, o) {
  o = o || {}; const st = o.state || (o.disabled ? "disabled" : "default"); const dis = st === "disabled"; const ink = o.dark ? DINK : INK; const filled = on || o.indeterminate;
  let fill = null, border = null;
  if (filled) fill = dis ? "#c7c7c7" : st === "hover" ? mix(ACC, "#ffffff", 0.15) : st === "pressed" ? mix(ACC, "#000000", 0.18) : ACC;
  else border = dis ? "#cfcfcf" : st === "hover" ? ACC : ink;
  const b = box(22, 22, { fill: filled ? fill : null, stroke: filled ? null : border, sw: 2 }); b.layoutMode = "NONE";
  if (o.indeterminate) { const d = frame({ fill: "#ffffff" }); d.resize(10, 2); d.x = 6; d.y = 10; b.appendChild(d); }
  else if (on) { try { const tick = svgRaw('<path d="M5 12.5l4 4L19 7.5"/>', { stroke: "#ffffff", sw: 2.6, size: 15, cap: "square", join: "miter" }); tick.x = 3; tick.y = 3; b.appendChild(tick); } catch (e) {} }
  return b;
}
function wRadio(on, o) {
  o = o || {}; const st = o.state || (o.disabled ? "disabled" : "default"); const dis = st === "disabled"; const ink = o.dark ? DINK : INK;
  const acc = dis ? "#c7c7c7" : st === "hover" ? mix(ACC, "#ffffff", 0.15) : st === "pressed" ? mix(ACC, "#000000", 0.18) : ACC;
  const ringCol = on ? acc : (dis ? "#cfcfcf" : st === "hover" ? ACC : ink);
  const ring = box(22, 22, { stroke: ringCol, sw: 2 }); ring.layoutMode = "NONE"; ring.cornerRadius = 11;
  if (on) { const dot = frame({ fill: acc }); dot.resize(8, 8); dot.cornerRadius = 4; dot.x = 7; dot.y = 7; ring.appendChild(dot); }
  return ring;
}
function wField(o) {
  o = o || {};
  const col = frame({ mode: "VERTICAL", gap: 6 }); width(col, o.w || 300);
  const dis = o.disabled || o.state === "disabled";
  if (o.label !== false) col.appendChild(text(o.label || "label", { size: 13, color: o.dark ? DSUB : SUB }));
  const stroke = o.error ? RED : (o.state === "focus" ? ACC : (dis ? "#cfcfcf" : (o.state === "hover" ? (o.dark ? "#555555" : "#000000") : (o.dark ? DFSTROKE : INK))));
  const f = frame({ mode: "HORIZONTAL", gap: 10, align: o.multiline ? "MIN" : "CENTER", pad: [11, 12], stroke: stroke, sw: 2, fill: o.dark ? DFIELD : (o.state === "hover" ? "#f7f7f7" : null) });
  f.layoutAlign = "STRETCH"; f.counterAxisSizingMode = o.multiline ? "FIXED" : "AUTO"; f.primaryAxisSizingMode = "FIXED";
  if (o.lead) { const g = tryIcon(o.lead, o.dark ? DSUB : "#888888", 18); if (g) f.appendChild(g); }
  const hasVal = o.value != null && o.value !== "";
  const tnode = grow(text(hasVal ? o.value : (o.placeholder || "you@example.com"), { size: 16, color: hasVal ? (dis ? FAINT : (o.dark ? DINK : INK)) : (o.dark ? "#666666" : "#999999") }));
  f.appendChild(tnode);
  if (o.trailNode) f.appendChild(o.trailNode);
  else if (o.trail) { const g = tryIcon(o.trail, o.dark ? DSUB : "#888888", 18); if (g) f.appendChild(g); }
  col.appendChild(f);
  if (o.multiline) { f.resize(Math.max(1, f.width), 92); }
  if (o.helper || o.error) col.appendChild(text(o.error || o.helper, { size: 12, color: o.error ? RED : (o.dark ? DSUB : FAINT) }));
  return col;
}
function wSlider(o) {
  o = o || {}; const st = o.state || (o.disabled ? "disabled" : "default"); const dis = st === "disabled"; const W = o.w || 260; const pct = o.pct == null ? 50 : o.pct;
  const acc = dis ? "#c7c7c7" : st === "pressed" ? mix(ACC, "#000000", 0.18) : ACC;
  const tw = st === "hover" || st === "pressed" ? 16 : 14, thh = st === "hover" || st === "pressed" ? 30 : 28;
  const x = Math.round((W - tw) * pct / 100);
  const hold = box(W, o.minmax ? 46 : 30, {}); hold.layoutMode = "NONE";
  const track = frame({ fill: "#cccccc" }); track.resize(W, 4); track.y = 13;
  const fillt = frame({ fill: acc }); fillt.resize(x + tw / 2, 4); fillt.y = 13;
  hold.appendChild(track); hold.appendChild(fillt);
  if (o.steps) { for (let s = 0; s <= o.steps; s++) { const tk = frame({ fill: "#ffffff" }); tk.resize(2, 8); tk.x = Math.round((W - 2) * s / o.steps); tk.y = 11; hold.appendChild(tk); } }
  const thumb = frame({ fill: acc }); thumb.resize(tw, thh); thumb.x = x; thumb.y = (30 - thh) / 2 + (o.minmax ? 1 : 0); hold.appendChild(thumb);
  if (o.minmax) { const mn = text(o.minmax[0], { size: 12, color: FAINT }); mn.x = 0; mn.y = 32; const mx = text(o.minmax[1], { size: 12, color: FAINT }); mx.x = W - 30; mx.y = 32; hold.appendChild(mn); hold.appendChild(mx); }
  return hold;
}
function wTile(o) {
  o = o || {}; const st = o.state || (o.disabled ? "disabled" : "default"); const base = o.color || ACC;
  const fillc = st === "disabled" ? "#c7c7c7" : st === "pressed" ? mix(base, "#000000", 0.16) : st === "hover" ? mix(base, "#ffffff", 0.08) : base;
  const pad = o.pad == null ? 12 : o.pad; const isz = o.iconSize || 26; const lsz = o.labelSize || 15;
  const t = box(o.w || 112, o.h || 112, { fill: fillc }); t.layoutMode = "VERTICAL"; t.primaryAxisAlignItems = "SPACE_BETWEEN"; t.counterAxisAlignItems = "MIN"; t.paddingLeft = t.paddingRight = t.paddingTop = t.paddingBottom = pad;
  const top = frame({ mode: "HORIZONTAL", gap: 8, justify: "SPACE_BETWEEN", align: "MIN" }); top.layoutAlign = "STRETCH"; top.counterAxisSizingMode = "AUTO"; top.primaryAxisSizingMode = "FIXED";
  if (o.icon) { const g = tryIcon(o.icon, "#ffffff", isz); top.appendChild(g || frame({})); } else top.appendChild(frame({}));
  if (o.badge != null) top.appendChild(text(String(o.badge), { size: 18, color: "#ffffff" }));
  t.appendChild(top);
  if (o.label !== false) { const lab = frame({ mode: "VERTICAL", gap: 2 }); lab.appendChild(text(o.label || "mail", { size: lsz, color: "#ffffff" })); if (o.line2) lab.appendChild(text(o.line2, { size: 12, color: "rgba(255,255,255,0.75)" })); t.appendChild(lab); }
  return t;
}
function wListRow(o) {
  o = o || {}; const st = o.state || "default"; const dis = st === "disabled";
  let ink = o.dark ? DINK : INK; let sub = o.dark ? DSUB : SUB;
  if (dis) { ink = o.dark ? "#555555" : "#bcbcbc"; sub = o.dark ? "#444444" : "#d0d0d0"; }
  const bg = o.dark
    ? (st === "selected" ? "#0f1620" : st === "hover" ? "#141414" : st === "pressed" ? "#1f1f1f" : null)
    : (st === "selected" ? mix(ACC, "#ffffff", 0.88) : st === "hover" ? "#f4f4f4" : st === "pressed" ? "#ececec" : null);
  const r = frame({ mode: "HORIZONTAL", gap: 14, align: "CENTER", pad: [12, 16], fill: bg }); width(r, o.w || 440);
  if (st === "selected") { const bar = frame({ fill: ACC }); bar.resize(3, 10); bar.layoutAlign = "STRETCH"; r.appendChild(bar); }
  if (o.avatar) { const a = box(44, 44, { fill: dis ? "#dddddd" : ACC }); a.appendChild(text(o.avatar, { size: 15, color: "#fff" })); r.appendChild(a); }
  else if (o.icon) { const g = tryIcon(o.icon, ink, 22); if (g) { const b = box(40, 40, {}); b.appendChild(g); r.appendChild(b); } }
  const tx = grow(frame({ mode: "VERTICAL", gap: 2 })); tx.appendChild(text(o.title || "Title", { size: 16, color: ink })); if (o.sub) tx.appendChild(text(o.sub, { size: 13, color: sub })); r.appendChild(tx);
  if (o.trailing) r.appendChild(text(o.trailing, { size: 14, color: sub }));
  if (o.chevron) r.appendChild(chevron(sub));
  return r;
}
function wBadge(o) { o = o || {}; if (o.dot) { const d = frame({ fill: ACC }); d.resize(10, 10); d.cornerRadius = 5; return d; } const wide = String(o.count).length > 1; const b = box(wide ? 34 : 24, 24, { fill: ACC }); b.cornerRadius = 12; if (wide) { b.paddingLeft = b.paddingRight = 7; b.primaryAxisSizingMode = "AUTO"; } b.appendChild(text(String(o.count == null ? 4 : o.count), { size: 13, color: "#fff" })); return b; }
function wProgress(o) { o = o || {}; const W = o.w || 260; const pct = o.pct == null ? 62 : o.pct; const hold = box(W, 6, {}); hold.layoutMode = "NONE"; const t = frame({ fill: "#d8d8d8" }); t.resize(W, 6); const f = frame({ fill: ACC }); f.resize(Math.round(W * pct / 100), 6); hold.appendChild(t); hold.appendChild(f); return hold; }

/* ================= COVER ================= */
function buildCover(pg) {
  const rootH = box(1280, 720, { fill: "#000000" }); rootH.layoutMode = "HORIZONTAL"; rootH.name = "Cover";
  const bar = frame({ fill: ACC }); bar.resize(16, 720); bar.layoutAlign = "STRETCH"; rootH.appendChild(bar);
  const content = grow(frame({ mode: "VERTICAL", gap: 0, pad: 96, justify: "SPACE_BETWEEN" })); content.layoutAlign = "STRETCH"; content.primaryAxisSizingMode = "FIXED";
  const top = frame({ mode: "VERTICAL", gap: 20 });
  top.appendChild(makeLogo(104));
  top.appendChild(eyebrow("design system"));
  top.appendChild(text("metropolis", { size: 148, weight: "light", color: "#ffffff" }));
  top.appendChild(text("inspired by Metro. flat, square, one accent, type that leads.", { size: 22, color: "#cfcfcf" }));
  const bottom = frame({ mode: "HORIZONTAL", gap: 36 });
  ["figma kit", "v1.0.0", "github.com/rohanpaldesign/metropolis"].forEach((s, i) => bottom.appendChild(text(s, { size: 15, color: i === 0 ? ACC : FAINT })));
  content.appendChild(top); content.appendChild(bottom); rootH.appendChild(content);
  pg.appendChild(rootH);
}

/* ================= FOUNDATIONS ================= */
function swatch(name, hex, usage) {
  const col = frame({ mode: "VERTICAL", gap: 10, name: name }); width(col, 150);
  const chip = frame({ fill: hex, stroke: isDark(hex) ? "#2a2a2a" : LINE, sw: 1 }); chip.resize(150, 92); col.appendChild(chip);
  const meta = frame({ mode: "VERTICAL", gap: 2 }); meta.appendChild(text(name, { size: 13.5, weight: "semibold" })); meta.appendChild(text(String(hex).toLowerCase(), { size: 12, color: SUB })); if (usage) meta.appendChild(text(usage, { size: 11.5, color: FAINT })); col.appendChild(meta);
  return col;
}
function buildFoundations(pg) {
  const root = frame({ name: "Foundations", mode: "VERTICAL", gap: 44, pad: 64, fill: BOARD });
  root.appendChild(text("foundations", { size: 56, weight: "light" }));
  const accCard = card("colour / accents", "One accent carries the whole system. These are the ten it ships with; swap --accent to rebrand.", 1120);
  const accRow = frame({ mode: "HORIZONTAL", gap: 20, wrap: true }); width(accRow, 1060);
  Object.entries(T.color.accents).forEach(([n, hex]) => { try { const s = figma.createPaintStyle(); s.name = "Accent/" + n; s.paints = [solid(hex)]; } catch (e) {} accRow.appendChild(swatch(n, hex)); });
  accCard.appendChild(accRow); root.appendChild(accCard);
  const usage = { bg: "page background", fg: "primary text", subtle: "secondary text", faint: "disabled / hints", chrome: "raised surfaces", line: "hairlines / borders" };
  ["dark", "light"].forEach((mode) => {
    const nCard = card("colour / neutrals (" + mode + ")", mode === "dark" ? "The default theme. Near-black ground, bright ink." : "The light theme. Paper ground, dark ink.", 1120);
    const nRow = frame({ mode: "HORIZONTAL", gap: 20, wrap: true }); width(nRow, 1060);
    Object.entries(T.color[mode] || {}).forEach(([k, v]) => { if (k.indexOf("-fallback") >= 0 || String(v).indexOf("var(") >= 0 || String(v).indexOf("color-mix") >= 0) return; try { const s = figma.createPaintStyle(); s.name = "Neutral/" + mode + "/" + k; s.paints = [solid(v)]; } catch (e) {} nRow.appendChild(swatch(k, v, usage[k] || "")); });
    nCard.appendChild(nRow); root.appendChild(nCard);
  });
  const tCard = card("type", "Segoe UI, mostly Light. Size does the shouting, not weight. Each style is saved to the text panel.", 1120);
  const ramp = [["display", 72, "light", "hero moments, one per screen"], ["header", 42, "light", "page titles"], ["title", 32, "light", "section titles"], ["sub", 20, "light", "lead-ins, large labels"], ["body", 16, "regular", "running text"], ["caption", 13, "regular", "metadata, hints"]];
  const tCol = frame({ mode: "VERTICAL", gap: 22 });
  ramp.forEach(([name, size, weight, use]) => { try { const ts = figma.createTextStyle(); ts.name = "Type/" + name; ts.fontName = FONTS[weight]; ts.fontSize = size; } catch (e) {} const r = frame({ mode: "HORIZONTAL", gap: 32, align: "CENTER", justify: "SPACE_BETWEEN" }); width(r, 1060); r.appendChild(text("Metropolis", { size: size, weight: weight })); const spec = frame({ mode: "VERTICAL", gap: 2, align: "MAX" }); spec.appendChild(text(name + " / " + size + "px / " + weight, { size: 13, weight: "semibold", color: SUB })); spec.appendChild(text(use, { size: 12, color: FAINT })); r.appendChild(spec); tCol.appendChild(r); });
  tCard.appendChild(tCol); root.appendChild(tCard);

  // brand mark
  const bCard = card("brand mark", "A square accent tile with the app-bar circle inside and a straight lowercase m. Flat, square, one accent. Use it solid on dark, or reversed (accent on white) where the ground is light.", 1120);
  const onDark = (node) => { const d = box(150, 150, { fill: "#000000" }); d.layoutMode = "HORIZONTAL"; d.primaryAxisAlignItems = "CENTER"; d.counterAxisAlignItems = "CENTER"; d.appendChild(node); return d; };
  const onLight = (node) => { const d = box(150, 150, { fill: "#ffffff", stroke: LINE, sw: 1 }); d.layoutMode = "HORIZONTAL"; d.primaryAxisAlignItems = "CENTER"; d.counterAxisAlignItems = "CENTER"; d.appendChild(node); return d; };
  const bRow = frame({ mode: "HORIZONTAL", gap: 32, align: "CENTER" }); width(bRow, 1060);
  bRow.appendChild(demo(onDark(makeComponent("brand/logo", makeLogo(96))), "primary"));
  bRow.appendChild(demo(makeLogo(64), "64"));
  bRow.appendChild(demo(makeLogo(40), "40"));
  bRow.appendChild(demo(onLight(makeLogo(96, { bg: "#ffffff", fg: ACC })), "reversed"));
  bCard.appendChild(bRow);
  bCard.appendChild(bulletList(["Clear space: keep at least half the mark's height clear on every side.", "Minimum size: 24px; below that, drop the ring and keep the square and m.", "Don't recolour the mark, add effects or outlines, or place it on a busy photo without a solid chip behind it."], 1000));
  root.appendChild(bCard);

  // logo explorations
  const lCard = card("logo explorations", "The current mark plus more modern directions to consider. Tell me which to develop and I'll make it the system mark and update the cover.", 1120);
  const lRow = demoRow([demo(onDarkTile(makeLogo(84)), "current: ring + m"), demo(onDarkTile(optGeoM(84)), "geometric M"), demo(onDarkTile(optTransit(84)), "transit line (metro)"), demo(onDarkTile(optNested(84)), "nested squares"), demo(onDarkTile(optOffset(84)), "offset squares"), demo(onDarkTile(optCorner(84)), "notch + dot")]);
  lCard.appendChild(lRow); root.appendChild(lCard);

  // fusions: circle + offset tiles
  const fCard = card("logo concepts: circle + offset tiles", "Bringing the current ring-and-m together with the offset-square depth. Flat, square, one accent, layered by opacity instead of shadow. Tell me which to develop.", 1120);
  const fRow = demoRow([demo(onDarkTile(fuseRingTiles(84)), "ring + m on a tile"), demo(onDarkTile(fuseMonoM(84)), "m on a tile"), demo(onDarkTile(fuseTilesInRing(84)), "tiles inside the ring"), demo(onDarkTile(fuseRingBehind(84)), "ring behind tiles"), demo(onDarkTile(fuseRingOffsetRing(84)), "offset rings + m")]);
  fCard.appendChild(fRow); root.appendChild(fCard);

  // platforms
  const pCard = card("designing for mobile, web and desktop", "One system, three input models. The look and the tokens never change; what changes is target size, density, and which states you design.", 1120);
  const cols = frame({ mode: "HORIZONTAL", gap: 28, align: "MIN" }); width(cols, 1060);
  const platCol = (title, lines) => { const c = frame({ mode: "VERTICAL", gap: 12 }); width(c, 334); c.appendChild(text(title, { size: 16, weight: "semibold" })); c.appendChild(bulletList(lines, 300)); return c; };
  cols.appendChild(platCol("mobile (touch)", ["Touch first: targets at least 44px, generous spacing.", "No hover. Press gives the feedback: buttons invert, tiles tilt.", "One column, a bottom app bar, the system back button.", "Navigate with pivot and panorama; swipe between sections."]));
  cols.appendChild(platCol("web (pointer + keyboard)", ["Design hover, focus and pressed, not just rest.", "Denser is fine, but keep controls at least 32px.", "Multi-column layouts; reflow to width, never stretch.", "A keyboard focus ring on every control; mind tab order."]));
  cols.appendChild(platCol("desktop (windowed)", ["Pointer, keyboard and window chrome; right-click menus.", "Highest density; tooltips and a status bar carry detail.", "Resizable windows: set min widths and reflow points.", "Respect OS conventions for menus, shortcuts and back."]));
  pCard.appendChild(cols);
  pCard.appendChild(note("Shared across all three: one accent, flat square surfaces, type-led hierarchy, and the same tokens. Scale type and spacing up on a larger canvas rather than stretching the components themselves."));
  const exRow = frame({ mode: "HORIZONTAL", gap: 40, align: "MIN" }); width(exRow, 1060);
  const touch = frame({ mode: "HORIZONTAL", justify: "CENTER", align: "CENTER", pad: [16, 26], fill: ACC }); touch.appendChild(text("save", { size: 16, color: "#fff" }));
  const pointer = frame({ mode: "HORIZONTAL", justify: "CENTER", align: "CENTER", pad: [8, 16], fill: ACC }); pointer.appendChild(text("save", { size: 15, color: "#fff" }));
  exRow.appendChild(demo(touch, "touch target, about 52px tall")); exRow.appendChild(demo(pointer, "pointer, about 34px is fine")); exRow.appendChild(demo(wToggle(true), "hover and focus: web and desktop only"));
  pCard.appendChild(exRow);
  root.appendChild(pCard);

  // theme (variables)
  if (figma.variables && VARS.bg) {
    const thCard = card("theme (variables)", "These swatches are bound to the Metropolis colour collection. Select this group, open the right panel, and switch the collection between Dark and Light to preview both themes. Change the accent variable to rebrand the whole kit.", 1120);
    const thRow = frame({ mode: "HORIZONTAL", gap: 16, align: "MIN" }); width(thRow, 1060);
    thRow.appendChild(boundSwatch("accent", VARS.accent, ACC));
    ["bg", "chrome", "fg", "subtle", "line"].forEach((k) => { if (VARS[k]) thRow.appendChild(boundSwatch(k, VARS[k], T.color.dark[k])); });
    thCard.appendChild(thRow); root.appendChild(thCard);
  }

  // spacing & layout
  const spCard = card("spacing & layout", "A 20px unit with smaller steps below it. Space in multiples so the rhythm holds across screens.", 1120);
  const spStack = frame({ mode: "VERTICAL", gap: 10 });
  [["xs", 4], ["s", 8], ["m", 12], ["unit", 20], ["l", 24], ["xl", 32], ["2xl", 40], ["3xl", 64]].forEach(([n, px]) => { const r = frame({ mode: "HORIZONTAL", gap: 14, align: "CENTER" }); const bar = frame({ fill: ACC }); bar.resize(px, 14); r.appendChild(bar); r.appendChild(text(n + "  /  " + px + "px", { size: 13, color: SUB })); spStack.appendChild(r); });
  spCard.appendChild(spStack);
  spCard.appendChild(note("Page margins: 24px on phones, 48px and up on larger canvases. Gutters are one unit (20px). Reflow columns to width; never stretch a component to fill it."));
  root.appendChild(spCard);

  // accessibility
  const aCard = card("accessibility", "Built in, not bolted on. What every component already follows.", 1120);
  aCard.appendChild(bulletList(["Contrast: body text meets WCAG AA. On light surfaces accent text uses accent-ink, a darkened accent, so it passes on white.", "Never rely on colour alone: pair it with text, an icon or a shape (the error state turns the rule red and shows a message).", "Focus: every control has a visible 2px accent ring, independent of hover, with a sensible tab order.", "Targets: at least 44px on touch, 32px on pointer.", "Motion: honour reduce-motion; live tiles and transitions fall back to a static state.", "Text is real text, never baked into an image; respect the user's text-size setting."], 1000));
  root.appendChild(aCard);

  // motion
  const mCard = card("motion", "Quick, directional, ease-out. Motion orients; it never decorates.", 1120);
  mCard.appendChild(bulletList(["Durations: fast 120ms for taps and toggles, normal 240ms for panels and dialogs, page 360ms for navigation.", "Easing: ease-out for entrances, ease-in-out for moves; no bounce, no overshoot.", "One thing moves at a time: a slide, a flip, or a fade, not all three.", "Direction carries meaning: forward slides left, back slides right, up reveals detail.", "Live tiles update slowly, every four to six seconds, and never beg for attention.", "Reduce-motion: replace movement with an instant change or a short fade."], 1000));
  root.appendChild(mCard);

  // content & voice
  const cCard = card("content & voice", "How the system talks: plain, lowercase, brief.", 1120);
  cCard.appendChild(bulletList(["Labels and navigation are lowercase; body and messages are sentence case.", "A button names the action (save, delete), not 'submit' or 'ok' where a verb fits.", "Be brief: a toast is one line, a tooltip one label, a dialog a title plus a line.", "Say what happened and what to do next; avoid blame and jargon.", "No exclamation marks in system text; keep a calm, even tone.", "Numbers, dates and currency follow the user's locale."], 1000));
  root.appendChild(cCard);

  pg.appendChild(root);
}

/* ================= ICONS ================= */
function iconVariantComp(ic, circle) {
  const name = "type=" + (circle ? "circle" : "line");
  try { const node = figma.createNodeFromSvg(iconGlyphSvg(ic, INK, circle)); const c = figma.createComponentFromNode(node); c.name = name; return c; }
  catch (e) { const c = figma.createComponent(); c.resize(48, 48); c.fills = []; c.name = name; return c; }
}
function buildIcons(pg) {
  const root = frame({ name: "Icons", mode: "VERTICAL", gap: 28, pad: 64, fill: BOARD });
  const head = frame({ mode: "VERTICAL", gap: 8 });
  head.appendChild(text("icons", { size: 56, weight: "light" }));
  head.appendChild(text(ICONS.length + " icons on a 24px grid at 1.6 stroke. Each is a component set named icon/<name> with a type you pick in the right panel: line, or circle for an app-bar button.", { size: 14, color: SUB, lh: 150, w: 820 }));
  root.appendChild(head);

  const cols = 6, cellW = 168, cellH = 118, padL = 28, padT = 44;
  const rows = Math.ceil(ICONS.length / cols);
  const grid = frame({ fill: SURF, stroke: LINE, sw: 1 });
  grid.resize(padL * 2 + cols * cellW, padT + rows * cellH + 20);
  ICONS.forEach((ic, i) => {
    let set;
    try {
      const line = iconVariantComp(ic, false);
      const circle = iconVariantComp(ic, true);
      set = figma.combineAsVariants([line, circle], grid);
      set.name = "icon/" + ic.n;
      set.fills = []; set.strokes = [solid("#efefef")]; set.strokeWeight = 1; set.cornerRadius = 0;
      set.layoutMode = "HORIZONTAL"; set.itemSpacing = 12; set.paddingTop = set.paddingBottom = 14; set.paddingLeft = set.paddingRight = 14;
      set.primaryAxisSizingMode = "AUTO"; set.counterAxisSizingMode = "AUTO";
    } catch (e) { set = figma.createComponent(); set.resize(60, 60); set.name = "icon/" + ic.n; grid.appendChild(set); }
    try { set.x = padL + (i % cols) * cellW; set.y = padT + Math.floor(i / cols) * cellH; } catch (e2) {}
  });
  root.appendChild(grid);
  pg.appendChild(root);
}

/* ================= COMPONENT PAGES ================= */
function btn(label, o) {
  o = o || {}; const st = o.state || "default";
  if (o.variant === "link") { const col = st === "disabled" ? "#b0b0b0" : st === "pressed" ? mix(ACC, "#000000", 0.3) : st === "hover" ? mix(ACC, "#000000", 0.15) : ACC; const t = text(label, { size: 16, color: col }); if (st === "hover") t.textDecoration = "UNDERLINE"; return t; }
  let fill = null, lab = INK, border = INK;
  if (o.variant === "primary") {
    border = null;
    if (st === "disabled") { fill = "#d4d4d4"; lab = "#9a9a9a"; }
    else if (st === "hover") { fill = mix(ACC, "#ffffff", 0.15); lab = "#ffffff"; }
    else if (st === "pressed") { fill = mix(ACC, "#000000", 0.18); lab = "#ffffff"; }
    else { fill = ACC; lab = "#ffffff"; }
  } else {
    if (st === "disabled") { fill = null; lab = "#b0b0b0"; border = "#cfcfcf"; }
    else if (st === "hover") { fill = "#efefef"; lab = INK; border = INK; }
    else if (st === "pressed") { fill = "#1a1a1a"; lab = "#ffffff"; border = null; }
    else { fill = null; lab = INK; border = INK; }
  }
  const f = frame({ mode: "HORIZONTAL", gap: 8, pad: [11, 20], align: "CENTER", fill: fill, stroke: border, sw: 2 });
  if (o.icon) { const g = tryIcon(o.icon, lab, 18); if (g) f.appendChild(g); }
  f.appendChild(text(label, { size: 16, color: lab }));
  return f;
}
function cell(w, node) { const f = frame({ mode: "HORIZONTAL", align: "CENTER" }); width(f, w); f.appendChild(node); return f; }
function focusRing(node) { const w = frame({ mode: "HORIZONTAL", pad: 4, stroke: ACC, sw: 2 }); w.appendChild(node); return w; }
function buildButton(pg) {
  const root = board("Button", "button", "Rectangular, square corners, built from a 2px edge. Secondary (a 2px outline) is the default; primary is a single accent fill, one per view, for the main action; link is for low-priority actions. Priority is carried by colour and weight, never by size or radius.");

  const types = [["primary", "save", null], ["primary", "add", "add"], ["secondary", "cancel", null], ["secondary", "done", "check"], ["link", "learn more", null]];
  const headers = ["primary", "primary + icon", "secondary", "secondary + icon", "link"];
  const states = ["default", "hover", "pressed", "disabled"];
  const colW = (i) => (i === 4 ? 140 : 180);

  ex(root, "types and states", "Every type across every state. Hover and pressed are web and desktop states; see the note below for touch.", () => {
    const table = frame({ mode: "VERTICAL", gap: 20 });
    const hr = frame({ mode: "HORIZONTAL", gap: 16, align: "CENTER" });
    hr.appendChild(cell(100, text("", { size: 12 })));
    headers.forEach((h, i) => hr.appendChild(cell(colW(i), text(h, { size: 12, weight: "semibold", color: FAINT, ls: 3 }))));
    table.appendChild(hr);
    states.forEach((st) => {
      const r = frame({ mode: "HORIZONTAL", gap: 16, align: "CENTER" });
      r.appendChild(cell(100, text(st, { size: 13, weight: "semibold", color: SUB })));
      types.forEach(([v, lbl, ic], i) => r.appendChild(cell(colW(i), btn(lbl, { variant: v, state: st, icon: ic }))));
      table.appendChild(r);
    });
    return table;
  });

  ex(root, "focus (keyboard)", "A 2px accent ring sits 2px off the button edge. Independent of hover, so it reads for keyboard and screen-reader users.", () => demoRow([demo(focusRing(btn("save", { variant: "primary" })), "primary, focused"), demo(focusRing(btn("cancel", { variant: "secondary" })), "secondary, focused")]));

  ex(root, "touch vs web", "", () => note("On a phone there is no hover: a press briefly inverts the button, the fill swapping to the opposite. The hover and pressed columns above are the web and desktop states. Primary stays a single accent fill on every surface."));

  ex(root, "in context: dialog footer", "Secondary and primary paired, primary on the right.", () => { const f = frame({ mode: "HORIZONTAL", gap: 12, justify: "MAX" }); width(f, 460); f.appendChild(btn("cancel", { variant: "secondary" })); f.appendChild(btn("delete", { variant: "primary" })); return f; });

  pg.appendChild(root);
}
function buildToggle(pg) {
  const root = board("Toggle", "toggle", "A hard rectangle that fills with the accent when on. No pill, no rounded track. Use for an instant on/off that takes effect with no save step.");
  ex(root, "states", "Off and on across every state. Hover and pressed are web and desktop; touch has no hover.", () => statesTable(["off", "on"], ["default", "hover", "pressed", "disabled"], (st, c) => wToggle(c === "on", { state: st })));
  ex(root, "focus (keyboard)", "A 2px accent ring, offset from the track.", () => demoRow([demo(focusRing(wToggle(false)), "off, focused"), demo(focusRing(wToggle(true)), "on, focused")]));
  ex(root, "in a settings list", "Label left, control right, on a dark panel with hairline dividers. This is the common home for a toggle.", () => { const p = panel(440); panelRow(p, labelCol("wi-fi", null, { ink: DINK }), wToggle(true, { dark: true })); panelRow(p, labelCol("bluetooth", null, { ink: DINK }), wToggle(false, { dark: true })); panelRow(p, labelCol("airplane mode", null, { ink: DINK }), wToggle(false, { dark: true }), false); return p; });
  ex(root, "with supporting text", "When the effect needs a line of explanation.", () => { const p = panel(440); panelRow(p, labelCol("location", "Let apps use your location while in use.", { ink: DINK, sub: DSUB, w: 280 }), wToggle(true, { dark: true })); panelRow(p, labelCol("background refresh", "Update content when on wi-fi only.", { ink: DINK, sub: DSUB, w: 280 }), wToggle(false, { dark: true }), false); return p; });
  ex(root, "touch vs web", "", () => note("On a phone a toggle is tapped, with no hover: the thumb slides and the track fills on release. Hover and pressed above are the web and desktop states. The shape stays square on every surface."));
  pg.appendChild(root);
}
function buildCheckbox(pg) {
  const root = board("Checkbox", "checkbox", "A square box that fills with the accent and a sharp white tick when checked. The tick has square ends and a mitred corner, in keeping with the flat, square language. Use for multi-select and opt-ins where more than one choice can stand.");
  ex(root, "states", "Unchecked, checked and indeterminate across every state.", () => statesTable(["unchecked", "checked", "indeterminate"], ["default", "hover", "pressed", "disabled"], (st, c) => wCheck(c === "checked", { state: st, indeterminate: c === "indeterminate" })));
  ex(root, "focus (keyboard)", "A 2px accent ring, offset from the box.", () => demoRow([demo(focusRing(wCheck(false)), "unchecked, focused"), demo(focusRing(wCheck(true)), "checked, focused")]));
  ex(root, "with a label", "The tap target covers the label, not just the box.", () => stack([optionRow(wCheck(true), "Email me product updates", null), optionRow(wCheck(false), "Email me security alerts", null)]));
  ex(root, "with supporting text", "A second line clarifies what the option does.", () => stack([optionRow(wCheck(true), "Marketing emails", "News, offers and tips. About two a month.", { w: 480 }), optionRow(wCheck(false), "Partner offers", "Occasional emails from companies we work with.", { w: 480 })]));
  ex(root, "a group", "A parent in the indeterminate state over partly-selected children.", () => stack([optionRow(wCheck(false, { indeterminate: true }), "Select topics", null), stack([optionRow(wCheck(true), "Design", null), optionRow(wCheck(false), "Engineering", null), optionRow(wCheck(true), "Research", null)], 12)], 14));
  pg.appendChild(root);
}
function buildRadio(pg) {
  const root = board("Radio", "radio", "The one round shape in the kit, because a radio must read as single-choice at a glance. Use when exactly one option from a short, visible set must be picked.");
  ex(root, "states", "Unselected and selected across every state.", () => statesTable(["unselected", "selected"], ["default", "hover", "pressed", "disabled"], (st, c) => wRadio(c === "selected", { state: st })));
  ex(root, "focus (keyboard)", "A 2px accent ring around the control.", () => demoRow([demo(focusRing(wRadio(false)), "unselected, focused"), demo(focusRing(wRadio(true)), "selected, focused")]));
  ex(root, "with a label", "", () => stack([optionRow(wRadio(true), "Standard shipping", null), optionRow(wRadio(false), "Express shipping", null)]));
  ex(root, "with supporting text", "Price or detail sits on the second line.", () => stack([optionRow(wRadio(true), "Standard", "3 to 5 business days. Free.", { w: 480 }), optionRow(wRadio(false), "Express", "1 business day. $12.", { w: 480 })]));
  ex(root, "a group in settings", "One choice from a set, on a dark panel. The selected row carries the only filled ring.", () => { const p = panel(440); panelRow(p, optionRow(wRadio(true, { dark: true }), "Light", null, { ink: DINK }), null); panelRow(p, optionRow(wRadio(false, { dark: true }), "Dark", null, { ink: DINK }), null); panelRow(p, optionRow(wRadio(false, { dark: true }), "Match system", null, { ink: DINK }), null, false); return p; });
  pg.appendChild(root);
}
function buildTextField(pg) {
  const root = board("Text field", "text field", "A 2px rule that darkens on hover and turns accent on focus. The label sits above the field, never inside it, so it stays readable once the field has a value.");
  ex(root, "states", "The rule carries the state: ink by default, darker on hover, accent on focus, grey when disabled, red on error.", () => demoRow([demo(wField({ label: false, placeholder: "default", w: 220 }), "default"), demo(wField({ label: false, placeholder: "hover", w: 220, state: "hover" }), "hover"), demo(wField({ label: false, value: "focus", w: 220, state: "focus" }), "focus"), demo(wField({ label: false, value: "disabled", w: 220, disabled: true }), "disabled"), demo(wField({ label: false, value: "error", w: 220, error: " " }), "error")]));
  ex(root, "label and value", "Empty with placeholder, and filled.", () => demoRow([demo(wField({ label: "email", placeholder: "you@example.com" }), "placeholder"), demo(wField({ label: "email", value: "shum@contoso.com" }), "with value")]));
  ex(root, "with icons", "A leading icon sets context; a trailing icon acts (clear, reveal, pick).", () => demoRow([demo(wField({ label: "search", lead: "search", placeholder: "search" }), "leading icon"), demo(wField({ label: "email", value: "shum@contoso.com", trailNode: xMark("#888888") }), "trailing clear"), demo(wField({ label: "when", lead: "calendar", placeholder: "pick a date", trailNode: chevron("#888888") }), "leading + trailing")]));
  ex(root, "helper and error", "Helper sits under the field in faint; an error turns the rule and the message to the red accent.", () => demoRow([demo(wField({ label: "username", value: "shum", helper: "Letters and numbers only." }), "helper text"), demo(wField({ label: "username", value: "sh um", error: "No spaces allowed." }), "error")]));
  ex(root, "focus and disabled", "", () => demoRow([demo(wField({ label: "email", value: "typing", state: "focus" }), "focus"), demo(wField({ label: "email", value: "locked@contoso.com", disabled: true }), "disabled")]));
  ex(root, "multi-line", "For longer input the field grows to a fixed box.", () => demo(wField({ label: "message", placeholder: "write something", multiline: true, w: 420 }), "textarea"));
  ex(root, "with an inline action", "A search field paired with a button, sharing the same 2px edge height.", () => { const r = frame({ mode: "HORIZONTAL", gap: 0, align: "MIN" }); const f = wField({ label: false, lead: "search", placeholder: "search", w: 300 }); const b = btn("go", { variant: "primary" }); r.appendChild(f); r.appendChild(b); return r; });
  ex(root, "on a dark surface", "The same field inside a settings or device screen.", () => { const p = panel(420); const wrap = frame({ mode: "VERTICAL", gap: 16, pad: [20, 20] }); wrap.layoutAlign = "STRETCH"; wrap.counterAxisSizingMode = "AUTO"; const a = wField({ label: "email", placeholder: "you@example.com", dark: true }); const b = wField({ label: "password", value: "••••••••", dark: true, trailNode: tryIcon("eye", DSUB, 18) || xMark(DSUB) }); a.layoutAlign = "STRETCH"; b.layoutAlign = "STRETCH"; wrap.appendChild(a); wrap.appendChild(b); p.appendChild(wrap); return p; });
  pg.appendChild(root);
}
function buildSlider(pg) {
  const root = board("Slider", "slider", "A thin track with an accent fill to the left of a tall square thumb. Use for a value along a range where the exact number is secondary.");
  ex(root, "values", "The fill and thumb move together along the track.", () => demoRow([demo(wSlider({ pct: 20 }), "20%"), demo(wSlider({ pct: 50 }), "50%"), demo(wSlider({ pct: 85 }), "85%")]));
  ex(root, "states", "The thumb grows slightly on hover and press; disabled greys the whole control.", () => demoRow([demo(wSlider({ pct: 50 }), "default"), demo(wSlider({ pct: 50, state: "hover" }), "hover"), demo(wSlider({ pct: 50, state: "pressed" }), "pressed"), demo(wSlider({ pct: 50, disabled: true }), "disabled")]));
  ex(root, "focus (keyboard)", "Arrow keys nudge the value; a 2px accent ring marks focus.", () => demo(focusRing(wSlider({ pct: 50, w: 240 })), "focused"));
  ex(root, "stepped", "Tick marks show discrete stops.", () => demo(wSlider({ pct: 60, steps: 5, minmax: ["0", "5"] }), "5 steps"));
  ex(root, "with end labels", "Min and max anchor the range.", () => demo(wSlider({ pct: 60, minmax: ["0", "100"] }), "0 to 100"));
  ex(root, "in context: volume", "Paired with an icon and a live read-out.", () => { const r = frame({ mode: "HORIZONTAL", gap: 16, align: "CENTER" }); const g = tryIcon("volume", INK, 20) || tryIcon("sound", INK, 20); if (g) r.appendChild(g); r.appendChild(wSlider({ pct: 70, w: 240 })); r.appendChild(text("70", { size: 14, color: SUB })); return r; });
  pg.appendChild(root);
}
/* ---- live-tile helpers ---- */
function arrow(label) { const c = frame({ mode: "VERTICAL", gap: 4, align: "CENTER" }); const a = svgRaw('<path d="M4 12h15M14 7l5 5-5 5"/>', { stroke: FAINT, sw: 1.6, size: 26, cap: "square", join: "miter" }); c.appendChild(a); if (label) c.appendChild(text(label, { size: 11, color: FAINT })); return c; }
function storyboard(frames, caption) { const col = frame({ mode: "VERTICAL", gap: 12, align: "MIN" }); const r = frame({ mode: "HORIZONTAL", gap: 16, align: "CENTER" }); frames.forEach((f, i) => { r.appendChild(f.node); if (i < frames.length - 1) r.appendChild(arrow(f.after)); }); col.appendChild(r); if (caption) col.appendChild(text(caption, { size: 12, color: FAINT, lh: 150, w: 760 })); return col; }
function photoPlaceholder(w, h, tone) { const f = box(w, h, { fill: tone || "#3b4a59" }); f.layoutMode = "NONE"; const g = tryIcon("user", "rgba(255,255,255,0.5)", Math.min(w, h) * 0.5); if (g) { g.x = (w - Math.min(w, h) * 0.5) / 2; g.y = (h - Math.min(w, h) * 0.5) / 2; f.appendChild(g); } return f; }
/* People-style peek tile: photo with a colour strip that rises to reveal a name */
function peekTile(kind, w) {
  w = w || 140; const t = box(w, w, { fill: "#2f3a45" }); t.layoutMode = "NONE"; t.clipsContent = true;
  const photo = photoPlaceholder(w, w, "#3b4a59"); photo.x = 0; photo.y = 0; t.appendChild(photo);
  if (kind === "rest") { const strip = box(w, 34, { fill: ACC }); strip.layoutMode = "NONE"; strip.y = w - 34; const lab = text("people", { size: 14, color: "#fff" }); lab.x = 12; lab.y = w - 34 + 8; t.appendChild(strip); t.appendChild(lab); }
  else { const panel2 = box(w, 68, { fill: "rgba(0,0,0,0.72)" }); panel2.layoutMode = "NONE"; panel2.y = w - 68; const nm = text("Albert Shum", { size: 15, color: "#fff" }); nm.x = 12; nm.y = w - 68 + 14; const ro = text("design lead", { size: 12, color: "rgba(255,255,255,0.75)" }); ro.x = 12; ro.y = w - 68 + 38; t.appendChild(panel2); t.appendChild(nm); t.appendChild(ro); }
  return t;
}
/* Flip tile: front (icon + label) flips to back (content) */
function flipTile(kind, w) {
  w = w || 140;
  if (kind === "front") return wTile({ w: w, h: w, label: "weather", icon: "cloud" });
  const t = box(w, w, { fill: ACC }); t.layoutMode = "VERTICAL"; t.primaryAxisAlignItems = "SPACE_BETWEEN"; t.counterAxisAlignItems = "MIN"; t.paddingLeft = t.paddingRight = t.paddingTop = t.paddingBottom = 12;
  const big = frame({ mode: "VERTICAL", gap: 0 }); big.appendChild(text("12°", { size: 40, weight: "light", color: "#fff" })); big.appendChild(text("cloudy", { size: 13, color: "rgba(255,255,255,0.8)" })); t.appendChild(big); t.appendChild(text("weather", { size: 13, color: "rgba(255,255,255,0.8)" })); return t;
}
/* Photo-cycle tile: image swaps under a label strip */
function cycleTile(kind, w) {
  w = w || 140; const t = box(w, w, { fill: kind === "a" ? "#4a5a3b" : "#5a3b4a" }); t.layoutMode = "NONE"; t.clipsContent = true;
  const ph = photoPlaceholder(w, w, kind === "a" ? "#4a5a3b" : "#5a3b4a"); t.appendChild(ph);
  const strip = box(w, 30, { fill: "rgba(0,0,0,0.55)" }); strip.layoutMode = "NONE"; strip.y = w - 30; const lab = text("photos", { size: 13, color: "#fff" }); lab.x = 12; lab.y = w - 30 + 7; t.appendChild(strip); t.appendChild(lab); return t;
}
function liveSet(name, kframes, parent, dur, delay) {
  const comps = kframes.map((k) => { const c = figma.createComponentFromNode(k.node); c.name = "state=" + k.state; return c; });
  const set = figma.combineAsVariants(comps, parent); set.name = name; set.fills = []; set.layoutMode = "HORIZONTAL"; set.itemSpacing = 20; set.paddingTop = set.paddingBottom = set.paddingLeft = set.paddingRight = 16;
  if (comps.length === 2) ANIM.push({ a: comps[0], b: comps[1], dur: dur || 0.45, delay: delay || 4 });
  return set;
}
async function loopAnimate(a, b, dur, delay) {
  const mk = (destId) => [{ trigger: { type: "AFTER_TIMEOUT", timeout: delay }, actions: [{ type: "NODE", destinationId: destId, navigation: "CHANGE_TO", transition: { type: "SMART_ANIMATE", easing: { type: "EASE_OUT" }, duration: dur } }] }];
  try { if (typeof a.setReactionsAsync === "function") { await a.setReactionsAsync(mk(b.id)); await b.setReactionsAsync(mk(a.id)); } else { a.reactions = mk(b.id); b.reactions = mk(a.id); } } catch (e) {}
}

function startScreen() {
  const p = frame({ mode: "VERTICAL", gap: 14, pad: 18, fill: "#000000" });
  p.appendChild(text("start", { size: 24, weight: "light", color: "#ffffff" }));
  const col = frame({ mode: "VERTICAL", gap: 8 });
  col.appendChild(wTile({ w: 264, h: 66, label: "mail", icon: "mail", badge: 4, pad: 12, iconSize: 22, labelSize: 14 }));
  const r1 = frame({ mode: "HORIZONTAL", gap: 8, align: "MIN" });
  r1.appendChild(peekTile("rest", 140));
  const cs = frame({ mode: "VERTICAL", gap: 8 });
  cs.appendChild(wTile({ w: 116, h: 66, label: "calendar", icon: "calendar", pad: 10, iconSize: 20, labelSize: 13 }));
  cs.appendChild(wTile({ w: 116, h: 66, label: "store", pad: 10, labelSize: 13 }));
  r1.appendChild(cs);
  col.appendChild(r1);
  col.appendChild(wTile({ w: 264, h: 66, label: "weather", line2: "12° cloudy", pad: 12, labelSize: 14 }));
  p.appendChild(col);
  return p;
}
function buildTile(pg) {
  figma.currentPage = pg;
  const root = board("Tile", "tile", "Metro's signature: flat squares that tile into a start screen. Colour and the grid do the work, never a border or a shadow. Live tiles turn the surface into a slow, glanceable feed.");
  ex(root, "sizes", "Built on a square unit: small is 1x1, wide is 2x1, large is 2x2.", () => demoRow([demo(wTile({ w: 110, label: "mail", icon: "mail" }), "small 1x1"), demo(wTile({ w: 228, label: "calendar", icon: "calendar" }), "wide 2x1"), demo(wTile({ w: 228, h: 228, label: "photos", icon: "pictures", line2: "1,204 items" }), "large 2x2")]));
  ex(root, "states", "Flat by default; a press darkens the fill. On a phone the tile also tilts toward the touch point (runtime).", () => demoRow([demo(wTile({ label: "mail", icon: "mail" }), "default"), demo(wTile({ label: "mail", icon: "mail", state: "hover" }), "hover"), demo(wTile({ label: "mail", icon: "mail", state: "pressed" }), "pressed"), demo(wTile({ label: "mail", icon: "mail", disabled: true }), "disabled")]));
  ex(root, "secondary colour", "A neutral chrome tile for a lower-priority destination, so the accent stays reserved for the primary.", () => demoRow([demo(wTile({ label: "settings", icon: "settings", color: "#2b2b2b" }), "chrome"), demo(wTile({ label: "store", color: "#2b2b2b" }), "chrome")]));
  ex(root, "with a count", "A live tile showing an unread count, anchored top-right.", () => demoRow([demo(wTile({ label: "mail", icon: "mail", badge: 4 }), "count"), demo(wTile({ label: "messages", icon: "message", badge: 12 }), "count")]));

  ex(root, "live tile: peek (people)", "A photo fills the tile; every few seconds a colour strip rises into a translucent panel to reveal a contact, then settles back. This is the People tile.", () => storyboard([{ node: peekTile("rest"), after: "~4s" }, { node: peekTile("peek"), after: "" }], "rest to peek: the strip grows upward to about half height, 450ms ease-out, holds a few seconds, then reverses. the photo is a neutral placeholder here, not shipped artwork."));
  ex(root, "live tile: flip", "The front, an icon and label, flips on a horizontal axis to a back face carrying live content, then flips back.", () => storyboard([{ node: flipTile("front"), after: "~6s" }, { node: flipTile("back"), after: "" }], "front to back: a flip about the x-axis, 400ms ease-out, each face holds about five seconds."));
  ex(root, "live tile: photo cycle", "An image tile slides or crossfades between photos under a persistent label strip.", () => storyboard([{ node: cycleTile("a"), after: "~5s" }, { node: cycleTile("b"), after: "" }], "image A to image B: slide up or crossfade, 500ms ease-out. placeholders shown."));
  ex(root, "motion spec", "", () => note("Cadence: live tiles update slowly, every four to six seconds, and never in a way that demands attention. Transition: 400 to 500ms, ease-out, one move at a time, a rise, a flip, or a slide. One accent only; the photo and the colour block carry the rest. Honour reduce-motion by falling back to a static front face."));

  ex(root, "a start screen", "Tiles on a uniform grid, one accent, one wide anchor and a live peek tile. This is how they read together.", () => startScreen());

  pg.appendChild(root);

  // animated component sets, placed to the right of the board: select one and press Play to preview the loop
  try {
    const X = 1340; let y = 0;
    const lbl = text("animated tiles - select a set and press Play to preview the loop", { size: 13, color: SUB }); lbl.x = X; lbl.y = -44; pg.appendChild(lbl);
    const cfgs = [
      ["tile/live-people", [{ state: "rest", node: peekTile("rest") }, { state: "peek", node: peekTile("peek") }], 0.45, 4],
      ["tile/live-flip", [{ state: "front", node: flipTile("front") }, { state: "back", node: flipTile("back") }], 0.4, 5],
      ["tile/live-photos", [{ state: "a", node: cycleTile("a") }, { state: "b", node: cycleTile("b") }], 0.5, 5],
    ];
    cfgs.forEach((c) => { try { const set = liveSet(c[0], c[1], pg, c[2], c[3]); set.x = X; set.y = y; y += 250; } catch (e) {} });
  } catch (e) {}
}
function buildList(pg) {
  const root = board("List", "list", "Left-aligned, type-led rows with generous height. Avatars and icon holders are square. Use for collections where each item is a destination or a record.");
  ex(root, "row variants", "From a bare row up to avatar with secondary text.", () => stack([wListRow({ title: "Plain row" }), wListRow({ title: "Albert Shum", sub: "design lead", avatar: "AS" }), wListRow({ title: "Inbox", icon: "mail", trailing: "24" }), wListRow({ title: "Account", icon: "user", chevron: true })], 6));
  ex(root, "row states", "Hover and pressed tint the whole row; selection adds an accent edge and a faint wash; disabled greys the text.", () => stack([demo(wListRow({ title: "Default", sub: "resting", icon: "mail" }), "default"), demo(wListRow({ title: "Hover", sub: "pointer over the row", icon: "mail", state: "hover" }), "hover"), demo(wListRow({ title: "Pressed", sub: "on tap or click", icon: "mail", state: "pressed" }), "pressed"), demo(wListRow({ title: "Selected", sub: "current item", icon: "mail", state: "selected" }), "selected"), demo(wListRow({ title: "Disabled", sub: "not available", icon: "mail", state: "disabled" }), "disabled")], 10));
  ex(root, "with trailing value", "A read-out or count sits at the right edge.", () => stack([wListRow({ title: "Storage", sub: "used of 15 GB", trailing: "9.2 GB" }), wListRow({ title: "Plan", sub: "renews 1 Mar", trailing: "Pro" })], 6));
  ex(root, "grouped, on a dark panel", "A section header over rows, Metro's settings idiom.", () => { const p = panel(440); const h = frame({ mode: "HORIZONTAL", pad: [14, 20] }); h.layoutAlign = "STRETCH"; h.appendChild(text("account", { size: 12, weight: "semibold", color: ACC, ls: 4 })); p.appendChild(h); panelRow(p, wListRow({ title: "Profile", sub: "Albert Shum", dark: true, w: 360, chevron: true }), null); panelRow(p, wListRow({ title: "Notifications", dark: true, w: 360, chevron: true }), null); panelRow(p, wListRow({ title: "Privacy", dark: true, w: 360, chevron: true }), null, false); return p; });
  pg.appendChild(root);
}
function buildBadge(pg) {
  const root = board("Badge", "badge", "A small accent marker for an unread or pending count. Keep it to a number or a dot; never put a sentence in a badge.");
  ex(root, "counts", "Single and multi-digit, and the overflow form.", () => demoRow([demo(wBadge({ count: 4 }), "single"), demo(wBadge({ count: 12 }), "double"), demo(wBadge({ count: "99+" }), "overflow"), demo(wBadge({ dot: true }), "dot only")]));
  ex(root, "on a tile", "Anchored top-right inside the tile padding.", () => demo(wTile({ label: "mail", icon: "mail", badge: 9 }), "tile with count"));
  ex(root, "on an app-bar icon", "A dot marks activity without a number.", () => { const r = frame({ mode: "HORIZONTAL", gap: 6, align: "MIN" }); const g = tryIcon("bell", INK, 24) || tryIcon("notification", INK, 24); if (g) r.appendChild(g); const d = wBadge({ dot: true }); r.appendChild(d); return r; });
  ex(root, "in a list row", "A count sits at the trailing edge of the row.", () => stack([wListRow({ title: "Inbox", icon: "mail", trailing: "24" }), wListRow({ title: "Flagged", icon: "flag", trailing: "3" })], 6));
  ex(root, "rules", "", () => note("One accent only, never a second colour. A dot for presence, a number for a count. Cap the number at 99+ and keep it to two digits plus the overflow mark; anything longer belongs in the body, not the badge."));
  pg.appendChild(root);
}
function buildProgress(pg) {
  const root = board("Progress", "progress", "A thin determinate bar in the accent. For unknown durations, an indeterminate sweep (runtime). Keep it quiet; it reports, it does not decorate.");
  ex(root, "determinate", "Fill tracks completion.", () => demoRow([demo(wProgress({ pct: 25 }), "25%"), demo(wProgress({ pct: 62 }), "62%"), demo(wProgress({ pct: 100 }), "100%")]));
  ex(root, "with a read-out", "Label and percentage frame the bar.", () => { const c = frame({ mode: "VERTICAL", gap: 8 }); width(c, 260); const top = frame({ mode: "HORIZONTAL", justify: "SPACE_BETWEEN" }); width(top, 260); top.appendChild(text("uploading", { size: 13, color: SUB })); top.appendChild(text("62%", { size: 13, color: SUB })); c.appendChild(top); c.appendChild(wProgress({ pct: 62 })); return c; });
  ex(root, "indeterminate", "When the end is unknown.", () => stack([wProgress({ pct: 40, w: 260 }), note("runtime: a short accent segment sweeps left to right on a faint track.")], 10));
  ex(root, "circular", "A ring for compact or centred placements, same accent on a faint track.", () => { const ring = (p) => { const c = 2 * Math.PI * 18; const dash = c * p / 100; const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48"><circle cx="24" cy="24" r="18" fill="none" stroke="#d8d8d8" stroke-width="4"/><circle cx="24" cy="24" r="18" fill="none" stroke="' + ACC + '" stroke-width="4" stroke-linecap="butt" stroke-dasharray="' + dash + ' ' + (c - dash) + '" transform="rotate(-90 24 24)"/></svg>'; return figma.createNodeFromSvg(svg); }; return demoRow([demo(ring(25), "25%"), demo(ring(62), "62%"), demo(ring(100), "100%")]); });
  ex(root, "in a list row", "Inline under a row title.", () => { const c = frame({ mode: "VERTICAL", gap: 8 }); width(c, 360); c.appendChild(text("Sync in progress", { size: 16 })); c.appendChild(wProgress({ pct: 48, w: 360 })); return c; });
  pg.appendChild(root);
}

/* ---- helpers for the remaining components ---- */
function circleIcon(name, d, ink) { d = d || 48; ink = ink || INK; const b = box(d, d, { stroke: ink, sw: 2 }); b.layoutMode = "NONE"; b.cornerRadius = d / 2; const gs = Math.round(d * 0.5); const g = tryIcon(name, ink, gs); if (g) { g.x = (d - gs) / 2; g.y = (d - gs) / 2; b.appendChild(g); } return b; }
function appBarBtn(name, label, dark) { const ink = dark ? DINK : INK; const col = frame({ mode: "VERTICAL", gap: 8, align: "CENTER" }); const b = box(48, 48, { stroke: ink, sw: 2 }); b.layoutMode = "NONE"; b.cornerRadius = 24; let g = tryIcon(name, ink, 24); if (!g && name === "more") g = svgRaw('<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>', { fill: ink, size: 24 }); if (g) { g.x = 12; g.y = 12; b.appendChild(g); } col.appendChild(b); if (label) col.appendChild(text(label, { size: 11, color: dark ? DSUB : SUB })); return col; }
function menuPanel(items) { const p = frame({ mode: "VERTICAL", gap: 0, fill: SURF, stroke: LINE, sw: 1 }); width(p, 240); items.forEach((it) => { if (it === "-") { const d = frame({ fill: LINE }); d.resize(240, 1); p.appendChild(d); return; } const r = frame({ mode: "HORIZONTAL", align: "CENTER", pad: [11, 16], fill: it.hover ? "#f4f4f4" : null }); width(r, 240); r.appendChild(text(it.label, { size: 15, color: it.danger ? RED : INK })); p.appendChild(r); }); return p; }
function dialogBox(o) { o = o || {}; const d = frame({ mode: "VERTICAL", gap: 16, pad: 28, fill: SURF, stroke: LINE, sw: 1 }); width(d, 420); d.appendChild(text(o.title || "Title", { size: 22, weight: "light" })); if (o.body) d.appendChild(text(o.body, { size: 15, color: SUB, lh: 150, w: 364 })); const foot = frame({ mode: "HORIZONTAL", gap: 12, justify: "MAX" }); width(foot, 364); (o.actions || [["cancel", "secondary"], ["ok", "primary"]]).forEach(([lbl, v]) => foot.appendChild(btn(lbl, { variant: v }))); d.appendChild(foot); return d; }
function toastBar(o) { o = o || {}; const t = frame({ mode: "HORIZONTAL", gap: 16, align: "CENTER", justify: "SPACE_BETWEEN", pad: [14, 18], fill: "#1a1a1a" }); width(t, 460); t.appendChild(text(o.text || "Saved.", { size: 15, color: "#ffffff" })); if (o.action) t.appendChild(text(o.action, { size: 15, color: ACC })); return t; }

function buildDialog(pg) {
  const root = board("Dialog", "dialog", "A centred box that interrupts for a decision. A title, a line of body, and up to two actions with the primary on the right. Flat, square, one accent, no shadow beyond a dim scrim.");
  ex(root, "basic", "Two actions, primary on the right.", () => dialogBox({ title: "Discard changes?", body: "Your edits will be lost. This cannot be undone.", actions: [["keep editing", "secondary"], ["discard", "primary"]] }));
  ex(root, "destructive", "The primary carries the weight even when it is the dangerous action; wording makes it clear.", () => dialogBox({ title: "Delete project?", body: "The project and its files will be removed for everyone.", actions: [["cancel", "secondary"], ["delete", "primary"]] }));
  ex(root, "single action", "An acknowledgement with one way out.", () => dialogBox({ title: "You're offline", body: "Changes will sync when you reconnect.", actions: [["ok", "primary"]] }));
  ex(root, "with an input", "Collect one value without leaving the flow.", () => { const d = frame({ mode: "VERTICAL", gap: 16, pad: 28, fill: SURF, stroke: LINE, sw: 1 }); width(d, 420); d.appendChild(text("Rename file", { size: 22, weight: "light" })); d.appendChild(wField({ label: false, value: "quarter-report", w: 364 })); const foot = frame({ mode: "HORIZONTAL", gap: 12, justify: "MAX" }); width(foot, 364); foot.appendChild(btn("cancel", { variant: "secondary" })); foot.appendChild(btn("rename", { variant: "primary" })); d.appendChild(foot); return d; });
  ex(root, "with a choice list", "A short set of options, the current one in the accent.", () => { const d = frame({ mode: "VERTICAL", gap: 14, pad: 28, fill: SURF, stroke: LINE, sw: 1 }); width(d, 420); d.appendChild(text("Move to", { size: 22, weight: "light" })); const lst = frame({ mode: "VERTICAL", gap: 0 }); width(lst, 364); [["Design", true], ["Engineering", false], ["Archive", false]].forEach(([n, sel]) => { const r = frame({ mode: "HORIZONTAL", gap: 14, align: "CENTER", pad: [10, 0] }); width(r, 364); r.appendChild(wRadio(sel)); r.appendChild(text(n, { size: 16 })); lst.appendChild(r); }); d.appendChild(lst); return d; });
  ex(root, "on a phone", "Anchored at the bottom, full width, with a stacked primary and a text link.", () => { const s = screen(null); s.body.itemSpacing = 14; s.body.appendChild(text("Turn on location?", { size: 24, weight: "light", color: "#ffffff" })); s.body.appendChild(text("Apps can use your location while you have them open.", { size: 14, color: DSUB, lh: 150, w: SCREEN_IN })); const b1 = btn("allow", { variant: "primary" }); width(b1, SCREEN_IN); b1.primaryAxisAlignItems = "CENTER"; s.body.appendChild(b1); s.body.appendChild(text("not now", { size: 15, color: ACC })); return s.s; });
  pg.appendChild(root);
}
function menuPanel2(items) { const p = frame({ mode: "VERTICAL", gap: 0, fill: SURF, stroke: LINE, sw: 1 }); width(p, 260); items.forEach((it) => { if (it === "-") { const d = frame({ fill: LINE }); d.resize(260, 1); p.appendChild(d); return; } if (it.header) { const h = frame({ mode: "HORIZONTAL", pad: [8, 16], fill: "#fafafa" }); width(h, 260); h.appendChild(text(it.header, { size: 11, weight: "semibold", color: FAINT, ls: 3 })); p.appendChild(h); return; } const col = it.disabled ? "#c4c4c4" : (it.danger ? RED : INK); const r = frame({ mode: "HORIZONTAL", gap: 12, align: "CENTER", pad: [11, 16], fill: it.hov ? "#f4f4f4" : null }); width(r, 260); if (it.icon) { const g = tryIcon(it.icon, col, 18); if (g) r.appendChild(g); } r.appendChild(grow(text(it.label, { size: 15, color: col }))); if (it.check) r.appendChild(svgRaw('<path d="M5 13l4.5 4.5L19 8"/>', { stroke: ACC, sw: 2.4, size: 16, cap: "square", join: "miter" })); if (it.sub) r.appendChild(chevron(FAINT)); p.appendChild(r); }); return p; }
function buildMenu(pg) {
  const root = board("Menu", "menu", "A short list of actions on a flat surface. Left-aligned text, a hairline to split groups, destructive actions in the red accent.");
  ex(root, "context menu", "With a separated destructive action.", () => menuPanel([{ label: "open" }, { label: "rename" }, { label: "duplicate" }, "-", { label: "delete", danger: true }]));
  ex(root, "states", "Rest, pointer hover (faint fill), and disabled (greyed, no hover).", () => demoRow([demo(menuPanel([{ label: "cut" }, { label: "copy" }, { label: "paste" }]), "rest"), demo(menuPanel([{ label: "cut" }, { label: "copy", hover: true }, { label: "paste" }]), "hover"), demo(menuPanel([{ label: "cut" }, { label: "copy" }, { label: "paste", disabled: true }]), "disabled")], 32));
  ex(root, "with icons", "A leading icon speeds scanning.", () => menuPanel2([{ icon: "mail", label: "reply" }, { icon: "share", label: "forward" }, { icon: "flag", label: "flag" }, "-", { icon: "delete", label: "delete", danger: true }]));
  ex(root, "with a selection", "A checkmark marks the chosen option in a settings menu.", () => menuPanel2([{ header: "sort by" }, { label: "name", check: true }, { label: "date" }, { label: "size" }]));
  ex(root, "with a submenu", "A chevron opens a nested menu.", () => menuPanel2([{ label: "move to", sub: true }, { label: "copy to", sub: true }, "-", { label: "properties" }]));
  pg.appendChild(root);
}
function appBar(items, dark) { const r = frame({ mode: "HORIZONTAL", gap: 30, align: "CENTER", justify: "CENTER", pad: [16, 20], fill: dark ? "#000000" : SURF, stroke: dark ? null : LINE, sw: 1 }); width(r, 460); items.forEach(([n, l]) => r.appendChild(appBarBtn(n, l, dark))); return r; }
function buildAppBar(pg) {
  const root = board("App bar", "app bar", "The command bar: a row of circle icon buttons for the main actions, an ellipsis for the rest. It lives at the bottom on phones, inline on desktop.");
  ex(root, "icons only", "The resting bar: up to four actions.", () => appBar([["add"], ["search"], ["share"], ["more"]], true));
  ex(root, "with labels", "The lowercase label can sit under each button.", () => appBar([["add", "add"], ["search", "find"], ["share", "share"], ["more", "more"]], true));
  ex(root, "button states", "Rest, pressed (fill inverts to accent), and disabled.", () => { const row = frame({ mode: "HORIZONTAL", gap: 40, align: "MIN" }); const wrap = (node, cap) => demo((() => { const d = box(80, 80, { fill: "#000000" }); d.layoutMode = "HORIZONTAL"; d.primaryAxisAlignItems = "CENTER"; d.counterAxisAlignItems = "CENTER"; d.appendChild(node); return d; })(), cap); const rest = circleIcon("add", 48, DINK); const pressed = box(48, 48, { fill: ACC }); pressed.layoutMode = "NONE"; pressed.cornerRadius = 24; const pg2 = tryIcon("add", "#fff", 24); if (pg2) { pg2.x = 12; pg2.y = 12; pressed.appendChild(pg2); } const dis = circleIcon("add", 48, "#555555"); row.appendChild(wrap(rest, "rest")); row.appendChild(wrap(pressed, "pressed")); row.appendChild(wrap(dis, "disabled")); return row; });
  ex(root, "expanded (ellipsis open)", "Tapping more raises the overflow menu with labelled actions.", () => { const col = frame({ mode: "VERTICAL", gap: 0, align: "MIN" }); const m = frame({ mode: "VERTICAL", gap: 0, fill: "#1a1a1a" }); width(m, 460); [["settings"], ["pin to start"], ["help"]].forEach(([l]) => { const r = frame({ mode: "HORIZONTAL", pad: [13, 20] }); width(r, 460); r.appendChild(text(l, { size: 15, color: "#ffffff" })); m.appendChild(r); }); col.appendChild(m); col.appendChild(appBar([["add"], ["search"], ["share"], ["more"]], true)); return col; });
  ex(root, "desktop command bar", "On a pointer surface the same actions can read as text buttons on a light bar.", () => { const r = frame({ mode: "HORIZONTAL", gap: 24, align: "CENTER", pad: [12, 20], fill: SURF, stroke: LINE, sw: 1 }); width(r, 460); ["add", "edit", "share", "delete"].forEach((l) => { const b = frame({ mode: "HORIZONTAL", gap: 8, align: "CENTER" }); const g = tryIcon(l === "edit" ? "pencil" : l, INK, 18); if (g) b.appendChild(g); b.appendChild(text(l, { size: 14 })); r.appendChild(b); }); return r; });
  pg.appendChild(root);
}
function toastIcon(o) { o = o || {}; const t = frame({ mode: "HORIZONTAL", gap: 12, align: "CENTER", justify: "SPACE_BETWEEN", pad: [14, 18], fill: "#1a1a1a" }); width(t, 460); const left = frame({ mode: "HORIZONTAL", gap: 12, align: "CENTER" }); if (o.icon) { const g = o.icon === "check" ? svgRaw('<path d="M5 13l4.5 4.5L19 8"/>', { stroke: ACC, sw: 2.4, size: 20, cap: "square", join: "miter" }) : tryIcon(o.icon, o.iconColor || ACC, 20); if (g) left.appendChild(g); } left.appendChild(text(o.text || "Saved.", { size: 15, color: "#ffffff" })); t.appendChild(left); if (o.action) t.appendChild(text(o.action, { size: 15, color: ACC })); return t; }
function buildToast(pg) {
  const root = board("Toast", "toast", "A brief, low-weight message that appears and dismisses itself. A dark bar, one line, an optional single action in the accent. One accent only; a leading icon carries success or error, never a second fill colour.");
  ex(root, "message", "The plainest form.", () => toastBar({ text: "Changes saved." }));
  ex(root, "with an action", "A single-word action, in the accent.", () => toastBar({ text: "Message archived.", action: "undo" }));
  ex(root, "success and error", "A leading icon sets the tone; the error mark uses the red accent.", () => stack([toastIcon({ icon: "check", text: "Profile updated." }), toastIcon({ icon: "warning", iconColor: RED, text: "Could not connect.", action: "retry" })], 14));
  ex(root, "longer message", "Wraps to a second line; the action drops below.", () => { const t = frame({ mode: "VERTICAL", gap: 10, pad: [14, 18], fill: "#1a1a1a" }); width(t, 460); t.appendChild(text("Your export is ready. It will stay available for 24 hours.", { size: 15, color: "#ffffff", lh: 145, w: 424 })); t.appendChild(text("download", { size: 15, color: ACC })); return t; });
  ex(root, "placement", "", () => note("Anchor to the bottom of the screen, above the app bar; full width on phones, inset on desktop. Show one at a time, auto-dismiss in four to six seconds, pause on hover, and keep the action to a single word."));
  pg.appendChild(root);
}
function tip(label) { const t = frame({ mode: "HORIZONTAL", pad: [7, 10], fill: "#1a1a1a" }); t.appendChild(text(label, { size: 13, color: "#ffffff" })); return t; }
function buildTooltip(pg) {
  const root = board("Tooltip", "tooltip", "A small dark label that names a control on hover or long-press. Square, one line, no arrow needed.");
  ex(root, "label", null, () => tip("delete"));
  ex(root, "placements", "Below the target by default; beside it when space is tight.", () => { const below = frame({ mode: "VERTICAL", gap: 8, align: "CENTER" }); below.appendChild(circleIcon("delete")); below.appendChild(tip("delete")); const beside = frame({ mode: "HORIZONTAL", gap: 8, align: "CENTER" }); beside.appendChild(circleIcon("search")); beside.appendChild(tip("search")); return demoRow([demo(below, "below"), demo(beside, "beside")]); });
  ex(root, "rich tooltip", "A title plus a line, for when a label is not enough.", () => { const t = frame({ mode: "VERTICAL", gap: 3, pad: [10, 12], fill: "#1a1a1a" }); width(t, 220); t.appendChild(text("Pin to start", { size: 14, weight: "semibold", color: "#ffffff" })); t.appendChild(text("Add a live tile to the start screen.", { size: 12, color: DSUB, lh: 140, w: 196 })); return t; });
  ex(root, "reversed", "Light on dark where the ground is already dark.", () => { const t = frame({ mode: "HORIZONTAL", pad: [7, 10], fill: "#ffffff" }); t.appendChild(text("settings", { size: 13, color: INK })); return t; });
  ex(root, "rules", "", () => note("Shows after about 500ms hover, or on long-press on touch. One short label, never a sentence (use the rich form for two lines). Dark on light, light on dark. Dismiss on move-away or tap. Not a substitute for a visible label on primary actions."));
  pg.appendChild(root);
}
function pivotHeads(labels, sel, size) { const r = frame({ mode: "HORIZONTAL", gap: 26 }); r.counterAxisAlignItems = "BASELINE"; labels.forEach((l, i) => r.appendChild(text(l, { size: size || 30, weight: "light", color: i === sel ? INK : "#c4c4c4" }))); return r; }
function buildPivot(pg) {
  const root = board("Pivot", "pivot", "Large lowercase headers you swipe between. The selected header is bright, the rest dim; no underline, type and opacity carry the state. The next header peeks to invite the swipe.");
  ex(root, "selection", "Each header is the selected one in turn.", () => stack([pivotHeads(["inbox", "flagged", "done"], 0), pivotHeads(["inbox", "flagged", "done"], 1), pivotHeads(["inbox", "flagged", "done"], 2)], 16));
  ex(root, "overflow", "More sections than fit: the row scrolls, the next peeks at the right edge.", () => { const clip = frame({ mode: "HORIZONTAL" }); width(clip, 460); clip.clipsContent = true; clip.appendChild(pivotHeads(["inbox", "flagged", "done", "spam", "drafts"], 0, 30)); return clip; });
  ex(root, "in context", "Headers above the content they switch.", () => { const col = frame({ mode: "VERTICAL", gap: 18 }); col.appendChild(pivotHeads(["inbox", "flagged", "done"], 0, 28)); col.appendChild(stack([wListRow({ title: "Albert Shum", sub: "lunch today?", avatar: "AS" }), wListRow({ title: "Dana Lee", sub: "re: the specs", avatar: "DL" })], 6)); return col; });
  ex(root, "on a phone", "The pivot sits under the app title and fills the screen.", () => { const s = screen(null); s.body.appendChild(text("mail", { size: 13, color: DSUB, ls: 3 })); const clip = frame({ mode: "HORIZONTAL" }); width(clip, SCREEN_IN); clip.clipsContent = true; clip.appendChild(pivotHeads(["inbox", "flagged", "done"], 0, 30)); s.body.appendChild(clip); s.body.appendChild(wListRow({ title: "Albert Shum", sub: "lunch today?", avatar: "AS", dark: true, w: SCREEN_IN })); s.body.appendChild(wListRow({ title: "Dana Lee", sub: "re: the specs", avatar: "DL", dark: true, w: SCREEN_IN })); return s.s; });
  pg.appendChild(root);
}
function buildPanorama(pg) {
  const root = board("Panorama", "panorama", "A single long canvas wider than the screen, with one title spanning it and sections that peek at the edge to invite the swipe. The title and background drift slower than the content (parallax).");
  ex(root, "layout", "The next section peeks at the right edge, pulling the eye onward.", () => { const p = frame({ mode: "VERTICAL", gap: 16, pad: [22, 20], fill: "#000000" }); width(p, 520); p.clipsContent = true; p.appendChild(text("store", { size: 40, weight: "light", color: "#ffffff" })); const row = frame({ mode: "HORIZONTAL", gap: 20, align: "MIN" }); const sec = (title, build) => { const c = frame({ mode: "VERTICAL", gap: 12 }); width(c, 300); c.appendChild(text(title, { size: 20, weight: "light", color: ACC })); build(c); return c; }; row.appendChild(sec("featured", (c) => { c.appendChild(wTile({ w: 300, h: 150, label: "editor's pick", icon: "store" })); })); row.appendChild(sec("top apps", (c) => { ["mail", "maps", "music"].forEach((n) => c.appendChild(wListRow({ title: n, sub: "free", dark: true, w: 260 }))); })); p.appendChild(row); return p; });
  ex(root, "a second section", "Each section is its own layout: a tile grid, a list, a feature.", () => { const p = frame({ mode: "VERTICAL", gap: 16, pad: [22, 20], fill: "#000000" }); width(p, 520); p.clipsContent = true; p.appendChild(text("store", { size: 40, weight: "light", color: "#ffffff" })); const row = frame({ mode: "HORIZONTAL", gap: 20, align: "MIN" }); const sec = (title, build) => { const c = frame({ mode: "VERTICAL", gap: 12 }); width(c, 300); c.appendChild(text(title, { size: 20, weight: "light", color: ACC })); build(c); return c; }; row.appendChild(sec("categories", (c) => { const g = frame({ mode: "HORIZONTAL", gap: 8, wrap: true }); width(g, 300); ["games", "music", "tools", "social"].forEach((n) => g.appendChild(wTile({ w: 146, h: 72, label: n, pad: 10, labelSize: 13 }))); c.appendChild(g); })); row.appendChild(sec("new", (c) => { ["Monument", "Alto", "Threes"].forEach((n) => c.appendChild(wListRow({ title: n, sub: "game", dark: true, w: 260 }))); })); p.appendChild(row); return p; });
  ex(root, "rules", "", () => note("One title spans the whole canvas. Sections are two to four, each self-contained, with a peek of the next at the edge. Use it for a landing surface, not for forms or deep navigation; the title and background move at a slower rate than the foreground."));
  pg.appendChild(root);
}
function buildHub(pg) {
  const root = board("Hub", "hub", "An app's landing: a bold header, then sections that group content and lead one to the next. Like a panorama, but read top to bottom.");
  ex(root, "layout", "Header, a featured block, then grouped sections.", () => { const s = screen(null); s.body.appendChild(text("music", { size: 40, weight: "light", color: "#ffffff" })); const sec = (t) => { const c = frame({ mode: "VERTICAL", gap: 10 }); width(c, SCREEN_IN); c.appendChild(text(t, { size: 18, weight: "light", color: ACC })); return c; }; const feat = sec("now playing"); feat.appendChild(wTile({ w: SCREEN_IN, h: 110, label: "Discovery", line2: "Daft Punk", icon: "music" })); s.body.appendChild(feat); const a = sec("recent"); a.appendChild(wListRow({ title: "In Rainbows", sub: "Radiohead", dark: true, w: SCREEN_IN })); a.appendChild(wListRow({ title: "Blonde", sub: "Frank Ocean", dark: true, w: SCREEN_IN })); s.body.appendChild(a); const b = sec("playlists"); const g = frame({ mode: "HORIZONTAL", gap: 8, wrap: true }); width(g, SCREEN_IN); ["focus", "gym", "chill"].forEach((n) => g.appendChild(wTile({ w: 84, h: 84, label: n, pad: 8, labelSize: 12 }))); b.appendChild(g); s.body.appendChild(b); return s.s; });
  ex(root, "section header as a link", "A section title can lead to its own full page; a chevron hints at more.", () => { const r = frame({ mode: "HORIZONTAL", gap: 8, align: "CENTER" }); r.appendChild(text("playlists", { size: 20, weight: "light", color: ACC })); r.appendChild(chevron(ACC)); return r; });
  ex(root, "rules", "", () => note("Open with one bold header and a featured item, then two to four grouped sections. Each section can deep-link to its own page. Keep to one accent; let the grouping and whitespace carry structure."));
  pg.appendChild(root);
}
function pickerList(w, items) { const p = frame({ mode: "VERTICAL", gap: 0, fill: SURF, stroke: INK, sw: 2 }); width(p, w); items.forEach(([n, sel, hov]) => { const r = frame({ mode: "HORIZONTAL", pad: [11, 12], fill: sel ? mix(ACC, "#ffffff", 0.88) : (hov ? "#f4f4f4" : null) }); width(r, w); r.appendChild(text(n, { size: 15, color: sel ? mix(ACC, "#000000", 0.1) : INK })); p.appendChild(r); }); return p; }
function buildPicker(pg) {
  const root = board("Picker", "picker", "A field that opens a short list of options. Closed it shows the value and a chevron; open it drops the list with the current choice in the accent. For long lists it goes full screen on touch.");
  ex(root, "closed states", "The trigger is a text field: ink rule by default, darker on hover, accent on focus, grey when disabled.", () => demoRow([demo(wField({ label: false, value: "United States", trailNode: chevron("#888888"), w: 240 }), "default"), demo(wField({ label: false, value: "United States", trailNode: chevron("#888888"), w: 240, state: "hover" }), "hover"), demo(wField({ label: false, value: "United States", trailNode: chevron("#888888"), w: 240, state: "focus" }), "open / focus"), demo(wField({ label: false, value: "United States", trailNode: chevron("#bbbbbb"), w: 240, disabled: true }), "disabled")]));
  ex(root, "open", "The list drops under the field; the selected row carries the accent, a pointer hover fills faintly.", () => { const col = frame({ mode: "VERTICAL", gap: 0 }); col.appendChild(wField({ label: "country", value: "United States", trailNode: chevron("#888888"), w: 300, state: "focus" })); col.appendChild(pickerList(300, [["United States", true, false], ["United Kingdom", false, true], ["Canada", false, false], ["Australia", false, false]])); return col; });
  ex(root, "with leading icons", "Options can carry an icon for faster scanning.", () => { const p = frame({ mode: "VERTICAL", gap: 0, fill: SURF, stroke: INK, sw: 2 }); width(p, 300); [["mail", "Email", true], ["message", "Text message", false], ["bell", "Push", false]].forEach(([ic, n, sel]) => { const r = frame({ mode: "HORIZONTAL", gap: 12, align: "CENTER", pad: [11, 12], fill: sel ? mix(ACC, "#ffffff", 0.88) : null }); width(r, 300); const g = tryIcon(ic, sel ? mix(ACC, "#000000", 0.1) : INK, 20); if (g) r.appendChild(g); r.appendChild(text(n, { size: 15, color: sel ? mix(ACC, "#000000", 0.1) : INK })); p.appendChild(r); }); return p; });
  ex(root, "on a phone", "A long list takes the whole screen; the current value is pre-selected in the accent.", () => { const s = screen("country"); const p = frame({ mode: "VERTICAL", gap: 0 }); width(p, SCREEN_IN); [["United States", true], ["United Kingdom", false], ["Canada", false], ["Australia", false], ["Germany", false]].forEach(([n, sel]) => { const r = frame({ mode: "HORIZONTAL", pad: [13, 0] }); width(r, SCREEN_IN); r.appendChild(text(n, { size: 17, color: sel ? ACC : "#ffffff" })); p.appendChild(r); }); s.body.appendChild(p); return s.s; });
  pg.appendChild(root);
}
function sugList(w, rows) { const p = frame({ mode: "VERTICAL", gap: 0, fill: SURF, stroke: LINE, sw: 1 }); width(p, w); rows.forEach((row) => { const r = frame({ mode: "HORIZONTAL", gap: 12, align: "CENTER", pad: [11, 12], fill: row.hov ? "#f4f4f4" : null }); width(r, w); if (row.icon) { const g = tryIcon(row.icon, FAINT, 18); if (g) r.appendChild(g); } const t = grow(text(row.label, { size: 15, color: row.muted ? FAINT : INK })); r.appendChild(t); if (row.meta) r.appendChild(text(row.meta, { size: 13, color: FAINT })); p.appendChild(r); }); return p; }
function buildAutosuggest(pg) {
  const root = board("Autosuggest", "autosuggest", "A text field that offers matches as you type. The field stays put; suggestions drop below and update with every keystroke. The highlighted row is the one that commits on enter.");
  ex(root, "before typing", "On focus with an empty query, show recent searches.", () => { const col = frame({ mode: "VERTICAL", gap: 0 }); col.appendChild(wField({ label: "search", lead: "search", placeholder: "search", w: 320, state: "focus" })); col.appendChild(sugList(320, [{ label: "seattle", icon: "search", muted: true }, { label: "san francisco", icon: "search", muted: true }, { label: "san diego", icon: "search", muted: true }])); return col; });
  ex(root, "typing, with a highlight", "Matches update per keystroke; the highlighted row commits on enter.", () => { const col = frame({ mode: "VERTICAL", gap: 0 }); col.appendChild(wField({ label: "search", lead: "search", value: "san", w: 320 })); col.appendChild(sugList(320, [{ label: "San Francisco", meta: "CA", hov: true }, { label: "San Diego", meta: "CA" }, { label: "San Jose", meta: "CA" }, { label: "San Antonio", meta: "TX" }])); return col; });
  ex(root, "no matches", "When nothing matches the query.", () => { const col = frame({ mode: "VERTICAL", gap: 0 }); col.appendChild(wField({ label: "search", lead: "search", value: "zzq", w: 320 })); col.appendChild(sugList(320, [{ label: "no matches", muted: true }])); return col; });
  ex(root, "categorised", "Group matches under faint section labels when they span types.", () => { const col = frame({ mode: "VERTICAL", gap: 0 }); col.appendChild(wField({ label: "search", lead: "search", value: "al", w: 320 })); const p = frame({ mode: "VERTICAL", gap: 0, fill: SURF, stroke: LINE, sw: 1 }); width(p, 320); const hdr = (t) => { const h = frame({ mode: "HORIZONTAL", pad: [8, 12], fill: "#fafafa" }); width(h, 320); h.appendChild(text(t, { size: 11, weight: "semibold", color: FAINT, ls: 3 })); p.appendChild(h); }; const rowline = (n) => { const r = frame({ mode: "HORIZONTAL", pad: [11, 12] }); width(r, 320); r.appendChild(text(n, { size: 15 })); p.appendChild(r); }; hdr("people"); rowline("Albert Shum"); rowline("Alex Kipman"); hdr("files"); rowline("album.psd"); col.appendChild(p); return col; });
  pg.appendChild(root);
}
function spinCol(vals, sel, w) { const c = box(w || 100, 180, { stroke: LINE, sw: 1, fill: SURF }); c.layoutMode = "VERTICAL"; c.primaryAxisAlignItems = "CENTER"; c.counterAxisAlignItems = "CENTER"; c.itemSpacing = 10; c.paddingTop = c.paddingBottom = 20; c.clipsContent = true; vals.forEach((v, i) => c.appendChild(text(v, { size: i === sel ? 24 : 18, weight: "light", color: i === sel ? ACC : "#c4c4c4" }))); return c; }
function buildDatetime(pg) {
  const root = board("Date picker", "date picker", "Looping spinners, one column per field, the centre row the selection in the accent. A calendar grid is the alternative for picking a day in context.");
  ex(root, "date spinner", "Day, month and year, each scrolling and looping independently.", () => { const r = frame({ mode: "HORIZONTAL", gap: 0 }); r.appendChild(spinCol(["10", "11", "12", "13", "14"], 2)); r.appendChild(spinCol(["May", "Jun", "Jul", "Aug", "Sep"], 2)); r.appendChild(spinCol(["2024", "2025", "2026", "2027", "2028"], 2)); return r; });
  ex(root, "time spinner", "Hours, minutes and meridiem.", () => { const r = frame({ mode: "HORIZONTAL", gap: 0 }); r.appendChild(spinCol(["7", "8", "9", "10", "11"], 2, 90)); r.appendChild(spinCol([":10", ":15", ":20", ":25", ":30"], 2, 90)); r.appendChild(spinCol(["AM", "PM", "", "", ""], 0, 90)); return r; });
  ex(root, "calendar grid", "For picking a day in a month; the selected day is an accent square, today is outlined.", () => { const c = frame({ mode: "VERTICAL", gap: 10, pad: 18, fill: SURF, stroke: LINE, sw: 1 }); width(c, 320); const head = frame({ mode: "HORIZONTAL", justify: "SPACE_BETWEEN", align: "CENTER" }); width(head, 284); head.appendChild(text("July 2026", { size: 18, weight: "light" })); const nav = frame({ mode: "HORIZONTAL", gap: 14 }); nav.appendChild(svgRaw('<path d="M15 6l-6 6 6 6"/>', { stroke: INK, sw: 1.8, size: 18 })); nav.appendChild(svgRaw('<path d="M9 6l6 6-6 6"/>', { stroke: INK, sw: 1.8, size: 18 })); head.appendChild(nav); c.appendChild(head); const grid = frame({ mode: "HORIZONTAL", gap: 4, wrap: true }); width(grid, 284); const cell = (txt, o) => { o = o || {}; const b = box(37, 34, { fill: o.sel ? ACC : null, stroke: o.today ? INK : null, sw: 2 }); b.appendChild(text(txt, { size: 13, color: o.head ? FAINT : (o.sel ? "#fff" : (o.dim ? "#c4c4c4" : INK)) })); return b; }; ["S", "M", "T", "W", "T", "F", "S"].forEach((d) => grid.appendChild(cell(d, { head: true }))); [29, 30].forEach((d) => grid.appendChild(cell(String(d), { dim: true }))); for (let d = 1; d <= 31; d++) grid.appendChild(cell(String(d), { sel: d === 14, today: d === 9 })); c.appendChild(grid); return c; });
  ex(root, "rules", "", () => note("Each spinner column scrolls and loops; the centre band is the value, marked by the accent and an optional 2px rule. Confirm with the app-bar check, cancel with back. Use the calendar grid when the month matters more than speed."));
  pg.appendChild(root);
}
function crumbs(parts) { const r = frame({ mode: "HORIZONTAL", gap: 8, align: "CENTER" }); parts.forEach((p2, i) => { if (p2 === "...") { r.appendChild(text("...", { size: 15, color: ACC })); } else { const [label, cur, icon] = p2; if (icon) { const g = tryIcon(icon, cur ? INK : ACC, 16); if (g) { const b = frame({ mode: "HORIZONTAL", gap: 5, align: "CENTER" }); b.appendChild(g); b.appendChild(text(label, { size: 15, color: cur ? INK : ACC })); r.appendChild(b); } else r.appendChild(text(label, { size: 15, color: cur ? INK : ACC })); } else r.appendChild(text(label, { size: 15, color: cur ? INK : ACC })); } if (i < parts.length - 1) r.appendChild(chevron("#b0b0b0")); }); return r; }
function buildBreadcrumb(pg) {
  const root = board("Breadcrumb", "breadcrumb", "The path to here, each level a target, chevrons between. The current page is the only one in full ink; the rest are accent links.");
  ex(root, "path", null, () => crumbs([["home", false], ["library", false], ["buttons", true]]));
  ex(root, "with a home icon", "An icon can stand in for the root.", () => crumbs([["home", false, "home"], ["library", false], ["buttons", true]]));
  ex(root, "truncated", "Long paths collapse the middle to an ellipsis that opens the hidden levels.", () => crumbs([["home", false], "...", ["buttons", true]]));
  ex(root, "hover", "A link darkens on hover; the current page is never a link.", () => { const r = frame({ mode: "HORIZONTAL", gap: 8, align: "CENTER" }); const a = text("home", { size: 15, color: mix(ACC, "#000000", 0.15) }); a.textDecoration = "UNDERLINE"; r.appendChild(a); r.appendChild(chevron("#b0b0b0")); r.appendChild(text("library", { size: 15, color: ACC })); r.appendChild(chevron("#b0b0b0")); r.appendChild(text("buttons", { size: 15, color: INK })); return r; });
  pg.appendChild(root);
}
function expHeader(label, open, o) { o = o || {}; const r = frame({ mode: "HORIZONTAL", justify: "SPACE_BETWEEN", align: "CENTER", pad: [14, 2], fill: o.hover ? "#f4f4f4" : null }); width(r, 420); r.appendChild(text(label, { size: 16, color: o.disabled ? "#bcbcbc" : INK })); r.appendChild(svgRaw(open ? '<path d="M6 15l6-6 6 6"/>' : '<path d="M6 9l6 6 6-6"/>', { stroke: o.disabled ? "#cfcfcf" : INK, sw: 1.8, size: 20 })); return r; }
function buildExpander(pg) {
  const root = board("Expander", "expander", "A header that opens to reveal more. The chevron flips; the content sits flush below, no card and no shadow.");
  ex(root, "states", "Collapsed, hover, and disabled.", () => stack([expHeader("shipping options", false), expHeader("shipping options", false, { hover: true }), expHeader("shipping options", false, { disabled: true })], 10));
  ex(root, "expanded", "Open: the chevron points up and the content sits flush below.", () => { const col = frame({ mode: "VERTICAL", gap: 0 }); col.appendChild(expHeader("shipping options", true)); const body = frame({ mode: "VERTICAL", gap: 10, pad: [10, 2] }); width(body, 420); body.appendChild(text("Standard, 3 to 5 business days, free.", { size: 14, color: SUB, w: 400 })); body.appendChild(text("Express, next business day, $12.", { size: 14, color: SUB, w: 400 })); col.appendChild(body); return col; });
  ex(root, "accordion", "A stack where opening one can collapse the rest. Hairlines divide the group.", () => { const col = frame({ mode: "VERTICAL", gap: 0 }); width(col, 420); const div = () => { const d = frame({ fill: LINE }); d.resize(420, 1); return d; }; col.appendChild(expHeader("account", false)); col.appendChild(div()); col.appendChild(expHeader("notifications", true)); const body = frame({ mode: "VERTICAL", gap: 8, pad: [10, 2] }); width(body, 420); body.appendChild(text("Email, push and text, each toggled on its own.", { size: 14, color: SUB, w: 400 })); col.appendChild(body); col.appendChild(div()); col.appendChild(expHeader("privacy", false)); return col; });
  pg.appendChild(root);
}

var STAR_PATH = '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/>';
function stars(n, o) { o = o || {}; const total = o.total || 5, size = o.size || 28, col = o.color || ACC, emptyC = o.empty || "#c4c4c4"; const r = frame({ mode: "HORIZONTAL", gap: Math.round(size * 0.14) }); for (let i = 0; i < total; i++) r.appendChild(svgRaw(STAR_PATH, { fill: i < n ? col : "none", stroke: i < n ? "none" : emptyC, sw: 1.6, size: size })); return r; }
function buildRating(pg) {
  const root = board("Rating", "rating", "Five stars, filled in the accent. Read-only to show a score, interactive to set one. Half steps are allowed for display, never for input.");
  ex(root, "values", "Empty to full.", () => demoRow([demo(stars(0), "0"), demo(stars(2), "2"), demo(stars(5), "5")]));
  ex(root, "states", "While setting: a hover preview (lighter accent), the committed value, and disabled (grey).", () => demoRow([demo(stars(3), "value"), demo(stars(4, { color: mix(ACC, "#ffffff", 0.35) }), "hover preview"), demo(stars(3, { color: "#c7c7c7", empty: "#dddddd" }), "disabled")]));
  ex(root, "sizes", "Small for inline, large for a focal rating.", () => demoRow([demo(stars(4, { size: 18 }), "small"), demo(stars(4, { size: 28 }), "medium"), demo(stars(4, { size: 40 }), "large")]));
  ex(root, "with a count", "A score beside the stars, as in a store listing.", () => { const r = frame({ mode: "HORIZONTAL", gap: 12, align: "CENTER" }); r.appendChild(stars(4)); r.appendChild(text("4.2", { size: 16 })); r.appendChild(text("(1,204)", { size: 14, color: FAINT })); return r; });
  ex(root, "read-only mini", "A tiny inline rating in a list row.", () => wListRow({ title: "Alto's Odyssey", sub: "game", trailing: "4.5", w: 360 }));
  pg.appendChild(root);
}
function mapBase(w, h) { const m = box(w, h, { fill: "#e9ecee" }); m.layoutMode = "NONE"; m.clipsContent = true; for (let i = 1; i * 60 < w; i++) { const v = frame({ fill: "#dfe3e6" }); v.resize(1, h); v.x = i * 60; m.appendChild(v); } for (let i = 1; i * 43 < h; i++) { const hz = frame({ fill: "#dfe3e6" }); hz.resize(w, 1); hz.y = i * 43; m.appendChild(hz); } const road = frame({ fill: "#cfd4d8" }); road.resize(w, 10); road.x = 0; road.y = Math.round(h * 0.55); road.rotation = 6; m.appendChild(road); return m; }
function mapPin(x, y, color) { const pin = svgRaw('<path d="M12 2a7 7 0 00-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 00-7-7z"/><circle cx="12" cy="9" r="2.5" fill="#ffffff"/>', { fill: color || ACC, size: 40 }); pin.x = x; pin.y = y; return pin; }
function buildMap(pg) {
  const root = board("Map", "map", "A muted map that lets the accent and the card lead. A single pin for a place, numbered pins for a set, a route for directions, and a flat info card for the selection.");
  ex(root, "pin and card", "One place: an accent pin and a flat info card at the bottom.", () => { const m = mapBase(360, 260); m.appendChild(mapPin(168, 86)); const info = frame({ mode: "VERTICAL", gap: 4, pad: 14, fill: "#000000" }); width(info, 360); info.x = 0; info.y = 196; info.appendChild(text("Pike Place Market", { size: 16, color: "#ffffff" })); info.appendChild(text("85 Pike St, Seattle", { size: 13, color: DSUB })); m.appendChild(info); return m; });
  ex(root, "multiple pins", "A result set: numbered pins, the selected one larger.", () => { const m = mapBase(360, 260); [[60, 60, "2"], [250, 100, "3"], [150, 150, "1"]].forEach(([x, y, n], i) => { const big = i === 2; const b = box(big ? 34 : 26, big ? 34 : 26, { fill: ACC }); b.layoutMode = "HORIZONTAL"; b.primaryAxisAlignItems = "CENTER"; b.counterAxisAlignItems = "CENTER"; b.cornerRadius = big ? 17 : 13; b.x = x; b.y = y; b.appendChild(text(n, { size: big ? 15 : 12, color: "#fff" })); m.appendChild(b); }); return m; });
  ex(root, "route", "Directions: an accent line between two end points.", () => { const m = mapBase(360, 260); const seg = (x, y, w2, rot) => { const l = frame({ fill: ACC }); l.resize(w2, 5); l.x = x; l.y = y; l.rotation = rot; m.appendChild(l); }; seg(60, 70, 140, -18); seg(185, 110, 120, 20); m.appendChild(mapPin(44, 44)); m.appendChild(mapPin(286, 120, "#1a1a1a")); return m; });
  ex(root, "with a search bar", "A field floats over the top; results drop below it.", () => { const m = mapBase(360, 260); m.appendChild(mapPin(168, 100)); const f = wField({ label: false, lead: "search", placeholder: "search here", w: 324 }); f.x = 18; f.y = 16; m.appendChild(f); return m; });
  ex(root, "controls", "", () => note("Zoom and locate controls sit at a corner as circle buttons; the accent marks the user's position with a dot and a soft ring. Keep the map muted, one accent, no decorative colour."));
  pg.appendChild(root);
}
function statusPill(label, color) { const r = frame({ mode: "HORIZONTAL", gap: 8, align: "CENTER" }); const d = frame({ fill: color }); d.resize(9, 9); d.cornerRadius = 4.5; r.appendChild(d); r.appendChild(text(label, { size: 14 })); return r; }
function statusBanner(o) { const r = frame({ mode: "HORIZONTAL", gap: 12, align: "CENTER", pad: [12, 16], fill: o.bg }); width(r, 460); const g = o.icon === "check" ? svgRaw('<path d="M5 13l4.5 4.5L19 8"/>', { stroke: o.ink, sw: 2.4, size: 18, cap: "square", join: "miter" }) : tryIcon(o.icon, o.ink, 18); if (g) r.appendChild(g); r.appendChild(grow(text(o.text, { size: 14, color: o.ink }))); if (o.action) r.appendChild(text(o.action, { size: 14, color: o.ink })); return r; }
function buildStatus(pg) {
  const root = board("Status", "status", "Quiet indicators of state: a presence dot, a connection banner, the system bar. Accent for active, the red accent for a problem, neutrals for the rest.");
  ex(root, "presence", "A dot and a word; intensity, not hue, separates the states.", () => demoRow([demo(statusPill("online", ACC), ""), demo(statusPill("away", "#9a9a9a"), ""), demo(statusPill("offline", "#d0d0d0"), "")]));
  ex(root, "in a list row", "Presence sits beside the name in a people list.", () => stack([wListRow({ title: "Albert Shum", sub: "online", avatar: "AS", w: 360 }), wListRow({ title: "Dana Lee", sub: "away", avatar: "DL", w: 360 })], 6));
  ex(root, "banners", "A full-width state message; success in the accent, a problem in the red accent.", () => stack([statusBanner({ bg: mix(ACC, "#ffffff", 0.85), ink: mix(ACC, "#000000", 0.2), icon: "check", text: "All changes synced." }), statusBanner({ bg: "#fbe3e0", ink: mix(RED, "#000000", 0.1), icon: "warning", text: "You are offline. Reconnecting.", action: "retry" })], 12));
  ex(root, "connection", "Signal and battery read as filled bars, not colour.", () => { const r = frame({ mode: "HORIZONTAL", gap: 16, align: "CENTER" }); const bars = (on) => { const b = frame({ mode: "HORIZONTAL", gap: 2, align: "MAX" }); [6, 9, 12, 15].forEach((h2, i) => { const bar = frame({ fill: i < on ? INK : "#d0d0d0" }); bar.resize(4, h2); b.appendChild(bar); }); return b; }; r.appendChild(bars(3)); r.appendChild(text("5G", { size: 13 })); r.appendChild(text("72%", { size: 13 })); return r; });
  ex(root, "status bar", "The thin bar at the top of a phone screen.", () => { const s = frame({ mode: "HORIZONTAL", justify: "SPACE_BETWEEN", align: "CENTER", pad: [8, 14], fill: "#000000" }); width(s, 320); s.appendChild(text("metropolis", { size: 11, color: DSUB })); const rr = frame({ mode: "HORIZONTAL", gap: 10, align: "CENTER" }); rr.appendChild(text("5G", { size: 11, color: DSUB })); rr.appendChild(text("9:41", { size: 11, color: DSUB })); s.appendChild(rr); return s; });
  pg.appendChild(root);
}
function tbtn(kind, ink) { ink = ink || INK; const b = box(48, 48, { stroke: ink, sw: 2 }); b.layoutMode = "NONE"; b.cornerRadius = 24; const g = svgRaw(kind === "prev" ? '<path d="M8 6v12M18 6l-8 6 8 6z"/>' : '<path d="M16 6v12M6 6l8 6-8 6z"/>', { fill: ink, stroke: ink, sw: 1, size: 22 }); g.x = 13; g.y = 13; b.appendChild(g); return b; }
function playCircle(playing, d) { d = d || 60; const c = box(d, d, { fill: ACC }); c.layoutMode = "NONE"; c.cornerRadius = d / 2; let g; if (playing) { g = svgRaw('<rect x="7" y="5" width="3.6" height="14"/><rect x="13.4" y="5" width="3.6" height="14"/>', { fill: "#ffffff", size: Math.round(d * 0.43) }); } else { g = svgRaw('<path d="M8 5v14l11-7z"/>', { fill: "#ffffff", size: Math.round(d * 0.43) }); } const gs = Math.round(d * 0.43); g.x = (d - gs) / 2; g.y = (d - gs) / 2; c.appendChild(g); return c; }
function scrubber(pct, w) { w = w || 420; const scr = box(w, 16, {}); scr.layoutMode = "NONE"; const tr = frame({ fill: "#d8d8d8" }); tr.resize(w, 4); tr.y = 6; const fl = frame({ fill: ACC }); fl.resize(Math.round(w * pct / 100), 4); fl.y = 6; const th = frame({ fill: ACC }); th.resize(12, 16); th.x = Math.round((w - 12) * pct / 100); scr.appendChild(tr); scr.appendChild(fl); scr.appendChild(th); return scr; }
function buildTransport(pg) {
  const root = board("Transport", "transport", "Media controls: previous, play or pause, next, over a scrubber with elapsed and remaining time. Circle buttons, an accent scrubber, the play action a filled accent circle.");
  ex(root, "full bar", null, () => {
    const col = frame({ mode: "VERTICAL", gap: 14 }); width(col, 420);
    col.appendChild(scrubber(42));
    const times = frame({ mode: "HORIZONTAL", justify: "SPACE_BETWEEN" }); width(times, 420); times.appendChild(text("1:12", { size: 12, color: SUB })); times.appendChild(text("-2:03", { size: 12, color: SUB }));
    const ctr = frame({ mode: "HORIZONTAL", gap: 28, justify: "CENTER", align: "CENTER" }); width(ctr, 420); ctr.appendChild(tbtn("prev")); ctr.appendChild(playCircle(false)); ctr.appendChild(tbtn("next"));
    col.appendChild(times); col.appendChild(ctr); return col;
  });
  ex(root, "play vs pause", "The centre button swaps the triangle for two bars while playing.", () => demoRow([demo(playCircle(false), "paused"), demo(playCircle(true), "playing")]));
  ex(root, "mini player", "A compact bar with art, title and a single play control.", () => { const r = frame({ mode: "HORIZONTAL", gap: 12, align: "CENTER", pad: [10, 12], fill: "#000000" }); width(r, 420); const art = box(44, 44, { fill: ACC }); const g = tryIcon("music", "#fff", 22); if (g) { art.layoutMode = "HORIZONTAL"; art.primaryAxisAlignItems = "CENTER"; art.counterAxisAlignItems = "CENTER"; art.appendChild(g); } r.appendChild(art); const tx = grow(frame({ mode: "VERTICAL", gap: 2 })); tx.appendChild(text("Get Lucky", { size: 15, color: "#fff" })); tx.appendChild(text("Daft Punk", { size: 12, color: DSUB })); r.appendChild(tx); r.appendChild(playCircle(true, 40)); return r; });
  ex(root, "states", "", () => note("Previous restarts the track, or skips back on a double press; next skips forward. Buffering shows an indeterminate scrubber. On a lock screen, the mini player carries art, title and the three controls."));
  pg.appendChild(root);
}

const COMPONENTS = [
  ["Button", buildButton], ["Toggle", buildToggle], ["Checkbox", buildCheckbox], ["Radio", buildRadio],
  ["Text field", buildTextField], ["Slider", buildSlider], ["Rating", buildRating], ["Tile", buildTile],
  ["List", buildList], ["Badge", buildBadge], ["Progress", buildProgress], ["Status", buildStatus],
  ["Picker", buildPicker], ["Autosuggest", buildAutosuggest], ["Date picker", buildDatetime],
  ["Dialog", buildDialog], ["Menu", buildMenu], ["App bar", buildAppBar], ["Toast", buildToast],
  ["Tooltip", buildTooltip], ["Pivot", buildPivot], ["Panorama", buildPanorama], ["Hub", buildHub],
  ["Map", buildMap], ["Transport", buildTransport], ["Breadcrumb", buildBreadcrumb], ["Expander", buildExpander],
];

/* ================= PATTERNS ================= */
var SCREEN_W = 320, SCREEN_IN = 272;
function screen(title) {
  const s = frame({ mode: "VERTICAL", gap: 0, fill: "#000000" }); width(s, SCREEN_W);
  const sb = frame({ mode: "HORIZONTAL", justify: "SPACE_BETWEEN", align: "CENTER", pad: [10, 20] }); width(sb, SCREEN_W);
  sb.appendChild(text("metropolis", { size: 11, color: FAINT })); sb.appendChild(text("9:41", { size: 11, color: FAINT }));
  s.appendChild(sb);
  const body = frame({ mode: "VERTICAL", gap: 18, pad: [24, 24] }); width(body, SCREEN_W);
  if (title) body.appendChild(text(title, { size: 36, weight: "light", color: "#ffffff" }));
  s.appendChild(body);
  return { s: s, body: body };
}
function explain(what, when, parts) {
  const c = frame({ mode: "VERTICAL", gap: 18 }); width(c, 440);
  const block = (h, b) => { const col = frame({ mode: "VERTICAL", gap: 4 }); col.appendChild(text(h, { size: 12, weight: "semibold", color: FAINT, ls: 4 })); col.appendChild(text(b, { size: 15, color: INK, lh: 155, w: 440 })); return col; };
  c.appendChild(block("what it is", what)); c.appendChild(block("when to use", when)); c.appendChild(block("components", parts));
  return c;
}
function patternCard(root, title, phoneNode, what, when, parts) {
  const c = card(title, null, 1120);
  const row = frame({ mode: "HORIZONTAL", gap: 56, align: "MIN" }); row.appendChild(phoneNode); row.appendChild(explain(what, when, parts)); c.appendChild(row); root.appendChild(c);
}
function buildPatterns(pg) {
  const root = frame({ name: "Patterns", mode: "VERTICAL", gap: 36, pad: 64, fill: BOARD });
  const head = frame({ mode: "VERTICAL", gap: 10 }); head.appendChild(eyebrow("patterns")); head.appendChild(text("patterns", { size: 56, weight: "light" })); head.appendChild(text("Components composed into whole screens, each with the reasoning behind it. Dark ground, type-led, one accent.", { size: 15, color: SUB, lh: 150, w: 760 })); root.appendChild(head);

  const si = screen("sign in");
  si.body.appendChild(wField({ label: "email", placeholder: "you@example.com", dark: true, w: SCREEN_IN }));
  si.body.appendChild(wField({ label: "password", value: "••••••••", dark: true, w: SCREEN_IN }));
  const go = btn("sign in", { variant: "primary" }); width(go, SCREEN_IN); go.primaryAxisAlignItems = "CENTER"; si.body.appendChild(go);
  si.body.appendChild(text("forgot password", { size: 13, color: ACC }));
  patternCard(root, "sign in", si.s, "A single-column form: two fields, one accent action, one text link for recovery.", "The entry point to an account. Keep it to the minimum fields and one clear primary action.", "text field, button, link button.");

  const se = screen("settings");
  const list = frame({ mode: "VERTICAL", gap: 0 }); width(list, SCREEN_IN);
  const rows = [["wi-fi", true], ["bluetooth", false], ["location", true], ["airplane mode", false]];
  rows.forEach(([n, on], i) => {
    const r = frame({ mode: "HORIZONTAL", justify: "SPACE_BETWEEN", align: "CENTER", pad: [15, 0] }); width(r, SCREEN_IN);
    r.appendChild(text(n, { size: 16, color: "#ffffff" })); r.appendChild(wToggle(on, { dark: true }));
    list.appendChild(r);
    if (i < rows.length - 1) { const d = frame({ fill: DLINE }); d.resize(SCREEN_IN, 1); list.appendChild(d); }
  });
  se.body.appendChild(list);
  patternCard(root, "settings list", se.s, "A stack of label-left, control-right rows divided by hairlines. Toggles change state instantly, with no save.", "For a flat set of device or account switches. Group long lists under accent section headers.", "list row, toggle, radio for single-choice rows.");

  patternCard(root, "start screen", startScreen(), "A grid of flat tiles with one wide anchor and a live peek tile; counts shown in-tile.", "The home of a tile-based app. Let colour and the grid carry hierarchy and keep to a single accent.", "tile, badge.");

  pg.appendChild(root);
}

/* ================= VARIABLES + THEMING ================= */
function rgbaOf(str) { const c = parseColor(str); return { r: c.color.r, g: c.color.g, b: c.color.b, a: c.opacity }; }
function clearVarCollections() { try { for (const c of figma.variables.getLocalVariableCollections()) { if (/^Metropolis /.test(c.name)) c.remove(); } } catch (e) {} }
function buildVariables() {
  if (!figma.variables) return;
  clearVarCollections();
  const col = figma.variables.createVariableCollection("Metropolis colour");
  const dark = col.modes[0].modeId; col.renameMode(dark, "Dark"); const light = col.addMode("Light");
  const cvar = (name, d, l) => { const v = figma.variables.createVariable(name, col, "COLOR"); v.setValueForMode(dark, rgbaOf(d)); v.setValueForMode(light, rgbaOf(l)); return v; };
  VARS.accent = cvar("accent", ACC, ACC);
  const dk = T.color.dark || {}, lt = T.color.light || {};
  ["bg", "fg", "subtle", "faint", "chrome", "line"].forEach((k) => { if (dk[k] && lt[k] && String(dk[k]).indexOf("var(") < 0 && String(dk[k]).indexOf("color-mix") < 0) VARS[k] = cvar(k, dk[k], lt[k]); });
  const acol = figma.variables.createVariableCollection("Metropolis accents"); const am = acol.modes[0].modeId; acol.renameMode(am, "Palette");
  Object.entries(T.color.accents).forEach(([n, hex]) => { const v = figma.variables.createVariable(n, acol, "COLOR"); v.setValueForMode(am, rgbaOf(hex)); });
  const scol = figma.variables.createVariableCollection("Metropolis scale"); const sm = scol.modes[0].modeId; scol.renameMode(sm, "Scale");
  const fvar = (name, val) => { const v = figma.variables.createVariable(name, scol, "FLOAT"); v.setValueForMode(sm, val); };
  fvar("unit", 20); fvar("margin", 24); fvar("radius", 0);
  [["caption", 13], ["body", 16], ["sub", 20], ["title", 32], ["header", 42], ["display", 72]].forEach(([n, s]) => fvar("type/" + n, s));
}
function boundSwatch(label, v, hex) {
  const col = frame({ mode: "VERTICAL", gap: 8 }); width(col, 150);
  const sw = frame({ stroke: LINE, sw: 1 }); sw.resize(150, 92);
  try { sw.fills = [figma.variables.setBoundVariableForPaint(solid(hex), "color", v)]; } catch (e) { sw.fills = [solid(hex)]; }
  col.appendChild(sw); col.appendChild(text(label, { size: 13.5, weight: "semibold" }));
  return col;
}

/* ================= LIBRARY (component sets) ================= */
function vset(parent, name, grid, colW, rowH) {
  colW = colW || 180; rowH = rowH || 72; const comps = [];
  grid.forEach((row, ri) => row.forEach((d, ci) => { if (!d) return; let c; try { c = figma.createComponentFromNode(d.node); } catch (e) { return; } try { c.name = d.name; c.x = ci * colW; c.y = ri * rowH; } catch (e) {} comps.push(c); }));
  if (!comps.length) return null;
  let set; try { set = figma.combineAsVariants(comps, parent); } catch (e) { return null; }
  try { set.name = name; set.cornerRadius = 0; } catch (e) {}
  return set;
}
function linkText(label, target, o) { o = o || {}; const t = text(label, o); if (target) { try { t.setRangeHyperlink(0, String(label).length, { type: "NODE", value: target.id }); } catch (e) {} } return t; }
function chunk(arr, n) { const out = []; for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n)); return out; }
function buildHowToLibrary(pg, frames) {
  figma.currentPage = pg;
  const board = pg.children[0];
  const toBoard = board && board.layoutMode === "VERTICAL";
  const host = toBoard ? board : pg;

  // section header
  const hdr = frame({ mode: "VERTICAL", gap: 8 });
  hdr.appendChild(text("component library", { size: 44, weight: "light" }));
  hdr.appendChild(text("Every control as a component set, grouped in one container. Drag one in, then set its properties from the panel on the right. Click a title to jump to that component's page.", { size: 15, color: SUB, lh: 150, w: 1000 }));
  if (toBoard) host.appendChild(hdr); else { hdr.x = 64; hdr.y = (board ? board.y + board.height : 0) + 90; pg.appendChild(hdr); }

  // the container that holds every component set, with spacing between them
  const PAD = 40, W = 1120, GAP = 70;
  const lib = frame({ fill: SURF, stroke: LINE, sw: 1 });
  let y = PAD;
  const place = (set, label, pageName) => {
    const t = linkText(label, frames[pageName], { size: 18, weight: "semibold", color: ACC }); t.x = PAD; t.y = y; lib.appendChild(t);
    if (!set) { y += 60; return; }
    try { set.x = PAD; set.y = y + 34; y = y + 34 + Math.max(50, set.height) + GAP; } catch (e) { y += 200; }
  };
  const S4 = ["default", "hover", "pressed", "disabled"];
  place(vset(lib, "button", ["primary", "secondary", "link"].map((tp) => S4.map((st) => ({ name: "type=" + tp + ", state=" + st, node: btn(tp === "link" ? "link" : (tp === "primary" ? "save" : "cancel"), { variant: tp, state: st }) }))), 180, 62), "button", "Button");
  place(vset(lib, "toggle", ["off", "on"].map((v) => S4.map((st) => ({ name: "value=" + v + ", state=" + st, node: wToggle(v === "on", { state: st }) }))), 94, 48), "toggle", "Toggle");
  place(vset(lib, "checkbox", ["unchecked", "checked", "indeterminate"].map((v) => S4.map((st) => ({ name: "value=" + v + ", state=" + st, node: wCheck(v === "checked", { state: st, indeterminate: v === "indeterminate" }) }))), 72, 48), "checkbox", "Checkbox");
  place(vset(lib, "radio", ["unselected", "selected"].map((v) => S4.map((st) => ({ name: "value=" + v + ", state=" + st, node: wRadio(v === "selected", { state: st }) }))), 72, 48), "radio", "Radio");
  place(vset(lib, "text field", chunk(["default", "hover", "focus", "disabled", "error"].map((st) => ({ name: "state=" + st, node: wField({ label: false, w: 240, placeholder: st, value: st === "focus" ? "typing" : undefined, state: (st === "hover" || st === "focus") ? st : undefined, disabled: st === "disabled", error: st === "error" ? " " : undefined }) })), 3), 262, 70), "text field", "Text field");
  place(vset(lib, "slider", [S4.map((st) => ({ name: "state=" + st, node: wSlider({ pct: 50, state: st, w: 200 }) }))], 232, 46), "slider", "Slider");
  place(vset(lib, "rating", [["0", "3", "5"].map((n) => ({ name: "value=" + n, node: stars(parseInt(n, 10)) }))], 180, 44), "rating", "Rating");
  place(vset(lib, "tile", [S4.map((st) => ({ name: "state=" + st, node: wTile({ label: "mail", icon: "mail", state: st }) }))], 134, 134), "tile", "Tile");
  place(vset(lib, "list row", chunk(["default", "hover", "pressed", "selected", "disabled"].map((st) => ({ name: "state=" + st, node: wListRow({ title: "Albert Shum", sub: "design lead", icon: "mail", state: st, w: 300 }) })), 3), 320, 86), "list row", "List");
  place(vset(lib, "badge", [[{ name: "type=count", node: wBadge({ count: 4 }) }, { name: "type=dot", node: wBadge({ dot: true }) }]], 60, 40), "badge", "Badge");
  try { const t = linkText("progress", frames["Progress"], { size: 18, weight: "semibold", color: ACC }); t.x = PAD; t.y = y; lib.appendChild(t); const pr = makeComponent("progress/bar", wProgress({ pct: 62, w: 240 })); pr.x = PAD; pr.y = y + 34; lib.appendChild(pr); y += 34 + 24 + GAP; } catch (e) {}
  lib.resize(W, Math.max(y - GAP + PAD, 120));
  if (toBoard) host.appendChild(lib); else { lib.x = 64; lib.y = hdr.y + 150; pg.appendChild(lib); }

  // page index
  const idxCard = card("jump to a page", "Click any name to open that page directly.", 1120);
  const idx = frame({ mode: "HORIZONTAL", gap: 20, wrap: true }); width(idx, 1040);
  ["Foundations", "Icons"].concat(COMPONENTS.map((c) => c[0])).concat(["Patterns"]).forEach((n) => { idx.appendChild(linkText(n.toLowerCase(), frames[n], { size: 15, color: ACC })); });
  idxCard.appendChild(idx);
  if (toBoard) host.appendChild(idxCard); else { idxCard.x = 64; idxCard.y = lib.y + lib.height + 60; pg.appendChild(idxCard); }
}

/* ================= HOW TO USE ================= */
function buildHowTo(pg) {
  const root = frame({ name: "How to use", mode: "VERTICAL", gap: 32, pad: 64, fill: BOARD });
  const head = frame({ mode: "VERTICAL", gap: 10 });
  head.appendChild(eyebrow("guide"));
  head.appendChild(text("how to use this kit", { size: 56, weight: "light" }));
  head.appendChild(text("Metropolis is a flat, square, one-accent system inspired by Metro. Here is how the file is organised and how to work with it.", { size: 15, color: SUB, lh: 150, w: 820 }));
  root.appendChild(head);
  const addCard = (t, d, lines) => { const c = card(t, d, 1120); c.appendChild(bulletList(lines, 1000)); root.appendChild(c); };
  addCard("the pages", "Read top to bottom in the pages panel.", ["Cover: the mark and the one-line promise.", "Foundations: colour, type, grid, the brand mark, platform guidance and the theme variables.", "Icons: 141 icons, each a component with a line or circle type.", "A page per component, each with states and in-context examples.", "Patterns: components composed into whole screens, with the reasoning.", "This guide also carries the component library and a jump-to-a-page index at the foot.", "Click a library title or an index name to open that page directly."]);
  addCard("variables and theming", "Three variable collections drive the theme.", ["Metropolis colour has two modes, Dark and Light. Select a frame and switch its mode in the right panel to preview either theme.", "Metropolis accents holds the ten accents as a palette.", "Metropolis scale holds the unit, radius and type sizes as numbers.", "To rebrand, change the accent variable; to retheme, edit the Dark or Light values."]);
  addCard("components", "The Library page and the Assets panel.", ["Drag a component in, then set its properties (type, state, value) from the panel on the right.", "Controls are built with auto-layout, so labels and fields resize with their content.", "Icons are under icon/<name> with a line/circle type; the brand mark is under brand/logo."]);
  addCard("tokens in code", "Design and code share one source.", ["The repo ships dist/ token files: CSS custom properties, SCSS, JS and JSON.", "A CDN build is available for drop-in use on the web.", "The same names used here (accent, bg, fg, unit, radius, type sizes) map one to one to the code tokens.", "Source and docs: github.com/rohanpaldesign/metropolis"]);
  addCard("for developers", "What you need to build with it.", ["Install: copy dist/ into your project, or link the CDN build pinned to a version.", "Import tokens: metropolis.tokens.css for custom properties, the SCSS or JS variants, or the JSON for tooling.", "Theme: dark is the default; set data-theme=\"light\" on the root to switch, matching the Figma colour modes.", "Icons: an inline SVG set; names match the icon/ components here.", "Components map to the Library names; build from the same tokens so design and code stay in step.", "Changelog and versions live in the repo; pin a version for stability."]);
  addCard("principles", "When in doubt, these decide.", ["One accent per view, carrying the single primary action.", "Flat and square: no shadows, no gradients, radius 0 (the radio is the one circle).", "Type leads: size sets hierarchy, not weight or borders.", "Generous targets on touch, designed hover and focus on web and desktop."]);
  addCard("publishing", "You do the final step.", ["Publish this file as a Figma Library from the Assets panel to share the components and styles across files.", "Publishing a library needs a paid or organisation Figma plan.", "After publishing, updates you make here can be pushed to everyone who uses the library."]);
  pg.appendChild(root);
}

/* ================= RUN ================= */
async function main() {
  await loadFonts();
  clearStyles();
  const order = ["Cover", "How to use", "Foundations", "Icons"].concat(COMPONENTS.map((c) => c[0])).concat(["Patterns"]);
  const report = { ok: [], fail: [] };
  const step = (n, fn) => { try { fn(); report.ok.push(n); } catch (e) { report.fail.push(n + ": " + (e && e.message || e)); } };
  step("variables", () => buildVariables());
  const P = {}; order.forEach((n) => { P[n] = page(n); clearPage(P[n]); });

  step("cover", () => buildCover(P.Cover));
  step("how to use", () => buildHowTo(P["How to use"]));
  step("foundations", () => buildFoundations(P.Foundations));
  step("icons", () => buildIcons(P.Icons));
  COMPONENTS.forEach(([name, fn]) => step(name.toLowerCase(), () => fn(P[name])));
  step("patterns", () => buildPatterns(P.Patterns));
  const frames = {};
  ["Foundations", "Icons"].concat(COMPONENTS.map((c) => c[0])).concat(["Patterns"]).forEach((n) => { try { if (P[n] && P[n].children[0]) frames[n] = P[n].children[0]; } catch (e) {} });
  step("library", () => buildHowToLibrary(P["How to use"], frames));

  for (const p of ANIM) { await loopAnimate(p.a, p.b, p.dur, p.delay); }
  figma.currentPage = P.Cover;
  // reorder pages to the intended sequence
  try { order.forEach((n) => { const p = figma.root.children.find((c) => c.name === n); if (p) figma.root.appendChild(p); }); } catch (e) {}
  // drop the old aggregate Components page and the default empty page
  try { for (const name of ["Components", "Library", "Page 1"]) { const d = figma.root.children.find((c) => c.name === name && c !== figma.currentPage && (name === "Page 1" ? c.children.length === 0 : true)); if (d && figma.root.children.length > 1) d.remove(); } } catch (e) {}

  console.log("Metropolis kit:", JSON.stringify(report, null, 2));
  figma.notify("Metropolis kit: " + report.ok.length + " ok" + (report.fail.length ? ", " + report.fail.length + " failed (see console)" : ""));
  return report;
}

await main();
