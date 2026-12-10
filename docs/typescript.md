# TypeScript, Type Declarations and Type Checks

How the published type declarations are built and checked, and how type checking works for the
libraries, themes and extensions. Read it before changing the exports of a library, a
`tsconfig*.json`, a hand-written `.d.ts`, JSDoc types in JavaScript files, `npm run typecheck` or
the type check of the dev server.

## TypeScript in extensions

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

## Declarations of JavaScript modules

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

## Type check

- **Type check:** `npm run typecheck` checks every library, util and theme with a `tsconfig.json`
  plus `scripts/release`, and fails on any error. `release prepare` runs it, so a type error
  stops a release. The release build itself uses `tsc --noCheck`. The gate runs without the
  `@shopgate/*` fallback of `untyped-modules.d.ts` (excluded in engage's tsconfig, `--types jest`
  for the themes), so that a wrong import path fails instead of becoming `any`.

## Type check in the dev server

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
