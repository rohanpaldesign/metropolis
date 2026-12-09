/* Metropolis design tokens v1.0.0 — JavaScript / ESM. Generated from tokens/tokens.json by tokens/build.mjs; do not edit by hand. (c) Rohan Pal, MIT. */
export const tokens = {
  "color": {
    "accent": "#1ba1e2",
    "accents": {
      "blue": "#1ba1e2",
      "teal": "#00aba9",
      "green": "#60a917",
      "lime": "#a4cc00",
      "orange": "#f09609",
      "red": "#e51400",
      "magenta": "#d80073",
      "pink": "#e671b8",
      "purple": "#a200ff",
      "brown": "#a05000"
    },
    "dark": {
      "bg": "#000000",
      "fg": "#ffffff",
      "subtle": "rgba(255,255,255,0.55)",
      "faint": "rgba(255,255,255,0.30)",
      "chrome": "#1a1a1a",
      "line": "rgba(255,255,255,0.12)"
    },
    "light": {
      "bg": "#ffffff",
      "fg": "#000000",
      "subtle": "rgba(0,0,0,0.55)",
      "faint": "rgba(0,0,0,0.30)",
      "chrome": "#f0f0f0",
      "line": "rgba(0,0,0,0.12)",
      "accent-ink-fallback": "#0e5476",
      "accent-ink": "color-mix(in srgb, var(--accent) 52%, #000)"
    }
  },
  "font": {
    "sans": "\"Segoe UI\", Selawik, system-ui, \"Helvetica Neue\", Arial, sans-serif",
    "mono": "\"Cascadia Code\", \"Consolas\", ui-monospace, monospace"
  },
  "type": {
    "caption": "13px",
    "body": "clamp(15px, 1.6vw, 16px)",
    "sub": "clamp(18px, 2.4vw, 20px)",
    "title": "clamp(24px, 5vw, 32px)",
    "header": "clamp(30px, 7vw, 42px)",
    "display": "clamp(44px, 11vw, 72px)",
    "hero": "clamp(44px, 14vw, 150px)"
  },
  "space": {
    "unit": "20px",
    "sub": "5px",
    "margin": "clamp(16px, 4vw, 40px)"
  },
  "motion": {
    "fast": "167ms",
    "normal": "250ms",
    "page": "350ms",
    "ease-out": "cubic-bezier(0.1, 0.9, 0.2, 1)",
    "ease-inout": "cubic-bezier(0.4, 0, 0.2, 1)"
  },
  "radius": {
    "base": "0"
  }
};
export const accents = tokens.color.accents;
export default tokens;
