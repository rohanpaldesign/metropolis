# Changelog

All notable changes to Metropolis are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project
follows [Semantic Versioning](https://semver.org).

## [1.1.0] - 2026-12-11

### Added
- **Date & time pickers** (`.c-datepick`, `.c-timepick`) — the pointer control
  the date & time component had only described before. A field shows the set
  value and opens a small surface: a flat month grid for a date, a scrollable
  list of times for a time. `metropolis.js` wires every picker on load, fills
  `.pk-val` from `data-value` (`YYYY-MM-DD` / 24-hour `HH:MM`), and fires a
  bubbling `change`; `Metro.datePicker`, `Metro.timePicker` and
  `Metro.autowirePickers` wire fields added later. The date & time page now
  demos both live, and `components.json` lists the new classes.

### Changed
- **Toggle off-state** softened — the off track and thumb use `--subtle` rather
  than the full foreground, so an off toggle reads as quietly inactive.

## [1.0.0] - 2026-12-08

The first complete, adoptable release: the full component catalog, patterns,
system-level guidelines, both themes, and distributable tokens.

### Added
- **Distributable tokens.** A single source of truth (`tokens/tokens.json`)
  generates CSS, Sass, JavaScript and JSON into `tokens/dist/`, with a build
  script and a test suite that checks the output against `css/metropolis.css`
  so the tokens can never drift from the system.
- **Patterns** section: forms & sign-in, settings, list & detail, and app home,
  each shown as a real screen in both mobile and web context.
- **Accessibility** and **Voice & content** guideline pages under foundations.
- **Component search** on the components hub.
- An interactive **rating** control.
- Project scaffolding: `CONTRIBUTING.md`, this changelog, a changelog page, and
  an `npm` build/test pipeline.

### Changed
- Every component page restructured into **Guidelines / Specs / Code /
  Accessibility** tabs, with one-click copy on all code blocks.
- **Light theme** now uses a darker `accent-ink` for accent text and
  white-on-accent fills, so the single vivid accent meets WCAG AA on white.
- Native controls (the open `select` list, checkbox, radio, range) are tinted
  with `accent-color` and track the accent switcher.
- Pattern examples render as believable app screens rather than loose controls.
- `anatomy` lists enlarged and set at full contrast so the key content reads as
  important.
- Homepage tiles use the Metro-style icon set instead of unicode or emoji.

### Fixed
- Demo: the screen no longer flashes content before the device shell loads.
- Demo password fields render as masked dots instead of a browser-tinted block.

## [0.3.0] - 2026-12-07

### Added
- Runtime **accent switcher** across the site (ten Metro accents, persisted).
- **Tokens** foundations page and a **get-started** adoption page.
- Live in-situ demo screens: settings, now-playing, and a store hub.

### Changed
- Foundations ground-truthed against Metro sources: the Segoe type ramp, the
  grid and touch specs, the five principles, and the tile templates.

## [0.2.0] - 2026-12-07

### Added
- Greatly expanded component catalog: checkbox, radio, slider, rating,
  autosuggest, list picker, date & time, context menu, media controls, badge,
  status bar, expander, link button, hub, map, panorama, and more.

## [0.1.0] - 2026-12-07

### Added
- Initial design-system site: overview, principles, foundations, a component
  gallery, and the interaction demo on a Windows Phone shell.

[1.0.0]: https://github.com/rohanpaldesign/metropolis/releases/tag/v1.0.0
[0.3.0]: https://github.com/rohanpaldesign/metropolis/releases/tag/v0.3.0
[0.2.0]: https://github.com/rohanpaldesign/metropolis/releases/tag/v0.2.0
[0.1.0]: https://github.com/rohanpaldesign/metropolis/releases/tag/v0.1.0
