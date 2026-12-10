# Metropolis — Jetpack Compose (Android)

Build against the **tokens**, not a ported widget set.

1. **Tokens** — add `tokens/dist/Metropolis.kt` (the `Metro` object: `Metro.Accent`,
   `Metro.DarkFg`, `Metro.typeBody`, `Metro.motionFast`, …).
2. **Controls** — `MetropolisControls.kt` holds exemplar `MetroButton`
   (outline + accent) and `MetroToggle`. They are the **pattern** for every other
   control: flat, square (`RectangleShape`), 2px border, one accent, no elevation,
   and the Metro press (slight scale-down).

Follow [`../../components.json`](../../components.json) for states/sizes and
[`../../AGENTS.md`](../../AGENTS.md) for the rules.
