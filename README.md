# Metropolis

**A living design system inspired by Microsoft's Metro, not a replica, a preservation.**

Metro (the design language behind the Zune, Windows Phone, the Xbox dashboard and Windows 8) was built on genuinely good ideas, bold typography as UI, flat vivid color, motion as a material, content before chrome, authentically digital, and they've been largely abandoned. **Metropolis** takes all of those elements and reinterprets them as an open, buildable design system, so you can experience that design feeling today.

It is explicitly *inspired by* Metro, with its own name, tokens and decisions, and it fixes what the original got wrong (it never trades discoverability or accessibility for minimalism).

**The design-system site is itself built in the Metropolis style**, dark canvas, light type, one accent, square edges, alive in motion. It dogfoods the system it documents.

Live: **https://rohanpaldesign.github.io/metropolis/**

## The site

| Page | What |
| --- | --- |
| `index.html` | Overview |
| `principles.html` | The five Metro principles (+ Metropolis's "honest & usable" rule) |
| `foundations.html` | Type, color, grid, motion, iconography, tokens, accessibility, voice |
| `components.html` | 24 components, each with guidelines / specs / code / accessibility, and a search |
| `patterns.html` | The components composed into real screens: forms, settings, list & detail, app home |
| `get-started.html` | How to adopt the system, for designers and engineers |
| `changelog.html` | What changed, by version |
| `demo/` | The signature interactions on a phone shell |

## The system, briefly

- **Type**, Segoe UI (Selawik as the open fallback). The biggest text uses the lightest weight.
- **Color**, one accent over a dark/light canvas; hierarchy from opacity, not greys. Ten Metro accents, switchable at runtime; a darker `accent-ink` keeps accent text accessible in light theme.
- **Grid**, 1 unit = 20px (5px sub-unit). **Radius 0**, flat and square, on purpose.
- **Motion**, turnstile, tilt, continuum, swivel; 250 / 167 / 350 ms with a strong ease-out, all honouring `prefers-reduced-motion`.

## Use it

**Web — add one link, then use the classes** (no build step):

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/rohanpaldesign/metropolis@main/dist/metropolis.min.css">
<script defer src="https://cdn.jsdelivr.net/gh/rohanpaldesign/metropolis@main/dist/metropolis.min.js"></script>

<button class="c-btn accent" data-tilt>sign in</button>
```

That one stylesheet *is* the system: the `.c-*` classes are defined in terms of the tokens (flat, square, one accent, the press tilt), so plain markup renders as Metro. Set `data-theme="light"` on `<html>` to switch themes.

**React** — typed components wrapping the same classes:

```tsx
import { Button } from "metropolis-react";   // load metropolis-css for styles
<Button variant="accent">sign in</Button>
```

**Native** — build from the generated tokens: [`Metropolis.xaml`](tokens/dist/Metropolis.xaml) (WinUI), [`.swift`](tokens/dist/Metropolis.swift) (SwiftUI), [`.kt`](tokens/dist/Metropolis.kt) (Compose), with exemplar controls in [`code/`](code/).

> **Packages** `metropolis-css` (stylesheet + tokens) and `metropolis-react` (components) publish at the v0.50-beta launch; the CDN link and the source in [`code/`](code/) work today.

**Building with an AI agent?** Point it at [`AGENTS.md`](AGENTS.md) (rules + per-platform recipes) and [`components.json`](components.json) (machine-readable index of all 24 components).

## Use the tokens

Every design value is published as data in [`tokens/`](tokens/), generated from one source into every format — web (CSS, SCSS, JS, JSON) and native (WinUI/XAML, SwiftUI, Compose) — so the values are identical on every platform. The CSS variable names match the stylesheet, so the web file is drop-in:

```css
@import "tokens/dist/metropolis.tokens.css";
.button { background: var(--accent); font: var(--t-body) var(--font); border-radius: var(--radius); }
```

Also available as Sass (`_metropolis.tokens.scss`), ESM (`metropolis.tokens.js`) and JSON. See [`tokens/README.md`](tokens/README.md) for usage in each.

## Run it

No build, no dependencies for the site:

```bash
python3 -m http.server 8000   # http://localhost:8000
# or: npm run serve
```

Tokens have a tiny Node pipeline:

```bash
npm install            # dev-only: sass, for the token tests
npm run tokens:build   # regenerate tokens/dist
npm run tokens:test    # validate + check the tokens match the stylesheet
```

## Structure

```
*.html                      # the design-system site (overview, components, patterns, ...)
css/metropolis.css          # tokens + the component library
js/metropolis.js            # tilt, motion, component behaviours
js/icons.js                 # the open Metro-style icon set
tokens/                     # tokens.json source + generator + dist/ (css, scss, js, json)
demo/                       # the interaction prototype on a phone shell
```

## Contributing

Conventions, how to add a component, and the PR checklist are in [`CONTRIBUTING.md`](CONTRIBUTING.md). Changes are recorded in [`CHANGELOG.md`](CHANGELOG.md); the project follows [Semantic Versioning](https://semver.org).

## Credit & license

Designed and built by **Rohan Pal** ([@rohanpaldesign](https://github.com/rohanpaldesign)). Open-source under the **MIT License**, use it, build on it, a credit back is appreciated.

## Disclaimer

Independent and unofficial. Inspired by Microsoft's Metro design language; not affiliated with or endorsed by Microsoft. "Metro", "Windows" and "Segoe" are Microsoft marks. Metropolis is its own system, inspired by Metro, not a replica. Segoe UI is not redistributed; the CSS falls back to open fonts where it is unavailable.
