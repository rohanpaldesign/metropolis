# Launch checklist

Running list of what to do to take Metropolis from "ready in the repo" to
"launched as **v0.50.0-beta**." Ordered by dependency — do the phases top to
bottom. **You** = needs your account/decision; **Claude** = I can do it in the repo.

Last updated: 2026-12-09.

---

## Phase 0 — Claim & buy (do early; these have lead time)

- [ ] **Claim the npm names** so nobody else takes them: `metropolis-css` and `metropolis-react`. *(You — check they're free; if taken, tell me the names to use and I'll reconcile the repo.)*
- [ ] **Decide & buy the domain** (leaning `metropolis.design`; keep ≥1 year). Buy early so DNS is ready. *(You)*

## Phase 1 — Version cutover to v0.50.0-beta

- [ ] Set version to `0.50.0-beta` in: `tokens/tokens.json` (`$version`), `package.json`, `code/react/package.json`, `components.json`. *(Claude)*
- [ ] Rebuild tokens so every generated file (CSS/SCSS/JS/JSON + `Metropolis.xaml/.swift/.kt`) restamps with the new version. *(Claude — `npm run build`)*
- [ ] **Restart the changelog** at `0.50.0-beta (beta)` — fresh first entry; archive or drop the old 0.1–1.0 history. *(Claude)*
- [ ] Confirm no stray "1.0.0" or "v1.0.0" strings remain in docs. *(Claude)*

## Phase 2 — Build & QA

- [ ] Full build: `npm run build` (tokens + minified `dist/`). *(Claude)*
- [ ] QA pass: both themes meet WCAG AA, keyboard + focus on every component, `prefers-reduced-motion` honoured, Lighthouse, cross-browser (Chrome/Firefox/Safari), mobile viewport. *(Claude can run most; you spot-check)*
- [ ] Verify `metropolis-react` compiles and `npm pack` contains the built `dist/`. *(Claude)*

## Phase 3 — Tag & release

- [ ] Commit everything; push to `main`. *(You approve the push)*
- [ ] Git tag **`v0.50.0-beta`** + GitHub Release with notes. *(Claude via browser, or you)*

## Phase 4 — Publish packages

- [ ] `npm publish` **`metropolis-css`** first. *(You — needs `npm login`)*
- [ ] `npm publish` **`metropolis-react`** (peer-depends on `metropolis-css`). *(You)*
- [ ] **Pin the CDN examples to the tag** — switch the get-started / README snippets from `@main` to `@v0.50.0-beta`. *(Claude)*
- [ ] Smoke-test: fresh project, `npm i metropolis-react` + the CDN link render correctly. *(Claude/You)*

## Phase 5 — Domain wiring

- [ ] Add `CNAME` file to the repo + DNS records at the registrar. *(You set DNS; Claude adds CNAME)*
- [ ] Update `homepage` in `package.json`, canonical URLs, and any absolute links from the GitHub Pages URL to the domain. *(Claude)*
- [ ] Keep the old `rohanpaldesign.github.io/metropolis` URL **301-redirecting** to the domain for ≥1 year (SEO). *(You/Claude)*

## Phase 6 — Figma kit

- [ ] Publish the Figma kit to the Figma Community. *(You — needs your Figma account)*
- [ ] Update the website's Figma callout (currently "on the way") and get-started link to the published kit. *(Claude)*

## Phase 7 — SEO & sharing polish

- [x] Favicon + touch icons — logo mark (`favicon.svg`, `favicon-32/16.png`, `apple-touch-icon.png`) wired on every page. *(done)*
- [ ] Open Graph / Twitter meta + a share image. *(Claude)*
- [ ] `sitemap.xml`, `robots.txt`, canonical tags on every page. *(Claude)*

## Phase 8 — Announce

- [ ] Launch posts + design-gallery / showcase submissions. *(You)*

---

## Already done (so this list stays honest)

- Agent layer: `AGENTS.md`, `components.json`, `llms.txt`.
- Native token exports (`Metropolis.xaml/.swift/.kt`) + exemplar controls (`code/winui|ios|android`).
- React components build-ready (`metropolis-react`: `package.json`, `tsconfig.json`, barrel, compiles clean).
- Root package reconciled to `metropolis-css` with an `exports` map.
- All 24 component pages: web / react code sub-tabs + "Other platforms" signpost.
- Distributable rebuilt and current; docs reconciled (README, get-started, AGENTS, component READMEs).
- Tokens page, components page, tokens/README and root README now document the native exports + per-platform code with clarity.
- New `downloads.html` hub (web/CDN, npm, tokens, native, Figma) + homepage tile.
- Favicon (logo mark) on every page.
- Site fixes: global link colour (no more default blue; root cause was a missing base `a{color}`), homepage title spacing, components search renamed to "search components" + padding, demo phone-shell preload so the frame never loads after its contents.
