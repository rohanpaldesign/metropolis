# Contributing to Metropolis

Thanks for wanting to build on Metropolis. It is a small, dependency-free static site plus a token pipeline, so the barrier is low. This guide covers the conventions, how to add a component, and how to get a change merged.

## Run it locally

No build step for the site:

```bash
python3 -m http.server 8000   # then open http://localhost:8000
# or: npm run serve
```

For the tokens:

```bash
npm install          # dev-only: sass, for the token tests
npm run tokens:build # regenerate tokens/dist from tokens/tokens.json
npm run tokens:test  # must pass before you push
```

## House style

The system has a voice, and so does its code. Keep to it:

- **Lowercase** labels, nav, tile names and most titles. Sentence case for body copy. No ALL CAPS.
- **No em dashes** anywhere, in copy or code comments. Use a comma, a colon, or a full stop.
- **One accent.** Point with the single accent; build hierarchy from type, weight and opacity, not a second colour.
- **Flat and square.** `--radius` is 0. No gradients, bevels or drop shadows on controls.
- **Semantics first.** Build on the real element (`<button>`, `<a>`, `<input>`, `<select>`); reach for ARIA only to describe what a native element cannot. Every component meets the bar on the [accessibility page](https://rohanpaldesign.github.io/metropolis/accessibility.html).
- **Motion is optional.** Every animation honours `prefers-reduced-motion`; nothing essential depends on it.

## Tokens are the source of truth

Design values (colours, type ramp, spacing, motion, accents) live in `tokens/tokens.json` and in `css/metropolis.css`. If you change a value, change it in **both**, then run `npm run tokens:test`, the suite fails if they drift apart. New components should use the existing custom properties (`var(--accent)`, `var(--t-body)`, `var(--unit)`, and so on) rather than hard-coded values.

## Anatomy of a component page

Every component page follows the same shape so the catalog reads as one system:

```
topbar nav  ·  crumb  ·  page title  ·  one-sentence lead
.ptabs  →  guidelines | specs | code | accessibility
sources
rail: the Components dropdown
```

- **Guidelines**, live demos, the mobile/web context (`.ctx`), and a do / don't (`.dd`).
- **Specs**, the measurement block(s) in a `.code` box.
- **Code**, the markup and a `.anatomy` list of the classes.
- **Accessibility**, a `.anatomy` list of the component's a11y notes.

## Adding a component

1. Copy an existing component page (for example `checkbox.html`) as the template.
2. Add any new CSS to `css/metropolis.css`, using the tokens. Keep selectors prefixed (`.c-yourthing`).
3. Add any behaviour to `js/metropolis.js` as a self-contained block guarded by a check for its elements.
4. Register it in the `COMPONENTS` array in `js/metropolis.js` so it appears in the dropdown, and add a card to `components.html`.
5. Fill the four tabs. Keep the lead to one sentence; write the accessibility notes for real.
6. Bump the `?v=` query on the `css` / `js` links across the pages you touched, so caches refresh.

## Pull requests

Before you open a PR:

- [ ] `npm run tokens:test` passes.
- [ ] The page works in **both** themes and with reduced motion.
- [ ] Keyboard and focus order are sane; controls have accessible names.
- [ ] No em dashes; labels lowercase; one accent.
- [ ] Asset `?v=` versions bumped on changed pages.

Keep PRs focused, one component or one fix. A short description of what and why is plenty.

## Versioning

Metropolis follows [Semantic Versioning](https://semver.org): `MAJOR.MINOR.PATCH`.

- **PATCH**, a fix or a copy tweak that changes no token value and no markup contract.
- **MINOR**, a new component, pattern or token, backward compatible.
- **MAJOR**, a breaking change to a token name, a class contract, or the markup a consumer depends on.

Notable changes are recorded in [`CHANGELOG.md`](CHANGELOG.md).

## License

By contributing you agree your work is released under the project's [MIT License](LICENSE).
