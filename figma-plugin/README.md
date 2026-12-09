# Metropolis kit builder (Figma plugin)

Generates a Figma library from the same source as the website, so the kit can't drift: tokens come from [`tokens/tokens.json`](../tokens/tokens.json) and every icon from [`js/icons.js`](../js/icons.js). Running it builds pages, colour and text styles, all icons as components, the component set, and starter pattern screens.

## Run it

1. Build the plugin bundle (inlines the tokens and icon paths):
   ```bash
   npm run figma:build      # writes figma-plugin/code.js
   ```
2. In the **Figma desktop app**: Menu → Plugins → Development → **Import plugin from manifest…** → pick `figma-plugin/manifest.json`.
3. Open a new file, then Plugins → Development → **Metropolis kit builder**.

It creates these pages: **Cover, Foundations, Icons, Components, Patterns**.

## What it builds

- **Foundations** — paint styles for the ten accents and the dark/light neutrals, text styles for the type ramp, and visual swatches + a type specimen.
- **Icons** — all 141 icons as named components (`icon/<name>`), drawn from the real path data.
- **Components** — buttons, link, toggle, checkbox, radio, input, slider, tile, list row and badge as components (`component/<name>`), styled to the system.
- **Patterns** — a starter screen (sign-in); more to come.

## Scope & status

This is **v1**, and it was written against the Figma Plugin API but not executed in Figma during authoring, so the first run may surface an API quirk or two. It is built so one failing section won't abort the rest; it reports what succeeded and failed to the plugin console (Plugins → Development → Open console). Send me any errors and I'll fix the generator.

Coverage grows by adding builders in [`plugin.src.js`](plugin.src.js) and rebuilding; the component set and the patterns page are the parts still being filled out toward the full catalog.

## License

MIT, (c) Rohan Pal.
