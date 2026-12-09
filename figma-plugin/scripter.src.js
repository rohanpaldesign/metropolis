/* Metropolis kit builder - generator (shared by Scripter and the dev plugin).
   Builds Cover, Foundations, Icons, Components, Patterns as a documented kit:
   titled cards, labelled swatches, a type specimen, an icon grid with captions,
   component state captions, and framed pattern screens. Idempotent: it clears
   the five pages and its own styles first, so re-running replaces, not stacks.
   Styled to the system: flat, square (radius 0), one accent, light display type. */

const T = MP_DATA.tokens;
const ICONS = MP_DATA.icons;
const ACC = T.color.accent;
const INK = "#1a1a1a";
const SUB = "#6b6b6b";
const FAINT = "#9a9a9a";
const LINE = "#e6e6e6";
const SURF = "#ffffff";
const BOARD = "#f5f5f5";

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
  if (m) {
    const p = m[1].split(",").map((s) => parseFloat(s.trim()));
    return { color: { r: p[0] / 255, g: p[1] / 255, b: p[2] / 255 }, opacity: p[3] === undefined ? 1 : p[3] };
  }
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
    for (const fam of families) {
      for (const st of want[w]) {
        try { await figma.loadFontAsync({ family: fam, style: st }); picked = { family: fam, style: st }; break; } catch (e) {}
      }
      if (picked) break;
    }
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
    f.primaryAxisSizingMode = "AUTO";
    f.counterAxisSizingMode = "AUTO";
    if (o.align) f.counterAxisAlignItems = o.align;
    if (o.justify) f.primaryAxisAlignItems = o.justify;
    if (o.wrap) f.layoutWrap = "WRAP";
  }
  if (o.name) f.name = o.name;
  return f;
}
/* fix a frame's main-size while auto-layout keeps the cross-size */
function width(f, w) {
  if (f.layoutMode === "VERTICAL") f.counterAxisSizingMode = "FIXED";
  else if (f.layoutMode === "HORIZONTAL") f.primaryAxisSizingMode = "FIXED";
  f.resize(w, Math.max(1, f.height));
  return f;
}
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
function page(name) {
  let p = figma.root.children.find((c) => c.name === name);
  if (!p) { p = figma.createPage(); p.name = name; }
  return p;
}
function clearPage(pg) { for (const ch of [...pg.children]) ch.remove(); }
function clearStyles() {
  try { for (const s of figma.getLocalPaintStyles()) if (/^(Accent|Neutral)\//.test(s.name)) s.remove(); } catch (e) {}
  try { for (const s of figma.getLocalTextStyles()) if (/^Type\//.test(s.name)) s.remove(); } catch (e) {}
}

/* ---------- documentation building blocks ---------- */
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
function row(gap, align) { return frame({ mode: "HORIZONTAL", gap: gap == null ? 24 : gap, align: align || "MIN", wrap: true }); }
function swatch(name, hex, usage) {
  const col = frame({ mode: "VERTICAL", gap: 10, name: name });
  width(col, 150);
  const chip = frame({ fill: hex, stroke: isDark(hex) ? "#2a2a2a" : LINE, sw: 1 });
  chip.resize(150, 92);
  col.appendChild(chip);
  const meta = frame({ mode: "VERTICAL", gap: 2 });
  meta.appendChild(text(name, { size: 13.5, weight: "semibold" }));
  meta.appendChild(text(String(hex).toLowerCase(), { size: 12, color: SUB }));
  if (usage) meta.appendChild(text(usage, { size: 11.5, color: FAINT }));
  col.appendChild(meta);
  return col;
}
function specimen(compName, node, caption) {
  const col = frame({ mode: "VERTICAL", gap: 12, align: "MIN" });
  const c = figma.createComponent();
  c.name = compName; c.layoutMode = "HORIZONTAL"; c.primaryAxisSizingMode = "AUTO"; c.counterAxisSizingMode = "AUTO"; c.fills = [];
  c.appendChild(node);
  col.appendChild(c);
  col.appendChild(text(caption, { size: 12, color: FAINT }));
  return col;
}

/* ---------- cover ---------- */
function buildCover(pg) {
  const rootH = box(1280, 720, { fill: "#000000", gap: 0 });
  rootH.layoutMode = "HORIZONTAL"; rootH.name = "Cover";
  const bar = frame({ fill: ACC }); bar.resize(16, 720); bar.layoutAlign = "STRETCH";
  rootH.appendChild(bar);
  const content = frame({ mode: "VERTICAL", gap: 0, pad: 96, justify: "SPACE_BETWEEN" });
  content.layoutGrow = 1; content.layoutAlign = "STRETCH"; content.primaryAxisSizingMode = "FIXED";
  const top = frame({ mode: "VERTICAL", gap: 14 });
  top.appendChild(eyebrow("design system"));
  top.appendChild(text("metropolis", { size: 148, weight: "light", color: "#ffffff" }));
  top.appendChild(text("inspired by Metro. flat, square, one accent, type that leads.", { size: 22, color: "#cfcfcf" }));
  const bottom = frame({ mode: "HORIZONTAL", gap: 36 });
  ["figma kit", "v1.0.0", "github.com/rohanpaldesign/metropolis"].forEach((s, i) => bottom.appendChild(text(s, { size: 15, color: i === 0 ? ACC : FAINT })));
  content.appendChild(top);
  content.appendChild(bottom);
  rootH.appendChild(content);
  pg.appendChild(rootH);
}

/* ---------- foundations ---------- */
function buildFoundations(pg) {
  const rootPad = frame({ name: "Foundations", mode: "VERTICAL", gap: 44, pad: 64, fill: BOARD });
  rootPad.appendChild(text("foundations", { size: 56, weight: "light" }));

  // accents
  const accCard = card("colour / accents", "One accent carries the whole system. These are the ten it ships with; swap --accent to rebrand.", 1120);
  const accRow = row(20); width(accRow, 1060);
  Object.entries(T.color.accents).forEach(([n, hex]) => {
    try { const s = figma.createPaintStyle(); s.name = "Accent/" + n; s.paints = [solid(hex)]; } catch (e) {}
    accRow.appendChild(swatch(n, hex));
  });
  accCard.appendChild(accRow);
  rootPad.appendChild(accCard);

  // neutrals (dark + light)
  const usage = { bg: "page background", fg: "primary text", subtle: "secondary text", faint: "disabled / hints", chrome: "raised surfaces", line: "hairlines / borders" };
  ["dark", "light"].forEach((mode) => {
    const nCard = card("colour / neutrals (" + mode + ")", mode === "dark" ? "The default theme. Near-black ground, bright ink." : "The light theme. Paper ground, dark ink.", 1120);
    const nRow = row(20); width(nRow, 1060);
    Object.entries(T.color[mode] || {}).forEach(([k, v]) => {
      if (k.indexOf("-fallback") >= 0 || String(v).indexOf("var(") >= 0 || String(v).indexOf("color-mix") >= 0) return;
      try { const s = figma.createPaintStyle(); s.name = "Neutral/" + mode + "/" + k; s.paints = [solid(v)]; } catch (e) {}
      nRow.appendChild(swatch(k, v, usage[k] || ""));
    });
    nCard.appendChild(nRow);
    rootPad.appendChild(nCard);
  });

  // type
  const tCard = card("type", "Segoe UI, mostly Light. Size does the shouting, not weight. Each style is saved so you can apply it from the text panel.", 1120);
  const ramp = [["display", 72, "light", "hero moments, one per screen"], ["header", 42, "light", "page titles"], ["title", 32, "light", "section titles"], ["sub", 20, "light", "lead-ins, large labels"], ["body", 16, "regular", "running text"], ["caption", 13, "regular", "metadata, hints"]];
  const tCol = frame({ mode: "VERTICAL", gap: 22 });
  ramp.forEach(([name, size, weight, use]) => {
    try { const ts = figma.createTextStyle(); ts.name = "Type/" + name; ts.fontName = FONTS[weight]; ts.fontSize = size; } catch (e) {}
    const r = frame({ mode: "HORIZONTAL", gap: 32, align: "CENTER", justify: "SPACE_BETWEEN" }); width(r, 1060);
    r.appendChild(text("Metropolis", { size: size, weight: weight }));
    const spec = frame({ mode: "VERTICAL", gap: 2, align: "MAX" });
    spec.appendChild(text(name + " / " + size + "px / " + weight, { size: 13, weight: "semibold", color: SUB }));
    spec.appendChild(text(use, { size: 12, color: FAINT }));
    r.appendChild(spec);
    tCol.appendChild(r);
  });
  tCard.appendChild(tCol);
  rootPad.appendChild(tCard);

  // grid & motion
  const gCard = card("grid, shape & motion", "A 20px unit, square corners, and quick easing. The restraint is the brand.", 1120);
  const gRow = row(40);
  const chipSpec = (node, label, sub) => { const col = frame({ mode: "VERTICAL", gap: 10, align: "MIN" }); col.appendChild(node); col.appendChild(text(label, { size: 13, weight: "semibold" })); col.appendChild(text(sub, { size: 12, color: FAINT })); return col; };
  const unit = frame({ fill: ACC }); unit.resize(20, 20);
  const unitWrap = frame({ mode: "HORIZONTAL", gap: 4 }); for (let i = 0; i < 4; i++) { const u = frame({ fill: i % 2 ? "#d8d8d8" : ACC }); u.resize(20, 20); unitWrap.appendChild(u); }
  gRow.appendChild(chipSpec(unitWrap, "unit / 20px", "spacing steps are multiples"));
  const sq = frame({ stroke: INK, sw: 2 }); sq.resize(72, 72);
  gRow.appendChild(chipSpec(sq, "radius / 0", "every corner is square"));
  const mo = frame({ mode: "VERTICAL", gap: 4 }); mo.appendChild(text("fast 120ms", { size: 14 })); mo.appendChild(text("normal 240ms", { size: 14 })); mo.appendChild(text("page 360ms", { size: 14 }));
  gRow.appendChild(chipSpec(mo, "motion", "ease-out, no bounce"));
  gCard.appendChild(gRow);
  rootPad.appendChild(gCard);

  pg.appendChild(rootPad);
}

/* ---------- icons ---------- */
function iconSvg(ic) {
  const fill = ic.f ? INK : "none";
  const stroke = ic.f ? "none" : INK;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="' + fill +
    '" stroke="' + stroke + '" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">' + ic.s + "</svg>";
}
function buildIcons(pg) {
  const rootPad = frame({ name: "Icons", mode: "VERTICAL", gap: 28, pad: 64, fill: BOARD });
  const head = frame({ mode: "VERTICAL", gap: 8 });
  head.appendChild(text("icons", { size: 56, weight: "light" }));
  head.appendChild(text(ICONS.length + " icons, drawn on a 24px grid at 1.6 stroke. Each is a component named icon/<name>.", { size: 14, color: SUB }));
  rootPad.appendChild(head);

  const grid = frame({ mode: "HORIZONTAL", gap: 10, wrap: true, fill: SURF, stroke: LINE, sw: 1, pad: 24 });
  width(grid, 1120);
  ICONS.forEach((ic) => {
    const cell = frame({ mode: "VERTICAL", gap: 10, align: "CENTER", pad: [14, 6] });
    width(cell, 100);
    const b = box(64, 64, { stroke: LINE, sw: 1, fill: SURF });
    try {
      const node = figma.createNodeFromSvg(iconSvg(ic));
      const comp = figma.createComponentFromNode(node);
      comp.name = "icon/" + ic.n;
      b.appendChild(comp);
    } catch (e) {
      const comp = figma.createComponent(); comp.name = "icon/" + ic.n; comp.resize(24, 24); b.appendChild(comp);
    }
    cell.appendChild(b);
    cell.appendChild(text(ic.n, { size: 11, color: FAINT }));
    grid.appendChild(cell);
  });
  rootPad.appendChild(grid);
  pg.appendChild(rootPad);
}

/* ---------- components ---------- */
function buildComponents(pg) {
  const rootPad = frame({ name: "Components", mode: "VERTICAL", gap: 40, pad: 64, fill: BOARD });
  rootPad.appendChild(text("components", { size: 56, weight: "light" }));

  const place = (c, specs) => { const r = row(40, "MIN"); specs.forEach((s) => r.appendChild(s)); c.appendChild(r); rootPad.appendChild(c); };

  // buttons
  const btn = (accent) => { const f = frame({ mode: "HORIZONTAL", pad: [11, 20], fill: accent ? ACC : null, stroke: accent ? null : INK, sw: 2 }); f.appendChild(text("button", { size: 16, color: accent ? "#ffffff" : INK })); return f; };
  place(card("buttons", "Outline is the default. One accent fill per view, for the single primary action. Tertiary actions are links.", 1120), [
    specimen("button/outline", btn(false), "outline / default"),
    specimen("button/accent", btn(true), "accent / primary"),
    specimen("button/link", text("link button", { size: 16, color: ACC }), "link / tertiary"),
  ]);

  // toggle
  const toggle = (on) => { const w = box(54, 24, { fill: on ? ACC : null }); w.layoutMode = "NONE"; if (!on) { w.strokes = [solid(INK)]; w.strokeWeight = 2; } const thumb = frame({ fill: on ? "#ffffff" : INK }); thumb.resize(14, 14); thumb.x = on ? 36 : 4; thumb.y = 5; w.appendChild(thumb); return w; };
  place(card("toggle", "A hard rectangle that fills with the accent when on. No rounded pill.", 1120), [
    specimen("toggle/on", toggle(true), "on"),
    specimen("toggle/off", toggle(false), "off"),
  ]);

  // checkbox + radio
  const check = (on) => { const b = box(22, 22, { fill: on ? ACC : null, stroke: on ? null : INK, sw: 2 }); b.layoutMode = "NONE"; if (on) { try { const tick = figma.createNodeFromSvg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4.5 4.5L19 8"/></svg>'); tick.x = 3; tick.y = 3; b.appendChild(tick); } catch (e) {} } return b; };
  place(card("checkbox", "Square, filled when checked, with a thin white tick.", 1120), [
    specimen("checkbox/on", check(true), "checked"),
    specimen("checkbox/off", check(false), "unchecked"),
  ]);
  const radio = (on) => { const ring = box(22, 22, { stroke: on ? ACC : INK, sw: 2 }); ring.layoutMode = "NONE"; ring.cornerRadius = 11; if (on) { const dot = frame({ fill: ACC }); dot.resize(8, 8); dot.cornerRadius = 4; dot.x = 7; dot.y = 7; ring.appendChild(dot); } return ring; };
  place(card("radio", "The one round shape in the kit, because a radio has to read as single-choice.", 1120), [
    specimen("radio/on", radio(true), "selected"),
    specimen("radio/off", radio(false), "unselected"),
  ]);

  // input
  const input = (focus) => { const f = frame({ mode: "HORIZONTAL", pad: [11, 14], stroke: focus ? ACC : INK, sw: 2, align: "CENTER" }); width(f, 260); f.appendChild(text(focus ? "typing" : "you@example.com", { size: 16, color: focus ? INK : "#999" })); return f; };
  place(card("input", "A 2px rule that turns accent on focus. Label sits above, never inside.", 1120), [
    specimen("input/default", input(false), "default"),
    specimen("input/focus", input(true), "focus"),
  ]);

  // slider
  const slider = () => { const hold = box(220, 28, {}); hold.layoutMode = "NONE"; const track = frame({ fill: "#cccccc" }); track.resize(220, 4); track.y = 12; const fillt = frame({ fill: ACC }); fillt.resize(120, 4); fillt.y = 12; const thumb = frame({ fill: ACC }); thumb.resize(14, 28); thumb.x = 116; hold.appendChild(track); hold.appendChild(fillt); hold.appendChild(thumb); return hold; };
  place(card("slider", "A thin track, an accent fill to the left of a tall square thumb.", 1120), [specimen("slider/default", slider(), "default")]);

  // tiles
  const tile = (w2, label, glyph) => { const t = box(w2, 110, { fill: ACC, justify: "MAX", align: "MIN" }); t.layoutMode = "VERTICAL"; t.paddingLeft = t.paddingTop = t.paddingBottom = t.paddingRight = 14; t.appendChild(text(label, { size: 16, color: "#ffffff" })); return t; };
  place(card("tiles", "Metro's signature. Flat accent squares that group into a start screen.", 1120), [
    specimen("tile/small", tile(110, "mail"), "small 1x1"),
    specimen("tile/wide", tile(234, "calendar"), "wide 2x1"),
  ]);

  // list row
  const listRow = () => { const r = frame({ mode: "HORIZONTAL", gap: 14, align: "CENTER", pad: [0, 2] }); width(r, 320); const ava = box(48, 48, { fill: ACC }); ava.appendChild(text("AS", { size: 15, color: "#fff" })); const tx = frame({ mode: "VERTICAL", gap: 2 }); tx.appendChild(text("Albert Shum", { size: 16 })); tx.appendChild(text("design lead", { size: 13, color: SUB })); r.appendChild(ava); r.appendChild(tx); return r; };
  place(card("list row", "Left-aligned, generous height, type-led. Avatars are square.", 1120), [specimen("list/row", listRow(), "default")]);

  // badge + progress
  const badge = () => { const b = box(26, 26, { fill: ACC }); b.cornerRadius = 13; b.appendChild(text("4", { size: 13, color: "#fff" })); return b; };
  const bar = () => { const hold = box(260, 6, {}); hold.layoutMode = "NONE"; const t = frame({ fill: "#d8d8d8" }); t.resize(260, 6); const f = frame({ fill: ACC }); f.resize(160, 6); hold.appendChild(t); hold.appendChild(f); return hold; };
  place(card("badge & progress", "Small accent accents: a count badge and a determinate bar.", 1120), [
    specimen("badge/count", badge(), "count badge"),
    specimen("progress/bar", bar(), "progress 62%"),
  ]);

  pg.appendChild(rootPad);
}

/* ---------- patterns ---------- */
function phone(title, buildBody) {
  const device = frame({ mode: "VERTICAL", gap: 0, fill: "#000000" });
  width(device, 300);
  const status = frame({ mode: "HORIZONTAL", gap: 0, pad: [10, 18], justify: "SPACE_BETWEEN" }); stretchW(status);
  status.appendChild(text("metropolis", { size: 11, color: FAINT }));
  status.appendChild(text("9:41", { size: 11, color: FAINT }));
  device.appendChild(status);
  const body = frame({ mode: "VERTICAL", gap: 18, pad: [22, 20] }); stretchW(body);
  body.appendChild(text(title, { size: 34, weight: "light", color: "#ffffff" }));
  buildBody(body);
  device.appendChild(body);
  return device;
}
function stretchW(n) { n.layoutAlign = "STRETCH"; n.counterAxisSizingMode = "FIXED"; return n; }
function pField(label) { const col = frame({ mode: "VERTICAL", gap: 6 }); stretchW(col); col.appendChild(text(label, { size: 12, color: "#9a9a9a" })); const b = frame({ mode: "HORIZONTAL", pad: [11, 12], fill: "#1a1a1a", stroke: "#3a3a3a", sw: 2 }); stretchW(b); b.appendChild(text(label === "password" ? "........" : "you@example.com", { size: 15, color: "#777" })); col.appendChild(b); return col; }
function pButton(label) { const b = frame({ mode: "HORIZONTAL", justify: "CENTER", align: "CENTER", pad: [12, 0], fill: ACC }); stretchW(b); b.appendChild(text(label, { size: 16, color: "#ffffff" })); return b; }
function pToggleRow(label, on) { const r = frame({ mode: "HORIZONTAL", justify: "SPACE_BETWEEN", align: "CENTER", pad: [8, 0] }); stretchW(r); r.appendChild(text(label, { size: 16, color: "#ffffff" })); const w = box(48, 22, { fill: on ? ACC : null }); w.layoutMode = "NONE"; if (!on) { w.strokes = [solid("#555")]; w.strokeWeight = 2; } const th = frame({ fill: "#fff" }); th.resize(12, 12); th.x = on ? 32 : 4; th.y = 5; w.appendChild(th); r.appendChild(w); return r; }

function buildPatterns(pg) {
  const rootPad = frame({ name: "Patterns", mode: "VERTICAL", gap: 28, pad: 64, fill: BOARD });
  const head = frame({ mode: "VERTICAL", gap: 8 });
  head.appendChild(text("patterns", { size: 56, weight: "light" }));
  head.appendChild(text("Components composed into real screens. Dark ground, type-led, one accent.", { size: 14, color: SUB }));
  rootPad.appendChild(head);

  const board = frame({ mode: "HORIZONTAL", gap: 40, align: "MIN", wrap: true });

  const withCaption = (title, node) => { const col = frame({ mode: "VERTICAL", gap: 14, align: "MIN" }); col.appendChild(node); col.appendChild(text(title, { size: 13, weight: "semibold", color: SUB })); return col; };

  const signin = phone("sign in", (b) => { b.appendChild(pField("email")); b.appendChild(pField("password")); const sp = frame({}); sp.resize(1, 4); b.appendChild(sp); b.appendChild(pButton("sign in")); b.appendChild(text("forgot password", { size: 13, color: ACC })); });
  board.appendChild(withCaption("sign in", signin));

  const settings = phone("settings", (b) => { b.appendChild(pToggleRow("wi-fi", true)); b.appendChild(pToggleRow("bluetooth", false)); b.appendChild(pToggleRow("location", true)); b.appendChild(pToggleRow("airplane mode", false)); });
  board.appendChild(withCaption("settings list", settings));

  const home = phone("start", (b) => {
    const grid = frame({ mode: "HORIZONTAL", gap: 10, wrap: true }); stretchW(grid);
    const names = ["mail", "calendar", "photos", "store", "people", "maps"];
    names.forEach((n, i) => { const w = i === 0 ? 234 : 112; const t = box(w, 112, { fill: ACC, justify: "MAX", align: "MIN" }); t.layoutMode = "VERTICAL"; t.paddingLeft = t.paddingTop = t.paddingBottom = 12; t.paddingRight = 12; t.appendChild(text(n, { size: 15, color: "#fff" })); grid.appendChild(t); });
    b.appendChild(grid);
  });
  board.appendChild(withCaption("start screen", home));

  rootPad.appendChild(board);
  pg.appendChild(rootPad);
}

/* ---------- run ---------- */
async function main() {
  await loadFonts();
  clearStyles();
  const P = {};
  ["Cover", "Foundations", "Icons", "Components", "Patterns"].forEach((n) => { P[n] = page(n); clearPage(P[n]); });
  const report = { ok: [], fail: [] };
  const step = (n, fn) => { try { fn(); report.ok.push(n); } catch (e) { report.fail.push(n + ": " + (e && e.message || e)); } };
  step("cover", () => buildCover(P.Cover));
  step("foundations", () => buildFoundations(P.Foundations));
  step("icons", () => buildIcons(P.Icons));
  step("components", () => buildComponents(P.Components));
  step("patterns", () => buildPatterns(P.Patterns));
  figma.currentPage = P.Cover;
  try { const d = figma.root.children.find((c) => c.name === "Page 1" && c.children.length === 0); if (d && figma.root.children.length > 1) d.remove(); } catch (e) {}
  console.log("Metropolis kit:", JSON.stringify(report, null, 2));
  figma.notify("Metropolis kit: " + report.ok.length + " ok" + (report.fail.length ? ", " + report.fail.length + " failed (see console)" : ""));
  return report;
}

await main();
