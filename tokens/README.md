# Metropolis design tokens

Every value the system is built from, colours, the type ramp, spacing, motion, the ten accents, as data you can drop into your own project. One source of truth, generated for web and native so the values are identical on every platform.

- **Source:** [`tokens.json`](tokens.json) — edit this.
- **Generated** (never edit by hand), in [`dist/`](dist):
  - **Web** — `metropolis.tokens.css` (CSS custom properties), `_metropolis.tokens.scss` (Sass variables and maps), `metropolis.tokens.js` (ESM export), `metropolis.tokens.json` (a copy of the source)
  - **Native** — `Metropolis.xaml` (WinUI 3 / XAML `ResourceDictionary`), `Metropolis.swift` (SwiftUI `Metro` enum), `Metropolis.kt` (Jetpack Compose `Metro` object)

The CSS custom-property names are identical to the ones in `css/metropolis.css`, so the token file is a drop-in: use it on its own, or alongside the full stylesheet.

## Build & test

```bash
npm run tokens:build   # regenerate dist/ from tokens.json
npm run tokens:test    # validate + check the output matches css/metropolis.css
```

The test suite checks that every generated value still matches the live stylesheet, so the tokens can never silently drift from the system.

## Use it

### CSS

```css
@import "metropolis.tokens.css";

.button {
  background: var(--accent);
  font: var(--t-body) var(--font);
  padding: var(--unit);
  border-radius: var(--radius);         /* 0, flat and square */
  transition: transform var(--d-fast) var(--ease-out);
}
```

Light theme comes with it: set `data-theme="light"` on `<html>` and the `--bg`, `--fg` and friends flip. Switch accent at runtime by overriding one variable:

```js
document.documentElement.style.setProperty("--accent", "#d80073"); // magenta
```

Named accents are also exposed: `--accent-blue`, `--accent-teal`, `--accent-lime`, and so on.

### Sass

The file is a partial, import it without the underscore or extension:

```scss
@use "sass:map";
@use "metropolis.tokens" as mp;

.button {
  background: mp.$mp-accent;
  font-size: map.get(mp.$mp-type, "body");
  padding: map.get(mp.$mp-space, "unit");
  border-radius: mp.$mp-radius;
}
```

Maps available: `$mp-accents`, `$mp-dark`, `$mp-light`, `$mp-type`, `$mp-space`, `$mp-motion`. Scalars: `$mp-accent`, `$mp-font-sans`, `$mp-font-mono`, `$mp-radius`. (Runtime-only values such as the light-theme `accent-ink`, which references `var(--accent)`, live in the CSS and JSON, not in Sass.)

### JavaScript / tooling

```js
import tokens, { accents } from "./metropolis.tokens.js";

tokens.color.accent;        // "#1ba1e2"
tokens.type.body;           // "clamp(15px, 1.6vw, 16px)"
accents.magenta;            // "#d80073"
```

### Native — WinUI / SwiftUI / Compose

Build desktop and mobile from the same values, so the look matches the web exactly.

```xml
<!-- WinUI 3 / XAML — merge Metropolis.xaml, then: -->
<Border Background="{StaticResource MetroAccent}" CornerRadius="{StaticResource MetroRadius}" />
```
```swift
// SwiftUI — add Metropolis.swift:
Rectangle().fill(Metro.accent)            // Metro.darkFg, Metro.typeBody, Metro.motionFast …
```
```kotlin
// Jetpack Compose — add Metropolis.kt:
Box(Modifier.background(Metro.Accent, RectangleShape))   // Metro.radius, Metro.typeBody …
```

Exemplar components and the full per-platform recipe are in [`../code/`](../code) and [`../AGENTS.md`](../AGENTS.md).

### Design tools

Point Style Dictionary, a Figma tokens plugin, or any pipeline at `metropolis.tokens.json`.

## License

MIT, (c) Rohan Pal. Segoe UI is not redistributed; the font stack falls back to open fonts where it is unavailable.
