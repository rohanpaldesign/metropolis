# metropolis-react

TypeScript React components for the Metropolis design system. They wrap the
Metropolis CSS classes and add the Metro press tilt as a hook — so they render
**real elements**, stay controlled, and theme through the same tokens.

## Load the stylesheet (once)

The components apply classes like `c-btn`; the look comes from the Metropolis
stylesheet, which your app loads once. Either way works:

```html
<!-- simplest: the CDN, no build step -->
<link rel="stylesheet"
      href="https://cdn.jsdelivr.net/gh/rohanpaldesign/metropolis@main/dist/metropolis.min.css">
```
```ts
// or, with the npm package, import it once at your app entry:
import "metropolis-css/metropolis.css";
```

## Install & use

```bash
npm i metropolis-react          # + the stylesheet above
# peer deps: react, react-dom
```
```tsx
import { Button, LinkButton, Toggle } from "metropolis-react";

function Example() {
  const [on, setOn] = useState(false);
  return (
    <>
      <Button>button</Button>
      <Button variant="accent" icon={<PlusIcon />}>new</Button>
      <Button variant="accent" fullWidth>save changes</Button>
      <LinkButton>cancel</LinkButton>
      <Toggle checked={on} onChange={setOn} aria-label="Wi-Fi" />
    </>
  );
}
```

> **Today vs. launch.** The source lives here in `code/react/`; you can copy the
> files in and load the stylesheet via the CDN right now. The published
> `metropolis-react` package (so `npm i` + `import` works as above) ships at the
> v0.50-beta launch — the package is already configured (`package.json`,
> `tsconfig.json`, `npm run build` → `dist/`); publishing is one command once the
> npm name is claimed.

## Exports

`Button`, `LinkButton`, `Toggle`, `Checkbox` / `Choices`, `RadioGroup` / `Radio`,
`TextField` / `TextArea` / `PasswordField`, `Slider`, and the `useTilt` hook.
Components without a typed wrapper yet are composed from the classes — see each
component's **react** tab on its page, and `components.json` for the class list.

## Conventions

- Real elements (`<button>`, `<input>`), never a `div` dressed up as a control —
  focus and keyboard come for free.
- The press tilt is `useTilt`; it respects `prefers-reduced-motion`. `tilt={false}`
  opts out.
- App-owned state (a toggle's on/off) is **controlled** via props.
- Theming is the stylesheet's tokens — set `data-theme="light"` on a parent.
