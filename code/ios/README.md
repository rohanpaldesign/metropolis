# Metropolis — SwiftUI (iOS)

Build against the **tokens**, not a ported widget set.

1. **Tokens** — add `tokens/dist/Metropolis.swift` (the `Metro` enum: `Metro.accent`,
   `Metro.darkFg`, `Metro.typeBody`, `Metro.motionFast`, …).
2. **Controls** — `MetropolisControls.swift` holds an exemplar `MetroButtonStyle`
   (outline + accent) and `MetroToggle`. They are the **pattern** for every other
   control: flat, square (`cornerRadius 0`), 2px border, one accent, no shadow,
   and the Metro press (slight scale-down, not a highlight).

Follow [`../../components.json`](../../components.json) for states/sizes and
[`../../AGENTS.md`](../../AGENTS.md) for the rules.
