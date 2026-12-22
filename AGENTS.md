This file gives AI coding assistants (Claude Code, etc.) and new developers a
fast on-ramp to this repository. Keep it short, factual, and up to date — when
behavior here drifts from the code, update this document in the same PR. Details
that only some tasks need go into the docs listed under "Read before you
change…", not into this file.

## AI Coding Agent Ground Rules

1. Ask, don't assume. If something is unclear, ask before writing a single line. Never make silent assumptions about intent, architecture, or requirements.

2. Simplest solution first. Always implement the simplest thing that could work. Do not add abstractions or flexibility that weren't explicitly requested.

3. Don't touch unrelated code. If a file or function is not directly part of the current task, do not modify it, even if you think it could be improved.

4. Flag uncertainty explicitly. If you are not confident about an approach or technical detail, say so before proceeding. Confidence without certainty causes more damage than admitting a gap.

5. Leave snapshots alone entirely. Do not update them (`jest -u` / `--updateSnapshot`), do not hand-edit `.snap` files, and do not spend tokens running or inspecting snapshot tests to see whether a change made them stale — the developer reviews and updates snapshots themselves. Do not report on snapshot status or remind about stale snapshots after a change; assume the developer will handle them. A snapshot diff is how humans catch unintended UI changes; an agent touching it destroys that signal. A local `PreToolUse` hook blocks the update command, but the rule stands regardless of tooling.

6. Don't comment your code. Do not add comments that explain what the code does or why you chose an approach — write code that reads clearly instead, and put the reasoning in your reply. The only comments to write are doc comments on types (interfaces, type aliases and their members), and those are two lines at most.

7. Never commit or push on your own. Run `git commit` or `git push` only after the developer has seen the changes and explicitly asked for those changes to be committed or pushed. That permission covers only the changes that exist at that moment. Work done afterwards, even in the same request ("push this, then do X"), stays uncommitted until the developer has reviewed it and asked again. This overrides any skill, workflow or plan step that commits automatically. Finish with lint, typecheck and tests, report what changed, and leave the commit to the developer's call.

8. The user of the app is a human being. Before you report a problem in a review, or write code or tests for it, go through the steps that lead to it and check that a user can take them: the app offers every step (the native app has no browser forward button, for example), and a person is fast enough for it (nobody starts a second swipe while a 200ms animation of the first one still runs). Name these steps in the finding. If a step is not possible, leave the problem out.

## Read before you change…

This file only has the rules every task needs. When your task touches one of these areas, read the
doc first; it holds the rules and pitfalls of that area.

| When your task touches… | Read first |
|---|---|
| An extension (`extensions/*`), or what extensions consume: the `@shopgate/*` packages, theme dependencies, navigation actions, native app feature flags, Node requirements, deprecated APIs | [docs/extensions.md](docs/extensions.md) |
| An extension's `package.json`, lockfile, lint, test or editor config | [docs/extension-housekeeping.md](docs/extension-housekeeping.md) |
| Exports of a library, `tsconfig*.json`, a `.d.ts`, JSDoc types, `npm run typecheck`, the dev server type check | [docs/typescript.md](docs/typescript.md) |
| Component markup or class names, a new component, `data-*` attributes, theme tokens and CSS variables | [docs/css-classes.md](docs/css-classes.md) |
| The app bar, tab bar, footer bars, overlays or full-width elements: safe areas, bar insets, the iPhone Duo | [docs/safe-areas.md](docs/safe-areas.md) |
| The system keyboard: fields inside bars, sheets or dialogs, bars that hide or move while typing | [docs/keyboard.md](docs/keyboard.md) |
| Releases, publishing, package versions, `CHANGELOG.md`, `scripts/release/` | [scripts/release/README.md](scripts/release/README.md) |
| CMS widgets (`libraries/engage/page/widgets/`) | [libraries/engage/page/widgets/README.md](libraries/engage/page/widgets/README.md) |
| A `widget-config-definitions.json` entry: page editor artwork, picker group, badges, Pro lock | [docs/widget-definitions.md](docs/widget-definitions.md) |
| Upgrades or larger clean-ups (glamor, validate.js, browser targets, Sentry, …) | [docs/renovations.md](docs/renovations.md); update it when an entry is done |
| Running the PWA in the app on an emulator, splash-screen hangs, test extensions and test files | [.claude/skills/dev-environment/SKILL.md](.claude/skills/dev-environment/SKILL.md) |
| Merging one branch into another, merge conflicts, opening a pull request | [.claude/skills/branch-sync-and-pr/SKILL.md](.claude/skills/branch-sync-and-pr/SKILL.md) |
| Other services, platform conventions, infrastructure, deployment, auth, service contracts | The [Knowledge Base](https://gitlab.localdev.cc/internal/knowledge-base); don't copy its content into this repo |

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

- **Languages:** JS/JSX (primary) and TypeScript (`typescript ^5.9.3`). New typed code uses TypeScript (`.ts/.tsx`).
- **UI:** React 17 (`^17.0.2`, automatic JSX runtime), Redux (`redux ^5`, `react-redux ^8`, redux-thunk, reselect), RxJS 5 (`~5.5.12`, legacy), Swiper 12, `@virtuous/conductor` routing.
- **Styling:** `makeStyles` / `useStyles` (`tss-react`) from `@shopgate/engage/styles`. glamor is deprecated.
- **Monorepo:** npm workspaces (npm ≥ 11, Node ≥ 24, `.nvmrc`), lockfile `package-lock.json`. Dependency install scripts need an entry in `allowScripts` in the root `package.json` (`npm approve-scripts <pkg>` / `npm deny-scripts <pkg>`).
- **Build:** Babel 7 (canonical config is `themes/theme-ios11/babel.config.js`; root `babel.config.js` just extends it), Webpack 5 via `@shopgate/webpack`. Actual dev/build entry is the external **`sgconnect`** (Shopgate Connect) CLI, not a direct webpack script.
- **Test:** Jest 29 + jsdom, `@testing-library/react` 12; enzyme 3 is legacy.
- **Targets:** `.browserslistrc` — iOS ≥ 13.4, Chrome ≥ 80.

## Common Commands

Requires the external `sgconnect` CLI (not installed by `npm install`).

- Install / setup: `npm install`, then `npm run setup` (`sgconnect init && npm install`). Full reset: `npm ci` (alias `npm run clean`): empties `node_modules` in the root and all workspaces and reinstalls exactly from `package-lock.json`.
- Run locally: `npm start` (`sgconnect frontend start`); `npm run start-cloud` (backend + frontend). Web bridge: `WEB_BRIDGE=1 sgconnect frontend start`. Type check in the dev server: `TYPE_CHECK=1`.
- Test: `npm run test:short -- <path>` (default, see Testing); `npm test` (full run); `npm run test:watch`; `npm run cover`; `npm run test:extension -- <extension>` (an extension without this repo's `node_modules`).
- Lint: `npm run lint` (eslint `.js/.jsx/.ts/.tsx/.json`, ignores `extensions/`); `npm run lint:summary`.
- Type check: `npm run typecheck` (fails on any error; a type error stops a release).
- Pre-commit hook: Husky runs `lint-staged`. Activate it once per clone with `npm run prepare`, since `ignore-scripts=true` in the npm config keeps `npm install` from running it. Git clients like Fork run hooks without the shell profile, so with nvm the hook fails with `npx: command not found`; load nvm in `~/.config/husky/init.sh` (`export NVM_DIR="$HOME/.nvm"`, `. "$NVM_DIR/nvm.sh"`). Husky 9 no longer reads `~/.huskyrc`.
- Release: `npm run release` lists all commands and options; the flow is in `scripts/release/README.md`. Tests: `npm run release:test`, types: `npm run release:typecheck`.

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

## Code Conventions

- New typed code uses TypeScript (`.ts/.tsx`).
- Don't import `React` just for JSX — the Babel automatic JSX runtime (React 17) handles it.
- Prefer `import type { X } from '...'` (keyword before the braces) for type-only imports; use the inline `type` marker only when a line mixes values and types.
- Write new CSS with `makeStyles` / `useStyles`; don't add glamor styling, and migrate glamor away where you touch it.
- Do not create new `connector.js` files — wire redux in new code with hooks (`useSelector`, `useDispatch`); `connector.js` is legacy.
- **Components emit stable, human-readable CSS classes** (e.g. `engage__card`) that merchant CSS targets. Never rename or remove one, keep the class order (generated, human-readable, caller `className` last), and expose state as `data-*` attributes. Details: [docs/css-classes.md](docs/css-classes.md).
- Extensions read native app feature flags with `isAppFeatureFlagEnabled` from `@shopgate/engage/core/helpers`, not from `window.SGAppInfo`. Details: [docs/extensions.md](docs/extensions.md).
- Do not hand-edit generated/local files: `CHANGELOG.md`, `dist/`, `coverage/`, `.sgcloud/`, `node_modules/`.
- `themes/theme-ios11` may be edited here.
- When adding a library/extension, add it to `package.json` `workspaces`, and to `PUBLISHABLE_PACKAGES` in `scripts/release/config.ts` if it is published to npm.

## Testing

- Tests are `*.spec.js(x)` colocated with source. Config: root `jest.config.js` extends `@shopgate/pwa-unit-test/jest.config`.
- **Prefer `npm run test:short`, scoped to the paths you changed.** A repo-wide run takes minutes and rarely tells you more than the affected suites do. Widen to the whole suite only when the change could reach unrelated packages, and to `npm test` only for the export-surface reason below.
- `RUN_LONG=true` (set only by `npm test`) runs everything; without it, the 18 `libraries/engage/<pkg>/index.spec.js(x)` barrel specs are skipped. `test:short`, `test:watch`, **and CI** (`npm run cover` = `jest --coverage`, no `RUN_LONG`) all skip them — so they run only when someone manually runs `npm test`. These specs guard the `@shopgate/engage/*` public export surface, so run `npm test` locally before merging changes that touch exports.
- Only the `@shopgate-theme-config` extension is included in tests; all other `extensions/` are excluded.
- **Write all new tests with RTL, not enzyme** (enzyme→RTL migration in progress). Keep RTL tests forward-compatible (query via `screen.*`, `getByRole`/`findBy*`, drive with `fireEvent` or wrapped `userEvent`) so they survive the planned RTL 12→16 / React 17→18 upgrade.
- **A manual mock must keep the extension of its module.** Jest uses `__mocks__/index.js` only for an `index.js`; when a module becomes TS, rename its mock to `.ts` as well, or `jest.mock()` without a factory silently falls back to an automock.

## Project-Specific Pitfalls

- **`extensions/` is invisible to lint and (mostly) tests.** Only `@shopgate-theme-config` is tracked/linted/tested; the rest is gitignored local checkout not covered by CI.
- **`CHANGELOG.md` is generated** by the release process (`scripts/release/steps/changelog.ts`) — never hand-edit.
- **Package versions are managed by the release process** — every workspace `package.json` `version` (all identical) and the theme `extension-config.json` versions are rewritten on every release; don't bump them by hand.
- **Build code in `utils/webpack` must stay cross-platform** (macOS, Linux, Windows). Compose filesystem paths with `path.join`/`path.resolve`, never by concatenating with `/`. Component paths inside `config/components.json` are a different thing: the SDK always writes them with forward slashes, so they are safe both as path *segments* (`path.join` normalizes them) and for string checks like `component.path.replace('/dist/', '/src/')`. Tests that assert on a composed path must build the expectation with `path.join` too — a hardcoded `/` in an assertion passes on POSIX and fails on Windows. And because Linux is case sensitive, prefer fixed lowercase file names over names derived from a folder or component name.
- **CMS widget configs are read at build time.** A `config.json` inside a widget folder (see `libraries/engage/page/widgets/README.md`) reaches the app through `DefinePlugin`. It is wired as a `runtimeValue` with the config files as watch dependencies, so editing one is picked up by a running build, while adding a new widget still needs a restart. An invalid config fails the build.
- **A new Theme Config setting also needs a change in the admin.** Add the same definition to `themes/theme-ios11/theme-config-definitions.json` here and to `modules/apps/mocks/themeConfig.ts` in the `admin-monolith` repository (the playground). Its `destination.path` must match the path in the app settings reducer (`libraries/engage/settings/reducers/appSettings.ts`); a mismatch fails silently.
- **Grep large data files, don't read them whole.** The config definitions (`themes/theme-ios11/*-config-definitions.json`), mocks (`**/mock*.js`, `**/mocked*.json`) and locales (`themes/theme-ios11/locale/*.json`) can be tens or hundreds of KB; search for the key you need and read only that part.
- **Node 24 and npm ≥ 11 are required** (`engines`, `devEngines`, `.nvmrc`). The release scripts rely on Node's built-in type stripping.
- **GitHub Actions:** none besides the release workflow "Publish packages". Branches of older release lines still contain `.github/workflows/main.yml`, which uploads the themes for releases with the legacy process; the new process uploads them in the pwa-liveupdate pipeline (`scripts/release/README.md`).

## Commits and Pull Requests

- Commit messages always start with the ticket prefix (`CURB-1234 Fix …`).
- Pull requests get a concise title without the ticket prefix (no `CURB-1234`), and are assigned to the developer you work on the ticket with (`gh pr create --assignee <their login>`, or `@me` when `gh` is logged in as them).
- Every pull request gets exactly one label that matches its type of change (`gh pr create --label <label>`): usually `enhancement`, otherwise `bug`, `breaking`, `polish` or `internal`.
