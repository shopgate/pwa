# Human-Readable CSS Classes

Read it before changing the markup or class names of a component, adding a component, or changing
how components read theme tokens.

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
