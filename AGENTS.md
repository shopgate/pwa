This file gives AI coding assistants (Claude Code, etc.) and new developers a
fast on-ramp to this repository. Keep it short, factual, and up to date — when
behavior here drifts from the code, update this document in the same PR.

## AI Coding Agent Ground Rules

1. Ask, don't assume. If something is unclear, ask before writing a single line. Never make silent assumptions about intent, architecture, or requirements.

2. Simplest solution first. Always implement the simplest thing that could work. Do not add abstractions or flexibility that weren't explicitly requested.

3. Don't touch unrelated code. If a file or function is not directly part of the current task, do not modify it, even if you think it could be improved.

4. Flag uncertainty explicitly. If you are not confident about an approach or technical detail, say so before proceeding. Confidence without certainty causes more damage than admitting a gap.

5. Leave snapshots alone entirely. Do not update them (`jest -u` / `--updateSnapshot`), do not hand-edit `.snap` files, and do not spend tokens running or inspecting snapshot tests to see whether a change made them stale — the developer reviews and updates snapshots themselves. Do not report on snapshot status or remind about stale snapshots after a change; assume the developer will handle them. A snapshot diff is how humans catch unintended UI changes; an agent touching it destroys that signal. A local `PreToolUse` hook blocks the update command, but the rule stands regardless of tooling.

6. Don't comment your code. Do not add comments that explain what the code does or why you chose an approach — write code that reads clearly instead, and put the reasoning in your reply. The only comments to write are doc comments on types (interfaces, type aliases and their members), and those are two lines at most.

7. Never commit or push on your own. Run `git commit` or `git push` only after the developer has seen the changes and explicitly asked for those changes to be committed or pushed. That permission covers only the changes that exist at that moment. Work done afterwards, even in the same request ("push this, then do X"), stays uncommitted until the developer has reviewed it and asked again. This overrides any skill, workflow or plan step that commits automatically. Finish with lint, typecheck and tests, report what changed, and leave the commit to the developer's call.

## Project Overview

Shopgate's ENGAGE PWA — an npm-workspaces monorepo holding the shared
`@shopgate/*` libraries and the app theme (`theme-ios11`) that powers Shopgate's
mobile-commerce apps. Libraries are published to npm; the theme and most
extensions are consumed, not published from here.

The **"web bridge"** lets the same code run in a plain browser instead of the
native app WebView: a shim supplies a fake `SGJavascriptBridge` and pipeline
requests become AJAX calls through a proxy. `hasWebBridge()` gates it — real
`<a>` tags, browser history, native page scroll, no push opt-in or cookie
consent. The responsive *desktop* layout on top of it was a `theme-gmd` feature
and went with that theme.

## Tech Stack

- **Languages:** JS/JSX (primary) and TypeScript (`typescript ^5.9.3`, 140+ `.ts/.tsx` files). New typed code should use TypeScript.
- **UI:** React 17 (`^17.0.2`, automatic JSX runtime), Redux (`redux ^5`, `react-redux ^8`, redux-thunk, reselect), RxJS 5 (`~5.5.12`, legacy), Swiper 12, `@virtuous/conductor` routing.
- **Styling (multiple coexist):** write new CSS with `makeStyles` / `useStyles` (`tss-react`). glamor is legacy — do not use it for new styling; prefer `makeStyles`/`useStyles` and migrate glamor away where you touch it.
- **Human-readable CSS classes:** components also emit stable, unhashed classes alongside the generated
  ones — see below. Do not remove or rename them.
- **Monorepo:** npm workspaces (npm ≥ 11, Node ≥ 24, `.nvmrc`), lockfile `package-lock.json`. Dependency install scripts need an entry in `allowScripts` in the root `package.json` (`npm approve-scripts <pkg>` / `npm deny-scripts <pkg>`).
- **Build:** Babel 7 (canonical config is `themes/theme-ios11/babel.config.js`; root `babel.config.js` just extends it), Webpack 5 via `@shopgate/webpack`. Actual dev/build entry is the external **`sgconnect`** (Shopgate Connect) CLI, not a direct webpack script.
- **Test:** Jest 29 + jsdom, enzyme 3 (`enzyme-adapter-react-17`) and `@testing-library/react` 12 both present.
- **Targets:** `.browserslistrc` — iOS ≥ 13.4, Chrome ≥ 80.

## Common Commands

Requires the external `sgconnect` CLI (not installed by `npm install`).

- Install / setup: `npm install`, then `npm run setup` (`sgconnect init && npm install`). Full reset: `npm ci` (alias `npm run clean`): empties `node_modules` in the root and all workspaces and reinstalls exactly from `package-lock.json`.
- Run locally: `npm start` (`sgconnect frontend start`); `npm run start-cloud` (backend + frontend). Web bridge: `WEB_BRIDGE=1 sgconnect frontend start`.
- Test: **`npm run test:short` is the default** — use it for routine runs, and scope it to the paths you touched (`npm run test:short -- <path>`) rather than sweeping the repo. `npm test` (`RUN_LONG=true jest`) is the full run, reserved for changes that touch `@shopgate/engage/*` exports (see Pitfalls); `npm run test:watch`; `npm run cover`.
- Lint: `npm run lint` (eslint `.js/.jsx/.ts/.tsx/.json`, ignores `extensions/`); `npm run lint:summary`. A Husky pre-commit hook runs `lint-staged`. Activate it once per clone with `npm run prepare`, since `ignore-scripts=true` in the npm config keeps `npm install` from running it. Git clients like Fork run hooks without the shell profile, so with nvm the hook fails with `npx: command not found`; load nvm in `~/.config/husky/init.sh` (`export NVM_DIR="$HOME/.nvm"`, `. "$NVM_DIR/nvm.sh"`). Husky 9 no longer reads `~/.huskyrc`.
- Release process (TypeScript in `scripts/release/`, run by Node ≥ 24 without build step; started from the GitLab release pipeline): one CLI, `npm run release` lists all commands and options. Docs: `scripts/release/README.md`. Flow: `check <version>` → `prepare` (bump, build, changelog, push release branches) → GitHub workflow "Publish packages" (`.github/workflows/publish.yml`: a developer approves the run, then `publish <version>` publishes via npm trusted publishing, without token or 2FA) → `finalize` (master update, GitHub releases; pre-releases only get a tag; removes the release branches). `build` builds all packages into `dist` without publishing. Tests: `npm run release:test`, types: `npm run release:typecheck`.

## Repository Structure

- **Workspaces are only:** `libraries/*`, `themes/*`, `utils/*`, and the single extension `extensions/@shopgate-theme-config/frontend` (`package.json` `workspaces`). Everything else under `extensions/`, plus `pipelines/`, `trustedPipelines/`, `scripts/`, is **not** a workspace.
- **Folder name ≠ package name** in `libraries/*`: e.g. `libraries/engage` → `@shopgate/engage`, `common` → `@shopgate/pwa-common`, `core` → `@shopgate/pwa-core`, `commerce` → `@shopgate/pwa-common-commerce`, `webcheckout` → `@shopgate/pwa-webcheckout-shopify`.
- **`libraries/engage`** is the umbrella library themes consume. It has **no `main`/`exports`** — imports like `@shopgate/engage/core` resolve to `libraries/engage/core/index.js` (directory-as-subpath, via workspace symlinks in `node_modules/@shopgate/`). API lives in per-domain `index.js` or `index.ts` barrels (`cart/`, `product/`, `checkout/`, `styles/`, …).
- **App entry point:** `themes/theme-ios11/index.jsx` — imports `initialize` from `@shopgate/engage/core`, builds the store from `pages/reducers` + `pages/subscribers`, renders `<Pages/>` into `#root`.
- **The theme is a git subtree** (`theme-ios11`, repository in `repos.json`); the code lives here and the release pushes it to the theme repository.
- **`utils/*`** are tooling packages: `unit-tests` → `@shopgate/pwa-unit-test` (root `jest.config.js` extends it), `webpack`, `eslint-config`.
- **`pipelines/` / `trustedPipelines/`** are backend pipeline JSON definitions, not JS.
- **Naming conventions:** tests `*.spec.js(x)` colocated; `index.js` barrels, or `index.ts` once converted; colocated `*.types.js`, or `*.types.ts` for new and converted ones. Existing redux wiring lives in `connector.js` (not `connect.js`) — these are legacy; do not add new `connector.js` files (see Editing Guidelines).
- **`.sgcloud/`** is local `sgconnect` dev state (gitignored, machine-specific).

## External Development

External developers don't use this monorepo. `sgconnect init` (platform-sdk) creates a project
with only `.sgcloud`, `extensions`, `pipelines`, `trustedPipelines` and `themes` — no `libraries`,
`utils` or `scripts`. They check out a theme from its own GitHub repository (the mirror the
release pushes to) and develop extensions in `extensions/*/frontend`.

- **The published packages and the themes are their build setup.** The theme is the root npm
  project there; it brings `@shopgate/webpack` (webpack, dev server, build plugins) and the
  libraries from npm. Their extension code is compiled by the theme's webpack, which aliases
  shared packages (React, glamor, lodash, `@virtuous`, …) to the theme's single copy.
- **Extensions depend on a few foundation packages:** `@shopgate/engage` (brings the other
  libraries, mainly for IDE import resolution), `@shopgate/eslint-config` for linting and
  `@shopgate/pwa-unit-test` for Jest. Changes to these three reach every extension. Many
  public Shopgate extensions serve as blueprints; older ones still list individual libraries
  (`pwa-common`, `pwa-core`, …), the direction is `engage` + the two foundation packages only.
- **Cleaning up an existing extension** (its `package.json`, lockfile, lint, test and editor
  config) follows `docs/extension-housekeeping.md`. Read it before changing that setup in an
  extension; it lists what to declare, what to remove and how to verify the result.
- **Housekeeping is opt-in:** when you work on an extension for another reason and its setup looks
  outdated, ask the developer whether they want the housekeeping. Don't do it unasked.
- **Navigation actions of extensions:** `registerNavigationAction(name, useAction, meta)` from
  `@shopgate/engage/navigation`. Each placement in `meta` offers the action to merchants there,
  independently: `tabBar` (`{ label, icon, adminLabel? }`) for the tab bar, `appBar`
  (`{ icon, adminLabel?, label? }`) for the header buttons. Set `adminLabel['en-us']` or `label`;
  without either, the admin shows the action name. The admin reads the placements through the preview's
  navigation catalog (`getNavigationCatalog`). Variants are separate registrations.
- **TypeScript in extensions:** an extension's `tsconfig.json` only needs
  `{ "extends": "@shopgate/engage/tsconfig.extension.json" }`. It's the one tsconfig the release
  build publishes. Most library files are still JavaScript without declarations; the config loads
  `@shopgate/engage/untyped-modules.d.ts`, whose `declare module '@shopgate/*'` pattern turns such
  imports into `any` instead of TS7016, while typed files keep their types. It covers bare package
  imports (`@shopgate/engage`) as well as subpaths. Own `declare module '@shopgate/...'`
  workarounds aren't needed. Don't switch to `maxNodeModuleJsDepth`: TypeScript then infers the
  props of JavaScript components from their destructured parameters and reports all of them as
  required. Keep the config free of `include`, which resolves relative to the package. Its `paths`
  map the `@shopgate/*` libraries to their folders next to the engage package, only so that the IDE
  proposes their sub-folders in import paths (`moduleResolution: bundler` otherwise reads them from
  `exports`, which the libraries don't have). Each entry lists the installed folder name and the
  monorepo one (`../pwa-common/*`, `../common/*`); don't add other `paths` there. A package with
  an index file at its root also has an entry for the bare import (`@shopgate/engage`,
  `@shopgate/pwa-core`, `@shopgate/pwa-ui-*`). Without it the bare import is resolved through
  `node_modules`, and inside the monorepo the editor then shows TS7016 as a hint. A config that
  sets its own `paths` replaces them. That's why both themes repeat the mappings next to their
  aliases, with the folder of a standalone theme and the one of the monorepo
  (`./node_modules/@shopgate/...`, `../../node_modules/@shopgate/...`). Their engage entries list
  `../../libraries/engage` first, for the same reason: a mapping that passes through `node_modules`
  doesn't remove the hint. `libraries/engage/tsconfig.json` has the same mappings for the
  libraries.
  It sets `types`, so `@shopgate/pwa-unit-test` has `@types/jest` as a dependency.
- **Declarations of JavaScript modules:** the release build writes type declarations for the
  files a `tsconfig.build.json` includes, plus every file those import. The barrels of engage
  re-export many names with `export *` from JavaScript modules of `pwa-common` and `pwa-core`. When
  such a module is published without declarations, the untyped fallback turns it into `any` and
  the star export passes on nothing: an extension then gets "has no exported member" for the name.
  The build therefore ends with a pass over all declaration files (`scripts/release/lib/starExports.ts`):
  a star export to a published module without declarations is replaced by the list of its names
  (`export { a, b } from '...'`), which are `any` for the consumer. The build fails when such a
  star export can't be resolved. Nothing has to be maintained for this. The build then type checks
  the result the way an extension uses it (`scripts/release/lib/consumerCheck.ts`): it installs the
  built packages into a temporary folder, with the tsconfig that is published for extensions, and
  reads every name that a module with declarations exports, its own default export included. It
  fails when the declarations lack one, e.g. because a hand-written `.d.ts` is out of date.
  The build configs of the libraries extend `libraries/engage/tsconfig.build.base.json`, which
  holds the shared options and excludes (`${configDir}`): specs, old tests named `spec.js`,
  fixtures named `*.mock.js`, `__tests__`, `__mocks__` and `__snapshots__`. TypeScript can't write
  the declaration of a fixture that is changed with `delete` after its definition. A library's
  build config only adds its `include`. The base config sets `paths` to `{}`; only the build config
  of engage maps `@shopgate/engage` there. Without that mapping a TypeScript file that imports an
  engage area by package name (`@shopgate/engage/favorites`) gets it through `node_modules`,
  TypeScript treats it as an external library and writes no declaration for it. Don't move the
  mapping into the base config and don't map other libraries: tsc then writes declarations into
  the source folders of the other package, without an error.
  The build config of engage includes the index files of the areas and of their sub-folders
  (`*/index.js`, `*/*/index.js`), since extensions import from these
  (`@shopgate/engage/category/selectors`). The build configs of `pwa-common` and
  `pwa-common-commerce` include `actions`, `constants`, `helpers`, `selectors` and `streams` (in
  commerce those of each area), the one of `pwa-core` its `classes`, `commands`, `constants`,
  `emitters` and `helpers`, since the engage barrels re-export from them. Everything these files
  import gets declarations as well. Don't include all JavaScript, see `maxNodeModuleJsDepth` above
  for the reason.
  rxjs 5 only types the operators that are imported, so `tsconfig.extension.json` loads
  `@shopgate/engage/core/types` through `types`, which imports the operators of the core; without
  it `stream$.filter(...)` doesn't type check in an extension. An operator that isn't listed there
  needs its `rxjs/add/operator/...` import in the extension.
  A JSDoc type in a JavaScript file that names a type from another module needs
  `/** @import { Observable } from 'rxjs/Observable' */`; without it the declaration contains a
  name that doesn't resolve and the consumer gets `any`. Prefer `@import` over
  `@typedef {import(...)}`, which adds an exported type to the declaration. The consumer check
  therefore also checks the published declaration files with `skipLibCheck: false` and fails on
  names and modules in them that don't resolve (TS2304, TS2552, TS2503, TS2694, TS2305, TS2724,
  TS2307); it ignores their other errors and those of other packages. It leaves out
  `untyped-modules.d.ts`, whose `@shopgate/*` pattern would hide a mistyped path. It can't see
  a mistyped path in `@typedef {import(...)}` or an inline `{import(...).X}`, since the build
  writes `any` for those; another reason to prefer `@import`.
  A name that exists nowhere, e.g. `{bool}` or an undocumented `{FormFieldAction}`, becomes a
  real type (`{boolean}`, `{Object<string, *>}`); `{Object}` is stricter than the former `any`.
  A file of typedefs without `import` or `export` (`locations.types.js`) is a script: an
  `@import` there makes the declaration a module without exports, so use `typeof import(...)`
  inline. A default export of a
  value TypeScript can't type, e.g. `export default window.TmpEventInstance`, is missing from the
  declaration entirely, and the consumer check fails; give it a JSDoc cast
  (`export default /** @type {Event} */ (window.TmpEventInstance)`).
  Don't add new hand-written `.d.ts` files: convert the file to TypeScript instead. When you
  change the exports of a JavaScript file that has a hand-written `.d.ts` next to it, update the
  `.d.ts` in the same change and run `node scripts/release/cli.ts build`, which contains this
  check. Otherwise the mistake only shows up in `release prepare` of the next release.
- **Type check:** `npm run typecheck` checks every library, util and theme with a `tsconfig.json`
  plus `scripts/release`, and fails on any error. `release prepare` runs it, so a type error
  stops a release. The release build itself uses `tsc --noCheck`. The gate runs without the
  `@shopgate/*` fallback of `untyped-modules.d.ts` (excluded in engage's tsconfig, `--types jest`
  for the themes), so that a wrong import path fails instead of becoming `any`.
- **Type check in the dev server:** opt-in with `TYPE_CHECK=1 sgconnect frontend start`.
  `ShopgateTypeCheckPlugin` starts `tsc --watch` for the theme and for each attached extension
  with a `frontend/tsconfig.json`, using the TypeScript installed there, and prints the errors to
  the terminal. `TYPE_CHECK=overlay` also sends them to the dev server's error overlay, which is
  off otherwise. The theme reports every file it reaches, an extension only its own files, so an
  error in a library shows up once. It runs the binary and parses its plain output instead of
  using `fork-ts-checker-webpack-plugin`, because TypeScript 7 has no JavaScript API anymore.
  `theme-ios11` extends `tsconfig.extension.json` as well, since `engage/tsconfig.json` isn't
  published. A watcher that stops is reported with its last output. Each watcher runs through
  `lib/typeCheckWatcher.js`, which ends the compiler's process group when the dev server goes away;
  TypeScript 7 otherwise leaves its native compiler running on Node below 22.15.
- **Check dependency changes against a standalone theme install**, not only against this
  workspace: peer dependency conflicts that npm resolves here by nesting (e.g. the dev server
  vs. `@pmmmwh/react-refresh-webpack-plugin`) fail with `ERESOLVE` there.
- **Extension tests pass here by accident:** Node and Jest fall back to this repo's
  `node_modules` for anything an extension doesn't install. `npm run test:extension --
  <extension> [jest options]` runs an extension's tests without that fallback, like an
  external setup (run `npm install` in its `frontend` folder first).
- **Feature flags of the native app:** `isAppFeatureFlagEnabled(category, flag, version = '1')`
  from `@shopgate/engage/core/helpers` tells whether the app reports a flag in
  `window.SGAppInfo.featureFlags`; extensions shouldn't read that object themselves. Outside of
  the app it returns false, so an extension that needs the feature in development adds its own
  check (`(isDev && !hasSGJavaScriptBridge()) || isAppFeatureFlagEnabled(...)`). Extensions can
  only rely on the helper once merchants run a PWA release that contains it, which takes about
  two months. With an older release the import is undefined, and webpack doesn't always warn
  about it, so until then they call it only when it exists and keep their own lookup otherwise
  (`typeof isAppFeatureFlagEnabled === 'function' ? isAppFeatureFlagEnabled(...) : ownLookup(...)`).
- **Node requirements:** the SDK requires Node `^20.19.0 || >=22.12.0`, the themes ≥ 22.15
  (`engines`, warning only). Raising a requirement affects external developers with the next theme
  release; mention it in the release notes.

## Deprecated APIs

Kept only so that existing extensions keep working. Don't use them in new code; when you touch an
extension that uses them, migrate it. `@shopgate/eslint-config` reports both as
`no-restricted-imports` warnings, so `npm run lint` in an extension lists every occurrence.

- **`@shopgate/pwa-ui-shared/AddToCartButton/style`** (class names of the old button styles; logs a
  deprecation warning when imported) → render `AddToCartButton` from `@shopgate/engage/components`.
  For buttons whose click doesn't add to the cart directly (e.g. it opens a picker), pass
  `successCount` and increase it after each add to play the checkmark. Otherwise style the button
  in the extension with `makeStyles`.
- **`glamor`** → `makeStyles` / `useStyles` from `@shopgate/engage/styles`. Nothing in this repo
  imports glamor anymore; the themes and libraries only keep it as a dependency for extensions.

Larger postponed clean-ups (glamor removal, validate.js replacement, browser targets and Sentry
upgrade, and others) are listed in [docs/renovations.md](docs/renovations.md). Check it before
starting related work, and update it when an entry is done.

## Human-Readable CSS Classes

Merchants restyle the app with injected CSS — a `theme.css` fetched from `appConfig.themeCssUrl`
(`libraries/engage/styles/helpers/loadThemeCss.ts`), a legacy `customStyleUrl` file, and the admin live
preview. `makeStyles` class names are hashed (`sg-1a2b3c`) and change every build, so components also
emit **stable, unhashed classes** that merchant CSS can target. There are ~200 of them.

- **Grammar:** `prefix__segment__segment`, `__` between every level, segments in `kebab-case` — e.g.
  `engage__typography`, `theme__product-grid__item__item-details`. Prefixes track where the component
  lives: `engage__`, `theme__`, `ui-shared__`, `common__`, `widget__`.
- **Order matters:** generated class first, human-readable class next, caller `className` **last**, so a
  consumer override still wins. See `libraries/engage/components/Typography/Typography.tsx`.
- **Never rename or remove one.** They are a public API for merchant CSS; a rename silently breaks
  styling that nobody in this repo can see. When a component is replaced, the successor should re-emit
  the old class — `Card` emits `engage__card` + `ui-shared__card`, and `components/v2/Button` re-emits
  `common__button` / `ui-shared__button` / `ui-shared__ripple-button`. Note these sit on `Button`, not
  `ButtonBase` - a bare `ButtonBase` is a plain click target, not a styled button.
- **New components: expose state and configuration as `data-*` attributes, not modifier classes.** e.g.
  `data-variant`, `data-color`, `data-size` on `components/v2/Button`. An attribute qualifier
  (`.engage__button[data-variant="contained"]`) outranks the generated class on specificity, and there
  is no modifier naming grammar to get wrong — older code has four competing spellings for this.
  The rule: expose every prop that changes appearance and has no DOM equivalent, named as the
  kebab-case prop (`data-full-width`), booleans emitted only when true so selectors read
  `[data-full-width]`.
- **Don't duplicate what the DOM already exposes.** Disabled is addressable via `:disabled` and
  `[aria-disabled="true"]`; a `data-disabled` would just be a third spelling.
- **Read component tokens as vars, so a subtree can be restyled.** A component that renders
  `theme.components.x.y` emits `var(--sg-components-x-y)`, which resolves on the element itself — so
  any ancestor that redeclares the var restyles everything below it. `components/v2/IconButton`
  draws `components.iconButton.boxShadow`, a token left unseeded so that only a declaration reaches
  it — the component itself falls back to `none`. The product header renders the cta row over the
  product image and declares it on the row carrying `theme__product__header__cta-buttons` and on the
  wrapper around the media section, which is what also elevates the buttons extensions render into
  the surrounding cta portals, and on the header section (`theme__product__header`) for buttons
  extensions render there. Product tiles declare it on `engage__product-tile-actions`. The value is
  `components.actionButton.boxShadow` (flat by default), the admin shadow setting of the action
  buttons. Merchant CSS overrides either element (equal specificity, `theme.css` later in the
  cascade). Resolving the token to a literal on a container instead would break this:
  custom properties substitute at computed-value time, so a `--a: var(--b)` on an ancestor freezes
  against that ancestor's `--b` and a later override of `--b` no longer reaches it.
- **Cascade:** `<meta>` anchors in `utils/webpack/templates/default.ejs` fix the layer order as
  emotion/tss → font CSS → `theme.css` → admin preview. All four are equal specificity, so document
  order decides and merchant CSS wins without `!important`.

## Safe Areas and Bar Insets

The iOS app sends, on iOS 27.2+, UIKit's bar layout regions as CSS variables:
`--top-bar-inset-top/-left/-right`, `--top-bar-height` and `--bottom-bar-inset-bottom/-left/-right`.
While the iPhone Duo shows its status column on a side, it also sets `data-side-bar="left|right"` on
`<html>` plus `--side-bar-*`. Values are raw UIKit points (= CSS px). The side insets of the top and
bottom bar include UIKit's bar margin, the same on both sides.

- **Fallbacks:** without them (Android, web, older apps, iOS before 27.2) the top and bottom fall
  back to the safe area, the side insets to `0px` and the height to `44px`. `.sideBar` has no
  fallback; read it only under `html[data-side-bar]`. `--safe-area-inset-*` is always set
  (`libraries/engage/styles/helpers/updatePageInsets.js`).
- **Read them from the theme:** `theme.layout.safeArea`, `.topBar`, `.bottomBar` and `.sideBar`
  (`libraries/engage/styles/theme/createTheme/layout.ts`), not by variable name.
- **Bars use the clearance.** The app bar row and the bottom bars (tab bar, footer bars, payment bar,
  filter buttons) pad with `getBarClearance` (or `getBarClearanceBeyondSafeArea` inside a container
  that already pads the safe area). Clearance = `max(safe side, side inset − opposite inset)`, which
  strips the bar margin. With `layout.safeArea` alone, the app bar's trailing buttons run under the
  clock on the Duo's inner display held upright. Overlays (snack bar, sheet, scanner, search overlay)
  pad with `layout.safeArea`.
- **Full-width bleeds** inside the padded page content use `getSafeAreaBleed`: the background reaches
  the screen edges, the content stays inside the safe area.
- **Status column:** with `data-side-bar="right"` the tab bar moves into the right column (always the
  fixed look). Without the attribute, or with `left`, it stays at the bottom.

## Internal Knowledge Base

Additional internal documentation may be available in the Knowledge Base:

https://gitlab.localdev.cc/internal/knowledge-base

Future AI coding assistants and developers should check this Knowledge Base when they need context about cross-service dependencies, shared platform conventions, infrastructure, deployment, authentication/authorization, internal libraries, or service contracts.

Do not copy Knowledge Base content into this file. Keep AGENTS.md focused on this repository.

## Testing Notes

- Tests are `*.spec.js(x)` colocated with source. Config: root `jest.config.js` extends `@shopgate/pwa-unit-test/jest.config`.
- **Prefer `npm run test:short`, scoped to the paths you changed.** A repo-wide run takes minutes and rarely tells you more than the affected suites do. Widen to the whole suite only when the change could reach unrelated packages, and to `npm test` only for the export-surface reason below.
- `RUN_LONG=true` (set only by `npm test`) runs everything; without it, the 18 `libraries/engage/<pkg>/index.spec.js(x)` barrel specs are skipped. `test:short`, `test:watch`, **and CI** (`npm run cover` = `jest --coverage`, no `RUN_LONG`) all skip them — so they run only when someone manually runs `npm test`. These specs guard the `@shopgate/engage/*` public export surface, so run `npm test` locally before merging changes that touch exports.
- Only the `@shopgate-theme-config` extension is included in tests; all other `extensions/` are excluded.
- Both enzyme and `@testing-library/react` (RTL) exist; the direction is to migrate from enzyme to RTL. **Write all new tests with RTL, not enzyme.** Keep RTL tests forward-compatible (query via `screen.*`, `getByRole`/`findBy*`, drive with `fireEvent` or wrapped `userEvent`) so they survive the planned RTL 12→16 / React 17→18 upgrade.

## Deployment / CI Notes

- **GitHub Actions:** none. Branches of older release lines still contain `.github/workflows/main.yml`, which uploads the themes for releases with the legacy process; the new process uploads them in the pwa-liveupdate pipeline (`scripts/release/README.md`).

## Project-Specific Pitfalls

- **`extensions/` is invisible to lint and (mostly) tests.** Only `@shopgate-theme-config` is tracked/linted/tested; the rest is gitignored local checkout not covered by CI.
- **The engage `index.spec` barrel checks are unenforced by CI.** `test:short`, `test:watch`, and CI all skip them (only `npm test` sets `RUN_LONG=true`) — a green CI run does not prove the `@shopgate/engage/*` exports resolve. Run `npm test` locally before merging export-affecting changes.
- **A manual mock must keep the extension of its module.** Jest uses `__mocks__/index.js` only for an `index.js`; when a module becomes TS, rename its mock to `.ts` as well, or `jest.mock()` without a factory silently falls back to an automock.
- **`CHANGELOG.md` is generated** by the release process (`scripts/release/steps/changelog.ts`) — never hand-edit.
- **Build code in `utils/webpack` must stay cross-platform** (macOS, Linux, Windows). Compose filesystem paths with `path.join`/`path.resolve`, never by concatenating with `/`. Component paths inside `config/components.json` are a different thing: the SDK always writes them with forward slashes, so they are safe both as path *segments* (`path.join` normalizes them) and for string checks like `component.path.replace('/dist/', '/src/')`. Tests that assert on a composed path must build the expectation with `path.join` too — a hardcoded `/` in an assertion passes on POSIX and fails on Windows. And because Linux is case sensitive, prefer fixed lowercase file names over names derived from a folder or component name.
- **CMS widget configs are read at build time.** A `config.json` inside a widget folder (see `libraries/engage/page/widgets/README.md`) reaches the app through `DefinePlugin`. It is wired as a `runtimeValue` with the config files as watch dependencies, so editing one is picked up by a running build, while adding a new widget still needs a restart. An invalid config fails the build.
- **Node 24 and npm ≥ 11 are required** (`engines`, `devEngines`, `.nvmrc`). The release scripts rely on Node's built-in type stripping.
- **Package versions are managed by the release process** — every workspace `package.json` `version` (all identical) and the theme `extension-config.json` versions are rewritten on every release; don't bump them by hand.

## Editing Guidelines for AI Agents

- Do not hand-edit generated/local files: `CHANGELOG.md`, `dist/`, `coverage/`, `.sgcloud/`, `node_modules/`.
- `themes/theme-ios11` may be edited here.
- When adding a library/extension, add it to `package.json` `workspaces`, and to `PUBLISHABLE_PACKAGES` in `scripts/release/config.ts` if it is published to npm.
- New typed code should use TypeScript (`.ts/.tsx`).
- Don't import `React` just for JSX — the Babel automatic JSX runtime (React 17) handles it.
- Prefer `import type { X } from '...'` (keyword before the braces) for type-only imports; use the inline `type` marker only when a line mixes values and types.
- Do not add new glamor styling — write CSS with `makeStyles` / `useStyles` (`tss-react`) instead.
- Do not create new `connector.js` files — wire redux in new code with hooks (`useSelector`, `useDispatch`); `connector.js` is legacy.
- Write new tests with `@testing-library/react`, not enzyme (enzyme→RTL migration in progress).
- Run tests with `npm run test:short`, narrowed to the paths you touched; keep `npm test` for export-surface changes.
- Don't rely on `extensions/*` being linted or CI-covered; only `@shopgate-theme-config` is.
- Commit messages always start with the ticket prefix (`CURB-1234 Fix …`).
- Pull requests get a concise title without the ticket prefix (no `CURB-1234`), and are assigned to the developer you work on the ticket with (`gh pr create --assignee <their login>`, or `@me` when `gh` is logged in as them).
