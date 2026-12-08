# Metropolis

A faithful, **unofficial** reconstruction of Microsoft's **Metro** design language — the signature *interactions*, built to the documented specs rather than eyeballed.

Metro (the design language behind the Zune HD, Windows Phone 7/8, the Xbox 360 dashboard and Windows 8) was defined by typography, flat color, and above all **motion**. This is a self-contained demo that reproduces that motion so you can feel it in the browser.

## What it reproduces

| Interaction | Where it lives | Spec basis |
| --- | --- | --- |
| **Turnstile** page navigation | tap any tile | WP Toolkit `TurnstileTransition` — children rotate about an edge in staggered 3D succession |
| **Tilt on press** | press/hold anything | WP Toolkit tilt effect — rotate toward the contact point, ~200ms return |
| **Live Tile** flip + badges | Start screen | flip/cycle tile templates |
| **Panorama** with parallax | People | background pans at ~0.3× the content; the title bleeds off-edge |
| **Pivot** | Mail | tabbed horizontal peer views, swipe or tap |

Plus the **type ramp** (Segoe stack + Metro sizes), one **accent over a dark/light theme**, the 20px grid, a 72px app bar and a 32px status bar.

## Run it

No build, no dependencies. Open `index.html` in any modern browser, or serve the folder:

```bash
python3 -m http.server 8000   # then visit http://localhost:8000
```

## Controls

- **Tap a tile** → navigate (turnstile). The **←** app-bar button goes back (reverse turnstile).
- **Press and hold** any tile, button or list row → tilt.
- Side panel: swap the **accent** (the 10 canonical WP accents), toggle **dark/light**, or turn **motion** off (also respects `prefers-reduced-motion`).

## Structure

```
index.html      # markup: start screen, panorama, pivot, about, app bar
css/metro.css   # design tokens (type ramp, color, grid, motion) + components
js/metro.js     # tilt, turnstile, tile flip, panorama parallax, pivot
```

## Fidelity notes

- Durations use the modern Metro/Fluent tokens (250 / 167 / 83 ms); page transitions ~350ms.
- Easing approximates `ExponentialEase` (EaseOut) as `cubic-bezier(0.1, 0.9, 0.2, 1)` and `QuadraticEase` (EaseInOut) as `cubic-bezier(0.4, 0, 0.2, 1)`.
- 3D effects use CSS `perspective` + `preserve-3d`. For pixel-exact timing/angles, the ground truth is the open-source Silverlight/Windows Phone Toolkit and the frame-measured `metroweb` port.

## Disclaimer

Not affiliated with or endorsed by Microsoft. "Metro", "Windows", "Segoe" and related marks belong to Microsoft. This is an independent homage for design study. Segoe UI is not redistributed; the CSS falls back to the system font where Segoe is unavailable.

## License

MIT — see [LICENSE](LICENSE).
