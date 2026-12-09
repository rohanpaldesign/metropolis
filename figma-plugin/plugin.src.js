/* Metropolis kit builder — generator.
   Builds pages (Cover, Foundations, Icons, Components, Patterns), colour and
   text styles, every icon as a component, and the component set, all from
   MP_DATA (tokens + icon paths inlined by build.mjs). Styled to the system:
   flat, square (radius 0), one accent, big light type.
   Note: written against the Figma Plugin API but not run in Figma here; each
   section is isolated so one failure doesn't abort the rest. */

const T = MP_DATA.tokens;
const ICONS = MP_DATA.icons;
const ACCENT = T.color.accent;
const INK = "#111111";           // visible on Figma's light canvas

/* ---------- colour helpers ---------- */
function hexToRgb(hex) {
  hex = hex.replace("#", "");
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

/* ---------- fonts ---------- */
const FONTS = {};
async function loadFonts() {
  const families = ["Segoe UI", "Inter"];
  const styles = { light: ["Light"], regular: ["Regular"], semibold: ["Semi Bold", "Semibold", "Bold"] };
  for (const w of Object.keys(styles)) {
    let picked = null;
    for (const fam of families) {
      for (const st of styles[w]) {
        try { await figma.loadFontAsync({ family: fam, style: st }); picked = { family: fam, style: st }; break; } catch (e) {}
      }
      if (picked) break;
    }
    if (!picked) { await figma.loadFontAsync({ family: "Inter", style: "Regular" }); picked = { family: "Inter", style: "Regular" }; }
    FONTS[w] = picked;
  }
}

/* ---------- node helpers ---------- */
function frame(opts) {
  opts = opts || {};
  const f = figma.createFrame();
  f.cornerRadius = 0;
  f.fills = opts.fill ? [solid(opts.fill)] : [];
  if (opts.stroke) { f.strokes = [solid(opts.stroke)]; f.strokeWeight = opts.strokeW || 2; f.strokeAlign = "INSIDE"; }
  if (opts.layout) {
    f.layoutMode = opts.layout;
    f.primaryAxisSizingMode = opts.hug === false ? "FIXED" : "AUTO";
    f.counterAxisSizingMode = opts.hug === false ? "FIXED" : "AUTO";
    f.itemSpacing = opts.gap == null ? 0 : opts.gap;
    const p = opts.pad == null ? 0 : opts.pad;
    f.paddingTop = f.paddingBottom = Array.isArray(p) ? p[0] : p;
    f.paddingLeft = f.paddingRight = Array.isArray(p) ? p[1] : p;
    if (opts.align) f.counterAxisAlignItems = opts.align;       // "MIN"|"CENTER"|"MAX"
    if (opts.justify) f.primaryAxisAlignItems = opts.justify;
  }
  if (opts.w != null && opts.h != null) f.resize(opts.w, opts.h);
  if (opts.name) f.name = opts.name;
  return f;
}
function text(chars, opts) {
  opts = opts || {};
  const t = figma.createText();
  t.fontName = FONTS[opts.weight || "regular"];
  t.characters = String(chars);
  t.fontSize = opts.size || 16;
  t.fills = [solid(opts.color || INK)];
  if (opts.name) t.name = opts.name;
  return t;
}
function page(name) {
  let p = figma.root.children.find((c) => c.name === name);
  if (!p) { p = figma.createPage(); p.name = name; }
  return p;
}

/* ---------- foundations ---------- */
function buildFoundations(pg) {
  figma.currentPage = pg;
  const root = frame({ name: "Foundations", layout: "VERTICAL", gap: 40, pad: 48, fill: "#ffffff" });
  root.x = 0; root.y = 0;

  root.appendChild(text("foundations", { size: 48, weight: "light" }));

  // paint styles + swatches: accents
  const accWrap = frame({ name: "accents", layout: "HORIZONTAL", gap: 12 });
  accWrap.layoutWrap = "WRAP"; accWrap.counterAxisSizingMode = "FIXED"; accWrap.resize(760, 10); accWrap.counterAxisSizingMode = "AUTO";
  Object.entries(T.color.accents).forEach(([n, hex]) => {
    try { const s = figma.createPaintStyle(); s.name = "Accent/" + n; s.paints = [solid(hex)]; } catch (e) {}
    const sw = frame({ layout: "VERTICAL", gap: 6, name: n });
    const chip = frame({ w: 72, h: 72, fill: hex }); sw.appendChild(chip);
    sw.appendChild(text(n, { size: 12, color: "#555" }));
    accWrap.appendChild(sw);
  });
  root.appendChild(labelled("accents", accWrap));

  // neutrals -> paint styles (dark + light)
  ["dark", "light"].forEach((mode) => {
    Object.entries(T.color[mode]).forEach(([k, v]) => {
      if (k.endsWith("-fallback") || String(v).indexOf("var(") >= 0 || String(v).indexOf("color-mix") >= 0) return;
      try { const s = figma.createPaintStyle(); s.name = "Neutral/" + mode + "/" + k; s.paints = [solid(v)]; } catch (e) {}
    });
  });

  // type ramp -> text styles + specimen
  const ramp = [["Caption", 13, "regular"], ["Body", 16, "regular"], ["Sub", 20, "light"], ["Title", 32, "light"], ["Header", 42, "light"], ["Display", 72, "light"]];
  const typeCol = frame({ layout: "VERTICAL", gap: 14, name: "type" });
  ramp.forEach(([name, size, weight]) => {
    try { const ts = figma.createTextStyle(); ts.name = "Type/" + name; ts.fontName = FONTS[weight]; ts.fontSize = size; } catch (e) {}
    typeCol.appendChild(text(name.toLowerCase() + " " + size, { size, weight }));
  });
  root.appendChild(labelled("type", typeCol));

  pg.appendChild(root);
}
function labelled(label, node) {
  const col = frame({ layout: "VERTICAL", gap: 12 });
  col.appendChild(text(label, { size: 20, weight: "light", color: "#888" }));
  col.appendChild(node);
  return col;
}

/* ---------- icons ---------- */
function iconSvg(ic) {
  const fill = ic.f ? INK : "none";
  const stroke = ic.f ? "none" : INK;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="' + fill +
    '" stroke="' + stroke + '" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">' + ic.s + "</svg>";
}
function buildIcons(pg) {
  figma.currentPage = pg;
  const title = text("icons", { size: 48, weight: "light" }); title.x = 48; title.y = 40; pg.appendChild(title);
  const cols = 16, cell = 44, x0 = 48, y0 = 130;
  ICONS.forEach((ic, i) => {
    let comp;
    try {
      const node = figma.createNodeFromSvg(iconSvg(ic));
      node.resize(24, 24);
      comp = figma.createComponentFromNode(node);
    } catch (e) {
      comp = figma.createComponent(); comp.resize(24, 24);
    }
    comp.name = "icon/" + ic.n;
    comp.x = x0 + (i % cols) * cell;
    comp.y = y0 + Math.floor(i / cols) * cell;
    pg.appendChild(comp);
  });
}

/* ---------- components ---------- */
function buildComponents(pg) {
  figma.currentPage = pg;
  const root = frame({ name: "Components", layout: "VERTICAL", gap: 34, pad: 48, fill: "#ffffff" });
  root.appendChild(text("components", { size: 48, weight: "light" }));

  const add = (name, node) => { const c = figma.createComponent(); c.name = "component/" + name; c.layoutMode = "HORIZONTAL"; c.counterAxisSizingMode = "AUTO"; c.primaryAxisSizingMode = "AUTO"; c.fills = []; c.appendChild(node); return c; };
  const section = (label, nodes) => {
    const col = frame({ layout: "VERTICAL", gap: 14 });
    col.appendChild(text(label, { size: 20, weight: "light", color: "#888" }));
    const row = frame({ layout: "HORIZONTAL", gap: 18, align: "CENTER" });
    nodes.forEach((n) => row.appendChild(n));
    col.appendChild(row);
    root.appendChild(col);
  };

  // button outline + accent
  const btn = (accent) => {
    const f = frame({ layout: "HORIZONTAL", gap: 0, pad: [8, 16], fill: accent ? ACCENT : null, stroke: accent ? null : INK, strokeW: 2 });
    f.appendChild(text("button", { size: 16, color: accent ? "#ffffff" : INK }));
    return f;
  };
  section("buttons", [add("button-outline", btn(false)), add("button-accent", btn(true)), add("link", text("link button", { size: 16, color: ACCENT }))]);

  // toggle on/off
  const toggle = (on) => {
    const wrap = frame({ w: 54, h: 24 }); wrap.fills = on ? [solid(ACCENT)] : [];
    if (!on) { wrap.strokes = [solid(INK)]; wrap.strokeWeight = 2; }
    const thumb = frame({ w: 14, h: 14, fill: on ? "#ffffff" : INK }); thumb.x = on ? 35 : 3; thumb.y = 3;
    wrap.appendChild(thumb); return wrap;
  };
  section("toggle", [add("toggle-on", toggle(true)), add("toggle-off", toggle(false))]);

  // checkbox checked/unchecked
  const check = (on) => {
    const box = frame({ w: 20, h: 20, fill: on ? ACCENT : null, stroke: on ? null : INK, strokeW: 2 });
    if (on) { try { const tick = figma.createNodeFromSvg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4.5 4.5L19 8"/></svg>'); tick.x = 3; tick.y = 3; box.appendChild(tick); } catch (e) {} }
    return box;
  };
  section("checkbox", [add("checkbox-on", check(true)), add("checkbox-off", check(false))]);

  // radio selected/unselected
  const radio = (on) => {
    const ring = frame({ w: 20, h: 20, stroke: on ? ACCENT : INK, strokeW: 2 }); ring.cornerRadius = 10;
    if (on) { const dot = frame({ w: 8, h: 8, fill: ACCENT }); dot.cornerRadius = 4; dot.x = 6; dot.y = 6; ring.appendChild(dot); }
    return ring;
  };
  section("radio", [add("radio-on", radio(true)), add("radio-off", radio(false))]);

  // input
  const input = () => { const f = frame({ w: 240, h: 44, stroke: INK, strokeW: 2, layout: "HORIZONTAL", pad: [10, 12], hug: false, align: "CENTER" }); f.appendChild(text("you@example.com", { size: 16, color: "#999" })); return f; };
  section("input", [add("input", input())]);

  // slider
  const slider = () => { const track = frame({ w: 200, h: 4, fill: "#cccccc" }); const thumb = frame({ w: 14, h: 28, fill: ACCENT }); thumb.x = 110; thumb.y = -12; track.appendChild(thumb); const hold = frame({ w: 200, h: 28 }); hold.fills = []; const t2 = frame({ w: 200, h: 4, fill: "#cccccc" }); t2.y = 12; const th = frame({ w: 14, h: 28, fill: ACCENT }); th.x = 110; hold.appendChild(t2); hold.appendChild(th); return hold; };
  section("slider", [add("slider", slider())]);

  // tile
  const tile = () => { const t = frame({ w: 150, h: 150, fill: ACCENT, layout: "VERTICAL", justify: "MAX", pad: 12, hug: false }); t.appendChild(text("mail", { size: 18, color: "#ffffff" })); return t; };
  section("tile", [add("tile", tile())]);

  // list row
  const row = () => {
    const r = frame({ layout: "HORIZONTAL", gap: 14, align: "CENTER", w: 300, h: 64, pad: [0, 4], hug: false });
    const ava = frame({ w: 48, h: 48, fill: ACCENT, layout: "HORIZONTAL", justify: "CENTER", align: "CENTER", hug: false }); ava.appendChild(text("AS", { size: 16, color: "#fff" }));
    const txt = frame({ layout: "VERTICAL", gap: 2 }); txt.appendChild(text("Albert Shum", { size: 16 })); txt.appendChild(text("design lead", { size: 13, color: "#777" }));
    r.appendChild(ava); r.appendChild(txt); return r;
  };
  section("list row", [add("list-row", row())]);

  // badge
  const badge = () => { const b = frame({ w: 26, h: 26, fill: ACCENT, layout: "HORIZONTAL", justify: "CENTER", align: "CENTER", hug: false }); b.cornerRadius = 13; b.appendChild(text("4", { size: 13, color: "#fff" })); return b; };
  section("badge", [add("badge", badge())]);

  pg.appendChild(root);
}

/* ---------- patterns (simplified screens) ---------- */
function buildPatterns(pg) {
  figma.currentPage = pg;
  const root = frame({ name: "Patterns", layout: "HORIZONTAL", gap: 40, pad: 48, fill: "#ffffff", align: "MIN" });
  root.appendChild(text("patterns", { size: 48, weight: "light" }));
  const screen = (title, bodyFn) => {
    const s = frame({ w: 300, layout: "VERTICAL", gap: 0, fill: "#000000", stroke: "#dddddd", strokeW: 1, hug: false });
    s.resize(300, 10); s.counterAxisSizingMode = "FIXED"; s.primaryAxisSizingMode = "AUTO";
    const body = frame({ layout: "VERTICAL", gap: 16, pad: 24, fill: null }); body.layoutAlign = "STRETCH"; body.counterAxisSizingMode = "FIXED";
    body.appendChild(text("metropolis", { size: 12, color: "#888" }));
    body.appendChild(text(title, { size: 30, weight: "light", color: "#ffffff" }));
    bodyFn(body);
    s.appendChild(body); return s;
  };
  const field = (label) => { const col = frame({ layout: "VERTICAL", gap: 4 }); col.layoutAlign = "STRETCH"; col.appendChild(text(label, { size: 12, color: "#aaa" })); const box = frame({ h: 44, stroke: "#333", strokeW: 2, fill: "#1a1a1a", hug: false }); box.layoutAlign = "STRETCH"; box.resize(240, 44); col.appendChild(box); return col; };
  const signin = screen("sign in", (b) => { b.appendChild(field("email")); b.appendChild(field("password")); const btn = frame({ h: 44, fill: ACCENT, layout: "HORIZONTAL", justify: "CENTER", align: "CENTER", hug: false }); btn.layoutAlign = "STRETCH"; btn.appendChild(text("sign in", { size: 16, color: "#fff" })); b.appendChild(btn); });
  root.appendChild(signin);
  pg.appendChild(root);
}

/* ---------- cover ---------- */
function buildCover(pg) {
  figma.currentPage = pg;
  const root = frame({ name: "Cover", w: 1200, h: 630, fill: "#000000", layout: "VERTICAL", gap: 16, pad: 80, justify: "MAX", hug: false });
  root.appendChild(text("metropolis", { size: 120, weight: "light", color: "#ffffff" }));
  root.appendChild(text("a design system inspired by Metro, Figma kit", { size: 24, color: ACCENT }));
  pg.appendChild(root);
}

/* ---------- run ---------- */
(async () => {
  const report = { ok: [], fail: [] };
  const step = async (name, fn) => { try { await fn(); report.ok.push(name); } catch (e) { report.fail.push(name + ": " + (e && e.message || e)); } };
  try { await loadFonts(); } catch (e) { figma.closePlugin("Could not load a font: " + e.message); return; }

  const pages = {};
  ["Cover", "Foundations", "Icons", "Components", "Patterns"].forEach((n) => { pages[n] = page(n); });

  await step("foundations", () => buildFoundations(pages.Foundations));
  await step("icons", () => buildIcons(pages.Icons));
  await step("components", () => buildComponents(pages.Components));
  await step("patterns", () => buildPatterns(pages.Patterns));
  await step("cover", () => buildCover(pages.Cover));

  // tidy: drop the default empty page if present
  try { const def = figma.root.children.find((c) => c.name === "Page 1" && c.children.length === 0); if (def && figma.root.children.length > 1) def.remove(); } catch (e) {}

  console.log("Metropolis kit report:", JSON.stringify(report, null, 2));
  figma.notify("Metropolis kit: " + report.ok.length + " sections built" + (report.fail.length ? ", " + report.fail.length + " failed (see console)" : ""));
  figma.closePlugin("Metropolis kit built" + (report.fail.length ? " with " + report.fail.length + " issue(s), see console." : "."));
})();
