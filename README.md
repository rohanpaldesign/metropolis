# Metropolis

**A living design system inspired by Microsoft's Metro — not a replica, a preservation.**

Metro (the design language behind the Zune, Windows Phone, the Xbox dashboard and Windows 8) was built on genuinely good ideas — bold typography as UI, flat vivid color, motion as a material, content before chrome, authentically digital — and they've been largely abandoned. **Metropolis** takes all of those elements and reinterprets them as an open, buildable design system, so you can experience that design feeling today.

It is explicitly *inspired by* Metro, with its own name, tokens and decisions — and it fixes what the original got wrong (it never trades discoverability or accessibility for minimalism).

**The design-system site is itself built in the Metropolis style** — dark canvas, light type, one accent, square edges, alive in motion. It dogfoods the system it documents.

## Pages

| Page | What |
| --- | --- |
| `index.html` | Overview |
| `principles.html` | The five Metro principles (+ Metropolis's "honest & usable" rule) |
| `foundations.html` | Type, color, grid, motion, iconography — with live specimens |
| `components.html` | Interactive component gallery (tile, pivot, list, app bar, toggle, button) |
| `demo/` | The signature interactions on a phone shell |

## The system, briefly

- **Type** — Segoe UI (Selawik as the open fallback). The biggest text uses the lightest weight.
- **Color** — one accent over a dark/light canvas; hierarchy from opacity, not greys.
- **Grid** — 1 unit = 20px (5px sub-unit). **Radius 0** — flat and square, on purpose.
- **Motion** — turnstile, tilt, continuum, swivel; 250 / 167 / 83 ms with a strong ease-out.

## Run it

No build, no dependencies:

```bash
python3 -m http.server 8000   # http://localhost:8000
```

## Structure

```
index / principles / foundations / components   # the design-system site
css/metropolis.css                              # tokens + component library
js/metropolis.js                                # tilt, motion, component behaviours
demo/                                           # the interaction prototype
```

## Credit & license

Designed and built by **Rohan Pal** ([@rohanpaldesign](https://github.com/rohanpaldesign)). Open-source under the **MIT License** — use it, build on it, a credit back is appreciated.

## Disclaimer

Independent and unofficial. Inspired by Microsoft's Metro design language; not affiliated with or endorsed by Microsoft. "Metro", "Windows" and "Segoe" are Microsoft marks. Metropolis is its own system — inspired by Metro, not a replica. Segoe UI is not redistributed; the CSS falls back to open fonts where it is unavailable.
