# Metropolis — component code

Canonical, copy-pasteable source for every Metropolis component, on the two
targets a design system actually needs to ship well:

| Folder | Target | Language |
| --- | --- | --- |
| [`web/`](web) | Web (reference implementation) | HTML + CSS + JS |
| [`react/`](react) | Web apps | React + TypeScript |

Each component page on the site shows these same files under **code → web / react**,
generated from here so the docs and the source never drift.

## The cross-platform layer: tokens

Metro's visual language — colour, type, spacing, motion — lives in
platform-neutral **design tokens**, published in [`../dist/`](../dist) as CSS,
SCSS, JS and JSON. Native targets consume the *tokens*, not hand-ported
components:

- **WinUI 3 / XAML (desktop)** — the authentic Metro surface. Map the JSON
  tokens to a `ResourceDictionary` (`SolidColorBrush`, `Thickness`, `Duration`).
- **SwiftUI (iOS)** / **Jetpack Compose (Android)** — generate a `Color`/`Dp`
  constants file from `dist/tokens.json`.

This keeps one source of truth for the look and avoids five shallow, untested
copies of each control. Native component wrappers can be added later on top of
the same tokens; the folder layout leaves room for `winui/`, `ios/`, `android/`.

## Web

The `web/` snippets are usage markup. They depend on the shipped
`css/metropolis.css` (styles + tokens) and `js/metropolis.js` (press tilt,
toggle, tabs). The CSS classes (`.c-btn`, `.c-toggle`, …) are the single source
of truth; React wraps these same classes.

## React

TypeScript components that wrap the Metropolis classes and add the Metro press
tilt as a `useTilt` hook (no global script needed). They apply the `.c-*`
classes; load the stylesheet once in your app — via the CDN link, or
`import "metropolis-css/metropolis.css"` with the npm package. Ships as
`metropolis-react` at launch; see [`react/README.md`](react/README.md).

MIT licensed. Inspired by Microsoft's Metro; not affiliated with Microsoft.
