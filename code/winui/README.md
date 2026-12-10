# Metropolis — WinUI 3 (desktop)

Metro's authentic home. Build desktop apps against the **tokens**, not a ported
widget set.

1. **Tokens** — merge `tokens/dist/Metropolis.xaml` (colours, brushes, type,
   spacing, motion as `ResourceDictionary` keys like `MetroAccent`, `MetroDarkFg`,
   `MetroRadius`, `MetroTypeBody`).
2. **Controls** — `MetropolisControls.xaml` holds exemplar `Button` (outline +
   accent) and `ToggleSwitch` styles. They are the **pattern** for every other
   control: flat, square (`CornerRadius=0`), 2px border, one accent, no shadow,
   and a press "tilt" (animate `PlaneProjection.RotationX`).

Follow the component specs in [`../../components.json`](../../components.json) and
the rules in [`../../AGENTS.md`](../../AGENTS.md) for states, sizes and a11y.
