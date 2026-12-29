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
- **Status column:** with `data-side-bar="right"` the tab bar moves into the right column: in the fixed
  look with the style "Individual", as plain icons with a highlight, without labels and glass, with
  "System standard" on iOS (`TAB_BAR_COLUMN_GLASS` brings the glass back). Both cover the column with
  a background, and a line marks its left edge, where the page content ends. Without the attribute,
  or with `left`, it stays at the bottom.
- **Floating iOS bar:** the glass bar stands 21px from the screen edges, at the bottom inside the safe
  area as in iOS. At the sides a larger clearance replaces the 21px.
- **Reduce transparency:** newer versions of the iOS app set `data-reduce-transparency` on `<html>`
  while the system setting is on, since iOS web views don't support `prefers-reduced-transparency`.
  With either one the glass tab bar is opaque without blur.

## Device previews in the admin

The theme editor of the admin shows the PWA in an iframe at the size of the picked device. The admin
sends the device with the `setPreviewDevice` message: its platform and its pose, the insets in CSS px
with the side bar and flags such as `hasIsland` (`PreviewDevicePose` in
`libraries/engage/admin-preview/components/FrontendSettingsPreviewBridge/types.ts`). The PWA validates
the pose, writes the CSS variables the app would send on `html`, sets `data-side-bar="right"` for a
device with a status column, and draws the clock and status symbols in the color scheme of the preview
(`SimulatedInsetTop`). `data-preview-platform="ios|android"` decides the look of the tab bar style
"System standard". A device without safe areas sends no pose. A new device needs no PWA release unless
it needs a new kind of drawing.

## Simulating in the browser

In a development build outside the app, Ctrl+I shows the page on a simulated iPhone or iPad and
switches the simulation off again. The development settings sheet has the same switch; to open it,
hold the version information at the end of the "More" page for five seconds, twice. The controls
above the device select the device, rotate it and show the safe areas. A click on the clock or the
home indicator shows the safe areas as well.

| Device | Size |
| --- | --- |
| iPhone 17 | 402 × 874 |
| iPhone Duo outer display | 466 × 678 |
| iPhone Duo inner display | 669 × 951, on its side 951 × 669 |
| iPad Air 11-inch | 820 × 1180, on its side 1180 × 820 |

- The device is a frame with the real size that loads the page again, so media queries and `100vw` are
  exact. It only looks smaller when the window is too small. The page inside gets the CSS variables and
  the `data-side-bar` attribute the app sends
  (`libraries/engage/development/components/SimulatedInsets`).
- In the developer tools, choose the frame "simulated-device" to run code in the console of the page.
- With a mobile user agent, such as in the device toolbar of the developer tools, there is no frame and
  no controls. The page itself gets the values of the last selected device; set the size from the
  table.
- The iPhone 17 and the Duo outer display always stay upright, as the app does on them.
- The values are a snapshot from the iOS 27.2 simulator
  (`libraries/engage/development/constants/simulatedDevices.ts`). Check the final result in the app
  on a simulator or device.
