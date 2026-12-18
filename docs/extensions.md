# Extensions and External Development

How extensions and external developers use this repository's packages and themes. Read it before
working on an extension, or on anything extensions consume: the `@shopgate/*` packages, the themes
and their dependencies, navigation actions, the native app's feature flags or Node requirements.
Type checking in extensions is covered in [typescript.md](typescript.md); cleaning up an
extension's setup in [extension-housekeeping.md](extension-housekeeping.md).

## External setup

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
- **Widgets in the page editor:** an extension's `widget-config-definitions.json` can give each
  widget its own picture and icon, a "New" or "Update" badge and a Pro lock. The keys, checks
  and drawing recommendations are in [widget-definitions.md](widget-definitions.md).

## Dependencies, tests and requirements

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

## Portals of the recently viewed products

The core shows the products that were viewed last (`@shopgate/engage/recently-viewed-products`).
Every place has its own portals, each also with `.before` and `.after`. They render even when the
place has no products or the merchant switched it off:

| Portal | Place |
|---|---|
| `cart.recently-viewed-products` | Empty cart, between `cart.empty` and `cart.empty.after` |
| `favorites.recently-viewed-products` | Empty favorites, after `favorites.empty.after` |
| `search.recently-viewed-products` | Opened search with an empty field, below the recent searches; search without results, after `search.overlay.no-results.after` or `no-results.content.after` |
| `product.recently-viewed-products` | Product page, after the properties and before the reviews |

They get the prop `productIds`, last viewed first and without the product that is open. While a shop
has the extension `@shopgate/recently-viewed-products`, the core leaves the cart and the product
page to it.

## Portals of the button that scrolls to the top

Categories and search results show a button that scrolls to the top once the first screen is
scrolled out. Its portal is `product-list.scroll-to-top`, with `.before` and `.after`. The portals
sit in the bar above the tab bar and the footer bars, which is hidden at the top of the list.

They get the props `visible`, whether the bar shows, and `scrollToTop`, a function that scrolls the
page to the top. The bar lets taps through, so an own button needs `pointer-events: auto`.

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
upgrade, and others) are listed in [renovations.md](renovations.md). Check it before
starting related work, and update it when an entry is done.
