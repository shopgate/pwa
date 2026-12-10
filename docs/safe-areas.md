# Safe Areas and Bar Insets

Read it before changing the app bar, a bottom bar, an overlay or a full-width element, or anything else
that depends on safe areas.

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
