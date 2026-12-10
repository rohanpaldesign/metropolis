# Building with Metropolis — a guide for AI agents

You are being pointed at **Metropolis**, an open-source design system inspired by
Microsoft's Metro. Your job: build a product — web, desktop, or mobile — that
**adheres to this system**. This file tells you the rules, where everything is,
and the exact recipe per platform. Follow it rather than inventing a look.

> **Golden rule:** use the **tokens** for every colour, size, space and duration,
> and match the **component specs**. Never hardcode a hex, never round a corner,
> never add a shadow. If a component isn't here, build it from the tokens in the
> Metro spirit (below) — don't reach for another design language.

---

## 1. The five principles (non-negotiable)

1. **Flat** — no gradients, bevels, drop shadows, glows or faux-3D. Depth comes
   from motion and layout, not lighting.
2. **Square** — corners are `0`. The only round form is the radio dot (and
   circular app-bar/media icon buttons).
3. **One accent** — a single accent colour carries emphasis, used sparingly. One
   accent action per surface. Everything else is foreground/outline.
4. **Type is the UI** — content and clear, **lowercase**, light-weight type lead;
   chrome recedes. Labels are plain words, never SHOUTING CAPS.
5. **Honest motion** — fast, directional, meaningful: the press *tilt*, the
   *turnstile*, *slide*, *swivel*. Always honour `prefers-reduced-motion`.

If a choice isn't covered by a token or a spec, pick the option that is flattest,
squarest, quietest, and most type-led.

---

## 2. Pick your platform, then go here

| Building for | Tokens | Components / pattern |
| --- | --- | --- |
| **Web** (plain) | `css/metropolis.css` (or `dist/metropolis.min.css`) | `code/web/<id>/` + classes |
| **Web** (React) | same stylesheet | `code/react/` |
| **Desktop** (Windows) | `tokens/dist/Metropolis.xaml` | `code/winui/` |
| **iOS** | `tokens/dist/Metropolis.swift` | `code/ios/` |
| **Android** | `tokens/dist/Metropolis.kt` | `code/android/` |

All five are generated from one source, `tokens/tokens.json`, so the colours,
type ramp, spacing, radius (0) and motion are identical everywhere.

---

## 3. Per-platform recipe

### Web (plain HTML/CSS/JS)
1. Link `css/metropolis.css` and `js/metropolis.js`.
2. Compose with the `.c-*` classes. Copy the all-states reference in
   `code/web/<id>/`.
3. `data-tilt` on pressables wires the Metro press; the script also runs the
   toggle, tabs, and theme switch. Set `data-theme="light"` on `<html>` to theme.

### Web (React + TypeScript)
1. Load the stylesheet once — the CDN `<link>` above, or
   `import "metropolis-css/metropolis.css"` with the npm package.
2. Import components from `metropolis-react` (source in `code/react/`) — `Button`,
   `LinkButton`, `Toggle`, `Checkbox`/`Choices`, `RadioGroup`/`Radio`,
   `TextField`/`TextArea`/`PasswordField`, `Slider`, and the `useTilt` hook.
3. They wrap the same classes, render real elements, and keep state **controlled**
   (the app owns it). For a component without a typed wrapper yet, render its web
   markup from `components.json` → `web.classes`.

> Packages: `metropolis-css` (the stylesheet + tokens) and `metropolis-react`
> (components) are published at the v0.50-beta launch; until then use the CDN and
> the source in `code/react/`.

### Desktop — WinUI 3 (the authentic Metro surface)
1. Merge `tokens/dist/Metropolis.xaml` into your `ResourceDictionary`
   (`MetroAccent`, `MetroDarkFg`, `MetroRadius`, `MetroTypeBody`, `MetroMotion*`…).
2. Merge `code/winui/MetropolisControls.xaml` for the Button + ToggleSwitch
   styles, and **follow that pattern** for other controls: flat, `CornerRadius=0`,
   2px border, one accent, no shadow, press tilt via `PlaneProjection`.

### Mobile — SwiftUI (iOS)
1. Add `tokens/dist/Metropolis.swift` (the `Metro` enum).
2. Use `code/ios/MetropolisControls.swift` (`.metroButton(.accent)`, `MetroToggle`)
   as the pattern: square, 2px border, one accent, slight scale-down on press.

### Mobile — Jetpack Compose (Android)
1. Add `tokens/dist/Metropolis.kt` (the `Metro` object).
2. Use `code/android/MetropolisControls.kt` (`MetroButton`, `MetroToggle`) as the
   pattern: `RectangleShape`, 2px border, one accent, no elevation, scale-on-press.

---

## 4. The component contract

`components.json` lists every component with its `category`, `purpose`, the one
`rule` that matters, its `states`, web `classes`, React `components`, native
support level, and `a11y` must-dos. **Enumerate it** to know what exists and to
honour each component's states and accessibility requirements.

Each component also has a page in the site (e.g. `buttons.html`) with four tabs:
**guidelines** (when/why + do & don't), **specs** (exact dimensions), **code**
(web / react), **accessibility**. The page is the long-form spec; `components.json`
is the index.

---

## 5. Accessibility is part of the spec, not an extra

- Build from **real elements** (`<button>`, `<input>`, `<a>`), never a `div`
  dressed up as a control. On native, set the equivalent roles/traits.
- Keep a **visible focus** indicator; if you restyle an outline, replace it.
- Never carry meaning by **colour alone** — shape, text or state backs it up.
- Every icon-only control needs an **accessible name**.
- All motion is decorative and respects **reduced-motion**.

---

## 6. Repo map

```
AGENTS.md            ← you are here (rules + recipes)
components.json      ← machine-readable index of all 24 components
llms.txt             ← short pointer file
tokens/
  tokens.json        ← single source of truth
  build.mjs          ← regenerates every token format
  dist/              ← css · scss · js · json · Metropolis.xaml · .swift · .kt
css/metropolis.css   ← web styles + tokens
js/metropolis.js     ← web behaviour (tilt, toggle, tabs, theme)
dist/                ← minified web bundle
code/
  web/<id>/          ← all-states HTML reference per component
  react/             ← typed React components
  winui/ ios/ android/ ← exemplar controls + how-to per native platform
<component>.html     ← the full spec page for each component
```

---

## 7. Before you ship — checklist

- [ ] Every colour/size/space/duration comes from a token, not a literal.
- [ ] Corners are square (except the radio dot and circular icon buttons).
- [ ] No gradients, shadows, bevels or glows.
- [ ] One accent action per surface; labels are lowercase, plain words.
- [ ] Each component matches its `states` and `a11y` in `components.json`.
- [ ] Real elements + visible focus + reduced-motion respected.
- [ ] Dark and light both checked (`data-theme` on web; both colour sets exist on native).

Built by Rohan Pal · MIT. Inspired by Microsoft's Metro; not affiliated with Microsoft.
